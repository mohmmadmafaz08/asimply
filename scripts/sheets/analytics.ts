/** Analytics tab: data health, detailed growth tables (mirrored from Calc) and four charts. */

import type { CellValue } from './client.js';
import { chart } from './charts.js';
import { CALC_TAB, metric } from './calc.js';
import { COLORS, FONTS, NUMBER, bottomBorder, format, grid, sizes, type Json } from './theme.js';

export const ANALYTICS_TAB = 'Analytics';
export const ANALYTICS_ROWS = 2100;
export const ANALYTICS_COLS = 17;

const WIDTHS = [24, 170, 80, 24, 170, 80, 90, 24, 120, 80, 24, 120, 80, 24, 110, 90, 24];

/** Mirrored tables: [section label, top-left A1, Calc source]. Row numbers are 1-based. */
export const TABLES = {
  daily: { label: 'DAILY SIGNUPS · LAST 30 DAYS', at: 'B12', src: 'L1:M31', rows: 31, c0: 1, width: 2 },
  weekly: { label: 'WEEKLY · LAST 12 WEEKS', at: 'E12', src: 'R1:T13', rows: 13, c0: 4, width: 3 },
  monthly: { label: 'MONTHLY · LAST 12 MONTHS', at: 'I12', src: 'V1:W13', rows: 13, c0: 8, width: 2 },
  weekday: { label: 'SIGNUPS BY DAY OF WEEK', at: 'L12', src: 'Y1:Z8', rows: 8, c0: 11, width: 2 },
  cumulative: { label: 'CUMULATIVE GROWTH', at: 'O12', src: 'O1:P2000', rows: 2000, c0: 14, width: 2 },
  sources: { label: 'ACQUISITION SOURCES', at: 'L23', src: 'AB1:AC11', rows: 11, c0: 11, width: 2 },
  status: { label: 'LEAD STATUS', at: 'I28', src: 'AE1:AF6', rows: 6, c0: 8, width: 2 },
  progress: { label: 'PROGRESS TO 1,000', at: 'E28', src: 'AH1:AJ2', rows: 2, c0: 4, width: 3 },
} as const;

type TableKey = keyof typeof TABLES;

/** 0-based row index of a table's header row. */
export function tableRow(key: TableKey): number {
  return Number(TABLES[key].at.replace(/^[A-Z]+/, '')) - 1;
}

/** GridRange of one column of a mirrored table (header included). */
export function tableColumn(sheetId: number, key: TableKey, offset: number): Json {
  const t = TABLES[key];
  const r0 = tableRow(key);
  return grid(sheetId, r0, r0 + t.rows, t.c0 + offset, t.c0 + offset + 1);
}

const HEALTH: [string, string, keyof typeof NUMBER][] = [
  ['Raw rows in Waitlist', 'rawTotal', 'integer'],
  ['Test / QA rows excluded', 'testRows', 'integer'],
  ['Duplicate submissions', 'duplicates', 'integer'],
  ['Unique genuine leads', 'unique', 'integer'],
];
const RATES: [string, string, keyof typeof NUMBER][] = [
  ['Weekly growth', 'wow', 'signedPercent'],
  ['Conversion rate', 'conversion', 'percent'],
  ['Avg daily signups (≤30d)', 'avgDaily', 'decimal'],
  ['Progress to 1,000', 'progress', 'percent'],
];

export function analyticsValues(): { range: string; values: CellValue[][] }[] {
  const r = (a1: string, values: CellValue[][]) => ({ range: `${ANALYTICS_TAB}!${a1}`, values });
  const out = [
    r('B2', [['Growth Analytics']]),
    r('B3', [[`="Unique genuine leads only · QA/test rows and duplicates excluded · IST · Updated "&TEXT(${metric('updated')},"d mmm yyyy, h:mm am/pm")`]]),
    r('B5', [['DATA HEALTH']]),
    r('E5', [['KEY RATES']]),
    r('B6:C9', HEALTH.map(([label, key]) => [label, `=${metric(key)}`])),
    r('E6:F9', RATES.map(([label, key]) => [label, `=${metric(key)}`])),
  ];
  for (const t of Object.values(TABLES)) {
    const row = Number(t.at.replace(/^[A-Z]+/, ''));
    out.push(r(`${t.at.replace(/\d+$/, '')}${row - 1}`, [[t.label]]));
    out.push(r(t.at, [[`={${CALC_TAB}!${t.src}}`]]));
  }
  return out;
}

export function analyticsFormatRequests(id: number): Json[] {
  const requests: Json[] = [
    { updateSheetProperties: { properties: { sheetId: id, gridProperties: { rowCount: ANALYTICS_ROWS, columnCount: ANALYTICS_COLS, hideGridlines: true, frozenRowCount: 0, frozenColumnCount: 0 } }, fields: 'gridProperties(rowCount,columnCount,hideGridlines,frozenRowCount,frozenColumnCount)' } },
    format(grid(id), { bg: COLORS.white, text: { font: FONTS.body, size: 10, color: COLORS.ink }, v: 'MIDDLE' }),
    ...WIDTHS.map((w, i) => sizes(id, 'COLUMNS', i, i + 1, w)),
    sizes(id, 'ROWS', 0, 1, 16),
    sizes(id, 'ROWS', 1, 2, 40),
    sizes(id, 'ROWS', 43, 80, 20),
    format(grid(id, 1, 2, 1, 2), { text: { font: FONTS.heading, size: 22, bold: true, color: COLORS.ink }, wrap: 'OVERFLOW_CELL' }),
    format(grid(id, 2, 3, 1, 2), { text: { size: 10, color: COLORS.muted }, wrap: 'OVERFLOW_CELL' }),
    format(grid(id, 4, 5, 1, 7), { text: { font: FONTS.heading, size: 9, bold: true, color: COLORS.accent } }),
    format(grid(id, 5, 9, 1, 2), { text: { color: COLORS.muted } }),
    format(grid(id, 5, 9, 4, 5), { text: { color: COLORS.muted } }),
    format(grid(id, 5, 9, 2, 3), { number: NUMBER.integer, h: 'RIGHT', text: { font: FONTS.heading, bold: true } }),
    ...RATES.map(([, , n], i) => format(grid(id, 5 + i, 6 + i, 5, 6), { number: NUMBER[n], h: 'RIGHT', text: { font: FONTS.heading, bold: true } })),
    ...[5, 6, 7, 8].flatMap((r) => [bottomBorder(grid(id, r, r + 1, 1, 3), COLORS.line), bottomBorder(grid(id, r, r + 1, 4, 6), COLORS.line)]),
  ];
  for (const [key, t] of Object.entries(TABLES) as [TableKey, (typeof TABLES)[TableKey]][]) {
    const r0 = tableRow(key);
    requests.push(
      format(grid(id, r0 - 1, r0, t.c0, t.c0 + t.width), { text: { font: FONTS.heading, size: 9, bold: true, color: COLORS.accent }, wrap: 'OVERFLOW_CELL' }),
      format(grid(id, r0, r0 + 1, t.c0, t.c0 + t.width), { text: { size: 9, bold: true, color: COLORS.muted } }),
      bottomBorder(grid(id, r0, r0 + 1, t.c0, t.c0 + t.width), COLORS.ink),
      // No integer format on chart series: it makes small-count axes repeat labels (0, 0, 1, 1).
      format(grid(id, r0 + 1, r0 + t.rows, t.c0 + 1, t.c0 + t.width), { h: 'RIGHT' }),
    );
  }
  const first = (key: TableKey, n: { type: string; pattern: string }) =>
    format(grid(id, tableRow(key) + 1, tableRow(key) + TABLES[key].rows, TABLES[key].c0, TABLES[key].c0 + 1), { number: n });
  requests.push(
    first('daily', NUMBER.shortDate),
    first('weekly', NUMBER.shortDate),
    first('monthly', NUMBER.month),
    first('cumulative', NUMBER.date),
    format(grid(id, tableRow('weekly') + 1, tableRow('weekly') + 13, 6, 7), { number: NUMBER.signedPercent, h: 'RIGHT' }),
  );
  return requests;
}

export function analyticsCharts(id: number): Json[] {
  const left = { sheetId: id, col: 1 };
  const right = { sheetId: id, col: 8 };
  return [
    chart({ title: 'Weekly signup growth', subtitle: 'Signups per week (Mon–Sun) · last 12 weeks', type: 'COLUMN', domain: tableColumn(id, 'weekly', 0), series: [{ range: tableColumn(id, 'weekly', 1), color: COLORS.accent }], at: { ...left, row: 44 }, width: 614, height: 280 }),
    chart({ title: 'Monthly signup trend', subtitle: 'Last 12 months', type: 'COLUMN', domain: tableColumn(id, 'monthly', 0), series: [{ range: tableColumn(id, 'monthly', 1), color: COLORS.ink }], at: { ...right, row: 44 }, width: 424, height: 280 }),
    chart({ title: 'Signup activity by day of week', subtitle: 'All genuine signups · IST', type: 'COLUMN', domain: tableColumn(id, 'weekday', 0), series: [{ range: tableColumn(id, 'weekday', 1), color: COLORS.accent }], at: { ...left, row: 59 }, width: 614, height: 280 }),
    chart({ title: 'Progress toward 1,000 signups', subtitle: 'Unique genuine leads vs remaining', type: 'BAR', stacked: true, legend: true, domain: tableColumn(id, 'progress', 0), series: [{ range: tableColumn(id, 'progress', 1), color: COLORS.accent }, { range: tableColumn(id, 'progress', 2), color: COLORS.track }], at: { ...right, row: 59 }, width: 424, height: 200 }),
  ];
}
