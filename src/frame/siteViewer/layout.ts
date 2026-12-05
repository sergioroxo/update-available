/**
 * ⚑ S291 — THE SITE VIEWER'S LAYOUT. Turns a tab's blocks (model.ts) into a flat list of draw ops at a given width,
 * once, so scrolling is only a translate and a cull — the texture is re-uploaded when the VIEWER changes (scroll, tab,
 * hover), never per frame. Type is sized for a headset: body 22 px on a 1024 px-wide window that hangs 0.9 m wide.
 *
 * ⚑ S448 (UiB job 43 Part B, item 5; his headset run of 28 Nov at the Close: "put on a designer hat and … make it more
 * cohesive"; "very convoluted") — ONE GRID, ONE TYPE SCALE, ONE PLAYER, FEWER BOXES, for every site and the hub:
 *   · THE GRID: an 8 px unit (`U`); one text column, never wider than `MEASURE` (about 70 characters of body), centred in a
 *     wide window with the space left as margin; 32 px from the window's edge on a wide window, 16 on a narrow one; every gap
 *     a multiple of the unit (a paragraph 16, a section 32, a heading's foot 8).
 *   · THE TYPE SCALE: five sizes, `TYPE` 16 · 18 · 22 · 26 · 34 (meta · small · body · section · page title); a lede is body
 *     size; a media item's title is body size, bold. The window's chrome (frame.ts) uses the same five.
 *   · FEWER BOXES: a box is kept only where it MEANS something set apart — a note, a quotation, a printout (mono), the
 *     four doors. Links, sources, a figure, a source key, a page link and every media item now stand on the page itself,
 *     separated by space and one hairline rule; a source keeps a 4 px bar in its status colour instead of a frame.
 *   · ONE PLAYER (item 2): every song, loop, tape and film has the same black bar (`barGeo`): ◄◄ 10 · Play / Pause ·
 *     10 ►► · its line (a press goes to that point) · its time. A film's bar is the foot of its picture; a song's stands
 *     alone. Its words (lyrics) and a tape's notes follow it, as before.
 *   · THE MEDIA TAB'S INDEX (item 3): an `index` block (a row of buttons in the one control style) jumps to its sections'
 *     headings (`h3` with an `id`), recorded in `Doc.anchors`.
 */
import { liveBandFor } from '../../narrative/teachingTapes';
import type { Block } from './model';
import { DOORS, type Skin, type Year } from './skins';

export interface Rect { x: number; y: number; w: number; h: number }
export type PlayerKind = 'audio' | 'film';
export type Action =
  | { type: 'url'; url: string }
  | { type: 'page'; href: string }
  /** ⚑ S371 — a press on a film's picture (plays or pauses it) */
  | { type: 'film'; file: string }
  /** ⚑ S448 — a press on one of a player's buttons */
  | { type: 'ctl'; file: string; kind: PlayerKind; what: 'back' | 'toggle' | 'fwd' }
  /** ⚑ S371 / S448 — a press on a player's line: `x0`/`w` are the line's own span, in document px */
  | { type: 'seek'; file: string; kind: PlayerKind; x0: number; w: number }
  | { type: 'door'; year: Year }
  /** ⚑ S448 — the Media tab's index: go to a section of this page */
  | { type: 'jump'; id: string }
  /** ⚑ S448 — open another page of this window (the hub's way to the Lexicon) */
  | { type: 'view'; view: 'lexicon' };
export interface DocHit extends Rect { id: string; act: Action; tip: string }

export type Op =
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; lw?: number; r?: number }
  | { t: 'text'; x: number; y: number; s: string; font: string; color: string; lh: number; u?: boolean }
  | { t: 'chip'; x: number; y: number; w: number; h: number; s: string; bg: string; ink: string; font: string }
  | { t: 'img'; x: number; y: number; w: number; h: number; src: string; alt: string }
  /** ⚑ S448 — a song's player: the bar alone */
  | { t: 'bar'; x: number; y: number; w: number; h: number; file: string; kind: PlayerKind }
  /** ⚑ S371 — a film's screen: its picture (16:9), its live band (a v4/v5 tape) and, under them, its bar (`bar` px), one rect */
  | { t: 'film'; x: number; y: number; w: number; h: number; file: string; pic: number; band: number; bar: number }
  /** ⚑ S448 — one of the index's buttons (`id`: its hit, for the hover) */
  | { t: 'btn'; x: number; y: number; w: number; h: number; s: string; font: string; id: string };

/** ⚑ S394 — a teaching tape's live text band (caption + margin line) under the picture, as a share of the picture's height
 *  (⚑ S396: v4/v5 only — a v6 tape's bar is burned into its picture) */
export const FILM_BAND_K = 0.4;
/** the widest a player stands (a film's picture, a song's bar) */
export const FILM_MAX_W = 720;

/** ⚑ S448 — the one type scale (logical px of the window): meta · small · body · section · page title */
export const TYPE = { meta: 16, small: 18, body: 22, section: 26, title: 34 } as const;
/** ⚑ S448 — the grid's unit and the text column's widest */
export const U = 8;
export const MEASURE = 820;
/** the block sizes, from the scale (kept by name: the review tools read them) */
export const SIZE = { body: TYPE.body, lede: TYPE.body, small: TYPE.small, url: TYPE.meta, h2: TYPE.title, h3: TYPE.section, h4: TYPE.body, mono: TYPE.small } as const;
const LH = 1.46;

// ── ⚑ S448 — THE PLAYER'S BAR: one geometry for every song and film, for the drawing and for the presses ──────────────
/** one row from this width; under it the buttons have a row and the line and time another */
export const BAR_ONE_ROW_W = 520;
export const BAR_H1 = 56, BAR_H2 = 104;
export const barHeight = (w: number): number => (w >= BAR_ONE_ROW_W ? BAR_H1 : BAR_H2);
/** the skip a ◄◄ / ►► press makes, seconds */
export const SKIP_SECONDS = 10;
export interface BarGeo { back: Rect; toggle: Rect; fwd: Rect; line: Rect; time: Rect; hitLine: Rect }
export function barGeo(x: number, y: number, w: number, h: number): BarGeo {
  const bh = 40, bw = 76, tw = 124, gap = U;
  const timeW = 128;
  if (h <= BAR_H1) {
    const by = y + (h - bh) / 2;
    const back = { x: x + gap, y: by, w: bw, h: bh };
    const toggle = { x: back.x + bw + gap, y: by, w: tw, h: bh };
    const fwd = { x: toggle.x + tw + gap, y: by, w: bw, h: bh };
    const time = { x: x + w - gap - timeW, y: by, w: timeW, h: bh };
    const lx = fwd.x + bw + 2 * gap + 10, lw = Math.max(40, time.x - 2 * gap - 10 - lx);
    const line = { x: lx, y: y + h / 2 - 3, w: lw, h: 6 };
    return { back, toggle, fwd, line, time, hitLine: { x: lx - 12, y, w: lw + 24, h } };
  }
  // two rows: the three buttons, then the line and the time
  const by = y + gap;
  const back = { x: x + gap, y: by, w: bw, h: bh };
  const toggle = { x: back.x + bw + gap, y: by, w: Math.min(tw, w - 2 * bw - 4 * gap), h: bh };
  const fwd = { x: toggle.x + toggle.w + gap, y: by, w: bw, h: bh };
  const ry = y + gap + bh + gap;
  const time = { x: x + w - gap - timeW, y: ry, w: timeW, h: bh };
  const lx = x + 2 * gap + 10, lw = Math.max(40, time.x - 2 * gap - 10 - lx);
  const line = { x: lx, y: ry + bh / 2 - 3, w: lw, h: 6 };
  return { back, toggle, fwd, line, time, hitLine: { x: lx - 12, y: ry, w: lw + 24, h: bh + gap } };
}

/** greedy word wrap; a word longer than the line (an address) is broken by characters. ⚑ S454 — `noWidow`: a paragraph
 *  that would end on one word alone takes the word before it down too (his 24 Nov rule: no lone word on a last line), when
 *  the two fit and the line above keeps two words; the number of lines never changes */
export function wrap(ctx: CanvasRenderingContext2D, text: string, font: string, maxW: number, noWidow = false): string[] {
  ctx.font = font;
  const out: string[] = [];
  for (const para of String(text).split('\n')) {
    const start = out.length;
    let line = '';
    for (const word of para.split(' ')) {
      const t = line ? `${line} ${word}` : word;
      if (ctx.measureText(t).width <= maxW) { line = t; continue; }
      if (line) { out.push(line); line = ''; }
      if (ctx.measureText(word).width <= maxW) { line = word; continue; }
      // a word longer than the line (an address) is broken by characters
      let part = '';
      for (const ch of word) {
        if (ctx.measureText(part + ch).width > maxW && part) { out.push(part); part = ch; } else part += ch;
      }
      line = part;
    }
    out.push(line);
    const n = out.length;
    if (noWidow && n - start >= 2 && !out[n - 1].includes(' ')) {
      const prev = out[n - 2], k = prev.lastIndexOf(' ');
      const down = k > 0 && prev.slice(0, k).includes(' ') ? `${prev.slice(k + 1)} ${out[n - 1]}` : '';
      if (down && ctx.measureText(down).width <= maxW) { out[n - 2] = prev.slice(0, k); out[n - 1] = down; }
    }
  }
  return out;
}

export interface Doc { h: number; ops: Op[]; hits: DocHit[]; anchors: Record<string, number> }

/** `films`: the window draws a film's pictures itself (S371: true in the browser and in the headset); when false, a film
 *  shows only the note that it plays on the web page version */
export function layoutDoc(ctx: CanvasRenderingContext2D, blocks: Block[], width: number, skin: Skin, canPage: boolean, films = true, viewH = 0): Doc {
  const ops: Op[] = [];
  const hits: DocHit[] = [];
  const anchors: Record<string, number> = {};
  // ⚑ S448 — the grid: the column's left edge (`pad`) and its width (`cw`), centred in a wide window
  const wide = width > 700;
  const edge = wide ? 4 * U : 2 * U;
  const cw = Math.min(width - edge * 2, MEASURE);
  const pad = wide ? Math.round((width - cw) / 2) : edge;
  let y = edge;
  const F = (px: number, bold = false, face = skin.font): string => `${bold ? '700 ' : ''}${px}px ${face}`;
  let hid = 0;
  const rule = (yy: number): void => { ops.push({ t: 'rect', x: pad, y: yy, w: cw, h: 1, fill: skin.rule }); };

  /** draw wrapped lines; returns the height used */
  const para = (s: string, x: number, w: number, px: number, color: string, bold = false, face = skin.font, underline = false, noWidow = false): number => {
    const font = F(px, bold, face);
    const lines = wrap(ctx, s, font, w, noWidow);
    const lh = Math.round(px * LH);
    lines.forEach((l, i) => ops.push({ t: 'text', x, y: y + i * lh, s: l, font, color, lh, u: underline }));
    return lines.length * lh;
  };
  const chip = (s: string, x: number, yy: number, status: keyof Skin['tag'], px: number = TYPE.meta): number => {
    const font = F(px, true);
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(s.toUpperCase()).width) + 2 * U, h = px + 10;
    ops.push({ t: 'chip', x, y: yy, w, h, s: s.toUpperCase(), bg: skin.tag[status][0], ink: skin.tag[status][1], font });
    return w;
  };
  const box = (x: number, yy: number, w: number, h: number, fill: string, edgeC: string, lw = 1): void => {
    ops.push({ t: 'rect', x, y: yy, w, h, fill, stroke: edgeC, lw, r: skin.os === 'w95' || skin.os === 'xp' ? 0 : 10 });
  };
  const addHit = (r: Rect, act: Action, tip: string): void => { hits.push({ ...r, id: `d${hid++}`, act, tip }); };
  const gap = (n: number): void => { y += n; };
  /** a link row (no box): ↗, its label underlined, its address under it in the mono face, a note under that */
  const linkRow = (label: string, url: string, note: string, act: Action, tip: string, glyph = '↗'): void => {
    const lh = Math.round(SIZE.body * LH), ulh = Math.round(SIZE.url * 1.35), sl = Math.round(SIZE.small * LH);
    const ix = pad + 3 * U + 10, iw = cw - 3 * U - 10;
    // ⚑ S456 — a link's name and its note end on two words (his 24 Nov rule; `wrap`'s noWidow, S454): the Images tab's new rows
    //   ended on "capture)" or "counts." alone; the address is broken by characters and keeps its own wrap
    const lab = wrap(ctx, label, F(SIZE.body), iw, true);
    const adr = url ? wrap(ctx, url, F(SIZE.url, false, skin.mono), iw) : [];
    const nt = note ? wrap(ctx, note, F(SIZE.small), iw, true) : [];
    const top = y;
    ops.push({ t: 'text', x: pad, y, s: glyph, font: F(SIZE.body, true), color: skin.link, lh });
    lab.forEach((l, i) => ops.push({ t: 'text', x: ix, y: y + i * lh, s: l, font: F(SIZE.body), color: skin.link, lh, u: true }));
    y += lab.length * lh;
    adr.forEach((l, i) => ops.push({ t: 'text', x: ix, y: y + i * ulh, s: l, font: F(SIZE.url, false, skin.mono), color: skin.dim, lh: ulh }));
    y += adr.length * ulh;
    nt.forEach((l, i) => ops.push({ t: 'text', x: ix, y: y + i * sl, s: l, font: F(SIZE.small), color: skin.dim, lh: sl }));
    y += nt.length * sl;
    addHit({ x: pad - U, y: top - U, w: cw + 2 * U, h: y - top + 2 * U }, act, tip);
  };

  for (const b of blocks) {
    switch (b.k) {
      case 'h2': {
        y += para(b.t, pad, cw, SIZE.h2, skin.h, true, skin.headFont);
        ops.push({ t: 'rect', x: pad, y: y + 4, w: cw, h: 2, fill: skin.os === 'w95' ? skin.h : skin.rule });
        gap(4 * U);
        break;
      }
      case 'h3': {
        gap(3 * U);
        if (b.id) anchors[b.id] = y;
        const font = F(SIZE.h3, true, skin.headFont);
        const lines = wrap(ctx, b.t, font, b.tag ? cw - 150 : cw);
        const lh = Math.round(SIZE.h3 * LH);
        lines.forEach((l, i) => ops.push({ t: 'text', x: pad, y: y + i * lh, s: l, font, color: skin.h, lh }));
        if (b.tag && b.status) {
          ctx.font = font;
          chip(b.tag, pad + Math.ceil(ctx.measureText(lines[lines.length - 1]).width) + 2 * U, y + (lines.length - 1) * lh + 7, b.status);
        }
        y += lines.length * lh + U;
        break;
      }
      case 'h4': { gap(2 * U); y += para(b.t, pad, cw, SIZE.h4, skin.h, true, skin.headFont) + U; break; }
      // ⚑ S456 — a paragraph and a lede end on two words (his 24 Nov rule; S454's noWidow): the Images tab's new lead ended on "tab."
      case 'p': { y += para(b.t, pad, cw, SIZE.body, skin.ink, false, skin.font, false, true) + 2 * U; break; }
      case 'lede': { y += para(b.t, pad, cw, SIZE.lede, skin.ink, false, skin.font, false, true) + 3 * U; break; }
      case 'small': { y += para(b.t, pad, cw, SIZE.small, skin.dim) + U + 4; break; }
      case 'note': {
        const lines = wrap(ctx, b.t, F(SIZE.body), cw - 5 * U).length;
        const h = lines * Math.round(SIZE.body * LH) + 3 * U;
        box(pad, y, cw, h, skin.noteBg, skin.cardEdge, 1);
        ops.push({ t: 'rect', x: pad, y, w: 6, h, fill: skin.noteBar });
        y += 12; para(b.t, pad + 3 * U, cw - 5 * U, SIZE.body, skin.ink); y += h - 12 + 3 * U;
        break;
      }
      case 'quote': {
        const lines = wrap(ctx, b.t, F(SIZE.body), cw - 5 * U).length;
        // ⚑ S457c — the label's line wraps beside its chip, inside the box (it was one line: on the phone it was cut at the box's
        //   edge, and the Inferred line crossed the edge on the computer and in the headset; his 24 Nov rule)
        ctx.font = F(TYPE.meta, true);
        const lx = pad + 3 * U + Math.ceil(ctx.measureText(b.tag.toUpperCase()).width) + 2 * U + 12;
        const longLines = wrap(ctx, b.long, F(SIZE.small), pad + cw - 2 * U - lx, true);
        const h = lines * Math.round(SIZE.body * LH) + 3 * U + 44 + (longLines.length - 1) * 28;
        box(pad, y, cw, h, skin.card, skin.cardEdge, 1);
        ops.push({ t: 'rect', x: pad, y, w: 6, h, fill: skin.noteBar });
        y += 2 * U; para(b.t, pad + 3 * U, cw - 5 * U, SIZE.body, skin.ink);
        const yy = y + lines * Math.round(SIZE.body * LH) + U;
        const cwid = chip(b.tag, pad + 3 * U, yy, b.status);
        longLines.forEach((l, i) => ops.push({ t: 'text', x: pad + 3 * U + cwid + 12, y: yy - 2 + i * 28, s: l, font: F(SIZE.small), color: skin.dim, lh: 28 }));
        y = y - 2 * U + h + 3 * U;
        break;
      }
      case 'dl': {
        for (const [dt, dd] of b.rows) {
          y += para(dt, pad, cw, SIZE.body, skin.ink, true);
          y += para(dd, pad + 3 * U, cw - 3 * U, SIZE.body, skin.ink) + 2 * U;
        }
        gap(U);
        break;
      }
      case 'ul': {
        for (const it of b.items) {
          ops.push({ t: 'text', x: pad + 4, y, s: '•', font: F(SIZE.body), color: skin.ink, lh: Math.round(SIZE.body * LH) });
          y += para(it.t, pad + 4 * U, cw - 4 * U, SIZE.body, skin.ink);
          if (it.sub) y += para(it.sub, pad + 4 * U, cw - 4 * U, SIZE.small, skin.dim);
          gap(U);
        }
        gap(U);
        break;
      }
      case 'mono': {
        const lh = Math.round(SIZE.mono * 1.5);
        const lines = b.lines.flatMap((l) => wrap(ctx, l, F(SIZE.mono, false, skin.mono), cw - 5 * U));
        const h = lines.length * lh + 3 * U;
        box(pad, y, cw, h, skin.card, skin.cardEdge, 1);
        lines.forEach((l, i) => ops.push({ t: 'text', x: pad + 2 * U, y: y + 12 + i * lh, s: l, font: F(SIZE.mono, false, skin.mono), color: skin.ink, lh }));
        y += h + 3 * U;
        break;
      }
      case 'src': {
        // ⚑ S448 — no frame: a bar in its status colour down its left side, the text and its links beside it
        const lh = Math.round(SIZE.body * LH), sl = Math.round(SIZE.small * LH), ulh = Math.round(SIZE.url * 1.35);
        const x = pad + 3 * U, w = cw - 3 * U;
        const top = y;
        const w0 = chip(b.tag, x, y, b.status);
        // ⚑ S454 — the confidence line wraps: what does not fit beside the chip goes on under it (on a phone's window it was cut at
        //   the edge); the card's words and its links' names end on two words or more (`wrap`'s noWidow)
        let rest: string[] = [];
        if (b.conf) {
          const cs = `confidence: ${b.conf}`, cf = F(SIZE.small), head = wrap(ctx, cs, cf, Math.max(40, w - w0 - 12));
          ops.push({ t: 'text', x: x + w0 + 12, y: y - 1, s: head[0], font: cf, color: skin.dim, lh: 28 });
          if (head.length > 1) rest = wrap(ctx, cs.slice(head[0].length).trim(), cf, w, true);
        }
        y += 26 + U + 2;
        rest.forEach((s, i) => ops.push({ t: 'text', x, y: y + i * sl, s, font: F(SIZE.small), color: skin.dim, lh: sl }));
        if (rest.length) y += rest.length * sl + U;
        const tl = wrap(ctx, b.t, F(SIZE.body), w, true);
        tl.forEach((l, i) => ops.push({ t: 'text', x, y: y + i * lh, s: l, font: F(SIZE.body), color: skin.ink, lh }));
        y += tl.length * lh + U;
        for (const l of b.links) {
          const lab = wrap(ctx, l.label, F(SIZE.body), w - 3 * U - 10, true), adr = wrap(ctx, l.url, F(SIZE.url, false, skin.mono), w - 3 * U - 10);
          const t0 = y;
          ops.push({ t: 'text', x, y, s: '↗', font: F(SIZE.body, true), color: skin.link, lh });
          lab.forEach((s, i) => ops.push({ t: 'text', x: x + 3 * U + 10, y: y + i * lh, s, font: F(SIZE.body), color: skin.link, lh, u: true }));
          y += lab.length * lh;
          adr.forEach((s, i) => ops.push({ t: 'text', x: x + 3 * U + 10, y: y + i * ulh, s, font: F(SIZE.url, false, skin.mono), color: skin.dim, lh: ulh }));
          y += adr.length * ulh + U;
          addHit({ x: x - U, y: t0 - 6, w: w + U, h: y - t0 + 6 }, { type: 'url', url: l.url }, l.url);
        }
        if (!b.links.length) { const nl = wrap(ctx, b.nolink, F(SIZE.small), w); nl.forEach((s, i) => ops.push({ t: 'text', x, y: y + i * sl, s, font: F(SIZE.small), color: skin.dim, lh: sl })); y += nl.length * sl; }
        ops.push({ t: 'rect', x: pad, y: top, w: 4, h: y - top, fill: skin.tag[b.status][0] });
        y += 4 * U;
        break;
      }
      case 'links': {
        // ⚑ S448 — no box per link: rows, one hairline between them
        b.items.forEach((it, i) => {
          if (i) { gap(U + 4); rule(y); gap(U + 4); }
          linkRow(it.label, it.url, it.note ?? '', { type: 'url', url: it.url }, it.url);
        });
        gap(3 * U);
        break;
      }
      case 'key': {
        // ⚑ S448 — the status key without its frame
        const rows = b.rows.map((r) => wrap(ctx, r.long, F(SIZE.small), cw - 170));
        const lh = Math.round(SIZE.small * LH);
        ops.push({ t: 'text', x: pad, y, s: b.t, font: F(SIZE.body, true), color: skin.h, lh: 30 });
        y += 30 + U;
        b.rows.forEach((r, i) => {
          chip(r.tag, pad, y + 2, r.status);
          rows[i].forEach((l, j) => ops.push({ t: 'text', x: pad + 152, y: y + j * lh, s: l, font: F(SIZE.small), color: skin.ink, lh }));
          y += Math.max(rows[i].length * lh, 30) + U;
        });
        y += 3 * U;
        break;
      }
      case 'fig': {
        // ⚑ S448 — the picture and its words on the page, no frame round them
        const dw = Math.min(cw, Math.round(b.w * 1.4), 560);
        const dh = Math.round(dw * b.h / b.w);
        const cap = wrap(ctx, b.caption, F(SIZE.small), cw), cred = wrap(ctx, b.credit, F(SIZE.small), cw);
        const lh = Math.round(SIZE.small * LH);
        ops.push({ t: 'img', x: pad, y, w: dw, h: dh, src: b.img, alt: b.alt });
        y += dh + 12;
        cap.forEach((l, i) => ops.push({ t: 'text', x: pad, y: y + i * lh, s: l, font: F(SIZE.small), color: skin.ink, lh }));
        y += cap.length * lh + 4;
        cred.forEach((l, i) => ops.push({ t: 'text', x: pad, y: y + i * lh, s: l, font: F(SIZE.small), color: skin.dim, lh }));
        y += cred.length * lh + 4 * U;
        break;
      }
      case 'media': {
        // ⚑ S448 — a media item on the page (no card): its title, what it is, ONE PLAYER (barGeo), its words, its notes, its credit
        const lh = Math.round(SIZE.body * LH), sl = Math.round(SIZE.small * LH);
        const title = wrap(ctx, b.title, F(SIZE.body, true, skin.headFont), cw);
        const what = wrap(ctx, b.what, F(SIZE.body), cw);
        const cred = wrap(ctx, b.credit, F(SIZE.small), cw);
        const lyr = b.lyrics.flatMap((l) => wrap(ctx, l, F(SIZE.small), cw - 3 * U));
        const notes = (b.notes ?? []).map((n) => ({ title: n.title, lines: n.lines.flatMap((l) => l === '' ? [''] : l.startsWith('# ') ? ['# ' + l.slice(2)] : wrap(ctx, l, F(SIZE.small), cw - 3 * U)) }));
        const playable = !!b.file && b.type === 'audio';
        const film = !!b.file && b.type !== 'audio' && films;
        const filmNote = !!b.file && b.type !== 'audio' && !films;
        // ⚑ S448 — a film no taller than the window shows: its picture AND its bar in view together (a laptop's short window)
        const bandK = film && liveBandFor(b.file) ? FILM_BAND_K : 0;
        const fitW = viewH > 0 && film ? Math.floor((viewH - 2 * U - BAR_H1) * 16 / (9 * (1 + bandK))) : Infinity;
        const fw = Math.max(Math.min(cw, 320), Math.min(cw, FILM_MAX_W, fitW));
        const barH = barHeight(fw);
        const pic = Math.round(fw * 9 / 16), band = bandK ? Math.round(pic * bandK) : 0;
        title.forEach((l, i) => ops.push({ t: 'text', x: pad, y: y + i * lh, s: l, font: F(SIZE.body, true, skin.headFont), color: skin.h, lh }));
        y += title.length * lh;
        what.forEach((l, i) => ops.push({ t: 'text', x: pad, y: y + i * lh, s: l, font: F(SIZE.body), color: skin.ink, lh }));
        y += what.length * lh + 2 * U;
        const bar = (x0: number, y0: number, kind: PlayerKind): void => {
          const g = barGeo(x0, y0, fw, barH);
          addHit(g.back, { type: 'ctl', file: b.file, kind, what: 'back' }, `${b.title}: back ${SKIP_SECONDS} seconds`);
          addHit(g.toggle, { type: 'ctl', file: b.file, kind, what: 'toggle' }, `${b.title}: play or pause`);
          addHit(g.fwd, { type: 'ctl', file: b.file, kind, what: 'fwd' }, `${b.title}: ahead ${SKIP_SECONDS} seconds`);
          addHit(g.hitLine, { type: 'seek', file: b.file, kind, x0: g.line.x, w: g.line.w }, `${b.title}: go to a point`);
        };
        if (playable) {
          ops.push({ t: 'bar', x: pad, y, w: fw, h: barH, file: b.file, kind: 'audio' });
          bar(pad, y, 'audio');
          y += barH + 2 * U;
        } else if (film) {
          // ⚑ S371 — the film plays IN the window: its picture (a press plays or pauses it), then its bar, the same as a song's
          const fh = pic + band + barH;
          ops.push({ t: 'film', x: pad, y, w: fw, h: fh, file: b.file, pic, band, bar: barH });
          addHit({ x: pad, y, w: fw, h: pic }, { type: 'film', file: b.file }, `${b.title}: play or pause`);
          bar(pad, y + pic + band, 'film');
          y += fh + 2 * U;
        } else if (filmNote) {
          ops.push({ t: 'text', x: pad, y, s: canPage ? 'Plays on the web page version (open it from the bar above).' : 'Plays on the web page version, outside the headset.', font: F(SIZE.small), color: skin.dim, lh: sl });
          y += sl + U;
        }
        if (lyr.length) {
          y += para(b.lyricsTitle, pad, cw, SIZE.body, skin.h, true);   // wrapped: a narrow window never slices a heading
          lyr.forEach((l, i) => ops.push({ t: 'text', x: pad + 3 * U, y: y + i * sl, s: l, font: F(SIZE.small), color: skin.ink, lh: sl }));
          y += lyr.length * sl + 2 * U;
        }
        for (const n of notes) {
          y += para(n.title, pad, cw, SIZE.body, skin.h, true);
          n.lines.forEach((l, i) => { if (l) ops.push({ t: 'text', x: pad + 3 * U, y: y + i * sl, s: l.startsWith('# ') ? l.slice(2) : l, font: F(SIZE.small, l.startsWith('# ')), color: l.startsWith('# ') ? skin.h : skin.ink, lh: sl }); });
          y += n.lines.length * sl + 2 * U;
        }
        cred.forEach((l, i) => ops.push({ t: 'text', x: pad, y: y + i * sl, s: l, font: F(SIZE.small), color: skin.dim, lh: sl }));
        y += cred.length * sl + 3 * U;
        rule(y); y += 3 * U;
        break;
      }
      case 'terms': {
        const lh = Math.round(SIZE.body * LH);
        for (const r of b.rows) {
          gap(U);
          ops.push({ t: 'text', x: pad, y, s: r.term, font: F(SIZE.body, true), color: skin.ink, lh });
          ctx.font = F(SIZE.body, true);
          const tw = ctx.measureText(r.term).width;
          const sf = F(TYPE.meta, false);
          ctx.font = sf;
          const sw = Math.ceil(ctx.measureText(r.status).width) + 2 * U;
          if (tw + 2 * U + sw < cw) ops.push({ t: 'chip', x: pad + tw + 2 * U, y: y + 3, w: sw, h: 26, s: r.status, bg: skin.card, ink: skin.dim, font: sf });
          y += lh;
          y += para(r.def, pad + 3 * U, cw - 3 * U, SIZE.body, skin.ink) + U;
        }
        gap(U);
        break;
      }
      case 'beats': {
        b.items.forEach((it, i) => {
          const head = `${i + 1}.  ${it.label}${it.opt ? `  (${it.opt})` : ''}`;
          y += para(head, pad, cw, SIZE.body, skin.ink, true);
          y += para(it.hint, pad + 4 * U, cw - 4 * U, SIZE.body, skin.ink);
          y += para(it.where, pad + 4 * U, cw - 4 * U, SIZE.small, skin.dim) + 2 * U;
        });
        break;
      }
      case 'pagelink': {
        // ⚑ S448 — a page link without its box
        linkRow(b.label, '', b.note, { type: 'page', href: b.href }, b.href);
        gap(3 * U);
        break;
      }
      case 'lines': {
        // ⚑ S448 — a tape's references in the Media tab's Sources section: as a media item's notes are drawn
        const lh = Math.round(SIZE.body * LH), sl = Math.round(SIZE.small * LH);
        const lines = b.lines.flatMap((l) => l === '' ? [''] : l.startsWith('# ') ? ['# ' + l.slice(2)] : wrap(ctx, l, F(SIZE.small), cw - 3 * U));
        y += para(b.title, pad, cw, SIZE.body, skin.h, true);
        lines.forEach((l, i) => { if (l) ops.push({ t: 'text', x: pad + 3 * U, y: y + i * sl, s: l.startsWith('# ') ? l.slice(2) : l, font: F(SIZE.small, l.startsWith('# ')), color: l.startsWith('# ') ? skin.h : skin.ink, lh: sl }); });
        y += lines.length * sl + 3 * U;
        void lh;
        break;
      }
      case 'viewlink': {
        // ⚑ S448 — another page of this window (the hub's way to the Lexicon)
        linkRow(b.label, '', b.note, { type: 'view', view: b.view }, b.label, '▸');
        gap(3 * U);
        break;
      }
      case 'index': {
        // ⚑ S448 (item 3; his "the media panel should have … a subsection so you can jump quickly") — the tab's sections
        const font = F(TYPE.small, true);
        const lab = wrap(ctx, b.label, F(TYPE.small), cw);
        lab.forEach((l, i) => ops.push({ t: 'text', x: pad, y: y + i * 28, s: l, font: F(TYPE.small), color: skin.dim, lh: 28 }));
        y += lab.length * 28 + U;
        ctx.font = font;
        let x = pad;
        for (const it of b.items) {
          ctx.font = font;
          const w = Math.ceil(ctx.measureText(it.label).width) + 4 * U;
          if (x + w > pad + cw && x > pad) { x = pad; y += 40 + U; }
          ops.push({ t: 'btn', x, y, w, h: 40, s: it.label, font, id: `d${hid}` });
          addHit({ x, y, w, h: 40 }, { type: 'jump', id: it.id }, it.label);
          x += w + U;
        }
        y += 40 + 4 * U;
        break;
      }
      case 'doors': {
        const cols = cw >= 640 ? 2 : 1, gapx = 2 * U, dw = Math.floor((cw - gapx * (cols - 1)) / cols);
        const most = Math.max(...b.items.map((d) => wrap(ctx, d.text, F(SIZE.small), dw - 40).length));
        const dh = 100 + most * 26 + 14;
        b.items.forEach((d, i) => {
          const cx = pad + (i % cols) * (dw + gapx), cy = y + Math.floor(i / cols) * (dh + 2 * U);
          const [bg, ink] = DOORS[d.year];
          ops.push({ t: 'rect', x: cx, y: cy, w: dw, h: dh, fill: bg, stroke: skin.ink, lw: 2, r: 10 });
          ops.push({ t: 'text', x: cx + 20, y: cy + 12, s: d.year, font: F(46, true), color: ink, lh: 54 });
          ops.push({ t: 'text', x: cx + 20, y: cy + 68, s: d.who, font: F(SIZE.body, true), color: ink, lh: 30 });
          const ls = wrap(ctx, d.text, F(SIZE.small), dw - 40);
          ls.forEach((l, j) => ops.push({ t: 'text', x: cx + 20, y: cy + 98 + j * 26, s: l, font: F(SIZE.small), color: ink, lh: 26 }));
          addHit({ x: cx, y: cy, w: dw, h: dh }, { type: 'door', year: d.year }, `Open ${d.year}`);
        });
        y += Math.ceil(b.items.length / cols) * (dh + 2 * U) + 2 * U;
        break;
      }
    }
  }
  return { h: y + edge, ops, hits, anchors };
}
