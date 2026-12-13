import { NextResponse } from "next/server";
import { getDecision } from "@/lib/store";
import { elicitPreference } from "@/lib/llm/elicit";
import { sessionAddress } from "@/lib/auth/server-session";
import { getCopy } from "@/lib/i18n/server";

export const maxDuration = 300;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { copy } = await getCopy();
  const { id } = await context.params;
  const decision = await getDecision(id);
  if (!decision) return NextResponse.json({ error: "Decision not found." }, { status: 404 });

  // Drafting runs the model once per option. That time is for members.
  const address = await sessionAddress();
  if (!address) return NextResponse.json({ error: copy.access.signInFirst }, { status: 401 });

  const body = (await request.json()) as { text?: string };
  const text = (body.text ?? "").trim().slice(0, 4000);
  if (text.length < 10) {
    return NextResponse.json({ error: "Write a few sentences, a single word isn't enough." }, { status: 400 });
  }

  const result = await elicitPreference({
    subjectId: address,
    decisionId: decision.id,
    text,
    options: decision.options,
  });

  // Always unconfirmed. A person reviews the numbers before they count.
  return NextResponse.json(result);
}
