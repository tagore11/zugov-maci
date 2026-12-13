"use client";

import { parseJsonLoosely } from "./json";

/**
 * The model that runs in the reader's own browser.
 *
 * Same family as the server model, at a size a laptop's graphics chip can
 * hold, compiled to WebGPU by the MLC project (@mlc-ai/web-llm). The weights
 * are downloaded once from Hugging Face into the browser's cache, and after
 * that nothing the reader summarises leaves the tab. That is the point of
 * this tier: a participant who does not want to trust the community's server
 * with what they read, or who wants an independent second reading, can have
 * one without installing anything.
 *
 * Nothing here is imported at page load. The library is several megabytes and
 * the weights several hundred, so both are fetched only after the reader asks.
 *
 * What comes out goes through the same verifyNotes() as the server model's
 * output (lib/llm/summary-core.ts). A smaller model gets more notes thrown
 * away, and never gets to show one that is not in the text.
 */

export interface BrowserModel {
  id: string;
  /** Shown to the reader. */
  name: string;
  /** Approximate one-time download, for the notice shown before it starts. */
  downloadMegabytes: number;
}

/**
 * Two sizes of Qwen3.5 (Apache-2.0, non-reasoning by default at these sizes).
 * 2B reads Turkish noticeably better and is used when the device reports
 * enough memory. 0.8B is the fallback for everything else.
 */
const LARGER: BrowserModel = { id: "Qwen3.5-2B-q4f16_1-MLC", name: "Qwen3.5 2B", downloadMegabytes: 1500 };
const SMALLER: BrowserModel = { id: "Qwen3.5-0.8B-q4f16_1-MLC", name: "Qwen3.5 0.8B", downloadMegabytes: 650 };

export function pickBrowserModel(): BrowserModel {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  // deviceMemory is capped at 8 by browsers and missing in Safari and Firefox.
  // Unknown is treated as small: a model that does not fit fails slowly and badly.
  return memory !== undefined && memory >= 8 ? LARGER : SMALLER;
}

export async function browserCanRunModels(): Promise<boolean> {
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
  if (!gpu) return false;
  try {
    return (await gpu.requestAdapter()) !== null;
  } catch {
    return false;
  }
}

interface Engine {
  chat: {
    completions: {
      create(request: Record<string, unknown>): Promise<{ choices: Array<{ message: { content?: string | null } }> }>;
    };
  };
  resetChat(): Promise<void>;
}

let loaded: { model: BrowserModel; engine: Engine } | null = null;

/** Downloads on first use, reports progress 0..100, and is instant on every call after that. */
export async function loadBrowserModel(
  model: BrowserModel,
  onProgress: (percent: number) => void,
): Promise<void> {
  if (loaded?.model.id === model.id) return;
  const webllm = await import("@mlc-ai/web-llm");
  const engine = await webllm.CreateMLCEngine(model.id, {
    initProgressCallback: (report) => onProgress(Math.round(report.progress * 100)),
  });
  loaded = { model, engine: engine as unknown as Engine };
}

export async function completeJsonInBrowser<T>(systemPrompt: string, userPrompt: string): Promise<T> {
  if (!loaded) throw new Error("the browser model is not loaded");
  // Each part is read on its own. Carrying the previous part's text along
  // would spend the small context window on something already summarised.
  await loaded.engine.resetChat();
  const reply = await loaded.engine.chat.completions.create({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0,
    seed: 7,
    max_tokens: 600,
    response_format: { type: "json_object" },
    extra_body: { enable_thinking: false },
  });
  return parseJsonLoosely<T>(reply.choices[0]?.message.content ?? "");
}
