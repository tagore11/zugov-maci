import type { Locale } from "../i18n/locale";
import { languageFor } from "./lang";
import type { Passage } from "./passages";
import { MODEL_NAME, ModelUnavailableError, checkModel, completeJson } from "./provider";
import { MAX_NOTES_PER_PART, extractPoints, verifyNotes, wordWeights, type SummaryPoint } from "./summary-core";

/**
 * One part of one document, summarised on the server.
 *
 * Tries the community's own model first. If none is running, or it fails on
 * this part, the result is an extract and is labelled as one. The caller
 * caches model results and never caches extracts, so a deployment that gets a
 * model later replaces its extracts the next time someone opens the document.
 */

export interface PartSummary {
  points: SummaryPoint[];
  dropped: number;
  /** "server:<model>" or "extract". */
  producedBy: string;
}

export const EXTRACT = "extract";

export async function summarisePart(args: {
  title: string;
  part: Passage[];
  allPassages: Passage[];
  reader: Locale;
}): Promise<PartSummary> {
  const status = await checkModel();
  if (status.available) {
    const { prompts } = languageFor(args.reader);
    try {
      const raw = await completeJson<unknown>(
        prompts.summarySystemPrompt(MAX_NOTES_PER_PART),
        prompts.summaryUserContent(args.title, args.part),
        { maxTokens: 700 },
      );
      const verified = verifyNotes(raw, args.part);
      return { ...verified, producedBy: `server:${MODEL_NAME}` };
    } catch (error) {
      if (!(error instanceof ModelUnavailableError)) throw error;
    }
  }
  return {
    points: extractPoints(args.part, wordWeights(args.allPassages)),
    dropped: 0,
    producedBy: EXTRACT,
  };
}
