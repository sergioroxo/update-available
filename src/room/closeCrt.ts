/**
 * ⚑ S380 (UiB job 21 Part A) — DANIEL'S CRT IN THE CLOSE'S ROW. His notes on job 20 (12 Nov): the computer panel "needs
 * to have a more retro and Low-poly look. the Aesthetics clashes with the project and the overall space. Even more with
 * having the other panels nearby"; "I dont think we can have the older computer there, maybe it can go to the position
 * of the panel, just replace it, just the CRT no desk. Maybe that could work as it also bring a different aspect ratio
 * to the panels, but we keep the website pop out like it did".
 *
 * So the fifth panel is no longer a card: it is Daniel's monitor itself, alone — the room's own boxes (data/room/
 * era1.json: crtBody, the four bezels, the neck, the foot, the power button and its green light), no desk, no tower, no
 * keyboard — with the tube's tapered back the room never needed to show (the room sees the CRT from the front, against
 * the wall; out in the sky it is seen from the seat, a little from below). Low poly in the rooms' grammar: every face its
 * own four vertices and its own fixed shade (top lightest, sides darker, underside darkest, as the far machine had since
 * S174), so it reads as an object whatever the sky's light is doing; no texture on the body (FILTER_NEAREST holds
 * trivially); the colours are the room's (CRT_PLASTIC) and ERA1's.
 *
 * Its glass carries what the panel's face carried — LambyOS, the years, "Restart as you are.", the one sentence, the
 * hint and the Open button — and it is the one screen of the Close: drawn once on a canvas, sampled with the SCREENS
 * exception (`makeScreenTexture(…, 'screen')`, Sérgio 9 Nov), lit by itself (the tube's faint glow; it never flashes).
 * Mounted by pointCloud.ts on the cloud's root, in the panels' row (cluster.json `machinePanel`), where it drifts and
 * fades with them. A press anywhere on its front is the app's (it opens the machine's page in the site viewer, unchanged
 * from S378). Two draw calls (the body, the glass) — exactly what the retired far machine (closeMonitor.ts) cost.
 *
 * Words: close_restart.json (the card's mark, years, title and `kept`; the `machine` block's hint and button — drafts).
 *
 * ⚑ S422 (UiB job 35 Part B, C-7) — it no longer stands in the row: it stands in front of the seat under the panels, nearer
 * and square, like a monitor on a table (cluster.json `machinePanel` `dist` 1.6 m, `downDeg`, ×1.5): its 32 px letters are
 * 2.4 cm there, 0.86° from the eye (at ×2.5 and 3.05 m they were 4 cm, 0.75°).
 */
import * as pc from 'playcanvas';
import card from '../../data/strings/close_restart.json';
import layout from '../../data/room/era1.json';
import { ERA1, CRT_PLASTIC } from '../desktop/theme/era1';
import { FACES } from '../desktop/theme/fonts';
import { makeScreenTexture, makeScreenEntity } from '../engine/screenTexture';

const FACE = FACES.e1.family;
const M = (card as unknown as { machine: { panelHint: string; panelButton: string } }).machine;

/** the room's glass (app.ts SCREEN; metres, 4:3) — the CRT's own origin is its centre */
const GLASS = { w: 0.4, h: 0.3, y: 1.08 };
/** the room's CRT, without the desk, the tower or the keyboard */
const PART_IDS = ['crtBody', 'crtBezelTop', 'crtBezelBottom', 'crtBezelLeft', 'crtBezelRight', 'crtNeck', 'crtFoot',
  'crtPowerButton', 'crtPowerLed'];
/** the glass canvas: 2000 px a metre of glass (800 × 600 for 0.4 × 0.3 m) — at the Close's scale ×2.5 that is 800 px a
 *  world metre, so the Close's 28 px floor at 698 px/m (S146, ≈ 4 cm of letter) is 32 px here: nothing under it */
const GW = 800, GH = 600;
const MIN_PX = 32;
/** ⚑ S451 — the glass's words larger by this on a phone (pointCloud.ts, cluster.json `machinePanel.phoneTextScale`): the same
 *  five parts in the same places (his 2 Dec: the full glass, as the old rest showed it), its smaller words a little larger */
let textK = 1;
export function setCrtTextScale(k: number): void { textK = k; }
/** ⚑ S451 — the glass's face and its font sizes now (canvas px of its 800 × 600), smallest first: for the probes' capitals */
export function crtTextSizes(): { face: string; px: number[]; glassPx: [number, number] } {
  return { face: FACE, px: [Math.round(MIN_PX * textK), Math.round(36 * textK), 44, 45], glassPx: [GW, GH] };
}

/** a box's six faces: their normals, corners and fixed low-poly shade (the far machine's own table, S174 / R4-14) */
const BOX_FACES: { n: number[]; v: number[][]; shade: number }[] = [
  { n: [0, 0, 1], v: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], shade: 0.92 },     // the front, toward the seat
  { n: [0, 0, -1], v: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], shade: 0.55 }, // the back
  { n: [0, 1, 0], v: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], shade: 1.08 },      // the top
  { n: [0, -1, 0], v: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], shade: 0.5 },  // the underside
  { n: [1, 0, 0], v: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], shade: 0.72 },      // the right side
  { n: [-1, 0, 0], v: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], shade: 0.66 }  // the left side
];

interface Buf { pos: number[]; nrm: number[]; col: number[]; idx: number[] }

function quad(b: Buf, v: number[][], n: number[], c: pc.Color, shade: number): void {
  const base = b.pos.length / 3;
  for (const p of v) {
    b.pos.push(p[0], p[1], p[2]);
    b.nrm.push(n[0], n[1], n[2]);
    b.col.push(Math.min(1, c.r * shade), Math.min(1, c.g * shade), Math.min(1, c.b * shade), 1);
  }
  b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function box(b: Buf, p: number[], s: number[], c: pc.Color, shadeK = 1): void {
  for (const f of BOX_FACES) {
    quad(b, f.v.map(([x, y, z]) => [p[0] + x * s[0] / 2, p[1] + y * s[1] / 2, p[2] + z * s[2] / 2]), f.n, c, f.shade * shadeK);
  }
}

/** the tube's housing: a frustum from the case's back (w0 × h0 at z0) to a smaller back (w1 × h1 at z1, dropped by `dy`) */
function frustum(b: Buf, w0: number, h0: number, z0: number, w1: number, h1: number, z1: number, dy: number, c: pc.Color): void {
  const A = [[-w0 / 2, -h0 / 2, z0], [w0 / 2, -h0 / 2, z0], [w0 / 2, h0 / 2, z0], [-w0 / 2, h0 / 2, z0]];
  const B = [[-w1 / 2, -h1 / 2 + dy, z1], [w1 / 2, -h1 / 2 + dy, z1], [w1 / 2, h1 / 2 + dy, z1], [-w1 / 2, h1 / 2 + dy, z1]];
  const normal = (q: number[][]): number[] => {
    const u = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]];
    const v = [q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    return [n[0] / l, n[1] / l, n[2] / l];
  };
  // each face wound so its normal points out (the frustum runs toward −z)
  const faces: [number[][], number][] = [
    [[A[3], A[2], B[2], B[3]], 1.0],    // the top, sloping back
    [[B[0], B[1], A[1], A[0]], 0.5],    // the underside
    [[A[1], B[1], B[2], A[2]], 0.7],    // the right
    [[B[0], A[0], A[3], B[3]], 0.64],   // the left
    [[B[1], B[0], B[3], B[2]], 0.55]    // the back plate
  ];
  for (const [q, shade] of faces) quad(b, q, normal(q), c, shade);
}

/** wrap at the context's current font */
function wrap(c: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = []; let line = '';
  for (const w of text.split(' ')) {
    const t = line ? `${line} ${w}` : w;
    if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/** a palette colour at an alpha (the colour is the palette's; only its opacity is set) */
function hexA(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export interface GlassRect { x: number; y: number; w: number; h: number }

/**
 * THE GLASS: LambyOS's face, as the panel's face had it (S378) — the mark and the years, the title as large as the glass
 * allows, the one sentence, the hint and the 1997 bevelled Open button — on the tube's black, its glow gathered at the
 * middle, scan lines over it and the curve's darker rim. Returns the button's rect (canvas px).
 */
export function drawCrtGlass(c: CanvasRenderingContext2D): GlassRect {
  c.clearRect(0, 0, GW, GH);
  c.fillStyle = ERA1.black; c.fillRect(0, 0, GW, GH);
  const cx = GW / 2, cy = GH / 2;
  const glow = c.createRadialGradient(cx, cy, 8, cx, cy, Math.max(GW, GH) * 0.62);
  glow.addColorStop(0, hexA(ERA1.titleBlue, 0.22)); glow.addColorStop(0.7, hexA(ERA1.navy, 0.1)); glow.addColorStop(1, hexA(ERA1.black, 0));
  c.fillStyle = glow; c.fillRect(0, 0, GW, GH);
  const pad = 48, x = pad, w = GW - pad * 2;
  c.textBaseline = 'middle'; c.textAlign = 'left';
  // the header line: the mark, and the span the machine was running
  const minPx = Math.round(MIN_PX * textK), keptPx = Math.round(36 * textK), keptStep = Math.round(46 * textK), hintStep = Math.round(38 * textK);
  c.font = `${minPx}px ${FACE}`; c.fillStyle = ERA1.silver;
  c.fillText(card.mark, x, 58);
  const yw = c.measureText(card.years).width;
  c.fillText(card.years, x + w - yw, 58);
  c.fillStyle = ERA1.greyDark; c.fillRect(x, 88, w, 3);
  // the title
  let tp = 72;
  for (; tp > 44; tp -= 2) { c.font = `${tp}px ${FACE}`; if (c.measureText(card.title).width <= w) break; }
  c.fillStyle = ERA1.white; c.fillText(card.title, x, 166);
  // the one sentence that is true of the piece and false of every apparatus in it
  c.font = `${keptPx}px ${FACE}`; c.fillStyle = ERA1.silver;
  const kept = wrap(c, card.kept, w);
  kept.forEach((l, i) => c.fillText(l, x, 246 + i * keptStep));
  // the way in: the Open button bottom right, the hint beside it (or above it, across the glass, if it will not fit)
  const btn: GlassRect = { x: GW - pad - 236, y: GH - pad - 80, w: 236, h: 80 };
  bevelButton(c, btn, M.panelButton);
  c.font = `${minPx}px ${FACE}`; c.fillStyle = ERA1.tooltip;
  let rows = wrap(c, M.panelHint, btn.x - x - 24);
  // (a phone's larger words: three rows beside the button, so the hint never meets the sentence above)
  if (rows.length <= (textK > 1 ? 3 : 2)) {
    rows.forEach((l, i) => c.fillText(l, x, Math.round(btn.y + btn.h / 2 + (i - (rows.length - 1) / 2) * hintStep)));
  } else {
    rows = wrap(c, M.panelHint, w);
    rows.forEach((l, i) => c.fillText(l, x, Math.round(btn.y - 30 - (rows.length - 1 - i) * hintStep)));
  }
  // the curve: the rim darker where the glass bends away, one soft highlight up and to the left, the scan lines
  const rim = c.createRadialGradient(cx, cy, Math.min(GW, GH) * 0.42, cx, cy, Math.max(GW, GH) * 0.66);
  rim.addColorStop(0, hexA(ERA1.black, 0)); rim.addColorStop(1, hexA(ERA1.black, 0.5));
  c.fillStyle = rim; c.fillRect(0, 0, GW, GH);
  c.fillStyle = hexA(ERA1.black, 0.16);
  for (let y = 0; y < GH; y += 4) c.fillRect(0, y, GW, 1.5);
  const hl = c.createLinearGradient(0, 0, GW * 0.45, GH * 0.45);
  hl.addColorStop(0, hexA(ERA1.white, 0.09)); hl.addColorStop(1, hexA(ERA1.white, 0));
  c.fillStyle = hl; c.fillRect(0, 0, GW * 0.5, GH * 0.5);
  return btn;
}

/** the 1997 bevelled button, at ×3 like the rooms' Sources buttons (pointCloud.ts drawSourcesButton, era 1) */
function bevelButton(c: CanvasRenderingContext2D, r: GlassRect, label: string): void {
  const S = 3, { x, y, w, h } = r;
  c.fillStyle = ERA1.black; c.fillRect(x, y, w, h);
  c.fillStyle = ERA1.white; c.fillRect(x, y, w - S, h - S);
  c.fillStyle = ERA1.greyDark; c.fillRect(x + S, y + S, w - 2 * S, h - 2 * S);
  c.fillStyle = ERA1.silver; c.fillRect(x + S, y + S, w - 3 * S, h - 3 * S);
  c.fillStyle = ERA1.beige; c.fillRect(x + 2 * S, y + 2 * S, w - 4 * S, h - 4 * S);
  c.font = `45px ${FACE}`; c.fillStyle = ERA1.black; c.textBaseline = 'middle'; c.textAlign = 'center';
  c.fillText(label, x + w / 2, y + h / 2 + 2);
  c.textAlign = 'left';
}

export interface CloseCrt {
  /** the CRT, origin at its glass centre, facing +Z (its front toward the seat); the caller poses and scales it */
  readonly entity: pc.Entity;
  /** ⚑ S451 — the glass's own frame in the CRT's metres (its centre is the origin): its normal and its up. Upright (0, 0, 1) and
   *  (0, 1, 0); tilted back by `tiltDeg`, (0, sin, cos) and (0, cos, −sin). `front`, `button` and `extent` are in this frame */
  readonly glassFrame: { n: number[]; u: number[] };
  /** the front of the case in the glass's frame: its half-width, half-height and its z (the bezel's face) */
  readonly front: { hw: number; hh: number; z: number };
  /** the Open button on the glass, in the glass's frame (x right, y up from the glass centre) and half-sizes */
  readonly button: { x: number; y: number; hw: number; hh: number };
  /** ⚑ S451 — the Open button's rect on the glass's canvas (px of its 800 × 600), for the probes */
  readonly buttonPx: GlassRect;
  /** the whole machine's extent in the glass's frame (min/max: x right, y up, z toward the seat), for the sight-line */
  readonly extent: { min: number[]; max: number[] };
  /** ⚑ S451 — every corner of the machine (case, tube, neck, foot) in its own metres, for the framing that keeps it whole */
  readonly points: number[][];
  /** ⚑ S451 — the case's top face, its middle and its normal (its own metres, leaning with the case): the CRT view keeps it in sight */
  readonly caseTop: { c: number[]; n: number[] };
  /** ⚑ S451 — how the tilted case sits on its foot (its own metres): the case's lowest point over the foot's top, and anywhere
   *  over the table (the foot's underside); the neck's top inside the case. All ≥ 0 / true when it stands as a monitor stands */
  readonly fit: { overFoot: number; overTable: number; neckInCase: boolean };
  /** fade with the panels: 0 gone, 1 there (opaque once it is fully there) */
  setFade(k: number): void;
  /** ⚑ S453 (UiB job 43 Part B4) — the case's own light, 1 (the Close's night, as before) … 0 (dark): it goes down with the room's
   *  lights at Daniel's desk (app.ts), so the case is dark, as the room is, before the room goes */
  setLight(k: number): void;
  /** draw the glass again (the faces are vendored files: once they have loaded) */
  redraw(): void;
}

/** the case's own light in the Close's night (×0.58 read grey beside the panels in the first photographs; the S378
 *  panel's beige measured (156, 149, 130) on the computer) */
const CASE_LIGHT = 0.72;

/** ⚑ S401 (UiB job 29 D3) — `drawGlass` lets the same monitor carry another face: at the end of 2026 it stands on Daniel's
 *  desk with his line and Caleb's answer (src/room/danielLine.ts) before it stands in the row with this one */
export function buildCloseCrt(app: pc.AppBase, drawGlass: (c: CanvasRenderingContext2D) => GlassRect = drawCrtGlass,
  opts: { tiltDeg?: number } = {}): CloseCrt {
  const entity = new pc.Entity('close-crt');
  type Prop = { id: string; pos: number[]; size: number[]; color?: string };
  const props = (layout.props as Prop[]).filter((p) => PART_IDS.includes(p.id));
  const b: Buf = { pos: [], nrm: [], col: [], idx: [] };
  /**
   * ⚑ S451 — TILTED BACK ON ITS BASE (his 2 Dec: "if needed you tilt it backwards so the lower part comes closer that way the
   * screen will not be smaller"): the case, its glass, its bezels, its button and its light and the tube lean back by `tiltDeg`
   * about the glass's centre (the glass's bottom toward the seat, its top away), as a monitor leans on its tilt-and-swivel foot;
   * the foot and the neck stay level, moved together to stand under the case's own middle (the point over the neck where the
   * upright case met it), so the glass's centre stays where cluster.json puts it. The neck is made 6 cm taller, into the case,
   * and 6 cm shallower, so it meets the leaning underside with no gap and never shows through the bezel. Upright (0) it is
   * the room's CRT exactly as before (Daniel's desk at the end of 2026 builds it so).
   */
  const tilt = (opts.tiltDeg ?? 0) * Math.PI / 180, tc = Math.cos(tilt), ts = Math.sin(tilt);
  const neck = props.find((p) => p.id === 'crtNeck'), foot = props.find((p) => p.id === 'crtFoot');
  const pivot = neck ? [neck.pos[0], neck.pos[1] + neck.size[1] / 2 - GLASS.y, neck.pos[2]] : [0, -0.22, -0.06];
  const rot = (v: number[]): number[] => [v[0], v[1] * tc + v[2] * ts, -v[1] * ts + v[2] * tc];
  const rp = rot(pivot), move = [rp[0] - pivot[0], rp[1] - pivot[1], rp[2] - pivot[2]];
  const NECK_IN = tilt ? 0.06 : 0, NECK_SHALLOW = tilt ? 0.06 : 0;
  const level = new Set(['crtNeck', 'crtFoot']);
  for (const p of props) {
    let at = [p.pos[0], p.pos[1] - GLASS.y, p.pos[2]], size = p.size;
    if (p.id === 'crtNeck') { at = [at[0], at[1] + NECK_IN / 2, at[2]]; size = [size[0], size[1] + NECK_IN, size[2] - NECK_SHALLOW]; }
    const from = b.pos.length;
    if (p.id === 'crtPowerLed') {
      // the green light is lit: its colour divided by the case's light, so the material's ×CASE_LIGHT gives it back
      const g = new pc.Color().fromString(ERA1.ok);
      box(b, at, size, new pc.Color(g.r / CASE_LIGHT, Math.min(1, g.g / CASE_LIGHT), g.b / CASE_LIGHT), 1 / 0.92);
    } else box(b, at, size, new pc.Color().fromString(p.color ?? CRT_PLASTIC.body));
    if (!tilt) continue;
    for (let k = from; k < b.pos.length; k += 3) {
      if (level.has(p.id)) { b.pos[k] += move[0]; b.pos[k + 1] += move[1]; b.pos[k + 2] += move[2]; continue; }
      const q = rot([b.pos[k], b.pos[k + 1], b.pos[k + 2]]), n = rot([b.nrm[k], b.nrm[k + 1], b.nrm[k + 2]]);
      b.pos[k] = q[0]; b.pos[k + 1] = q[1]; b.pos[k + 2] = q[2];
      b.nrm[k] = n[0]; b.nrm[k + 1] = n[1]; b.nrm[k + 2] = n[2];
    }
  }
  const caseEnd = b.pos.length;
  // the tube's housing behind the case: from just inside the case's back to a smaller plate, a little lower
  const body = props.find((p) => p.id === 'crtBody');
  const bz = body ? body.pos[2] - body.size[2] / 2 : -0.19;
  const bw = body ? body.size[0] : 0.54, bh = body ? body.size[1] : 0.44;
  frustum(b, bw * 0.9, bh * 0.88, bz + 0.002, bw * 0.56, bh * 0.52, bz - 0.21, -0.03, new pc.Color().fromString(CRT_PLASTIC.body));
  if (tilt) for (let k = caseEnd; k < b.pos.length; k += 3) {
    const q = rot([b.pos[k], b.pos[k + 1], b.pos[k + 2]]), n = rot([b.nrm[k], b.nrm[k + 1], b.nrm[k + 2]]);
    b.pos[k] = q[0]; b.pos[k + 1] = q[1]; b.pos[k + 2] = q[2];
    b.nrm[k] = n[0]; b.nrm[k + 1] = n[1]; b.nrm[k + 2] = n[2];
  }
  // how it stands (its own metres): the case's lowest point over the foot's top and over the table; the neck's top in the case
  const glassFrame = { n: [0, ts, tc], u: [0, tc, -ts] };
  const footTop = foot ? foot.pos[1] + foot.size[1] / 2 - GLASS.y + move[1] : -0.29, footBot = footTop - (foot?.size[1] ?? 0.05);
  const fz0 = (foot ? foot.pos[2] - foot.size[2] / 2 : -0.21) + move[2], fz1 = fz0 + (foot?.size[2] ?? 0.3);
  const fx = (foot?.size[0] ?? 0.3) / 2;
  let overFoot = Infinity, overTable = Infinity;
  // (every face of the case and the tube, sampled 9 × 9 across: a face can pass over the foot with all four corners beside it)
  const caseQuads: number[] = [];
  {
    let at = 0;
    for (const p of props) { if (!level.has(p.id)) for (let k = at; k < at + 24 * 3; k += 12) caseQuads.push(k); at += 24 * 3; }
    for (let k = caseEnd; k < b.pos.length; k += 12) caseQuads.push(k);
  }
  for (const k of caseQuads) {
    const c4 = [0, 1, 2, 3].map((j) => [b.pos[k + j * 3], b.pos[k + j * 3 + 1], b.pos[k + j * 3 + 2]]);
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
      const a = i / 8, e = j / 8, q = [0, 1, 2].map((t) => (1 - a) * (1 - e) * c4[0][t] + a * (1 - e) * c4[1][t] + a * e * c4[2][t] + (1 - a) * e * c4[3][t]);
      overTable = Math.min(overTable, q[1] - footBot);
      if (Math.abs(q[0]) <= fx && q[2] >= fz0 && q[2] <= fz1) overFoot = Math.min(overFoot, q[1] - footTop);
    }
  }
  // the neck's top corners: inside the case (behind the bezel's face, above the case's underside, under its top)
  const bodyLo = body ? -body.size[1] / 2 + (body.pos[1] - GLASS.y) : -0.22, faceZ = (props.find((p) => p.id === 'crtBezelTop')?.pos[2] ?? -0.005) + 0.025;
  let neckInCase = true;
  if (neck) {
    const nTop = neck.pos[1] + neck.size[1] / 2 + NECK_IN - GLASS.y, nd = (neck.size[2] - NECK_SHALLOW) / 2, nw = neck.size[0] / 2;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const w = [neck.pos[0] + sx * nw + move[0], nTop + move[1], neck.pos[2] + sz * nd + move[2]];
      const yy = w[1] * tc - w[2] * ts, zz = w[1] * ts + w[2] * tc;   // in the glass's frame
      if (!(zz <= faceZ + 1e-4 && yy >= bodyLo - 1e-4)) neckInCase = false;
    }
  }
  const mesh = new pc.Mesh(app.graphicsDevice);
  mesh.setPositions(b.pos);
  mesh.setNormals(b.nrm);
  mesh.setColors(b.col);
  mesh.setIndices(b.idx);
  mesh.update(pc.PRIMITIVE_TRIANGLES);
  const bodyMat = new pc.StandardMaterial();
  bodyMat.useLighting = false;
  bodyMat.diffuse = new pc.Color(0, 0, 0);
  bodyMat.specular = new pc.Color(0, 0, 0);
  bodyMat.emissive = new pc.Color(CASE_LIGHT, CASE_LIGHT, CASE_LIGHT);
  bodyMat.emissiveVertexColor = true;
  bodyMat.update();
  const bodyEnt = new pc.Entity('close-crt-body');
  bodyEnt.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, bodyMat)] });
  entity.addChild(bodyEnt);

  // the glass: one canvas, the SCREENS exception, lit by itself
  const canvas = document.createElement('canvas');
  canvas.width = GW; canvas.height = GH;
  const ctx = canvas.getContext('2d');
  let btn: GlassRect = { x: GW - 284, y: GH - 128, w: 236, h: 80 };
  if (ctx) btn = drawGlass(ctx);
  const tex = makeScreenTexture(app, canvas, 'screen');
  const glass = makeScreenEntity('close-crt-glass', tex, GLASS.w, GLASS.h);
  glass.setLocalPosition(0, 0, 0);
  glass.setLocalEulerAngles(90 - (opts.tiltDeg ?? 0), 0, 0);   // faces +Z, as the room's desktop screen does (S451: leaning back by the tilt)
  entity.addChild(glass);
  const glassMat = glass.render!.material as pc.StandardMaterial;

  // the extent in the glass's frame (upright: the mesh's own box, as before)
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  const points: number[][] = [];
  for (let k = 0; k < b.pos.length; k += 3) {
    const x = b.pos[k], y = b.pos[k + 1], z = b.pos[k + 2];
    points.push([x, y, z]);
    const f = [x, y * glassFrame.u[1] + z * glassFrame.u[2], y * glassFrame.n[1] + z * glassFrame.n[2]];
    for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], f[a]); hi[a] = Math.max(hi[a], f[a]); }
  }
  const bezelFront = faceZ;
  const caseTop = { c: rot([0, body ? body.pos[1] + body.size[1] / 2 - GLASS.y : 0.22, body ? body.pos[2] : -0.1]), n: rot([0, 1, 0]) };
  const toLocal = (r: GlassRect) => ({
    x: ((r.x + r.w / 2) / GW - 0.5) * GLASS.w, y: (0.5 - (r.y + r.h / 2) / GH) * GLASS.h,
    hw: (r.w / GW) * GLASS.w / 2, hh: (r.h / GH) * GLASS.h / 2
  });
  let button = toLocal(btn), btnPx = btn;
  let blending: boolean | null = null;
  /** ⚑ S453 — the case's own light (`setLight`) */
  let light = 1;

  return {
    entity,
    front: { hw: bw / 2, hh: bh / 2, z: bezelFront },
    glassFrame,
    get button() { return button; },
    get buttonPx() { return btnPx; },
    extent: { min: lo, max: hi },
    points,
    caseTop,
    fit: { overFoot: +overFoot.toFixed(4), overTable: +overTable.toFixed(4), neckInCase },
    setFade(k: number): void {
      const f = Math.max(0, Math.min(1, k));
      entity.enabled = f > 0.001;
      const blend = f < 0.999;
      if (blend !== blending) {
        blending = blend;
        for (const m of [bodyMat, glassMat]) { m.blendType = blend ? pc.BLEND_NORMAL : pc.BLEND_NONE; m.depthWrite = true; }
      }
      bodyMat.opacity = blend ? f : 1;
      bodyMat.emissive.set(CASE_LIGHT * light, CASE_LIGHT * light, CASE_LIGHT * light);
      bodyMat.update();
      glassMat.opacity = blend ? f : 1;
      glassMat.emissive.set(1, 1, 1);
      glassMat.update();
    },
    setLight(k: number): void {
      const l = Math.max(0, Math.min(1, k));
      if (Math.abs(l - light) < 0.002 && (l > 0 || light === 0)) return;
      light = l;
      bodyMat.emissive.set(CASE_LIGHT * light, CASE_LIGHT * light, CASE_LIGHT * light);
      bodyMat.update();
    },
    redraw(): void {
      if (!ctx) return;
      btnPx = drawGlass(ctx);
      button = toLocal(btnPx);
      tex.upload();
    }
  };
}
