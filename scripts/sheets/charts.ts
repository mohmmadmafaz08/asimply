/** Embedded chart builders in the Asimply style (Sheets API addChart requests). */

import { COLORS, FONTS, colorStyle, type Json } from './theme.js';

export interface ChartOptions {
  title: string;
  subtitle?: string;
  type: 'COLUMN' | 'LINE' | 'AREA' | 'BAR';
  domain: Json;
  series: { range: Json; color: string }[];
  stacked?: boolean;
  legend?: boolean;
  at: { sheetId: number; row: number; col: number };
  width: number;
  height: number;
}

const axisFormat = { fontFamily: FONTS.body, fontSize: 9, foregroundColorStyle: colorStyle(COLORS.muted) };

export function chart(o: ChartOptions): Json {
  const valueAxis = o.type === 'BAR' ? 'BOTTOM_AXIS' : 'LEFT_AXIS';
  const basicChart: Json = {
    chartType: o.type,
    legendPosition: o.legend ? 'BOTTOM_LEGEND' : 'NO_LEGEND',
    headerCount: 1,
    axis: [
      { position: 'BOTTOM_AXIS', format: axisFormat },
      { position: 'LEFT_AXIS', format: axisFormat },
    ],
    domains: [{ domain: { sourceRange: { sources: [o.domain] } } }],
    series: o.series.map((s) => ({ series: { sourceRange: { sources: [s.range] } }, targetAxis: valueAxis, colorStyle: colorStyle(s.color) })),
  };
  if (o.stacked) basicChart.stackedType = 'STACKED';
  if (o.type === 'LINE') basicChart.lineSmoothing = true;

  return {
    addChart: {
      chart: {
        spec: {
          title: o.title,
          subtitle: o.subtitle,
          titleTextFormat: { fontFamily: FONTS.heading, fontSize: 12, bold: true, foregroundColorStyle: colorStyle(COLORS.ink) },
          subtitleTextFormat: { fontFamily: FONTS.body, fontSize: 9, foregroundColorStyle: colorStyle(COLORS.muted) },
          fontName: FONTS.body,
          backgroundColorStyle: colorStyle(COLORS.white),
          basicChart,
        },
        position: {
          overlayPosition: {
            anchorCell: { sheetId: o.at.sheetId, rowIndex: o.at.row, columnIndex: o.at.col },
            offsetXPixels: 0,
            offsetYPixels: 0,
            widthPixels: o.width,
            heightPixels: o.height,
          },
        },
      },
    },
  };
}
