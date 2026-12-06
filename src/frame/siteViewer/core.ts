/**
 * ⚑ S291 — THE SITE VIEWER, ITS CORE. The four era websites (public/sites/) drawn on a canvas inside the piece, so the
 * same window can hang over the browser's 3D view AND in front of the head in a headset (DOM cannot be shown there, and an
 * iframe would be a page inside the piece). One state machine, one renderer, two mounts (domMount.ts, xrMount.ts).
 *
 * It owns: which year (or the hub of four doors), which tab, how far it is scrolled, what is hovered, and the press
 * resolver. It owns NO storage and makes NO request: images are the project's own static files (public/library,
 * public/assets/close), loaded like every other picture in the piece. Links to other sites are SHOWN as text with their
 * address; a press hands them to the host, which opens a tab in the browser and only notes the address in a headset.
 * It draws only when something changed (scroll, tab, hover, an image arriving); the mount uploads the texture then.
 */
import { MODEL, YEARS, type Block, type TabId } from './model';
import { FILM, SKINS, isMachineView, type View, type Year } from './skins';
import { drawMachinePage, ReceiptPrint, LexiconPage, MACHINE_COPY } from './machine';
import lexStrings from '../../../data/strings/lexicon.json';
import { TAPES, cueAt, marginAt, tapeOfFile } from '../../narrative/teachingTapes';
import { FILM_BAND_K, SKIP_SECONDS, TYPE, barGeo, layoutDoc, type Doc, type DocHit, type Op, type PlayerKind, type Rect, wrap } from './layout';
import type { FilmState } from './audio';
import { drawScrollbar, drawSiteHeader, drawStatus, drawWindow, roundRect, SCROLL_W, type DrawEnv, type Hit } from './frame';
import { siteViewerBus } from './bus';
import { xrOutline } from '../xrTargets';

export interface ViewerHost {
  /** a browser can open a new tab with the page version; a headset cannot */
  canOpenPage: boolean;
  close(): void;
  minimise(): void;
  /** a press on an outside source: the browser opens a tab, the headset only notes the address */
  openUrl(url: string): void;
  /** a press on a page of this site's own (relative path from the app root) */
  openPage(path: string): void;
  /** ⚑ S448 — a track is a player as a film is (audio.ts `viewerAudio`) */
  audio: PlayerApi & { playing(): string | null };
  /** ⚑ S371 — the one film (audio.ts `viewerFilm`): its pictures are drawn by the window itself */
  film: FilmApi;
  /** ⚑ S371 — the headset: the mount draws a loaded film's rect on a plane of its own (so only that rect is uploaded
   *  while it plays), and the window leaves that rect clear for it */
  filmLayer?: boolean;
  /** something changed that the mount must redraw (an image arrived, audio ended) */
  changed(): void;
  /** ⚑ S422 (C-8) — the headset: the window's own control under the ray gets the frame's two-line ring (xrTargets.xrOutline) */
  ringHover?: boolean;
}

/** ⚑ S448 — what every player answers (a track's and a film's alike): the one bar drives either */
export interface PlayerApi {
  file(): string | null;
  state(file?: string): FilmState;
  time(): { t: number; dur: number };
  toggle(file: string): void;
  skip(file: string, sec: number): void;
  seek(file: string, frac: number): void;
  stop(): void;
}
export interface FilmApi extends PlayerApi {
  video(): HTMLVideoElement | null;
  hasFrame(): boolean;
}
type FilmOp = Extract<Op, { t: 'film' }>;
/** m:ss */
const clock = (s: number): string => { const n = Math.max(0, Math.floor(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

export type Target = View;

export class ViewerCore {
  view: View = 'hub';
  tab: TabId = 'story';
  scroll = 0;
  hover = '';
  private hits: Hit[] = [];
  private docHits: (DocHit & { sx: number; sy: number })[] = [];
  private vp: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private maxScroll = 0;
  /** ⚑ S467 — the page is longer than the window (the stick has something to scroll) */
  get canScroll(): boolean { return this.maxScroll > 0; }
  private thumb: Rect = { x: 0, y: 0, w: 0, h: 0 };
  /** ⚑ S383 — the scroll track at the last paint (the thumb's range), and a grab in progress: where on the thumb it was taken */
  private track: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private grab: { dy: number } | null = null;
  private doc: Doc | null = null;
  private docKey = '';
  private images = new Map<string, HTMLImageElement>();
  private toast: { text: string; until: number } | null = null;
  /** ⚑ S371 — the film on screen at the last paint (its op, and where it sat in the window), for the partial repaint */
  private filmAt: { op: FilmOp; sx: number; sy: number } | null = null;
  /** debug/review: the last painted size */
  lastSize = { w: 0, h: 0 };
  /** ⚑ S378 — the pages before this one (the machine's page → its Receipt, the Lexicon, the four years; the Lexicon → a
   *  year's words): "Back" in the toolbar returns to them. A fresh open empties it. */
  private history: { view: View; tab: TabId; scroll: number }[] = [];
  /** ⚑ S378 — opened from the Close's computer panel: the window is LambyOS's, its toolbar the machine's three pages */
  private machineMode = false;
  /** ⚑ S378 — the machine's pages' own state: the printout, and the one Lexicon */
  private receipt = new ReceiptPrint();
  readonly lexicon: LexiconPage;
  /** ⚑ S378 — the machine's page's height at the last paint (it scrolls on a short window) */
  private machineH = 0;

  constructor(private host: ViewerHost) {
    this.lexicon = new LexiconPage(() => this.host.changed());
  }

  // ── state ──
  open(target: View): void {
    // ⚑ S372 — a caller may ask for a tab (siteViewerBus.openAt: the Lexicon's link to a year's "The words")
    const want = siteViewerBus.nextTab as TabId | null;
    if (this.view === 'lexicon' && target !== 'lexicon') this.lexicon.stop();
    this.view = target; this.tab = want && target !== 'hub' && !isMachineView(target) && MODEL.tabIds.includes(want) ? want : 'story';
    this.scroll = 0; this.hover = ''; this.doc = null;
    this.leaveFilm();   // S371
    // ⚑ S378 — a fresh open: no pages behind it; the machine's family opens on its first face
    this.history = [];
    // ⚑ S448 (item 6; his "missing … a button to open the machine's page") — at the Close the Lexicon (from its star, the menu)
    //   opens in the machine's window: its toolbar's first tab is the machine's page
    this.machineMode = target === 'machine' || (target === 'lexicon' && siteViewerBus.atClose() && !!siteViewerBus.machine);
    this.enterMachineView(target);
  }
  /** ⚑ S378 — move to another page and keep this one behind "Back" (a page's own button, a Lexicon word's year link) */
  go(target: View): void {
    if (target === this.view) return;
    this.history.push({ view: this.view, tab: this.tab, scroll: this.scroll });
    if (this.history.length > 12) this.history.shift();
    this.switchTo(target);
  }
  /** ⚑ S378 — back to the page before; false when there is none */
  back(): boolean {
    const h = this.history.pop();
    if (!h) return false;
    this.switchTo(h.view, h.tab);
    this.scroll = h.view === 'receipt' ? this.scroll : h.scroll;
    return true;
  }
  get canGoBack(): boolean { return this.history.length > 0; }
  private switchTo(target: View, tab?: TabId): void {
    if (this.view === 'lexicon' && target !== 'lexicon') this.lexicon.stop();
    const want = (tab ?? siteViewerBus.nextTab) as TabId | null;
    this.view = target; this.tab = want && target !== 'hub' && !isMachineView(target) && MODEL.tabIds.includes(want) ? want : 'story';
    this.scroll = 0; this.hover = ''; this.doc = null;
    this.leaveFilm();
    if (target === 'lexicon' && siteViewerBus.atClose() && siteViewerBus.machine) this.machineMode = true;   // S448
    this.enterMachineView(target, tab !== undefined);
  }
  private enterMachineView(target: View, returning = false): void {
    if (target === 'receipt' && !returning) this.receipt.reset();
    if (target === 'lexicon' && !returning) this.lexicon.reset(siteViewerBus.nextTab === 'first' ? 'first' : 'title');   // S381
  }
  /** ⚑ S378 — the window closed: a word's sound stops with it */
  closed(): void { this.lexicon.stop(); }
  /** ⚑ S378 — per frame: the printer's clock; true when the window must repaint */
  tick(dt: number): boolean { return this.view === 'receipt' && this.receipt.tick(dt); }
  setTab(t: TabId): void { if (t === this.tab) return; this.tab = t; this.scroll = 0; this.doc = null; this.leaveFilm(); }
  /** ⚑ S371 — a film belongs to the page it is on: leaving the page (another tab, another year) stops it; a track plays on */
  private leaveFilm(): void { this.filmAt = null; if (this.host.film.file()) this.host.film.stop(); }
  setView(v: View): void {
    if (v === this.view) return;
    // ⚑ S378 — a tab within the machine's window, or a year within the four sites, keeps the pages behind it
    const keep = this.history, mm = this.machineMode;
    this.open(v);
    this.history = keep; this.machineMode = mm || v === 'machine';
  }
  note(text: string, seconds = 9): void { this.toast = { text, until: performance.now() + seconds * 1000 }; }
  /** the page version of what is showing, as a path from the app root */
  pagePath(): string { return this.view === 'hub' || isMachineView(this.view) ? 'sites/index.html' : `sites/${this.view}/index.html`; }
  /** true when a toast has just expired and the mount should repaint once */
  tickToast(now: number): boolean {
    if (this.toast && now > this.toast.until) { this.toast = null; return true; }
    return false;
  }

  // ── content ──
  private blocks(): Block[] {
    const foot: Block[] = [{ k: 'small', t: MODEL.contentNote }, { k: 'small', t: `${MODEL.records} · Updated ${MODEL.updated}` }];
    if (this.view === 'hub') {
      const H = MODEL.hub;
      return [
        { k: 'h2', t: H.title }, { k: 'lede', t: H.lede }, { k: 'h3', t: H.choose }, { k: 'doors', items: H.doors },
        // ⚑ S454 (UiB job 43 Part C 2; his "This need to go to the close website") — the hub's one dossier card, after the doors
        ...(H.card ? [{ k: 'h3' as const, t: H.card.title }, H.card.src] : []),
        { k: 'h3', t: H.alsoTitle },
        { k: 'pagelink', label: H.oldSources, note: H.oldSourcesNote, href: 'sources/index.html' },
        // ⚑ S371 — the sound and film that belong to the whole piece: the opening film, then the music of no one year
        { k: 'h3', t: H.soundTitle }, { k: 'p', t: H.soundLead }, H.film, ...H.sound,
        // ⚑ S448 (item 6; his "should the lexicon be something outside of this, so people can look into it") — the Lexicon on
        //   this site: opened here, in this window, and its own web page beside the four years; then its sources
        { k: 'h3', t: H.lexiconSection }, { k: 'p', t: H.lexiconSectionLead },
        { k: 'viewlink', label: H.lexiconHere, note: H.lexiconHereNote, view: 'lexicon' },
        { k: 'pagelink', label: H.lexiconPage, note: H.lexiconPageNote, href: 'sites/lexicon/index.html' },
        { k: 'h4', t: H.lexiconTitle }, { k: 'p', t: H.lexiconLead }, { k: 'links', items: H.lexiconLinks },
        { k: 'h3', t: H.aboutTitle }, ...H.about.map((t) => ({ k: 'p' as const, t })),
        { k: 'h3', t: H.howTitle }, { k: 'ul', items: H.how.map((t) => ({ t })) },
        ...foot
      ];
    }
    if (isMachineView(this.view)) return foot;   // S378: the machine's pages are drawn by machine.ts, never laid out as a doc
    return [...MODEL.eras[this.view].tabs[this.tab], ...foot];
  }
  private image(src: string): HTMLImageElement {
    let img = this.images.get(src);
    if (!img) {
      img = new Image();
      img.onload = () => this.host.changed();
      img.src = src;   // the project's own static file, relative to the page
      this.images.set(src, img);
    }
    return img;
  }

  // ── drawing ──
  render(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    this.lastSize = { w: W, h: H };
    const skin = SKINS[this.view];
    const hits: Hit[] = [];
    this.hits = hits;
    const env: DrawEnv = { ctx, skin, W, H, hits, hover: this.hover };
    // ⚑ S378 — "Back", first in the toolbar, whenever there is a page behind this one
    const back = this.history.length ? [{ id: 'back', label: `◄ ${MACHINE_COPY.back}`, active: false, tip: MACHINE_COPY.tips.back }] : [];
    if (isMachineView(this.view)) { this.renderMachine(env, back); return; }
    const era = this.view === 'hub' ? null : MODEL.eras[this.view];
    // ⚑ S448 (item 5) — the title bar names the site and the year only; the year's masthead under it carries its heading (the
    //   heading was said twice, in the title and the masthead)
    const title = W < 640 ? (era ? String(this.view) : MODEL.hub.title) : `${MODEL.siteName} — ${era ? this.view : MODEL.hub.title}`;
    const years = [
      ...back,
      { id: 'view:hub', label: 'Four years', active: this.view === 'hub', tip: 'The four websites' },
      ...YEARS.map((y) => ({ id: `view:${y}`, label: y, active: this.view === y, tip: `Open the ${y} website` }))
    ];
    const reg = drawWindow(env, title, years, this.host.canOpenPage, 'Opens the same site as a web page in a new tab');
    const vp0 = drawSiteHeader(env, reg.site, this.view, {
      heading: era?.heading ?? '', tagline: era?.tagline ?? '', siteName: MODEL.siteName, projectLine: MODEL.projectLine,
      tabs: MODEL.tabIds.map((id) => ({ id, label: MODEL.tabs[id], active: id === this.tab })), glance: era?.glance ?? []
    });
    this.vp = vp0;
    const textW = vp0.w - SCROLL_W;
    const key = `${this.view}|${this.tab}|${Math.round(textW)}|${Math.round(vp0.h)}`;
    if (!this.doc || key !== this.docKey) { this.doc = layoutDoc(ctx, this.blocks(), textW, skin, this.host.canOpenPage, true, vp0.h); this.docKey = key; }
    const doc = this.doc;
    this.maxScroll = Math.max(0, doc.h - vp0.h);
    this.scroll = Math.max(0, Math.min(this.maxScroll, Math.round(this.scroll)));

    // the document, clipped to its viewport and moved by the scroll
    ctx.save();
    ctx.beginPath(); ctx.rect(vp0.x, vp0.y, textW, vp0.h); ctx.clip();
    ctx.fillStyle = skin.contentBg; ctx.fillRect(vp0.x, vp0.y, textW, vp0.h);
    ctx.translate(vp0.x, vp0.y - this.scroll);
    const hovered = this.hover.startsWith('d') ? doc.hits.find((h) => h.id === this.hover) : undefined;
    // ⚑ S406 / H1 (his headset run, 20 Nov, the Close's websites: "I cannot see where the arrow is pointing to") — a link, a
    //   door or a play button under the pointer was a 14 % tint of the link colour, which a white page in a headset swallowed:
    //   now a stronger tint and a 2 px line round it, in the site's own link colour
    if (hovered) {
      ctx.fillStyle = skin.link; ctx.globalAlpha = 0.2; ctx.fillRect(hovered.x, hovered.y, hovered.w, hovered.h); ctx.globalAlpha = 1;
      ctx.strokeStyle = skin.link; ctx.lineWidth = 2; ctx.strokeRect(hovered.x - 1, hovered.y - 1, hovered.w + 2, hovered.h + 2);
    }
    const top = this.scroll - 80, bottom = this.scroll + vp0.h + 80;
    this.filmAt = null;
    for (const op of doc.ops) {
      const oh = op.t === 'text' ? op.lh : op.h;
      if (op.y + oh < top || op.y > bottom) continue;
      if (op.t === 'film' && op.y + op.h > this.scroll && op.y < this.scroll + vp0.h) this.filmAt = { op, sx: vp0.x + op.x, sy: vp0.y + op.y - this.scroll };
      this.drawOp(ctx, op, skin.font);
    }
    ctx.restore();
    this.docHits = doc.hits.map((h) => ({ ...h, sx: vp0.x + h.x, sy: vp0.y + h.y - this.scroll }));

    const sb = drawScrollbar(env, vp0, this.scroll, this.maxScroll);
    this.thumb = sb.thumb; this.track = sb.track;

    const hit = this.hover ? [...hits.map((h) => ({ id: h.id, tip: h.tip })), ...doc.hits.map((h) => ({ id: h.id, tip: h.tip }))].find((h) => h.id === this.hover) : undefined;
    const live = this.toast && performance.now() <= this.toast.until ? this.toast.text : '';
    const left = live ? '' : (hit ? hit.tip : this.view === 'hub' ? 'Choose a year.' : MODEL.tabsLabel);
    if (live) this.drawToast(ctx, live, reg.status, skin);
    const pct = this.maxScroll <= 0 ? 'all shown' : `${Math.round((this.scroll / this.maxScroll) * 100)}%`;
    drawStatus(env, reg.status, left, pct);
    this.ringHover(ctx);
  }

  /**
   * ⚑ S378 — THE MACHINE'S WINDOW: LambyOS's own (machine.ts). Its toolbar is Back (when a page is behind) and, opened
   * from the Close's computer panel, the machine's three pages; the Lexicon opened on its own (the menu, the setup, its
   * star) has only Back. No "open as a web page": these pages exist only inside the piece.
   */
  private renderMachine(env: DrawEnv, back: { id: string; label: string; active: boolean; tip: string }[]): void {
    const { ctx } = env;
    const M = MACHINE_COPY;
    const tabs = this.machineMode
      ? (['machine', 'receipt', 'lexicon'] as const).map((v) => ({ id: `view:${v}`, label: env.W < 640 ? (M.tabsShort?.[v] ?? M.tabs[v]) : M.tabs[v], active: this.view === v, tip: M.tips[v === 'machine' ? 'machine' : v] }))
      : [];
    // ⚑ S422 (UiB job 35 Part B, C-5; his headset run of 20 Nov: "we should be able to go back, if you want to, to the
    //   panels") — opened from the Close, the machine's window says how to get back to the panels: a press, never a look
    if (this.machineMode && siteViewerBus.machine) tabs.push({ id: 'm:panels', label: env.W < 640 ? M.panelsShort : M.panels, active: false, tip: M.tips.panels });
    const title = this.machineMode || this.view !== 'lexicon' ? M.windowTitle : (lexStrings as { star: string }).star;
    const items = [...back, ...tabs];
    const reg = drawWindow(env, title, items, false, '');
    // ⚑ S379 — opened on its own (the menu, the setup, its star) the Lexicon has no Back and no tabs: the empty toolbar
    //   strip is given to the page instead of standing there grey
    const site = items.length ? reg.site : { x: reg.site.x, y: reg.toolbar.y, w: reg.site.w, h: reg.site.h + reg.toolbar.h };
    this.docHits = [];
    this.thumb = { x: 0, y: 0, w: 0, h: 0 }; this.track = { x: 0, y: 0, w: 0, h: 0 };
    if (this.view === 'machine') {
      const vp = { x: site.x, y: site.y, w: site.w, h: site.h };
      this.vp = vp;
      this.maxScroll = Math.max(0, this.machineH - vp.h);
      this.scroll = Math.max(0, Math.min(this.maxScroll, Math.round(this.scroll)));
      const inner = this.maxScroll > 0 ? { ...vp, w: vp.w - SCROLL_W } : vp;
      this.machineH = drawMachinePage(env, inner, this.scroll);
      this.maxScroll = Math.max(0, this.machineH - vp.h);
      if (this.maxScroll > 0) { const sb = drawScrollbar(env, vp, this.scroll, this.maxScroll); this.thumb = sb.thumb; this.track = sb.track; }
    } else if (this.view === 'receipt') {
      this.vp = { ...site };
      const r = this.receipt.draw(env, site, this.scroll, SCROLL_W);
      this.maxScroll = this.receipt.maxScroll;
      if (r.wantScroll !== null) this.scroll = r.wantScroll;
      this.scroll = Math.max(0, Math.min(this.maxScroll, Math.round(this.scroll)));
      { const sb = drawScrollbar(env, { x: site.x, y: site.y, w: site.w, h: site.h }, this.scroll, this.maxScroll); this.thumb = sb.thumb; this.track = sb.track; }
    } else {
      this.vp = { ...site };
      this.maxScroll = 0; this.scroll = 0;
      this.lexicon.draw(env, site);
    }
    const hit = this.hover ? this.hits.find((h) => h.id === this.hover) : undefined;
    const live = this.toast && performance.now() <= this.toast.until ? this.toast.text : '';
    if (live) this.drawToast(ctx, live, reg.status, SKINS[this.view]);
    const left = live ? '' : hit?.tip || (this.view === 'machine' ? M.status : this.view === 'receipt' ? (this.receipt.printing ? M.tips.printing : M.tips.printed) : M.tips.lexicon);
    drawStatus(env, reg.status, left, this.view === 'receipt' && this.maxScroll > 0 ? `${Math.round((this.scroll / this.maxScroll) * 100)}%` : '');
    this.ringHover(ctx);
  }

  /**
   * ⚑ S422 (UiB job 35 Part B, C-8; his headset run of 20 Nov at the Close: "the websites are so white … I cannot see where
   * the arrow is pointing to"; "the lexicon … I don't know where I'm pressing") — in the headset the window's own controls
   * (its year tabs, Back, Close, the scrollbar, the machine's buttons) changed by a shade under the ray, which a white page
   * swallowed (the 2016 site's year tabs, photographed in the mock: no visible change). The control under the ray now carries the frame's ring, a dark line
   * round a light one (S406's xrOutline), on any skin. The page's own links keep S406's tint and line; the Lexicon lights its
   * own controls.
   */
  private ringHover(ctx: CanvasRenderingContext2D): void {
    if (!this.host.ringHover || !this.hover || this.hover.startsWith('lx:')) return;
    const h = this.hits.find((q) => q.id === this.hover);
    if (h) xrOutline(ctx, h);
  }

  /** a note (an address to open later, a page that opens outside the headset): wrapped, large, over the foot of the window */
  private drawToast(ctx: CanvasRenderingContext2D, text: string, status: Rect, skin: (typeof SKINS)[View]): void {
    const font = `700 22px ${skin.font}`;
    const lines = wrap(ctx, text, font, status.w - 90);
    const lh = 30, h = lines.length * lh + 28, y = status.y - h - 10, x = status.x + 20, w = status.w - 40;
    ctx.fillStyle = skin.chrome.bar; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = skin.chrome.barInk; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    ctx.font = font; ctx.fillStyle = skin.chrome.barInk; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, x + 20, y + 14 + lh / 2 + i * lh));
  }

  private drawOp(ctx: CanvasRenderingContext2D, op: Op, face: string): void {
    switch (op.t) {
      case 'rect': {
        if (op.r) { roundRect(ctx, op.x, op.y, op.w, op.h, op.r); if (op.fill) { ctx.fillStyle = op.fill; ctx.fill(); } if (op.stroke) { ctx.strokeStyle = op.stroke; ctx.lineWidth = op.lw ?? 1; ctx.stroke(); } }
        else {
          if (op.fill) { ctx.fillStyle = op.fill; ctx.fillRect(op.x, op.y, op.w, op.h); }
          if (op.stroke) { ctx.strokeStyle = op.stroke; ctx.lineWidth = op.lw ?? 1; ctx.strokeRect(op.x + (op.lw ?? 1) / 2, op.y + (op.lw ?? 1) / 2, op.w - (op.lw ?? 1), op.h - (op.lw ?? 1)); }
        }
        return;
      }
      case 'text': {
        ctx.font = op.font; ctx.fillStyle = op.color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(op.s, op.x, op.y + op.lh / 2);
        if (op.u) { const w = ctx.measureText(op.s).width; ctx.fillRect(op.x, op.y + op.lh / 2 + Math.round(op.lh * 0.28), w, 2); }
        return;
      }
      case 'chip': {
        roundRect(ctx, op.x, op.y, op.w, op.h, 4); ctx.fillStyle = op.bg; ctx.fill();
        ctx.font = op.font; ctx.fillStyle = op.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(op.s, op.x + op.w / 2, op.y + op.h / 2 + 1); ctx.textAlign = 'left';
        return;
      }
      case 'img': {
        const img = this.image(op.src);
        if (img.complete && img.naturalWidth > 0) { ctx.drawImage(img, op.x, op.y, op.w, op.h); return; }
        const skin = SKINS[this.view];
        ctx.fillStyle = skin.pageBg; ctx.fillRect(op.x, op.y, op.w, op.h);
        ctx.strokeStyle = skin.rule; ctx.lineWidth = 2; ctx.strokeRect(op.x + 1, op.y + 1, op.w - 2, op.h - 2);
        ctx.font = `18px ${face}`; ctx.fillStyle = skin.dim; ctx.textBaseline = 'middle';
        wrap(ctx, op.alt, `18px ${face}`, op.w - 30).slice(0, 5).forEach((l, i) => ctx.fillText(l, op.x + 15, op.y + 30 + i * 26));
        return;
      }
      case 'bar': { this.paintBar(ctx, op.x, op.y, op.w, op.h, op.kind, op.file); return; }
      case 'btn': {
        // ⚑ S448 — the one in-page control style (the Media tab's index): an outlined pill in the site's link colour, filled
        //   under the pointer
        const skin = SKINS[this.view];
        const on = this.hover === op.id;
        roundRect(ctx, op.x, op.y, op.w, op.h, op.h / 2);
        if (on) { ctx.fillStyle = skin.link; ctx.fill(); }
        ctx.strokeStyle = skin.link; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = op.font; ctx.fillStyle = on ? skin.contentBg : skin.link; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(op.s, op.x + op.w / 2, op.y + op.h / 2 + 1); ctx.textAlign = 'left';
        return;
      }
      case 'film': {
        // in the headset, a film that is loaded is drawn by the mount on its own plane, under this clear rect
        if (this.host.filmLayer && this.host.film.state(op.file) !== 'idle') { ctx.clearRect(op.x, op.y, op.w, op.h); return; }
        this.paintFilm(ctx, op.x, op.y, op);
      }
    }
  }

  /**
   * ⚑ S371 — A FILM'S SCREEN: the picture (the film's current frame, drawn from the hidden video element), and under it
   * (⚑ S448) the one player's bar, a song's too: back, Play / Pause, ahead, the line, the time. Before the first press it is a poster (a round play button and
   * "Play the film"): nothing loads until the press. Paused, the picture stays with the button over it; at the end,
   * "Play again". Drawn at (x, y) in the context's own units, so the window, the browser's per-frame repaint and the
   * headset's film plane all draw the same thing.
   */
  private paintFilm(ctx: CanvasRenderingContext2D, x: number, y: number, op: FilmOp): void {
    const F = this.host.film;
    const st = F.state(op.file);
    const face = SKINS[this.view].font;
    const { w, h, pic, band } = op;
    ctx.fillStyle = FILM.screen; ctx.fillRect(x, y, w, h);
    const v = st !== 'idle' && F.hasFrame() ? F.video() : null;
    if (v) {
      // ⚑ S394 — the frame at its own aspect inside the picture rect (4:3 is pillarboxed), never stretched
      const vw = v.videoWidth || 16, vh = v.videoHeight || 9;
      const dw = Math.min(w, pic * vw / vh), dh = dw * vh / vw;
      ctx.drawImage(v, x + (w - dw) / 2, y + (pic - dh) / 2, dw, dh);
    }
    const cx = x + w / 2, cy = y + pic / 2;
    const word = st === 'idle' ? 'Play the film' : st === 'loading' && !v ? 'Loading the film…' : st === 'paused' ? 'Paused' : st === 'ended' ? 'Play again'
      : st === 'error' ? 'This film cannot play here. It plays on the web page version.' : '';
    if (word) {
      if (v) { ctx.globalAlpha = 0.5; ctx.fillStyle = FILM.screen; ctx.fillRect(x, y, w, pic); ctx.globalAlpha = 1; }
      const icon = st === 'idle' || st === 'paused' || st === 'ended';
      const r = Math.round(pic * 0.13);
      if (icon) {
        ctx.beginPath(); ctx.arc(cx, cy - 18, r, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = FILM.ink; ctx.stroke();
        ctx.fillStyle = FILM.ink; ctx.beginPath();
        ctx.moveTo(cx - r * 0.32, cy - 18 - r * 0.45); ctx.lineTo(cx + r * 0.5, cy - 18); ctx.lineTo(cx - r * 0.32, cy - 18 + r * 0.45); ctx.closePath(); ctx.fill();
      }
      const font = `700 22px ${face}`;
      ctx.font = font; ctx.fillStyle = FILM.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      wrap(ctx, word, font, w - 60).forEach((l, i) => ctx.fillText(l, cx, (icon ? cy + r + 4 : cy) + i * 30));
      ctx.textAlign = 'left';
    }
    // ⚑ S448 — under the picture (and a v4/v5 tape's band), the one player's bar, the same as a song's
    if (band > 0) this.paintBand(ctx, x, y + pic, w, band, op.file, st === 'idle' ? 0 : F.time().t);
    this.paintBar(ctx, x, y + pic + band, w, op.bar, 'film', op.file);
  }

  /** ⚑ S448 — is this control of this player under the pointer? */
  private hoverCtl(file: string, what: 'back' | 'toggle' | 'fwd' | 'line'): boolean {
    if (!this.hover.startsWith('d')) return false;
    const h = this.docHits.find((d) => d.id === this.hover);
    if (!h) return false;
    if (what === 'line') return h.act.type === 'seek' && h.act.file === file;
    return h.act.type === 'ctl' && h.act.file === file && h.act.what === what;
  }

  /**
   * ⚑ S448 (UiB job 43 Part B, item 2) — THE ONE PLAYER'S BAR, for a song and a film alike (layout.ts `barGeo`): black whatever
   * the page (FILM's tokens), three buttons in one style (◄◄ 10 · Play / Pause · 10 ►►; the one under the pointer turns white),
   * the line (filled as far as it has played, a knob at the head; a press goes to that point) and the time, "0:12 / 1:33".
   */
  private paintBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, kind: PlayerKind, file: string): void {
    const api = kind === 'film' ? this.host.film : this.host.audio;
    const st = api.state(file);
    const { t, dur } = st === 'idle' ? { t: 0, dur: 0 } : api.time();
    const skin = SKINS[this.view];
    const g = barGeo(x, y, w, h);
    ctx.fillStyle = FILM.screen; roundRect(ctx, x, y, w, h, 6); ctx.fill();
    const word = `700 ${TYPE.small}px ${skin.font}`;
    const tri = (cx: number, cy: number, dir: 1 | -1, s: number): void => {
      ctx.beginPath(); ctx.moveTo(cx - dir * s * 0.55, cy - s * 0.7); ctx.lineTo(cx + dir * s * 0.55, cy); ctx.lineTo(cx - dir * s * 0.55, cy + s * 0.7); ctx.closePath(); ctx.fill();
    };
    const button = (r: Rect, what: 'back' | 'toggle' | 'fwd', draw: (ink: string) => void): void => {
      const on = this.hoverCtl(file, what);
      roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fillStyle = on ? FILM.ink : FILM.track; ctx.fill();
      draw(on ? FILM.screen : FILM.ink);
    };
    ctx.textBaseline = 'middle';
    // ◄◄ 10 and 10 ►►: two triangles and the seconds, as strokes and text (no font can drop a glyph)
    button(g.back, 'back', (ink) => {
      const cy = g.back.y + g.back.h / 2; ctx.fillStyle = ink;
      tri(g.back.x + 17, cy, -1, 12); tri(g.back.x + 29, cy, -1, 12);
      ctx.font = word; ctx.textAlign = 'left'; ctx.fillText(String(SKIP_SECONDS), g.back.x + 40, cy + 1);
    });
    const playing = st === 'playing' || st === 'loading';
    button(g.toggle, 'toggle', (ink) => {
      const cy = g.toggle.y + g.toggle.h / 2, ix = g.toggle.x + 22; ctx.fillStyle = ink;
      if (playing) { ctx.fillRect(ix - 8, cy - 9, 6, 18); ctx.fillRect(ix + 2, cy - 9, 6, 18); } else tri(ix, cy, 1, 14);
      ctx.font = word; ctx.textAlign = 'left';
      ctx.fillText(playing ? 'Pause' : st === 'ended' ? 'Again' : 'Play', g.toggle.x + 42, cy + 1);
    });
    button(g.fwd, 'fwd', (ink) => {
      const cy = g.fwd.y + g.fwd.h / 2; ctx.fillStyle = ink;
      ctx.font = word; ctx.textAlign = 'left'; ctx.fillText(String(SKIP_SECONDS), g.fwd.x + 12, cy + 1);
      tri(g.fwd.x + g.fwd.w - 29, cy, 1, 12); tri(g.fwd.x + g.fwd.w - 17, cy, 1, 12);
    });
    // the line
    const k = dur > 0 ? Math.max(0, Math.min(1, t / dur)) : 0, L = g.line;
    ctx.fillStyle = FILM.track; ctx.fillRect(L.x, L.y, L.w, L.h);
    ctx.fillStyle = FILM.ink; ctx.fillRect(L.x, L.y, Math.round(L.w * k), L.h);
    ctx.beginPath(); ctx.arc(L.x + L.w * k, L.y + L.h / 2, this.hoverCtl(file, 'line') ? 12 : 9, 0, Math.PI * 2); ctx.fill();
    // the time
    ctx.font = `${TYPE.small}px ${skin.mono}`; ctx.fillStyle = FILM.ink; ctx.textAlign = 'right';
    const time = st === 'error' ? 'cannot play' : st === 'loading' && dur === 0 ? 'loading…' : `${clock(t)} / ${dur > 0 ? clock(dur) : '-:--'}`;
    ctx.fillText(time, g.time.x + g.time.w, g.time.y + g.time.h / 2 + 1);
    ctx.textAlign = 'left';
  }

  /** ⚑ S394 — a teaching tape's live text: the caption (up to 2 lines, centred) and under it the margin line (head dim, text) */
  private paintBand(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, band: number, file: string, t: number): void {
    const id = tapeOfFile(file);
    if (!id) return;
    const tape = TAPES[id];
    const pic = band / FILM_BAND_K;
    const face = SKINS[this.view].font;
    const cap = cueAt(tape, t), mg = marginAt(tape, t);
    const cf = Math.round(pic / 14.4), mf = Math.round(pic / 18.7);
    const pad = 16, cx = x + w / 2, maxW = w - 2 * pad;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    let yy = y + 8;
    if (cap) {
      const font = `700 ${cf}px ${face}`;
      ctx.font = font; ctx.fillStyle = FILM.ink;
      wrap(ctx, cap.text, font, maxW).slice(0, 2).forEach((l, i) => ctx.fillText(l, cx, yy + i * Math.round(cf * 1.25)));
    }
    yy = y + 8 + Math.round(cf * 1.25) * 2 + 6;
    if (mg) {
      const hf = `700 ${mf}px ${face}`, tf = `${mf}px ${face}`;
      ctx.textAlign = 'left';
      ctx.font = hf; const hw = ctx.measureText(mg.head).width;
      ctx.font = tf;
      const rest = mg.text ? ' — ' + mg.text : '';
      const lines = wrap(ctx, mg.head + rest, tf, maxW).slice(0, 2);
      lines.forEach((l, i) => {
        const ly = yy + i * Math.round(mf * 1.25);
        if (i === 0 && l.length >= mg.head.length && l.startsWith(mg.head)) {
          ctx.font = hf; ctx.globalAlpha = 0.65; ctx.fillStyle = FILM.ink; ctx.fillText(mg.head, x + pad, ly); ctx.globalAlpha = 1;
          ctx.font = tf; ctx.fillText(l.slice(mg.head.length), x + pad + hw, ly);
        } else { ctx.font = tf; ctx.fillStyle = FILM.ink; ctx.fillText(l, x + pad, ly); }
      });
    }
    ctx.textAlign = 'left';
  }

  /** ⚑ S371 — the browser's repaint while a film plays: only the film's rect (clipped to the page), never the window */
  paintFilmOnly(ctx: CanvasRenderingContext2D): boolean {
    const f = this.filmAt;
    if (!f) return false;
    ctx.save();
    ctx.beginPath(); ctx.rect(this.vp.x, this.vp.y, this.vp.w - SCROLL_W, this.vp.h); ctx.clip();
    this.paintFilm(ctx, f.sx, f.sy, f.op);
    ctx.restore();
    return true;
  }
  /** ⚑ S371 — the headset's film plane: which film is on screen, and the part of its rect the page shows (logical px
   *  of the window; `top`/`bottom` are the shown span inside the film's own rect), or null */
  filmView(): { file: string; x: number; y: number; w: number; h: number; top: number; bottom: number } | null {
    const f = this.filmAt;
    if (!f) return null;
    const top = Math.max(0, this.vp.y - f.sy), bottom = Math.min(f.op.h, this.vp.y + this.vp.h - f.sy);
    if (bottom - top < 2) return null;
    return { file: f.op.file, x: f.sx, y: f.sy + top, w: f.op.w, h: bottom - top, top, bottom };
  }
  /** ⚑ S371 — draw the shown part of the film's rect onto the headset's film canvas (cw × ch device px) */
  drawFilmInto(ctx: CanvasRenderingContext2D, cw: number, ch: number): boolean {
    const fv = this.filmView();
    if (!fv || !this.filmAt) return false;
    const kx = cw / fv.w, ky = ch / fv.h;
    ctx.setTransform(kx, 0, 0, ky, 0, -fv.top * ky);
    this.paintFilm(ctx, 0, 0, this.filmAt.op);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return true;
  }

  // ── input (logical px of the painted window) ──
  /** returns true when the hover changed (the mount repaints) */
  move(x: number, y: number): boolean {
    const id = this.idAt(x, y);
    if (id === this.hover) return false;
    this.hover = id;
    return true;
  }
  leave(): boolean { if (!this.hover) return false; this.hover = ''; return true; }
  private idAt(x: number, y: number): string {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
    }
    if (this.inDoc(x, y)) for (const h of this.docHits) {
      if (x >= h.sx && x <= h.sx + h.w && y >= h.sy && y <= h.sy + h.h) return h.id;
    }
    return '';
  }
  private inDoc(x: number, y: number): boolean { return !isMachineView(this.view) && x >= this.vp.x && x < this.vp.x + this.vp.w - SCROLL_W && y >= this.vp.y && y <= this.vp.y + this.vp.h; }
  /** is this point over the document (for wheel/drag-scroll)? ⚑ S378: the receipt's paper and a scrolling machine page too */
  overDoc(x: number, y: number): boolean {
    if ((this.view === 'receipt' || (this.view === 'machine' && this.maxScroll > 0)) && x >= this.vp.x && x < this.vp.x + this.vp.w - SCROLL_W && y >= this.vp.y && y <= this.vp.y + this.vp.h) return true;
    return this.inDoc(x, y);
  }
  /** a press; returns whether the window took it (so a headset ray that lands on it never falls through) */
  press(x: number, y: number): boolean {
    const id = this.idAt(x, y);
    if (!id) return false;
    this.act(id, x, y);
    return true;
  }
  private act(id: string, x: number, y: number): void {
    if (id === 'min') { this.host.minimise(); return; }
    if (id === 'close') { this.host.close(); return; }
    // ⚑ S378 — Back; the machine's page's own buttons; the Lexicon's (its Close is Back, or closes a window it opened)
    if (id === 'back') { this.back(); return; }
    if (id.startsWith('m:era:')) { siteViewerBus.machine?.era(id.slice(6) as 'e1' | 'e2' | 'e3' | 'e4'); return; }
    if (id === 'm:again') { siteViewerBus.machine?.again(); return; }
    if (id === 'm:panels') { siteViewerBus.machine?.panels(); return; }   // S422 (C-5)
    if (id === 'm:receipt') { this.go('receipt'); return; }
    if (id === 'm:lexicon') { this.go('lexicon'); return; }
    if (id === 'm:dossier') { this.go('hub'); return; }
    if (id.startsWith('lx:')) {
      const lid = id.slice(3);
      if (!this.lexicon.press(lid) && lid === 'lex-close') { if (!this.back()) this.host.close(); }
      return;
    }
    if (id === 'openpage') { this.host.openPage(this.pagePath()); return; }
    if (id.startsWith('view:')) { this.setView(id.slice(5) as View); return; }
    if (id.startsWith('tab:')) { this.setTab(id.slice(4) as TabId); return; }
    if (id === 'sc:up') { this.scrollBy(-160); return; }
    if (id === 'sc:down') { this.scrollBy(160); return; }
    if (id === 'sc:track') { this.scrollBy(y < this.thumb.y ? -(this.vp.h - 90) : y > this.thumb.y + this.thumb.h ? this.vp.h - 90 : 0); return; }
    const h = this.docHits.find((d) => d.id === id);
    if (!h) return;
    const a = h.act;
    if (a.type === 'url') this.host.openUrl(a.url);
    else if (a.type === 'page') this.host.openPage(a.href);
    else if (a.type === 'film') this.host.film.toggle(a.file);
    else if (a.type === 'ctl') {
      // ⚑ S448 — the one player's buttons, for a song and a film alike
      const api = a.kind === 'film' ? this.host.film : this.host.audio;
      if (a.what === 'toggle') api.toggle(a.file);
      else api.skip(a.file, a.what === 'back' ? -SKIP_SECONDS : SKIP_SECONDS);
    }
    else if (a.type === 'seek') {
      const api = a.kind === 'film' ? this.host.film : this.host.audio;
      if (api.state(a.file) === 'idle') api.toggle(a.file);
      else api.seek(a.file, Math.max(0, Math.min(1, (x - (this.vp.x + a.x0)) / a.w)));
    }
    else if (a.type === 'jump') {
      // ⚑ S448 — the Media tab's index: its section's heading near the top of the window
      const at = this.doc?.anchors[a.id];
      if (at !== undefined) this.scrollTo(at - 8);
    }
    else if (a.type === 'view') this.go(a.view);
    else if (a.type === 'door') this.setView(a.year as Year);
  }
  /** returns true if the offset moved */
  scrollBy(dy: number): boolean {
    const next = Math.max(0, Math.min(this.maxScroll, Math.round(this.scroll + dy)));
    if (next === this.scroll) return false;
    this.scroll = next;
    if (this.view === 'receipt') this.receipt.scrolled();   // S378: the visitor took the paper; stop following the head
    return true;
  }

  scrollTo(y: number): boolean { return this.scrollBy(y - this.scroll); }

  // ── ⚑ S383 — THE SCROLL MARKER, GRABBED (his: "grabbing the scroll marker and pull it up and down to scroll") ──
  //   The ray (or a pinch) closes on the thumb, the thumb is carried up and down the track, the page follows in the same
  //   proportion (thumb position ↔ scroll offset, clamped), and it lets go. The press that grabbed it is never a click
  //   (xrInput swallows the select that ends a grab). The thumbstick and ▲ ▼ are untouched.
  /** is this point on the scroll thumb (a little forgiving at arm's length)? false when the page has nothing to scroll */
  onThumb(x: number, y: number): boolean {
    const t = this.thumb; if (t.w <= 0 || this.maxScroll <= 0) return false;
    const padX = 10, padY = 6;
    return x >= t.x - padX && x <= t.x + t.w + padX && y >= t.y - padY && y <= t.y + t.h + padY;
  }
  /** take the thumb at logical (x, y); true when it was taken */
  grabAt(x: number, y: number): boolean {
    if (!this.onThumb(x, y)) return false;
    this.grab = { dy: Math.max(0, Math.min(this.thumb.h, y - this.thumb.y)) };
    return true;
  }
  /** carry it to logical y; true when the page moved */
  grabTo(y: number): boolean {
    if (!this.grab) return false;
    const span = this.track.h - this.thumb.h;
    if (span <= 0 || this.maxScroll <= 0) return false;
    const k = Math.max(0, Math.min(1, (y - this.grab.dy - this.track.y) / span));
    return this.scrollTo(k * this.maxScroll);
  }
  get grabbing(): boolean { return this.grab !== null; }
  release(): void { this.grab = null; }
  /** review tools: the thumb and its track, logical px */
  scrollbar(): { thumb: Rect; track: Rect; max: number } { return { thumb: { ...this.thumb }, track: { ...this.track }, max: this.maxScroll }; }
  get pageStep(): number { return Math.max(120, this.vp.h - 90); }
  /** review tools: scroll so the first line containing `s` sits near the top; true if found */
  scrollToText(s: string): boolean {
    const op = this.doc?.ops.find((o) => o.t === 'text' && o.s.includes(s));
    if (!op) return false;
    this.scroll = Math.max(0, Math.min(this.maxScroll, op.y - 30));
    this.host.changed();   // S448: the mount repaints (a review call has no wheel turn behind it)
    return true;
  }
  /** review tools: the centre of a hit (a window button, a tab, a link) in logical px */
  centerOf(id: string): { x: number; y: number } | null {
    const h = this.hits.find((k) => k.id === id);
    if (h) return { x: h.x + h.w / 2, y: h.y + h.h / 2 };
    const d = this.docHits.find((k) => k.id === id);
    return d ? { x: d.sx + d.w / 2, y: d.sy + d.h / 2 } : null;
  }
  /** review tools: the id of the first document hit of a kind that is on screen */
  firstDocHit(type: string): string | null { return this.docHits.find((h) => h.act.type === type && h.sy >= this.vp.y && h.sy + h.h <= this.vp.y + this.vp.h)?.id ?? null; }
  /** review tools: the toast showing now, or '' */
  toastText(): string { return this.toast && performance.now() <= this.toast.until ? this.toast.text : ''; }
  /** for review tools */
  info(): { view: View; tab: TabId; scroll: number; maxScroll: number; docH: number; vp: Rect; film: { file: string | null; state: FilmState; t: number; dur: number; onScreen: boolean }; audio: { file: string | null; state: FilmState; t: number; dur: number } } {
    const F = this.host.film;
    return { view: this.view, tab: this.tab, scroll: this.scroll, maxScroll: this.maxScroll, docH: this.doc?.h ?? 0, vp: this.vp,
      film: { file: F.file(), state: F.state(), ...F.time(), onScreen: !!this.filmAt },
      audio: { file: this.host.audio.file(), state: this.host.audio.state(), ...this.host.audio.time() } };
  }
  /** review tools: every document hit that plays something (a track, a film, a film's progress line), in page order */
  mediaHits(): { id: string; type: string; file: string; what: string; kind: string; sx: number; sy: number; w: number; h: number }[] {
    return this.docHits.flatMap((h) => (h.act.type === 'film' || h.act.type === 'seek' || h.act.type === 'ctl'
      ? [{ id: h.id, type: h.act.type, file: h.act.file, what: h.act.type === 'ctl' ? h.act.what : h.act.type, kind: h.act.type === 'film' ? 'film' : h.act.kind, sx: h.sx, sy: h.sy, w: h.w, h: h.h }] : []));
  }
  /** ⚑ S448 review: every player on the page (by its file and kind), wherever it is in the document (doc px) */
  players(): { file: string; kind: string; y: number }[] {
    const out: { file: string; kind: string; y: number }[] = [];
    for (const h of this.doc?.hits ?? []) if (h.act.type === 'ctl' && h.act.what === 'toggle' && !out.some((o) => o.file === (h.act as { file: string }).file)) out.push({ file: h.act.file, kind: h.act.kind, y: h.y });
    return out;
  }
  /** ⚑ S448 review: scroll so a player's bar stands in the window (its toggle near the middle); true if found */
  scrollToPlayer(file: string): boolean {
    const h = this.doc?.hits.find((d) => d.act.type === 'ctl' && d.act.what === 'toggle' && d.act.file === file);
    if (!h) return false;
    // a film: its picture's top at the window's top (picture and bar in view); a song: its bar in the middle
    const pic = this.doc?.hits.find((d) => d.act.type === 'film' && d.act.file === file);
    this.scroll = Math.max(0, Math.min(this.maxScroll, pic ? pic.y - 8 : h.y - Math.round(this.vp.h / 2)));
    this.host.changed();
    return true;
  }
  /** ⚑ S448 review: the Media tab's index — its sections and where they are */
  anchors(): Record<string, number> { return { ...(this.doc?.anchors ?? {}) }; }
}
