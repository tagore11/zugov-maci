import { randomBytes } from "node:crypto";
import { pool, ensureSchema } from "./db";
import type { GroundingReport, Id, MechanismId, Option, PreferenceVector } from "./core/types";
import type { Locale } from "./i18n/locale";
import type { Passage } from "./llm/passages";
import type { SummaryPoint } from "./llm/summary-core";

/**
 * Postgres-backed store, same shape as the file-backed one it replaced.
 *
 * The exported functions are unchanged from the original JSON version on
 * purpose: every route and page in this app calls listDecisions, getDecision,
 * saveDecision, upsertPreference, newId, newSalt and nothing else, so swapping
 * the file for a database touches only this file, exactly as the README said
 * it would.
 */

export interface Decision {
  id: Id;
  /** The community this decision belongs to, from the governance backend. */
  communityId: Id;
  title: string;
  body: string;
  options: Option[];
  mechanismId: MechanismId;
  createdAt: string;
  closesAt: string | null;
  /**
   * One report per reader language. The engine writes in the language of
   * whoever asked, and two readers in two languages must not keep overwriting
   * each other's report.
   */
  grounding: Partial<Record<Locale, GroundingReport>>;
  preferences: PreferenceVector[];
  /**
   * Per-decision salt for the receipt's voter hashes. Generated when the
   * decision is opened, so a hash from one decision cannot be tested against
   * another. Published with the receipt; see lib/core/receipt.ts.
   */
  salt: string;
}

interface Row {
  id: string;
  community_id: string;
  title: string;
  body: string;
  options: Option[];
  mechanism_id: MechanismId;
  created_at: string;
  closes_at: string | null;
  grounding: GroundingReport | Partial<Record<Locale, GroundingReport>> | null;
  preferences: PreferenceVector[];
  salt: string;
}

/** Rows written before the app spoke two languages hold a bare English report. */
function groundingByLocale(stored: Row["grounding"]): Partial<Record<Locale, GroundingReport>> {
  if (!stored) return {};
  return "digest" in stored ? { en: stored as GroundingReport } : (stored as Partial<Record<Locale, GroundingReport>>);
}

function fromRow(row: Row): Decision {
  return {
    id: row.id,
    communityId: row.community_id,
    title: row.title,
    body: row.body,
    options: row.options,
    mechanismId: row.mechanism_id,
    createdAt: row.created_at,
    closesAt: row.closes_at,
    grounding: groundingByLocale(row.grounding),
    preferences: row.preferences,
    salt: row.salt,
  };
}

export async function listDecisions(communityId?: Id): Promise<Decision[]> {
  await ensureSchema();
  const { rows } = communityId
    ? await pool.query<Row>(
        "SELECT * FROM mvp_decisions WHERE community_id = $1 ORDER BY created_at DESC",
        [communityId],
      )
    : await pool.query<Row>("SELECT * FROM mvp_decisions ORDER BY created_at DESC");
  return rows.map(fromRow);
}

export async function getDecision(id: Id): Promise<Decision | null> {
  await ensureSchema();
  const { rows } = await pool.query<Row>("SELECT * FROM mvp_decisions WHERE id = $1", [id]);
  return rows[0] ? fromRow(rows[0]) : null;
}

export async function saveDecision(decision: Decision): Promise<Decision> {
  await ensureSchema();
  await pool.query(
    `INSERT INTO mvp_decisions
       (id, community_id, title, body, options, mechanism_id, created_at, closes_at, grounding, preferences, salt)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     ON CONFLICT (id) DO UPDATE SET
       community_id = EXCLUDED.community_id,
       title = EXCLUDED.title,
       body = EXCLUDED.body,
       options = EXCLUDED.options,
       mechanism_id = EXCLUDED.mechanism_id,
       created_at = EXCLUDED.created_at,
       closes_at = EXCLUDED.closes_at,
       grounding = EXCLUDED.grounding,
       preferences = EXCLUDED.preferences,
       salt = EXCLUDED.salt`,
    [
      decision.id,
      decision.communityId,
      decision.title,
      decision.body,
      JSON.stringify(decision.options),
      decision.mechanismId,
      decision.createdAt,
      decision.closesAt,
      JSON.stringify(decision.grounding),
      JSON.stringify(decision.preferences),
      decision.salt,
    ],
  );
  return decision;
}

/**
 * Record one person's preference.
 *
 * Done under a row lock, inside one transaction. The earlier version read the
 * whole decision, changed it in memory and wrote the whole row back, so two
 * people confirming in the same second could each overwrite the other, and a
 * slow model call that had read the row minutes earlier would erase every vote
 * cast since when it saved its report.
 */
export async function upsertPreference(decisionId: Id, vector: PreferenceVector): Promise<Decision> {
  await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<Row>("SELECT * FROM mvp_decisions WHERE id = $1 FOR UPDATE", [decisionId]);
    if (!rows[0]) throw new Error(`Decision not found: ${decisionId}`);
    const preferences = rows[0].preferences;
    const index = preferences.findIndex((p) => p.subjectId.toLowerCase() === vector.subjectId.toLowerCase());
    if (index >= 0) preferences[index] = vector;
    else preferences.push(vector);
    await client.query("UPDATE mvp_decisions SET preferences = $2 WHERE id = $1", [
      decisionId,
      JSON.stringify(preferences),
    ]);
    await client.query("COMMIT");
    return fromRow({ ...rows[0], preferences });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** Writes one language's report and touches nothing else on the row. */
export async function saveGrounding(decisionId: Id, locale: Locale, report: GroundingReport): Promise<void> {
  await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query<Row>("SELECT * FROM mvp_decisions WHERE id = $1 FOR UPDATE", [decisionId]);
    if (rows[0]) {
      const grounding = { ...groundingByLocale(rows[0].grounding), [locale]: report };
      await client.query("UPDATE mvp_decisions SET grounding = $2 WHERE id = $1", [
        decisionId,
        JSON.stringify(grounding),
      ]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** A file attached to a decision, already read into numbered passages. */
export interface StoredDocument {
  id: Id;
  decisionId: Id;
  name: string;
  chars: number;
  passages: Passage[];
  createdAt: string;
}

export const MAX_DOCUMENTS_PER_DECISION = 8;

export async function listDocuments(decisionId: Id): Promise<StoredDocument[]> {
  await ensureSchema();
  const { rows } = await pool.query<{
    id: string;
    decision_id: string;
    name: string;
    chars: number;
    passages: Passage[];
    created_at: string;
  }>("SELECT * FROM mvp_documents WHERE decision_id = $1 ORDER BY created_at ASC", [decisionId]);
  return rows.map((row) => ({
    id: row.id,
    decisionId: row.decision_id,
    name: row.name,
    chars: row.chars,
    passages: row.passages,
    createdAt: row.created_at,
  }));
}

export async function addDocument(document: StoredDocument): Promise<void> {
  await ensureSchema();
  await pool.query(
    "INSERT INTO mvp_documents (id, decision_id, name, chars, passages, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
    [
      document.id,
      document.decisionId,
      document.name,
      document.chars,
      JSON.stringify(document.passages),
      document.createdAt,
    ],
  );
}

/** One part of one document, summarised once per reader language and kept. */
export interface StoredSummaryPart {
  part: number;
  producedBy: string;
  points: SummaryPoint[];
  dropped: number;
}

export async function listSummaryParts(decisionId: Id, documentId: Id, locale: Locale): Promise<StoredSummaryPart[]> {
  await ensureSchema();
  const { rows } = await pool.query<{ part: number; produced_by: string; points: SummaryPoint[]; dropped: number }>(
    `SELECT part, produced_by, points, dropped FROM mvp_summary_parts
     WHERE decision_id = $1 AND document_id = $2 AND locale = $3 ORDER BY part ASC`,
    [decisionId, documentId, locale],
  );
  return rows.map((row) => ({ part: row.part, producedBy: row.produced_by, points: row.points, dropped: row.dropped }));
}

export async function saveSummaryPart(
  decisionId: Id,
  documentId: Id,
  locale: Locale,
  entry: StoredSummaryPart,
): Promise<void> {
  await ensureSchema();
  await pool.query(
    `INSERT INTO mvp_summary_parts (decision_id, document_id, locale, part, produced_by, points, dropped, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (decision_id, document_id, locale, part) DO UPDATE SET
       produced_by = EXCLUDED.produced_by, points = EXCLUDED.points, dropped = EXCLUDED.dropped`,
    [
      decisionId,
      documentId,
      locale,
      entry.part,
      entry.producedBy,
      JSON.stringify(entry.points),
      entry.dropped,
      new Date().toISOString(),
    ],
  );
}

export function newId(prefix: string): Id {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

export function newSalt(): string {
  return randomBytes(16).toString("hex");
}
