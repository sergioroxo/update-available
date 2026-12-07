/**
 * ⚑ S467 (UiB job 44 Part C item 2; his 28 Nov run: "show the controller and the area of the trigger illuminated", "some sort of
 * [diagram] on the controllers so we can see where the buttons are, maybe for people who are not aware how to manage headsets";
 * the research `RESEARCH_XR_CONTROLLER_ONBOARDING_2026-11-28.md` §3.1) — THE CONTROLLERS, DRAWN BY THE PIECE. No model, no file, no
 * network, no logo: two flat silhouettes in the 1997 palette the frame already uses (the game menu's Win95 dialog, the tooltip), seen
 * from above as the thumb sees them, the front (where the index finger lies on the trigger) at the top. One silhouette serves every
 * Quest. The button to press is LIT (filled navy, the Win95 selection); a finger resting on one (`touched`) is a navy ring; a press is
 * filled for as long as it is held. The Meta button is a plain dot and the menu button three short lines: both belong to the headset,
 * and neither reaches a web page (so they never light). When no controller is held, a hand pinching, with the two fingertips lit.
 *
 * Only the gamepad's xr-standard buttons 0–6 are read (`padParts`): his Quest reports button 7 touched at all times (S436).
 * Everything is drawn in cells of `u` canvas pixels, so one drawing serves the menu (u 7), the setup window and the tooltip plates.
 */
import { ERA1 } from '../desktop/theme/era1';

export type Part = 'trigger' | 'grip' | 'stick' | 'a' | 'b' | 'sys' | 'rest';
/** the xr-standard indices the piece reads (0 trigger, 1 squeeze, 3 thumbstick, 4 A/X, 5 B/Y, 6 thumbrest; 2 is a touchpad the Quest
 *  has not got) */
const PART_AT: Record<number, Part> = { 0: 'trigger', 1: 'grip', 3: 'stick', 4: 'a', 5: 'b', 6: 'rest' };
export interface ArtPalette { body: string; edge: string; button: string; lit: string; litInk: string }
/** the frame's palette: the 1997 colours of the game menu's dialog and of the tooltip (theme/chrome.ts DIALOG is built from them) */
export const ART: ArtPalette = { body: ERA1.white, edge: ERA1.black, button: ERA1.silver, lit: ERA1.navy, litInk: ERA1.white };
export interface PartState { lit?: Part[]; pressed?: Part[]; touched?: Part[] }
export const CONTROLLER_CELLS = { w: 32, h: 52 } as const;
export const PINCH_CELLS = { w: 32, h: 40 } as const;

/** what a gamepad says now, buttons 0–6 only */
export function padParts(pad: Gamepad | null | undefined): { pressed: Part[]; touched: Part[] } {
  const pressed: Part[] = [], touched: Part[] = [];
  (pad?.buttons ?? []).slice(0, 7).forEach((b, i) => {
    const p = PART_AT[i]; if (!p) return;
    if (b.pressed) pressed.push(p); else if (b.touched) touched.push(p);
  });
  return { pressed, touched };
}

type Shape = { kind: 'rect'; x: number; y: number; w: number; h: number; r: number } | { kind: 'circle'; x: number; y: number; r: number };
/** the RIGHT controller, in cells (the left one is its mirror): the trigger at the front, the grip on the handle's inner side (towards
 *  the other hand), the thumbstick on the inner side of the face, A and B on the outer side, the Meta button under the stick */
const RIGHT: Record<Part, Shape> = {
  grip: { kind: 'rect', x: 3, y: 29, w: 7, h: 15, r: 3 },
  trigger: { kind: 'rect', x: 6, y: 0, w: 10, h: 9, r: 3 },
  stick: { kind: 'circle', x: 11, y: 14, r: 5.5 },
  b: { kind: 'circle', x: 22.5, y: 10.5, r: 3 },
  a: { kind: 'circle', x: 24, y: 18.5, r: 3 },
  rest: { kind: 'rect', x: 16, y: 22.5, w: 7, h: 2.5, r: 1.2 },
  sys: { kind: 'circle', x: 11, y: 23.5, r: 1.7 }
};
const HEAD: Shape = { kind: 'rect', x: 2, y: 5, w: 28, h: 22, r: 7 };
const HANDLE: Shape = { kind: 'rect', x: 8, y: 22, w: 13, h: 29, r: 6 };

const mirror = (s: Shape): Shape => s.kind === 'rect' ? { ...s, x: CONTROLLER_CELLS.w - s.x - s.w } : { ...s, x: CONTROLLER_CELLS.w - s.x };
function path(g: CanvasRenderingContext2D, s: Shape, x: number, y: number, u: number, grow = 0): void {
  g.beginPath();
  if (s.kind === 'rect') g.roundRect(x + s.x * u - grow, y + s.y * u - grow, s.w * u + 2 * grow, s.h * u + 2 * grow, s.r * u + grow);
  else g.arc(x + s.x * u, y + s.y * u, s.r * u + grow, 0, Math.PI * 2);
}
const centre = (s: Shape, x: number, y: number, u: number): { x: number; y: number } =>
  s.kind === 'rect' ? { x: x + (s.x + s.w / 2) * u, y: y + (s.y + s.h / 2) * u } : { x: x + s.x * u, y: y + s.y * u };

/**
 * One controller, its top-left at (x, y), `u` canvas px a cell (32 × 52 cells). Returns where each part is (canvas px), so a label's
 * leader can reach it. `letters`: A/B (or X/Y) in the buttons, ≡ on the left's menu button (off on small plates, where they would blur).
 */
export function drawController(g: CanvasRenderingContext2D, x: number, y: number, u: number, hand: 'left' | 'right', state: PartState = {},
  pal: ArtPalette = ART, letters = true): Record<Part, { x: number; y: number; edge: number }> {
  const left = hand === 'left';
  const shape = (s: Shape): Shape => (left ? mirror(s) : s);
  const lw = Math.max(1, Math.round(u * 0.4));
  const on = (p: Part): boolean => !!state.lit?.includes(p) || !!state.pressed?.includes(p);
  const fillStroke = (s: Shape, fill: string): void => {
    path(g, shape(s), x, y, u); g.fillStyle = fill; g.fill();
    g.lineWidth = lw; g.strokeStyle = pal.edge; g.stroke();
  };
  g.save();
  g.lineJoin = 'round';
  // a finger resting on a part: a navy ring round it (the stick's ring round its base). The trigger's and the grip's are drawn before the
  //   body, which covers their inner halves as it covers the parts themselves
  const ring = (p: Part): void => {
    if (!state.touched?.includes(p) || on(p) || p === 'sys') return;
    path(g, shape(RIGHT[p]), x, y, u, lw * 1.5); g.lineWidth = Math.max(2, Math.round(u * 0.7)); g.strokeStyle = pal.lit; g.stroke();
  };
  // under the body: the grip's paddle and the trigger, so only their outer parts show
  ring('grip'); fillStroke(RIGHT.grip, on('grip') ? pal.lit : pal.button);
  fillStroke(HANDLE, pal.body);
  ring('trigger'); fillStroke(RIGHT.trigger, on('trigger') ? pal.lit : pal.button);
  fillStroke(HEAD, pal.body);
  // the handle's top edge is under the face: redraw the face's lower edge over the join
  for (const p of ['stick', 'b', 'a', 'rest', 'sys'] as Part[]) {
    const s = RIGHT[p];
    if (p === 'stick') {
      fillStroke(s, on('stick') ? pal.lit : pal.button);
      fillStroke({ kind: 'circle', x: s.x, y: s.y, r: 3.4 } as Shape, on('stick') ? pal.lit : pal.body);
      continue;
    }
    if (p === 'sys') {
      // the headset's own button: the Meta button a plain dot (no logo), the menu button three short lines; never lit
      if (left) {
        const c = centre(shape(s), x, y, u);
        g.fillStyle = pal.edge;
        for (let i = -1; i <= 1; i++) g.fillRect(Math.round(c.x - 1.6 * u), Math.round(c.y + i * 1.2 * u - u * 0.25), Math.round(3.2 * u), Math.max(1, Math.round(u * 0.5)));
      } else fillStroke(s, pal.edge);
      continue;
    }
    fillStroke(s, on(p) ? pal.lit : pal.button);
    if (letters && (p === 'a' || p === 'b')) {
      const c = centre(shape(s), x, y, u);
      g.fillStyle = on(p) ? pal.litInk : pal.edge; g.font = `700 ${Math.round(u * 3.6)}px "Tahoma", "Verdana", sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(left ? (p === 'a' ? 'X' : 'Y') : (p === 'a' ? 'A' : 'B'), c.x, c.y + u * 0.2);
    }
  }
  for (const p of ['stick', 'a', 'b', 'rest'] as Part[]) ring(p);
  g.restore();
  const out = {} as Record<Part, { x: number; y: number; edge: number }>;
  for (const p of Object.keys(RIGHT) as Part[]) {
    const s = shape(RIGHT[p]), c = centre(s, x, y, u);
    // the part's edge on the inner side (towards the other controller), where a label's leader ends
    const half = s.kind === 'rect' ? s.w / 2 * u : s.r * u;
    out[p] = { x: c.x, y: c.y, edge: left ? c.x + half : c.x - half };
  }
  return out;
}

/** A hand pinching, its top-left at (x, y), `u` canvas px a cell (32 × 40 cells): the thumb and the index meeting, their tips lit. */
export function drawPinch(g: CanvasRenderingContext2D, x: number, y: number, u: number, lit = true, pal: ArtPalette = ART): { x: number; y: number } {
  const P = (cx: number, cy: number): [number, number] => [x + cx * u, y + cy * u];
  const lw = Math.max(1, Math.round(u * 0.4));
  const finger = (pts: [number, number][], w: number, tip: boolean): void => {
    for (const [col, width] of [[pal.edge, w * u + lw * 2], [pal.body, w * u]] as [string, number][]) {
      g.beginPath(); g.moveTo(...P(...pts[0])); for (const p of pts.slice(1)) g.lineTo(...P(...p));
      g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = width; g.strokeStyle = col; g.stroke();
    }
    if (tip && lit) {
      const [a, b] = pts.slice(-2);
      g.beginPath(); g.moveTo(...P(...a)); g.lineTo(...P(...b)); g.lineCap = 'round'; g.lineWidth = w * u; g.strokeStyle = pal.lit; g.stroke();
    }
  };
  g.save();
  const rr = (cx: number, cy: number, w: number, h: number, r: number, fill: string): void => {
    g.beginPath(); g.roundRect(x + cx * u, y + cy * u, w * u, h * u, r * u); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = pal.edge; g.stroke();
  };
  rr(5, 30, 10, 10, 1, pal.body);           // the wrist
  rr(1, 15, 17, 18, 6, pal.body);           // the hand, its other three fingers closed
  finger([[12, 17], [12, 7], [18.5, 3.5], [24, 10.5]], 4.2, true);   // the index, up and over
  finger([[16, 29], [22, 25], [24.5, 14.5]], 4.6, true);              // the thumb, up to meet its tip: the loop between them is the pinch
  g.restore();
  return { x: x + 25 * u, y: y + 12 * u };
}

/**
 * ⚑ S469 (UiB job 44 Part C; found on the photo page: "Thumbstick:" ran past the card's edge) — THE FIRST-NEED CARD, drawn whole: the 1997
 * tooltip (pale yellow, a black line), the controller in the hand that points with its button lit (or the pinching hand), and its words as
 * large as fit two lines in the card's right part. The largest size whose every line fits is chosen and drawn at that size; and every line
 * is drawn with its width as the most it may take, so no word is ever cut at the edge, whatever face the browser has.
 */
export function drawLessonCard(g: CanvasRenderingContext2D, W: number, H: number, kind: 'trigger' | 'grip' | 'stick' | 'pinch' | 'pinchHold',
  hand: 'left' | 'right', words: string, pal: { ground: string; ink: string } = { ground: ERA1.tooltip, ink: ERA1.black }): { size: number; lines: string[] } {
  g.clearRect(0, 0, W, H);
  g.fillStyle = pal.ground; g.fillRect(0, 0, W, H);
  g.strokeStyle = pal.ink; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
  if (kind === 'pinch' || kind === 'pinchHold') drawPinch(g, 22, 30, 6.5, true);
  else drawController(g, 34, (H - CONTROLLER_CELLS.h * 5.4) / 2, 5.4, hand, { lit: [kind === 'trigger' ? 'trigger' : kind === 'grip' ? 'grip' : 'stick'] }, ART, false);
  const tx = 236, tw = W - tx - 30;
  const lay = (size: number): string[] => {
    g.font = `700 ${size}px "Tahoma", "Verdana", sans-serif`;
    const out: string[] = []; let line = '';
    for (const w of words.split(' ')) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > tw && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line);
    return out;
  };
  let size = 60, lines = lay(size);
  while (size > 36 && (lines.length > 2 || lines.some((l) => g.measureText(l).width > tw))) { size -= 4; lines = lay(size); }
  g.fillStyle = pal.ink; g.textBaseline = 'middle'; g.textAlign = 'left';
  const lh = Math.round(size * 1.2), top = H / 2 - (lines.length - 1) * lh / 2;
  lines.forEach((l, i) => g.fillText(l, tx, top + i * lh, tw));
  return { size, lines };
}
