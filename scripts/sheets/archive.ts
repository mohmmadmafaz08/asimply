/**
 * Moves QA / development rows from Waitlist to Test Data.
 * Safety: rows are copied first, each target row is re-verified immediately
 * before one atomic delete batch, and genuine rows are compared afterwards.
 */

import { TEST_EMAIL_PATTERN, istSerial } from '../../api/_lib/lead-fields.js';
import type { CellValue, SheetsClient } from './client.js';
import { quoteTab } from './theme.js';
import { TEST_TAB, WAITLIST_TAB } from './waitlist.js';

export interface WaitlistRow { row: number; cells: CellValue[] }

/** Full test pattern: built-in QA patterns plus exact addresses from WAITLIST_TEST_EMAILS. */
export function testPattern(): string {
  const extra = (process.env.WAITLIST_TEST_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .map((e) => `^${e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
  return [TEST_EMAIL_PATTERN, ...extra].join('|');
}

export function isTestEmail(email: string, pattern = testPattern()): boolean {
  return new RegExp(pattern).test(email.trim().toLowerCase());
}

export async function readWaitlist(client: SheetsClient): Promise<WaitlistRow[]> {
  const rows = await client.read(`${quoteTab(WAITLIST_TAB)}!A2:M`);
  return rows
    .map((cells, i) => ({ row: i + 2, cells }))
    .filter((r) => String(r.cells[0] ?? '').trim() !== '');
}

const key = (cells: CellValue[]): string => `${String(cells[0] ?? '').trim().toLowerCase()}|${String(cells[1] ?? '').trim()}`;

export function splitRows(rows: WaitlistRow[]): { test: WaitlistRow[]; genuine: WaitlistRow[] } {
  const pattern = testPattern();
  const test = rows.filter((r) => isTestEmail(String(r.cells[0]), pattern));
  return { test, genuine: rows.filter((r) => !test.includes(r)) };
}

export async function archiveTestRows(client: SheetsClient, waitlistSheetId: number): Promise<number> {
  const before = splitRows(await readWaitlist(client));
  if (before.test.length === 0) return 0;

  // 1. Copy to Test Data (skip rows already archived by an earlier interrupted run).
  const archived = new Set((await client.read(`${quoteTab(TEST_TAB)}!A2:B`)).map(key));
  const now = istSerial(new Date().toISOString());
  const toCopy = before.test.filter((r) => !archived.has(key(r.cells)));
  if (toCopy.length > 0) {
    await client.append(`${quoteTab(TEST_TAB)}!A:N`, toCopy.map((r) => {
      const cells = Array.from({ length: 13 }, (_, i) => r.cells[i] ?? '');
      return [...cells, now];
    }));
  }
  const nowArchived = new Set((await client.read(`${quoteTab(TEST_TAB)}!A2:B`)).map(key));
  if (!before.test.every((r) => nowArchived.has(key(r.cells)))) throw new Error('Archive copy could not be verified; nothing was deleted.');

  // 2. Re-verify every target row still holds the same record, then delete in one atomic batch.
  const current = await client.read(`${quoteTab(WAITLIST_TAB)}!A1:B`);
  for (const r of before.test) {
    if (key(current[r.row - 1] ?? []) !== key(r.cells)) throw new Error(`Row ${r.row} changed since it was read; nothing was deleted. Rerun the script.`);
  }
  const descending = [...before.test].sort((a, b) => b.row - a.row);
  await client.batchUpdate(descending.map((r) => ({
    deleteDimension: { range: { sheetId: waitlistSheetId, dimension: 'ROWS', startIndex: r.row - 1, endIndex: r.row } },
  })));

  // 3. Every genuine row must still be present.
  const after = new Set((await readWaitlist(client)).map((r) => key(r.cells)));
  const lost = before.genuine.filter((r) => !after.has(key(r.cells)));
  if (lost.length > 0) throw new Error(`${lost.length} genuine row(s) missing after archive. Restore from the backup tab.`);
  return before.test.length;
}
