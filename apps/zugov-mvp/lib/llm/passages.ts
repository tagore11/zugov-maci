/**
 * A document, cut into passages a person can be pointed at.
 *
 * A source reference is only useful if the thing it names is short enough to
 * read in a few seconds, so a passage is roughly a paragraph: long paragraphs
 * are cut at sentence ends, and very short ones (a heading, a one-line bullet)
 * are joined to what follows them. Passages are numbered from 1 in reading
 * order and those numbers are what the summary cites.
 *
 * No Node or browser import, so the server and the in-browser model cut the
 * same text into the same pieces.
 */

export interface Passage {
  /** 1-based, in reading order. This is the number a summary line cites. */
  n: number;
  text: string;
}

export const PASSAGE_TARGET_CHARS = 700;
export const PASSAGE_MIN_CHARS = 160;
/**
 * How much text goes to the model in one call. Sized so that one part, the
 * instructions and the answer fit together in the 4096-token window the
 * in-browser models are built with, with room to spare for Turkish, which
 * costs more tokens per word than English.
 */
export const PART_TARGET_CHARS = 2600;
export const MAX_DOCUMENT_CHARS = 300_000;

export function splitSentences(text: string): string[] {
  return text
    // Western sentence ends need a space and a capital after them, so "3.5 GB"
    // and "e.g. this" stay whole. Chinese sentence ends are unambiguous.
    .split(/(?<=[.!?…])\s+(?=[\p{Lu}\p{N}"'(\[])|(?<=[。！？])|\n+/u)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function toPassages(raw: string): Passage[] {
  const text = raw.replace(/\r\n?/g, "\n").replace(/[ \t ]+/g, " ").slice(0, MAX_DOCUMENT_CHARS);
  const paragraphs = text
    .split(/\n\s*\n+/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);

  // Cut what is too long.
  const pieces: string[] = [];
  for (const paragraph of paragraphs) {
    if (paragraph.length <= PASSAGE_TARGET_CHARS * 1.4) {
      pieces.push(paragraph);
      continue;
    }
    let current = "";
    for (const sentence of splitSentences(paragraph)) {
      if (current && current.length + sentence.length + 1 > PASSAGE_TARGET_CHARS) {
        pieces.push(current);
        current = "";
      }
      // A single run-on with no sentence end still has to be cut somewhere.
      if (sentence.length > PASSAGE_TARGET_CHARS * 2) {
        for (let at = 0; at < sentence.length; at += PASSAGE_TARGET_CHARS) {
          pieces.push(sentence.slice(at, at + PASSAGE_TARGET_CHARS));
        }
        continue;
      }
      current = current ? `${current} ${sentence}` : sentence;
    }
    if (current) pieces.push(current);
  }

  // Join what is too short to stand alone onto what follows it.
  const joined: string[] = [];
  let carry = "";
  for (const piece of pieces) {
    const candidate = carry ? `${carry} ${piece}` : piece;
    if (candidate.length < PASSAGE_MIN_CHARS) {
      carry = candidate;
      continue;
    }
    joined.push(candidate);
    carry = "";
  }
  if (carry) {
    if (joined.length > 0 && joined[joined.length - 1].length + carry.length < PASSAGE_TARGET_CHARS * 1.4) {
      joined[joined.length - 1] = `${joined[joined.length - 1]} ${carry}`;
    } else {
      joined.push(carry);
    }
  }

  return joined.map((piece, index) => ({ n: index + 1, text: piece }));
}

/** Passages grouped into the parts the model reads one at a time. */
export function toParts(passages: Passage[]): Passage[][] {
  const parts: Passage[][] = [];
  let current: Passage[] = [];
  let size = 0;
  for (const passage of passages) {
    if (current.length > 0 && size + passage.text.length > PART_TARGET_CHARS) {
      parts.push(current);
      current = [];
      size = 0;
    }
    current.push(passage);
    size += passage.text.length;
  }
  if (current.length > 0) parts.push(current);
  return parts;
}
