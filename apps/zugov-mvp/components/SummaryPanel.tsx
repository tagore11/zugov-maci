"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCopy, useLocale } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/locale";
import { languageFor } from "@/lib/llm/lang";
import type { Passage } from "@/lib/llm/passages";
import { MAX_NOTES_PER_PART, verifyNotes, type SummaryPoint } from "@/lib/llm/summary-core";
import {
  browserCanRunModels,
  completeJsonInBrowser,
  loadBrowserModel,
  pickBrowserModel,
  type BrowserModel,
} from "@/lib/llm/browser";
import { Button } from "./ui";

/**
 * Summaries a reader can check.
 *
 * Each document attached to a decision, and the proposal text itself when it
 * is long, can be read here part by part. Every line that appears carries the
 * number of the passage it came from, and opening it shows the author's own
 * sentence it rests on. A line the model could not tie to a sentence is not
 * shown, and the count of lines left out is.
 *
 * There are two places the reading can happen and the reader picks. The
 * community's server is the default: it has the larger model and remembers
 * what it has read, so the second person to open a document waits for nothing.
 * "In this browser" downloads a small model into the tab and reads there, for
 * someone who would rather not rely on the server's reading. Both go through
 * the same check before anything is shown.
 */

interface DocumentInfo {
  id: string;
  name: string;
  passages: number;
  parts: number;
}

interface PartResult {
  part: number;
  producedBy: string;
  points: SummaryPoint[];
  dropped: number;
  passages?: number[];
}

type Where = "server" | "device";

export function SummaryPanel({ decisionId }: { decisionId: string }) {
  const copy = useCopy();
  const [documents, setDocuments] = useState<DocumentInfo[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/decisions/${decisionId}/documents`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data: DocumentInfo[]) => alive && setDocuments(data))
      .catch(() => alive && setDocuments([]));
    return () => {
      alive = false;
    };
  }, [decisionId]);

  if (!documents || documents.length === 0) return null;

  return (
    <section className="space-y-6">
      <h3 className="text-[17px] font-semibold leading-[1.25]">{copy.summary.title}</h3>
      <div className="divide-y divide-[color:var(--line)] border-y border-line">
        {documents.map((document) => (
          <DocumentSummary key={document.id} decisionId={decisionId} document={document} />
        ))}
      </div>
    </section>
  );
}

function DocumentSummary({ decisionId, document }: { decisionId: string; document: DocumentInfo }) {
  const copy = useCopy();
  const locale = useLocale();
  const base = `/api/decisions/${decisionId}/documents/${document.id}`;

  const [results, setResults] = useState<Record<number, PartResult>>({});
  const [running, setRunning] = useState<{ where: Where; part: number } | null>(null);
  const [download, setDownload] = useState<number | null>(null);
  const [deviceModel, setDeviceModel] = useState<BrowserModel | null>(null);
  const [canUseDevice, setCanUseDevice] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stop = useRef(false);

  // What the server already has for this language is shown without anyone asking.
  useEffect(() => {
    let alive = true;
    fetch(`${base}/summary`)
      .then((response) => (response.ok ? response.json() : { done: [] }))
      .then((data: { done: PartResult[] }) => {
        if (!alive) return;
        setResults(Object.fromEntries(data.done.map((entry) => [entry.part, entry])));
      })
      .catch(() => undefined);
    void browserCanRunModels().then((can) => alive && setCanUseDevice(can));
    return () => {
      alive = false;
    };
  }, [base]);

  const run = useCallback(
    async (where: Where) => {
      stop.current = false;
      setError(null);
      try {
        let model: BrowserModel | null = null;
        if (where === "device") {
          model = pickBrowserModel();
          setDeviceModel(model);
          setDownload(0);
          await loadBrowserModel(model, setDownload);
          setDownload(null);
        }

        for (let part = 0; part < document.parts; part += 1) {
          if (stop.current) break;
          // The server keeps what it has read. The device does not, so there the
          // parts already on screen from the device are kept and the rest are read.
          const have = results[part];
          if (have && (where === "server" || have.producedBy.startsWith("device:"))) continue;

          setRunning({ where, part });
          const result =
            where === "server"
              ? await readOnServer(base, part)
              : await readOnDevice(base, part, model as BrowserModel, locale);
          setResults((current) => ({ ...current, [part]: result }));
        }
      } catch (cause) {
        setDownload(null);
        setError(where === "device" ? copy.summary.deviceFailed : copy.summary.failed);
        console.error(cause);
      } finally {
        setRunning(null);
      }
    },
    [base, copy, document.parts, locale, results],
  );

  const ordered = Object.values(results).sort((a, b) => a.part - b.part);
  const points = ordered.flatMap((entry) => entry.points);
  const dropped = ordered.reduce((acc, entry) => acc + entry.dropped, 0);
  const passagesRead = ordered.reduce((acc, entry) => acc + (entry.passages?.length ?? 0), 0);
  const producers = [...new Set(ordered.map((entry) => entry.producedBy))];
  const busy = running !== null || download !== null;
  const complete = ordered.length === document.parts;

  return (
    <article className="py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-[15px] font-medium">{document.name || copy.summary.proposalText}</h4>
        <span className="font-mono text-[12px] tabular-nums text-ink-faint">
          {copy.summary.passages(document.passages)}
        </span>
      </div>

      {points.length > 0 ? (
        <ol className="mt-4 space-y-4">
          {points.map((point, index) => (
            <li key={`${point.passage}-${index}`}>
              <p className="text-[16px] leading-relaxed">{point.text}</p>
              {/* An extract is the author's sentence already. Showing it twice would
                  suggest a second source that is not there. */}
              {point.evidence === point.text ? (
                <p className="mt-1 font-mono text-[12px] text-ink-faint">{copy.summary.source(point.passage)}</p>
              ) : (
                <details className="mt-1">
                  <summary className="tap cursor-pointer font-mono text-[12px] text-ink-faint hover:text-ink">
                    {copy.summary.source(point.passage)}
                  </summary>
                  <blockquote className="prose-read mt-2 border-l-2 border-line-strong pl-4 text-[15px] text-ink-soft">
                    {point.evidence}
                  </blockquote>
                </details>
              )}
            </li>
          ))}
        </ol>
      ) : ordered.length > 0 && !busy ? (
        <p className="mt-3 text-[14px] text-ink-soft">{copy.summary.empty}</p>
      ) : null}

      {ordered.length > 0 ? (
        <p className="mt-4 font-mono text-[11px] leading-relaxed text-ink-faint">
          {producers.map((producer) => producerLabel(producer, copy)).join(", ")}
          {passagesRead > 0 && !complete ? ` · ${copy.summary.coverage(passagesRead, document.passages)}` : ""}
        </p>
      ) : null}
      {producers.includes("extract") && ordered.length > 0 ? (
        <p className="mt-1 text-[13px] text-ink-faint">{copy.summary.extractNote}</p>
      ) : null}
      {dropped > 0 ? <p className="mt-1 text-[13px] text-ink-faint">{copy.summary.droppedNote(dropped)}</p> : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {busy ? (
          <>
            <span className="text-[14px] text-ink-soft" role="status">
              {download !== null
                ? copy.summary.downloading(download)
                : copy.summary.working((running?.part ?? 0) + 1, document.parts)}
            </span>
            <Button kind="plain" onClick={() => (stop.current = true)}>
              {copy.summary.stop}
            </Button>
          </>
        ) : (
          <>
            {!complete || producers.includes("extract") ? (
              <Button kind="quiet" onClick={() => void run("server")}>
                {copy.summary.summarise}
              </Button>
            ) : null}
            {canUseDevice ? (
              <Button kind="plain" onClick={() => void run("device")}>
                {copy.summary.summariseOnDevice}
              </Button>
            ) : null}
          </>
        )}
      </div>

      {canUseDevice && !busy && !deviceModel ? (
        <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed text-ink-faint">
          {copy.summary.downloadNote(pickBrowserModelSize())}
        </p>
      ) : null}
      {error ? <p className="mt-2 text-[14px] text-alarm">{error}</p> : null}
    </article>
  );
}

function pickBrowserModelSize(): number {
  return pickBrowserModel().downloadMegabytes;
}

function producerLabel(producer: string, copy: ReturnType<typeof useCopy>): string {
  if (producer.startsWith("server:")) return copy.summary.byServer(producer.slice("server:".length));
  if (producer.startsWith("device:")) return copy.summary.byDevice(producer.slice("device:".length));
  return copy.summary.byExtract;
}

async function readOnServer(base: string, part: number): Promise<PartResult> {
  const response = await fetch(`${base}/summary?part=${part}`, { method: "POST", credentials: "same-origin" });
  if (!response.ok) throw new Error(`summary ${response.status}`);
  return (await response.json()) as PartResult;
}

async function readOnDevice(
  base: string,
  part: number,
  model: BrowserModel,
  locale: Locale,
): Promise<PartResult> {
  const response = await fetch(`${base}/parts/${part}`);
  if (!response.ok) throw new Error(`part ${response.status}`);
  const { title, passages } = (await response.json()) as { title: string; passages: Passage[] };

  const { prompts } = languageFor(locale);
  let raw: unknown = null;
  try {
    raw = await completeJsonInBrowser<unknown>(
      prompts.summarySystemPrompt(MAX_NOTES_PER_PART),
      prompts.summaryUserContent(title, passages),
    );
  } catch {
    // Unparseable output from a small model is an empty part, not a failed run.
  }
  const verified = verifyNotes(raw, passages);
  return { part, producedBy: `device:${model.name}`, ...verified, passages: passages.map((p) => p.n) };
}
