/**
 * Independent check: recomputes the core metrics in TypeScript from the raw
 * Waitlist rows and compares them with what the sheet formulas produce.
 */

import { istSerial } from '../../api/_lib/lead-fields.js';
import type { SheetsClient } from './client.js';
import { isTestEmail, readWaitlist, testPattern } from './archive.js';
import { CALC_TAB, METRIC_KEYS } from './calc.js';
import { ANALYTICS_TAB } from './analytics.js';
import { DASHBOARD_TAB } from './dashboard.js';

const CONTACTED = new Set(['Contacted', 'Interested', 'Converted', 'Not Interested']);

export async function expectedMetrics(client: SheetsClient): Promise<Record<string, number>> {
  const rows = await readWaitlist(client);
  const pattern = testPattern();
  const nowIst = istSerial(new Date().toISOString()) ?? 0;
  const today = Math.floor(nowIst);
  const monIndex = (((today - 25569) % 7) + 7 + 3) % 7; // 1970-01-01 was a Thursday
  const weekStart = today - monIndex;
  const d = new Date(Date.UTC(1899, 11, 30) + today * 86_400_000);
  const monthStart = Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 86_400_000) + 25569;

  const genuineRaw = rows.filter((r) => !isTestEmail(String(r.cells[0]), pattern));
  const seen = new Map<string, { ist: number; status: string; contacted: boolean }>();
  genuineRaw
    .map((r) => {
      const ts = String(r.cells[1] ?? '').trim();
      return { email: String(r.cells[0]).trim().toLowerCase(), ts, ist: istSerial(ts), status: String(r.cells[3] ?? '').trim() || 'Pending', lastContacted: r.cells[10] };
    })
    .filter((l) => l.ist !== null && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(l.ts) && l.status !== 'Duplicate')
    .sort((a, b) => (a.ist as number) - (b.ist as number))
    .forEach((l) => {
      if (!seen.has(l.email)) seen.set(l.email, { ist: l.ist as number, status: l.status, contacted: CONTACTED.has(l.status) || (l.lastContacted ?? '') !== '' });
    });
  const leads = [...seen.values()];
  const day = (l: { ist: number }) => Math.floor(l.ist + 1e-9);
  const count = (f: (l: (typeof leads)[number]) => boolean) => leads.filter(f).length;
  const uniqueEmails = new Set(genuineRaw.map((r) => String(r.cells[0]).trim().toLowerCase())).size;

  return {
    unique: leads.length,
    today: count((l) => day(l) === today),
    week: count((l) => day(l) >= weekStart && day(l) <= today),
    month: count((l) => day(l) >= monthStart && day(l) <= today),
    last24h: count((l) => l.ist > nowIst - 1),
    last7: count((l) => day(l) > today - 7 && day(l) <= today),
    prev7: count((l) => day(l) > today - 14 && day(l) <= today - 7),
    rawGenuine: genuineRaw.length,
    duplicates: Math.max(0, genuineRaw.length - uniqueEmails),
    pending: count((l) => l.status === 'Pending'),
    contacted: count((l) => l.contacted),
    converted: count((l) => l.status === 'Converted'),
    testRows: rows.length - genuineRaw.length,
    rawTotal: rows.length,
    remaining: Math.max(0, 1000 - leads.length),
  };
}

export async function verify(client: SheetsClient): Promise<{ passed: string[]; failed: string[] }> {
  const passed: string[] = [];
  const failed: string[] = [];
  const check = (name: string, ok: boolean, detail = '') => (ok ? passed : failed).push(ok ? name : `${name} ${detail}`);

  const expected = await expectedMetrics(client);
  const actualRows = await client.read(`${CALC_TAB}!J2:J${METRIC_KEYS.length + 1}`);
  const actual = Object.fromEntries(METRIC_KEYS.map((k, i) => [k, actualRows[i]?.[0]]));
  for (const [key, value] of Object.entries(expected)) {
    check(`metric ${key} = ${value}`, actual[key] === value, `(sheet shows ${JSON.stringify(actual[key])})`);
  }

  for (const tab of [DASHBOARD_TAB, ANALYTICS_TAB, CALC_TAB]) {
    const cells = (await client.read(`'${tab}'!A1:AM120`, 'FORMATTED_VALUE')).flat().map(String);
    const errors = cells.filter((v) => /^#(REF|N\/A|VALUE|ERROR|NAME|DIV\/0|NUM)/.test(v));
    check(`${tab}: no formula errors`, errors.length === 0, `(${errors.slice(0, 5).join(', ')})`);
  }

  const meta = await client.meta();
  const charts = (title: string) => meta.sheets.find((s) => s.properties.title === title)?.charts?.length ?? 0;
  check('Dashboard has 4 charts', charts(DASHBOARD_TAB) === 4, `(found ${charts(DASHBOARD_TAB)})`);
  check('Analytics has 4 charts', charts(ANALYTICS_TAB) === 4, `(found ${charts(ANALYTICS_TAB)})`);

  const dashboardText = (await client.read(`'${DASHBOARD_TAB}'!A1:Q70`, 'FORMATTED_VALUE')).flat().join(' ');
  check('Dashboard shows no email addresses', !/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(dashboardText));
  return { passed, failed };
}
