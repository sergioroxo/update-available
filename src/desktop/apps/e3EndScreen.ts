/**
 * ⚑ S485 (UiB job 44 Part F item 1; RESEARCH_MOODBOARDS_2016_2026 "Found while tracing" 3, E3-12) — THE PLATFORM'S END SCREEN on
 * Lesson 1's campaign cut. YouTube's end screens (Creator Blog, "Keep 'Em Watching with End Screens", October 2016; captured 1 Mar
 * 2017: http://web.archive.org/web/20170301001527/https://youtube-creators.googleblog.com/2016/10/keep-em-watching-with-end-screens.html)
 * are the best-dated period form in the 2016 material: over the darkened last 5–20 seconds of a video, up to four elements (a
 * video, a playlist, the channel's Subscribe, a link). Here: the last five seconds of the published version ("As GracePlatform
 * publishes it · 0:20") darken and the platform's own end screen lies over them: "Does any of this sound familiar?" (S192's end
 * card), two videos it lines up next, and the channel's Subscribe. Invented marks only: Streamline's player colours (STREAMLINE),
 * the titles from s3_recommend.json's chain, the channel New Hope Stories (the network's own, where Áine's post was too).
 *
 * WHAT IT IS NOT. Nothing here is pressable: the end screen is a picture of what the platform puts after her story, on the editor's
 * preview; the film itself stays the one press (Play, again). Her words are never covered: the end screen keeps clear of the foot,
 * where her last subtitle stays (burned in, as the platform publishes it), and the dark lies under her words, not over them.
 * Register: operable (the platform's packaging of a felt film): no comment on her, no joke.
 */
import { px, wrapText } from '../theme/chrome';
import { ERA3, STREAMLINE as S } from '../theme/era3';
import { textPx } from '../theme/fonts';
import { studioFont } from './veraSurfaces';

export type EndScreenCopy = { seconds: number; title: string; tiles: { title: string; length: string }[]; subscribe: string };

/** how far into the end screen the film is: 0 before its last `seconds`, rising to 1 over the first 0.6 s of them */
export function endScreenK(playT: number, total: number, seconds: number): number {
  const from = total - seconds;
  return playT < from ? 0 : Math.max(0, Math.min(1, (playT - from) / 0.6));
}

/** the dark over the last seconds of the film (drawn before her subtitle, so her words stay as bright as she said them) */
export function drawEndShade(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, k: number): void {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.66 * k; px(ctx, x, y, w, h, S.player); ctx.restore();
}

/** one of the platform's next videos: a 16:9 picture (drawn, invented), its length on it, its title under it in `lines` */
function tile(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, kind: number, t: { title: string; length: string }, size: number, lines: string[]): void {
  const h = Math.round(w * 9 / 16);
  px(ctx, x - 1, y - 1, w + 2, h + 2, S.playerInk);
  if (kind === 0) {
    // a talk: a pale studio, a lectern, a lit wall behind it
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, ERA3.glass); g.addColorStop(1, ERA3.glassEdge);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    px(ctx, x + Math.round(w * 0.12), y + Math.round(h * 0.18), Math.round(w * 0.76), Math.round(h * 0.42), ERA3.lambBand);
    px(ctx, x + Math.round(w * 0.43), y + Math.round(h * 0.52), Math.round(w * 0.14), Math.round(h * 0.48), ERA3.titleText);
    px(ctx, x + Math.round(w * 0.38), y + Math.round(h * 0.5), Math.round(w * 0.24), Math.max(2, Math.round(h * 0.07)), ERA3.titleText);
  } else {
    // a morning: a path through a field towards a low sun
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, ERA3.accentHi); g.addColorStop(0.55, ERA3.alarmBand); g.addColorStop(0.56, ERA3.good); g.addColorStop(1, ERA3.good);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = ERA3.amber; ctx.beginPath(); ctx.arc(x + w * 0.66, y + h * 0.55, h * 0.16, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ERA3.memberBand;
    ctx.beginPath(); ctx.moveTo(x + w * 0.62, y + h * 0.56); ctx.lineTo(x + w * 0.66, y + h * 0.56); ctx.lineTo(x + w * 0.5, y + h); ctx.lineTo(x + w * 0.3, y + h); ctx.closePath(); ctx.fill();
  }
  // the length, in the player's black chip at the picture's foot (2016's thumbnails all wore one)
  studioFont(ctx, 9, true);
  const lw = Math.ceil(ctx.measureText(t.length).width), lh = Math.round(textPx(9, 'e3')) + 3;
  px(ctx, x + w - lw - 6, y + h - lh - 2, lw + 4, lh, S.player);
  ctx.fillStyle = S.playerInk; ctx.fillText(t.length, x + w - lw - 4, y + h - lh);
  studioFont(ctx, size, true); ctx.fillStyle = S.playerInk;
  const lead = Math.round(textPx(size, 'e3')) + 2;
  lines.forEach((ln, i) => ctx.fillText(ln, x, y + h + 3 + i * lead));
}

/**
 * the end screen's elements in the film's rect (x, y, w, h), keeping its foot (`footH`, her subtitle's band) clear. They are there
 * from the moment the dark is (k > 0), as 2016's elements were: an end screen does not animate in, it is part of the frame.
 * Returns false when the film is too small to hold them whole (nothing is drawn then: never a cut tile).
 */
export function drawEndScreen(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, footH: number, k: number, E: EndScreenCopy): boolean {
  if (k <= 0) return false;
  const pad = Math.max(8, Math.round(w * 0.03));
  studioFont(ctx, 12, true);
  const titleH = Math.round(textPx(12, 'e3')) + 3;
  const circle = Math.round(Math.min(48, w * 0.12));
  // the red Subscribe under the circle is wider than it: the gap keeps 8 px of the film between it and each picture
  studioFont(ctx, 9, true);
  const subW = Math.ceil(ctx.measureText(E.subscribe.toUpperCase()).width) + 10;
  const gap = Math.max(8, Math.round(w * 0.04), Math.ceil((subW - circle) / 2) + 8);
  const top = y + pad, rowY = top + titleH + 5, room = y + h - footH - 4 - rowY;
  // the largest pictures whose titles fit whole in two lines under them, in the room above her subtitle (never a cut title)
  let fit: { tw: number; size: number; lines: string[][] } | null = null;
  const maxTw = Math.floor((w - 2 * pad - circle - 2 * gap) / 2);
  for (let tw = maxTw; tw >= 64 && !fit; tw -= 4) {
    for (const size of [10, 9]) {
      studioFont(ctx, size, true);
      const lines = E.tiles.map((t) => wrapText(ctx, t.title, tw));
      const th = Math.round(tw * 9 / 16) + 3 + Math.max(...lines.map((l) => l.length)) * (Math.round(textPx(size, 'e3')) + 2);
      if (lines.every((l) => l.length <= 2) && th <= room) { fit = { tw, size, lines }; break; }
    }
  }
  if (!fit) return false;
  const tw = fit.tw;
  studioFont(ctx, 12, true);
  ctx.fillStyle = S.playerInk;
  const tWidth = Math.ceil(ctx.measureText(E.title).width);
  ctx.fillText(E.title, x + Math.round((w - tWidth) / 2), top);
  // video · Subscribe · video, as 2016's end screens were most often laid out (the channel between its two videos)
  const span = 2 * tw + circle + 2 * gap, x0 = x + Math.round((w - span) / 2), xc = x0 + tw + gap, x1 = xc + circle + gap;
  tile(ctx, x0, rowY, tw, 0, E.tiles[0], fit.size, fit.lines[0]);
  if (E.tiles[1]) tile(ctx, x1, rowY, tw, 1, E.tiles[1], fit.size, fit.lines[1]);
  // the channel's round picture (a sprout: New Hope Stories, invented; its name is on hover in 2016, so not drawn) and the red Subscribe
  const cy = rowY + Math.round((Math.round(tw * 9 / 16) - circle) / 2), cx = xc + circle / 2;
  ctx.fillStyle = S.playerInk; ctx.beginPath(); ctx.arc(cx, cy + circle / 2, circle / 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ERA3.memberBand; ctx.beginPath(); ctx.arc(cx, cy + circle / 2, circle / 2 - 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = ERA3.good; ctx.lineWidth = Math.max(2, circle / 16);
  ctx.beginPath(); ctx.moveTo(cx, cy + circle * 0.8); ctx.lineTo(cx, cy + circle * 0.42); ctx.stroke();
  ctx.fillStyle = ERA3.good;
  ctx.beginPath(); ctx.ellipse(cx - circle * 0.12, cy + circle * 0.42, circle * 0.13, circle * 0.07, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + circle * 0.12, cy + circle * 0.36, circle * 0.13, circle * 0.07, 0.5, 0, Math.PI * 2); ctx.fill();
  studioFont(ctx, 9, true);
  const sub = E.subscribe.toUpperCase(), sw = Math.ceil(ctx.measureText(sub).width) + 10, sh = Math.round(textPx(9, 'e3')) + 6;
  const sy = cy + circle + 5;
  px(ctx, Math.round(cx - sw / 2), sy, sw, sh, S.brand);
  ctx.fillStyle = S.playerInk; ctx.fillText(sub, Math.round(cx - sw / 2) + 5, sy + 3);
  return true;
}
