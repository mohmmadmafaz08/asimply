/** Dashboard tab: KPI cards, goal progress, insights and four trend charts. Contains no emails. */

import type { CellValue } from './client.js';
import { chart } from './charts.js';
import { metric } from './calc.js';
import { ANALYTICS_TAB, tableColumn } from './analytics.js';
import { COLORS, FONTS, NUMBER, bottomBorder, box, col, format, grid, merge, sizes, type Json } from './theme.js';

export const DASHBOARD_TAB = 'Dashboard';
const ROWS = 70;
const COLS = 17;
const WIDTHS = [24, 74, 74, 74, 16, 74, 74, 74, 16, 74, 74, 74, 16, 74, 74, 74, 24];
const CARD_COLS = [1, 5, 9, 13];

interface Card { label: string; key: string; number: keyof typeof NUMBER; sub: string; highlight?: boolean }

const m = (key: string) => metric(key);

const CARDS: Card[] = [
  { label: 'TOTAL UNIQUE LEADS', key: 'unique', number: 'integer', sub: '="Unique emails · test data excluded"', highlight: true },
  { label: 'LEADS TODAY', key: 'today', number: 'integer', sub: '=TEXT(TODAY(),"dddd, d mmm")' },
  { label: 'THIS WEEK', key: 'week', number: 'integer', sub: '="Since Monday · IST"' },
  { label: 'THIS MONTH', key: 'month', number: 'integer', sub: '=TEXT(TODAY(),"mmmm yyyy")' },
  { label: 'LAST 24 HOURS', key: 'last24h', number: 'integer', sub: '="Rolling 24-hour window"' },
  { label: 'WEEKLY GROWTH', key: 'wow', number: 'signedPercent', sub: `="Last 7 days vs prior 7 ("&${m('last7')}&" vs "&${m('prev7')}&")"` },
  { label: 'DUPLICATE SUBMISSIONS', key: 'duplicates', number: 'integer', sub: '="Repeat signups · not counted"' },
  { label: 'PENDING', key: 'pending', number: 'integer', sub: '="Awaiting first contact"' },
  { label: 'CONTACTED', key: 'contacted', number: 'integer', sub: '="Reached out · any stage"' },
  { label: 'CONVERTED', key: 'converted', number: 'integer', sub: `="Interested: "&${m('interested')}` },
  { label: 'CONVERSION RATE', key: 'conversion', number: 'percent', sub: '="Converted ÷ unique leads"' },
  { label: 'TO 1,000 SIGNUPS', key: 'remaining', number: 'integer', sub: `=TEXT(${m('progress')},"0%")&" of goal reached"` },
];

const INSIGHTS: [string, string][] = [
  ['Best-performing signup day', 'bestDay'],
  ['Average daily signups', 'avgDailyText'],
  ['Top acquisition source', 'topSource'],
  ['Week-over-week growth', 'wowText'],
  ['Recent growth momentum', 'momentum'],
  ['Time to 100 signups · Estimate', 'eta100'],
  ['Time to 500 signups · Estimate', 'eta500'],
  ['Time to 1,000 signups · Estimate', 'eta1000'],
  ['Leads requiring follow-up', 'followUpText'],
];

const cardTop = (i: number) => 5 + Math.floor(i / 4) * 4; // 0-based label row
const cardCol = (i: number) => CARD_COLS[i % 4];
const INSIGHT_ROW = 21; // 0-based first insight row
const CHART_ROW = 32;

export function dashboardValues(): { range: string; values: CellValue[][] }[] {
  const r = (a1: string, values: CellValue[][]) => ({ range: `${DASHBOARD_TAB}!${a1}`, values });
  const out = [
    r('B2', [['ASIMPLY · GROWTH INTELLIGENCE']]),
    r('B3', [['Waitlist Dashboard']]),
    r('B4', [[`="Live from production signups · QA/test data excluded · All times IST · Updated "&TEXT(${m('updated')},"d mmm yyyy, h:mm am/pm")`]]),
    r('B18', [['PROGRESS TO 1,000 SIGNUPS']]),
    r('N18', [[`=TEXT(${m('unique')},"#,##0")&" / "&TEXT(${m('goal')},"#,##0")&" · "&TEXT(${m('progress')},"0%")`]]),
    r('B19', [[`=SPARKLINE(${m('unique')},{"charttype","bar";"max",MAX(1,${m('goal')});"color1","${COLORS.accent}"})`]]),
    r('B21', [['INSIGHTS']]),
    r('J21', [['Projections are estimates based on the last 14 days of signups.']]),
    r('B32', [['TRENDS']]),
  ];
  CARDS.forEach((card, i) => {
    const c = col(cardCol(i));
    const top = cardTop(i) + 1;
    out.push(r(`${c}${top}`, [[card.label]]), r(`${c}${top + 1}`, [[`=${m(card.key)}`]]), r(`${c}${top + 2}`, [[card.sub]]));
  });
  INSIGHTS.forEach(([label, key], i) => {
    out.push(r(`B${INSIGHT_ROW + i + 1}`, [[label]]), r(`G${INSIGHT_ROW + i + 1}`, [[`=${m(key)}`]]));
  });
  return out;
}

function cardRequests(id: number): Json[] {
  return CARDS.flatMap((card, i) => {
    const r0 = cardTop(i);
    const c0 = cardCol(i);
    const row = (o: number) => grid(id, r0 + o, r0 + o + 1, c0, c0 + 3);
    const requests: Json[] = [
      merge(row(0)), merge(row(1)), merge(row(2)),
      format(grid(id, r0, r0 + 3, c0, c0 + 3), { bg: COLORS.card, padding: { left: 12, right: 12 } }),
      format(row(0), { text: { font: FONTS.heading, size: 8, bold: true, color: COLORS.muted }, v: 'BOTTOM' }),
      format(row(1), { text: { font: FONTS.heading, size: 22, bold: true, color: card.highlight ? COLORS.accent : COLORS.ink }, v: 'MIDDLE', h: 'LEFT', number: NUMBER[card.number] }),
      format(row(2), { text: { size: 9, color: COLORS.muted }, v: 'TOP', wrap: 'CLIP' }),
      box(grid(id, r0, r0 + 3, c0, c0 + 3), COLORS.line),
    ];
    if (card.highlight) requests.push({ updateBorders: { range: row(0), top: { style: 'SOLID_THICK', colorStyle: { rgbColor: { red: 10 / 255, green: 53 / 255, blue: 1 } } } } });
    return requests;
  });
}

export function dashboardFormatRequests(id: number): Json[] {
  const span = (r: number) => grid(id, r, r + 1, 1, 16);
  const requests: Json[] = [
    { updateSheetProperties: { properties: { sheetId: id, gridProperties: { rowCount: ROWS, columnCount: COLS, hideGridlines: true, frozenRowCount: 0, frozenColumnCount: 0 } }, fields: 'gridProperties(rowCount,columnCount,hideGridlines,frozenRowCount,frozenColumnCount)' } },
    format(grid(id), { bg: COLORS.white, text: { font: FONTS.body, size: 10, color: COLORS.ink }, v: 'MIDDLE' }),
    ...WIDTHS.map((w, i) => sizes(id, 'COLUMNS', i, i + 1, w)),
    sizes(id, 'ROWS', 0, 1, 18), sizes(id, 'ROWS', 1, 2, 20), sizes(id, 'ROWS', 2, 3, 44), sizes(id, 'ROWS', 3, 4, 22), sizes(id, 'ROWS', 4, 5, 18),
    merge(span(1)), merge(span(2)), merge(span(3)),
    format(span(1), { text: { font: FONTS.heading, size: 9, bold: true, color: COLORS.accent } }),
    format(span(2), { text: { font: FONTS.heading, size: 26, bold: true, color: COLORS.ink } }),
    format(span(3), { text: { size: 10, color: COLORS.muted } }),
    ...[0, 1, 2].flatMap((k) => [sizes(id, 'ROWS', 5 + k * 4, 6 + k * 4, 26), sizes(id, 'ROWS', 6 + k * 4, 7 + k * 4, 44), sizes(id, 'ROWS', 7 + k * 4, 8 + k * 4, 24), sizes(id, 'ROWS', 8 + k * 4, 9 + k * 4, 14)]),
    ...cardRequests(id),
    // Goal progress
    sizes(id, 'ROWS', 16, 17, 22), sizes(id, 'ROWS', 17, 18, 26), sizes(id, 'ROWS', 18, 19, 14), sizes(id, 'ROWS', 19, 20, 28),
    merge(grid(id, 17, 18, 1, 9)), merge(grid(id, 17, 18, 13, 16)), merge(grid(id, 18, 19, 1, 16)),
    format(grid(id, 17, 18, 1, 16), { text: { font: FONTS.heading, size: 9, bold: true, color: COLORS.accent }, v: 'BOTTOM' }),
    format(grid(id, 17, 18, 13, 16), { h: 'RIGHT', text: { font: FONTS.heading, size: 10, bold: true, color: COLORS.ink } }),
    format(grid(id, 18, 19, 1, 16), { bg: COLORS.track }),
    // Insights
    sizes(id, 'ROWS', 20, 21, 26),
    merge(grid(id, 20, 21, 9, 16)),
    format(grid(id, 20, 21, 1, 9), { text: { font: FONTS.heading, size: 9, bold: true, color: COLORS.accent }, v: 'BOTTOM' }),
    format(grid(id, 20, 21, 9, 16), { h: 'RIGHT', v: 'BOTTOM', text: { size: 9, italic: true, color: COLORS.muted } }),
    bottomBorder(grid(id, 20, 21, 1, 16), COLORS.ink),
    sizes(id, 'ROWS', INSIGHT_ROW, INSIGHT_ROW + INSIGHTS.length, 30),
    sizes(id, 'ROWS', INSIGHT_ROW + INSIGHTS.length, CHART_ROW, 24),
    sizes(id, 'ROWS', CHART_ROW, ROWS, 20),
    format(grid(id, CHART_ROW - 1, CHART_ROW, 1, 16), { text: { font: FONTS.heading, size: 9, bold: true, color: COLORS.accent } }),
    sizes(id, 'ROWS', CHART_ROW - 1, CHART_ROW, 26),
  ];
  INSIGHTS.forEach((_, i) => {
    const r = INSIGHT_ROW + i;
    requests.push(
      merge(grid(id, r, r + 1, 1, 6)), merge(grid(id, r, r + 1, 6, 16)),
      format(grid(id, r, r + 1, 1, 6), { text: { size: 10, bold: true, color: COLORS.muted } }),
      format(grid(id, r, r + 1, 6, 16), { text: { font: FONTS.heading, size: 10, bold: true, color: COLORS.ink }, wrap: 'CLIP' }),
      bottomBorder(grid(id, r, r + 1, 1, 16), COLORS.line),
    );
  });
  return requests;
}

export function dashboardCharts(id: number, analyticsId: number): Json[] {
  const a = (key: Parameters<typeof tableColumn>[1], offset: number) => tableColumn(analyticsId, key, offset);
  const at = (row: number, colIndex: number) => ({ sheetId: id, row, col: colIndex });
  return [
    chart({ title: 'Daily waitlist signups', subtitle: 'Last 30 days · IST', type: 'COLUMN', domain: a('daily', 0), series: [{ range: a('daily', 1), color: COLORS.accent }], at: at(CHART_ROW, 1), width: 460, height: 280 }),
    chart({ title: 'Cumulative waitlist growth', subtitle: 'Total unique leads since first signup', type: 'AREA', domain: a('cumulative', 0), series: [{ range: a('cumulative', 1), color: COLORS.accent }], at: at(CHART_ROW, 9), width: 460, height: 280 }),
    chart({ title: 'Lead status distribution', subtitle: 'Unique genuine leads', type: 'BAR', domain: a('status', 0), series: [{ range: a('status', 1), color: COLORS.ink }], at: at(CHART_ROW + 15, 1), width: 460, height: 280 }),
    chart({ title: 'Lead acquisition sources', subtitle: 'UTM source when present, otherwise signup source', type: 'BAR', domain: a('sources', 0), series: [{ range: a('sources', 1), color: COLORS.accent }], at: at(CHART_ROW + 15, 9), width: 460, height: 280 }),
  ];
}

export { ANALYTICS_TAB };
