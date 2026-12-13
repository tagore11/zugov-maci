import { NextResponse } from "next/server";
import { findDocument } from "@/lib/documents";

/**
 * The text of one part, for a reader who is summarising in their own browser.
 * The decision and its files are already public to anyone who can open the
 * page, so this hands out nothing the page does not.
 */
export async function GET(_request: Request, context: { params: Promise<{ id: string; doc: string; part: string }> }) {
  const { id, doc, part } = await context.params;
  const found = await findDocument(id, doc);
  if (!found) return NextResponse.json({ error: "Document not found." }, { status: 404 });

  const passages = found.parts[Number(part)];
  if (!passages) return NextResponse.json({ error: "No such part." }, { status: 400 });

  return NextResponse.json({ title: found.document.name || found.decision.title, passages });
}
