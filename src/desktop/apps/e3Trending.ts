/**
 * ⚑ S332 — THE SOCIETAL FRAME on GracePlatform: a Trending box of real, dated 2016 news (data/strings/e3_news.json;
 * every item opened and recorded in docs/reinterp/SOURCES_2016_FRAME_2026-11-08.md). The platform shows it as it
 * shows anything: calmly, beside the work. Nothing comments on it. Static: drawn with the page, no clock.
 */
import { textPx } from '../theme/fonts';
import news from '../../../data/strings/e3_news.json';
import { px, setFont, wrapText } from '../theme/chrome';
import { ERA3 } from '../theme/era3';

/** draws the box at (x, y), at most `maxH` tall; returns the height used */
export function drawTrending(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, maxH: number, ink: string = ERA3.accent): number {
  let yy = y + 6;
  const rows: { date: string; lines: string[] }[] = [];
  // ⚑ S462 (UiB job 44 Part B, cause 4 and E3-08) — the line steps follow the type's own size (`textPx`), so the headset's size floor
  //   (10 px in 2016) lifts the step with the letters: a 9 px headline on an 11 px step became 10 px on 11 in the headset, no air
  //   between its lines. And the 2016 Trending module's heading: its name in Medium with the ↗ that marked it (Facebook newsroom,
  //   "Search FYI: An Update to Trending", 26 Aug 2016, captured 20 Nov 2016:
  //   http://web.archive.org/web/20161120051455/http://newsroom.fb.com:80/news/2016/08/search-fyi-an-update-to-trending/), drawn.
  const lead = Math.round(textPx(9, 'e3')) + 3, dateLead = Math.round(textPx(8, 'e3')) + 3;
  setFont(ctx, 9);
  for (const it of news.items) rows.push({ date: it.date, lines: wrapText(ctx, it.text, w - 14).slice(0, 3) });
  let h = 20 + rows.reduce((n, r) => n + dateLead + 1 + r.lines.length * lead + 4, 0) + 12;
  while (h > maxH && rows.length > 1) { const r = rows.pop()!; h -= dateLead + 1 + r.lines.length * lead + 4; }
  px(ctx, x, y, w, h, ERA3.white);
  px(ctx, x, y, w, 1, ERA3.glassEdge);
  setFont(ctx, 10, 'bold'); ctx.fillStyle = ERA3.ink; ctx.fillText(news.label, x + 7, yy);
  const gx = x + 7 + Math.ceil(ctx.measureText(news.label).width) + 5, gy = yy + 2;
  ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(gx, gy + 7); ctx.lineTo(gx + 7, gy); ctx.moveTo(gx + 2, gy); ctx.lineTo(gx + 7, gy); ctx.lineTo(gx + 7, gy + 5); ctx.stroke();
  yy += 16;
  for (const r of rows) {
    setFont(ctx, 8); ctx.fillStyle = ERA3.grey; ctx.fillText(r.date, x + 7, yy); yy += dateLead + 1;
    setFont(ctx, 9); ctx.fillStyle = ink;
    r.lines.forEach((ln, i) => ctx.fillText(ln, x + 7, yy + i * lead));
    yy += r.lines.length * lead + 4;
  }
  setFont(ctx, 8); ctx.fillStyle = ERA3.grey; ctx.fillText(news.source, x + 7, y + h - 11);
  return h;
}
