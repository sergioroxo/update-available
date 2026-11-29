/**
 * ⚑ S440 (UiB job 42 Part A item 3; his 28 Nov: "bring back Lamby to the conversation with newer system like Meta Muse; OpenAI
 * Dots") — LAMBY, 2026'S SKIN: L'S AGENT AVATAR.
 *
 * The paper-clip helper of 1997 came back in 2026 as a cartoon agent, so L's mark becomes Lamby again: a soft, round, bubbly
 * lamb in the period's style — a 3D-looking blob, a fleece of small circles, no outline, in L's mint. It keeps what made the
 * earlier skins Lamby (1997's Lamblippy, 2003's Lamby: src/desktop/apps/lambyChar.ts): the ears that HANG, the topknot TUFT over
 * the brow, the ears darker than the fleece. 2016's Lambient was a scatter of marks round a point (theme/era3.ts `drawLambMark`);
 * its fleece turning while it works is that scatter, gathered back into a body.
 *
 * Its states are drawn without words:
 *   · rest     — breathing, slowly (the caller steps it: one breath every few seconds, never a per-frame redraw);
 *   · reading  — its eyes follow the highlight (`lookX`, `lookY`: −1…1, where the line being read is);
 *   · working  — its fleece turns slowly, like a progress ring, one curl lit;
 *   · away     — (Part B) it keeps working with its window closed: eyes shut, fleece turning, the mark quieter.
 *
 * ⚑ ITS LAWS: it never has a mouth (it never speaks with a face), it never winks (both eyes do the same), and it has no expression
 * at all, so it can never be cute while it takes something from her. The name on screen stays "L". An invented mark only: not a
 * dot, no company's shape, no rainbow edge glow. Colours: L's own mint (ERA4.l, OS26.lSheen, OS26.lGlow) and the ink of L's text
 * (WEB.accentInk): nothing new.
 */
import { ERA4, WEB, OS26 } from '../theme/era4';
import { reducedMotion } from '../../state/motion';

export type Lamby26State = 'rest' | 'reading' | 'working' | 'away';
export interface Lamby26Pose {
  state: Lamby26State;
  /** the step the caller is on (rest: the breath, in or out; working/away: how far the fleece has turned) */
  step?: number;
  /** reading: where its eyes look, −1…1 across and down */
  lookX?: number;
  lookY?: number;
}

const TAU = Math.PI * 2;
function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Lamby at (cx, cy), the fleece `d` px across (its ears reach a little past it) */
export function drawLamby26(ctx: CanvasRenderingContext2D, cx: number, cy: number, d: number, pose: Lamby26Pose): void {
  const still = reducedMotion();
  const step = still ? 0 : (pose.step ?? 0);
  const breath = pose.state === 'rest' && step % 2 === 1 ? 1.03 : 1;
  const r = (d / 2) * breath;
  const small = d < 22, tiny = d < 15;
  ctx.save();
  if (pose.state === 'away') ctx.globalAlpha *= 0.72;
  // a soft contact shadow (large sizes only: the blob sits on something)
  if (d >= 40) {
    ctx.fillStyle = alpha(OS26.lGlow, 0.18);
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 1.02, r * 0.7, r * 0.13, 0, 0, TAU); ctx.fill();
  }
  // ── the ears: hanging, darker than the fleece (Lamblippy's rule: the ears and the face are what make it an animal) ──
  for (const side of [-1, 1]) {
    // rooted high beside the brow and hanging out and down past the fleece (Lamblippy's ears, four steps out and down)
    const ex = cx + side * r * 0.98, ey = cy + r * 0.16;
    const g = ctx.createLinearGradient(ex, ey - r * 0.38, ex, ey + r * 0.42);
    g.addColorStop(0, OS26.lGlow); g.addColorStop(1, WEB.primary);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.19, r * 0.4, side * -0.85, 0, TAU); ctx.fill();
  }
  // ── the fleece: a ring of small circles (the silhouette's scallop), then the body over their inner halves ──
  const n = tiny ? 7 : small ? 8 : 11;
  const turn = pose.state === 'working' || pose.state === 'away' ? (step % (n * 2)) * (TAU / n / 2) : 0;
  const lit = pose.state === 'working' ? Math.floor(step / 2) % n : -1;
  const bumpR = r * (tiny ? 0.34 : 0.27), ringR = r * 0.76;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * TAU + turn;
    const bx = cx + Math.cos(a) * ringR, by = cy + Math.sin(a) * ringR;
    const g = ctx.createRadialGradient(bx - bumpR * 0.35, by - bumpR * 0.4, bumpR * 0.1, bx, by, bumpR);
    g.addColorStop(0, i === lit ? OS26.win : OS26.lSheen); g.addColorStop(1, i === lit ? ERA4.l : ERA4.l);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(bx, by, bumpR, 0, TAU); ctx.fill();
  }
  // the body: a ball lit from the upper left, its mint deepening to the lower right (3D, no outline)
  const body = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.38, r * 0.08, cx + r * 0.1, cy + r * 0.12, r * 0.86);
  body.addColorStop(0, OS26.lSheen); body.addColorStop(0.55, ERA4.l); body.addColorStop(1, OS26.lGlow);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.74, 0, TAU); ctx.fill();
  // ── the tuft: the topknot over the brow, lighter than the body (1997's two curls, a third for 2026's softness) ──
  const tuft: [number, number, number][] = tiny ? [[-0.1, -0.8, 0.22], [0.14, -0.82, 0.2]] : [[-0.16, -0.78, 0.18], [0.06, -0.88, 0.2], [0.24, -0.76, 0.15]];
  for (const [tx, ty, tr] of tuft) {
    const x = cx + tx * r, y = cy + ty * r, rr = tr * r;
    const g = ctx.createRadialGradient(x - rr * 0.3, y - rr * 0.4, rr * 0.1, x, y, rr);
    g.addColorStop(0, OS26.win); g.addColorStop(1, OS26.lSheen);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
  }
  // the face: a patch a shade deeper than the fleece, where its eyes are (the 1997 rule: the face darker than the wool)
  if (!tiny) { ctx.fillStyle = alpha(OS26.lGlow, 0.26); ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.16, r * 0.4, r * 0.32, 0, 0, TAU); ctx.fill(); }
  // the gloss: one soft highlight on the upper left of the body
  if (!tiny) { ctx.fillStyle = alpha(OS26.win, 0.5); ctx.beginPath(); ctx.ellipse(cx - r * 0.3, cy - r * 0.36, r * 0.2, r * 0.12, -0.6, 0, TAU); ctx.fill(); }
  // ── the face: its eyes only. No mouth, ever; both eyes always alike (it never winks) ──
  const look = pose.state === 'reading' ? { x: pose.lookX ?? -0.6, y: pose.lookY ?? 0 } : pose.state === 'working' ? { x: 0, y: 0.6 } : { x: 0, y: 0 };
  const ex = r * 0.2, ey = cy + r * 0.12;
  for (const side of [-1, 1]) {
    const x = cx + side * ex + look.x * r * 0.08, y = ey + look.y * r * 0.06;
    ctx.fillStyle = WEB.accentInk;
    if (pose.state === 'away') {
      // shut: a soft line each, the same both sides
      ctx.fillRect(Math.round(x - r * 0.09), Math.round(y), Math.max(1, Math.round(r * 0.18)), Math.max(1, Math.round(r * 0.05)));
      continue;
    }
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.9, r * 0.075), Math.max(1.2, r * 0.115), 0, 0, TAU); ctx.fill();
    if (!small) { ctx.fillStyle = OS26.win; ctx.beginPath(); ctx.arc(x - r * 0.025, y - r * 0.045, Math.max(0.6, r * 0.028), 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}

/** the state word the status item carries beside it (s4_acts.json screen.l.status) */
export type Lamby26Word = 'rest' | 'reading' | 'working' | 'away';
