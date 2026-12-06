/**
 * ⚑ THE FACES, ONE PER ERA (2026-09-13). Sérgio, after the DPR fix: *"we might
 * need to consider fonts from the time and adjust them, so they have more
 * contrast or be more legible. Especially in Era 1 where there's a lot of white
 * backgrounds. If you look into design at that time they had solutions."*
 *
 * They did, and the solution was the same everywhere: a 1997 UI never
 * anti-aliased its text. System faces were BITMAPS — one bit, black on the
 * dialog's grey, every stroke exactly one pixel — which is why a 9 px label
 * on a 640×480 CRT read at arm's length. The piece's `setFont` has drawn every
 * era in the browser's default `monospace` (Courier on most machines: thin,
 * grey when smoothed) since Session 1. This file is where the faces live, and
 * `setFont` (chrome.ts) reads the era's from here so 470 call sites change at
 * once.
 *
 * Two rules, both period ones:
 *   · WEIGHT. Small text is BOLD in Era 1 and 2 — a bitmap face has no thin
 *     strokes, and the bold of a vector monospace is the nearest thing until
 *     the bitmap face itself is vendored (see `VENDORED`).
 *   · STACKS. Each era names its faces in order; a vendored face first (if it
 *     has been loaded), then the platform's closest, then the generic.
 *
 * ⚑ VENDORED FACES land in `public/assets/fonts/` with an @font-face in
 * index.html and a row in assets/LICENSES.md — never fetched at runtime from
 * anywhere else (CLAUDE.md: no runtime network after asset load). Until a face
 * is on disk its name simply does not resolve and the stack falls through.
 */
export type FaceEra = 'e1' | 'e2' | 'e3' | 'e4' | 'close';

/** the vendored family names — present in the stacks now, resolved only once the files are */
export const VENDORED = {
  bitmap: 'Fixedsys Excelsior',   // Era 1/2: the machine's own bitmap face, public domain (shipped S373)
  ui2016: 'Roboto',               // Era 3: the 2016 platform sans (Apache 2.0)
  ui2026: 'Inter',                // Era 4: the 2026 product sans (OFL)
  news2026: 'Newsreader',         // ⚑ S440 — Era 4's news serif (OFL; Production Type), vendored so the Quest stops falling back
  // ⚑ S458 (UiB job 44 Part A item 1) — 1997 and 2003, a face by SURFACE (`withFace` below): free look-alikes only
  ui1997: 'Arimo',                   // 1997's windows: MS Sans Serif's place (OFL; Arial's metrics)
  ui2003: 'DejaVu Sans Condensed',   // 2003's windows: Tahoma's place (Bitstream Vera licence; Verdana's narrow sibling)
  webSerif: 'Tinos',                 // the pages' default face, Times New Roman's place (OFL; Times metrics)
  webSans: 'DejaVu Sans'             // the pages that set Verdana (Bitstream Vera licence)
} as const;

const MONO_HEAVY = `"${VENDORED.bitmap}", "Lucida Console", Menlo, Consolas, "Courier New", monospace`;
const MONO_2016 = `Menlo, Consolas, "DejaVu Sans Mono", "Courier New", monospace`;
const SANS_2016 = `"${VENDORED.ui2016}", -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
const SANS_2026 = `"${VENDORED.ui2026}", -apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;

export interface Face { family: string; /** weight for text at or under `boldBelow` px */ boldBelow: number; /** the weight used under `boldBelow` (default bold) */ weight?: string;
  /** ⚑ S458 — and at or over `boldFrom` px (a page's headings: a browser's default H1–H3 are bold) */ boldFrom?: number }

export const FACES: Record<FaceEra, Face> = {
  e1: { family: MONO_HEAVY, boldBelow: 13 },
  e2: { family: MONO_HEAVY, boldBelow: 13 },
  // ⚑ S327 (his 8 Nov headset session, 2016: "still like the issues with the lettering… now we have different styles of
  //   fonts") — 2016 is ONE family: the platform sans its own pages (the testimony editor, the record, the send page)
  //   already used, so the board, the buttons, the sign-in and the notices stop being monospace beside them. The
  //   smallest sizes take a heavier weight so they hold up at headset distance.
  // ⚑ S462 (UiB job 44 Part B, cause 3 "weights that differ"; Material Typography 2016) — 2016's heavy text is Roboto MEDIUM (500,
  //   vendored S460), Material's weight for labels, titles and buttons; it was Bold (the 700 file), so every small label shouted
  e3: { family: SANS_2016, boldBelow: 10, weight: '500' },
  // ⚑ S321 — 2026 v3's presentation rules (DESIGN_2026_V3_PRESSURE §"Presentation rules" 5): "a bolder face. Replace
  //   the thin monospace with the era's bolder UI face. Monospace only for system lines" (`monoFor` below).
  e4: { family: SANS_2026, boldBelow: 99, weight: '600' },
  close: { family: MONO_HEAVY, boldBelow: 13 }
};

/**
 * ⚑ S458 (UiB job 44 Part A item 1; RESEARCH_MOODBOARDS_1997_2003 §1.1; his "sure", 28 Nov) — 1997 AND 2003: A FACE BY
 * SURFACE, NOT BY ERA. One monospace bitmap face drew every 1997 and 2003 surface, and that is period-true in only a few
 * places: Notepad and mIRC (Fixedsys was their default), the boot text, the printouts, a plain-text FAQ. Everywhere else
 * it read as costume. So in e1 and e2 the face follows the SURFACE being drawn:
 *   · `ui` (the desktop's default): the OS's face in windows, dialogs, menus, the taskbar — MS Sans Serif in 1997, Tahoma in 2003,
 *     regular weight, bold only where the period was (title bars, a default button: `setFont(…, 'bold')`);
 *   · `serif` / `sans`: a web page's body — Times (the browser's default) or the Verdana its author set; a page's
 *     headings bold, as a browser's default sheet drew them;
 *   · `mono`: Fixedsys, kept for Notepad, the IRC channel, the boot text, the printed letter and form, the FAQ.
 * A drawing names its surface with `withFace`; nothing else changes (sizes, the headset's floors, every other era).
 * The faces are free look-alikes, vendored (assets/LICENSES.md): Microsoft's own faces may not be repackaged.
 */
export type FaceSurface = 'ui' | 'mono' | 'serif' | 'sans';
const UI_1997 = `"${VENDORED.ui1997}", Arial, Helvetica, sans-serif`;
const UI_2003 = `"${VENDORED.ui2003}", Tahoma, Verdana, sans-serif`;
const WEB_SERIF = `"${VENDORED.webSerif}", "Times New Roman", Times, serif`;
const WEB_SANS = `"${VENDORED.webSans}", Verdana, Geneva, sans-serif`;
const PERIOD: Record<Exclude<FaceSurface, 'mono'>, { e1: Face; e2: Face }> = {
  ui: { e1: { family: UI_1997, boldBelow: 0 }, e2: { family: UI_2003, boldBelow: 0 } },
  serif: { e1: { family: WEB_SERIF, boldBelow: 0, boldFrom: 14 }, e2: { family: WEB_SERIF, boldBelow: 0, boldFrom: 14 } },
  sans: { e1: { family: WEB_SANS, boldBelow: 0, boldFrom: 14 }, e2: { family: WEB_SANS, boldBelow: 0, boldFrom: 14 } }
};
/** `mono` outside the desktop's canvas (the Lexicon, the TVs, the record, the Close keep the face they had); the desktop's
 *  own draw (os.ts) sets `ui`, and its pages and its Notepad name theirs */
let surface: FaceSurface = 'mono';
/** draw with `s` as the surface's face (1997 and 2003 only; every other era keeps its one face) */
export function withFace<T>(s: FaceSurface, draw: () => T): T {
  const was = surface; surface = s;
  try { return draw(); } finally { surface = was; }
}
export function faceSurface(): FaceSurface { return surface; }
/** set the surface and get the one it replaces (for a drawing that sets its era the same way: dossier.ts, the Close) */
export function swapFace(s: FaceSurface): FaceSurface { const was = surface; surface = s; return was; }
/** the face a size is drawn in: in 1997 and 2003, the surface's */
function faceOf(era: FaceEra): Face {
  if ((era === 'e1' || era === 'e2') && surface !== 'mono') return PERIOD[surface][era];
  return FACES[era];
}

/** ⚑ S373 — THE FIRST PAINT WAITS FOR THE FACES. A canvas draws once and keeps its pixels: text drawn before a face has
 *  loaded is drawn in the fallback and stays that way until something repaints it. So nothing draws until every weight the
 *  stacks use has loaded from `public/assets/fonts/` (an asset load like the models; no remote fetch). A face that cannot
 *  load must not hold the piece shut, so the wait gives up after `timeoutMs` and the fallback stack takes over. */
export function fontsReady(timeoutMs = 6000): Promise<void> {
  const fonts = (typeof document !== 'undefined' ? document.fonts : undefined);
  if (!fonts?.load) return Promise.resolve();
  const sample = 'AaBbQq 0123 — …';
  const wants = [`16px "${VENDORED.bitmap}"`, `bold 12px "${VENDORED.bitmap}"`,
    `400 12px "${VENDORED.ui2016}"`, `500 12px "${VENDORED.ui2016}"`, `700 12px "${VENDORED.ui2016}"`,   // S460: the phone's Medium
    `400 12px "${VENDORED.ui2026}"`, `600 12px "${VENDORED.ui2026}"`,
    `400 12px "${VENDORED.news2026}"`, `700 12px "${VENDORED.news2026}"`,
    // S458 — 1997 and 2003's faces by surface
    `400 12px "${VENDORED.ui1997}"`, `700 12px "${VENDORED.ui1997}"`, `400 12px "${VENDORED.ui2003}"`, `700 12px "${VENDORED.ui2003}"`,
    `400 12px "${VENDORED.webSerif}"`, `700 12px "${VENDORED.webSerif}"`, `italic 400 12px "${VENDORED.webSerif}"`,
    `400 12px "${VENDORED.webSans}"`, `700 12px "${VENDORED.webSans}"`];
  const loads = Promise.all(wants.map((w) => fonts.load(w, sample).catch(() => []))).then(() => fonts.ready).then(() => undefined);
  return Promise.race([loads, new Promise<void>((r) => setTimeout(r, timeoutMs))]);
}

/** the era whose face `setFont` uses; `os.setDesktopEra` sets it, the Close sets `close` */
let current: FaceEra = 'e1';
export function setFaceEra(era: FaceEra): void { current = era; }
export function faceEra(): FaceEra { return current; }

/**
 * ⚑ S374 / J18-B1 — LARGE TEXT, IN THE HEADSET ONLY (UIB_JOB_18 Part B; IDEAS_XR_TEXT_2026-11-12 ★1). Read from the
 * headset seat, the monitors' smallest lines were 0.65–0.72° against a reading floor of 0.8° (tools/text-angle.mjs), and
 * the browser look-modes read them fine. So in a headset each era turns on ITS OWN large-text setting, the way a reader
 * of the time would have: Windows 95/98's "Large Fonts" and XP's "Large" font size (1997, 2003), iOS "Larger Text"
 * (2016's phone and desk), 2026's zoom. Nothing shrinks; anything under the era's minimum is drawn at the minimum.
 *
 * The minimums are the smallest size that clears 0.8° on that era's glass from its seat, WITH the headset's bigger
 * glass (S374 ★3: every monitor ×1.2 about its glass centre): 1997/2003 0.48 m at 0.56 m → 0.096° a pixel, so 9 px;
 * 2016 0.77 m at 0.79 m (676 px across) → 0.083°, so 10 px (⚑ S357fr / 16-1: now 0.645 m at 0.65 m, its own size brought
 * nearer, the same 0.083°: xrGlass.ts); 2026 0.64 m at 0.66 m (710 px) → 0.078°, so 11 px. Body
 * text (10–12 px) lands at 0.86–1.05°. ⚑ If the glass goes back to its browser size these must rise by 1–2 px.
 * The browser keeps today's sizes: `largeText()` is false there, so nothing on the computer moves.
 */
let headsetNow: () => boolean = () => false;
/** app.ts says how to ask whether a headset is on (fonts.ts itself stays free of the engine) */
export function setLargeTextProbe(probe: () => boolean): void { headsetNow = probe; }
/** is the era's large-text setting on — in a headset, yes; anywhere else, no */
export function largeText(): boolean { return headsetNow(); }
/** the smallest size each era draws in the headset (see above) */
export const LARGE_TEXT_MIN: Record<FaceEra, number> = { e1: 9, e2: 9, e3: 10, e4: 11, close: 0 };
/** the scale the current drawing is under, against the glass (`withTextScale`) */
let textScale = 1;
/** ⚑ S374 — a window drawn under a scale (2026's browser and Kettle are each drawn at their own logical size and scaled
 *  into the monitor, ×0.75–1.5): the minimum is in the GLASS's pixels, so inside such a window it is divided by the scale */
export function withTextScale<T>(scale: number, draw: () => T): T {
  const was = textScale; textScale = was * (scale > 0 ? scale : 1);
  try { return draw(); } finally { textScale = was; }
}
/** `size`, raised to the era's minimum when the large-text setting is on */
export function textPx(size: number, era: FaceEra = current): number {
  return largeText() ? Math.max(size, Math.round(LARGE_TEXT_MIN[era] / textScale * 100) / 100) : size;
}

/** ⚑ S458 — a size's style when the caller names one: `bold` (a title bar, a default button, a name), `italic` (a count in
 *  a directory), `regular` (never bold, whatever the size); unnamed, the face's own rule by size */
export type FaceStyle = 'bold' | 'italic' | 'regular';
/** the CSS font string for `size` px in the current era (raised to the headset's minimum when large text is on) */
export function fontFor(size: number, era: FaceEra = current, style?: FaceStyle): string {
  const f = faceOf(era);
  const s = textPx(size, era);
  const heavy = style ? style === 'bold' : (s <= f.boldBelow || (f.boldFrom !== undefined && size >= f.boldFrom));
  const weight = heavy ? `${f.weight ?? 'bold'} ` : style === 'italic' ? 'italic ' : '';
  return `${weight}${s}px ${f.family}`;
}

/** the reading sans for prose surfaces (the Close's panels, Era 4 pages that want one) */
export function sansFor(era: FaceEra): string { return era === 'e4' ? SANS_2026 : SANS_2016; }

/** ⚑ S321 — the system's own lines in 2026 (addresses, filings, timestamps, the clinic's reference): monospace, kept
 *  so the machine still sounds like a machine beside the bolder UI face. S374: 2026's floor in the headset. */
export function monoFor(size: number): string { return `${textPx(size, 'e4')}px ${MONO_2016}`; }
/** ⚑ S321 — a newspaper's masthead and headline (the simulated articles): the platform's serif. S374: 2026's floor.
 *  ⚑ S440 — the vendored news serif first (Newsreader, OFL): the Quest's browser no longer draws its own serif */
const SERIF_2026 = `"${VENDORED.news2026}", Georgia, "Times New Roman", serif`;
export function newsFor(size: number, bold = true): string { return `${bold ? '700' : '400'} ${textPx(size, 'e4')}px ${SERIF_2026}`; }

/**
 * ⚑ S440 (UiB job 42 Part A item 6; his 28 Nov: "doesn't read as a news article … no spacing of the text … doesn't read as a real
 * layout"; RESEARCH_MOODBOARDS §0 causes 2–4) — 2026'S TYPE IN STEPS. The era's face at 600 for every size gave no level of text
 * a way to stand out; the layouts S440 rebuilt (L's window, the search page, the articles) set their weights here instead: 400 to
 * read, 600 for names and labels, the serif's 700 for headlines. And the step from one line to the next is taken from the size
 * actually DRAWN (`lineStep`): in a headset the floor raises small type to 11 px, and a step fixed in the call (S374) left the
 * raised lines crowding each other.
 */
export function sans26(size: number, weight: 400 | 600 = 400): string { return `${weight} ${textPx(size, 'e4')}px ${SANS_2026}`; }
export function serif26(size: number, weight: 400 | 700 = 400): string { return `${weight} ${textPx(size, 'e4')}px ${SERIF_2026}`; }
/** the step to the next line for text of `size` at `leading` (1.45–1.6 for reading text), from the size drawn */
export function lineStep(size: number, leading = 1.5): number { return Math.round(textPx(size, 'e4') * leading); }
