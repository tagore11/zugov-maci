import { NextResponse } from "next/server";
import { getDecision, saveGrounding } from "@/lib/store";
import { auditProposal, groundProposal } from "@/lib/llm/grounding";
import { sessionAddress } from "@/lib/auth/server-session";
import { getCopy } from "@/lib/i18n/server";

export const maxDuration = 300;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { locale, copy } = await getCopy();
  const { id } = await context.params;
  const decision = await getDecision(id);
  if (!decision) return NextResponse.json({ error: "Decision not found." }, { status: 404 });

  const input = {
    decisionId: decision.id,
    title: decision.title,
    body: decision.body || decision.title,
    options: decision.options.map((o) => ({ id: o.id, label: o.label })),
  };

  // The six-question audit runs only when it is asked for by name, and it is
  // the one call here that runs the model, so it is for signed-in people. The
  // default pass is extraction and costs nothing.
  const wantsAudit = new URL(request.url).searchParams.get("detail") === "1";
  if (wantsAudit && !(await sessionAddress())) {
    return NextResponse.json({ error: copy.access.signInFirst }, { status: 401 });
  }

  const base = decision.grounding[locale] ?? (await groundProposal(input, locale));
  const report = wantsAudit ? await auditProposal(input, base, locale) : base;

  // Only this language's report is written. The row's ballots are not touched,
  // so a vote cast while the model was working is not overwritten.
  await saveGrounding(decision.id, locale, report);
  return NextResponse.json(report);
}
