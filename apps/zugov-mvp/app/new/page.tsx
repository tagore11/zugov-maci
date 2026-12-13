"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useState } from "react";
import type { MechanismId } from "@/lib/core/types";
import { MECHANISM_ORDER, mechanismText } from "@/lib/core/mechanisms";
import { useCopy, useLocale } from "@/lib/i18n/client";

export default function NewDecisionPage() {
  return (
    <Suspense fallback={null}>
      <NewDecisionForm />
    </Suspense>
  );
}

function NewDecisionForm() {
  const copy = useCopy();
  const locale = useLocale();
  const router = useRouter();
  const communityId = useSearchParams().get("community") ?? "";
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [mechanismId, setMechanismId] = useState<MechanismId>("approval");
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Set once the decision exists, so a failed upload does not open a second copy on retry. */
  const [openedId, setOpenedId] = useState<string | null>(null);

  async function submit() {
    if (openedId) {
      router.push(`/decision/${openedId}`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/decisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ communityId, title, body, options, mechanismId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? copy.newDecision.openFailed);

      // Files go up one at a time after the decision exists. One that cannot be
      // read stops here with its name, and the decision stays open without it.
      for (const file of files) {
        setProgress(copy.documents.uploading(file.name));
        const form = new FormData();
        form.append("file", file);
        const upload = await fetch(`/api/decisions/${data.id}/documents`, { method: "POST", body: form });
        if (!upload.ok) {
          const reason = ((await upload.json().catch(() => ({}))) as { error?: string }).error;
          setProgress(null);
          setFiles((current) => current.filter((entry) => entry !== file));
          setOpenedId(data.id);
          throw new Error(`${copy.documents.failed(file.name)} ${reason ?? ""}`.trim());
        }
      }
      router.push(`/decision/${data.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy.newDecision.unknownError);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 md:py-16">
      <Link
        href={communityId ? `/community/${communityId}` : "/"}
        className="tap text-[14px] text-ink-soft underline underline-offset-4"
      >
        {copy.newDecision.back}
      </Link>

      <h1 className="mt-6 text-[32px] font-medium leading-[1.15] tracking-[-0.02em] md:text-[38px]">
        {copy.newDecision.heading}
      </h1>

      <div className="mt-10 space-y-8">
        <label className="block">
          <span className="mb-2 block text-[14px] font-medium">{copy.newDecision.titleLabel}</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={copy.newDecision.titlePlaceholder}
            className="w-full rounded-[2px] border border-line bg-sunk px-4 py-3 text-[16px] placeholder:text-ink-faint focus:border-ink focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-[14px] font-medium">{copy.newDecision.bodyLabel}</span>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={6}
            placeholder={copy.newDecision.bodyPlaceholder}
            className="w-full rounded-[2px] border border-line bg-sunk px-4 py-3 text-[16px] leading-relaxed placeholder:text-ink-faint focus:border-ink focus:outline-none"
          />

        </label>

        <fieldset>
          <legend className="mb-2 text-[14px] font-medium">{copy.newDecision.optionsLabel}</legend>
          <div className="space-y-2">
            {options.map((option, index) => (
              <input
                key={index}
                value={option}
                onChange={(e) =>
                  setOptions((current) => current.map((o, i) => (i === index ? e.target.value : o)))
                }
                placeholder={copy.newDecision.optionPlaceholder(index + 1)}
                className="w-full rounded-[2px] border border-line bg-sunk px-4 py-3 text-[16px] placeholder:text-ink-faint focus:border-ink focus:outline-none"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setOptions((current) => [...current, ""])}
            className="mt-3 tap text-[14px] text-ink-soft underline underline-offset-4"
          >
            {copy.newDecision.addOption}
          </button>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-[14px] font-medium">{copy.documents.label}</legend>
          <p className="mb-3 max-w-[60ch] text-[14px] text-ink-soft">{copy.documents.hint}</p>
          {files.length > 0 ? (
            <ul className="mb-3 divide-y divide-[color:var(--line)] border-y border-line">
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`} className="flex flex-wrap items-baseline justify-between gap-3 py-2">
                  <span className="text-[15px]">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                    className="tap text-[14px] text-ink-soft underline underline-offset-4"
                  >
                    {copy.documents.remove}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <label className="tap inline-flex min-h-[44px] cursor-pointer items-center rounded-[2px] border border-line-strong bg-card px-5 text-[15px] font-medium hover:bg-sunk">
            {copy.documents.add}
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.txt,.md,.markdown"
              className="sr-only"
              onChange={(event) => {
                const picked = Array.from(event.target.files ?? []);
                event.target.value = "";
                const tooLarge = picked.find((file) => file.size > 10 * 1024 * 1024);
                if (tooLarge) {
                  setError(`${tooLarge.name}: ${copy.documents.tooLarge}`);
                  return;
                }
                setError(null);
                setFiles((current) => {
                  const next = [...current, ...picked];
                  if (next.length > 8) setError(copy.documents.tooMany);
                  return next.slice(0, 8);
                });
              }}
            />
          </label>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-[14px] font-medium">{copy.newDecision.ruleLabel}</legend>
          <p className="mb-3 max-w-[60ch] text-[14px] text-ink-soft">{copy.newDecision.ruleHint}</p>
          <div className="grid gap-2 md:grid-cols-2">
            {MECHANISM_ORDER.map((id) => {
              const choice = { id, ...mechanismText(id, locale) };
              const active = choice.id === mechanismId;
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => setMechanismId(choice.id)}
                  aria-pressed={active}
                  className="tap rounded-[2px] border px-4 py-3 text-left"
                  style={{
                    borderColor: active ? "var(--ink)" : "var(--line)",
                    background: active ? "var(--sunk)" : "var(--card)",
                  }}
                >
                  <span className="block text-[16px] font-medium">{choice.name}</span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-ink-soft">{choice.when}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {error ? <p className="text-[13px]" style={{ color: "var(--alarm)" }}>{error}</p> : null}

        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="tap min-h-[44px] rounded-[2px] border border-ink bg-ink px-5 text-[15px] font-medium text-on-ink disabled:opacity-40"
        >
          {busy ? (progress ?? copy.newDecision.opening) : copy.newDecision.open}
        </button>
      </div>
    </main>
  );
}
