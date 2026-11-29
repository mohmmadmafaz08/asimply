/**
 * Minimal Google Sheets API v4 client for the waitlist, authenticated as a
 * service account (server-side only; nothing here is ever sent to the browser).
 *
 * Required environment variables:
 *   GOOGLE_SHEET_ID               spreadsheet id from the sheet URL
 *   GOOGLE_SHEET_NAME             tab name (e.g. "Waitlist")
 *   GOOGLE_SERVICE_ACCOUNT_EMAIL  service account client_email
 *   GOOGLE_PRIVATE_KEY            service account private_key (PEM)
 */

import { JWT } from 'google-auth-library';

const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';
const REQUEST_TIMEOUT_MS = 8000;

export interface SheetsConfig {
  sheetId: string;
  sheetName: string;
  clientEmail: string;
  privateKey: string;
}

export type SheetsStage = 'config' | 'google_auth' | 'spreadsheet_read' | 'spreadsheet_append' | 'spreadsheet_update';

/** Error with a stage and sanitized details that are safe to log. */
export class SheetsError extends Error {
  constructor(
    readonly stage: SheetsStage,
    message: string,
    readonly httpStatus?: number,
    readonly googleStatus?: string,
  ) {
    super(message);
    this.name = 'SheetsError';
  }
}

function readEnv(name: string): string {
  let value = (process.env[name] ?? '').trim();
  // Tolerate values pasted with surrounding quotes, e.g. "abc" or 'abc'.
  if (value.length >= 2 && (value[0] === '"' || value[0] === "'") && value.endsWith(value[0])) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

/** Accepts real newlines, escaped "\n" sequences, and CRLF line endings. */
export function normalizePrivateKey(raw: string): string {
  return raw.replace(/\\r\\n|\\n|\\r/g, '\n').replace(/\r\n?/g, '\n').trim() + '\n';
}

export function getSheetsConfig(): SheetsConfig {
  const values = {
    GOOGLE_SHEET_ID: readEnv('GOOGLE_SHEET_ID'),
    GOOGLE_SHEET_NAME: readEnv('GOOGLE_SHEET_NAME'),
    GOOGLE_SERVICE_ACCOUNT_EMAIL: readEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL'),
    GOOGLE_PRIVATE_KEY: readEnv('GOOGLE_PRIVATE_KEY'),
  };
  const missing = Object.entries(values).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length > 0) {
    throw new SheetsError('config', `Missing environment variables: ${missing.join(', ')}`);
  }

  const privateKey = normalizePrivateKey(values.GOOGLE_PRIVATE_KEY);
  if (!privateKey.includes('-----BEGIN PRIVATE KEY-----') || !privateKey.includes('-----END PRIVATE KEY-----')) {
    throw new SheetsError('config', 'GOOGLE_PRIVATE_KEY is not a PEM private key (expected BEGIN/END PRIVATE KEY lines).');
  }

  return {
    sheetId: values.GOOGLE_SHEET_ID,
    sheetName: values.GOOGLE_SHEET_NAME,
    clientEmail: values.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    privateKey,
  };
}

/** Removes anything that looks like an email address and caps length. */
export function sanitize(message: string): string {
  return message.replace(/[^\s@'"]+@[^\s@'"]+/g, '[redacted]').slice(0, 300);
}

function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${REQUEST_TIMEOUT_MS}ms`)), REQUEST_TIMEOUT_MS);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (err: unknown) => { clearTimeout(timer); reject(err); },
    );
  });
}

let cachedClient: { identity: string; client: JWT } | null = null;

/** Returns an OAuth access token; google-auth-library caches it until expiry. */
export async function getAccessToken(cfg: SheetsConfig): Promise<string> {
  const identity = `${cfg.clientEmail}\n${cfg.privateKey}`;
  if (!cachedClient || cachedClient.identity !== identity) {
    cachedClient = { identity, client: new JWT({ email: cfg.clientEmail, key: cfg.privateKey, scopes: [SHEETS_SCOPE] }) };
  }
  try {
    const { token } = await withTimeout(cachedClient.client.getAccessToken(), 'Google token request');
    if (!token) throw new Error('Google returned an empty access token');
    return token;
  } catch (err) {
    cachedClient = null;
    throw new SheetsError('google_auth', describeAuthError(err));
  }
}

function describeAuthError(err: unknown): string {
  const data = (err as { response?: { data?: { error?: unknown; error_description?: unknown } } })?.response?.data;
  if (data && typeof data.error === 'string') {
    const detail = typeof data.error_description === 'string' ? `: ${data.error_description}` : '';
    return sanitize(`${data.error}${detail}`);
  }
  return sanitize(err instanceof Error ? err.message : String(err));
}

/** A1 range for the configured tab, with the tab name quoted safely. */
export function tabRange(cfg: SheetsConfig, cells: string): string {
  return `'${cfg.sheetName.replace(/'/g, "''")}'!${cells}`;
}

async function sheetsRequest<T>(
  stage: SheetsStage,
  cfg: SheetsConfig,
  token: string,
  path: string,
  init: { method: 'GET' | 'POST' | 'PUT'; body?: unknown },
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${SHEETS_API}/${encodeURIComponent(cfg.sheetId)}${path}`, {
      method: init.method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    throw new SheetsError(stage, `Network error: ${sanitize(err instanceof Error ? err.message : String(err))}`);
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const apiError = (payload as { error?: { message?: unknown; status?: unknown } } | null)?.error;
    const message = typeof apiError?.message === 'string' ? apiError.message : `HTTP ${response.status}`;
    const status = typeof apiError?.status === 'string' ? apiError.status : undefined;
    throw new SheetsError(stage, sanitize(message), response.status, status);
  }
  return payload as T;
}

/**
 * Reads a range such as "A:B" or "A12:B12". Returns rows aligned to sheet rows:
 * index 0 is the range's first row (row 1 for whole-column ranges). Cells are strings.
 */
export async function readRows(cfg: SheetsConfig, token: string, cells: string): Promise<string[][]> {
  const range = encodeURIComponent(tabRange(cfg, cells));
  const data = await sheetsRequest<{ range?: string; values?: unknown[][] }>(
    'spreadsheet_read', cfg, token, `/values/${range}?majorDimension=ROWS`, { method: 'GET' },
  );
  const requestedStart = parseFirstRow(`!${cells}`) ?? 1;
  const startRow = parseFirstRow(data.range) ?? requestedStart;
  const rows: string[][] = Array.from({ length: Math.max(0, startRow - requestedStart) }, () => []);
  for (const row of data.values ?? []) {
    rows.push((row ?? []).map((cell) => (typeof cell === 'string' ? cell : String(cell ?? ''))));
  }
  return rows;
}

/**
 * Appends one row. RAW input (no formulas) and INSERT_ROWS, so concurrent
 * appends insert new rows instead of writing into the same empty row.
 * Note: under concurrency the row number Sheets reports can shift afterwards,
 * so callers must not rely on it.
 */
export async function appendRow(cfg: SheetsConfig, token: string, values: (string | number)[]): Promise<void> {
  const range = encodeURIComponent(tabRange(cfg, 'A:M'));
  const data = await sheetsRequest<{ updates?: { updatedRows?: number } }>(
    'spreadsheet_append', cfg, token,
    `/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    { method: 'POST', body: { majorDimension: 'ROWS', values: [values] } },
  );
  if (data.updates?.updatedRows !== 1) {
    throw new SheetsError('spreadsheet_append', `Append reported ${data.updates?.updatedRows ?? 0} updated rows`);
  }
}

/** Overwrites a single cell that this request itself wrote (RAW input). */
export async function updateCell(cfg: SheetsConfig, token: string, cell: string, value: string): Promise<void> {
  const range = encodeURIComponent(tabRange(cfg, cell));
  await sheetsRequest('spreadsheet_update', cfg, token, `/values/${range}?valueInputOption=RAW`, {
    method: 'PUT',
    body: { majorDimension: 'ROWS', values: [[value]] },
  });
}

/** "'Waitlist'!A12:D12" -> 12; "Waitlist!A:A" -> null */
export function parseFirstRow(range: string | undefined): number | null {
  const match = range?.match(/![A-Z]+(\d+)/);
  return match ? Number(match[1]) : null;
}
