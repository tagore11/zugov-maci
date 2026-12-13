import { CommunityList } from "@/components/CommunityList";
import { WalletBar } from "@/components/WalletBar";
import { ModelBadge } from "@/components/ModelBadge";
import { Hint, Title } from "@/components/ui";
import { MECHANISM_ORDER, mechanismText } from "@/lib/core/mechanisms";
import { getCopy } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { locale, copy } = await getCopy();

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <header className="pb-10">
        <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">{copy.app.tagline}</p>
        <h1 className="mt-5 max-w-[20ch] text-[30px] font-semibold leading-[1.2] tracking-[-0.02em] md:text-[38px]">
          {copy.home.heading}
        </h1>
        <p className="prose-read mt-5 max-w-[58ch] text-ink-soft">{copy.home.intro}</p>
      </header>

      <section className="border-t border-line py-10">
        <Title as="h2">{copy.home.signInTitle}</Title>
        <div className="mt-5">
          <WalletBar />
        </div>
      </section>

      <section className="border-t border-line py-10">
        <Title as="h2">{copy.home.communitiesTitle}</Title>
        <div className="mt-1">
          <Hint>{copy.home.communitiesHint}</Hint>
        </div>
        <CommunityList />
      </section>

      <section className="border-t border-line py-10">
        <Title as="h2">{copy.home.howTitle}</Title>
        <ol className="mt-4 divide-y divide-[color:var(--line)]">
          {copy.home.how.map((step, index) => (
            <li key={step.term} className="grid gap-1 py-5 sm:grid-cols-[2rem_1fr] sm:gap-4">
              <span className="font-mono text-[13px] tabular-nums text-ink-faint">{index + 1}</span>
              <div>
                <h3 className="text-[16px] font-medium">{step.term}</h3>
                <p className="mt-1.5 max-w-[58ch] text-[15px] leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-10">
        <Title as="h2">{copy.home.rulesTitle}</Title>
        <div className="mt-1">
          <Hint>{copy.home.rulesHint}</Hint>
        </div>
        <dl className="mt-4 divide-y divide-[color:var(--line)]">
          {MECHANISM_ORDER.map((id) => {
            const text = mechanismText(id, locale);
            return (
              <div key={id} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-[15px] font-medium">{text.name}</dt>
                <dd className="text-[14px] leading-relaxed text-ink-soft">{text.when}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className="border-t border-line pt-8">
        <dl className="divide-y divide-[color:var(--line)]">
          <Fact term={copy.home.facts.localTerm}>{copy.home.facts.localBody}</Fact>
          <Fact term={copy.home.facts.noAiVoteTerm}>{copy.home.facts.noAiVoteBody}</Fact>
          <Fact term={copy.home.facts.ruleChangesTerm}>{copy.home.facts.ruleChangesBody}</Fact>
        </dl>
        <div className="mt-6">
          <ModelBadge />
        </div>
      </section>
    </main>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
      <dt className="text-[15px] font-medium">{term}</dt>
      <dd className="text-[14px] leading-relaxed text-ink-soft">{children}</dd>
    </div>
  );
}
