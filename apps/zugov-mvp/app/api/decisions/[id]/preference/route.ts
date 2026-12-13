import { NextResponse } from "next/server";
import { getDecision, upsertPreference } from "@/lib/store";
import type { PreferenceVector } from "@/lib/core/types";
import { membershipIn, sessionAddress } from "@/lib/auth/server-session";
import { getCopy } from "@/lib/i18n/server";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { copy } = await getCopy();
  const { id } = await context.params;
  const decision = await getDecision(id);
  if (!decision) return NextResponse.json({ error: "Decision not found." }, { status: 404 });

  const vector = (await request.json()) as PreferenceVector;
  if (vector?.confirmed !== true) {
    return NextResponse.json({ error: "An unconfirmed preference is not saved." }, { status: 400 });
  }

  // The ballot belongs to whoever is signed in, not to whatever id the request
  // body carries. Before this check anyone could post a preference under any
  // address, or replace someone else's.
  const address = await sessionAddress();
  if (!address) return NextResponse.json({ error: copy.access.signInFirst }, { status: 401 });
  if (vector.subjectId && vector.subjectId.toLowerCase() !== address.toLowerCase()) {
    return NextResponse.json({ error: copy.access.notYourBallot }, { status: 403 });
  }
  const membership = await membershipIn(decision.communityId);
  if (membership.status !== "member" || membership.canVote !== true) {
    return NextResponse.json({ error: copy.access.cannotVote }, { status: 403 });
  }

  const known = new Set(decision.options.map((o) => o.id));
  const updated = await upsertPreference(decision.id, {
    ...vector,
    subjectId: address,
    decisionId: decision.id,
    stances: (vector.stances ?? []).filter((s) => known.has(s.optionId)),
  });

  return NextResponse.json({ id: updated.id, participants: updated.preferences.length });
}
