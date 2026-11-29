/** Waitlist tab: headers, backfilled derived fields, and lead-management formatting. Never rewrites lead data. */

import { LEAD_STATUSES, WAITLIST_COLUMNS, istSerial, leadId } from '../../api/_lib/lead-fields.js';
import type { CellValue, SheetMeta, SheetsClient } from './client.js';
import { COLORS, FONTS, NUMBER, STATUS_STYLES, colorStyle, format, grid, quoteTab, sizes, text, type Json } from './theme.js';

export const WAITLIST_TAB = 'Waitlist';
export const TEST_TAB = 'Test Data';
export const TEST_COLUMNS = [...WAITLIST_COLUMNS, 'Archived At (IST)'];
export const MANAGED = 'asimply-setup';

const WIDTHS = [250, 190, 100, 130, 120, 170, 120, 120, 140, 140, 130, 130, 300];

/** Checks A1:D1 are the production headers and fills any blank E1:M1 headers. Throws on conflicts. */
export async function ensureHeaders(client: SheetsClient, apply: boolean): Promise<string[]> {
  const [current = []] = await client.read(`${quoteTab(WAITLIST_TAB)}!A1:M1`, 'FORMATTED_VALUE');
  const missing: string[] = [];
  WAITLIST_COLUMNS.forEach((name, i) => {
    const existing = String(current[i] ?? '').trim();
    if (existing === name) return;
    if (existing !== '' || i < 4) throw new Error(`Waitlist header ${String.fromCharCode(65 + i)}1 is "${existing}", expected "${name}". Resolve manually first.`);
    missing.push(name);
  });
  if (apply && missing.length > 0) {
    await client.write([{ range: `${quoteTab(WAITLIST_TAB)}!A1:M1`, values: [[...WAITLIST_COLUMNS]] }], 'RAW');
  }
  return missing;
}

/** Fills blank Lead ID / Joined (IST) cells derived from the row's own Email + Joined At. */
export async function backfillDerived(client: SheetsClient, apply: boolean): Promise<number> {
  const rows = await client.read(`${quoteTab(WAITLIST_TAB)}!A2:F`);
  const writes: { range: string; values: CellValue[][] }[] = [];
  rows.forEach((cells, i) => {
    const email = String(cells[0] ?? '').trim().toLowerCase();
    const joinedAt = String(cells[1] ?? '').trim();
    const serial = istSerial(joinedAt);
    if (!email || serial === null) return;
    const row = i + 2;
    if (String(cells[4] ?? '') === '') writes.push({ range: `${quoteTab(WAITLIST_TAB)}!E${row}`, values: [[leadId(email, joinedAt)]] });
    if (cells[5] === undefined || cells[5] === '') writes.push({ range: `${quoteTab(WAITLIST_TAB)}!F${row}`, values: [[serial]] });
  });
  if (apply) await client.write(writes, 'RAW');
  return writes.length;
}

/** Removes formatting objects this script manages so a rerun replaces rather than duplicates them. */
export function resetRequests(sheet: SheetMeta): Json[] {
  const sheetId = sheet.properties.sheetId;
  const requests: Json[] = [];
  for (let i = (sheet.conditionalFormats?.length ?? 0) - 1; i >= 0; i--) requests.push({ deleteConditionalFormatRule: { sheetId, index: i } });
  for (const b of sheet.bandedRanges ?? []) requests.push({ deleteBanding: { bandedRangeId: b.bandedRangeId } });
  for (const p of sheet.protectedRanges ?? []) {
    if (p.description?.startsWith(MANAGED)) requests.push({ deleteProtectedRange: { protectedRangeId: p.protectedRangeId } });
  }
  if (sheet.basicFilter) requests.push({ clearBasicFilter: { sheetId } });
  return requests;
}

function tableRequests(sheetId: number, rows: number, cols: number, widths: number[], headerBg: string): Json[] {
  return [
    { updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 1, frozenColumnCount: 1 } }, fields: 'gridProperties.frozenRowCount,gridProperties.frozenColumnCount' } },
    format(grid(sheetId, 0, rows, 0, cols), { text: { font: FONTS.body, size: 10, color: COLORS.ink }, v: 'MIDDLE', padding: { left: 8, right: 8 } }),
    format(grid(sheetId, 0, 1, 0, cols), { bg: headerBg, text: { font: FONTS.heading, size: 10, bold: true, color: COLORS.white }, v: 'MIDDLE', wrap: 'CLIP' }),
    sizes(sheetId, 'ROWS', 0, 1, 38),
    sizes(sheetId, 'ROWS', 1, rows, 30),
    ...widths.map((w, i) => sizes(sheetId, 'COLUMNS', i, i + 1, w)),
    { addBanding: { bandedRange: { range: grid(sheetId, 0, rows, 0, cols), rowProperties: { headerColorStyle: colorStyle(headerBg), firstBandColorStyle: colorStyle(COLORS.white), secondBandColorStyle: colorStyle(COLORS.band) } } } },
    { setBasicFilter: { filter: { range: grid(sheetId, 0, undefined, 0, cols) } } },
  ];
}

function statusRules(sheetId: number, column: number): Json[] {
  return Object.entries(STATUS_STYLES).map(([status, s], index) => ({
    addConditionalFormatRule: {
      index: index + 1,
      rule: {
        ranges: [grid(sheetId, 1, undefined, column, column + 1)],
        booleanRule: { condition: { type: 'TEXT_EQ', values: [{ userEnteredValue: status }] }, format: { backgroundColorStyle: colorStyle(s.bg), textFormat: text({ color: s.fg, bold: true }) } },
      },
    },
  }));
}

export function waitlistFormatRequests(sheet: SheetMeta): Json[] {
  const id = sheet.properties.sheetId;
  const rows = sheet.properties.gridProperties.rowCount;
  const note = (c: number, value: string): Json => ({ updateCells: { range: grid(id, 0, 1, c, c + 1), rows: [{ values: [{ note: value }] }], fields: 'note' } });
  return [
    ...resetRequests(sheet),
    ...tableRequests(id, rows, 13, WIDTHS, COLORS.ink),
    format(grid(id, 1, rows, 1, 2), { text: { font: FONTS.body, size: 9, color: COLORS.muted } }),
    format(grid(id, 1, rows, 3, 4), { h: 'CENTER', text: { size: 9, bold: true } }),
    format(grid(id, 1, rows, 4, 5), { text: { font: FONTS.body, size: 9, color: COLORS.muted } }),
    format(grid(id, 1, rows, 5, 6), { number: NUMBER.dateTime }),
    format(grid(id, 1, rows, 10, 12), { number: NUMBER.date }),
    format(grid(id, 1, rows, 12, 13), { wrap: 'WRAP' }),
    note(1, 'Raw UTC timestamp written by the website API. Do not edit.'),
    note(3, 'Lead status. Choose from the dropdown. The API writes Pending / Duplicate.'),
    note(4, 'Stable lead identifier derived from Email + Joined At.'),
    note(5, 'Signup time in IST (UTC+5:30).'),
    note(6, 'Captured from utm_* parameters on the landing URL, only when present.'),
    {
      setDataValidation: {
        range: grid(id, 1, undefined, 3, 4),
        rule: { condition: { type: 'ONE_OF_LIST', values: LEAD_STATUSES.map((s) => ({ userEnteredValue: s })) }, strict: true, showCustomUi: true },
      },
    },
    { setDataValidation: { range: grid(id, 1, undefined, 10, 12), rule: { condition: { type: 'DATE_IS_VALID' }, strict: true, inputMessage: 'Enter a date, e.g. 5 Dec 2026' } } },
    {
      addConditionalFormatRule: {
        index: 0,
        rule: {
          ranges: [grid(id, 1, undefined, 0, 13)],
          booleanRule: { condition: { type: 'CUSTOM_FORMULA', values: [{ userEnteredValue: '=AND($A2<>"",REGEXMATCH(LOWER($A2),INDIRECT("Calc!AM2")))' }] }, format: { textFormat: text({ color: '#A8A1A6', italic: true }) } },
        },
      },
    },
    ...statusRules(id, 3),
    {
      addConditionalFormatRule: {
        index: 7,
        rule: {
          ranges: [grid(id, 1, undefined, 11, 12)],
          booleanRule: {
            condition: { type: 'CUSTOM_FORMULA', values: [{ userEnteredValue: '=AND(ISNUMBER($L2),$L2<=TODAY(),NOT(REGEXMATCH($D2&"","^(Converted|Not Interested|Duplicate)$")))' }] },
            format: { backgroundColorStyle: colorStyle('#FDECEC'), textFormat: text({ color: '#B42318', bold: true }) },
          },
        },
      },
    },
    { addProtectedRange: { protectedRange: { range: grid(id, 0, undefined, 0, 3), description: `${MANAGED}: API-written columns (Email, Joined At, Source)`, warningOnly: true } } },
    { addProtectedRange: { protectedRange: { range: grid(id, 0, undefined, 4, 9), description: `${MANAGED}: API-written columns (Lead ID, Joined IST, UTM)`, warningOnly: true } } },
    { addProtectedRange: { protectedRange: { range: grid(id, 0, 1, 9, 13), description: `${MANAGED}: header row`, warningOnly: true } } },
  ];
}

export function testDataFormatRequests(sheet: SheetMeta): Json[] {
  const id = sheet.properties.sheetId;
  const rows = sheet.properties.gridProperties.rowCount;
  return [
    ...resetRequests(sheet),
    ...tableRequests(id, rows, TEST_COLUMNS.length, [...WIDTHS, 170], COLORS.muted),
    format(grid(id, 1, rows, 0, TEST_COLUMNS.length), { text: { color: COLORS.muted } }),
    format(grid(id, 1, rows, 5, 6), { number: NUMBER.dateTime }),
    format(grid(id, 1, rows, 10, 12), { number: NUMBER.date }),
    format(grid(id, 1, rows, 13, 14), { number: NUMBER.dateTime }),
    { addProtectedRange: { protectedRange: { range: grid(id), description: `${MANAGED}: archived QA data`, warningOnly: true } } },
  ];
}
