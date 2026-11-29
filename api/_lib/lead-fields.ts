/**
 * Waitlist sheet layout and derived lead fields, shared by the API and the
 * spreadsheet setup script (scripts/sheets). Columns A–D are the original
 * production contract and must never move.
 */

import { createHash } from 'crypto';

export const WAITLIST_COLUMNS = [
  'Email',          // A  written by API
  'Joined At',      // B  written by API (raw UTC ISO timestamp)
  'Source',         // C  written by API
  'Status',         // D  written by API, then managed by the team
  'Lead ID',        // E  written by API (deterministic)
  'Joined (IST)',   // F  written by API (date-time serial, IST)
  'UTM Source',     // G  written by API when present in the landing URL
  'UTM Medium',     // H  written by API when present
  'UTM Campaign',   // I  written by API when present
  'Campaign',       // J  team-managed
  'Last Contacted', // K  team-managed
  'Follow-up Date', // L  team-managed
  'Notes',          // M  team-managed
] as const;

/** Number of leading columns the API writes on every signup (A–I). */
export const API_COLUMN_COUNT = 9;

export const LEAD_STATUSES = ['Pending', 'Contacted', 'Interested', 'Converted', 'Not Interested', 'Duplicate'] as const;

/**
 * Lowercased emails matching this RE2/JS pattern are QA or development
 * entries: excluded from business metrics and archived to "Test Data".
 */
export const TEST_EMAIL_PATTERN =
  '@example\\.(com|net|org)$|\\.(test|invalid|example|localhost)$|^waitlist-qa|hyperlink-qa';

const BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** Stable, non-reversible ID for a submission, e.g. "AS-7K3M9Q2D". */
export function leadId(email: string, joinedAtIso: string): string {
  const digest = createHash('sha256').update(`${email}|${joinedAtIso}`).digest();
  let id = '';
  for (let i = 0; i < 8; i++) id += BASE32[digest[i] % 32];
  return `AS-${id}`;
}

/** Google Sheets date-time serial in IST (UTC+5:30) for an ISO timestamp, or null. */
export function istSerial(isoTimestamp: string): number | null {
  const ms = Date.parse(isoTimestamp);
  if (Number.isNaN(ms)) return null;
  return ms / 86_400_000 + 25_569 + 5.5 / 24;
}
