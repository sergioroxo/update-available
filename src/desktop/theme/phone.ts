import { largeText } from './fonts';
import { ERA3 } from './era3';
import { PRINT } from './calendar';
/**
 * ⚑ THE PHONE'S OWN LOOK — and it is deliberately NOT GracePlatform's.
 *
 * Sérgio, 2026-08-24, on the first build of Era 3's phone: *"on the phone it
 * reads very much Linux and not iOS or Android… I told you not to use the same
 * style of the Grace platform and I was ignored again."* He is right twice
 * over, and the second time is the one that matters: **this is a different
 * device made by a different company, and it should not look like her
 * employer's software.** The whole point of the phone is that it is the part of
 * her life the shift does not own.
 *
 * ⚑ THE THREE THINGS THAT MADE IT READ AS A TERMINAL, in order of damage:
 *
 *  1. **`chrome.ts`'s `setFont` is hardcoded to `monospace`** — every surface in
 *     the piece is one terminal face. A chat app in a fixed-pitch font reads as
 *     a console log, not as a phone. `phoneFont` here uses a system sans stack;
 *     no font is fetched, so the no-network invariant is untouched.
 *  2. **The dark GracePlatform-adjacent palette.** A 2016 phone messaging app is
 *     LIGHT — near-white ground, grey bubbles, one saturated accent — and that
 *     contrast against the era's Aero blue is the point.
 *  3. **Rows and panels instead of a phone's actual furniture:** a status bar
 *     with a battery, an app bar with a back chevron, a home screen of ICONS on
 *     a wallpaper, bubbles with tails, and a modal sheet that comes up from the
 *     bottom edge.
 *
 * ⚑ WHY NEW COLOURS ARE ALLOWED HERE. CLAUDE.md's palette law is "import era
 * palettes from `src/desktop/theme/` — never invent colors", and the ratchet
 * counts literals OUTSIDE this directory. A second device by a second maker
 * legitimately needs a second palette; what the law forbids is a module picking
 * colours for itself, and that is exactly what this file prevents.
 *
 * ⚑ NO REAL PRODUCT IS DEPICTED. This is the shared visual grammar every phone
 * of the period used — status bar, app bar, bubbles, icon grid — and none of
 * the marks, glyphs or wordmarks of any real one.
 */

export const PHONE = {
  /** grouped-table ground, the colour a settings screen sits on */
  bg: '#f2f2f7',
  surface: '#ffffff',
  bar: '#f8f8fa',
  hairline: '#d6d6db',
  ink: '#16161a',
  dim: '#8c8c94',
  faint: '#b8b8c0',
  /** the one saturated accent a phone of this period spends everywhere */
  tint: '#0b7be8',
  /** ⚑ S460 (job 44 B2, Android 2016) — the status bar over an app: the app bar's own colour a step darker (Material's
   *  "primary dark"), with the bar's white icons on it */
  tintDark: '#0a5fb6',
  tintInk: '#ffffff',
  /** the app bar's 2016 elevation: a soft line under it instead of a hairline */
  barShadow: '#9fb6cf',
  /** ⚑ S461 (job 44 B; the 2016 group chat's grammar) — the pale pill a chat's date and its "added" lines sit in */
  chip: '#dce6f0',
  bubbleIn: '#e7e7ec',
  bubbleOut: '#0b7be8',
  badge: '#e0362c',
  good: '#2fa84a',
  /** the home screen's wallpaper, warm rather than corporate */
  wallTop: '#3c4a63',
  wallMid: '#5b6b86',
  wallBot: '#8a94a8',
  /** app tile grounds — no real product's colours, just four distinct plates */
  tileGroup: '#2fa84a',
  tileMail: '#0b7be8',
  tileGame: '#e8a33d',
  tileLive: '#c4485f',
  sheetGrip: '#c8c8d0'
} as const;

/**
 * ⚑ A PROPORTIONAL SANS, and it is the single biggest fix in this file.
 * `-apple-system` resolves to the platform UI face on Apple hardware and falls
 * through to Helvetica/Arial/`sans-serif` elsewhere; **nothing is downloaded**,
 * so the no-runtime-network invariant is untouched. `weight` 600 is the only
 * bold used — a phone UI has two weights, not five.
 */
// ⚑ S362 / H40 (his headset, 10 Nov: the phone's text is "out of focus… very hard to read; the monitor is much better") — every size on
//   the phone's screens was raised about 2 px (messages 11 → 13, labels 8–9 → 10, bars 10 → 11) with the line steps and bubble heights
//   to match, and the Handset Window now draws the phone at 2× (graceQueueLite `drawMirror`). Larger type first; no quad/compositor work.
// ⚑ S374 / J18-B1 — iOS "Larger Text" in a headset: nothing on the phone under 10 px (shown ×1.07 in the Handset Window,
//   that is 10.7 px of 2016's desk: 0.88° from the seat). The browser keeps its sizes (fonts.ts `largeText`).
export const PHONE_LARGE_MIN = 10;
// ⚑ S460 (UiB job 44 Part B2; his 28 Nov: "Visually it can be Android yes, but they borrow a lot of similarities") — ONE
//   SYSTEM: the phone is Android 7 (2016) to look at, so its face is ANDROID'S OWN, Roboto (vendored, public/assets/fonts/,
//   SIL OFL 1.1). The stack above was `-apple-system`: San Francisco on a Mac, the Quest's own sans in a headset, so the phone
//   changed face with the device it was seen on. Material 2016's two weights: Regular for reading, MEDIUM for titles, names
//   and buttons (RESEARCH_MOODBOARDS_2016_2026 E3-13, Material Typography 2016). `600` here has always meant "the title
//   weight", so it is drawn as Medium (500). Sizes are unchanged (S362 raised them for the headset; the floor stays).
export function phoneFont(
  ctx: CanvasRenderingContext2D, size = 12, weight: 400 | 600 = 400
): void {
  const s = largeText() ? Math.max(size, PHONE_LARGE_MIN) : size;
  ctx.font = `${weight === 600 ? 500 : 400} ${s}px Roboto, "Helvetica Neue", Arial, sans-serif`;
  ctx.textBaseline = 'top';
}

/** ⚑ S460 — a label the SYSTEM cuts, as a 2016 launcher did ("FloppySh…"), never one shortened by hand */
export function fitLabel(ctx: CanvasRenderingContext2D, label: string, maxW: number): string {
  if (ctx.measureText(label).width <= maxW) return label;
  let t = label;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t.replace(/\s+$/, '') + '…';
}

/** word-wrap against the CURRENT font — `chrome.ts`'s wrapText assumes nothing
 *  about the face, but it is imported alongside monospace everywhere else, so
 *  this exists to keep a phone module from reaching into the desktop's theme. */
export function phoneWrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const out: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (ctx.measureText(next).width > maxW && cur) { out.push(cur); cur = w; }
    else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}

/** a filled rounded rectangle. `r` is clamped so a short bubble cannot curl
 *  into a lozenge, which is what a naive radius does at 20 px tall. */
export function roundRect(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string
): void {
  const rr = Math.max(0, Math.min(r, Math.floor(Math.min(w, h) / 2)));
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
  ctx.fill();
}

/** ⚑ the top strip every phone of the period had. ⚑ S460 (job 44 B2) — ANDROID 7's (2016): the time at the RIGHT, the
 *  wi-fi fan, the signal's wedge and an upright battery beside it; over an app the bar is the app bar's colour a step
 *  darker (`tintDark`), over the wallpaper (the lock screen, the home screen) it is clear and its icons white. It was iOS's
 *  (the time on the left, rising bars, a sideways battery). Same height, so nothing under it moves. */
export function statusBar(ctx: CanvasRenderingContext2D, W: number, time: string, onWall = false): number {
  const h = 18;
  if (!onWall) { ctx.fillStyle = PHONE.tintDark; ctx.fillRect(0, 0, W, h); }
  const ink = PHONE.tintInk;
  phoneFont(ctx, 11, 600);
  ctx.fillStyle = ink;
  const tw = ctx.measureText(time).width;
  const tx = Math.round(W - 7 - tw);
  ctx.fillText(time, tx, 4);
  // the battery, upright: a nub on top, the body, most of it full
  const bx = tx - 9;
  ctx.fillStyle = ink;
  ctx.fillRect(bx + 2, 4, 3, 1);
  ctx.fillRect(bx, 5, 7, 10);
  ctx.fillStyle = onWall ? PHONE.wallTop : PHONE.tintDark;
  ctx.fillRect(bx + 1, 6, 5, 3);
  // the signal: a filled wedge rising to the right
  const sx = bx - 14;
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.moveTo(sx, 15); ctx.lineTo(sx + 10, 15); ctx.lineTo(sx + 10, 5); ctx.closePath(); ctx.fill();
  // the wi-fi: a quarter fan, point down
  const wx = sx - 8, wy = 15;
  ctx.beginPath(); ctx.moveTo(wx, wy); ctx.arc(wx, wy, 10, -Math.PI * 0.75, -Math.PI * 0.25); ctx.closePath(); ctx.fill();
  return h;
}

/** the app bar. ⚑ S460 (job 44 B2) — MATERIAL 2016's: the app's colour, the back arrow (←) at the left, the title LEFT-aligned
 *  in Medium, white, a subtitle under it, and a soft shadow for its elevation (Material spec, Toolbars and Typography, 2016;
 *  RESEARCH_MOODBOARDS_2016_2026 E3-16). It was iOS's (a centred title on a pale bar, a blue chevron). Same heights (30, or
 *  40 with a subtitle) and the back press is where it was (`pushBack`: the bar's left 44 px). Returns the y the content may
 *  start at. */
export function appBar(
  ctx: CanvasRenderingContext2D, W: number, y: number, title: string, sub = ''
): number {
  const h = sub ? 40 : 30;
  ctx.fillStyle = PHONE.tint;
  ctx.fillRect(0, y, W, h);
  ctx.fillStyle = PHONE.barShadow;
  ctx.fillRect(0, y + h, W, 1);
  // the back arrow, drawn rather than typed so it is never a font's idea of one
  const ay = y + Math.round(h / 2);
  ctx.strokeStyle = PHONE.tintInk;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(19, ay); ctx.lineTo(8, ay);
  ctx.moveTo(13, ay - 5); ctx.lineTo(8, ay); ctx.lineTo(13, ay + 5);
  ctx.stroke();
  phoneFont(ctx, 14, 600);
  ctx.fillStyle = PHONE.tintInk;
  ctx.fillText(fitLabel(ctx, title, W - 40), 30, y + (sub ? 6 : 9));
  if (sub) {
    phoneFont(ctx, 11);
    ctx.save(); ctx.globalAlpha = 0.8;
    ctx.fillText(fitLabel(ctx, sub, W - 40), 30, y + 24);
    ctx.restore();
  }
  return y + h;
}

/** ⚑ S460 (job 44 B2) — THE HEAD OF AN ANDROID 7 NOTIFICATION (2016): a small disc in the app's colour, then the app's
 *  name and the time, small and grey, on one line above the sender (Android 7.0 Nougat's notifications; RESEARCH_MOODBOARDS
 *  E3-13). The lock screen's cards and the heads-up banner wear it. */
export function notificationHead(
  ctx: CanvasRenderingContext2D, x: number, y: number, app: string, time: string, plate: string = PHONE.tint
): void {
  ctx.fillStyle = plate;
  ctx.beginPath(); ctx.arc(x + 4, y + 5, 4, 0, Math.PI * 2); ctx.fill();
  phoneFont(ctx, 10);
  ctx.fillStyle = PHONE.dim;
  ctx.fillText(time ? `${app} · ${time}` : app, x + 12, y);
}

/** a message bubble with a tail. `side` decides which edge the tail hangs off.
 *  ⚑ Era 3 draws every bubble on the LEFT and that is the observation, not an
 *  oversight — see phoneE3's note on the empty right-hand side. */
export function bubble(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, side: 'in' | 'out', tail: 'bottom' | 'top' | 'none' = 'bottom'
): void {
  const fill = side === 'in' ? PHONE.bubbleIn : PHONE.bubbleOut;
  roundRect(ctx, x, y, w, h, 9, fill);
  if (tail === 'none') return;
  ctx.fillStyle = fill;
  ctx.beginPath();
  if (tail === 'top') {
    // ⚑ S461 (job 44 B; research E3-16) — the 2016 group chat's tail: on the FIRST bubble of a sender's run only, at its top
    //   corner, the bubbles under it in the same run tailless
    if (side === 'in') { ctx.moveTo(x + 8, y); ctx.lineTo(x - 5, y); ctx.lineTo(x + 2, y + 8); ctx.lineTo(x + 8, y + 8); }
    else { ctx.moveTo(x + w - 8, y); ctx.lineTo(x + w + 5, y); ctx.lineTo(x + w - 2, y + 8); ctx.lineTo(x + w - 8, y + 8); }
  } else if (side === 'in') {
    ctx.moveTo(x + 2, y + h - 10);
    ctx.lineTo(x - 4, y + h);
    ctx.lineTo(x + 10, y + h);
  } else {
    ctx.moveTo(x + w - 2, y + h - 10);
    ctx.lineTo(x + w + 4, y + h);
    ctx.lineTo(x + w - 10, y + h);
  }
  ctx.closePath();
  ctx.fill();
}

/** ⚑ S461 — a person's name in a group chat wears their own colour (the 2016 group chat's grammar), the avatar's plate a step
 *  darker so it reads on the grey bubble; the same hash as `avatar`, so a person keeps one colour everywhere */
export function personInk(name: string): string {
  const inks = ['#1f7a37', '#0a5fb6', '#a3641a', '#a3344d'];
  let n = 0;
  for (let i = 0; i < name.length; i++) n = (n + name.charCodeAt(i)) % 997;
  return inks[n % inks.length];
}

/** a round avatar with an initial in it — one of four plates, picked from the
 *  name so a person keeps the same colour everywhere. */
export function avatar(
  ctx: CanvasRenderingContext2D, x: number, y: number, s: number, name: string
): void {
  const plates = [PHONE.tileGroup, PHONE.tileMail, PHONE.tileGame, PHONE.tileLive];
  let n = 0;
  for (let i = 0; i < name.length; i++) n = (n + name.charCodeAt(i)) % 997;
  ctx.fillStyle = plates[n % plates.length];
  ctx.beginPath();
  ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
  ctx.fill();
  phoneFont(ctx, Math.round(s * 0.46), 600);
  ctx.fillStyle = PHONE.tintInk;
  const ch = (name.trim()[0] ?? '?').toUpperCase();
  const cw = ctx.measureText(ch).width;
  ctx.fillText(ch, x + (s - cw) / 2, y + s * 0.26);
}

/** a home-screen app tile: a rounded plate, a simple drawn glyph, a label
 *  under it, and a count badge when there is something waiting. */
export function appTile(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, s: number, plate: string, glyph: 'chat' | 'mail' | 'game' | 'live',
  label: string, badge = '', labelW = s + 12
): void {
  // ⚑ S460 (job 44 B2) — Android 2016's launcher drew its apps as ROUND icons; the rounded square is iOS's
  roundRect(ctx, x, y, s, s, Math.round(s / 2), plate);
  ctx.fillStyle = PHONE.tintInk;
  if (glyph === 'chat') {
    roundRect(ctx, x + 8, y + 10, s - 16, s - 22, 4, PHONE.tintInk);
    ctx.fillStyle = PHONE.tintInk;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + s - 12); ctx.lineTo(x + 14, y + s - 5); ctx.lineTo(x + 22, y + s - 12);
    ctx.closePath(); ctx.fill();
  } else if (glyph === 'mail') {
    // an envelope: a plate with its fold drawn across it
    roundRect(ctx, x + 7, y + 12, s - 14, s - 24, 3, PHONE.tintInk);
    ctx.strokeStyle = plate; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 13); ctx.lineTo(x + s / 2, y + s / 2 + 2); ctx.lineTo(x + s - 8, y + 13);
    ctx.stroke();
  } else if (glyph === 'game') {
    roundRect(ctx, x + 7, y + 14, s - 14, s - 26, 5, PHONE.tintInk);
    ctx.fillStyle = plate;
    ctx.fillRect(x + 12, y + s / 2 - 1, 8, 2);
    ctx.fillRect(x + 15, y + s / 2 - 4, 2, 8);
    ctx.beginPath(); ctx.arc(x + s - 15, y + s / 2, 2.5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = PHONE.tintInk;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 12); ctx.lineTo(x + s - 11, y + s / 2); ctx.lineTo(x + 12, y + s - 12);
    ctx.closePath(); ctx.fill();
  }
  phoneFont(ctx, 9);   // S460: the launcher's one label size, the furniture's too (the headset's floor lifts both to 10)
  ctx.fillStyle = PHONE.tintInk;
  const shown = fitLabel(ctx, label, labelW);   // S460: the system cuts a long name
  const lw = ctx.measureText(shown).width;
  ctx.fillText(shown, x + (s - lw) / 2, y + s + 3);
  if (badge) {
    phoneFont(ctx, 10, 600);
    const bw = Math.max(14, ctx.measureText(badge).width + 8);
    roundRect(ctx, x + s - bw + 6, y - 5, bw, 14, 7, PHONE.badge);
    ctx.fillStyle = PHONE.tintInk;
    ctx.fillText(badge, x + s - bw + 6 + (bw - ctx.measureText(badge).width) / 2, y - 2);
  }
}

/** ⚑ THE FURNITURE ICONS — a camera, a clock, a calendar, settings, and the
 *  rest of what is on anybody's phone. Sérgio, on the first home screen: *"it
 *  looks more like a phone for seniors"* — and he was right, because four huge
 *  tiles in a 2×2 is a launcher for somebody who has been given a phone, not a
 *  phone somebody LIVES on. These are set dressing at the density a real home
 *  screen has, and they carry no verb: a phone is mostly things you are not
 *  opening right now, and that is what makes the four that matter legible.
 *  ⚑ Deliberately generic shapes — no real product's icon is reproduced. */
export type Furniture =
  | 'camera' | 'clock' | 'calendar' | 'settings'
  | 'photos' | 'weather' | 'notes' | 'files'
  | 'phone' | 'browser' | 'music' | 'maps';

export function furnitureTile(
  ctx: CanvasRenderingContext2D, x: number, y: number, s: number, kind: Furniture, label = '', labelW = s + 12
): void {
  const plate: Record<Furniture, string> = {
    camera: '#59606e', clock: '#22252c', calendar: '#e8e8ee', settings: '#7b8290',
    photos: '#f0c04a', weather: '#3aa7e0', notes: '#f2e089', files: '#5aa9d6',
    phone: '#2fa84a', browser: '#4f8ede', music: '#e3574f', maps: '#57b07a'
  };
  const ink: Record<Furniture, string> = {
    camera: PHONE.surface, clock: PHONE.surface, calendar: '#e0362c', settings: PHONE.surface,
    photos: PHONE.surface, weather: PHONE.surface, notes: '#6b6540', files: PHONE.surface,
    phone: PHONE.surface, browser: PHONE.surface, music: PHONE.surface, maps: PHONE.surface
  };
  roundRect(ctx, x, y, s, s, Math.round(s / 2), plate[kind]);   // S460: round, as Android 2016's launcher drew them
  const c = s / 2; const k = ink[kind];
  ctx.fillStyle = k; ctx.strokeStyle = k; ctx.lineWidth = 1.5;
  switch (kind) {
    case 'camera':
      roundRect(ctx, x + 5, y + 8, s - 10, s - 15, 3, k);
      ctx.fillStyle = plate[kind];
      ctx.beginPath(); ctx.arc(x + c, y + c + 1, s * 0.16, 0, Math.PI * 2); ctx.fill();
      break;
    case 'clock':
      ctx.beginPath(); ctx.arc(x + c, y + c, s * 0.34, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + c, y + c); ctx.lineTo(x + c, y + c - s * 0.22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + c, y + c); ctx.lineTo(x + c + s * 0.16, y + c); ctx.stroke();
      break;
    case 'calendar':
      ctx.fillRect(x + 5, y + 6, s - 10, 5);
      ctx.fillStyle = '#5a5a62';
      for (let r = 0; r < 2; r++) for (let cN = 0; cN < 3; cN++) {
        ctx.fillRect(x + 7 + cN * 6, y + 15 + r * 6, 4, 4);
      }
      break;
    case 'settings':
      ctx.beginPath(); ctx.arc(x + c, y + c, s * 0.26, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillRect(Math.round(x + c + Math.cos(a) * s * 0.34) - 1,
          Math.round(y + c + Math.sin(a) * s * 0.34) - 1, 3, 3);
      }
      break;
    case 'photos':
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(x + c + Math.cos(a) * s * 0.16, y + c + Math.sin(a) * s * 0.16, s * 0.13, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'weather':
      ctx.beginPath(); ctx.arc(x + c + 5, y + c - 4, s * 0.15, 0, Math.PI * 2); ctx.fill();
      roundRect(ctx, x + 6, y + c, s - 14, s * 0.3, 4, k);
      break;
    case 'notes':
      ctx.fillRect(x + 6, y + 7, s - 12, s - 14);
      ctx.fillStyle = k === PHONE.surface ? '#9a9a9a' : ink.notes;
      for (let r = 0; r < 3; r++) ctx.fillRect(x + 9, y + 12 + r * 5, s - 18, 1);
      break;
    case 'files':
      ctx.fillRect(x + 6, y + 11, s - 12, s - 18);
      ctx.fillRect(x + 6, y + 8, Math.round(s * 0.4), 4);
      break;
    case 'phone':
      ctx.save();
      ctx.translate(x + c, y + c); ctx.rotate(-0.5);
      roundRect(ctx, -3, -9, 6, 18, 3, k);
      ctx.restore();
      break;
    case 'browser':
      ctx.beginPath(); ctx.arc(x + c, y + c, s * 0.32, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x + c, y + c, s * 0.14, s * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + c - s * 0.32, y + c); ctx.lineTo(x + c + s * 0.32, y + c); ctx.stroke();
      break;
    case 'music':
      ctx.fillRect(x + c + 2, y + 8, 2, 12);
      ctx.beginPath(); ctx.arc(x + c, y + 20, 3.5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'maps':
      ctx.beginPath();
      ctx.moveTo(x + 6, y + s - 7); ctx.lineTo(x + c, y + 7); ctx.lineTo(x + s - 6, y + s - 7);
      ctx.closePath(); ctx.fill();
      break;
  }
  if (label) {
    phoneFont(ctx, 9);
    ctx.fillStyle = PHONE.surface;
    const shown = fitLabel(ctx, label, labelW);   // S460: the system cuts a long name
    const lw = ctx.measureText(shown).width;
    ctx.fillText(shown, x + (s - lw) / 2, y + s + 3);
  }
}

/** ⚑ the DOCK: the strip a phone keeps pinned across every page. Another thing
 *  that reads as "phone" before a single label is read. */
export function dock(ctx: CanvasRenderingContext2D, W: number, H: number): number {
  const h = 46; const y = H - h;
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = PHONE.surface;
  ctx.fillRect(0, y, W, h);
  ctx.restore();
  return y;
}

/** the page indicator — two dots, one lit. A phone has more than one screen. */
export function pageDots(ctx: CanvasRenderingContext2D, W: number, y: number, n: number, active: number): void {
  const gap = 8;
  const startX = Math.round((W - (n * 4 + (n - 1) * (gap - 4))) / 2);
  for (let i = 0; i < n; i++) {
    ctx.save();
    ctx.globalAlpha = i === active ? 0.95 : 0.4;
    ctx.fillStyle = PHONE.surface;
    ctx.beginPath(); ctx.arc(startX + i * gap, y, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

/** the at-a-glance card every 2016 home screen had at the top */
export function dateWidget(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number, weekday: string, date: string, note: string
): number {
  // ⚑ S485 (UiB job 44 Part F item 4) — where the card is too narrow for the date and its note side by side (Bea's story ring
  //   stands beside it now), the note goes under the date and the card is taller. Returns the card's height.
  phoneFont(ctx, 19, 600);
  const dw = ctx.measureText(date).width;
  phoneFont(ctx, 10);
  const nw = ctx.measureText(note).width;
  const stacked = 10 + dw + 12 + nw + 10 > w;
  const h = stacked ? 52 : 46;
  ctx.save();
  ctx.globalAlpha = 0.9;
  roundRect(ctx, x, y, w, h, 6, PHONE.surface);
  ctx.restore();
  phoneFont(ctx, 10, 600);
  ctx.fillStyle = PHONE.dim;
  ctx.fillText(weekday.toUpperCase(), x + 10, y + 7);
  phoneFont(ctx, 19, 600);
  ctx.fillStyle = PHONE.ink;
  ctx.fillText(date, x + 10, y + 17);
  phoneFont(ctx, 10);
  ctx.fillStyle = PHONE.dim;
  if (stacked) ctx.fillText(note, x + 10, y + 37);
  else ctx.fillText(note, x + w - 10 - nw, y + 30);
  return h;
}

/**
 * ⚑ S376 (UiB job 19 Part B, VISUAL_REVIEW_2026-11-12 #8) — HER WALLPAPER IS A PHOTOGRAPH SHE TOOK. It was three
 * slate bands and white rings at 10 % (a radar, a placeholder), on the surface met all evening in 2016: the Handset
 * Window's lock screen and home screen. Nothing on the phone was hers. Now it is a photograph: the harbour wall at
 * dusk, the sea, the last light low on the right and its road on the water, two masts out in the bay, a bollard and a
 * lamp on the wall — nobody in it (no likeness; the piece draws no faces). A place, the kind the system's "places to
 * avoid" list flags, kept quietly on her lock screen. Felt side: no satire, no mechanics, no mark.
 * Drawn soft, because this is the 2016 phone, a smooth mipmapped display (R4-37): gradients between palette stops,
 * as FloppySheep's sky already is. Colours from PHONE, ERA3 and PRINT. The lock screen's own dim keeps the clock and
 * the home screen's white labels readable. ⚑ TASTE (his eye, T71): the subject (harbour, two mugs on a sill, the
 * Wick's window) — the harbour is the default.
 */
export function wallpaper(ctx: CanvasRenderingContext2D, W: number, H: number): void {
  const hz = Math.round(H * 0.6);                    // the horizon
  const sunX = Math.round(W * 0.7);
  ctx.save();
  // the sky at dusk: the evening's slate, lightening to the last light at the sea
  const sky = ctx.createLinearGradient(0, 0, 0, hz);
  sky.addColorStop(0, PHONE.wallTop);
  sky.addColorStop(0.5, PHONE.wallMid);
  sky.addColorStop(0.86, PHONE.wallBot);
  sky.addColorStop(1, PRINT.retreatRose);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz);
  // the sun, gone behind the cloud bank: only its glow, low on the right
  const glow = ctx.createRadialGradient(sunX, hz, 2, sunX, hz, W * 0.55);
  glow.addColorStop(0, PRINT.rallyGlow);
  glow.addColorStop(0.35, PRINT.rallyDawn);
  glow.addColorStop(1, PRINT.rallyDawn + '00');
  ctx.globalAlpha = 0.55; ctx.fillStyle = glow; ctx.fillRect(0, 0, W, hz); ctx.globalAlpha = 1;
  // the cloud bank across it, in long soft strokes
  ctx.fillStyle = PHONE.wallMid;
  for (const [y, x0, x1, h, a] of [[0.47, 0.18, 1.1, 0.014, 0.4], [0.478, 0.4, 0.9, 0.006, 0.3], [0.505, -0.1, 0.62, 0.01, 0.38],
    [0.535, 0.36, 1.1, 0.007, 0.32], [0.56, 0.0, 0.48, 0.005, 0.28], [0.565, 0.55, 0.8, 0.004, 0.22]]) {
    ctx.globalAlpha = a;
    roundRect(ctx, W * x0, H * y, W * (x1 - x0), Math.max(2, H * h), Math.max(1, H * h / 2), PHONE.wallMid);
  }
  ctx.globalAlpha = 1;
  // the sea: darkening toward her
  const sea = ctx.createLinearGradient(0, hz, 0, H);
  sea.addColorStop(0, ERA3.deskLow);
  sea.addColorStop(0.35, ERA3.deskMid);
  sea.addColorStop(1, ERA3.deskTop);
  ctx.fillStyle = sea; ctx.fillRect(0, hz, W, H - hz);
  ctx.fillStyle = PRINT.retreatRose; ctx.globalAlpha = 0.6; ctx.fillRect(0, hz, W, 1); ctx.globalAlpha = 1;
  // the sun's road on the water, broken into strokes, widening toward the wall
  for (let i = 0; i < 14; i++) {
    const y = hz + 3 + i * (H * 0.018) + i * i * 0.18;
    if (y > H * 0.86) break;
    const w = W * (0.05 + i * 0.022) * (i % 2 ? 0.7 : 1);
    ctx.globalAlpha = Math.max(0.12, 0.8 - i * 0.05);
    ctx.fillStyle = i < 4 ? PRINT.rallyGlow : PRINT.tourSpot;
    ctx.fillRect(Math.round(sunX - w / 2 + ((i * 7) % 5) - 2), Math.round(y), Math.round(w), Math.max(1, Math.round(H * 0.004)));
  }
  // small waves, the light catching them
  ctx.fillStyle = PHONE.wallBot;
  for (let i = 0; i < 12; i++) {
    const y = hz + 8 + ((i * 37) % Math.round(H * 0.2));
    const x = (i * 53) % Math.round(W * 0.6);
    ctx.globalAlpha = 0.35; ctx.fillRect(x, y, Math.round(W * (0.06 + (i % 3) * 0.03)), 1);
  }
  ctx.globalAlpha = 1;
  // two boats out in the bay, their masts against the last light
  ctx.fillStyle = ERA3.ink;
  for (const [bx, mh] of [[0.22, 0.17], [0.34, 0.13]]) {
    const x = Math.round(W * bx), hb = Math.max(3, Math.round(H * 0.012));
    ctx.beginPath();
    ctx.moveTo(x - W * 0.07, hz + 1); ctx.lineTo(x + W * 0.06, hz + 1); ctx.lineTo(x + W * 0.04, hz + 1 + hb); ctx.lineTo(x - W * 0.05, hz + 1 + hb);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 1, Math.round(hz - H * mh), Math.max(1, Math.round(W * 0.008)), Math.round(H * mh) + 2);
    ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.moveTo(x, hz - H * mh); ctx.lineTo(x + W * 0.05, hz - 1); ctx.lineTo(x - W * 0.06, hz - 1); ctx.closePath();
    ctx.lineWidth = 1; ctx.strokeStyle = ERA3.ink; ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // the harbour wall in front, running away to the right; its coping catching the light
  const w0 = Math.round(H * 0.8), w1 = Math.round(H * 0.86);
  ctx.fillStyle = ERA3.ink;
  ctx.beginPath(); ctx.moveTo(0, w0); ctx.lineTo(W, w1); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ERA3.greyDk; ctx.lineWidth = Math.max(1, H * 0.005);
  ctx.beginPath(); ctx.moveTo(0, w0 + 0.5); ctx.lineTo(W, w1 + 0.5); ctx.stroke();
  ctx.globalAlpha = 0.35; ctx.strokeStyle = ERA3.greyDk; ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {   // the stone courses
    const d = i * H * 0.035;
    ctx.beginPath(); ctx.moveTo(0, w0 + d); ctx.lineTo(W, w1 + d); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // a bollard on the wall, a rope to it
  const bx = Math.round(W * 0.14), by = Math.round(w0 + (w1 - w0) * 0.14);
  ctx.fillStyle = ERA3.ink;
  roundRect(ctx, bx - W * 0.035, by - H * 0.05, W * 0.07, H * 0.055, 2, ERA3.ink);
  roundRect(ctx, bx - W * 0.05, by - H * 0.062, W * 0.1, H * 0.018, 3, ERA3.ink);
  ctx.strokeStyle = ERA3.greyDk; ctx.lineWidth = 1; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.moveTo(bx - W * 0.05, by - H * 0.055); ctx.quadraticCurveTo(bx - W * 0.1, by - H * 0.02, bx - W * 0.16, by); ctx.stroke();
  ctx.globalAlpha = 1;
  // the lamp on the wall, lit
  const lx = Math.round(W * 0.84), ly = Math.round(w0 + (w1 - w0) * 0.84);
  const lampTop = Math.round(ly - H * 0.3);
  const halo = ctx.createRadialGradient(lx, lampTop + 2, 1, lx, lampTop + 2, W * 0.16);
  halo.addColorStop(0, PRINT.rallyGlow); halo.addColorStop(1, PRINT.rallyGlow + '00');
  ctx.globalAlpha = 0.75; ctx.fillStyle = halo; ctx.fillRect(lx - W * 0.2, lampTop - W * 0.2, W * 0.4, W * 0.4); ctx.globalAlpha = 1;
  ctx.fillStyle = ERA3.ink;
  ctx.fillRect(lx - 1, lampTop, Math.max(2, Math.round(W * 0.014)), ly - lampTop);
  ctx.fillRect(lx - Math.round(W * 0.035), lampTop - 2, Math.round(W * 0.075), Math.max(2, Math.round(H * 0.008)));
  ctx.fillStyle = PRINT.tourSpot;
  ctx.fillRect(lx - Math.round(W * 0.018), lampTop + 2, Math.round(W * 0.04), Math.max(2, Math.round(H * 0.01)));
  // the lock screen's own dim, so the clock and the labels read on it
  ctx.globalAlpha = 0.18; ctx.fillStyle = ERA3.ink; ctx.fillRect(0, 0, W, H);
  const top = ctx.createLinearGradient(0, 0, 0, H * 0.4);
  top.addColorStop(0, ERA3.ink); top.addColorStop(1, ERA3.ink + '00');
  ctx.globalAlpha = 0.35; ctx.fillStyle = top; ctx.fillRect(0, 0, W, H * 0.4);
  ctx.restore();
}

/** ⚑ the modal SHEET, up from the bottom edge — the shape a phone of this
 *  period used for anything it wanted you to acknowledge. Returns the y the
 *  sheet's content starts at. */
export function sheet(ctx: CanvasRenderingContext2D, W: number, H: number, h: number): number {
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = PHONE.ink;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  const y = H - h;
  roundRect(ctx, 0, y, W, h + 14, 14, PHONE.surface);
  ctx.fillStyle = PHONE.sheetGrip;
  ctx.fillRect(Math.round(W / 2) - 14, y + 7, 28, 3);
  return y + 18;
}

/** a full-width pill button, the only button shape a sheet ever has */
export function pill(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string
): void {
  roundRect(ctx, x, y, w, h, Math.round(h / 2), PHONE.tint);
  phoneFont(ctx, 12, 600);
  ctx.fillStyle = PHONE.tintInk;
  const lw = ctx.measureText(label).width;
  ctx.fillText(label, x + (w - lw) / 2, y + Math.round((h - 14) / 2));
}
