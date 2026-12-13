import { NextResponse } from "next/server";
import { listDecisions, newId, newSalt, saveDecision } from "@/lib/store";
import type { MechanismId } from "@/lib/core/types";
import { isMechanismId } from "@/lib/core/mechanisms";
import { membershipIn, sessionAddress } from "@/lib/auth/server-session";
import { getCopy } from "@/lib/i18n/server";

export async function GET(request: Request) {
  const communityId = new URL(request.url).searchParams.get("community") ?? undefined;
  // A listing, not the record. Ballots and the receipt salt stay out of it: a
  // list that carried every preference next to its address was a way to look
  // up how any one person voted.
  const decisions = await listDecisions(communityId);
  return NextResponse.json(
    decisions.map((decision) => ({
      id: decision.id,
      communityId: decision.communityId,
      title: decision.title,
      options: decision.options,
      mechanismId: decision.mechanismId,
      createdAt: decision.createdAt,
      participants: decision.preferences.length,
    })),
  );
}

export async function POST(request: Request) {
  const { copy } = await getCopy();
  const body = (await request.json()) as {
    communityId?: string;
    title?: string;
    body?: string;
    options?: string[];
    mechanismId?: MechanismId;
  };

  const communityId = (body.communityId ?? "").trim();
  if (!communityId) {
    return NextResponse.json({ error: "A decision must belong to a community." }, { status: 400 });
  }

  // Who may open a decision is the community's call, made in its tier settings.
  // The page already hides the button from people who may not. This is the check
  // that holds when someone skips the page.
  if (!(await sessionAddress())) return NextResponse.json({ error: copy.access.signInFirst }, { status: 401 });
  const membership = await membershipIn(communityId);
  if (membership.status !== "member" || membership.canCreateProposals !== true) {
    return NextResponse.json({ error: copy.access.cannotOpen }, { status: 403 });
  }

  const title = (body.title ?? "").trim();
  const optionLabels = (body.options ?? []).map((o) => o.trim()).filter(Boolean);

  if (title.length < 3) {
    return NextResponse.json({ error: "The title must be at least 3 characters." }, { status: 400 });
  }
  if (optionLabels.length < 2) {
    return NextResponse.json({ error: "At least two options are required." }, { status: 400 });
  }
  const mechanismId = body.mechanismId ?? "approval";
  if (!isMechanismId(mechanismId)) {
    return NextResponse.json({ error: "Unknown mechanism." }, { status: 400 });
  }

  const decision = await saveDecision({
    id: newId("k"),
    communityId,
    title,
    body: (body.body ?? "").trim(),
    options: optionLabels.map((label, i) => ({ id: `s${i + 1}`, label })),
    mechanismId,
    createdAt: new Date().toISOString(),
    closesAt: null,
    grounding: {},
    preferences: [],
    salt: newSalt(),
  });

  return NextResponse.json({ id: decision.id }, { status: 201 });
}
