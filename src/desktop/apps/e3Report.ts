/**
 * ⚑ S485 (UiB job 44 Part F items 6 and 3) — REACH AS A PICTURE: the platform's report on Renata's story, opened by "View report"
 * under the editor's receipt ("Sent. Shared with 38 ministries in 9 countries."). It takes the film's place in Lesson 1's editor
 * (never a window over a window) until "Back to the film". Data and grounding: data/dialog/s3_vera.json `send.report` and its
 * `_docS485Report`.
 *
 * Left: the week's estimated reach as a range (the 2016 boost estimate's grammar: an estimate, never a count that needs time to
 * pass) and, at the foot, the platform's Trending row for the network (his ask 5) with its question and no answer to press. Right:
 * the ministries by country as bars, the picture of the reach (the receipt under the page already says 38 and 9).
 * Register: operable. Nothing here is pressable; nothing is filed (the apparatus did not ask her to read it).
 */
import { px, wrapText } from '../theme/chrome';
import { ERA3 } from '../theme/era3';
import { textPx } from '../theme/fonts';
import { studioFont } from './veraSurfaces';

export type ReportCopy = {
  title: string; sub: string; reachLabel: string; reach: string;
  countriesLabel: string; countries: [string, number][]; trending: { label: string; line: string; ask: string };
};

const lead = (size: number): number => Math.round(textPx(size, 'e3')) + 3;

/** the Trending module's ↗, as e3Trending.ts draws it */
function arrow(ctx: CanvasRenderingContext2D, gx: number, gy: number, ink: string): void {
  ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(gx, gy + 7); ctx.lineTo(gx + 7, gy); ctx.moveTo(gx + 2, gy); ctx.lineTo(gx + 7, gy); ctx.lineTo(gx + 7, gy + 5); ctx.stroke();
}

/** draws the report in (x, y, w, h): a white page on the editor's glass. Returns whether every part fitted whole (the probes read
 *  it): every country of the nine, and the Trending row. Nothing is ever drawn cut; a part that does not fit is not drawn. */
export function drawSendReport(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, R: ReportCopy): boolean {
  px(ctx, x - 1, y - 1, w + 2, h + 2, ERA3.glassEdge);
  px(ctx, x, y, w, h, ERA3.white);
  const pad = 12;
  // the head: the report's name at the left, what was sent and when at the right, one line (the receipt under the page says the rest)
  studioFont(ctx, 14, true); ctx.fillStyle = ERA3.titleText; ctx.fillText(R.title, x + pad, y + pad);
  studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
  const subW = Math.ceil(ctx.measureText(R.sub).width);
  ctx.fillText(R.sub, x + w - pad - subW, y + pad + lead(14) - lead(10) - 1);
  let yy = y + pad + lead(14) + 4;
  px(ctx, x + pad, yy, w - 2 * pad, 1, ERA3.glassEdge);
  yy += 8;
  const colW = Math.floor((w - 3 * pad) * 0.46), rx = x + pad * 2 + colW, rw = x + w - pad - rx;
  let whole = true;
  // ── left: the week's estimate, then the platform's Trending row at the column's foot ──
  let ly = yy;
  studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk; ctx.fillText(R.reachLabel, x + pad, ly);
  ly += lead(10) + 1;
  studioFont(ctx, 13, true); ctx.fillStyle = ERA3.ink; ctx.fillText(R.reach, x + pad, ly);
  ly += lead(13) + 3;
  // the estimate as a range on a track (2016's boost estimate drew its range this way)
  px(ctx, x + pad, ly, colW, 4, ERA3.sysBand);
  px(ctx, x + pad + Math.round(colW * 0.3), ly, Math.round(colW * 0.46), 4, ERA3.accentHi);
  ly += 14;
  const T = R.trending;
  studioFont(ctx, 10); const lines = wrapText(ctx, T.line, colW - 14), askLines = wrapText(ctx, T.ask, colW - 14);
  const th = 6 + lead(11) + 2 + (lines.length + askLines.length) * lead(10) + 6;
  const ty = Math.max(ly, y + h - pad - th);
  if (ty + th <= y + h - 4) {
    px(ctx, x + pad, ty, colW, th, ERA3.sysBand);
    px(ctx, x + pad, ty, colW, 1, ERA3.glassEdge);
    studioFont(ctx, 11, true); ctx.fillStyle = ERA3.ink; ctx.fillText(T.label, x + pad + 7, ty + 6);
    arrow(ctx, x + pad + 7 + Math.ceil(ctx.measureText(T.label).width) + 5, ty + 8, ERA3.accent);
    let tyy = ty + 6 + lead(11) + 2;
    studioFont(ctx, 10); ctx.fillStyle = ERA3.accent;
    for (const ln of lines) { ctx.fillText(ln, x + pad + 7, tyy); tyy += lead(10); }
    ctx.fillStyle = ERA3.greyDk;
    for (const ln of askLines) { ctx.fillText(ln, x + pad + 7, tyy); tyy += lead(10); }
  } else whole = false;
  // ── right: the ministries by country, as bars (the picture of the reach): all nine, or none ──
  studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk; ctx.fillText(R.countriesLabel, rx, yy);
  const cy0 = yy + lead(10) + 3, n = R.countries.length;
  const row = Math.min(18, Math.floor((y + h - 6 - cy0) / n));
  if (row >= lead(10)) {
    const max = Math.max(...R.countries.map(([, c]) => c));
    const nameW = Math.max(...R.countries.map(([c]) => Math.ceil(ctx.measureText(c).width))) + 8;
    const barW = Math.max(20, rw - nameW - 22);
    let cy = cy0;
    for (const [c, k] of R.countries) {
      ctx.fillStyle = ERA3.ink; ctx.fillText(c, rx, cy);
      const bw = Math.max(3, Math.round(barW * k / max));
      px(ctx, rx + nameW, cy + 2, bw, Math.max(6, lead(10) - 7), ERA3.accent);
      ctx.fillStyle = ERA3.greyDk; ctx.fillText(String(k), rx + nameW + bw + 4, cy);
      cy += row;
    }
  } else whole = false;
  return whole;
}
