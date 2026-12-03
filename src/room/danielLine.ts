/**
 * ⚑ S401 (UiB job 29 D3) — AT DANIEL'S DESK, THEN THE CLOSE. Sérgio, 16 Nov (B11): "I think it would work beautifully when
 * we arrive at the desk of Daniel at the end, and we see that text and the space transforms to the close".
 *
 * ⚑ S404 (UiB job 30 C3) — FOUR LINES, EACH IN ITS OWN TIME'S LOOK. His 18 Nov: "I would say CRT, but the design of the Text
 * should be more aesthetical"; "can we have a message for each stotyr line in diferent styles of the time shown on the
 * CRT? in a way of dialoging with all the story lines"; "they can be sad, but self affirming when all combined, because
 * reality it is sad"; on the third draft, "YES, this is much much better!". The system had a different word for each
 * person and each refuses it in their own story (docs/reinterp/UIB_JOB_30_2026-11-17.md C1): Vera's love was
 * "dependency", Maya was to be "restored", Daniel was "broken". Each line stays inside its own story; nothing here
 * mirrors one onto another.
 *
 * At the end of 2026 the crossing lands at Daniel's seat (app.ts `advanceClose`, the `line` stage between the travel and
 * the eyes rising). His monitor stands on the desk again where it stood in 1997 — the CRT the Close keeps in its row as
 * his machine (S380, closeCrt.ts: the same boxes, the same glass) — dark. On its black glass, one after another, each
 * line as it was met, in the piece's own surfaces:
 *   1. a small "2016" — Vera's phone Notes: the app's bar and her newest note (s3_maiden.json notes `refusal`);
 *   2. a small "2026" — Maya's own message box, the line in it (s4_v3.json bot.unsent.text), its send button grey;
 *      ⚑ S419 (job 33's call 18) — marked with the tag Kettle shows under it once her friends have sent it, "Sent to Junie"
 *      (close_line.json cards[1].mark; it was bot.unsent.mark, "Not sent", with a red "!" ring: the story before job 33);
 *   3. a small "2003" — the Messenger's window (its title bar bare: his 18 Nov call c), Daniel's bubble (s2_caleb.json `residue.line`, Sérgio's ⟨S⟩ wording,
 *      VERBATIM and on one row: the type is sized to fit, never re-wrapped);
 *   4. no year — Caleb's answer arrives in the same window (`residue.answer`), a little larger, and stays longest.
 * No names (his 5): no nicks, no "says:", no labels; only the years. Daniel and Caleb come last because it is Daniel's
 * desk, and because Caleb's "d." straight after Maya's line would read as said to her. The cards zigzag down the glass —
 * right, left, then the window, whose own bubbles keep the Messenger's sides (his on the right, Caleb's on the left) —
 * so the eye goes right, left, right, left. Each card is drawn in by the tube, top to bottom, in about a third of a
 * second (no fade); the tube's curve, its faint scan lines and its glow lie over all of it. No sound, no Lamby, no frame.
 * Colours from the eras' own palettes only (ERA1, PHONE, V3).
 *
 * It is brought before the eye in every look-mode, in heldDevice's grammar (teachingTv.ts `take`): the pose fixed at the
 * moment it begins, face on, top up, along a curve that keeps its distance from the head; in a headset `xrDist` before
 * the eyes, never a conducted turn, never a fade; on a computer at the distance where the whole case fills `flatFill` of
 * the view's height (never more than `flatMaxW` of its width); ⚑ S404 — and where that would leave the glass narrower than
 * `glassMinPx` CSS pixels (a phone), closer, until the glass is that wide or fills `glassFill` of the view (the case may
 * then run past the frame's sides: the four lines must be read). Timings (data/strings/close_line.json): the residue's
 * own `arriveSeconds` of dark, then the lift; the cards at `cardAt` seconds after the lift began, each drawn in over
 * `reveal`; the last held `holdLast`; then the room becomes the Close as it always has. The engine hides it when the lights
 * go (`hide`). Two draw calls (the body, the glass), for these seconds only; the glass is drawn about twenty times (each
 * card's few reveal steps), never per frame.
 *
 * ⚑ S422 (UiB job 35 Part B, C-1; his headset run of 20 Nov, reading Maya's line: "No, why this is moving? … Just leave it
 * in the table … you don't need to put it in one side") — IT STAYS WHERE IT WAS BROUGHT. Until S422, once Caleb's answer had
 * been held the monitor went back to the desk, and the desk was 90° to his side (the crossing lands facing west, the desk
 * faces north): the four lines slid away to one side while he read them. Now nothing moves it after the lift: it stands
 * before him, the lines on it, while the room's lights go; its glass goes dark with them (`off`) and it goes with the room
 * (`hide`). The return to the desk is in 0ee79d30 (phase 'return').
 *
 * ⚑ S446 (UiB job 43 Part A; his headset run of 28 Nov, point 28: "the screen should have stayed there on the table"; "the camera
 * should rotate, not force you to see to the other side"; Daniel's CRT "should still keep being there on the table, it should not
 * move") — IT NEVER LEAVES THE DESK. The monitor stands where it stood in 1997 (REST) from the landing to the dark, and the four
 * lines are drawn on it there, in every look; nothing lifts it. What moves is the visitor's view: on the computer and the phone
 * the camera turns from the crossing's facing to the desk and leans in along its line of sight until the lines read (`lineReadPose`,
 * below; app.ts starts the line's clock only once it has landed); in the headset the crossing faces where it goes and ONE cut on
 * landing faces the desk (S446b; app.ts `advanceClose`), with the eye over the middle of the chair, so the glass is 0.53 m before
 * the eye. The lift (`liftSeconds`, `xrDist`, `flatFill`, `flatMaxW`, `glassMinPx`, `clearance`) is in 3e1c5b31.
 */
import * as pc from 'playcanvas';
import { buildCloseCrt, type GlassRect } from './closeCrt';
import { ERA1 } from '../desktop/theme/era1';
import { FACES } from '../desktop/theme/fonts';
import { PHONE, phoneFont, phoneWrap, roundRect as phoneRound } from '../desktop/theme/phone';
import { V3, roundRect as v3Round } from '../desktop/theme/era4';
import { isPhone } from './teachingTv';
import caleb from '../../data/dialog/s2_caleb.json';
import maiden from '../../data/dialog/s3_maiden.json';
import v3 from '../../data/dialog/s4_v3.json';
import staging from '../../data/strings/close_line.json';

const RESIDUE = caleb.residue as { line: string; answer: string };
const PACE = (caleb.pacing as unknown as { residue: { arriveSeconds: number } }).residue;
const NOTES = (maiden.notes as unknown as { entries: { id?: string; text: string }[] }).entries;
const VERA = NOTES.find((e) => e.id === 'refusal')?.text ?? '';
const NOTES_TITLE = (maiden.home as unknown as { fNotes: string }).fNotes;
const UNSENT = (v3.bot as unknown as { unsent: { text: string } }).unsent;
const S = staging as unknown as { cards: { year: string | null; mark?: string }[]; cardAt: number[]; reveal: number; holdLast: number;
  glassFill: number; readFloorPx: { computer: number; phone: number }; readMargin: number };
const CARDS = 4;
/** ⚑ S419 — the 2026 card's mark: the tag Kettle shows under her words once her friends have sent them to Junie (beat 10). A key
 *  of the Close's own: bot.unsent.mark ("Not sent") stays with the S404 draft box, a research state where it is still true. */
const MAYA_MARK = S.cards[1]?.mark ?? '';

/** the room's glass centre (app.ts SCREEN; the CRT's own origin), the case (era1.json crtBody) and the glass (closeCrt.ts
 *  GLASS), metres */
const REST = { x: 0, y: 1.08, z: 0 };
const GLASS = { w: 0.4, h: 0.3 };
const GW = 800, GH = 600;
const D2R = Math.PI / 180;

/** a palette colour at an alpha (the colour is the palette's; only its opacity is set) */
function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
/** split at the sentences (these two lines are each two sentences); a sentence too wide still wraps at its spaces */
function sentences(c: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  return text.split(/(?<=[.!?…])\s+/).flatMap((s) => phoneWrap(c, s, maxW));
}

// ── the four surfaces ─────────────────────────────────────────────────────────────────────────────────────────────────
/** the CRT's own type, for the years (the machine's bitmap face) */
const YEAR_FACE = `24px ${FACES.e1.family}`;
const YEAR_H = 30;
/** Vera's Notes: the phone's sizes ×2.1 */
const NOTE = { bar: 36, title: 20, size: 27, step: 34, padX: 22, padTop: 14, padBottom: 14, r: 14, minW: 400 };
/** Maya's message box: the composer's own shape at ×2 */
/** ⚑ S446 — her words 26 → 28 px (step 33 → 35): read from the chair, 0.53–0.56 m away, the four lines' capitals are ≥ 1.0° */
const BOX = { size: 28, step: 35, padX: 26, padTop: 14, row: 40, padBottom: 8, r: 26, minW: 440, mark: 18 };
/** 2003's Messenger: the XP frame and the period's bubbles at ×2 */
/** ⚑ S446 — `danielMax` 30 → 36 and Caleb's 34 → 36: his line, on its one row, reads at the answer's size (its capitals 16.9 → 20.2
 *  px of the glass: 1.06° from the middle of the chair, it was 0.92° there at 30). The row holds it once the cards stand 30 px from
 *  the glass's sides (`GLASS_PAD`, was 44): 690 of 694 px; the type still steps down if a face runs wider. `gap` 14 → 12. */
const WIN = { bar: 30, frame: 3, inset: 8, gap: 12, pad: 12, danielMax: 36, danielMin: 18, caleb: 36, bubblePadX: 12, bubblePadY: 9 };
/** ⚑ S446 — the cards' margin from the glass's sides (px; was 44), and between the cards (was 14) */
const GLASS_PAD = 30, CARD_GAP = 12;

interface Layout { x: number; y: number; w: number; h: number }

function noteCard(c: CanvasRenderingContext2D, measureOnly: boolean, at: { x: number; y: number }, maxW: number): Layout {
  phoneFont(c, NOTE.size, 400);
  const rows = sentences(c, VERA, maxW - NOTE.padX * 2);
  const w = Math.min(maxW, Math.max(NOTE.minW, Math.ceil(Math.max(...rows.map((r) => c.measureText(r).width))) + NOTE.padX * 2));
  const h = NOTE.bar + NOTE.padTop + rows.length * NOTE.step + NOTE.padBottom;
  const { x, y } = at;
  if (measureOnly) return { x, y, w, h };
  // the phone's card: its bar (a back chevron, "Notes"), a hairline, the note, the list's hairline under it
  phoneRound(c, x, y, w, h, NOTE.r, PHONE.surface);
  phoneRound(c, x, y, w, NOTE.bar + NOTE.r, NOTE.r, PHONE.bar);
  c.fillStyle = PHONE.surface; c.fillRect(x, y + NOTE.bar, w, NOTE.r);
  c.fillStyle = PHONE.hairline; c.fillRect(x, y + NOTE.bar - 2, w, 2);
  c.strokeStyle = PHONE.tint; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 24, y + 10); c.lineTo(x + 16, y + 18); c.lineTo(x + 24, y + 26); c.stroke();
  phoneFont(c, NOTE.title, 600); c.fillStyle = PHONE.ink;
  c.fillText(NOTES_TITLE, Math.round(x + (w - c.measureText(NOTES_TITLE).width) / 2), y + 8);
  phoneFont(c, NOTE.size, 400); c.fillStyle = PHONE.ink;
  rows.forEach((r, i) => c.fillText(r, x + NOTE.padX, y + NOTE.bar + NOTE.padTop + i * NOTE.step));
  c.fillStyle = PHONE.hairline; c.fillRect(x + NOTE.padX, y + h - 8, w - NOTE.padX * 2, 2);
  return { x, y, w, h };
}

function messageBox(c: CanvasRenderingContext2D, measureOnly: boolean, at: { x: number; y: number }, maxW: number): Layout {
  const face = (size: number): string => `600 ${size}px ${FACES.e4.family}`;
  c.font = face(BOX.size); c.textBaseline = 'top';
  const rows = sentences(c, UNSENT.text, maxW - BOX.padX * 2);
  c.font = face(BOX.mark);
  const markW = Math.ceil(c.measureText(MAYA_MARK).width);
  c.font = face(BOX.size);
  const textW = Math.ceil(Math.max(...rows.map((r) => c.measureText(r).width)));
  const w = Math.min(maxW, Math.max(BOX.minW, textW + BOX.padX * 2, 40 + markW + 16 + 34 + BOX.padX * 2));
  const h = BOX.padTop + rows.length * BOX.step + BOX.row + BOX.padBottom;
  const { x, y } = at;
  if (measureOnly) return { x, y, w, h };
  // the composer: her words in it, the ＋ at its foot, the send button grey (nothing is left to send), and the mark
  v3Round(c, x, y, w, h, BOX.r, V3.edge);
  v3Round(c, x + 2, y + 2, w - 4, h - 4, BOX.r - 2, V3.page);
  c.fillStyle = V3.ink;
  rows.forEach((r, i) => c.fillText(r, x + BOX.padX, y + BOX.padTop + i * BOX.step));
  const ry = y + h - BOX.padBottom - BOX.row, cy = ry + BOX.row / 2;
  c.fillStyle = V3.ink2; c.fillRect(x + BOX.padX, cy - 2, 20, 4); c.fillRect(x + BOX.padX + 8, cy - 10, 4, 20);
  const sx = x + w - BOX.padX - 34 + 8;
  v3Round(c, sx, cy - 17, 34, 34, 17, V3.grey);
  c.strokeStyle = V3.card; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(sx + 17, cy + 9); c.lineTo(sx + 17, cy - 8); c.moveTo(sx + 9, cy); c.lineTo(sx + 17, cy - 8); c.lineTo(sx + 25, cy); c.stroke();
  // ⚑ S419 — the mark as Kettle draws its tag at beat 10: plain, in its quiet ink (V3.ink2 is KETTLE.sub), no ring. (Until S419
  //   a red "!" ring and the mark in V3.danger said the send had failed.)
  const mx = sx - 14 - markW;
  c.font = face(BOX.mark); c.fillStyle = V3.ink2;
  c.fillText(MAYA_MARK, mx, cy - Math.round(BOX.mark * 0.6));
  return { x, y, w, h };
}

/** the period's IM bubble: its corners knocked off in two steps (caleb.ts `bubble`, at ×2) */
function bubble(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, edge: string): void {
  c.fillStyle = edge;
  c.fillRect(x + 4, y, w - 8, h); c.fillRect(x, y + 4, w, h - 8); c.fillRect(x + 2, y + 2, w - 4, h - 4);
  c.fillStyle = fill;
  c.fillRect(x + 4, y + 2, w - 8, h - 4); c.fillRect(x + 2, y + 4, w - 4, h - 8);
}

interface WinLayout extends Layout { daniel: Layout; caleb: Layout; danielSize: number }
function chatWindow(c: CanvasRenderingContext2D, measureOnly: boolean, at: { x: number; y: number }, maxW: number, calebK: number): WinLayout {
  const face = (size: number): string => `${size}px ${FACES.e2.family}`;
  const inner = maxW - (WIN.frame + WIN.inset) * 2 - WIN.pad * 2;
  // ⟨S⟩ — his line on ONE row: the largest type that holds it
  let ds = WIN.danielMax;
  for (; ds > WIN.danielMin; ds -= 1) { c.font = face(ds); if (c.measureText(RESIDUE.line).width + WIN.bubblePadX * 2 <= inner) break; }
  c.font = face(ds); c.textBaseline = 'top';
  const dw = Math.ceil(c.measureText(RESIDUE.line).width) + WIN.bubblePadX * 2, dh = ds + WIN.bubblePadY * 2;
  c.font = face(WIN.caleb);
  const cw = Math.ceil(c.measureText(RESIDUE.answer).width) + WIN.bubblePadX * 2, ch = WIN.caleb + WIN.bubblePadY * 2;
  const w = Math.min(maxW, Math.max(dw, cw) + 96 + (WIN.frame + WIN.inset + WIN.pad) * 2);
  const h = WIN.frame + WIN.bar + WIN.inset + WIN.pad + dh + WIN.gap + ch + WIN.pad + WIN.inset + WIN.frame;
  const { x, y } = at;
  const tx = x + WIN.frame + WIN.inset, ty = y + WIN.frame + WIN.bar + WIN.inset, tw = w - (WIN.frame + WIN.inset) * 2;
  const daniel = { x: tx + tw - WIN.pad - dw, y: ty + WIN.pad, w: dw, h: dh };
  const calebB = { x: tx + WIN.pad, y: daniel.y + dh + WIN.gap, w: cw, h: ch };
  const out = { x, y, w, h, daniel, caleb: calebB, danielSize: ds };
  if (measureOnly) return out;
  // 2003's frame (chrome.ts xpFrame at ×2): navy frame, blue bar with its deeper foot and light top edge, red close box
  c.fillStyle = ERA1.navy; c.fillRect(x, y, w, h);
  c.fillStyle = ERA1.beige; c.fillRect(x + WIN.frame, y + WIN.frame + WIN.bar, w - WIN.frame * 2, h - WIN.frame * 2 - WIN.bar);
  c.fillStyle = ERA1.titleBlue; c.fillRect(x + 2, y + 2, w - 4, WIN.bar - 2);
  c.fillStyle = ERA1.navy; c.fillRect(x + 2, y + WIN.bar - 2, w - 4, 4);
  c.fillStyle = alpha(ERA1.white, 0.45); c.fillRect(x + 4, y + 2, w - 8, 3);
  c.fillStyle = ERA1.black; c.fillRect(x, y, 4, 4); c.fillRect(x + w - 4, y, 4, 4);
  // ⚑ his 18 Nov call (c): the bar is bare. No programme's name over Daniel's and Caleb's words (the in-era Messenger keeps
  //   its title, s2_caleb.json `window.title`); only the close box.
  const bx = x + w - 30, by = y + 6;
  c.fillStyle = ERA1.warn; c.fillRect(bx, by, 20, 20); c.fillStyle = ERA1.white; c.fillRect(bx, by, 20, 2);
  c.strokeStyle = ERA1.white; c.lineWidth = 3; c.lineCap = 'butt';
  c.beginPath(); c.moveTo(bx + 6, by + 6); c.lineTo(bx + 14, by + 14); c.moveTo(bx + 14, by + 6); c.lineTo(bx + 6, by + 14); c.stroke();
  // the transcript, white in its grey edge; his bubble on the right (his own), Caleb's on the left
  const th = h - (WIN.frame + WIN.inset) * 2 - WIN.bar;
  c.fillStyle = ERA1.grey; c.fillRect(tx - 2, ty - 2, tw + 4, th + 4);
  c.fillStyle = ERA1.white; c.fillRect(tx, ty, tw, th);
  bubble(c, daniel.x, daniel.y, daniel.w, daniel.h, ERA1.tooltip, ERA1.olive);
  c.font = face(ds); c.fillStyle = ERA1.black;
  c.fillText(RESIDUE.line, daniel.x + WIN.bubblePadX, daniel.y + WIN.bubblePadY);
  if (calebK > 0) {
    c.save(); c.beginPath(); c.rect(calebB.x - 2, calebB.y - 2, calebB.w + 4, Math.ceil((calebB.h + 4) * calebK)); c.clip();
    bubble(c, calebB.x, calebB.y, calebB.w, calebB.h, ERA1.paper, ERA1.titleBlue);
    c.font = face(WIN.caleb); c.fillStyle = ERA1.black;
    c.fillText(RESIDUE.answer, calebB.x + WIN.bubblePadX, calebB.y + WIN.bubblePadY);
    c.restore();
    if (calebK < 1) beam(c, calebB.x, calebB.y + Math.ceil((calebB.h + 4) * calebK), calebB.w);
  }
  return out;
}

/** the tube drawing a card in: a thin bright line at the edge of what is drawn so far */
function beam(c: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  c.fillStyle = alpha(ERA1.white, 0.35); c.fillRect(x, y - 1, w, 2);
}

/** where the three cards stand (measured once per draw; the type is the same each time) */
function place(c: CanvasRenderingContext2D): { note: Layout; box: Layout; win: WinLayout; years: { x: number; y: number }[] } {
  const PADX = GLASS_PAD, GAP = CARD_GAP;
  const full = GW - PADX * 2;
  const n0 = noteCard(c, true, { x: 0, y: 0 }, Math.min(560, full));
  const b0 = messageBox(c, true, { x: 0, y: 0 }, Math.min(600, full));
  const w0 = chatWindow(c, true, { x: 0, y: 0 }, full, 0);
  const total = (YEAR_H + n0.h) + GAP + (YEAR_H + b0.h) + GAP + (YEAR_H + w0.h);
  let y = Math.max(16, Math.round((GH - total) / 2));
  const note = { ...n0, x: GW - PADX - n0.w, y: y + YEAR_H };
  y = note.y + note.h + GAP;
  const box = { ...b0, x: PADX, y: y + YEAR_H };
  y = box.y + box.h + GAP;
  const win = chatWindow(c, true, { x: GW - PADX - w0.w, y: y + YEAR_H }, full, 0);
  return { note, box, win, years: [{ x: note.x + 4, y: note.y - YEAR_H + 2 }, { x: box.x + 4, y: box.y - YEAR_H + 2 }, { x: win.x + 4, y: win.y - YEAR_H + 2 }] };
}

/** the glass: the tube's black and its glow, the cards shown so far (the newest drawn in to `k`), the tube's curve over all.
 *  Exported for the probes (tools/s404-crt-probe.mjs `--glass`): the glass alone, at any card. */
export function drawLineGlass(c: CanvasRenderingContext2D, shown: number, k: number): GlassRect {
  c.clearRect(0, 0, GW, GH);
  c.fillStyle = ERA1.black; c.fillRect(0, 0, GW, GH);
  const glow = c.createRadialGradient(GW / 2, GH / 2, 8, GW / 2, GH / 2, Math.max(GW, GH) * 0.62);
  glow.addColorStop(0, alpha(ERA1.navy, 0.22)); glow.addColorStop(1, alpha(ERA1.navy, 0));
  c.fillStyle = glow; c.fillRect(0, 0, GW, GH);
  if (shown > 0) {
    const L = place(c);
    const yearOf = (i: number): void => {
      const year = S.cards[i]?.year;
      if (!year) return;
      c.font = YEAR_FACE; c.textBaseline = 'top'; c.fillStyle = ERA1.grey;
      c.fillText(year, L.years[i].x, L.years[i].y);
    };
    /** card i, drawn in to `kk` of its height (top to bottom), its year with it */
    const card = (i: number, kk: number, draw: () => Layout): void => {
      const r = i === 0 ? L.note : i === 1 ? L.box : L.win;
      c.save(); c.beginPath(); c.rect(r.x - 4, r.y - YEAR_H, r.w + 8, Math.ceil((r.h + YEAR_H + 4) * kk)); c.clip();
      yearOf(i); draw();
      c.restore();
      if (kk < 1) beam(c, r.x, r.y - YEAR_H + Math.ceil((r.h + YEAR_H + 4) * kk), r.w);
    };
    const kOf = (i: number): number => (i < shown - 1 ? 1 : k);
    card(0, kOf(0), () => noteCard(c, false, L.note, L.note.w));
    if (shown > 1) card(1, kOf(1), () => messageBox(c, false, L.box, L.box.w));
    if (shown > 2) card(2, kOf(2), () => chatWindow(c, false, L.win, L.win.w, shown > 3 ? kOf(3) : 0));
  }
  tubeCurve(c);
  return { x: 0, y: 0, w: 0, h: 0 };
}

/** the curve: the rim darker where the glass bends away, faint scan lines, one soft highlight up and to the left */
function tubeCurve(c: CanvasRenderingContext2D): void {
  const rim = c.createRadialGradient(GW / 2, GH / 2, Math.min(GW, GH) * 0.46, GW / 2, GH / 2, Math.max(GW, GH) * 0.7);
  rim.addColorStop(0, alpha(ERA1.black, 0)); rim.addColorStop(1, alpha(ERA1.black, 0.32));
  c.fillStyle = rim; c.fillRect(0, 0, GW, GH);
  c.fillStyle = alpha(ERA1.black, 0.07);
  for (let y = 0; y < GH; y += 4) c.fillRect(0, y, GW, 1);
  const hl = c.createLinearGradient(0, 0, GW * 0.45, GH * 0.45);
  hl.addColorStop(0, alpha(ERA1.white, 0.06)); hl.addColorStop(1, alpha(ERA1.white, 0));
  c.fillStyle = hl; c.fillRect(0, 0, GW, GH);   // the whole glass: the gradient ends itself (a quarter rect left an edge)
}

/**
 * ⚑ S453 (UiB job 43 Part B4; his 2 Dec: "I still dont want any fades, not jump cuts", "should be everywhere") — THE TUBE SWITCHED
 * OFF, as a CRT goes off: the picture folds to a bright line across the middle (OFF_FOLD of the time), the line draws in to a dot
 * and goes out, and the glass is left black with its own curve. It is the machine in the room switching off, in its own light, in
 * OFF_SECONDS; the eye, the room and the case do not move or change (the lights are already out round it). Until S453 the
 * four lines went from lit to black in one frame (s452-probe, headset: a step of −8.9 in the frame's mean, the lines in front of
 * him). `u` 0 … 1 over the switch-off; `pic` the glass as it was when it was switched off.
 */
function drawOffGlass(c: CanvasRenderingContext2D, pic: HTMLCanvasElement | null, u: number): void {
  c.clearRect(0, 0, GW, GH);
  c.fillStyle = ERA1.black; c.fillRect(0, 0, GW, GH);
  if (u < OFF_FOLD) {
    const a = u / OFF_FOLD, sy = (1 - a) * (1 - a), h = Math.max(3, Math.round(GH * sy));
    if (pic) c.drawImage(pic, 0, 0, GW, GH, 0, Math.round((GH - h) / 2), GW, h);
    c.fillStyle = alpha(ERA1.white, 0.55 * a); c.fillRect(0, Math.round((GH - h) / 2), GW, h);
  } else if (u < 1) {
    const b = (u - OFF_FOLD) / (1 - OFF_FOLD), w = Math.max(4, Math.round(GW * (1 - b) * (1 - b)));
    c.fillStyle = alpha(ERA1.white, 0.85 - 0.45 * b); c.fillRect(Math.round((GW - w) / 2), GH / 2 - 2, w, 4);
  }
  tubeCurve(c);
}
/** ⚑ S453 — the switch-off's seconds, the share of them the picture takes to fold to its line, and the glass's redraws in that time */
const OFF_SECONDS = 0.5;
const OFF_FOLD = 0.55;
const OFF_STEPS = 10;

/** ⚑ S446 — the smallest capitals of the four lines on the glass (glass px), measured in the faces they are drawn in */
export function lineCapsPx(): number {
  const c = document.createElement('canvas').getContext('2d');
  if (!c) return 18;
  const cap = (font: string): number => { c.font = font; c.textBaseline = 'alphabetic'; return c.measureText('H').actualBoundingBoxAscent; };
  phoneFont(c, NOTE.size, 400);
  const note = cap(c.font);
  const ds = chatWindow(c, true, { x: 0, y: 0 }, GW - GLASS_PAD * 2, 0).danielSize;
  return Math.min(note, cap(`600 ${BOX.size}px ${FACES.e4.family}`), cap(`${ds}px ${FACES.e2.family}`), cap(`${WIN.caleb}px ${FACES.e2.family}`));
}

/**
 * ⚑ S446 — WHERE A SCREEN'S CAMERA READS THE CRT ON THE DESK. On the line from the glass's centre to the seat's eye (a seated head
 * leaning toward its screen), at the distance where the four lines' smallest capitals reach the look's floor (data/strings/
 * close_line.json `readFloorPx`: 14 CSS px on the computer, 12 on a phone, × `readMargin`), never nearer than the glass's whole
 * width and height within `glassFill` of the view, never further than the seat's eye. Facing the desk (yaw 0, Room 1's own facing),
 * looking at the glass's centre. On an upright phone the glass's width decides (the lines stay under the floor: reported, S446).
 */
export function lineReadPose(eye: { x: number; y: number; z: number }, cam: pc.CameraComponent | null, gd: pc.GraphicsDevice):
  { x: number; y: number; z: number; pitch: number; yaw: number; dist: number } {
  const fov = cam?.fov ?? 42, tanV = Math.tan((fov / 2) * D2R);
  const el = gd.canvas as HTMLCanvasElement | undefined;
  const cssH = el?.clientHeight || gd.height, cssW = el?.clientWidth || gd.width, aspect = cssH > 0 ? cssW / cssH : 16 / 9;
  const floor = (isPhone() ? S.readFloorPx.phone : S.readFloorPx.computer) * S.readMargin;
  const capM = lineCapsPx() * (GLASS.w / GW);
  const dFloor = capM * cssH / (2 * tanV * floor);
  const dWhole = Math.max(GLASS.h / (2 * tanV * S.glassFill), GLASS.w / (2 * tanV * aspect * S.glassFill));
  const vx = eye.x - REST.x, vy = eye.y - REST.y, vz = eye.z - REST.z, L = Math.hypot(vx, vy, vz) || 1;
  const d = Math.min(L, Math.max(dWhole, dFloor));
  const k = d / L;
  return { x: REST.x + vx * k, y: REST.y + vy * k, z: REST.z + vz * k,
    pitch: -Math.atan2(vy, Math.hypot(vx, vz)) / D2R, yaw: Math.atan2(vx, vz) / D2R, dist: d };
}

/** ⚑ S422 — 'rest' is now "read, and left where it is" (no 'return' to the desk any more: C-1) */
export type LinePhase = 'off' | 'dark' | 'lift' | 'held' | 'rest';

export interface DanielLine {
  readonly entity: pc.Entity;
  readonly phase: LinePhase;
  /** the lines have been read (⚑ S422: the monitor stays where it was brought) */
  readonly done: boolean;
  /** the monitor on the desk, dark; then the lines, drawn on it where it stands (⚑ S446: never lifted). `inPlace`: the room's
   *  own CRT already stands on the desk (the review route `?close=1` begins in 1997's room) — then the lines are on ITS
   *  glass and this one's body stays off (two monitors in one place would fight) */
  begin(inPlace?: boolean): void;
  tick(dt: number): void;
  /** gone, at once (the lights are out, or the Close was left) */
  hide(): void;
  /** ⚑ S422 — its glass goes dark (the room's lights are going); the case stays until `hide`. ⚑ S453 — as a CRT switches off
   *  (`drawOffGlass`, OFF_SECONDS), run by `update` */
  off(): void;
  /** ⚑ S453 — every frame: the switch-off, while it runs (nothing otherwise) */
  update(dt: number): void;
  /** ⚑ S453 — the case's own light, 1 … 0 (closeCrt `setLight`): it goes down with the room's lights */
  light(k: number): void;
  /** the probes' handle: how many of the four cards are on the glass (0 dark … 4 Caleb's answer), and whether the newest
   *  is fully drawn */
  readonly shown: number;
  readonly drawn: boolean;
}

export function buildDanielLine(app: pc.AppBase): DanielLine {
  let shown = 0, k = 1;
  /** ⚑ S453 — the switch-off: its seconds so far (null: not switching off), its last drawn step, and the glass it began from */
  let offT: number | null = null, offStep = -1, offPic: HTMLCanvasElement | null = null;
  const crt = buildCloseCrt(app, (c) => {
    if (offT === null) return drawLineGlass(c, shown, k);
    drawOffGlass(c, offPic, Math.min(1, offT / OFF_SECONDS));
    return { x: 0, y: 0, w: 0, h: 0 };
  });
  const entity = crt.entity;
  entity.name = 'daniel-line-crt';
  entity.enabled = false;
  app.root.addChild(entity);
  const restPos = new pc.Vec3(REST.x, REST.y, REST.z), restRot = new pc.Quat();
  /** `tl`: seconds since the lines began (the cards' clock) */
  let phase: LinePhase = 'off', t = 0, tl = 0;
  const body = entity.findByName('close-crt-body') as pc.Entity | null;
  /** in place: the glass laid on the room's own, just in front of the desktop's (z 0) and behind the bezel's face */
  const IN_PLACE_Z = 0.006;
  /** the reveal in steps (the glass is redrawn a few times per card, never per frame) */
  const STEPS = 4;
  const show = (n: number, kk: number): void => {
    const q = Math.min(1, Math.ceil(kk * STEPS) / STEPS);
    if (n !== shown || q !== k) { shown = n; k = q; crt.redraw(); }
  };
  const lastAt = (): number => S.cardAt[CARDS - 1] + S.holdLast;
  /** the cards for the lines' clock */
  const cardsAt = (time: number): void => {
    let n = 0;
    for (let i = 0; i < CARDS; i++) if (time >= S.cardAt[i]) n = i + 1;
    const kk = n ? Math.min(1, (time - S.cardAt[n - 1]) / Math.max(0.01, S.reveal)) : 1;
    show(n, kk);
  };
  return {
    entity,
    get phase() { return phase; },
    get done() { return phase === 'rest'; },
    get shown() { return shown; },
    get drawn() { return k >= 1; },
    begin(inPlace = false) {
      if (body) body.enabled = !inPlace;
      tl = 0;
      offT = null; offStep = -1; offPic = null; crt.setLight(1);   // S453
      // ⚑ S446 — on the desk where it stood in 1997, in every look: the visitor's view comes to it (app.ts), it never comes to them
      entity.setPosition(restPos.x, restPos.y, restPos.z + (inPlace ? IN_PLACE_Z : 0)); entity.setRotation(restRot);
      entity.enabled = true;
      show(0, 1);
      phase = 'dark'; t = 0;
    },
    tick(dt) {
      if (phase === 'off' || phase === 'rest') return;
      t += dt;
      if (phase === 'dark') {
        if (t >= PACE.arriveSeconds) { phase = 'held'; t = 0; tl = 0; }
        return;
      }
      tl += dt; cardsAt(tl);
      // ⚑ S422 (C-1) — read; it stays where it is
      if (tl >= lastAt()) { phase = 'rest'; t = 0; }
    },
    hide() { entity.enabled = false; phase = 'off'; offT = null; offStep = -1; offPic = null; show(0, 1); crt.setLight(1); if (body) body.enabled = true; },
    off() {
      if (!entity.enabled || offT !== null) return;
      // ⚑ S453 — the glass as it is now, folded away by `drawOffGlass` (cards already dark: nothing to fold, it is simply dark)
      if (shown > 0) {
        offPic = document.createElement('canvas'); offPic.width = GW; offPic.height = GH;
        const c = offPic.getContext('2d');
        if (c) drawLineGlass(c, shown, k); else offPic = null;
      }
      shown = 0; k = 1;
      offT = 0; offStep = 0; crt.redraw();
    },
    update(dt) {
      if (offT === null || offT >= OFF_SECONDS || !entity.enabled) return;
      offT = Math.min(OFF_SECONDS, offT + dt);
      const step = Math.min(OFF_STEPS, Math.floor((offT / OFF_SECONDS) * OFF_STEPS));
      if (step !== offStep) { offStep = step; crt.redraw(); }
    },
    light(kk) { crt.setLight(kk); }
  };
}
