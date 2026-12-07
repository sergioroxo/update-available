/**
 * ⚑ S191 — THE RECOMMENDATION, 2003 (Phase 5). Data and grounding: data/dialog/s2_forum.json.
 *
 * The programme's forum, in the period's browser (menu bar, Back · Forward · Stop · Refresh · Home, an address
 * bar with Go). Opened from the desktop icon that appears after his first check-in, when a senior member
 * recommends a thread (the recommendation event: a person, a moderator's community, picks the next thing).
 * 1. The RULES page: five rules, "I Agree" live, "I Do Not Agree" drawn dead — care and surveillance on one
 *    screen, and the web twin of the rules sheet on the wall. Filed.
 * 2. The board: its rooms by age, sex and marriage (the documented division), the recommended thread open.
 * 3. "Post reply" posts his one given line (no free typing), a moderator holds it, and "3 people are praying
 *    for you." Filed. The window closes and reopens where it was.
 */
import { meetWord } from '../../room/lexicon';
import * as ui from '../theme/chrome';
import { ERA1 } from '../theme/era1';
import { WEB2003 as P } from '../theme/web1997';
import D from '../../../data/dialog/s2_forum.json';
import fixes from '../../../data/strings/visitorFixes.json';
import { ledger } from '../../state/ledger';
import { withFace } from '../theme/fonts';

interface Hit { x: number; y: number; w: number; h: number; id: string }
const WX = 8, WY = 8, WW = 496, WH = 344;
/** the dossier cards, as the sources page names them (data/dialog/s2_forum.json cardLabels — never a later year) */
const CARD_LABEL = D.cardLabels as Record<string, string>;

export class Web2003App {
  open = true;
  hits: Hit[] = [];
  /** S196 — the board is a place: its index, its pages; Back returns along the way he came */
  private stage: string = 'rules';   // 'rules' | 'pending' | 'thread' | 'index' | 'page:<id>'
  /**
   * ⚑ S476 (UiB job 44 Part D item 7; RESEARCH_MOODBOARDS_1997_2003 §7 item 7; June's two-day approval, PS2 2.1; the documented 2003
   * forum's "a person will verify", §3 03-05, read) — THE GATE: after I Agree, the forum software's "awaiting approval" page (its rules
   * already said "A moderator reviews every new member."). No timer: its one link goes on, and the board says in the browser's status bar
   * that a moderator approved him. Period forums were gated; the gate is the community's first act of control. s2_forum.json `pending`.
   */
  private approved = false;
  /**
   * ⚑ S477 (UiB job 44 Part D item 8; RESEARCH_MOODBOARDS_1997_2003 §7 item 8; June's printer, PS2 2.3) — "PRINT THIS PAGE FOR YOUR
   * RECORDS": the received application can be printed. A link beside the receipt opens the period's Print dialog (modal: the page under it
   * takes no press); OK sends it, the browser's status bar says so and a printer stands in the taskbar's tray for the rest of 2003 (os.ts
   * reads `printed`); Cancel closes it with nothing sent. The placement becomes paper again, as in 1997. s2_forum.json apply `print`.
   */
  private printDialog = false;
  printed = false;
  /** ⚑ S345 — Lamby's "Share it" opens Harbor at the thread, where Post your story is the next press */
  showThread(): void { this.stage = 'thread'; this.trail = []; }
  private trail: string[] = [];
  private posted = false;
  private hover = '';
  /** os files these (ledger.records) */
  onAgree?: () => void;
  onPost?: () => void;
  /** S199 — the pre-filled application, submitted */
  onApply?: () => void;
  private applied = false;
  /** ⚑ S342 (his 9 Nov answer 2: "instead of posting the reply, it's posting your testimony") — os.ts sets this once
   *  Restorify Media has made his story; Harbor's Post then posts it, in the programme's words */
  storyReady = false;
  private ordered = new Set<number>();

  /** true when what is under the pointer changed (S271: only then does the screen repaint) */
  handleMove(x: number, y: number): boolean {
    const h = this.hits.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    const was = this.hover; this.hover = h ? h.id : '';
    return this.hover !== was;
  }
  handleClick(x: number, y: number): void {
    const h = this.hits.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (!h) return;
    if (h.id === 'forum-close') { this.open = false; return; }
    if (h.id === 'forum-agree') { this.stage = 'pending'; this.onAgree?.(); return; }   // S476: the gate first
    if (h.id === 'forum-approved') { this.approved = true; this.stage = 'thread'; return; }
    if (h.id === 'forum-back' && this.trail.length) { this.stage = this.trail.pop()!; return; }
    if (h.id === 'forum-index') { this.trail.push(this.stage); this.stage = 'index'; return; }
    if (h.id === 'forum-thread') { this.trail.push(this.stage); this.stage = 'thread'; return; }
    if (h.id.startsWith('forum-page:')) {
      this.trail.push(this.stage); this.stage = 'page:' + h.id.slice(11);
      // S209 / B22 — asking for a partner is the board's act; Harbor files the match
      if (h.id === 'forum-page:partner' && !ledger.records.includes('harbor-partner')) ledger.records.push('harbor-partner');
      // S357e — the programme's house rules, read on the approved connection
      if (h.id === 'forum-page:parents' && !ledger.records.includes('harbor-parents')) ledger.records.push('harbor-parents');
      // S209 / P7-47 — the words met where the board uses them
      if (h.id === 'forum-page:partner') meetWord('accountability', 'e2-forum');
      if (h.id === 'forum-page:process') { meetWord('ssa', 'e2-forum'); meetWord('struggle', 'e2-forum'); }
      if (h.id === 'forum-page:wound') meetWord('wound', 'e2-forum');
      return;
    }
    if (h.id === 'forum-post' && !this.posted && this.storyReady) { this.posted = true; this.onPost?.(); }
    if (h.id.startsWith('forum-go:')) { this.trail.push(this.stage); this.stage = h.id.slice(9); return; }
    if (h.id.startsWith('forum-order:')) { this.ordered.add(Number(h.id.slice(12))); return; }
    if (h.id === 'forum-submit' && !this.applied) { this.applied = true; this.onApply?.(); }
    if (h.id === 'forum-print') { this.printDialog = true; return; }   // S477
    if (h.id === 'forum-print-ok') { this.printDialog = false; this.printed = true; return; }
    if (h.id === 'forum-print-cancel') { this.printDialog = false; return; }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    this.hits = [];
    const addr = this.stage === 'rules' ? `${D.address}join.asp` : this.stage === 'pending' ? `${D.address}join.asp?status=pending` : this.stage === 'index' ? `${D.address}default.asp`
      : this.stage === 'apply' ? `${D.address}anchor/apply.asp` : this.stage === 'books' ? `${D.address}store/default.asp`
      : this.stage.startsWith('page:') ? `${D.address}resources/${this.stage.slice(5)}.asp` : `${D.address}thread.asp?t=4471`;
    const wv = drawWebView(ctx, {
      title: `Harbor — ${D.bannerSub}`, address: addr, closeId: 'forum-close', hover: this.hover,
      backId: this.trail.length > 0 ? 'forum-back' : null,
      homeId: this.stage !== 'index' && this.stage !== 'rules' && this.stage !== 'pending' ? 'forum-index' : null,
      // S357e — a page's `status` takes the browser's status bar (the parents' thread: "an approved connection")
      status: this.stage.startsWith('page:') ? (D.pages as Record<string, { status?: string }>)[this.stage.slice(5)]?.status
        : this.stage === 'thread' && this.approved ? (D.pending as { approvedStatus: string }).approvedStatus   // S476
          : this.stage === 'apply' && this.printed ? (D.apply as unknown as { print: { pendingStatus: string } }).print.pendingStatus : undefined   // S477
    });
    this.hits.push(...wv.hits);
    // the page — ⚑ S458 (job 44 A1): in the face its author set, Verdana (phpBB 2003: Verdana 11 px)
    const b = wv.page;
    withFace('sans', () => this.drawBody(ctx, b));
    // ⚑ S477 — the Print dialog over the page: modal (only its own buttons and the window's chrome are live)
    if (this.printDialog && this.stage === 'apply') { this.hits = [...wv.hits]; this.drawPrintDialog(ctx, b); }
  }

  private drawBody(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    ui.px(ctx, b.x, b.y, b.w, b.h, P.page);
    // the board's banner
    ui.px(ctx, b.x, b.y, b.w, 30, P.banner);
    ui.setFont(ctx, 18);
    ctx.fillStyle = P.bannerInk;
    ctx.fillText(D.banner, b.x + 12, b.y + 6);
    ui.setFont(ctx, 9);
    ctx.fillStyle = P.bannerDim;
    ctx.fillText(D.bannerSub, b.x + 100, b.y + 12);
    if (this.stage === 'rules') this.drawRules(ctx, b);
    else if (this.stage === 'pending') this.drawPending(ctx, b);   // S476
    else if (this.stage === 'index') this.drawIndex(ctx, b);
    else if (this.stage === 'apply') this.drawApply(ctx, b);
    else if (this.stage === 'books') this.drawBooks(ctx, b);
    else if (this.stage.startsWith('page:')) this.drawPage(ctx, b, this.stage.slice(5));
    else this.drawThread(ctx, b);
  }

  /** ⚑ S458d (job 44 A2; 03-05) — the rules as the forum software's agreement page: the five rules ticked, a confidentiality
   *  pledge in capitals, the note, and the software's three choices — only the first live, the other two drawn dead */
  private drawRules(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const R = D.rules;
    const px0 = b.x + 40, pw = b.w - 80, py0 = b.y + 38;
    ui.px(ctx, px0, py0, pw, 204, P.panel);
    ui.px(ctx, px0, py0, pw, 16, P.panelHead);
    ui.setFont(ctx, 10, 'bold'); ctx.fillStyle = P.bannerInk; ctx.fillText(R.title, px0 + 8, py0 + 3);
    ui.setFont(ctx, 9);
    R.lines.forEach((l, i) => {
      const y = py0 + 24 + i * 17;
      ui.px(ctx, px0 + 10, y, 11, 11, ERA1.white);
      ui.px(ctx, px0 + 10, y, 11, 1, ERA1.grey); ui.px(ctx, px0 + 10, y, 1, 11, ERA1.grey);
      ctx.fillStyle = P.check; ctx.fillText('✓', px0 + 11, y - 1);
      ctx.fillStyle = P.text; ctx.fillText(l, px0 + 28, y);
    });
    // the pledge, in capitals
    ui.setFont(ctx, 8, 'bold'); ctx.fillStyle = P.text;
    let y = py0 + 112;
    for (const ln of ui.wrapText(ctx, R.pledge, pw - 20)) { ctx.fillText(ln, px0 + 10, y); y += 11; }
    ui.setFont(ctx, 8); ctx.fillStyle = P.dim; ctx.fillText(R.note, px0 + 10, y + 3);
    // the three choices
    const cy = y + 20;
    ui.setFont(ctx, 9, 'bold');
    this.link(ctx, R.agree, px0 + 10, cy, 'forum-agree', true);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.grey;
    ctx.fillText(R.agreeUnder, px0 + 10, cy + 16);
    ctx.fillText(R.disagree, px0 + 10, cy + 32);
  }

  /** ⚑ S477 — the period's Print dialog: the printer, the range, the copies, OK and Cancel, centred on the page */
  private drawPrintDialog(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const PR = (D.apply as unknown as { print: { title: string; printerLabel: string; printer: string; status: string; range: string; copies: string; ok: string; cancel: string } }).print;
    const dw = 260, dh = 132, dx = b.x + Math.round((b.w - dw) / 2), dy = b.y + Math.round((b.h - dh) / 2);
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, PR.title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.beige);
    this.hits.push({ ...c.closeBox, id: 'forum-print-cancel' });
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.black;
    ctx.fillText(PR.printerLabel, c.x + 8, c.y + 8);
    ui.bevel(ctx, c.x + 56, c.y + 5, c.w - 66, 15, true); ui.px(ctx, c.x + 58, c.y + 7, c.w - 70, 11, ERA1.white);
    ctx.fillStyle = ERA1.black; ctx.fillText(PR.printer, c.x + 61, c.y + 8);
    ctx.fillStyle = ERA1.greyDark; ctx.fillText(PR.status, c.x + 56, c.y + 26);
    ctx.fillStyle = ERA1.black; ctx.fillText(PR.range, c.x + 8, c.y + 46); ctx.fillText(PR.copies, c.x + 140, c.y + 46);
    const by = c.y + c.h - 26;
    ui.button(ctx, c.x + c.w - 172, by, 76, 20, PR.ok, { hover: this.hover === 'forum-print-ok' });
    ui.button(ctx, c.x + c.w - 88, by, 76, 20, PR.cancel, { hover: this.hover === 'forum-print-cancel' });
    this.hits.push({ x: c.x + c.w - 172, y: by, w: 76, h: 20, id: 'forum-print-ok' }, { x: c.x + c.w - 88, y: by, w: 76, h: 20, id: 'forum-print-cancel' });
  }

  /** ⚑ S476 — the forum software's pending page: the panel of the rules page, its words, one live link */
  private drawPending(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const R = D.pending as { title: string; lines: string[]; go: string };
    const px0 = b.x + 40, pw = b.w - 80, py0 = b.y + 48;
    ui.px(ctx, px0, py0, pw, 112, P.panel);
    ui.px(ctx, px0, py0, pw, 16, P.panelHead);
    ui.setFont(ctx, 10, 'bold'); ctx.fillStyle = P.bannerInk; ctx.fillText(R.title, px0 + 8, py0 + 3);
    ui.setFont(ctx, 9); ctx.fillStyle = P.text;
    let y = py0 + 28;
    for (const l of R.lines) for (const ln of ui.wrapText(ctx, l, pw - 20)) { ctx.fillText(ln, px0 + 10, y); y += 13; }
    ui.setFont(ctx, 9, 'bold');
    this.link(ctx, R.go, px0 + 10, y + 12, 'forum-approved', true);
  }

  private link(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, id: string, keepFont = false): void {
    if (!keepFont) ui.setFont(ctx, 9);
    ctx.fillStyle = P.link;
    ctx.fillText(text, x, y);
    const w = ctx.measureText(text).width;
    ui.px(ctx, x, y + 10, w, 1, P.link);
    this.hits.push({ x: x - 2, y: y - 2, w: w + 4, h: 14, id });
  }

  /** ⚑ S196/S199, S458d (job 44 A2; 03-05: Evergreen 2004, read; phpBB 2003) — the front page in a 2003 ministry site's grammar
   *  and the board's summary in the forum software's: picture buttons down the left and the featured book under them; the four
   *  audiences as photo squares (pictures of places, never people); the recommendation pinned; the summary with a folder
   *  picture beside each topic (lit where there are new posts); Who is Online; the board engine's line */
  private drawIndex(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const I = D.index;
    // the left column: picture buttons, then the featured book
    ui.px(ctx, b.x, b.y + 30, 96, b.h - 30, P.panel);
    I.nav.forEach((n, i) => {
      const y = b.y + 36 + i * 15, id = n.to ? `forum-go:${n.to}` : '';
      imageButton(ctx, b.x + 6, y, 84, 13, n.label, !!n.to, !!id && this.hover === id);
      if (id) this.hits.push({ x: b.x + 6, y, w: 84, h: 13, id });
    });
    const fy = b.y + 36 + I.nav.length * 15 + 6;
    ui.setFont(ctx, 8, 'bold'); ctx.fillStyle = P.text; ctx.fillText(I.featuredLabel, b.x + 6, fy);
    ui.px(ctx, b.x + 6, fy + 13, 16, 22, P.cover2); ui.px(ctx, b.x + 9, fy + 17, 10, 2, P.white);
    ui.setFont(ctx, 8);
    I.featuredShort.forEach((t, i) => this.link(ctx, t, b.x + 26, fy + 13 + i * 12, 'forum-go:books', true));
    const x0 = b.x + 104, w0 = b.w - 112;
    // the audiences: four photo squares, each a place
    const gap = 8, sw = Math.floor((w0 - gap * 3) / 4);
    I.audiences.forEach((a, i) => {
      const x = x0 + i * (sw + gap), y = b.y + 34, id = `forum-go:${a.to}`;
      drawPlace(ctx, (a as { picture?: string }).picture ?? 'road', x, y, sw, 30);
      if (this.hover === id) { ui.px(ctx, x, y, sw, 1, P.link); ui.px(ctx, x, y + 29, sw, 1, P.link); }
      ui.setFont(ctx, 8);
      const tw = ctx.measureText(a.label).width;
      this.link(ctx, a.label, x + Math.round((sw - tw) / 2), y + 33, id, true);
      this.hits.push({ x, y, w: sw, h: 30, id });
    });
    // the recommendation, pinned
    ui.px(ctx, x0, b.y + 82, w0, 25, P.pending);
    ui.setFont(ctx, 8); ctx.fillStyle = P.dim; ctx.fillText(I.recommended, x0 + 4, b.y + 84);
    this.link(ctx, D.thread.title, x0 + 4, b.y + 94, 'forum-thread');
    // the forum summary: Topic · Author · Replies · Views · Last Post
    ui.setFont(ctx, 9, 'bold'); ctx.fillStyle = P.text; ctx.fillText(I.forumsLabel, x0, b.y + 112);
    // ⚑ S339 (T41, his 8 Nov: the board "is really difficult to read") — the columns are measured, not guessed: each
    //   cell is cut to its own column with an ellipsis, so a topic no longer runs under its author
    const cols = [0, w0 - 198, w0 - 134, w0 - 90, w0 - 50];
    const fit = (v: string, w: number): string => { if (ctx.measureText(v).width <= w) return v; let o = v; while (o.length > 1 && ctx.measureText(o + '…').width > w) o = o.slice(0, -1); return o + '…'; };
    ui.px(ctx, x0, b.y + 124, w0, 12, P.panelHead);
    ui.setFont(ctx, 8, 'bold'); ctx.fillStyle = P.bannerInk;
    I.topicsHead.forEach((h, i) => ctx.fillText(fit(h, (cols[i + 1] ?? w0) - cols[i] - 6), x0 + 3 + cols[i] + (i === 0 ? 12 : 0), b.y + 126));
    I.topics.forEach((t, r) => {
      const y = b.y + 138 + r * 13;
      ui.px(ctx, x0, y - 1, w0, 12, r % 2 ? P.panel : P.white);
      folder(ctx, x0 + 3, y + 1, t.l === 'Today');
      ui.setFont(ctx, t.live || (t as { page?: string }).page ? 9 : 8); const topic = fit(t.t, cols[1] - 20);
      if (t.live) this.link(ctx, topic, x0 + 15, y, 'forum-thread', true);
      else if ((t as { page?: string }).page) this.link(ctx, topic, x0 + 15, y, `forum-page:${(t as { page?: string }).page}`, true);   // S209 / B22
      else { ctx.fillStyle = P.text; ctx.fillText(topic, x0 + 15, y); }
      ui.setFont(ctx, 8); ctx.fillStyle = P.dim;
      [t.a, t.r, t.v, t.l].forEach((v, i) => ctx.fillText(fit(v, (cols[i + 2] ?? w0) - cols[i + 1] - 6), x0 + 3 + cols[i + 1], y));
    });
    // Who is Online, and the board engine's line
    const oy = b.y + 194;
    ui.px(ctx, x0, oy, w0, 32, P.panel); ui.px(ctx, x0, oy, w0, 10, P.panelHead);
    ui.setFont(ctx, 8, 'bold'); ctx.fillStyle = P.bannerInk; ctx.fillText(I.online.title, x0 + 4, oy + 1);
    ui.setFont(ctx, 8);
    ctx.fillStyle = P.text; ctx.fillText(fit(I.online.posted, w0 - 8), x0 + 4, oy + 12);
    ctx.fillStyle = P.dim; ctx.fillText(fit(I.online.now, w0 - 8), x0 + 4, oy + 22);
    ctx.fillStyle = P.dim;
    const pw = ctx.measureText(I.poweredBy).width;
    // ⚑ S480 (UiB job 44 Part D item 11; RESEARCH_MOODBOARDS_1997_2003 §7 item 18: a 2002 ministry home page with a page-view counter,
    //   era_links.json) — counters did not end in 1997: the board's page views, in the odometer's digits, at the left of the engine's line
    const PV = (I as unknown as { pageViews: { label: string; count: string } }).pageViews;
    ctx.fillText(PV.label, x0, oy + 37);
    let dx = x0 + ctx.measureText(PV.label).width + 4;
    for (const ch of PV.count) { ui.px(ctx, dx, oy + 36, 7, 10, ERA1.black); ctx.fillStyle = ERA1.white; ctx.fillText(ch, dx + 1, oy + 37); dx += 8; }
    ctx.fillStyle = P.dim;
    ctx.fillText(I.poweredBy, Math.max(dx + 10, x0 + w0 - pw), oy + 37);
  }

  /** ⚑ S199 — the bookstore: cover · title · copy · order, the period's shape */
  private drawBooks(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const B = D.books;
    const x0 = b.x + 24;
    ui.setFont(ctx, 14); ctx.fillStyle = P.banner; ctx.fillText(B.heading, x0, b.y + 38);
    ui.setFont(ctx, 8); ctx.fillStyle = P.dim; ctx.fillText(B.note, x0, b.y + 56);
    const covers = [P.cover1, P.cover2, P.cover3];
    B.items.forEach((it, i) => {
      const y = b.y + 70 + i * 52;
      ui.px(ctx, x0, y, 30, 42, covers[i % 3]);
      ui.px(ctx, x0 + 4, y + 6, 22, 2, P.white);
      ui.setFont(ctx, 10); ctx.fillStyle = P.text; ctx.fillText(it.title, x0 + 40, y);
      ui.setFont(ctx, 9); ctx.fillStyle = P.dim;
      it.copy.forEach((l, k) => ctx.fillText(l, x0 + 40, y + 14 + k * 11));
      ctx.fillStyle = P.text; ctx.fillText(it.price, x0 + 300, y);
      if (this.ordered.has(i)) { ctx.fillStyle = P.check; ctx.fillText(B.ordered, x0 + 300, y + 14); }
      else this.link(ctx, B.order, x0 + 300, y + 14, `forum-order:${i}`);
    });
    this.link(ctx, D.index.back, x0, b.y + b.h - 16, 'forum-index');
  }

  /** ⚑ S199 — THE APPLICATION, pre-filled from his 1997 file. Only Submit is live; the three reasons stay blank */
  private drawApply(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const A = D.apply;
    const has = (id: string) => ledger.records.includes(id);
    // ⚑ W1-D5 (walkthrough 1: the application ran off the screen) — the label column is only as wide as its longest
    //   label, so the filed values have the room they need; a note that still would not fit is dropped, never clipped
    const x0 = b.x + 16, vx = b.x + 150, vmax = b.x + b.w - 12;
    ui.setFont(ctx, 12); ctx.fillStyle = P.banner; ctx.fillText(A.heading, x0, b.y + 34);
    ui.setFont(ctx, 8); ctx.fillStyle = P.dim; ctx.fillText(A.intro, x0, b.y + 50);
    let y = b.y + 64;
    const part = (t: string) => { ui.px(ctx, x0, y - 1, b.w - 32, 10, P.panel); ui.setFont(ctx, 8); ctx.fillStyle = P.panelHead; ctx.fillText(t, x0 + 2, y); y += 11; };
    const row = (label: string, value: string | null, from = A.onFile) => {
      ui.setFont(ctx, 8); ctx.fillStyle = P.text; ctx.fillText(label, x0 + 4, y);
      ctx.fillStyle = value ? P.filled : P.dim; ctx.fillText(value ?? A.none, vx, y);
      if (value) {
        const nx = vx + ctx.measureText(value).width + 6;
        if (nx + ctx.measureText(`(${from})`).width <= vmax) { ctx.fillStyle = P.dim; ctx.fillText(`(${from})`, nx, y); }
      }
      y += 11;
    };
    const pledge = has('pledge-signed') ? A.pledgeSigned : has('pledge-declined') ? A.pledgeDeclined : null;
    part(A.parts.p1);
    row(A.name, ledger.name || null);
    row(A.referred, has('channel-joined') ? A.referredValue : null);
    part(A.parts.p3);
    row(A.pastor, has('rob-spoke-mother') ? A.pastorValue : null);
    ui.setFont(ctx, 8); ctx.fillStyle = P.text; ctx.fillText(A.authority, x0 + 4, y);
    let ax = vx;
    A.authorityOpts.forEach((o, i) => {
      const on = i === A.authorityPick && has('profile-initialized');
      ui.px(ctx, ax, y + 1, 7, 7, on ? P.filled : P.white);
      ctx.fillStyle = P.text; ctx.fillText(o, ax + 10, y); ax += ctx.measureText(o).width + 18;
    });
    y += 11;
    part(A.parts.p4);
    row(A.previous, has('enrollment-acknowledged') ? A.previousValue : null);
    row(A.pledge, pledge);
    ui.setFont(ctx, 8); ctx.fillStyle = P.text; ctx.fillText(A.reasons, x0 + 4, y);
    [0, 1, 2].forEach((i) => { ctx.fillText(`${i + 1}.`, vx + i * 70, y); ui.px(ctx, vx + 10 + i * 70, y + 8, 50, 1, P.dim); });
    y += 12;
    part(A.parts.p10);
    row(A.parental, has('rob-spoke-mother') ? A.parentalValue : null);
    ui.setFont(ctx, 8); ctx.fillStyle = P.text; ctx.fillText(A.option, x0 + 4, y);
    ui.px(ctx, vx, y + 1, 7, 7, P.filled); ctx.fillStyle = P.filled; ctx.fillText(A.optionA, vx + 10, y); y += 11;
    ui.px(ctx, vx, y + 1, 7, 7, P.white); ctx.fillStyle = P.text; ctx.fillText(A.optionB, vx + 10, y); y += 12;
    ctx.fillStyle = P.filled; ctx.fillText(A.fee, x0 + 4, y); y += 14;
    if (this.applied) {
      ui.px(ctx, x0, y - 2, b.w - 32, 14, P.pending); ctx.fillStyle = P.text; ctx.fillText(A.received, x0 + 4, y);
      // ⚑ S477 — right after the receipt's words: print it (until it has been sent); never into the board's index link at the right
      const PR = (A as unknown as { print: { link: string } }).print;
      ui.setFont(ctx, 8);
      const lx = x0 + 4 + ctx.measureText(A.received).width + 12, lw = ctx.measureText(PR.link).width;
      if (!this.printed && lx + lw <= b.x + b.w - 98) this.link(ctx, PR.link, lx, y, 'forum-print', true);
    }
    else {
      ui.button(ctx, x0 + 4, y - 2, 110, 16, A.submit, { hover: this.hover === 'forum-submit' });
      this.hits.push({ x: x0 + 4, y: y - 2, w: 110, h: 16, id: 'forum-submit' });
    }
    this.link(ctx, D.index.back, b.x + b.w - 90, b.y + b.h - 14, 'forum-index');
  }

  /** a Resources page: the seller's voice, and at its foot the dossier card it stands on (the second reading) */
  private drawPage(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, id: string): void {
    const pg = (D.pages as Record<string, { heading: string; lines: string[]; lineH?: number; card: { file: string; index: number } }>)[id];
    if (!pg) return;
    const x0 = b.x + 24;
    ui.setFont(ctx, 14); ctx.fillStyle = P.banner; ctx.fillText(pg.heading, x0, b.y + 40);
    ui.px(ctx, x0, b.y + 60, b.w - 48, 1, P.panelHead);
    ui.setFont(ctx, 10); ctx.fillStyle = P.text;
    // S357e — a page may set `lineH` (a thread of posts): its lines sit closer, a blank line is half a line
    if (pg.lineH) { let y = b.y + 70; for (const l of pg.lines) { if (l) { ctx.fillText(l, x0, y); y += pg.lineH; } else y += pg.lineH / 2; } }
    else pg.lines.forEach((l, i) => ctx.fillText(l, x0, b.y + 70 + i * 14));
    // ⚑ S458d — a Resources page lists the others at its foot (the front page's Resources row moved here, for room)
    const RS = D.index.resources;
    if (RS.includes(id)) {
      ui.setFont(ctx, 8); ctx.fillStyle = P.text;
      let mx = x0; ctx.fillText(D.index.moreResources, mx, b.y + b.h - 46); mx += Math.ceil(ctx.measureText(D.index.moreResources).width) + 6;
      for (const r of RS.filter((x) => x !== id)) {
        const t = (D.pages as Record<string, { heading: string }>)[r].heading;
        this.link(ctx, t, mx, b.y + b.h - 46, `forum-page:${r}`, true); mx += Math.ceil(ctx.measureText(t).width) + 12;
      }
    }
    ui.setFont(ctx, 8); ctx.fillStyle = P.dim;
    ctx.fillText(fixes.dossier.replace('{item}', CARD_LABEL[pg.card.file] ?? pg.card.file), x0, b.y + b.h - 30);
    this.link(ctx, D.index.back, x0, b.y + b.h - 16, 'forum-index');
  }

  private drawThread(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }): void {
    const T = D.thread;
    // the rooms, down the left
    ui.px(ctx, b.x, b.y + 30, 96, b.h - 30, P.panel);
    ui.setFont(ctx, 9);
    ctx.fillStyle = P.dim;
    ctx.fillText(D.roomsLabel, b.x + 8, b.y + 36);
    D.rooms.forEach((r, i) => {
      const on = r === T.room;
      if (on) ui.px(ctx, b.x + 4, b.y + 50 + i * 16, 88, 14, P.panelHead);
      ctx.fillStyle = on ? P.bannerInk : P.link;
      ctx.fillText(r, b.x + 8, b.y + 52 + i * 16);
    });
    // the thread (and the way to the rest of the board)
    const x0 = b.x + 104, w0 = b.w - 112;
    this.link(ctx, D.index.back, b.x + 8, b.y + b.h - 16, 'forum-index');
    // ⚑ S458d (03-05) — the forum software's path: Index » room (the thread's own title follows, in bold)
    ui.setFont(ctx, 8);
    this.link(ctx, D.index.crumbRoot, x0, b.y + 33, 'forum-index', true);
    let cx = x0 + Math.ceil(ctx.measureText(D.index.crumbRoot).width);
    ctx.fillStyle = P.text; ctx.fillText(` » ${T.room} »`, cx, b.y + 33);
    ui.setFont(ctx, 11, 'bold');
    ctx.fillStyle = P.text;
    ctx.fillText(T.title, x0, b.y + 43);
    let y = b.y + 59;
    // ⚑ S342 — once his story is in play, the thread shows the post that asks for it (Gareth's) and his card under it
    for (const p of this.storyReady ? T.posts.slice(0, 1) : T.posts) {
      const h = 14 + p.lines.length * 12 + 6;
      ui.px(ctx, x0, y, w0, h, ERA1.white);
      ui.px(ctx, x0, y, w0, 12, P.postHead);
      ui.setFont(ctx, 9);
      ctx.fillStyle = P.link; ctx.fillText(p.who, x0 + 4, y + 1);
      ctx.fillStyle = P.dim; ctx.fillText(p.meta, x0 + 4 + ctx.measureText(p.who).width + 8, y + 1);
      ctx.fillStyle = P.text;
      p.lines.forEach((l, i) => ctx.fillText(l, x0 + 6, y + 16 + i * 12));
      y += h + 4;
    }
    // ⚑ S342 — what Post posts is his testimony: the programme's own card for it, filled in from Restorify Media
    const S = T.story;
    const card = (yy: number, pending: boolean): number => {
      const h = 14 + S.lines.length * 12 + 22;
      ui.px(ctx, x0, yy, w0, h, pending ? P.pending : ERA1.white);
      ui.px(ctx, x0, yy, w0, 12, P.postHead);
      ui.setFont(ctx, 9);
      ctx.fillStyle = P.link; ctx.fillText(S.who, x0 + 4, yy + 1);
      ctx.fillStyle = P.dim; ctx.fillText(pending ? S.metaPending : S.meta, x0 + 4 + ctx.measureText(S.who).width + 8, yy + 1);
      ctx.fillStyle = P.text;
      S.lines.forEach((l, i) => ctx.fillText(l, x0 + 6, yy + 16 + i * 12));
      // the attachment: the file he uploaded
      const ay = yy + 18 + S.lines.length * 12;
      ui.px(ctx, x0 + 6, ay, 9, 9, P.banner); ui.px(ctx, x0 + 9, ay + 2, 3, 5, P.bannerInk);
      ctx.fillStyle = P.link; ctx.fillText(S.attachment, x0 + 20, ay);
      return h;
    };
    if (!this.posted) {
      ui.setFont(ctx, 9);
      if (!this.storyReady) {
        ui.button(ctx, x0, y + 4, 110, 18, T.postStory, { disabled: true });
        ctx.fillStyle = P.dim;
        ctx.fillText(T.notReady, x0 + 118, y + 8);
      } else {
        ctx.fillStyle = P.dim;
        ctx.fillText(T.preview, x0, y + 2);
        const h = card(y + 14, false);
        ui.button(ctx, x0, y + 20 + h, 110, 18, T.postStory, { hover: this.hover === 'forum-post', primary: true });
        this.hits.push({ x: x0, y: y + 20 + h, w: 110, h: 18, id: 'forum-post' });
      }
    } else {
      y += card(y, true) + 4;
      ui.px(ctx, x0, y, w0, 28, P.pending);
      ui.setFont(ctx, 9);
      ctx.fillStyle = P.text;
      ctx.fillText(T.pending, x0 + 6, y + 4);
      ctx.fillStyle = P.praying;
      ctx.fillText(T.praying, x0 + 6, y + 17);
      // ⚑ W1-D3 (walkthrough 1: "how do you get out after posting?") — the page used to end on the
      //   confirmation, with only a small link in the corner and the tiny close box; two plain buttons now
      const bw = 130, by = y + 32;
      ui.button(ctx, x0, by, bw, 16, T.afterBoard, { hover: this.hover === 'forum-index' });
      this.hits.push({ x: x0, y: by, w: bw, h: 16, id: 'forum-index' });
      ui.button(ctx, x0 + bw + 8, by, bw, 16, T.afterClose, { hover: this.hover === 'forum-close' });
      this.hits.push({ x: x0 + bw + 8, y: by, w: bw, h: 16, id: 'forum-close' });
    }
  }
}

/**
 * ⚑ S342 — THE 2003 BROWSER'S CHROME, one function (his 9 Nov: the DVD page "doesn't even have the browser look, so it
 * is not connected to the browser of the project"). WebView 6, as Harbor has always drawn it — title bar, the menu
 * bar, Back · Forward · Stop · Refresh · Home, the address bar with Go — and now a status bar at the foot. Harbor
 * (Web2003App) and Restorify Media's site (testimony.ts: Daniel's page, the parents' form, the DVD collection) both
 * draw through it, in the same window, so the 2003 web is one browser. Returns the page's rect and the live controls.
 */
export function drawWebView(ctx: CanvasRenderingContext2D, o: {
  title: string; address: string; closeId: string; backId?: string | null; homeId?: string | null; status?: string;
  hover?: string;
}): { page: { x: number; y: number; w: number; h: number }; hits: Hit[] } {
  const hits: Hit[] = [];
  const c = ui.windowFrame(ctx, WX, WY, WW, WH, `${o.title} - ${D.browser}`, true);
  hits.push({ x: c.closeBox.x, y: c.closeBox.y, w: c.closeBox.w, h: c.closeBox.h, id: o.closeId });
  ui.px(ctx, c.x, c.y, c.w, 58, ERA1.beige);
  // the menu bar, the browser's own mark at its end
  ui.setFont(ctx, 9);
  ctx.fillStyle = ERA1.black;
  let mx = c.x + 6;
  for (const m of D.menus) { ctx.fillText(m, mx, c.y + 3); mx += ctx.measureText(m).width + 12; }
  browserMark(ctx, c.x + c.w - 24, c.y + 1);
  ui.px(ctx, c.x, c.y + 15, c.w, 1, ERA1.grey); ui.px(ctx, c.x, c.y + 16, c.w, 1, ERA1.white);
  // ⚑ S458d (job 44 A2; 03-05) — the toolbar: picture buttons, words only on Back, Search and Favorites (the period's
  //   default); Back and Home live only where they lead somewhere, Forward and Stop greyed, the rest the period's furniture
  const ty = c.y + 18;
  const tools: Array<[string, string | null | undefined] | '|'> = [['back', o.backId], ['fwd', null], ['stop', null], ['refresh', null], ['home', o.homeId], '|', ['search', null], ['favorites', null], ['history', null]];
  let tx = c.x + 3;
  const words = D.toolbarText as Record<string, string>;
  for (const t of tools) {
    if (t === '|') { ui.px(ctx, tx + 2, ty + 2, 1, 16, ERA1.grey); ui.px(ctx, tx + 3, ty + 2, 1, 16, ERA1.white); tx += 7; continue; }
    const [k, id] = t;
    const label = words[k] ?? '';
    ui.setFont(ctx, 9);
    const w = 22 + (label ? Math.ceil(ctx.measureText(label).width) + 4 : 0);
    const grey = k === 'fwd' || k === 'stop' || (k === 'back' && !id);
    if (id && o.hover === id) ui.bevel(ctx, tx, ty, w, 20, true);
    ieGlyph(ctx, k, tx + 3, ty + 2, grey);
    if (label) { ctx.fillStyle = grey ? ERA1.grey : ERA1.black; ctx.fillText(label, tx + 21, ty + 6); }
    if (id) hits.push({ x: tx, y: ty, w, h: 20, id });
    tx += w + 2;
  }
  // the address bar: the page's picture, the address, its list arrow; a green Go; Links »
  const ay = c.y + 40;
  ui.setFont(ctx, 9);
  ctx.fillStyle = ERA1.greyDark;
  ctx.fillText(D.addressLabel, c.x + 6, ay + 3);
  const linksW = Math.ceil(ctx.measureText(D.links).width), goW = 34;
  const fx = c.x + 50, fw = c.w - 50 - goW - linksW - 16;
  ui.bevel(ctx, fx, ay, fw, 15, false);
  ui.px(ctx, fx + 2, ay + 2, fw - 4, 11, ERA1.white);
  pageIcon(ctx, fx + 4, ay + 2);
  ctx.fillStyle = ERA1.black;
  ctx.fillText(o.address, fx + 16, ay + 3);
  ui.px(ctx, fx + fw - 13, ay + 2, 11, 11, ERA1.beige); ui.bevel(ctx, fx + fw - 13, ay + 2, 11, 11, true);
  ui.px(ctx, fx + fw - 10, ay + 6, 5, 1, ERA1.black); ui.px(ctx, fx + fw - 9, ay + 7, 3, 1, ERA1.black); ui.px(ctx, fx + fw - 8, ay + 8, 1, 1, ERA1.black);
  const gx = fx + fw + 4;
  goArrow(ctx, gx, ay + 2);
  ctx.fillStyle = ERA1.black; ctx.fillText(D.go, gx + 14, ay + 3);
  ui.px(ctx, gx + goW, ay + 1, 1, 13, ERA1.grey); ui.px(ctx, gx + goW + 1, ay + 1, 1, 13, ERA1.white);
  ctx.fillStyle = ERA1.black; ctx.fillText(D.links, gx + goW + 6, ay + 3);
  // the status bar: the page's picture and Done at the left, the zone with its globe at the right
  const sy = c.y + c.h - 13;
  ui.px(ctx, c.x, sy, c.w, 13, ERA1.beige);
  ui.bevel(ctx, c.x + 2, sy + 1, c.w - 80, 11, false);
  ui.bevel(ctx, c.x + c.w - 76, sy + 1, 74, 11, false);
  pageIcon(ctx, c.x + 5, sy + 1);
  ui.setFont(ctx, 8); ctx.fillStyle = ERA1.black;
  ctx.fillText(o.status ?? D.statusDone, c.x + 17, sy + 2);   // (each picture's pixels set the ink: every text sets its own)
  globe(ctx, c.x + c.w - 72, sy + 2);
  ctx.fillStyle = ERA1.black; ctx.fillText(D.statusZone, c.x + c.w - 60, sy + 2);
  return { page: { x: c.x, y: c.y + 60, w: c.w, h: c.h - 60 - 13 }, hits };
}

/** ⚑ S458d — the period's small pictures, drawn by the piece in the era's palette (no icon set is copied) */
function rows(ctx: CanvasRenderingContext2D, x: number, y: number, art: string[], ink: Record<string, string>): void {
  art.forEach((r, j) => [...r].forEach((ch, k) => { const c = ink[ch]; if (c) ui.px(ctx, x + k, y + j, 1, 1, c); }));
}
/** a toolbar button's picture (16 × 16 room; greyed when the button is) */
function ieGlyph(ctx: CanvasRenderingContext2D, k: string, x: number, y: number, grey: boolean): void {
  const G = grey ? ERA1.grey : ERA1.ok, D2 = grey ? ERA1.silver : ERA1.white, R = grey ? ERA1.grey : ERA1.warn, N = grey ? ERA1.grey : ERA1.navy;
  const disc = ['...####...', '.########.', '##########', '##########', '##########', '##########', '##########', '##########', '.########.', '...####...'];
  if (k === 'back' || k === 'fwd') {
    rows(ctx, x + 2, y + 3, disc, { '#': G });
    const arrow = k === 'back' ? ['...w....', '..ww....', '.wwwwww.', '..ww....', '...w....'] : ['....w...', '....ww..', '.wwwwww.', '....ww..', '....w...'];
    rows(ctx, x + 3, y + 5, arrow, { w: D2 });
  } else if (k === 'stop') {
    rows(ctx, x + 2, y + 3, ['.########.', '##########', '##w####w##', '###w##w###', '####ww####', '####ww####', '###w##w###', '##w####w##', '##########', '.########.'], { '#': R, w: D2 });
  } else if (k === 'refresh') {
    rows(ctx, x + 2, y + 2, ['..wwwwww..', '.wggggggw.', 'wgg....ggw', 'wg......gw', 'wg....gggw', 'wg.....ggw', 'wg......gw', 'wgg....ggw', '.wggggggw.', '..wwwwww..'], { w: ERA1.white, g: G });
  } else if (k === 'home') {
    rows(ctx, x + 2, y + 2, ['....nn....', '...nnnn...', '..nnnnnn..', '.nnnnnnnn.', 'nnnnnnnnnn', '.wwwwwwww.', '.wwwwwwww.', '.www..www.', '.www..www.', '.www..www.'], { n: grey ? ERA1.grey : ERA1.warnDark, w: grey ? ERA1.silver : ERA1.paper });
  } else if (k === 'search') {
    rows(ctx, x + 2, y + 2, ['..nnnn....', '.n....n...', 'n..ww..n..', 'n.ww...n..', 'n......n..', '.n....n...', '..nnnnnn..', '......nnn.', '.......nnn', '........nn'], { n: N, w: D2 });
  } else if (k === 'favorites') {
    rows(ctx, x + 2, y + 2, ['....oo....', '....oo....', '...oyyo...', 'oooyyyyooo', '.oyyyyyyo.', '..oyyyyo..', '..oyyyyo..', '.oyyoyyyo.', '.oyo..oyo.', 'oo......oo'], { o: grey ? ERA1.grey : ERA1.olive, y: grey ? ERA1.silver : ERA1.tooltip });
  } else {
    rows(ctx, x + 2, y + 2, ['..nnnnnn..', '.nwwwwwwn.', 'nwwwnwwwwn', 'nwwwnwwwwn', 'nwwwnnnwwn', 'nwwwwwwwwn', 'nwwwwwwwwn', '.nwwwwwwn.', '..nnnnnn..', '..........'], { n: N, w: D2 });
  }
}
/** the browser's own mark at the menu bar's end (the period's browsers turned theirs while loading): a globe in a box */
function browserMark(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ui.px(ctx, x, y, 22, 13, ERA1.white); ui.px(ctx, x, y, 22, 1, ERA1.grey); ui.px(ctx, x, y, 1, 13, ERA1.grey);
  globe(ctx, x + 6, y + 2);
}
function globe(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  rows(ctx, x, y, ['..bbbbb..', '.bggbbbb.', 'bgggbbggb', 'bbggbbggb', 'bbbbbbgbb', 'bbgbbbbbb', '.bggbbbb.', '..bbbbb..'], { b: ERA1.titleBlue, g: ERA1.ok });
}
function pageIcon(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  rows(ctx, x, y, ['kkkkkk..', 'kwwwwkk.', 'kwwwwkwk', 'kwbbbbbk', 'kwwwwwwk', 'kwbbbbwk', 'kwwwwwwk', 'kwbbbwwk', 'kwwwwwwk', 'kkkkkkkk'], { k: ERA1.greyDark, w: ERA1.white, b: ERA1.titleBlue });
}
function goArrow(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  rows(ctx, x, y, ['...gg.....', '...ggg....', 'ggggggggg.', 'gggggggggg', 'ggggggggg.', '...ggg....', '...gg.....'], { g: ERA1.ok });
}
/** a picture button, as a 2003 ministry site's left column had them (live: the banner's blue; dead: greyed) */
function imageButton(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string, live: boolean, hover: boolean): void {
  const face = live ? (hover ? P.panelHead : P.banner) : P.postHead;
  ui.px(ctx, x + 1, y, w - 2, h, face); ui.px(ctx, x, y + 1, w, h - 2, face);
  ui.px(ctx, x + 1, y + 1, w - 2, 1, live ? P.bannerDim : P.white);
  ui.setFont(ctx, 8, live ? 'bold' : undefined); ctx.fillStyle = live ? P.bannerInk : P.dim;
  ctx.fillText(label, x + Math.round((w - ctx.measureText(label).width) / 2), y + 2);
}
/** the forum software's folder beside a topic: lit where there are new posts */
function folder(ctx: CanvasRenderingContext2D, x: number, y: number, lit: boolean): void {
  rows(ctx, x, y, ['ooo......', 'ooooooooo', 'oyyyyyyyo', 'oyyyyyyyo', 'oyyyyyyyo', 'oyyyyyyyo', 'ooooooooo'], { o: lit ? ERA1.olive : ERA1.grey, y: lit ? ERA1.tooltip : ERA1.silver });
}
/** a photo square: a PLACE, never a person (03-05; the piece draws no people) */
function drawPlace(ctx: CanvasRenderingContext2D, kind: string, x: number, y: number, w: number, h: number): void {
  const r = (dx: number, dy: number, ww: number, hh: number, c: string) => ui.px(ctx, x + dx, y + dy, ww, hh, c);
  if (kind === 'road') {
    r(0, 0, w, h, P.bannerDim); r(0, 16, w, h - 16, P.cover3);
    for (let j = 0; j < 14; j++) { const half = 2 + j * 2; r(Math.round(w / 2) - half, 16 + j, half * 2, 1, ERA1.grey); }
    for (let j = 2; j < 14; j += 4) r(Math.round(w / 2), 16 + j, 1, 2, ERA1.white);
    r(w - 18, 5, 6, 6, ERA1.tooltip);
  } else if (kind === 'porch') {
    r(0, 0, w, h, P.bannerDim); r(0, 25, w, h - 25, P.cover3);
    r(Math.round(w / 2) - 26, 8, 52, 19, P.white); r(Math.round(w / 2) - 30, 5, 60, 4, P.cover2);
    r(Math.round(w / 2) - 5, 13, 10, 14, P.cover2); r(Math.round(w / 2) + 2, 19, 1, 1, ERA1.tooltip);
    r(Math.round(w / 2) - 22, 9, 2, 18, P.cover2); r(Math.round(w / 2) + 20, 9, 2, 18, P.cover2);
    r(Math.round(w / 2) - 18, 12, 8, 6, P.cover1); r(Math.round(w / 2) + 10, 12, 8, 6, P.cover1);
    r(Math.round(w / 2) - 30, 27, 60, 2, ERA1.grey);
  } else if (kind === 'chairs') {
    r(0, 0, w, h, P.postHead);
    const cx = Math.round(w / 2), cy = 15;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, px = Math.round(cx + Math.cos(a) * 22) - 3, py = Math.round(cy + Math.sin(a) * 10) - 3;
      r(px, py, 7, 6, P.cover1); r(px + 1, py + 1, 5, 2, P.white);
    }
    r(cx - 2, cy - 1, 4, 3, P.cover2);
  } else {
    r(0, 0, w, h, P.panel); r(0, 24, w, h - 24, P.cover2);
    r(Math.round(w / 2) - 9, 9, 18, 4, P.cover2); r(Math.round(w / 2) - 6, 13, 12, 13, P.cover2);
    r(Math.round(w / 2) - 7, 7, 14, 2, P.white);
    r(8, 4, 2, 20, ERA1.grey); r(w - 10, 4, 2, 20, ERA1.grey);
  }
  ui.px(ctx, x, y, w, 1, ERA1.greyDark); ui.px(ctx, x, y + h - 1, w, 1, ERA1.greyDark); ui.px(ctx, x, y, 1, h, ERA1.greyDark); ui.px(ctx, x + w - 1, y, 1, h, ERA1.greyDark);
}
