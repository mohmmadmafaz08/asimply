/** Thin Google Sheets API v4 client for the setup script (service account, server-side only). */

import { getAccessToken, getSheetsConfig, sanitize, type SheetsConfig } from '../../api/_lib/google-sheets.js';
import type { Json } from './theme.js';

const API = 'https://sheets.googleapis.com/v4/spreadsheets';
const TIMEOUT_MS = 60_000;

export interface SheetMeta {
  properties: { sheetId: number; title: string; index: number; hidden?: boolean; gridProperties: { rowCount: number; columnCount: number } };
  charts?: { chartId: number }[];
  conditionalFormats?: unknown[];
  bandedRanges?: { bandedRangeId: number }[];
  protectedRanges?: { protectedRangeId: number; description?: string }[];
  merges?: unknown[];
  basicFilter?: unknown;
}

export interface SpreadsheetMeta {
  properties: { title: string; timeZone: string; autoRecalc: string };
  sheets: SheetMeta[];
}

export type CellValue = string | number | boolean | null;

export class SheetsClient {
  private constructor(readonly cfg: SheetsConfig, private readonly token: string) {}

  static async connect(): Promise<SheetsClient> {
    const cfg = getSheetsConfig();
    return new SheetsClient(cfg, await getAccessToken(cfg));
  }

  private async request<T>(path: string, method: 'GET' | 'POST' | 'PUT' = 'GET', body?: unknown): Promise<T> {
    const response = await fetch(`${API}/${encodeURIComponent(this.cfg.sheetId)}${path}`, {
      method,
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    if (!response.ok) {
      throw new Error(`Sheets API ${response.status}: ${sanitize(payload?.error?.message ?? 'unknown error')}`);
    }
    return payload as T;
  }

  meta(): Promise<SpreadsheetMeta> {
    const fields = 'properties(title,timeZone,autoRecalc),sheets(properties,charts(chartId),conditionalFormats,bandedRanges(bandedRangeId),protectedRanges(protectedRangeId,description),merges,basicFilter)';
    return this.request(`?fields=${encodeURIComponent(fields)}`);
  }

  async batchUpdate(requests: Json[]): Promise<{ replies?: Json[] }> {
    if (requests.length === 0) return { replies: [] };
    return this.request(':batchUpdate', 'POST', { requests });
  }

  async read(range: string, render: 'UNFORMATTED_VALUE' | 'FORMATTED_VALUE' = 'UNFORMATTED_VALUE'): Promise<CellValue[][]> {
    const data = await this.request<{ values?: CellValue[][] }>(
      `/values/${encodeURIComponent(range)}?valueRenderOption=${render}&dateTimeRenderOption=SERIAL_NUMBER`,
    );
    return data.values ?? [];
  }

  /** RAW for user data; USER_ENTERED only for formulas and labels this script owns. */
  async write(data: { range: string; values: CellValue[][] }[], mode: 'RAW' | 'USER_ENTERED'): Promise<void> {
    if (data.length === 0) return;
    await this.request('/values:batchUpdate', 'POST', { valueInputOption: mode, data });
  }

  async append(range: string, values: CellValue[][]): Promise<void> {
    await this.request(`/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, 'POST', {
      majorDimension: 'ROWS',
      values,
    });
  }
}
