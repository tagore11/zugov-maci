import { splitSentences, type Passage } from "./passages";

/**
 * The part of the Grounding Engine that decides what a reader is allowed to see.
 *
 * A model is asked for reading notes, each with the number of the passage it
 * came from and a run of words copied out of that passage. Nothing a model
 * returns is shown on that say-so. Every note goes through `verifyNotes`, and a
 * note survives only if:
 *
 *  1. the words it claims to quote are really in the document, in the passage
 *     it names or in another passage of the same part (the citation is then
 *     corrected to where the words actually are),
 *  2. every number in the note also appears in that part of the document, and
 *  3. it is a sentence, not a fragment.
 *
 * What the reader then sees next to each note is not the model's quote but the
 * whole sentence of the document that contains it, taken from the document. So
 * the only machine-written text on screen is the note itself, and it always
 * sits beside the author's own words that it has to answer to.
 *
 * This is deliberately the same file for all three tiers: the server model,
 * the in-browser model, and no model at all. The first two differ only in
 * where the raw notes come from. No Node import, so it runs in the browser.
 */

export interface SummaryPoint {
  /** The note. Machine-written, in the reader's language. */
  text: string;
  /** The passage the evidence sentence is in. */
  passage: number;
  /** The document's own sentence the note rests on, verbatim. */
  evidence: string;
}

export interface VerifiedPart {
  points: SummaryPoint[];
  /** Notes the model wrote that could not be tied to the text. Reported, not hidden. */
  dropped: number;
}

export const MAX_NOTES_PER_PART = 3;

interface RawNote {
  text?: unknown;
  source?: unknown;
  quote?: unknown;
}

export function verifyNotes(raw: unknown, part: Passage[]): VerifiedPart {
  const notes = extractNotes(raw);
  const partDigits = digitsOf(part.map((p) => p.text).join(" "));
  const points: SummaryPoint[] = [];
  const seen = new Set<string>();
  let dropped = 0;

  for (const note of notes.slice(0, MAX_NOTES_PER_PART + 2)) {
    const text = typeof note.text === "string" ? note.text.trim() : "";
    const quote = typeof note.quote === "string" ? note.quote.trim() : "";
    const source = Number(note.source);

    if (!longEnough(text) || !numbersGrounded(text, partDigits)) {
      dropped += 1;
      continue;
    }
    const located = locate(quote, source, part);
    if (!located) {
      dropped += 1;
      continue;
    }
    const key = normalise(text);
    if (seen.has(key) || points.some((p) => p.evidence === located.evidence)) continue;
    seen.add(key);
    points.push({ text, passage: located.passage, evidence: located.evidence });
    if (points.length === MAX_NOTES_PER_PART) break;
  }

  return { points, dropped };
}

function extractNotes(raw: unknown): RawNote[] {
  if (!raw || typeof raw !== "object") return [];
  const body = raw as Record<string, unknown>;
  const list = Array.isArray(body.notes) ? body.notes : Array.isArray(body.points) ? body.points : [];
  return list.filter((entry): entry is RawNote => !!entry && typeof entry === "object");
}

/**
 * Find where a quote really is.
 *
 * Exact first: the quote, with case and punctuation folded away, has to be a
 * substring of a passage. The cited passage is tried before the others, and a
 * hit elsewhere in the part moves the citation there.
 *
 * Then near-exact, for a model that dropped or swapped a word while copying:
 * one sentence of the cited passage has to contain at least four fifths of the
 * quote's words, and at least four of them. Below that the note is unsupported
 * and is not shown.
 */
function locate(quote: string, source: number, part: Passage[]): { passage: number; evidence: string } | null {
  const needle = normalise(quote);
  const words = needle.split(" ").filter(Boolean);
  if (words.length < 3) return null;

  const ordered = [...part].sort((a, b) => Number(b.n === source) - Number(a.n === source));

  for (const passage of ordered) {
    if (!normalise(passage.text).includes(needle)) continue;
    const sentences = splitSentences(passage.text);
    const within = sentences.find((sentence) => normalise(sentence).includes(needle));
    if (within) return { passage: passage.n, evidence: within };
    // The quote runs across a sentence boundary. Show the sentence holding most of it.
    const best = bestSentence(sentences, words);
    return { passage: passage.n, evidence: best?.sentence ?? passage.text };
  }

  const cited = part.find((passage) => passage.n === source);
  if (!cited || words.length < 4) return null;
  const best = bestSentence(splitSentences(cited.text), words);
  if (best && best.share >= 0.8 && best.hits >= 4) return { passage: cited.n, evidence: best.sentence };
  return null;
}

function bestSentence(
  sentences: string[],
  words: string[],
): { sentence: string; share: number; hits: number } | null {
  let best: { sentence: string; share: number; hits: number } | null = null;
  for (const sentence of sentences) {
    const have = new Set(normalise(sentence).split(" "));
    const hits = words.filter((word) => have.has(word)).length;
    const share = hits / words.length;
    if (!best || share > best.share) best = { sentence, share, hits };
  }
  return best;
}

/** The engine may say a figure is missing. It may not supply one. */
function numbersGrounded(text: string, sourceDigits: string): boolean {
  for (const match of text.match(/\d[\d.,]*/g) ?? []) {
    const digits = match.replace(/[.,]/g, "");
    if (digits.length > 0 && !sourceDigits.includes(digits)) return false;
  }
  return true;
}

function digitsOf(text: string): string {
  return text.replace(/[.,\s]/g, "");
}

/**
 * Case and punctuation folded away, Turkish dotted and dotless i kept apart.
 *
 * Chinese has no spaces, so each Chinese character is set apart as its own
 * token. A quote of eight characters is then eight tokens to match in order,
 * the same way eight English words would be, and the rules about how many
 * words a quote needs apply to it unchanged.
 */
export function normalise(text: string): string {
  return text
    .normalize("NFKC")
    .toLocaleLowerCase("tr")
    .replace(/\p{Script=Han}/gu, " $& ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** A token worth counting: a Chinese character, or a word long enough to carry meaning. */
function carriesMeaning(token: string): boolean {
  return /^\p{Script=Han}$/u.test(token) || token.length > 3;
}

/** A note has to be a sentence. Five words, or for Chinese ten characters. */
function longEnough(text: string): boolean {
  const tokens = normalise(text).split(" ").filter(Boolean);
  const han = tokens.filter((token) => /^\p{Script=Han}$/u.test(token)).length;
  return han > tokens.length / 2 ? tokens.length >= 10 : tokens.length >= 5;
}

/**
 * The no-model tier.
 *
 * Picks the sentences of a part that carry the most of what the whole document
 * keeps coming back to, with a preference for sentences that state a figure. A
 * point produced this way is the author's sentence and nothing else, so it
 * cannot be wrong about what the text says, only about what matters in it.
 * It is not translated: a Turkish reader of an English document gets English
 * sentences, and the interface says that no model was involved.
 */
export function extractPoints(part: Passage[], documentWeights: Map<string, number>, limit = 2): SummaryPoint[] {
  const candidates: Array<{ score: number; order: number; point: SummaryPoint }> = [];
  let order = 0;

  for (const passage of part) {
    for (const sentence of splitSentences(passage.text)) {
      order += 1;
      const words = normalise(sentence).split(" ").filter(carriesMeaning);
      if (words.length < 6 || sentence.length > 420) continue;
      const weight = words.reduce((acc, word) => acc + (documentWeights.get(word) ?? 0), 0);
      const figures = /\d/.test(sentence) ? 1.25 : 1;
      candidates.push({
        score: (weight / Math.sqrt(words.length)) * figures,
        order,
        point: { text: sentence, passage: passage.n, evidence: sentence },
      });
    }
  }

  return candidates
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .sort((a, b) => a.order - b.order)
    .map((candidate) => candidate.point);
}

/** How often each word of the document occurs, with the commonest words of either language left out. */
export function wordWeights(passages: Passage[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const passage of passages) {
    for (const word of normalise(passage.text).split(" ")) {
      if (!carriesMeaning(word) || COMMON.has(word)) continue;
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }
  // A word that appears once tells nothing about what the document is about.
  for (const [word, count] of counts) if (count < 2) counts.delete(word);
  return counts;
}

const COMMON = new Set(
  (
    "that this with from have will would should could their there which about been were they them than then also into " +
    "için olarak olan bunu buna gibi kadar daha sonra önce ancak fakat veya ile çünkü ayrıca bütün diğer her hiç"
  ).split(" "),
);
