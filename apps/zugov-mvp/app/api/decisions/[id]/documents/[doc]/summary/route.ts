import { NextResponse } from "next/server";
import { findDocument } from "@/lib/documents";
import { checkModel } from "@/lib/llm/provider";
import { EXTRACT, summarisePart } from "@/lib/llm/summary";
import { extractPoints, wordWeights } from "@/lib/llm/summary-core";
import { listSummaryParts, saveSummaryPart } from "@/lib/store";
import { sessionAddress } from "@/lib/auth/server-session";
import { getCopy } from "@/lib/i18n/server";

export const maxDuration = 300;

type Params = { params: Promise<{ id: string; doc: string }> };

/** Every part already summarised in the reader's language, so a second reader waits for nothing. */
export async function GET(_request: Request, context: Params) {
  const { locale } = await getCopy();
  const { id, doc } = await context.params;
  const found = await findDocument(id, doc);
  if (!found) return NextResponse.json({ error: "Document not found." }, { status: 404 });

  return NextResponse.json({
    parts: found.parts.length,
    passages: found.document.passages.length,
    done: await listSummaryParts(id, doc, locale),
    model: (await checkModel()).available,
  });
}

/**
 * Summarise one part. The page asks for the parts one after another, so a long
 * document shows its first lines after one model call instead of after all of
 * them, and can be stopped.
 *
 * A stored result is returned as is. Otherwise a signed-in reader gets the
 * community's model, and anyone else gets an extract, which costs no model
 * time and is never stored.
 */
export async function POST(request: Request, context: Params) {
  const { locale } = await getCopy();
  const { id, doc } = await context.params;
  const found = await findDocument(id, doc);
  if (!found) return NextResponse.json({ error: "Document not found." }, { status: 404 });

  const index = Number(new URL(request.url).searchParams.get("part"));
  const part = Number.isInteger(index) ? found.parts[index] : undefined;
  if (!part) return NextResponse.json({ error: "No such part." }, { status: 400 });

  const stored = (await listSummaryParts(id, doc, locale)).find((entry) => entry.part === index);
  if (stored) return NextResponse.json({ ...stored, passages: part.map((p) => p.n) });

  if (!(await sessionAddress())) {
    return NextResponse.json({
      part: index,
      producedBy: EXTRACT,
      points: extractPoints(part, wordWeights(found.document.passages)),
      dropped: 0,
      passages: part.map((p) => p.n),
    });
  }

  const summary = await summarisePart({
    title: found.document.name || found.decision.title,
    part,
    allPassages: found.document.passages,
    reader: locale,
  });
  const entry = { part: index, producedBy: summary.producedBy, points: summary.points, dropped: summary.dropped };
  if (summary.producedBy !== EXTRACT) await saveSummaryPart(id, doc, locale, entry);

  return NextResponse.json({ ...entry, passages: part.map((p) => p.n) });
}
