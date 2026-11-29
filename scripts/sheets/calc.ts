/**
 * Calc tab (hidden): the single source of truth for every metric.
 *   A:G   unique genuine leads (test rows, Duplicate rows and repeat emails removed)
 *   I:J   metrics and insight text (keyed below)
 *   L:AJ  chart series      AL:AM  settings
 * Everything is a formula over open-ended Waitlist ranges, so new rows are
 * included automatically. Analytics is derived only from Waitlist!B (raw ISO
 * time), so it works even for rows that lack the optional derived columns.
 */

import type { CellValue } from './client.js';
import { NUMBER, format, grid, type Json } from './theme.js';

export const CALC_TAB = 'Calc';
export const GOAL = 1000;

const W = 'Waitlist';
const EMAILS = `LOWER(TRIM(${W}!A2:A))`;
const NOT_TEST = `NOT(REGEXMATCH(${EMAILS},$AM$2))`;
const OPEN = '"^(Contacted|Interested|Converted|Not Interested)$"';
const CLOSED = '"^(Converted|Not Interested|Duplicate)$"';

const eta = (n: number) =>
  `=IF(J2>=${n},"Reached ✓",IF(OR(J24<7,J26=0),"Insufficient data: needs 7+ days with recent signups","≈ "&TEXT(ROUNDUP((${n}-J2)/J26),"#,##0")&" days · around "&TEXT(TODAY()+ROUNDUP((${n}-J2)/J26),"d mmm yyyy")))`;

/** [key, label, formula]; row = index + 2. */
const METRICS: [string, string, string][] = [
  ['unique', 'Total unique leads', '=COUNTIF(A2:A,"?*")'],
  ['today', 'Leads today', '=COUNTIF(C2:C,TODAY())'],
  ['week', 'Leads this week (Mon–Sun)', '=COUNTIFS(C2:C,">="&(TODAY()-WEEKDAY(TODAY(),2)+1),C2:C,"<="&TODAY())'],
  ['month', 'Leads this month', '=COUNTIFS(C2:C,">="&(EOMONTH(TODAY(),-1)+1),C2:C,"<="&TODAY())'],
  ['last24h', 'Leads in last 24 hours', '=COUNTIF(B2:B,">"&(NOW()-1))'],
  ['last7', 'Leads in last 7 days', '=COUNTIFS(C2:C,">"&(TODAY()-7),C2:C,"<="&TODAY())'],
  ['prev7', 'Leads in prior 7 days', '=COUNTIFS(C2:C,">"&(TODAY()-14),C2:C,"<="&(TODAY()-7))'],
  ['wow', 'Weekly growth', '=IF(J8=0,"n/a",(J7-J8)/J8)'],
  ['rawGenuine', 'Raw submissions (excl. test)', `=SUMPRODUCT((TRIM(${W}!A2:A)<>"")*${NOT_TEST})`],
  ['duplicates', 'Duplicate submissions', `=MAX(0,J10-IFERROR(COUNTUNIQUE(FILTER(${EMAILS},TRIM(${W}!A2:A)<>"",${NOT_TEST})),0))`],
  ['pending', 'Pending', '=COUNTIF(E2:E,"Pending")'],
  ['contacted', 'Contacted (any stage)', `=SUMPRODUCT((A2:A<>"")*((REGEXMATCH(E2:E&"",${OPEN})+(F2:F&""<>""))>0))`],
  ['interested', 'Interested', '=COUNTIF(E2:E,"Interested")'],
  ['converted', 'Converted', '=COUNTIF(E2:E,"Converted")'],
  ['notInterested', 'Not interested', '=COUNTIF(E2:E,"Not Interested")'],
  ['conversion', 'Conversion rate', '=IF(J2=0,"n/a",J15/J2)'],
  ['goal', 'Signup goal', '=AM3'],
  ['remaining', 'Remaining to goal', '=MAX(0,J18-J2)'],
  ['progress', 'Progress to goal', '=IF(J18<=0,0,MIN(1,J2/J18))'],
  ['testRows', 'Test / QA rows excluded', `=SUMPRODUCT((TRIM(${W}!A2:A)<>"")*REGEXMATCH(${EMAILS},$AM$2))`],
  ['rawTotal', 'Raw rows in Waitlist', `=COUNTIF(${W}!A2:A,"?*")`],
  ['firstDate', 'First signup (IST)', '=IF(J2=0,"",MIN(C2:C))'],
  ['days', 'Days of history', '=IF(J2=0,0,TODAY()-J23+1)'],
  ['avgDaily', 'Avg daily signups (≤30d)', '=IF(J24<1,0,COUNTIFS(C2:C,">"&(TODAY()-MIN(30,J24)),C2:C,"<="&TODAY())/MIN(30,J24))'],
  ['rate14', 'Recent daily rate (≤14d)', '=IF(J24<1,0,COUNTIFS(C2:C,">"&(TODAY()-MIN(14,J24)),C2:C,"<="&TODAY())/MIN(14,J24))'],
  ['followUpsDue', 'Follow-ups due', `=SUMPRODUCT((A2:A<>"")*ISNUMBER(G2:G)*(IFERROR(G2:G*1,9^9)<=TODAY())*NOT(REGEXMATCH(E2:E&"",${CLOSED})))`],
  ['pendingStale', 'Pending 7+ days, never contacted', '=SUMPRODUCT((E2:E="Pending")*(F2:F&""="")*ISNUMBER(C2:C)*(IFERROR(C2:C*1,9^9)<=TODAY()-7))'],
  ['sourceCount', 'Distinct sources', '=IFERROR(COUNTUNIQUE(FILTER(D2:D,D2:D<>"")),0)'],
  ['bestDay', 'Best-performing signup day', '=IF(OR(J2<10,J24<14),"Insufficient data: needs 10+ leads over 2+ weeks",INDEX(Y2:Y8,MATCH(MAX(Z2:Z8),Z2:Z8,0))&" · "&TEXT(MAX(Z2:Z8)/J2,"0%")&" of signups")'],
  ['avgDailyText', 'Average daily signups', '=IF(J2=0,"Insufficient data: no signups yet",TEXT(J25,"0.0")&" per day (last "&MIN(30,J24)&" day"&IF(MIN(30,J24)=1,"","s")&")")'],
  ['topSource', 'Top acquisition source', '=IF(J2=0,"Insufficient data: no signups yet",INDEX(AB2:AB,1)&" · "&TEXT(INDEX(AC2:AC,1)/J2,"0%")&" of leads"&IF(J29=1," (only source so far)",""))'],
  ['wowText', 'Week-over-week growth', '=IF(J8=0,IF(J7=0,"No signups in the last 14 days","n/a: no signups in the prior week ("&J7&" this week)"),TEXT(J9,"+0%;-0%;0%")&" · "&J7&" vs "&J8&" signups")'],
  ['momentum', 'Recent growth momentum', '=IF(J24<14,"Insufficient data: needs 14+ days of history",IF(J7+J8=0,"No recent activity",IF(J7>J8*1.1,"Accelerating ▲",IF(J7<J8*0.9,"Slowing ▼","Steady ●"))&" · "&J7&" signups in the last 7 days"))'],
  ['eta100', 'Est. time to 100 signups', eta(100)],
  ['eta500', 'Est. time to 500 signups', eta(500)],
  ['eta1000', 'Est. time to 1,000 signups', eta(1000)],
  ['followUpText', 'Leads requiring follow-up', '=J27&" follow-up"&IF(J27=1,"","s")&" due · "&J28&" pending lead"&IF(J28=1,"","s")&" waiting 7+ days"'],
  ['updated', 'Last recalculated', '=NOW()'],
];

/** Calc cell reference for a metric key, e.g. "Calc!J2". */
export function metric(key: string): string {
  const index = METRICS.findIndex(([k]) => k === key);
  if (index === -1) throw new Error(`Unknown metric ${key}`);
  return `${CALC_TAB}!$J$${index + 2}`;
}

export const METRIC_KEYS = METRICS.map(([k]) => k);

// LET names must not contain digits: Sheets parses names like "e1" as cell references.
const LEADS = `=ARRAYFORMULA(LET(
  emails, LOWER(TRIM(${W}!A2:A)),
  stamps, TRIM(${W}!B2:B&""),
  valid, REGEXMATCH(stamps, "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}"),
  joined, IFERROR(DATE(VALUE(MID(stamps,1,4)),VALUE(MID(stamps,6,2)),VALUE(MID(stamps,9,2)))+TIME(VALUE(MID(stamps,12,2)),VALUE(MID(stamps,15,2)),VALUE(MID(stamps,18,2)))+TIME(5,30,0), ""),
  utmSource, LOWER(TRIM(${W}!G2:G&"")),
  rawSource, TRIM(${W}!C2:C&""),
  source, IF(utmSource<>"", utmSource, IF(rawSource="", "Unknown", rawSource)),
  rawStatus, TRIM(${W}!D2:D&""),
  status, IF(rawStatus="", "Pending", rawStatus),
  keep, (emails<>"")*valid*NOT(REGEXMATCH(emails, $AM$2))*(status<>"Duplicate"),
  leads, SORT(FILTER({emails, joined, IFERROR(INT(joined),""), source, status, ${W}!K2:K, ${W}!L2:L}, keep), 2, TRUE),
  leadEmails, INDEX(leads,,1),
  IFERROR(FILTER(leads, MATCH(leadEmails, leadEmails, 0)=SEQUENCE(ROWS(leads))), "")
))`;

export function calcValues(testPattern: string): { range: string; values: CellValue[][] }[] {
  const r = (a1: string, values: CellValue[][]) => ({ range: `${CALC_TAB}!${a1}`, values });
  return [
    r('A1:G1', [['Email', 'Joined (IST)', 'Date (IST)', 'Source', 'Status', 'Last Contacted', 'Follow-up Date']]),
    r('A2', [[LEADS]]),
    r('I1:J1', [['Metric', 'Value']]),
    r(`I2:J${METRICS.length + 1}`, METRICS.map(([, label, f]) => [label, f])),
    r('L1:M2', [['Date', 'Signups'], ['=ARRAYFORMULA(SEQUENCE(30,1,TODAY()-29))', '=ARRAYFORMULA(COUNTIF(C2:C,L2:L31))']]),
    r('O1:P2', [['Date', 'Total leads'], ['=IF(J2=0,"",ARRAYFORMULA(SEQUENCE(MIN(J24,1999),1,MAX(J23,TODAY()-1998))))', '=ARRAYFORMULA(IF(O2:O2000="","",COUNTIF(C2:C,"<="&O2:O2000)))']]),
    r('R1:T2', [['Week of', 'Signups', 'WoW growth'], [
      '=ARRAYFORMULA((TODAY()-WEEKDAY(TODAY(),2)+1)-7*(12-SEQUENCE(12)))',
      '=ARRAYFORMULA(COUNTIFS(C2:C,">="&R2:R13,C2:C,"<"&(R2:R13+7)))',
      '=ARRAYFORMULA(IF(SEQUENCE(12)=1,"",IF(IFERROR(S1:S12*1,0)=0,"",(S2:S13-S1:S12)/S1:S12)))',
    ]]),
    r('V1:W2', [['Month', 'Signups'], ['=ARRAYFORMULA(EDATE(EOMONTH(TODAY(),-1)+1,SEQUENCE(12)-12))', '=ARRAYFORMULA(COUNTIFS(C2:C,">="&V2:V13,C2:C,"<"&EDATE(V2:V13,1)))']]),
    r('Y1:Z8', [['Day', 'Signups'], ['Mon', '=MAP(SEQUENCE(7),LAMBDA(d,SUMPRODUCT(ISNUMBER(C2:C)*(IFERROR(WEEKDAY(C2:C,2),0)=d))))'], ['Tue', null], ['Wed', null], ['Thu', null], ['Fri', null], ['Sat', null], ['Sun', null]]),
    r('AB1:AC2', [['Source', 'Leads'], ['=IFERROR(ARRAY_CONSTRAIN(ARRAYFORMULA(LET(s,UNIQUE(FILTER(D2:D,D2:D<>"")),SORT({s,COUNTIF(D2:D,s)},2,FALSE))),10,2),{"No data yet",0})', null]]),
    r('AE1:AF6', [['Status', 'Leads'], ['Pending', '=ARRAYFORMULA(COUNTIF(E2:E,AE2:AE6))'], ['Contacted', null], ['Interested', null], ['Converted', null], ['Not Interested', null]]),
    r('AH1:AJ2', [['', 'Signed up', 'Remaining'], ['Goal', '=J2', '=J19']]),
    r('AL1:AM3', [['Setting', 'Value'], ['Test email pattern (RE2, lowercased)', testPattern], ['Signup goal', GOAL]]),
  ];
}

export function calcFormatRequests(sheetId: number, rows: number): Json[] {
  return [
    format(grid(sheetId, 1, rows, 1, 2), { number: NUMBER.dateTime }),
    format(grid(sheetId, 1, rows, 2, 3), { number: NUMBER.date }),
    format(grid(sheetId, 1, rows, 5, 7), { number: NUMBER.date }),
    format(grid(sheetId, 1, 32, 11, 12), { number: NUMBER.date }),
    format(grid(sheetId, 1, rows, 14, 15), { number: NUMBER.date }),
    format(grid(sheetId, 1, 14, 17, 18), { number: NUMBER.date }),
    format(grid(sheetId, 1, 14, 19, 20), { number: NUMBER.signedPercent }),
    format(grid(sheetId, 1, 14, 21, 22), { number: NUMBER.month }),
    format(grid(sheetId, 0, 1, 0, 40), { text: { bold: true } }),
  ];
}
