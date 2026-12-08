/**
 * ⚑ S190/S194 — THE WEB, 1997 (Phase 5; PLAN_WEB_AND_HELPERS §1–2). Data and grounding: data/dialog/s1_browser.json.
 *
 * Opens when the kit's dial-up connects, on the fellowship's PORTAL — the browser's home page, set by the companion
 * disk. S194, his question: "will the user understand the connection of it IRC here?" So the portal says what the kit
 * said — tonight, others like you, a mentor will find you — with one big Join for #stillstruggling; under it the
 * search (tonight's query already in the field, the nights before in the history), the Resources, and the ring's
 * list. The system instructs; the web is there to explore:
 *  - the search → six results, all of them the network; page 2 the same network again; page 3 never loads;
 *  - every page carries the webring's bar (Prev · Next · Random · List — wherever he goes, the next site is another
 *    ministry) and the channel's Join;
 *  - List shows the ring's member sites (two of them "under construction", period-true);
 *  - each page names, at its foot, the dossier practice it is a trace of (the second reading).
 * Join opens the channel and MINIMISES the browser (os.ts): its taskbar button brings it back. No free typing.
 * Filed on the first search: "search history kept — referral pages returned".
 */
import * as ui from '../theme/chrome';
import { ERA1 } from '../theme/era1';
import { WEB97 as P, RAINBOW97 } from '../theme/web1997';
import { withFace, type FaceSurface } from '../theme/fonts';
import { practiceOf } from '../../witness/record';
import D from '../../../data/dialog/s1_browser.json';
import decisions from '../../../data/strings/cx3b.json';
import { reducedMotion } from '../../state/motion';
import fixes from '../../../data/strings/visitorFixes.json';

interface Hit { x: number; y: number; w: number; h: number; id: string }
type PageId = keyof typeof D.pages;
type View = { kind: 'portal' } | { kind: 'results'; page: number } | { kind: 'page'; id: PageId } | { kind: 'list' } | { kind: 'dir' };
type PageDef = { heading: string; byline?: string; lines: string[]; counter?: boolean; practice?: string; style?: string; badge?: boolean;
  /** ⚑ S458f — the page's own rule ('rainbow': its models drew one, RAINBOW97) and the line it sits under; its own logo; its
   *  own address; one more link at its foot */
  rule?: string; rainbowAfter?: number; logo?: string; url?: string; link?: { text: string; to: string } };
type Ink = { link: string; visited: string };
/** ⚑ S343 / T38 — the three page grammars (data/dialog/s1_browser.json `styles`) */
type Style = 'geo' | 'ring' | 'dir';
const INK: Record<Style, Ink & { text: string; dim: string; heading: string; shade: string }> = {
  geo: { link: P.link, visited: P.visited, text: P.geoText, dim: P.dim, heading: P.geoHeading, shade: P.geoShade },
  ring: { link: P.ringLink, visited: P.ringVisited, text: P.ringText, dim: ERA1.silver, heading: P.ringHeading, shade: ERA1.black },
  dir: { link: P.link, visited: P.visited, text: ERA1.black, dim: ERA1.greyDark, heading: P.dirHeading, shade: ERA1.white }
};

const WX = 4, WY = 3, WW = 504, WH = 356;
/** ⚑ S197 — Netscape 4's grammar (his visual archive): picture buttons, the location field, a status bar */
const TOOL_H = 30, LOC_H = 18, STATUS_H = 12;

export class Web1997App {
  open = true;
  hits: Hit[] = [];
  private view: View = { kind: 'portal' };
  private back: View[] = [];
  private fwd: View[] = [];
  private visited = new Set<string>();
  private hover = '';
  /** the first search, filed by os */
  onSearch?: () => void;
  onFitIn?: () => void;
  private bannerTime = 0;
  /** ⚑ S343 — the FIT IN advertisement's one moving part (the piece that does not fit blinks), on the portal only */
  update(dt: number): boolean {
    if (reducedMotion()) return false;
    const before = Math.floor(this.bannerTime * 2);
    this.bannerTime = (this.bannerTime + dt) % 600;
    return this.open && this.view.kind === 'portal' && Math.floor(this.bannerTime * 2) !== before;
  }
  /** ⚑ S343 / T34 — the os plays the fellowship's MIDI while its own pages are up (not Seekr's) */
  get onFellowshipPage(): boolean { return this.open && this.view.kind !== 'results' && this.view.kind !== 'dir'; }
  /**
   * ⚑ S474 (UiB job 44 Part D item 5; RESEARCH_MOODBOARDS_1997_2003 §7 item 5; his 8 Nov: "we need some sort of MIDI song for the
   * fellowship network"; June's kit drew "♪ hymn.mid — now playing") — THE MIDI MADE VISIBLE. The Fellowship Network's music (S343)
   * played with nothing on the page to say so. A 1997 ministry page carried its background MIDI in a small grey player: the portal
   * (one line, beside its counter) and the testimony page (the line and the bar, under its words) draw one. Its ■ stops the music
   * and its ► starts it again (os.ts `sync1997Loop` reads `midiStopped`); `midiPlaying` is the OS's, set each frame. s1_browser.json `midi`.
   */
  midiStopped = false;
  midiPlaying = false;
  /**
   * ⚑ S479 (UiB job 44 Part D item 10; RESEARCH_MOODBOARDS_1997_2003 §7 item 11; SOURCES_1997_WEB §3.3: "the first contact is the one
   * where the person thinks they are not yet filed") — THE ANONYMOUS MAILER, pressable and FILED: the college page's "Write to us
   * anonymously" was words only; it is a button now, its press says the message went without his name, and the OS files it ("anonymous
   * enquiry — address kept", slice.json recordLines). s1_browser.json `mailer`.
   */
  mailerSent = false;
  onMailer?: () => void;
  /**
   * ⚑ S479 (item 11, the first of §7 items 12–18: a commercial as a named download; OUTPOST Inc.'s January 1998 site offered its TV
   * commercial as a QuickTime file, era_links.json, S316) — Summer Youth Week's TV spot (S496: was "Weekend"), offered the period's way: its kind and its
   * size; pressed, the QuickTime plugin's bar, playing the 1997 radio spot (Tape B's "Discover the New You"); ► and ❚❚ on the bar; the
   * page's MIDI yields while it plays (os.ts). `spotPlaying`/`spotProgress` are the OS's. s1_browser.json `spot`.
   */
  spotShown = false;
  /** the spot's page is the one up (its movie stops when it is left) */
  get onSpotPage(): boolean { return this.open && this.view.kind === 'page' && this.view.id === 'weekend'; }
  spotPlaying = false;
  spotProgress = 0;
  /**
   * ⚑ S490 (UiB job 45 Part B; his picks, 7 Dec: "Low poly", "C music made in code", "K2", "i agree with being on the side") — THE
   * SPOT IS A MOVIE NOW, embedded in the page as 1997's plugin embedded one: its box at the film's real size (160 × 120) beside the
   * page's words, the plugin's bar under it, the spoken line under the bar. Before the first press the box offers the download; a
   * short loading band (at most 1.5 s); the movie at 15 frames a second; its last frame stays, ► plays it again. os.ts owns the
   * <video> and sets these: its picture (`spotFrame`), its clock (`spotTime`), the band (`spotLoading`, 0..1, null when none).
   */
  spotFrame: CanvasImageSource | null = null;
  spotTime = 0;
  spotLoading: number | null = null;
  onSpot?: (play: boolean) => void;
  /** Covered controls are not live, even though their window remains open underneath. */
  covered(): void { this.hits = []; }
  onRootCause?: () => void;
  onClose?: () => void;
  /** Join: the channel opens */
  onJoin?: () => void;

  private go(v: View): void { this.back.push(this.view); this.fwd = []; this.view = v; }

  /** true when what is under the pointer changed (S271: only then does the screen repaint) */
  handleMove(x: number, y: number): boolean {
    const h = this.hits.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    const was = this.hover; this.hover = h ? h.id : '';
    return this.hover !== was;
  }

  handleClick(x: number, y: number): void {
    const h = this.hits.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (!h) return;
    const id = h.id;
    if (id === 'web-fitin') { this.onFitIn?.(); return; }
    if (id === 'web-rootcause') { this.onRootCause?.(); return; }
    if (id === 'web-close') { if (this.onClose) this.onClose(); else this.open = false; return; }
    if (id === 'web-back') { const b = this.back.pop(); if (b) { this.fwd.push(this.view); this.view = b; } return; }
    if (id === 'web-fwd') { const f = this.fwd.pop(); if (f) { this.back.push(this.view); this.view = f; } return; }
    if (id === 'web-reload') return;   // the same page, again
    if (id === 'web-midi-stop') { this.midiStopped = true; return; }   // S474: the page's player
    if (id === 'web-mailer' && !this.mailerSent) { this.mailerSent = true; this.onMailer?.(); return; }   // S479
    if (id === 'web-spot') { if (this.spotLoading !== null) return; this.spotShown = true; this.onSpot?.(!this.spotPlaying); return; }   // S490: a press while it loads waits for it
    if (id === 'web-midi-play') { this.midiStopped = false; return; }
    if (id === 'web-home') { this.go({ kind: 'portal' }); return; }
    if (id === 'web-search' || id.startsWith('web-hist')) {
      this.onSearch?.();
      this.go({ kind: 'results', page: 1 });
      return;
    }
    if (id === 'web-next') { this.go({ kind: 'results', page: 2 }); return; }
    if (id === 'web-dir') { this.go({ kind: 'dir' }); return; }   // S198 — the directory
    if (id.startsWith('web-res:')) {
      const rid = id.slice(8);
      this.visited.add(rid);
      if (rid === 'chat') { this.onJoin?.(); return; }
      this.go({ kind: 'page', id: rid as PageId });
      if (rid === 'root') this.onRootCause?.();
      return;
    }
    if (id === 'web-join') { this.onJoin?.(); return; }
    if (id.startsWith('web-ring:')) {
      const k = id.slice(9);
      if (k === 'list') { this.go({ kind: 'list' }); return; }
      const order = D.ringOrder as PageId[];
      const cur = this.view.kind === 'page' ? Math.max(0, order.indexOf(this.view.id)) : 0;
      const n = k === 'prev' ? (cur + order.length - 1) % order.length
        : k === 'next' ? (cur + 1) % order.length
        : (cur + 2) % order.length;
      this.visited.add(order[n]);
      this.go({ kind: 'page', id: order[n] });
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    this.hits = [];
    const c = ui.windowFrame(ctx, WX, WY, WW, WH, `${D.browser}`, true, 'web');
    // the chrome, Netscape 4's: a row of picture buttons, then the location field
    ui.px(ctx, c.x, c.y, c.w, TOOL_H + LOC_H + 4, ERA1.beige);
    const tools: Array<[string, string, boolean]> = [
      ['back', 'Back', this.back.length > 0], ['fwd', 'Forward', this.fwd.length > 0], ['reload', 'Reload', true],
      ['home', 'Home', this.view.kind !== 'portal'], ['search', 'Search', true], ['print', 'Print', false]
    ];
    tools.forEach(([k, label, live], i) => {
      const bx = c.x + 3 + i * 46, by = c.y + 2;
      ui.bevel(ctx, bx, by, 44, TOOL_H - 2, true);
      drawWeb1997Icon(ctx, k, bx + 16, by + 3, live);
      ui.setFont(ctx, 8);
      ctx.fillStyle = live ? ERA1.black : ERA1.grey;
      ctx.fillText(label, bx + Math.round((44 - ctx.measureText(label).width) / 2), by + 16);
      if (live) this.hits.push({ x: bx, y: by, w: 44, h: TOOL_H - 2, id: k === 'home' ? 'web-home' : k === 'search' ? 'web-search' : `web-${k}` });
    });
    // the browser's own mark, animated in the period (here: still)
    ui.px(ctx, c.x + c.w - 30, c.y + 2, 26, TOOL_H - 2, P.logoBg);
    ui.setFont(ctx, 14); ctx.fillStyle = P.logoInk; ctx.fillText('N', c.x + c.w - 22, c.y + 7);
    const ly = c.y + TOOL_H + 2;
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.black; ctx.fillText('Location:', c.x + 4, ly + 4);
    ui.bevel(ctx, c.x + 50, ly, c.w - 54, 16, false);
    ui.px(ctx, c.x + 52, ly + 2, c.w - 58, 12, ERA1.white);
    ui.setFont(ctx, 9);
    ctx.fillStyle = ERA1.black;
    ctx.fillText(this.address(), c.x + 55, ly + 3);
    // the status bar
    const sy = c.y + c.h - STATUS_H;
    ui.px(ctx, c.x, sy, c.w, STATUS_H, ERA1.beige);
    ui.bevel(ctx, c.x + 2, sy + 1, c.w - 60, STATUS_H - 2, false);
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.black; ctx.fillText('Document: Done', c.x + 6, sy + 2);
    const top = TOOL_H + LOC_H + 4;
    const body = { x: c.x, y: c.y + top, w: c.w, h: c.h - top - STATUS_H };
    ui.px(ctx, body.x, body.y, body.w, body.h, this.view.kind === 'results' || this.view.kind === 'dir' ? ERA1.white : P.page);
    // ⚑ S343 / T38 (his 8 Nov: "press here to play FIT IN… doesn't need to be on everything… we need a little bit
    //   more space") — the full-width banner that sat under every page, and squeezed every page to make room for
    //   itself, is gone; FIT IN is a small advertisement on the Fellowship Network's own page (drawPortal)
    ctx.save(); ctx.beginPath(); ctx.rect(body.x, body.y, body.w, body.h); ctx.clip();
    const v = this.view;
    withFace(this.pageFace(), () => {
      if (v.kind === 'portal') this.drawPortal(ctx, body);
      else if (v.kind === 'results') this.drawResults(ctx, body, v.page);
      else if (v.kind === 'list') this.drawList(ctx, body);
      else if (v.kind === 'dir') this.drawDir(ctx, body);
      else this.drawPage(ctx, body, v.id);
    });
    ctx.restore();
    this.hits.push({ ...c.closeBox, id: 'web-close' });
  }

  /** ⚑ S458 (job 44 A1) — the page's face: the browser's default Times (Seekr, the directories, the home pages), the
   *  Verdana an author set (the portal, the ring's pages and its list), and the plain-text FAQ in Fixedsys (a `<PRE>` page:
   *  the one web page where monospace is right). The browser's own chrome stays in the OS's face. */
  private pageFace(): FaceSurface {
    const v = this.view;
    if (v.kind === 'results' || v.kind === 'dir') return 'serif';
    if (v.kind === 'portal' || v.kind === 'list') return 'sans';
    if (v.kind !== 'page') return 'serif';
    if (v.id === 'faq') return 'mono';
    const st = (D.pages[v.id] as PageDef).style;
    return st === 'ring' ? 'sans' : 'serif';
  }

  private address(): string {
    if (this.view.kind === 'portal') return D.portal.address;
    if (this.view.kind === 'results') return `${D.address}search?q=${D.query.replace(/ /g, '+')}${this.view.page > 1 ? '&page=2' : ''}`;
    if (this.view.kind === 'list') return 'http://members.ringsurf.com/walkingout/list.html';
    if (this.view.kind === 'dir') return D.directory.address;
    const id = this.view.id;
    const r = D.results.find((x) => x.id === id);
    return `http://${r?.url ?? (D.pages[id] as PageDef).url ?? `members.homepage.com/fellowshiplinks/${id}.html`}`;
  }

  private link(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, id: string, visited = false, ink: Ink = P): void {
    ctx.fillStyle = visited ? ink.visited : ink.link;
    ctx.fillText(text, x, y);
    const w = ctx.measureText(text).width;
    ui.px(ctx, x, y + 10, w, 1, visited ? ink.visited : ink.link);
    this.hits.push({ x: x - 2, y: y - 2, w: w + 4, h: 14, id });
  }

  private heading(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number }, text: string, size = 22,
    ink: { heading: string; shade: string } = { heading: P.heading, shade: P.headingShade }, left = false): number {
    ui.setFont(ctx, size);
    const tw = ctx.measureText(text).width;
    const hx = left ? b.x + 24 : b.x + Math.round((b.w - tw) / 2);
    ctx.fillStyle = ink.shade; ctx.fillText(text, hx + 2, b.y + 10);
    ctx.fillStyle = ink.heading; ctx.fillText(text, hx, b.y + 8);
    return hx;
  }

  /** the fellowship's portal — the kit's home page: the channel first, then the web */
  private drawPortal(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const T = D.portal;
    this.heading(ctx, b, T.heading);
    ui.setFont(ctx, 10);
    ctx.fillStyle = P.text;
    ctx.fillText(T.welcome, b.x + Math.round((b.w - ctx.measureText(T.welcome).width) / 2), b.y + 33);
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.navy;
    const startW = Math.ceil(ctx.measureText(T.start).width);
    const startX = b.x + Math.round((b.w - startW) / 2);
    ctx.fillText(T.start, startX, b.y + 46);
    // the one big button
    const bw = 200, bx = b.x + Math.round((b.w - bw) / 2), by = b.y + 60;
    ui.button(ctx, bx, by, bw, 24, T.join, { hover: this.hover === 'web-join' });
    this.hits.push({ x: Math.min(bx, startX), y: b.y + 44, w: Math.max(bx + bw, startX + startW) - Math.min(bx, startX), h: 40, id: 'web-join' });
    ui.setFont(ctx, 9);
    ctx.fillStyle = P.dim;
    ctx.fillText(T.joinSub, b.x + Math.round((b.w - ctx.measureText(T.joinSub).width) / 2), by + 26);
    ui.px(ctx, b.x + 20, b.y + 98, b.w - 40, 1, P.rule);
    // the search, tonight's query already in the field (no free typing — the law), the nights before under it
    const fx = b.x + 24, fy = b.y + 104;
    ui.setFont(ctx, 9); ctx.fillStyle = P.text; ctx.fillText(T.searchLabel, fx, fy + 4);
    const sx = fx + 84, sw = 180;
    ui.bevel(ctx, sx, fy, sw, 18, false);
    ui.px(ctx, sx + 2, fy + 2, sw - 4, 14, P.searchBg);
    ctx.fillStyle = ERA1.black; ctx.fillText(D.query, sx + 5, fy + 4);
    ui.button(ctx, sx + sw + 4, fy, 52, 18, D.searchButton, { hover: this.hover === 'web-search' });
    this.hits.push({ x: sx, y: fy, w: sw + 56, h: 18, id: 'web-search' });
    ctx.fillStyle = P.dim; ctx.fillText(D.historyLabel, fx, fy + 26);
    let hx = fx + ctx.measureText(D.historyLabel).width + 10;
    D.history.forEach((q, i) => { this.link(ctx, q, hx, fy + 26, `web-hist:${i}`, true); hx += ctx.measureText(q).width + 12; });
    ui.px(ctx, b.x + 20, b.y + 146, b.w - 40, 1, P.rule);
    // the Resources (one column now, with room between them), the ring's list, and FIT IN's little advertisement
    ui.setFont(ctx, 11); ctx.fillStyle = P.heading; ctx.fillText(T.resourcesLabel, fx, b.y + 154);
    ui.setFont(ctx, 10);
    T.resources.forEach((pid, i) => {
      const pg = D.pages[pid as PageId] as PageDef;
      this.link(ctx, pg.heading, fx + 12, b.y + 170 + i * 16, `web-res:${pid}`, this.visited.has(pid));
    });
    this.drawFitInAd(ctx, b.x + b.w - 24 - 184, b.y + 154);
    ui.setFont(ctx, 9);
    this.link(ctx, T.ringLink, fx, b.y + 236, 'web-ring:list');
    this.link(ctx, D.directory.label, fx + 248, b.y + 236, 'web-dir');
    ui.setFont(ctx, 9);
    // the counter
    const cw = ctx.measureText(D.counter).width + 12;
    // ⚑ S474 — the page's MIDI player, at the left of the counter's row (its only free room), never into the counter
    this.drawMidi(ctx, b.x + 8, b.y + b.h - 16, false, b.x + Math.round((b.w - cw) / 2) - 6);
    ui.setFont(ctx, 9);
    ui.px(ctx, b.x + Math.round((b.w - cw) / 2), b.y + b.h - 16, cw, 14, P.counterBg);
    ctx.fillStyle = P.text; ctx.fillText(D.counter, b.x + Math.round((b.w - cw) / 2) + 6, b.y + b.h - 14);
  }

  /** ⚑ S343 / T38 (his answer 2: "only on the Fellowship network page, smaller, designed, less basic") — a 1997
   *  button advertisement for FIT IN: its title, its promise, a PLAY button, and the game itself in miniature (a
   *  block coming down onto a tapering stack; the piece that overhangs blinks — the piece that will be cut off) */
  private drawFitInAd(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const w = 184, h = 66, B = decisions.banner;
    const hot = this.hover === 'web-fitin';
    ui.px(ctx, x, y, w, h, ERA1.navy);
    ui.px(ctx, x + 2, y + 2, w - 4, h - 4, P.adSky);
    ui.px(ctx, x + 2, y + h - 14, w - 4, 12, P.adGrass);
    for (let i = 4; i < w - 4; i += 6) ui.px(ctx, x + i, y + h - 15, 2, 1, P.adGrass);   // the grass's edge
    // the words
    ui.setFont(ctx, 18);
    ctx.fillStyle = ERA1.white; ctx.fillText(B.frames[0], x + 9, y + 7);
    ctx.fillStyle = ERA1.navy; ctx.fillText(B.frames[0], x + 8, y + 6);
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.navy;
    ui.wrapText(ctx, B.frames[1], 100).slice(0, 2).forEach((l, i) => ctx.fillText(l, x + 8, y + 26 + i * 9));
    ui.button(ctx, x + 8, y + h - 18, 46, 15, `${B.play} >`, { hover: hot });
    // the game in miniature: a dotted mould, the stack, the block coming down
    const gx = x + 122, gy = y + h - 14;
    for (let i = 0; i < 44; i += 3) { ui.px(ctx, gx + i, gy - 44, 1, 1, ERA1.navy); ui.px(ctx, gx + i, gy - 1, 1, 1, ERA1.navy); }
    for (let j = 0; j < 44; j += 3) { ui.px(ctx, gx, gy - 44 + j, 1, 1, ERA1.navy); ui.px(ctx, gx + 43, gy - 44 + j, 1, 1, ERA1.navy); }
    const rows: Array<[number, number, string]> = [[4, 36, P.geoHeading], [8, 28, ERA1.olive], [12, 20, P.dirHeading]];
    rows.forEach(([ox, bw, col], i) => { ui.px(ctx, gx + ox, gy - 9 - i * 9, bw, 8, col); ui.px(ctx, gx + ox, gy - 9 - i * 9, bw, 1, ERA1.white); });
    const blink = reducedMotion() || Math.floor(this.bannerTime * 2) % 2 === 0;
    const by = gy - 40;
    ui.px(ctx, gx + 16, by, 20, 8, ERA1.warnDark);
    if (blink) { ui.px(ctx, gx + 36, by, 10, 8, ERA1.warn); ui.px(ctx, gx + 36, by, 10, 1, ERA1.white); }
    ui.px(ctx, gx + 24, by - 6, 1, 4, ERA1.navy); ui.px(ctx, gx + 28, by - 7, 1, 5, ERA1.navy);   // it is falling
    // the period's AD tag, and who paid for it
    ui.setFont(ctx, 7);
    ui.px(ctx, x + w - 17, y + 2, 15, 9, ERA1.silver); ctx.fillStyle = ERA1.black; ctx.fillText(B.tag, x + w - 15, y + 2);
    ctx.fillStyle = P.dim; ctx.fillText(B.ad, x + w - ctx.measureText(B.ad).width, y + h + 1);
    this.hits.push({ x, y, w, h, id: 'web-fitin' });
  }

  /** ⚑ S458b (job 44 A2; 97-10) — the results in the period's grammar: what was found and for what, the category match as its
   *  colon path, then the web pages — a relevance figure at the left (Excite 1997), the bold title, its line, and its address
   *  with size and date in small grey; "Result Pages" with Next at the right of the count. Page 3 never loads. */
  private drawResults(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, page: number): void {
    const R = D.resultsPage;
    ui.setFont(ctx, 18, 'bold'); ctx.fillStyle = P.engine; ctx.fillText(D.engine, b.x + 8, b.y + 4);
    const fx = b.x + 16 + Math.ceil(ctx.measureText(D.engine).width);
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText(R.found, fx, b.y + 10);
    const qx = fx + Math.ceil(ctx.measureText(`${R.found} `).width);
    ui.setFont(ctx, 10, 'bold'); ctx.fillText(D.query, qx, b.y + 10);
    // the category match: its path, one link to the directory
    ui.setFont(ctx, 10, 'bold'); ctx.fillText(R.categoryMatches, b.x + 8, b.y + 29);
    ui.setFont(ctx, 10);
    this.link(ctx, this.pathText(), b.x + 20, b.y + 42, 'web-dir', this.visited.has('dir'));
    ui.px(ctx, b.x + 8, b.y + 57, b.w - 16, 1, ERA1.silver);
    // the web pages, and the pages of them (3 never loads)
    const a = page === 1 ? 1 : 7;
    ui.setFont(ctx, 10, 'bold'); ctx.fillStyle = ERA1.black;
    ctx.fillText(R.webPages.replace('{a}', String(a)).replace('{b}', String(a + 5)), b.x + 8, b.y + 62);
    ui.setFont(ctx, 9);
    const nw = Math.ceil(ctx.measureText(R.next).width), lw = Math.ceil(ctx.measureText(`${R.resultPages} `).width);
    const nx = b.x + b.w - 10 - nw, px = nx - 14 - 3 * 12 - lw, py = b.y + 63;
    ctx.fillStyle = ERA1.black; ctx.fillText(R.resultPages, px, py);
    ui.setFont(ctx, 9, 'bold'); ctx.fillStyle = ERA1.black; ctx.fillText(String(page), px + lw + (page - 1) * 12, py);
    ui.setFont(ctx, 9);
    if (page === 1) this.link(ctx, '2', px + lw + 12, py, 'web-next'); else this.link(ctx, '1', px + lw, py, 'web-back');
    ctx.fillStyle = ERA1.grey; ctx.fillText('3', px + lw + 24, py);
    if (page === 1) this.link(ctx, R.next, nx, py, 'web-next'); else { ctx.fillStyle = ERA1.grey; ctx.fillText(R.next, nx, py); }
    // page 2: the same network, again (⚑ S458f: with the rainbow page in college's place)
    const ids = page === 1 ? R.page1 : R.page2;
    const rs = ids.map((id) => D.results.find((r) => r.id === id)!).filter(Boolean);
    const rel = R.relevance[page === 1 ? 0 : 1];
    rs.forEach((r, i) => {
      const y = b.y + 77 + i * 31;
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(`${rel[i]}%`, b.x + 8, y + 1);
      ui.setFont(ctx, 10, 'bold');
      this.link(ctx, r.title, b.x + 36, y, `web-res:${r.id}`, this.visited.has(r.id));
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText(r.snippet, b.x + 36, y + 11);
      ui.setFont(ctx, 8); ctx.fillStyle = ERA1.greyDark;
      ctx.fillText(`${r.url} - ${R.size} ${r.size} - ${r.date}`, b.x + 36, y + 22);
    });
  }

  /** the directory's path as Yahoo wrote it in 1997: its parts joined by colons, ending in the category's own name */
  private pathText(): string { return [...D.directory.path, D.directory.heading].join(':'); }

  /** ⚑ S198, S458b (job 44 A2; 97-11: Yahoo's "Society and Culture: Religion: Christianity", August 1997, read) — the
   *  directory: the mark and the search (and where it searches), the path as the heading, the categories in two columns
   *  (bold, the count in italics, one NEW!), a rule, the site listings (a bullet, the name, " - " and its note; one "cool"),
   *  and at the foot a one-line text advertisement and the copyright. */
  private drawDir(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const T = D.directory;
    ui.setFont(ctx, 18, 'bold'); ctx.fillStyle = P.engine; ctx.fillText(D.engine, b.x + 8, b.y + 4);
    // the search: an empty field (no typing: the law), Search runs tonight's query, Options is the page's word
    const fx = b.x + 16 + Math.ceil(ctx.measureText(D.engine).width), fy = b.y + 6, fw = 190;
    ui.bevel(ctx, fx, fy, fw, 16, false); ui.px(ctx, fx + 2, fy + 2, fw - 4, 12, ERA1.white);
    ui.button(ctx, fx + fw + 4, fy - 1, 52, 18, D.searchButton, { hover: this.hover === 'web-search' });
    this.hits.push({ x: fx + fw + 4, y: fy - 1, w: 52, h: 18, id: 'web-search' });
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.greyDark; ctx.fillText(T.options, fx + fw + 62, fy + 4);
    // where it searches: two radios, the first chosen
    // a period radio button, drawn round in pixels: the dark rim above, the light rim below, a white well, the dot
    const RADIO = ['..####..', '.#....#.', '#......#', '#......#', '#......#', '#......#', '.%....%.', '..%%%%..'];
    const radio = (x: number, y: number, on: boolean): void => {
      ui.px(ctx, x + 1, y + 1, 6, 6, ERA1.white); ui.px(ctx, x + 2, y, 4, 8, ERA1.white); ui.px(ctx, x, y + 2, 8, 4, ERA1.white);
      RADIO.forEach((row, j) => [...row].forEach((ch, k) => { if (ch !== '.') ui.px(ctx, x + k, y + j, 1, 1, ch === '#' ? ERA1.grey : ERA1.silver); }));
      if (on) { ui.px(ctx, x + 3, y + 2, 2, 4, ERA1.black); ui.px(ctx, x + 2, y + 3, 4, 2, ERA1.black); }
    };
    const ry = b.y + 27;
    ui.setFont(ctx, 9);
    radio(fx, ry + 1, true); ctx.fillStyle = ERA1.black; ctx.fillText(T.searchAll, fx + 12, ry);
    const ix = fx + 24 + Math.ceil(ctx.measureText(T.searchAll).width);
    radio(ix, ry + 1, false); ctx.fillStyle = ERA1.black; ctx.fillText(`${T.searchIn} `, ix + 12, ry);
    const inW = Math.ceil(ctx.measureText(`${T.searchIn} `).width);
    ui.setFont(ctx, 9, 'bold'); ctx.fillStyle = ERA1.black; ctx.fillText(T.heading, ix + 12 + inW, ry);
    // the heading IS the path: Top (home) live, the rest as Yahoo set them, bold, one size up
    ui.setFont(ctx, 12, 'bold');
    let x = b.x + 8;
    const hy = b.y + 44;
    [...T.path, T.heading].forEach((p, i, all) => {
      if (i === 0) { this.link(ctx, p, x, hy, 'web-home'); x += ctx.measureText(p).width; }
      else { ctx.fillStyle = ERA1.black; ctx.fillText(p, x, hy); x += ctx.measureText(p).width; }
      if (i < all.length - 1) { ctx.fillStyle = ERA1.black; ctx.fillText(':', x, hy); x += ctx.measureText(':').width; }
    });
    ui.px(ctx, b.x + 8, b.y + 62, b.w - 16, 1, ERA1.grey);
    // the categories: two columns, bold, the count in italics
    T.categories.forEach((c, i) => {
      const cx = b.x + 20 + (i % 2) * 230, cy = b.y + 69 + Math.floor(i / 2) * 15;
      ui.setFont(ctx, 10, 'bold');
      this.link(ctx, c.name, cx, cy, `web-res:${c.page}`, this.visited.has(c.page));
      let ex = cx + ctx.measureText(c.name).width + 3;
      ui.setFont(ctx, 10, 'italic'); ctx.fillStyle = ERA1.black; ctx.fillText(`(${c.n})`, ex, cy);
      ex += ctx.measureText(`(${c.n})`).width + 5;
      if (c.name === T.newCategory) this.newMark(ctx, ex, cy);
    });
    const sy = b.y + 69 + Math.ceil(T.categories.length / 2) * 15 + 4;
    ui.px(ctx, b.x + 8, sy, b.w - 16, 1, ERA1.grey);
    // the site listings: a bullet, the name, " - " and its note on the same line
    D.list.members.filter((m) => m.page).slice(0, 8).forEach((m, i) => {
      const y = sy + 7 + i * 13;
      ui.px(ctx, b.x + 14, y + 4, 3, 3, ERA1.black);
      ui.setFont(ctx, 10);
      this.link(ctx, m.name, b.x + 22, y, `web-res:${m.page}`, this.visited.has(m.page!));
      let nx = b.x + 22 + ctx.measureText(m.name).width;
      if (m.page === T.coolSite) { this.coolMark(ctx, nx + 4, y); nx += 26; }
      ctx.fillStyle = ERA1.black; ctx.fillText(` - ${m.note}`, nx, y);
    });
    // the foot: one text advertisement, the copyright
    const fy2 = sy + 7 + 8 * 13 + 4;
    ui.px(ctx, b.x + 8, fy2, b.w - 16, 1, ERA1.silver);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.black;
    ctx.fillText(T.textAd, b.x + Math.round((b.w - ctx.measureText(T.textAd).width) / 2), fy2 + 5);
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.greyDark;
    ctx.fillText(T.copyright, b.x + Math.round((b.w - ctx.measureText(T.copyright).width) / 2), fy2 + 18);
  }

  /** the period's small "new" picture beside a fresh category (Yahoo's 28 × 11 GIF): red letters on yellow */
  private newMark(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ui.px(ctx, x, y, 26, 11, P.construction); ui.px(ctx, x, y + 10, 26, 1, ERA1.warnDark);
    ui.setFont(ctx, 8, 'bold'); ctx.fillStyle = ERA1.warn;
    const t = D.styles.geo.new; ctx.fillText(t, x + Math.round((26 - ctx.measureText(t).width) / 2), y + 1);
  }
  /** the period's "cool" picture beside a site (Yahoo's sunglasses): two dark lenses on a bar */
  private coolMark(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ui.px(ctx, x, y + 2, 1, 2, ERA1.black); ui.px(ctx, x + 19, y + 2, 1, 2, ERA1.black);        // the arms
    ui.px(ctx, x + 1, y + 3, 18, 1, ERA1.black);                                                  // the bar
    ui.px(ctx, x + 2, y + 4, 7, 3, ERA1.black); ui.px(ctx, x + 3, y + 7, 5, 1, ERA1.black);       // a lens, rounded below
    ui.px(ctx, x + 11, y + 4, 7, 3, ERA1.black); ui.px(ctx, x + 12, y + 7, 5, 1, ERA1.black);
    ui.px(ctx, x + 3, y + 4, 2, 1, ERA1.titleBlue); ui.px(ctx, x + 12, y + 4, 2, 1, ERA1.titleBlue);   // the shine
  }

  /** the ring's list of member sites — the network's scale, seen */
  private drawList(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const L = D.list;
    this.heading(ctx, b, L.heading, 18);
    ui.setFont(ctx, 9); ctx.fillStyle = P.dim;
    ctx.fillText(L.sub, b.x + Math.round((b.w - ctx.measureText(L.sub).width) / 2), b.y + 32);
    L.members.forEach((m, i) => {
      const y = b.y + 50 + i * 17;   // S343: clear of the subtitle
      ui.setFont(ctx, 10);
      if (m.page) this.link(ctx, m.name, b.x + 30, y, `web-res:${m.page}`, this.visited.has(m.page));
      else {
        ctx.fillStyle = ERA1.grey; ctx.fillText(m.name, b.x + 30, y);
        ui.setFont(ctx, 8);
        const t = D.constructionMark, tw = ctx.measureText(t).width + 8;
        ui.px(ctx, b.x + b.w - 30 - tw, y - 1, tw, 12, P.construction);
        ctx.fillStyle = ERA1.black; ctx.fillText(t, b.x + b.w - 26 - tw, y + 1);
      }
      ui.setFont(ctx, 9); ctx.fillStyle = P.dim;
      ctx.fillText(m.note, b.x + 220, y);
    });
    this.ringBar(ctx, b);
  }

  /** ⚑ S343 / T38 — every page in one of three period grammars, with room between its parts */
  /**
   * ⚑ S474 — the embedded player of a 1997 page: a grey console with ► and ■ (S483: the player's state sunk, only the other key live), and the
   * file's name (with ♫ while the music sounds). `full`: centred
   * on `x` with "now playing:" before the name (the testimony page); else from `x`, the name alone after the ♫ (the portal's corner).
   */
  private drawMidi(ctx: CanvasRenderingContext2D, x: number, y: number, full: boolean, maxRight = Infinity): void {
    const M = D.midi as { file: string; nowPlaying: string; stopped: string };
    const playing = this.midiPlaying && !this.midiStopped;
    withFace('ui', () => this.drawMidiIn(ctx, x, y, full, maxRight, M, playing));   // the plugin's console is the OS's, not the page's
  }
  private drawMidiIn(ctx: CanvasRenderingContext2D, x: number, y: number, full: boolean, maxRight: number,
    M: { file: string; nowPlaying: string; stopped: string }, playing: boolean): void {
    ui.setFont(ctx, 8);
    // ⚑ S483: "stopped:" only when its ■ stopped it; on but silent (another sound holds the channel), the name alone
    const on = !this.midiStopped;
    const label = playing ? (full ? `♫ ${M.nowPlaying} ${M.file}` : `♫ ${M.file}`) : (full && !on ? `${M.stopped} ${M.file}` : M.file);
    const bw = 26, gap = 4;
    // where the name would run into what stands beside it (the portal's counter, larger in the headset), the bar stands alone
    const lw0 = Math.ceil(ctx.measureText(label).width), named = (full ? 0 : x) + bw + gap + lw0 <= maxRight || full;
    const lw = named ? lw0 : 0, total = bw + (named ? gap + lw : 0);
    const x0 = full ? Math.round(x - total / 2) : x;
    ui.px(ctx, x0, y, bw, 13, ERA1.silver); ui.bevel(ctx, x0, y, bw, 13, false);
    // ⚑ S483: the keys show the player's own state, and only the raised one takes a press. While another sound holds the channel
    // (Release Work '97, the kit's tape) the music is silent but the player is still on: ► stays sunk, so no press lands on a key
    // that would change nothing (the walk at 629af572 pressed a raised ► twelve times there).
    const key = (kx: number, id: string, down: boolean, glyph: 'play' | 'stop'): void => {
      ui.bevel(ctx, kx, y + 1, 12, 11, down);
      if (glyph === 'play') for (let i = 0; i < 4; i++) ui.px(ctx, kx + 4 + i, y + 2 + i, 1, 7 - 2 * i, ERA1.black);
      else ui.px(ctx, kx + 4, y + 4, 5, 5, ERA1.black);
      if (!down) this.hits.push({ x: kx, y: y + 1, w: 12, h: 11, id });
    };
    key(x0 + 1, 'web-midi-play', on, 'play');
    key(x0 + 13, 'web-midi-stop', !on, 'stop');
    if (named) { ctx.fillStyle = P.dim; ctx.fillText(label, x0 + bw + gap, y + 2); }
  }

  /**
   * ⚑ S478 (UiB job 44 Part D item 9; RESEARCH_MOODBOARDS_1997_2003 §7 item 9; SOURCES_1997_WEB §4.4: a documented $99 set of CDs and a
   * book "for parents of homosexual children", 2000–04) — THE PARENTS' MARKET: one small advertisement at the foot of A Letter to
   * Parents, the page written to them, in the period's manner (a framed box, its AD tag). Invented and generic: "8 tapes + workbook for
   * parents". Not a control (nothing to order). s1_browser.json `parentsAd`.
   */
  private drawParentsAd(ctx: CanvasRenderingContext2D, cx: number, y: number): void {
    const A = D.parentsAd as { title: string; line: string; tag: string };
    const w = 236, h = 38, x = Math.round(cx - w / 2);
    ui.px(ctx, x, y, w, h, ERA1.navy); ui.px(ctx, x + 2, y + 2, w - 4, h - 4, ERA1.white);
    ui.px(ctx, x + 2, y + 2, 26, h - 4, ERA1.olive);   // the cassette's edge, in the box's colour
    for (let i = 0; i < 4; i++) ui.px(ctx, x + 6, y + 6 + i * 7, 18, 4, ERA1.silver);
    ui.setFont(ctx, 9, 'bold'); ctx.fillStyle = ERA1.navy; ctx.fillText(A.title, x + 34, y + 6);
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.black; ctx.fillText(A.line, x + 34, y + 21);
    ui.setFont(ctx, 7); ui.px(ctx, x + w - 17, y + 2, 15, 9, ERA1.silver); ctx.fillStyle = ERA1.black; ctx.fillText(A.tag, x + w - 15, y + 2);
  }

  /** ⚑ S479 — the college's mailer: one button; once pressed, what it says it did */
  private drawMailer(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, y: number, K: { dim: string }): void {
    const M = D.mailer as { button: string; sent: string };
    if (this.mailerSent) { ui.setFont(ctx, 9); ctx.fillStyle = K.dim; ctx.fillText(M.sent, b.x + 30, y + 3); return; }
    ui.setFont(ctx, 9);
    const w = Math.ceil(ctx.measureText(M.button).width) + 20;
    ui.button(ctx, b.x + 30, y, w, 17, M.button, { hover: this.hover === 'web-mailer' });
    this.hits.push({ x: b.x + 30, y, w, h: 17, id: 'web-mailer' });
  }
  /** ⚑ S479 / S490 — the camp's TV spot in its box: the download offered, the loading band, the movie (its last frame stays); the
   *  plugin's bar (► / ❚❚, the movie's line, its name); the spoken line under the bar (s1_browser.json `spot.captions`, timed to the voice) */
  private drawSpotBox(ctx: CanvasRenderingContext2D, x: number, y: number, K: { text: string; dim: string }): void {
    const T = D.spot as { link: string; file: string; loading: string; captions: Array<{ at: number; end: number; text: string }> };
    const w = 160, h = 120;
    ui.px(ctx, x - 1, y - 1, w + 2, h + 2, ERA1.black);
    const fr = this.spotFrame;
    if (fr && this.spotShown && this.spotLoading === null) {
      // ⚑ S492b — the film is 640 × 480 now (his notes: "a less pixelated version for the experience"; "go with 360p or even 480p,
      //   we want to see it"): drawn pixel-exact where the canvas puts a whole number of its pixels to one of the film's (×1 in a
      //   headset: the box is 640 canvas pixels across), smoothed where it does not (×0.75 on a computer and a phone, drawn smaller);
      //   no Cinepak: the 1997 look is the drawing, its colours and the plugin's box
      const fw = (fr as HTMLVideoElement).videoWidth || w, k = ctx.getTransform().a * w / fw;
      const sm = ctx.imageSmoothingEnabled, sq = ctx.imageSmoothingQuality;
      ctx.imageSmoothingEnabled = Math.abs(k - Math.round(k)) > 0.01; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(fr, x, y, w, h);
      ctx.imageSmoothingEnabled = sm; ctx.imageSmoothingQuality = sq;
    } else {
      ui.px(ctx, x, y, w, h, ERA1.greyDark);
      withFace('ui', () => {
        ui.setFont(ctx, 8); ctx.fillStyle = ERA1.white;
        if (this.spotLoading !== null) {   // the plugin fetching the movie: a band that fills
          const lw = ctx.measureText(T.loading).width; ctx.fillText(T.loading, x + Math.round((w - lw) / 2), y + 46);
          ui.bevel(ctx, x + 20, y + 60, w - 40, 11, true);
          ui.px(ctx, x + 22, y + 62, Math.round((w - 44) * Math.max(0, Math.min(1, this.spotLoading))), 7, ERA1.navy);
        } else {   // the download, offered in the box
          ui.wrapText(ctx, T.link, w - 16).slice(0, 2).forEach((ln, i) => { const lw = ctx.measureText(ln).width; ctx.fillText(ln, x + Math.round((w - lw) / 2), y + 48 + i * 12); });
          for (let i = 0; i < 6; i++) ui.px(ctx, x + 75 + i, y + 76 + i, 1, 14 - 2 * i, ERA1.white);   // a large ►
        }
      });
    }
    this.hits.push({ x, y, w, h, id: 'web-spot' });
    withFace('ui', () => {
      const by = y + h + 1;
      ui.px(ctx, x - 1, by, w + 2, 15, ERA1.silver); ui.bevel(ctx, x - 1, by, w + 2, 15, false);
      ui.bevel(ctx, x + 1, by + 2, 14, 11, this.spotPlaying);
      if (this.spotPlaying) { ui.px(ctx, x + 5, by + 4, 2, 7, ERA1.black); ui.px(ctx, x + 9, by + 4, 2, 7, ERA1.black); }
      else for (let i = 0; i < 4; i++) ui.px(ctx, x + 5 + i, by + 4 + i, 1, 7 - 2 * i, ERA1.black);
      this.hits.push({ x: x + 1, y: by + 2, w: 14, h: 11, id: 'web-spot' });
      // the movie's name at the bar's right end, measured (a headset draws it larger); the line takes the room that is left
      ui.setFont(ctx, 8); const fx = x + w - 3 - Math.ceil(ctx.measureText(T.file).width);
      const lx = x + 21, lw = Math.max(30, fx - 8 - lx);
      ui.px(ctx, lx, by + 7, lw, 1, ERA1.greyDark);
      ui.px(ctx, lx + Math.round(lw * Math.max(0, Math.min(1, this.spotProgress))) - 2, by + 4, 5, 7, ERA1.navy);
      ctx.fillStyle = ERA1.black; ctx.fillText(T.file, fx, by + 3);
    });
    // the spoken line, under the bar, while it is said
    const cap = this.spotShown && this.spotLoading === null ? T.captions.find((c) => this.spotTime >= c.at && this.spotTime < c.end) : undefined;
    if (cap) {
      ui.setFont(ctx, 8); ctx.fillStyle = K.text;
      ui.wrapText(ctx, cap.text, w).slice(0, 2).forEach((ln, i) => { const lw = ctx.measureText(ln).width; ctx.fillText(ln, x + Math.round((w - lw) / 2), y + h + 19 + i * 10); });
    }
  }

  private drawPage(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, id: PageId): void {
    const pg = D.pages[id] as PageDef;
    const style: Style = pg.style === 'ring' || pg.style === 'dir' ? pg.style : 'geo';
    const K = INK[style], S = D.styles;
    this.pageBackground(ctx, b, style);
    // the heading, in the page's own manner
    const left = style === 'dir';
    const hx = this.heading(ctx, b, pg.heading, style === 'dir' ? 18 : 22, K, left);
    ui.setFont(ctx, style === 'dir' ? 18 : 22);
    const hw = ctx.measureText(pg.heading).width;
    if (style === 'geo' && pg.badge) this.newBurst(ctx, hx + hw + 10, b.y + 4, S.geo.new);
    if (style === 'ring') { this.ringLogo(ctx, hx - 34, b.y + 6); this.ringLogo(ctx, hx + hw + 8, b.y + 6); }
    let top = b.y + 36;
    if (pg.logo === 'walkout') { this.walkOutLogo(ctx, b.x + Math.round(b.w / 2) - 28, b.y + 34); top += 34; }
    if (pg.byline) {
      ui.setFont(ctx, 9); ctx.fillStyle = K.dim;
      ctx.fillText(pg.byline, left ? b.x + 24 : b.x + Math.round((b.w - ctx.measureText(pg.byline).width) / 2), top - 2);
      top += 12;
    }
    if (pg.rule === 'rainbow') { /* the rainbow rule sits under the promise line (below) */ }
    else if (style === 'geo') this.beadRule(ctx, b.x + 40, top, b.w - 80);
    else ui.px(ctx, b.x + 20, top, b.w - 40, 1, style === 'ring' ? P.ringHeading : P.dirEdge);
    // the links block at the foot: the channel (every page), the game (the Root page), then the dossier mark and the ring
    const links: Array<[string, string]> = [[D.join, 'web-join']];
    if (id === 'root') links.push([fixes.rootLink, 'web-rootcause']);
    if (pg.link) links.push([pg.link.text, `web-res:${pg.link.to}`]);
    const linksY = b.y + b.h - 62 - links.length * 17;
    const midi = id === 'testimony';   // S474: the testimony page's player, under its words
    const parentsAd = id === 'parents';   // S478: the parents' market, under the letter
    const mailer = id === 'college', spot = id === 'weekend';   // S479: the mailer's button; the camp's TV spot
    const room = linksY - (top + 10) - (pg.counter ? 22 : 0) - (midi ? 24 : 0) - (parentsAd ? 44 : 0) - (mailer ? 24 : 0) - 4;   // S490: the spot sits beside the words, not under them
    const step = Math.max(12, Math.min(16, Math.floor(room / Math.max(1, pg.lines.length))));
    ui.setFont(ctx, 10);
    let y = top + 10;
    pg.lines.forEach((l, k) => {
      if (style === 'dir' && l.includes(' · ') && l === l.toUpperCase()) this.cellRow(ctx, b.x + 30, y - 2, l.split(' · '), step);
      else {
        ctx.fillStyle = K.text;
        const lx = spot ? b.x + 22 : style === 'geo' ? b.x + Math.round((b.w - ctx.measureText(l).width) / 2) : b.x + 30;   // S490: the camp's words in the left column
        ctx.fillText(l, lx, y);
      }
      // ⚑ S458f — the rainbow rule, under the promise line, as the page's models drew it
      if (pg.rule === 'rainbow' && k === (pg.rainbowAfter ?? 0)) this.rainbowRule(ctx, b.x + 20, y + 15, b.w - 40);
      y += step;
    });
    if (midi) { this.drawMidi(ctx, b.x + Math.round(b.w / 2), y + 2, true); y += 24; }
    if (parentsAd) { this.drawParentsAd(ctx, b.x + Math.round(b.w / 2), y + 2); y += 44; }
    if (mailer) { this.drawMailer(ctx, b, y + 2, K); y += 24; }
    if (spot) this.drawSpotBox(ctx, b.x + b.w - 22 - 160, top + 6, K);   // S490: the movie on the right, at its real size
    if (pg.counter) {
      ui.setFont(ctx, 9);
      const w = ctx.measureText(D.counter).width + 12, cx = b.x + Math.round((b.w - w) / 2);
      ui.px(ctx, cx, y, w, 16, style === 'dir' ? P.dirCell : P.counterBg);
      ctx.fillStyle = K.text; ctx.fillText(D.counter, cx + 6, y + 4);
    }
    ui.setFont(ctx, 10);
    links.forEach(([t, lid], i) => {
      const tw = ctx.measureText(t).width;
      this.link(ctx, t, spot ? b.x + 22 : b.x + Math.round((b.w - tw) / 2), linksY + i * 17, lid, false, K);   // S490: under the words, clear of the movie
    });
    // the period's own small print, and the second reading: the practice this page is a trace of
    ui.setFont(ctx, 8); ctx.fillStyle = K.dim;
    const small = style === 'geo' ? `${S.geo.guestbook}   ·   ${S.geo.bestViewed}` : style === 'dir' ? S.dir.updated : `${S.ring.member} ${D.ringBar.name}`;
    ctx.fillText(small, b.x + Math.round((b.w - ctx.measureText(small).width) / 2), b.y + b.h - 62);
    const pr = pg.practice ? practiceOf(pg.practice) : undefined;
    if (pr) {
      const t = fixes.dossier.replace('{item}', pg.practice === 'profile' ? fixes.questionnaire : pr.title.toLowerCase());
      ctx.fillStyle = K.dim;
      ui.wrapText(ctx, t, b.w - 48).slice(0, 1).forEach((ln) => ctx.fillText(ln, b.x + 24, b.y + b.h - 51));
    }
    this.ringBar(ctx, b, style);
  }

  private pageBackground(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, style: Style): void {
    if (style === 'geo') {
      ui.px(ctx, b.x, b.y, b.w, b.h, P.geoBg);
      for (let y = 4; y < b.h; y += 16) for (let x = (y / 16) % 2 ? 12 : 4; x < b.w; x += 16) { ui.px(ctx, b.x + x, b.y + y, 2, 2, P.geoTile); ui.px(ctx, b.x + x + 2, b.y + y + 2, 1, 1, P.geoTile); }
    } else if (style === 'ring') {
      ui.px(ctx, b.x, b.y, b.w, b.h, P.ringBg);
      for (let i = 0; i < 70; i++) { const sx = (i * 97 + 13) % b.w, sy = (i * 53 + 7) % b.h; ui.px(ctx, b.x + sx, b.y + sy, 1, 1, i % 5 ? ERA1.grey : ERA1.white); }
    } else ui.px(ctx, b.x, b.y, b.w, b.h, ERA1.white);
  }
  /** ⚑ S458f — the period's rainbow bar GIF: thin, red to violet in hard steps, from the palette's own colours (RAINBOW97) */
  private rainbowRule(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
    const n = RAINBOW97.length;
    for (let k = 0; k < n; k++) {
      const x0 = x + Math.round((k * w) / n), x1 = x + Math.round(((k + 1) * w) / n);
      ui.px(ctx, x0, y, x1 - x0, 4, RAINBOW97[k]);
    }
  }
  /** ⚑ S458f — Walk-Out Day's logo, drawn by the piece: a dark door, and footprints walking out of it */
  private walkOutLogo(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ui.px(ctx, x, y, 16, 26, P.ringPanel); ui.px(ctx, x, y, 16, 1, P.ringHeading); ui.px(ctx, x, y, 1, 26, P.ringHeading); ui.px(ctx, x + 15, y, 1, 26, P.ringHeading);
    ui.px(ctx, x + 12, y + 13, 2, 2, P.ringHeading);   // the handle
    // a footprint walking right: the sole ahead, the heel behind it, left and right feet in turn
    const step = (sx: number, sy: number): void => {
      ui.px(ctx, sx + 3, sy, 4, 3, P.ringText); ui.px(ctx, sx + 4, sy - 1, 2, 1, P.ringText); ui.px(ctx, sx, sy + 1, 2, 2, P.ringText);
    };
    [[19, 20], [26, 15], [34, 20], [41, 15], [49, 20], [56, 15]].forEach(([dx, dy]) => step(x + dx, y + dy));
  }
  private beadRule(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
    for (let i = 0, k = 0; i < w - 4; i += 6, k++) { const c = P.geoBeads[k % P.geoBeads.length]; ui.px(ctx, x + i + 1, y - 2, 3, 5, c); ui.px(ctx, x + i, y - 1, 5, 3, c); }
  }
  /** the period's NEW! burst, an eight-point star of pixels */
  private newBurst(ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void {
    ui.px(ctx, x + 2, y + 4, 28, 12, P.construction); ui.px(ctx, x + 6, y, 20, 20, P.construction);
    ui.px(ctx, x, y + 8, 32, 4, P.construction); ui.px(ctx, x + 14, y - 3, 4, 26, P.construction);
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.warn; ctx.fillText(text, x + 5, y + 6);
  }
  /** the ring's mark: three linked rings */
  private ringLogo(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const ring = (cx: number, cy: number, col: string): void => {
      ui.px(ctx, cx - 3, cy - 6, 6, 2, col); ui.px(ctx, cx - 3, cy + 4, 6, 2, col);
      ui.px(ctx, cx - 6, cy - 3, 2, 6, col); ui.px(ctx, cx + 4, cy - 3, 2, 6, col);
      ui.px(ctx, cx - 5, cy - 5, 2, 2, col); ui.px(ctx, cx + 3, cy - 5, 2, 2, col); ui.px(ctx, cx - 5, cy + 3, 2, 2, col); ui.px(ctx, cx + 3, cy + 3, 2, 2, col);
    };
    ring(x + 6, y + 7, P.ringText); ring(x + 14, y + 7, P.ringLink); ring(x + 22, y + 7, P.ringHeading);
  }
  /** a directory's table row: one bordered cell per entry */
  private cellRow(ctx: CanvasRenderingContext2D, x: number, y: number, cells: string[], h: number): void {
    ui.setFont(ctx, 9);
    let cx = x;
    for (const t of cells) {
      const w = Math.ceil(ctx.measureText(t).width) + 10;
      ui.px(ctx, cx, y, w, h - 1, P.dirEdge); ui.px(ctx, cx + 1, y + 1, w - 2, h - 3, P.dirCell);
      ctx.fillStyle = P.link; ctx.fillText(t, cx + 5, y + 2);
      cx += w + 2;
    }
    ui.setFont(ctx, 10);
  }

  /** the ring's bar, on every page */
  private ringBar(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, style: Style = 'geo'): void {
    const ry = b.y + b.h - 38;
    const dark = style === 'ring';
    ui.px(ctx, b.x + 20, ry, b.w - 40, 32, dark ? P.ringHeading : P.dirEdge);
    ui.px(ctx, b.x + 21, ry + 1, b.w - 42, 30, dark ? P.ringPanel : P.ringBar);
    ui.setFont(ctx, 9);
    ctx.fillStyle = dark ? P.ringText : P.ringInk;
    const name = D.ringBar.name;
    ctx.fillText(name, b.x + Math.round((b.w - ctx.measureText(name).width) / 2), ry + 3);
    const items: Array<[string, string]> = [[D.ringBar.prev, 'prev'], [D.ringBar.random, 'random'], [D.ringBar.list, 'list'], [D.ringBar.next, 'next']];
    const slot = (b.w - 40) / items.length;
    items.forEach(([t, k], i) => {
      const tw = ctx.measureText(t).width;
      this.link(ctx, t, b.x + 20 + i * slot + Math.round((slot - tw) / 2), ry + 17, `web-ring:${k}`, false, dark ? INK.ring : P);
    });
  }
}

/** the picture on each toolbar button, drawn in pixels (grey when the button is dead) */
export function drawWeb1997Icon(ctx: CanvasRenderingContext2D, k: string, x: number, y: number, live: boolean): void {
  const c = live ? P.iconInk : ERA1.grey;
  const r = (dx: number, dy: number, w: number, h: number) => ui.px(ctx, x + dx, y + dy, w, h, c);
  if (k === 'back') { for (let i = 0; i < 5; i++) r(4 - i, 5 - i, 1, 1 + i * 2); r(5, 4, 6, 3); }
  else if (k === 'fwd') { for (let i = 0; i < 5; i++) r(7 + i, 5 - i, 1, 1 + i * 2); r(1, 4, 6, 3); }
  else if (k === 'reload') { r(2, 2, 8, 2); r(2, 2, 2, 8); r(2, 8, 8, 2); r(8, 5, 2, 5); r(9, 1, 3, 3); }
  else if (k === 'home') { for (let i = 0; i < 5; i++) r(5 - i, i, 2 + i * 2, 1); r(2, 5, 8, 5); ui.px(ctx, x + 5, y + 7, 2, 3, P.logoBg); }
  else if (k === 'search') { r(2, 1, 6, 2); r(1, 2, 2, 5); r(7, 2, 2, 5); r(2, 7, 6, 2); r(8, 8, 3, 3); }
  else { r(2, 0, 8, 4); r(0, 4, 12, 5); r(2, 9, 8, 2); }
}
