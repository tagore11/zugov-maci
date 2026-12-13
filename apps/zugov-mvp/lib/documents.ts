import { toPassages, toParts, type Passage } from "./llm/passages";
import { getDecision, listDocuments, type Decision } from "./store";
import type { Id } from "./core/types";

/**
 * What can be summarised for a decision: its own text, and the files attached
 * to it. Both are the same thing to the Grounding Engine, a list of numbered
 * passages, so the proposal text is presented as one more document with a
 * fixed id.
 */

export const BODY_DOCUMENT_ID = "body";
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
/** Below this the text is shorter than a summary of it would be. */
const MIN_BODY_CHARS_WORTH_SUMMARISING = 900;

export interface ReadableDocument {
  id: Id;
  /** Empty for the proposal text itself. The interface supplies that label in the reader's language. */
  name: string;
  passages: Passage[];
}

export async function readableDocuments(decision: Decision): Promise<ReadableDocument[]> {
  const documents: ReadableDocument[] = [];
  if (decision.body.trim().length >= MIN_BODY_CHARS_WORTH_SUMMARISING) {
    documents.push({ id: BODY_DOCUMENT_ID, name: "", passages: toPassages(decision.body) });
  }
  for (const stored of await listDocuments(decision.id)) {
    documents.push({ id: stored.id, name: stored.name, passages: stored.passages });
  }
  return documents;
}

export async function findDocument(
  decisionId: Id,
  documentId: Id,
): Promise<{ decision: Decision; document: ReadableDocument; parts: Passage[][] } | null> {
  const decision = await getDecision(decisionId);
  if (!decision) return null;
  const document = (await readableDocuments(decision)).find((entry) => entry.id === documentId);
  if (!document) return null;
  return { decision, document, parts: toParts(document.passages) };
}

export class UnsupportedFileError extends Error {}
export class UnreadableFileError extends Error {}

/**
 * A file to plain text.
 *
 * PDF through unpdf (pdf.js without a browser), Word through mammoth, and
 * anything that is already text as itself. A scanned PDF has pictures of words
 * and no words, so it comes back empty and is reported as unreadable instead
 * of being stored as a blank document. There is no OCR here.
 */
export async function extractText(name: string, bytes: Uint8Array): Promise<string> {
  const lower = name.toLowerCase();
  let text: string;

  if (lower.endsWith(".pdf")) {
    const { extractText: extractPdf, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(bytes);
    const result = await extractPdf(pdf, { mergePages: false });
    text = (Array.isArray(result.text) ? result.text : [result.text]).join("\n\n");
  } else if (lower.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    text = result.value;
  } else if (/\.(txt|md|markdown|text)$/.test(lower)) {
    text = new TextDecoder("utf-8").decode(bytes);
  } else {
    throw new UnsupportedFileError(name);
  }

  const cleaned = text.replace(/\u0000/g, "").trim();
  if (cleaned.replace(/\s+/g, "").length < 40) throw new UnreadableFileError(name);
  return cleaned;
}
