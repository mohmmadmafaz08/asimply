/** Asimply brand tokens (from src/index.css) and Sheets API request builders. */

export const COLORS = {
  ink: '#2E1F27',
  muted: '#6E6670',
  accent: '#0A35FF',
  accentSoft: '#E8EDFF',
  paper: '#F7F6F4',
  card: '#FBFAF8',
  line: '#E7E4DF',
  band: '#FAFAF8',
  white: '#FFFFFF',
  track: '#ECEAE6',
} as const;

export const STATUS_STYLES: Record<string, { bg: string; fg: string }> = {
  Pending: { bg: '#FFF4DB', fg: '#8A5A00' },
  Contacted: { bg: '#E8EDFF', fg: '#0A35FF' },
  Interested: { bg: '#EFE9FF', fg: '#5B3CC4' },
  Converted: { bg: '#E3F5EA', fg: '#1E7A43' },
  'Not Interested': { bg: '#F1F0EE', fg: '#6E6670' },
  Duplicate: { bg: '#FDECEC', fg: '#B42318' },
};

export const FONTS = { heading: 'Plus Jakarta Sans', body: 'Inter' } as const;

export type Json = Record<string, unknown>;

export function rgb(hex: string): Json {
  const n = parseInt(hex.slice(1), 16);
  return { red: ((n >> 16) & 255) / 255, green: ((n >> 8) & 255) / 255, blue: (n & 255) / 255 };
}

export function colorStyle(hex: string): Json {
  return { rgbColor: rgb(hex) };
}

/** 0-based GridRange with exclusive ends; omit ends for unbounded ranges. */
export function grid(sheetId: number, r0?: number, r1?: number, c0?: number, c1?: number): Json {
  const range: Json = { sheetId };
  if (r0 !== undefined) range.startRowIndex = r0;
  if (r1 !== undefined) range.endRowIndex = r1;
  if (c0 !== undefined) range.startColumnIndex = c0;
  if (c1 !== undefined) range.endColumnIndex = c1;
  return range;
}

export interface TextStyle {
  font?: string;
  size?: number;
  bold?: boolean;
  italic?: boolean;
  color?: string;
}

export function text(style: TextStyle): Json {
  const t: Json = {};
  if (style.font) t.fontFamily = style.font;
  if (style.size) t.fontSize = style.size;
  if (style.bold !== undefined) t.bold = style.bold;
  if (style.italic !== undefined) t.italic = style.italic;
  if (style.color) t.foregroundColorStyle = colorStyle(style.color);
  return t;
}

export interface CellStyle {
  bg?: string;
  text?: TextStyle;
  h?: 'LEFT' | 'CENTER' | 'RIGHT';
  v?: 'TOP' | 'MIDDLE' | 'BOTTOM';
  wrap?: 'WRAP' | 'CLIP' | 'OVERFLOW_CELL';
  number?: { type: string; pattern: string };
  padding?: { top?: number; right?: number; bottom?: number; left?: number };
}

/** repeatCell request that sets only the given format properties. */
export function format(range: Json, style: CellStyle): Json {
  const f: Json = {};
  const fields: string[] = [];
  if (style.bg) { f.backgroundColorStyle = colorStyle(style.bg); fields.push('backgroundColorStyle'); }
  if (style.text) { f.textFormat = text(style.text); fields.push(...Object.keys(f.textFormat as Json).map((k) => `textFormat.${k}`)); }
  if (style.h) { f.horizontalAlignment = style.h; fields.push('horizontalAlignment'); }
  if (style.v) { f.verticalAlignment = style.v; fields.push('verticalAlignment'); }
  if (style.wrap) { f.wrapStrategy = style.wrap; fields.push('wrapStrategy'); }
  if (style.number) { f.numberFormat = style.number; fields.push('numberFormat'); }
  if (style.padding) { f.padding = style.padding; fields.push('padding'); }
  return { repeatCell: { range, cell: { userEnteredFormat: f }, fields: fields.map((x) => `userEnteredFormat.${x}`).join(',') } };
}

export function sizes(sheetId: number, dimension: 'ROWS' | 'COLUMNS', start: number, end: number, pixelSize: number): Json {
  return { updateDimensionProperties: { range: { sheetId, dimension, startIndex: start, endIndex: end }, properties: { pixelSize }, fields: 'pixelSize' } };
}

export function merge(range: Json): Json {
  return { mergeCells: { range, mergeType: 'MERGE_ALL' } };
}

export function box(range: Json, hex: string, style = 'SOLID'): Json {
  const side = { style, colorStyle: colorStyle(hex) };
  return { updateBorders: { range, top: side, bottom: side, left: side, right: side } };
}

export function bottomBorder(range: Json, hex: string, style = 'SOLID'): Json {
  return { updateBorders: { range, bottom: { style, colorStyle: colorStyle(hex) } } };
}

export const NUMBER = {
  integer: { type: 'NUMBER', pattern: '#,##0' },
  decimal: { type: 'NUMBER', pattern: '#,##0.0' },
  percent: { type: 'PERCENT', pattern: '0%' },
  signedPercent: { type: 'PERCENT', pattern: '+0%;-0%;0%' },
  date: { type: 'DATE', pattern: 'd mmm yyyy' },
  shortDate: { type: 'DATE', pattern: 'd mmm' },
  month: { type: 'DATE', pattern: 'mmm yyyy' },
  dateTime: { type: 'DATE_TIME', pattern: 'd mmm yyyy, h:mm am/pm' },
  text: { type: 'TEXT', pattern: '@' },
} as const;

/** 0-based column index -> letters (0 -> A, 26 -> AA). */
export function col(index: number): string {
  let s = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

export function quoteTab(title: string): string {
  return `'${title.replace(/'/g, "''")}'`;
}
