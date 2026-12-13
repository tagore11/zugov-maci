/**
 * Model access on the server.
 *
 * Hard rule for this project: the model is open-weights and runs on hardware
 * the community controls. A community whose reading aid lives behind someone
 * else's API key is a customer of that API, not a self-governing community. So
 * the only transport here is an OpenAI-compatible endpoint the deployment
 * points at itself: llama.cpp's server in the VPS compose file, Ollama on a
 * laptop, vLLM if someone has a GPU. There is no hosted-API code path.
 *
 * This is one of three tiers. The second is the same family of model at a
 * smaller size running inside the reader's own browser (lib/llm/browser.ts),
 * and the third is no model at all (extraction in lib/llm/summary-core.ts).
 * The app works on any of them and says which one produced what it shows.
 *
 * Determinism is enforced (temperature 0, fixed seed) so that two members can
 * run the same proposal on their own machines and compare digests.
 */

import { parseJsonLoosely } from "./json";

export const MODEL_ENDPOINT = process.env.ZUGOV_MODEL_URL ?? "http://127.0.0.1:11434/v1";
export const MODEL_NAME = process.env.ZUGOV_MODEL ?? "zugov-grounding";
export const MODEL_SEED = Number(process.env.ZUGOV_MODEL_SEED ?? 7);
/** Only for an endpoint on another host that asks for a token. Never a hosted API. */
const MODEL_API_KEY = process.env.ZUGOV_MODEL_API_KEY ?? "";

export class ModelUnavailableError extends Error {
  constructor(cause: string) {
    super(cause);
    this.name = "ModelUnavailableError";
  }
}

export interface ModelStatus {
  available: boolean;
  endpoint: string;
  model: string;
  detail: string;
}

function headers(): Record<string, string> {
  return MODEL_API_KEY
    ? { "Content-Type": "application/json", Authorization: `Bearer ${MODEL_API_KEY}` }
    : { "Content-Type": "application/json" };
}

let cachedStatus: { at: number; status: ModelStatus } | null = null;

/** Cached for a few seconds: every summary request asks, and the answer rarely changes. */
export async function checkModel(maxAgeMs = 5000): Promise<ModelStatus> {
  if (cachedStatus && Date.now() - cachedStatus.at < maxAgeMs) return cachedStatus.status;
  const status = await probeModel();
  cachedStatus = { at: Date.now(), status };
  return status;
}

async function probeModel(): Promise<ModelStatus> {
  try {
    const response = await fetch(`${MODEL_ENDPOINT}/models`, { headers: headers(), signal: AbortSignal.timeout(2500) });
    if (!response.ok) {
      return { available: false, endpoint: MODEL_ENDPOINT, model: MODEL_NAME, detail: `HTTP ${response.status}` };
    }
    const body = (await response.json()) as { data?: Array<{ id: string }> };
    const ids = (body.data ?? []).map((m) => m.id);
    const present = ids.some((id) => id === MODEL_NAME || id.startsWith(`${MODEL_NAME}:`));
    return {
      available: present,
      endpoint: MODEL_ENDPOINT,
      model: MODEL_NAME,
      detail: present ? "ready" : `server is up, ${MODEL_NAME} is not installed`,
    };
  } catch (error) {
    return {
      available: false,
      endpoint: MODEL_ENDPOINT,
      model: MODEL_NAME,
      detail: error instanceof Error ? error.message : "could not connect",
    };
  }
}

/**
 * One request at a time.
 *
 * The server model runs on CPU on a small VPS. Two prompts evaluated side by
 * side each take more than twice as long as either would alone, and a third
 * reader arriving makes it worse for all three. A queue is the honest shape of
 * the hardware.
 */
let queue: Promise<unknown> = Promise.resolve();
function inTurn<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

export function completeJson<T>(
  systemPrompt: string,
  userPrompt: string,
  options?: { maxTokens?: number; timeoutMs?: number },
): Promise<T> {
  return inTurn(() => requestJson<T>(systemPrompt, userPrompt, options));
}

async function requestJson<T>(
  systemPrompt: string,
  userPrompt: string,
  options?: { maxTokens?: number; timeoutMs?: number },
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${MODEL_ENDPOINT}/chat/completions`, {
      method: "POST",
      headers: headers(),
      signal: AbortSignal.timeout(options?.timeoutMs ?? 240_000),
      body: JSON.stringify({
        model: MODEL_NAME,
        temperature: 0,
        top_p: 1,
        seed: MODEL_SEED,
        max_tokens: options?.maxTokens ?? 1600,
        response_format: { type: "json_object" },
        // Qwen3.5's small sizes answer without a hidden reasoning pass by
        // default. This pins that down for llama.cpp and vLLM, which read it,
        // so a larger size swapped in later does not start spending its whole
        // token budget on thinking. Servers that do not know the field ignore it.
        chat_template_kwargs: { enable_thinking: false },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
  } catch (error) {
    throw new ModelUnavailableError(error instanceof Error ? error.message : "could not reach the model");
  }

  if (!response.ok) {
    throw new ModelUnavailableError(`the model returned ${response.status}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
  };
  const choice = payload.choices?.[0];
  const text = choice?.message?.content ?? "";

  if (!text.trim()) {
    // A reasoning model spends the whole budget thinking and returns nothing.
    // Say so plainly rather than reporting the model as offline.
    throw new ModelUnavailableError(
      choice?.finish_reason === "length"
        ? "the model used its whole token budget and returned nothing (it may be a reasoning model)"
        : "the model returned an empty response",
    );
  }

  try {
    return parseJsonLoosely<T>(text);
  } catch {
    throw new ModelUnavailableError("the model did not produce valid JSON");
  }
}

export { parseJsonLoosely };
