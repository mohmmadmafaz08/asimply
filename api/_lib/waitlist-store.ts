/**
 * Waitlist registration backed by Google Sheets (columns: Email | Joined At | Source | Status).
 *
 * Duplicate handling (Sheets has no unique constraint or conditional write,
 * so a read-then-append can never be fully atomic):
 * 1. Requests for the same email are serialised within one server instance.
 * 2. Read columns A:B; if the email exists, report "already_joined" (no write).
 * 3. Otherwise append a row, then re-read. If another row for the same email
 *    has an earlier Joined At, this request lost a race: it re-reads its own
 *    row to confirm the position, sets that row's Status to "Duplicate", and
 *    reports "already_joined". Rows are never deleted, and no row except the
 *    one this request wrote is ever changed.
 * Residual risk: concurrent submissions of one email that land on different
 * instances in the same instant can both end up "Pending". A strict guarantee
 * needs a store with an atomic lock (for example Redis SET NX).
 */

import { appendRow, getAccessToken, readRows, sanitize, updateCell, type SheetsConfig } from './google-sheets.js';
import { istSerial, leadId, WAITLIST_COLUMNS } from './lead-fields.js';
import type { WaitlistAttribution, WaitlistSuccessStatus } from '../../src/lib/waitlist-contract.js';

const DEFAULT_SOURCE = 'Website';
const DEFAULT_STATUS = 'Pending';
const DUPLICATE_STATUS = 'Duplicate';

export type StageLogger = (stage: string, event: string, extra?: Record<string, unknown>) => void;

export interface RegistrationResult {
  status: WaitlistSuccessStatus;
  joinedAt?: string;
}

interface Match { row: number; joinedAt: string }

function matchesFor(rows: string[][], email: string): Match[] {
  const found: Match[] = [];
  rows.forEach((cells, index) => {
    if ((cells[0] ?? '').trim().toLowerCase() === email) found.push({ row: index + 1, joinedAt: cells[1] ?? '' });
  });
  return found;
}

const inFlight = new Map<string, Promise<unknown>>();

/** Runs registrations for the same email one at a time within this instance. */
export async function registerEmail(
  cfg: SheetsConfig,
  email: string,
  utm: WaitlistAttribution,
  log: StageLogger,
): Promise<RegistrationResult> {
  const previous = inFlight.get(email) ?? Promise.resolve();
  const current = previous.catch(() => undefined).then(() => register(cfg, email, utm, log));
  inFlight.set(email, current);
  try {
    return await current;
  } finally {
    if (inFlight.get(email) === current) inFlight.delete(email);
  }
}

async function register(cfg: SheetsConfig, email: string, utm: WaitlistAttribution, log: StageLogger): Promise<RegistrationResult> {
  const token = await getAccessToken(cfg);
  log('google_auth', 'ok');

  const rows = await readRows(cfg, token, 'A:B');
  log('spreadsheet_read', 'ok', { rows: rows.length });

  if (matchesFor(rows, email).length > 0) {
    log('duplicate_check', 'existing_registration');
    return { status: 'already_joined' };
  }
  log('duplicate_check', 'not_found');

  if (rows.every((cells) => cells.every((cell) => cell.trim() === ''))) {
    await appendRow(cfg, token, [...WAITLIST_COLUMNS]);
    log('spreadsheet_append', 'header_written');
  }

  // Columns A–I (see lead-fields.ts). Team-managed columns J–M are left empty.
  const joinedAt = new Date().toISOString();
  await appendRow(cfg, token, [
    email, joinedAt, DEFAULT_SOURCE, DEFAULT_STATUS,
    leadId(email, joinedAt), istSerial(joinedAt) ?? '',
    utm.source, utm.medium, utm.campaign,
  ]);
  log('spreadsheet_append', 'ok', { utm: Boolean(utm.source || utm.medium || utm.campaign) });

  try {
    const lostRace = await resolveRace(cfg, token, email, joinedAt, log);
    if (lostRace) return { status: 'already_joined' };
  } catch (err) {
    // The append succeeded, so the registration is stored either way.
    log('concurrency_check', 'error', { error: sanitize(err instanceof Error ? err.message : String(err)) });
  }
  return { status: 'joined', joinedAt };
}

/** Returns true when an earlier row for the same email exists (this request's row is then flagged). */
async function resolveRace(cfg: SheetsConfig, token: string, email: string, joinedAt: string, log: StageLogger): Promise<boolean> {
  const matches = matchesFor(await readRows(cfg, token, 'A:B'), email);
  const earliest = matches.reduce<Match | null>((min, m) => (!min || m.joinedAt < min.joinedAt ? m : min), null);
  if (!earliest || earliest.joinedAt >= joinedAt) {
    log('concurrency_check', 'ok', { matches: matches.length });
    return false;
  }

  const mine = matches.filter((m) => m.joinedAt === joinedAt);
  if (mine.length === 1) {
    // Confirm the row has not shifted since the read before writing to it.
    const [cells] = await readRows(cfg, token, `A${mine[0].row}:B${mine[0].row}`);
    if (cells?.[0]?.trim().toLowerCase() === email && cells[1] === joinedAt) {
      await updateCell(cfg, token, `D${mine[0].row}`, DUPLICATE_STATUS);
      log('concurrency_check', 'duplicate_marked', { matches: matches.length });
      return true;
    }
  }
  log('concurrency_check', 'duplicate_unmarked', { matches: matches.length });
  return true;
}
