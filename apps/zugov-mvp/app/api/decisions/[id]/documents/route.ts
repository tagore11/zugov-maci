import { NextResponse } from "next/server";
import { MAX_UPLOAD_BYTES, UnreadableFileError, UnsupportedFileError, extractText, readableDocuments } from "@/lib/documents";
import { toParts, toPassages } from "@/lib/llm/passages";
import { MAX_DOCUMENTS_PER_DECISION, addDocument, getDecision, listDocuments, newId } from "@/lib/store";
import { membershipIn, sessionAddress } from "@/lib/auth/server-session";
import { getCopy } from "@/lib/i18n/server";

export const maxDuration = 120;

/** What there is to summarise for this decision: its own text if it is long, and every attached file. */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const decision = await getDecision(id);
  if (!decision) return NextResponse.json({ error: "Decision not found." }, { status: 404 });

  const documents = await readableDocuments(decision);
  return NextResponse.json(
    documents.map((document) => ({
      id: document.id,
      name: document.name,
      passages: document.passages.length,
      parts: toParts(document.passages).length,
    })),
  );
}

/** Attach one file. It is read into text here and the original bytes are not kept. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { copy } = await getCopy();
  const { id } = await context.params;
  const decision = await getDecision(id);
  if (!decision) return NextResponse.json({ error: "Decision not found." }, { status: 404 });

  if (!(await sessionAddress())) return NextResponse.json({ error: copy.access.signInFirst }, { status: 401 });
  const membership = await membershipIn(decision.communityId);
  if (membership.status !== "member" || membership.canCreateProposals !== true) {
    return NextResponse.json({ error: copy.access.cannotOpen }, { status: 403 });
  }
  if ((await listDocuments(decision.id)).length >= MAX_DOCUMENTS_PER_DECISION) {
    return NextResponse.json({ error: copy.documents.tooMany }, { status: 400 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: copy.documents.unsupported }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: copy.documents.tooLarge }, { status: 413 });

  let text: string;
  try {
    text = await extractText(file.name, new Uint8Array(await file.arrayBuffer()));
  } catch (cause) {
    if (cause instanceof UnsupportedFileError) {
      return NextResponse.json({ error: copy.documents.unsupported }, { status: 415 });
    }
    if (cause instanceof UnreadableFileError) {
      return NextResponse.json({ error: copy.documents.unreadable }, { status: 422 });
    }
    return NextResponse.json({ error: copy.documents.unreadable }, { status: 422 });
  }

  const passages = toPassages(text);
  const document = {
    id: newId("d"),
    decisionId: decision.id,
    name: file.name.slice(0, 160),
    chars: text.length,
    passages,
    createdAt: new Date().toISOString(),
  };
  await addDocument(document);

  return NextResponse.json(
    { id: document.id, name: document.name, passages: passages.length, parts: toParts(passages).length },
    { status: 201 },
  );
}
