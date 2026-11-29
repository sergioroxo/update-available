/**
 * ⚑ S418 (UiB job 34 Part B; T101) — THE THREE BRANDS, LOUDER EACH ACT. His 22 Nov on job 33's look: "Too plain, not over the
 * top" … "it needs much more". The desktop's chrome per brand is desk26.ts's (`LOOKS`), the AI's window per brand lScreen.ts's
 * (`AI_LOOKS`), Shepherd's television shepherd.ts's. This file holds the brands' own words and their INSTRUMENTS.
 *
 * ⚑ S441 (UiB job 42 Part B item 1, and Part F item 3; his headset run of 28 Nov, point 34: "too garish … it showcases the evil
 * side of it and we don't want to showcase it directly … it needs to be gentle visually"; RESEARCH_2026_ASSISTANT_UI §2.7, §4.3)
 * — SECOND THOUGHTS, GENTLE. Its loud instruments are retired: the wellbeing SCORE dial ("34 ▼", "3 doors closed this week"),
 * the achievement STICKERS, "MUTED FOR YOU", the starburst and the hazard edge (S418's are in git at 63fec1e9). It has no colour
 * of its own now: it borrows the wallpaper's calm hues (OS26.wallPeach, wallRose, wallLilac) as a pale wash, and its mark is
 * a soft round one — A BREATH CIRCLE that swells and settles on the screen's slow clock. Its instruments, drawn where the acts
 * put them:
 *   · `breathMark` — its mark: on the chip in L's title row, its dock tile, its cursor's tag, the window it is using, Memory;
 *   · `calmRing` — THE CALM RING on its review card (Part F item 3): the end of the wellness-ring thread that began with the
 *     June build's "60% WHOLE" ring. No number: a ring a third full in its wash, one calm word in it;
 *   · `softCursor` — its own pointer: a soft round cursor in its wash (never L's arrow), with its tag;
 *   · `edgeGlow` — "the assistant is here": a low warm glow along the whole desktop's edge while it uses her computer, in its
 *     peach, on the slow clock. Nothing flashes.
 * The menace is never in the chrome (research §2.7): it is in what it does and in what order (e4ActTwo.ts). The frame never
 * scores or rewards the visitor, and nothing here is ever drawn on a person's words (felt stays bare).
 */
import { setFont } from '../theme/chrome';
import { OS26 } from '../theme/era4';
import { sans26 } from '../theme/fonts';
import { fillRR, alpha } from './desk26';
import ACTS from '../../../data/dialog/s4_acts.json';

/** the brands' words (s4_acts.json screen.os.brand) */
export const BRAND = (ACTS as unknown as { screen: { os: { brand: {
  l: { boast: string; personal: string; made: string; free: string };
  st: { name: string; using: string; tile: string };
  shepherd: { episode: string; sponsor: string; ticker: string; ring: string; applause: string };
} } } }).screen.os.brand;

/** ⚑ S441 — Second Thoughts' wash: the wallpaper's own calm hues (no colour of its own) */
export const WASH = { peach: OS26.wallPeach, rose: OS26.wallRose, lilac: OS26.wallLilac } as const;

const TAU = Math.PI * 2;
function disc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, fill: string | CanvasGradient): void {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(cx, cy, Math.max(0.5, r), 0, TAU); ctx.fill();
}

/**
 * ITS MARK: A BREATH CIRCLE, `d` px across at (cx, cy). A soft halo, a body that goes from its peach to its rose, a lighter
 * heart. `step` is the screen's slow clock (one step every few seconds): on odd steps it has breathed in (a little larger),
 * on even ones it has settled. No outline, no face, no letters.
 */
export function breathMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, d: number, step = 0): void {
  const r = d / 2, k = step % 2 === 1 ? 1 : 0.9;
  disc(ctx, cx, cy, r, alpha(WASH.peach, 0.45));
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.05, cx, cy, r * 0.8 * k);
  g.addColorStop(0, WASH.peach); g.addColorStop(1, WASH.rose);
  disc(ctx, cx, cy, r * 0.8 * k, g);
  disc(ctx, cx - r * 0.18, cy - r * 0.2, r * 0.28 * k, alpha(OS26.win, 0.7));
}

/**
 * THE CALM RING (Part F item 3), radius `r` at (cx, cy): a track in its lilac, an arc `k` of the way round in its peach-to-rose
 * wash, and one calm word in the middle. Still: it never counts up in front of her.
 */
export function calmRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, k: number, word: string): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = alpha(WASH.lilac, 0.35); ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, WASH.peach); g.addColorStop(1, WASH.rose);
  ctx.strokeStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.02, Math.min(1, k))); ctx.stroke();
  ctx.font = sans26(12, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk2;
  const w = ctx.measureText(word).width;
  ctx.fillText(word, Math.round(cx - w / 2), Math.round(cy - 7));
  ctx.restore();
}

/**
 * ITS POINTER: a soft round cursor at (x, y) — the point it presses is its centre — a white rim, its peach, a rose heart, a
 * faint shadow; a ring of its peach when it presses. `label` puts its tag beside it (its mark and its name), kept on the glass.
 */
export function softCursor(ctx: CanvasRenderingContext2D, x: number, y: number, pressing: boolean, label: string | null, W: number): void {
  if (label) {
    setFont(ctx, 11);
    const lh = 17, lw = Math.ceil(ctx.measureText(label).width) + lh + 12, lx = x + 12 + lw > W - 2 ? x - lw - 12 : x + 12;
    fillRR(ctx, lx, y + 9 + 1, lw, lh, lh / 2, alpha(OS26.shadow, 0.08));
    fillRR(ctx, lx, y + 9, lw, lh, lh / 2, OS26.winEdge);
    fillRR(ctx, lx + 1, y + 10, lw - 2, lh - 2, (lh - 2) / 2, OS26.win);
    breathMark(ctx, lx + lh / 2 + 1, y + 9 + lh / 2, lh - 6);
    ctx.fillStyle = OS26.winInk; ctx.fillText(label, lx + lh + 4, y + 11);
  }
  if (pressing) { ctx.strokeStyle = WASH.peach; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.stroke(); }
  disc(ctx, x, y + 1, 9, alpha(OS26.shadow, 0.14));
  disc(ctx, x, y, 8, OS26.win);
  const g = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 6.5);
  g.addColorStop(0, WASH.peach); g.addColorStop(1, WASH.rose);
  disc(ctx, x, y, 6.5, g);
  disc(ctx, x - 1.5, y - 1.5, 1.6, alpha(OS26.win, 0.8));
}

/**
 * "THE ASSISTANT IS HERE": a low warm glow along the whole desktop's edge, `w` px deep, in its peach. `phase` (0 or 1) is the
 * screen's slow clock: the glow is a shade stronger on one step than the other — slow, never a flash.
 */
export function edgeGlow(ctx: CanvasRenderingContext2D, W: number, H: number, phase: number, w = 16): void {
  const a = phase % 2 === 1 ? 0.55 : 0.44, c = WASH.peach;
  const side = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number): void => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, alpha(c, a)); g.addColorStop(1, alpha(c, 0));
    ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh);
  };
  side(0, 0, 0, w, 0, 0, W, w);
  side(0, H, 0, H - w, 0, H - w, W, w);
  side(0, 0, w, 0, 0, 0, w, H);
  side(W, 0, W - w, 0, W - w, 0, w, H);
}
