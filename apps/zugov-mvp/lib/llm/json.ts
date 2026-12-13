/**
 * Small models wrap JSON in prose or fences often enough to be worth handling.
 * No Node import here, so the browser tier uses the same parser.
 */
export function parseJsonLoosely<T>(text: string): T {
  const withoutThinking = text.replace(/<think>[\s\S]*?<\/think>/g, "");
  const fenced = withoutThinking.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = (fenced ? fenced[1] : withoutThinking).trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  const slice = start >= 0 && end > start ? candidate.slice(start, end + 1) : candidate;
  return JSON.parse(slice) as T;
}
