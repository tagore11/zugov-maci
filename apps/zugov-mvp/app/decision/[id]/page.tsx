import Link from "next/link";
import { notFound } from "next/navigation";
import { getDecision } from "@/lib/store";
import { mechanismText } from "@/lib/core/mechanisms";
import { DecisionFlow } from "@/components/DecisionFlow";
import { ModelBadge } from "@/components/ModelBadge";
import { getCopy } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function DecisionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const decision = await getDecision(id);
  if (!decision) notFound();

  const { locale, copy } = await getCopy();
  const mechanism = mechanismText(decision.mechanismId, locale);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 md:py-16">
      <nav className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/community/${decision.communityId}`} className="tap text-[14px] text-ink-soft underline underline-offset-4">
          {copy.decisionPage.backToDecisions}
        </Link>
        <span className="font-mono text-[11px] text-ink-faint">
          {mechanism.name} · {decision.preferences.length} {copy.decisionPage.participantCount}
        </span>
      </nav>

      <DecisionFlow
        communityId={decision.communityId}
        decisionId={decision.id}
        title={decision.title}
        body={decision.body}
        options={decision.options}
        mechanismId={decision.mechanismId}
        grounding={decision.grounding[locale] ?? null}
        knownNames={decision.preferences.map((p) => p.subjectId)}
      />

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <ModelBadge />
        <Link href={`/decision/${decision.id}/result`} className="tap text-[14px] text-ink-soft underline underline-offset-4">
          {copy.decisionPage.seeResult}
        </Link>
      </footer>
    </main>
  );
}
