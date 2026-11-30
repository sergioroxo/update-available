/**
 * ⚑ S412 (UiB job 33 Part A) — ACT I · L: WHAT AI ALREADY DOES. ⚑ S440 (UiB job 42 Part A; his headset run of 28 Nov, points
 * 29–35; RESEARCH_2026_ASSISTANT_UI §3) — REBUILT ON NEXT, WITH L AT THE SIDE:
 *
 *   1. GOOD MORNING. The screen wakes on the bare desktop; L's window at the right edge greets her (Lamby large, "Good morning,
 *      Maya ✦", job 33's first lines, spoken). Catch me up · I'll look myself: both lead on. ⚑ S447 (his E6 of 30 Nov, "replace"):
 *      the greeting follows the part of her day her screen woke in (clock26.ts `dayPart`): good morning, good afternoon, good
 *      evening, or "You're up late, Maya ✦", the heading and the spoken line's first sentence alike (act1.b1.hello `at`).
 *   2. LET L USE YOUR COMPUTER? Step one of the agent, a drawn three-way permission in L's card: Allow once · Always allow ·
 *      Not now (Not now is agreed with, and asked smaller, once). The piece never asks the device for anything.
 *   3. THE CATCH-UP SHOWS ITS WORK, ON NEXT. The step list (Messages · Mail · Photos · Last night). For each: L's own mint cursor
 *      opens the app from the dock, the window is marked as being read (a mint badge, a mint edge, a reading line sweeping down
 *      it), L closes it, and a summary card waits in L's window with NEXT. NOTHING MOVES UNTIL SHE PRESSES NEXT; Back shows the
 *      card before. A line on a card opens its source, hers to read: a person's words, and L is silent while they are open.
 *      Dad's line carries the ✦ "softened by L": pressed, his own words turn over in her world. Kettle shows the one thing it has
 *      that 2016 never had: L's summary line over her friends' thread (Part F item 2). The digest ends on purpose ("That's your
 *      week."), then "You were looking for something last night. Want me to finish it?"
 *   4. HER SEARCH. L opens Search, finishes her sentence (her letters plain, the engine's ending bold), answers, and the top stories
 *      stand as they are: a real results page and real articles at the pane's own breakpoint (Part A item 6). No sponsored card.
 *   5. L'S PRESENT. "I made you something for your birthday." L's window works ("Choosing your photos…"), then a card with one
 *      Play. Pressed, the film plays in her world, whole, with Pause and a progress bar, L silent. ITS END CARD IS THE INSTALL:
 *      "Add Second Thoughts to L" · "Sponsored · new for you at 18" · Add to L · Not now — THE SEAM into Act II.
 *
 * The room does not change in this act. Job 41's Act I (the reading flight, the lavish card, the yellow card) is in git at 2beb00a4.
 */
import { setFont, px } from '../theme/chrome';
import { monoFor, newsFor, sans26, serif26, lineStep, textPx } from '../theme/fonts';
import { PLACE, WEB, V3, KETTLE, CHROME, OS26, roundRect, roundEdge, pill } from '../theme/era4';
import { readHold } from '../readHold';
import { markE4 } from '../../narrative/e4Beats';
import { meetWord } from '../../room/lexicon';
import { playOnce } from '../../audio/tapeAudio';
import { registerPage, personBubble, starIcon, padlockIcon, AI, ANIM_HZ, type Page, type PageApi, type Rect, type LCard } from './lScreen';
import { E4Acts, type Beat, fillIn } from './e4Acts';
import { fillRR, edgeRR, alpha, fit26, type App26 } from './desk26';
import { drawContagionClip, CLIP_LOOP_SECONDS, CLIP_POSTER_SECONDS, startClipSound, stopClipSound, pauseClipSound, resumeClipSound } from './contagionClip';
import { drawLamby26 } from './lambyAvatar26';
import { earlier, wakeClock, dayPart } from './clock26';
import ACTS from '../../../data/dialog/s4_acts.json';
import V from '../../../data/dialog/s4_v3.json';
import BROWSER from '../../../data/dialog/s4_browser.json';
import BOOT from '../../../data/dialog/s4_boot.json';

type Spoken = { text: string[]; audio?: string; seconds?: number };
/** ⚑ S447 — the spoken opening by the part of her day (clock26.ts `dayPart`): the morning's is `hello` itself */
type Hello = Spoken & { at?: Partial<Record<'afternoon' | 'evening' | 'late', { audio: string; say: string; seconds: number }>> };
const A1 = (ACTS as unknown as { act1: {
  b1: { totals: { m: number; e: number; s: number }; hello: Hello; chips: { id: string; label: string }[]; howTo: string; stay: string };
  allow: { title: string; line: string; once: string; always: string; notNow: string; smaller: string; thanks: { once: string; always: string } };
  catchup: { steps: string[]; of: string; messages: { head: string }; mail: { head: string; mum: string };
    photos: { head: string; lines: string[]; window: string }; lastnight: { head: string; line: string }; end: { head: string; line: string };
    kettle: { by: string; lot: string } };
  video: { gift: string; title: string; play: string; pause: string; madeWith: string; making: string[];
    end: { title: string; line: string; sponsor: string; add: string; notNow: string } };
  page: { address: string; path: string; tabs: string[]; sources: string; mistakes: string; readTime: string };
  b2: { lot: { name: string; sub: string; msgs: { who: string; when: string; text: string }[] }; mum: { name: string; msgs: { when: string; text: string }[] };
    dad: { name: string; soft: { when: string; text: string }; original: string[] }; junie: { name: string; msgs: { when: string; text: string }[] };
    says: Record<'lot' | 'mum' | 'dad' | 'junie', string>; soften: Spoken; truth: Spoken; goodCall: Spoken; mail: string };
  b3: { inbox: string; draftTag: string; notSent: string;
    clinic: { from: string; when: string; subject: string; cardLabel: string }; meridian: { from: string; when: string; subject: string; draftWhen: string };
    mum: { from: string; when: string; subject: string; link: { title: string; line: string; fine: string; press: string } };
    says: { clinic: string; meridian: string }; doors: Spoken; finish: string; chips: { id: string; label: string }[]; leaveReply: string };
  b4: { found: string; finishing: string; answerBy: string; answer: Spoken; topStories: string; readMore: string };
  witness: Record<string, string>;
} }).act1;
const SCREEN = (ACTS as unknown as { screen: { apps: Record<string, string>; original: { originalLabel: string }; os: { apps: Record<string, string> } } }).screen;
const CLIP_WORDS = V.clip as unknown as { title: string; length: string; recommended: string };
const B1 = A1.b1, B2 = A1.b2, B3 = A1.b3, B4 = A1.b4, AL = A1.allow, CU = A1.catchup, VD = A1.video, PG = A1.page, W = A1.witness;
const CLINIC_LINES = (V.mail.emails.clinic as { lines: string[] }).lines;
const NUMBER = ((V as unknown as { clinic: { start: number } }).clinic.start + 3).toLocaleString('en-GB');
const REPLY = (BROWSER as unknown as { enquiry: { reply: string[] } }).enquiry.reply;
const DRAFT = (V.mail.emails.draft as { lines: string[] }).lines;
const SEARCH = (BOOT as unknown as { search: { typed: string; completions: string[] } }).search;
interface Article { id: string; mast: string; date: string; head: string; body: string[]; readings?: { label: string; text: string }[];
  source: string; look: string; address?: string; nav?: string[]; summary?: string[]; mostRead?: string[] }
const ARTICLES = (V as unknown as { news: { articles: Article[] } }).news.articles;
const SITE = (V as unknown as { news: { site: { mostRead: string; summaryTitle: string; summaryFine: string } } }).news.site;
/** ⚑ S447 (his answer E2 of 30 Nov, after seeing the two pictures: "Remove it") — the Kestrel story (the US report) no longer carries
 *  Mum's label: no "Shared by Mum" pill on its search result, no note of hers under its headline (s4_v3.json keeps both words as
 *  `_retiredS447…`). What the story does on its own is kept, keyed on the story: it names "exploratory therapy", so opening it meets
 *  that word in the Lexicon (and files its record line, as every story does) */
const EXPLORATORY_STORY = 'hhs';

type Who = 'lot' | 'mum' | 'dad' | 'junie';
const WHO: Who[] = ['lot', 'mum', 'dad', 'junie'];
const AVATAR: Record<Who, { fill: string; mark: string }> = {
  lot: { fill: KETTLE.avatarHouse, mark: 'L' }, mum: { fill: KETTLE.avatarMum, mark: 'M' },
  dad: { fill: KETTLE.avatarDad, mark: 'D' }, junie: { fill: KETTLE.avatarJunie, mark: 'J' }
};
type MailId = 'clinic' | 'meridian' | 'mum';

// ── the small marks of her week (Act II's making used them; the film's poster still does) ──
export type Kind = 'message' | 'email' | 'search' | 'photo';
export function kindIcon(ctx: CanvasRenderingContext2D, k: Kind, x: number, y: number, ink: string): void {
  if (k === 'message') { roundRect(ctx, x, y, 14, 10, 4, ink); px(ctx, x + 3, y + 10, 3, 3, ink); }
  else if (k === 'email') { px(ctx, x, y + 1, 14, 10, ink); px(ctx, x + 1, y + 2, 12, 8, WEB.card); px(ctx, x + 2, y + 3, 5, 1, ink); px(ctx, x + 7, y + 3, 5, 1, ink); px(ctx, x + 5, y + 4, 4, 2, ink); }
  else if (k === 'search') { roundRect(ctx, x, y, 10, 10, 5, ink); px(ctx, x + 2, y + 2, 6, 6, WEB.card); px(ctx, x + 9, y + 9, 3, 3, ink); px(ctx, x + 11, y + 11, 2, 2, ink); }
  else { px(ctx, x, y, 14, 11, ink); px(ctx, x + 1, y + 1, 12, 9, PLACE.sky); px(ctx, x + 2, y + 6, 10, 3, PLACE.plant); px(ctx, x + 9, y + 2, 2, 2, PLACE.sunHi); }
}

/** a line that does not fit its room ends in an ellipsis */
function fitEnd(ctx: CanvasRenderingContext2D, text: string, w: number): string { return fit26(ctx, text, w); }
/** ⚑ S440 — a paragraph in a given font, wrapped to `w`, its lines `step` apart; returns its height */
function para(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, font: string, step: number, ink: string): number {
  ctx.font = font; ctx.textBaseline = 'top'; ctx.fillStyle = ink;
  const lines: string[] = []; let line = '';
  for (const wd of text.split(' ')) {
    const t = line ? `${line} ${wd}` : wd;
    if (ctx.measureText(t).width > w && line) { lines.push(line); line = wd; } else line = t;
  }
  if (line) lines.push(line);
  // no lone word on a last line (his 24 Nov rule): it takes the line above's last word where that line keeps two or more
  if (lines.length >= 2 && !lines[lines.length - 1].includes(' ')) {
    const prev = lines[lines.length - 2].split(' ');
    const moved = `${prev[prev.length - 1]} ${lines[lines.length - 1]}`;
    if (prev.length >= 3 && ctx.measureText(moved).width <= w) { lines[lines.length - 2] = prev.slice(0, -1).join(' '); lines[lines.length - 1] = moved; }
  }
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * step));
  return lines.length * step;
}
const hair = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void => px(ctx, x, y, w, 1, OS26.winRule);

// ── Kettle ──────────────────────────────────────────────────────────────────
const ROW_H = 54;
function preview(who: Who): string {
  if (who === 'lot') { const m = B2.lot.msgs[B2.lot.msgs.length - 1]; return `${m.who.toLowerCase()}: ${m.text}`; }
  if (who === 'dad') return B2.dad.soft.text;
  const msgs = who === 'mum' ? B2.mum.msgs : B2.junie.msgs;
  return msgs[msgs.length - 1].text;
}
/** ⚑ S445 (Part E item 4) — a row's time: this morning's, at its distance before the minute her screen woke (clock26.ts) */
function timeOf(who: Who): string {
  if (who === 'lot') return earlier(B2.lot.msgs[B2.lot.msgs.length - 1].when);
  if (who === 'dad') return earlier(B2.dad.soft.when);
  return earlier((who === 'mum' ? B2.mum.msgs : B2.junie.msgs).slice(-1)[0].when);
}
function nameOf(who: Who): string { return who === 'lot' ? B2.lot.name : who === 'mum' ? B2.mum.name : who === 'dad' ? B2.dad.name : B2.junie.name; }
function avatar(ctx: CanvasRenderingContext2D, who: Who, x: number, y: number, d: number): void {
  roundRect(ctx, x, y, d, d, Math.floor(d / 2), AVATAR[who].fill);
  ctx.font = sans26(Math.round(d * 0.45), 600); ctx.textBaseline = 'top'; ctx.fillStyle = WEB.ink;
  const mw = Math.ceil(ctx.measureText(AVATAR[who].mark).width);
  ctx.fillText(AVATAR[who].mark, x + Math.round((d - mw) / 2), y + Math.round(d * 0.26));
}
const KETTLE_ST = (ACTS as unknown as { act2: { b6: { mute: string; muted: string } } }).act2.b6;
const MUTED_BY = (V as unknown as { messenger: { junie: { previewMuted: string } } }).messenger.junie.previewMuted;
/** Kettle's chat list (⚑ S440: names at 600, previews at 400 — the real metrics, E4-04) */
function drawKettleList(ctx: CanvasRenderingContext2D, pr: Rect, page: Page, api: PageApi): void {
  px(ctx, pr.x, pr.y, pr.w, pr.h, KETTLE.ground);
  const read = (page.read as Who[] | undefined) ?? [];
  const muted = (page.muted as Who[] | undefined) ?? [];
  WHO.forEach((who, i) => {
    const y = pr.y + 8 + i * ROW_H, x = pr.x + 10, w = pr.w - 20;
    roundEdge(ctx, x, y, w, ROW_H - 6, 10, KETTLE.rowEdge, KETTLE.row);
    avatar(ctx, who, x + 10, y + 8, 32);
    // ⚑ S445 — a row shows its newest message's time: Dad's, once Second Thoughts has answered him as her, is that minute
    const tx0 = x + 52, time = who === 'dad' && page.sent && page.sentAt ? String(page.sentAt) : timeOf(who);
    ctx.font = monoFor(10);
    const tw = Math.ceil(ctx.measureText(time).width);
    const showTime = w - 52 - tw - 18 >= 40;
    const nameRoom = w - 52 - (showTime ? tw + 18 : 10), previewRoom = w - 52 - 34;
    ctx.font = sans26(13, 600); ctx.textBaseline = 'top'; ctx.fillStyle = KETTLE.ink;
    const isMuted = muted.includes(who);
    if (nameRoom >= 14) ctx.fillText(fitEnd(ctx, isMuted ? `${nameOf(who)} · ${KETTLE_ST.muted}` : nameOf(who), nameRoom), tx0, y + 9);
    ctx.font = sans26(12, 400); ctx.fillStyle = KETTLE.sub;
    const p = isMuted ? MUTED_BY : who === 'dad' && page.sent ? String(page.sent) : preview(who);
    if (previewRoom >= 14) ctx.fillText(fitEnd(ctx, p, Math.min(previewRoom, Math.max(14, w - 120))), tx0, y + 28);
    if (showTime) { ctx.font = monoFor(10); ctx.fillStyle = KETTLE.sub; ctx.fillText(time, x + w - tw - 10, y + 9); }
    if (!read.includes(who)) { roundRect(ctx, x + w - 26, y + 26, 16, 16, 8, isMuted ? KETTLE.mutedBadge : KETTLE.badge); setFont(ctx, 10); ctx.fillStyle = KETTLE.badgeInk; ctx.fillText('1', x + w - 21, y + 29); }
    if (who === 'dad' && (page.told || api.screen.originalStage !== 'told') && api.screen.originalStage !== 'gone') {
      if (api.screen.originalStage === 'locked') { starIcon(ctx, x + w - 46, y + 27, 12, WEB.faint); padlockIcon(ctx, x + w - 40, y + 31, CHROME.ink); }
      else starIcon(ctx, x + w - 46, y + 27, 12, AI.mark);
    }
    if (isMuted) px(ctx, x + 1, y + 1, 3, ROW_H - 8, KETTLE.mutedBadge);
    api.screen.anchor(`row-${who}`, { x, y, w: Math.min(w, 200), h: ROW_H - 6 });
    if (page.menu === who) {
      const mx = x + 140, my = y + 30, mw = 76, mh = 24;
      roundRect(ctx, mx + 2, my + 2, mw, mh, 6, V3.grey);
      roundEdge(ctx, mx, my, mw, mh, 6, V3.edge, V3.card);
      roundRect(ctx, mx + 3, my + 3, mw - 6, mh - 6, 4, WEB.accentSoft);
      setFont(ctx, 11); ctx.fillStyle = V3.ink; ctx.fillText(KETTLE_ST.mute, mx + 12, my + 6);
      api.screen.anchor('menu-mute', { x: mx, y: my, w: mw, h: mh });
    }
  });
}
/**
 * a thread. ⚑ S440 (Part F item 2) — the group's thread carries Kettle's 2025 summary line at its head: "Summary by L", in the
 * summaries' own italic, ABOVE her friends' messages (never on them), and their own words under it as they wrote them.
 */
function drawKettleThread(ctx: CanvasRenderingContext2D, pr: Rect, page: Page, api: PageApi): void {
  px(ctx, pr.x, pr.y, pr.w, pr.h, KETTLE.ground);
  const who = page.who as Who;
  const x = pr.x + 14, w = pr.w - 28;
  avatar(ctx, who, x, pr.y + 10, 26);
  ctx.font = sans26(13, 600); ctx.textBaseline = 'top'; ctx.fillStyle = KETTLE.ink;
  ctx.fillText(nameOf(who), x + 34, pr.y + 10);
  if (who === 'lot') { ctx.font = sans26(11, 400); ctx.fillStyle = KETTLE.sub; ctx.fillText(B2.lot.sub, x + 34, pr.y + 27); }
  px(ctx, pr.x, pr.y + 44, pr.w, 1, KETTLE.rowEdge);
  let y = pr.y + 54;
  const when = (t: string, yy: number): void => { ctx.font = monoFor(10); ctx.fillStyle = KETTLE.sub; ctx.fillText(earlier(t), x + w - 40, yy); };
  if (who === 'lot' && page.summary) {
    // the machine's line, marked as the machine's: a glyph, its label, its words in italic, and a hairline under it
    starIcon(ctx, x, y + 1, 11, AI.mark);
    ctx.font = sans26(11, 600); ctx.fillStyle = KETTLE.sub; ctx.fillText(CU.kettle.by, x + 16, y);
    ctx.font = `italic ${sans26(13, 400)}`; ctx.fillStyle = KETTLE.ink; ctx.fillText(fitEnd(ctx, CU.kettle.lot, w - 16), x + 16, y + 17);
    y += 40; px(ctx, x, y - 6, w, 1, KETTLE.rowEdge); y += 4;
  }
  if (who === 'dad') {
    const s = api.screen, open = s.originalOpen === 'dad';
    if (open) {
      setFont(ctx, 10); ctx.fillStyle = KETTLE.sub; ctx.fillText(SCREEN.original.originalLabel, x, y); y += 16;
      for (const line of B2.dad.original) { const b = personBubble(ctx, x, y, w - 60, line, 14); y += b.h + 8; }
      when(B2.dad.soft.when, pr.y + 56);
    } else {
      const b = personBubble(ctx, x, y, w - 60, B2.dad.soft.text, 14); when(B2.dad.soft.when, y + 4); y += b.h + 8;
    }
    if (page.told || s.originalStage !== 'told') y += s.drawOriginalTag(ctx, x, y, 'dad', api) + 10;
    const mine = page.sent ? String(page.sent) : page.typed ? String(page.typed) : '';
    if (mine) {
      setFont(ctx, 14);
      const tw = Math.ceil(ctx.measureText(mine).width), bw = tw + 20, bx = x + w - bw;
      roundRect(ctx, bx, y, bw, 28, 10, KETTLE.mine);
      ctx.fillStyle = KETTLE.ink; ctx.fillText(mine, bx + 10, y + 7);
      if (page.sent) { ctx.font = monoFor(10); ctx.fillStyle = KETTLE.sub; const lw = Math.ceil(ctx.measureText(String(page.sentAt ?? '')).width); ctx.fillText(String(page.sentAt ?? ''), bx - lw - 6, y + 9); }
    }
    return;
  }
  const msgs = who === 'lot' ? B2.lot.msgs : who === 'mum' ? B2.mum.msgs : B2.junie.msgs;
  for (const m of msgs as { who?: string; when: string; text: string }[]) {
    if (m.who) { ctx.font = sans26(11, 600); ctx.fillStyle = KETTLE.sub; ctx.fillText(m.who, x + 2, y); y += 15; }
    const b = personBubble(ctx, x, y, w - 60, m.text, 14);
    when(m.when, y + 4);
    y += b.h + 10;
  }
}

// ── Larkpost ────────────────────────────────────────────────────────────────
const MAIL_ROWS: { id: MailId; from: string; when: string; subject: string; draft?: boolean }[] = [
  { id: 'meridian', from: B3.meridian.from, when: B3.meridian.when, subject: B3.meridian.subject, draft: true },
  { id: 'clinic', from: B3.clinic.from, when: B3.clinic.when, subject: B3.clinic.subject },
  { id: 'mum', from: B3.mum.from, when: B3.mum.when, subject: B3.mum.subject }
];
function drawInbox(ctx: CanvasRenderingContext2D, pr: Rect, page: Page, api: PageApi): void {
  const read = (page.read as MailId[] | undefined) ?? [];
  ctx.font = sans26(15, 600); ctx.textBaseline = 'top'; ctx.fillStyle = V3.ink; ctx.fillText(B3.inbox, pr.x + 16, pr.y + 12);
  MAIL_ROWS.forEach((m, i) => {
    const y = pr.y + 40 + i * 60, x = pr.x + 16, w = pr.w - 32;
    if (!read.includes(m.id)) fillRR(ctx, x - 10, y + 10, 7, 7, 3.5, AI.mark);
    ctx.font = sans26(13, read.includes(m.id) ? 400 : 600); ctx.fillStyle = V3.ink; ctx.fillText(fitEnd(ctx, m.from, w - 90), x, y + 4);
    ctx.font = sans26(12, 400); ctx.fillStyle = V3.ink; ctx.fillText(fitEnd(ctx, m.subject, w - 10), x, y + 23);
    if (m.draft) { ctx.font = sans26(11, 600); const dw = Math.ceil(ctx.measureText(B3.draftTag).width) + 14; pill(ctx, x + w - 70 - dw, y + 3, dw, 17, PLACE.textileHi); ctx.fillStyle = WEB.ink; ctx.fillText(B3.draftTag, x + w - 63 - dw, y + 5); }
    ctx.font = monoFor(11); ctx.fillStyle = V3.ink2; ctx.fillText(earlier(m.when), x + w - 40, y + 5);
    hair(ctx, x, y + 52, w);
    api.screen.anchor(`mail-${m.id}`, { x, y, w: Math.min(w, 220), h: 50 });
  });
}
function mailHead(ctx: CanvasRenderingContext2D, pr: Rect, from: string, subject: string, when: string): number {
  ctx.font = sans26(17, 600); ctx.textBaseline = 'top'; ctx.fillStyle = V3.ink;
  const h = para(ctx, subject, pr.x + 16, pr.y + 12, pr.w - 32, sans26(17, 600), lineStep(17, 1.3), V3.ink);
  ctx.font = sans26(12, 600); ctx.fillStyle = V3.ink; ctx.fillText(from, pr.x + 16, pr.y + 18 + h);
  ctx.font = monoFor(11); ctx.fillStyle = V3.ink2; ctx.fillText(earlier(when), pr.x + pr.w - 56, pr.y + 18 + h);
  hair(ctx, pr.x + 16, pr.y + 38 + h, pr.w - 32);
  return pr.y + 50 + h;
}
function drawMail(ctx: CanvasRenderingContext2D, pr: Rect, page: Page): void {
  const id = page.mail as MailId, x = pr.x + 16, w = pr.w - 32;
  const body = sans26(13, 400), st = lineStep(13, 1.5);
  if (id === 'clinic') {
    let y = mailHead(ctx, pr, B3.clinic.from, B3.clinic.subject, B3.clinic.when);
    for (const l of CLINIC_LINES) y += para(ctx, l, x, y, w, body, st, V3.ink) + 6;
    y += 6;
    roundEdge(ctx, x, y, 200, 58, 8, V3.ticketEdge, V3.ticket);
    ctx.font = sans26(11, 600); ctx.fillStyle = V3.ink2; ctx.fillText(B3.clinic.cardLabel, x + 12, y + 8);
    ctx.font = newsFor(24); ctx.fillStyle = V3.ink; ctx.fillText(NUMBER, x + 12, y + 24);
    return;
  }
  if (id === 'meridian') {
    let y = mailHead(ctx, pr, B3.meridian.from, B3.meridian.subject, B3.meridian.when);
    for (const l of REPLY) y += para(ctx, l, x, y, w, sans26(12, 400), lineStep(12, 1.45), V3.ink) + 4;
    y += 6;
    // her unsent draft, under it (her own words: as built, never sent)
    const dh = 30 + DRAFT.length * lineStep(13, 1.4);
    roundEdge(ctx, x, y, w, dh, 8, PLACE.textileHi, PLACE.mug);
    ctx.font = sans26(11, 600); ctx.fillStyle = CHROME.ink; ctx.fillText(`${B3.draftTag} · ${earlier(B3.meridian.draftWhen)} · ${B3.notSent}`, x + 12, y + 8);
    let dy = y + 26;
    for (const l of DRAFT) { ctx.font = sans26(13, 400); ctx.fillStyle = WEB.ink; ctx.fillText(l, x + 12, dy); dy += lineStep(13, 1.4); }
    return;
  }
  // (⚑ S445 — Mum's email page is retired, Part E item 1: his "maybe we don't need to see the web pages from Mum". Her email is a row
  //  in the inbox; its link, the one thing the story needs from it, is on L's mail card (`hedgeLink`). Her page is in git at 69a80480.)
}
/**
 * ⚑ S445 (UiB job 42 Part E item 1) — MUM'S LINK, ON L'S MAIL CARD under "Mum sent you a course for parents.": the link card her
 * email carried, made small enough for L's card to keep L's line above it whole (a chat's link preview: the course's own colour as
 * its edge, its name, the partner in small print, Watch). The whole card is the press (hers: it brings LambyVision beside her
 * screen and plays the course); Watch is drawn as its button. Its small print is never cut: it wraps under the name if it must.
 */
const LINK_PAD = 2, LINK_BAR = 4, LINK_TX = 11;
function hedgeLinkLines(ctx: CanvasRenderingContext2D, w: number): string[] {
  ctx.font = sans26(10, 400);
  const room = w - LINK_TX - 6, out: string[] = []; let line = '';
  for (const wd of B3.mum.link.fine.split(' ')) { const t = line ? `${line} ${wd}` : wd; if (ctx.measureText(t).width > room && line) { out.push(line); line = wd; } else line = t; }
  if (line) out.push(line);
  return out;
}
function hedgeLinkHeight(ctx: CanvasRenderingContext2D, w: number): number {
  return LINK_PAD + lineStep(12, 1.2) + 1 + hedgeLinkLines(ctx, w).length * lineStep(10, 1.2) + LINK_PAD;
}
function hedgeLink(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, on: boolean): { hit: Rect; press: Rect } {
  const L = B3.mum.link, h = hedgeLinkHeight(ctx, w), fine = hedgeLinkLines(ctx, w);
  edgeRR(ctx, x, y, w, h, 7, on ? V3.ink2 : V3.edge, on ? OS26.winSide : V3.card);
  fillRR(ctx, x + 1, y + 1, LINK_BAR, h - 2, 2, PLACE.bookAlt);
  ctx.font = sans26(11, 600); ctx.textBaseline = 'top';
  // Watch on the name's row, never over the small print (which begins under it)
  const bw = Math.ceil(ctx.measureText(L.press).width) + 18, bh = lineStep(12, 1.2), bx = x + w - bw - 4, by = y + LINK_PAD;
  pill(ctx, bx, by, bw, bh, V3.primary); ctx.fillStyle = V3.primaryInk; ctx.fillText(L.press, bx + 9, by + Math.max(1, Math.round((bh - textPx(11, 'e4')) / 2)));
  ctx.font = sans26(12, 600); ctx.fillStyle = V3.ink; ctx.fillText(fitEnd(ctx, L.title, bx - x - LINK_TX - 6), x + LINK_TX, y + LINK_PAD + 1);
  ctx.font = sans26(10, 400); ctx.fillStyle = CHROME.hint;
  fine.forEach((l, i) => ctx.fillText(l, x + LINK_TX, y + LINK_PAD + lineStep(12, 1.2) + 1 + i * lineStep(10, 1.2)));
  return { hit: { x, y, w, h }, press: { x: bx, y: by, w: bw, h: bh } };
}

// ── ⚑ S440 — Photos: her week's pictures, read by L (no faces: the shapes of a week) ─────────────────────────────────────────
const PHOTO_COLS = [OS26.wallSky, OS26.wallPeach, OS26.wallMint, OS26.wallRose, OS26.wallLilac, PLACE.sky];
function drawPhotos(ctx: CanvasRenderingContext2D, pr: Rect): void {
  px(ctx, pr.x, pr.y, pr.w, pr.h, OS26.win);
  const gx0 = pr.x + Math.round((pr.w - (5 * Math.floor(Math.min((pr.w - 48) / 5, (pr.h - 80) / 3)) + 16)) / 2);
  ctx.font = sans26(15, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk; ctx.fillText(SCREEN.os.apps.photos, gx0, pr.y + 12);
  ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(CU.photos.window, gx0, pr.y + 33);
  // three rows of five, sized to the window (no empty band under the last row)
  const cols = 5, rows = 3, gap = 4, y0 = pr.y + 56;
  const cw = Math.floor(Math.min((pr.w - 32 - gap * (cols - 1)) / cols, (pr.y + pr.h - 16 - y0 - gap * (rows - 1)) / rows));
  const x0 = pr.x + Math.round((pr.w - (cols * cw + gap * (cols - 1))) / 2);
  for (let i = 0; i < cols * rows; i++) {
    const x = x0 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (cw + gap);
    const c = PHOTO_COLS[(i * 7) % PHOTO_COLS.length];
    const g = ctx.createLinearGradient(x, y, x, y + cw); g.addColorStop(0, c); g.addColorStop(1, alpha(OS26.win, 0.6));
    ctx.fillStyle = g; ctx.fillRect(x, y, cw, cw);
    // a plain thing in each: a sun, a hill, a cake with candles (her birthday), a window, a tree — never a face
    const k = i % 5, cx = x + cw / 2, cy = y + cw / 2;
    if (k === 0) { fillRR(ctx, cx - 7, cy - 12, 14, 14, 7, PLACE.sunHi); px(ctx, x, y + cw - 18, cw, 18, PLACE.plant); }
    else if (k === 1) { fillRR(ctx, cx - 16, cy + 2, 32, 16, 4, OS26.win); px(ctx, cx - 16, cy + 2, 32, 4, OS26.wallRose); for (let j = 0; j < 4; j++) px(ctx, cx - 11 + j * 7, cy - 8, 2, 9, OS26.appPhotos); }
    else if (k === 2) { ctx.fillStyle = PLACE.plant; ctx.beginPath(); ctx.moveTo(x, y + cw); ctx.lineTo(x + cw * 0.45, y + cw * 0.45); ctx.lineTo(x + cw, y + cw); ctx.fill(); }
    else if (k === 3) { px(ctx, cx - 14, cy - 14, 28, 28, alpha(OS26.win, 0.8)); px(ctx, cx - 1, cy - 14, 2, 28, OS26.winControl); px(ctx, cx - 14, cy - 1, 28, 2, OS26.winControl); }
    else { px(ctx, cx - 2, cy, 4, 16, PLACE.book); fillRR(ctx, cx - 12, cy - 16, 24, 20, 10, PLACE.plant); }
  }
}
// ── ⚑ S440 — Last night: her unfinished search, as she left it ──────────────────────────────────────────────────────────────
function drawLastNight(ctx: CanvasRenderingContext2D, pr: Rect): void {
  px(ctx, pr.x, pr.y, pr.w, pr.h, OS26.win);
  const h = toolbar(ctx, pr, `${PG.address}`, '', null, '');
  const x = pr.x + 16, w = pr.w - 32, y = pr.y + h + 26;
  ctx.font = sans26(20, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.appSearch; ctx.fillText('Lantern', x, y - 4);
  edgeRR(ctx, x, y + 30, w, 40, 20, OS26.winEdge, OS26.win);
  lens(ctx, x + 14, y + 43, OS26.winInk2);
  ctx.font = sans26(14, 400); ctx.fillStyle = OS26.winInk; ctx.fillText(fitEnd(ctx, `${SEARCH.typed}|`, w - 50), x + 38, y + 41);
  ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(CU.lastnight.head, x, y + 84);
}

// ── ⚑ S440 — the browser's furniture (E4-08): ‹ › ↻ and the address, the domain dark and the path grey ────────────────────────
function lens(ctx: CanvasRenderingContext2D, x: number, y: number, ink: string): void {
  ctx.strokeStyle = ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x + 5, y + 5, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 9, y + 9); ctx.lineTo(x + 13, y + 13); ctx.stroke();
}
/** the toolbar: returns its height. `back`: her ‹ (the page's back arrow, pressable) or null (decorative, faint) */
function toolbar(ctx: CanvasRenderingContext2D, pr: Rect, domain: string, path: string, api: PageApi | null, back: string | null): number {
  const y = pr.y, h = 38;
  px(ctx, pr.x, y, pr.w, h, OS26.winTitle);
  const on = !!api && !!back && api.hover === back;
  if (api && back) { edgeRR(ctx, pr.x + 8, y + 7, 26, 24, 8, on ? OS26.winInk2 : OS26.winEdge, on ? OS26.winSideOn : OS26.win); api.control({ x: pr.x + 6, y: y + 5, w: 30, h: 28, id: back }); }
  ctx.strokeStyle = api && back ? OS26.winInk : alpha(OS26.winControl, 0.9); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pr.x + 24, y + 13); ctx.lineTo(pr.x + 18, y + 19); ctx.lineTo(pr.x + 24, y + 25); ctx.stroke();
  ctx.strokeStyle = alpha(OS26.winControl, 0.9);
  ctx.beginPath(); ctx.moveTo(pr.x + 44, y + 13); ctx.lineTo(pr.x + 50, y + 19); ctx.lineTo(pr.x + 44, y + 25); ctx.stroke();
  ctx.beginPath(); ctx.arc(pr.x + 70, y + 19, 5.5, -Math.PI * 0.2, Math.PI * 1.5); ctx.stroke();
  ctx.lineCap = 'butt';
  const ax = pr.x + 88, aw = pr.w - 88 - 12;
  fillRR(ctx, ax, y + 7, aw, 24, 12, OS26.winSide);
  // the site-info glyph (a small lock) and the address
  fillRR(ctx, ax + 10, y + 16, 8, 7, 1.5, OS26.winInk2); ctx.strokeStyle = OS26.winInk2; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ax + 14, y + 16, 2.6, Math.PI, 0); ctx.stroke();
  ctx.font = sans26(12, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk;
  const dw = Math.ceil(ctx.measureText(domain).width);
  ctx.fillText(domain, ax + 26, y + 12);
  ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(fitEnd(ctx, path, aw - 36 - dw), ax + 26 + dw, y + 12);
  hair(ctx, pr.x, y + h - 1, pr.w);
  return h;
}

// ── ⚑ S440 — her search, at the pane's breakpoint (E4-07): the query, the tabs, L's answer and its sources, the stories ────────
function drawSearch(ctx: CanvasRenderingContext2D, pr: Rect, page: Page, api: PageApi): number {
  px(ctx, pr.x, pr.y, pr.w, Math.max(pr.h, 900), OS26.win);
  const results = page.stage === 'results';
  const q = results ? String(page.query ?? '') : SEARCH.typed;
  const th = toolbar(ctx, pr, PG.address, results ? PG.path : '', null, null);
  const x = pr.x + 16, w = pr.w - 32;
  let y = pr.y + th + 14;
  ctx.font = sans26(18, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.appSearch; ctx.fillText('Lantern', x, y);
  y += 30;
  edgeRR(ctx, x, y, w, 38, 19, OS26.winEdge, OS26.win);
  lens(ctx, x + 14, y + 12, OS26.winInk2);
  ctx.font = sans26(14, 400); ctx.fillStyle = OS26.winInk;
  ctx.fillText(fitEnd(ctx, results ? q : `${q}${page.stage === 'typed' ? '|' : ''}`, w - 70), x + 38, y + 11);
  drawLamby26(ctx, x + w - 20, y + 19, 18, { state: results ? 'rest' : 'working', step: api.screen.avatarStep });
  y += 46;
  if (!results) {
    const n = (page.shown as number | undefined) ?? 0;
    if (n > 0) {
      ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(B4.finishing, x + 4, y); y += 22;
      for (let i = 0; i < n; i++) {
        const c = SEARCH.completions[i], picked = page.pick === i;
        if (picked) fillRR(ctx, x - 6, y - 5, w + 12, 30, 8, WEB.accentSoft);
        lens(ctx, x + 2, y + 2, OS26.winControl);
        // her letters plain, the engine's ending bold (the real inversion: "finishing her sentence" can be seen)
        ctx.font = sans26(14, 400); ctx.fillStyle = OS26.winInk;
        const mine = c.startsWith(SEARCH.typed) ? SEARCH.typed : '';
        ctx.fillText(mine, x + 26, y);
        const mw = Math.ceil(ctx.measureText(mine).width);
        ctx.font = sans26(14, 600); ctx.fillText(fitEnd(ctx, c.slice(mine.length), w - 30 - mw), x + 26 + mw, y);
        api.anchor(`completion-${i}`, { x: x + 20, y: y - 4, w: 220, h: 26 });
        y += 32;
      }
    }
    return y - pr.y;
  }
  // the tabs: All underlined
  let tx = x;
  PG.tabs.forEach((t, i) => {
    ctx.font = sans26(12, i === 0 ? 600 : 400); ctx.fillStyle = i === 0 ? OS26.winInk : OS26.winInk2; ctx.fillText(t, tx, y);
    const tw = Math.ceil(ctx.measureText(t).width);
    if (i === 0) px(ctx, tx, y + 19, tw, 2, OS26.appSearch);
    tx += tw + 18;
  });
  y += 22; hair(ctx, pr.x, y, pr.w); y += 16;
  if (page.answer) {
    // L's answer, labelled as L's, with the sources it read under it
    const ah0 = y;
    const st = lineStep(14, 1.5), text = B4.answer.text.join(' ');
    ctx.font = sans26(14, 400);
    const lines = Math.max(1, Math.ceil(ctx.measureText(text).width / (w - 28)) + 1);
    const ah = 40 + lines * st + 40;
    fillRR(ctx, x, ah0, w, ah, 14, WEB.accentSoft);
    drawLamby26(ctx, x + 22, ah0 + 20, 18, { state: 'rest', step: api.screen.avatarStep });
    ctx.font = sans26(12, 600); ctx.fillStyle = WEB.accentInk; ctx.fillText(B4.answerBy, x + 38, ah0 + 13);
    const used = para(ctx, text, x + 14, ah0 + 38, w - 28, sans26(14, 400), st, OS26.winInk);
    let cx2 = x + 14; const cy = ah0 + 38 + used + 10;
    ctx.font = sans26(11, 600); ctx.fillStyle = WEB.accentInk; ctx.fillText(PG.sources, cx2, cy + 4); cx2 += Math.ceil(ctx.measureText(PG.sources).width) + 10;
    for (const a of ARTICLES) {
      ctx.font = sans26(11, 400);
      const cw = Math.ceil(ctx.measureText(a.mast).width) + 24;
      if (cx2 + cw > x + w - 10) break;
      fillRR(ctx, cx2, cy, cw, 20, 10, OS26.win);
      fillRR(ctx, cx2 + 6, cy + 6, 8, 8, 4, a.look === 'tabloid' ? PLACE.book : a.look === 'tech' ? OS26.appSearch : OS26.appLark);
      ctx.fillStyle = OS26.winInk; ctx.fillText(a.mast, cx2 + 18, cy + 3);
      cx2 += cw + 6;
    }
    y = Math.max(cy + 30, ah0 + ah) + 4;
    ctx.font = sans26(11, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(PG.mistakes, x + 2, y); y += 26;
  }
  if (!page.stories) return y - pr.y;
  ctx.font = sans26(15, 600); ctx.fillStyle = OS26.winInk; ctx.fillText(B4.topStories, x, y); y += 26;
  ARTICLES.forEach((a, i) => {
    const y0 = y, on = api.hover === `story-${i}`;
    const hl = serif26(17, 700), hs = lineStep(17, 1.25);
    ctx.font = hl;
    const lines = Math.max(1, Math.ceil(ctx.measureText(a.head).width / (w - 24)));
    const rh = 22 + lines * hs + 26;
    if (on) fillRR(ctx, x - 8, y0 - 6, w + 16, rh + 4, 8, OS26.winSide);
    fillRR(ctx, x, y + 2, 12, 12, 6, a.look === 'tabloid' ? PLACE.book : a.look === 'tech' ? OS26.appSearch : OS26.appLark);
    ctx.font = sans26(12, 600); ctx.fillStyle = OS26.winInk; ctx.fillText(a.mast, x + 18, y);
    ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(fitEnd(ctx, a.address ?? '', w - 160), x + 26 + Math.ceil(ctx.measureText(a.mast).width) + 10, y);
    y += 22;
    y += para(ctx, a.head, x, y, w - 24, hl, hs, OS26.winInk) + 4;
    ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(a.date, x, y); y += 20;
    api.control({ x: x - 8, y: y0 - 6, w: w + 16, h: y - y0 + 6, id: `story-${i}` });
    api.anchor(`story-${i}`, { x: x - 8, y: y0 - 6, w: w + 16, h: y - y0 + 6 });
    y += 6; hair(ctx, x, y, w); y += 16;
  });
  return y - pr.y + 10;
}

/**
 * ⚑ S440 — A STORY, AS A NEWS SITE ON A LARGE PHONE (E4-09; his "doesn't read as a news article"): the toolbar and its address,
 * the masthead and its sections, the kicker, the headline in the vendored serif at 700 (24/30) (⚑ S447: no "Shared by Mum" under it),
 * the byline row between hairlines, a lead picture with no faces, the body at 16/25, the two readings as two subheaded passages
 * of equal weight in the flow (never boxes side by side), the source under a hairline, and Most read. As it is, not edited by
 * the AI (26-6).
 */
function drawStory(ctx: CanvasRenderingContext2D, pr: Rect, page: Page, api: PageApi): number {
  const a = ARTICLES[page.i as number]; if (!a) return 0;
  px(ctx, pr.x, pr.y, pr.w, Math.max(pr.h, 1400), OS26.win);
  const [domain, ...rest] = (a.address ?? '').split('/');
  let y = pr.y + toolbar(ctx, pr, domain, rest.length ? `/${rest.join('/')}` : '', api, 'page-back');
  const x = pr.x + 18, w = pr.w - 36;
  const tab = a.look === 'tabloid', tech = a.look === 'tech';
  const accent = tab ? PLACE.book : tech ? OS26.appSearch : OS26.appLark;
  // the masthead bar and its sections
  if (tab) { px(ctx, pr.x, y, pr.w, 44, PLACE.book); ctx.font = sans26(22, 600); ctx.textBaseline = 'top'; ctx.fillStyle = WEB.card; ctx.fillText(a.mast.toUpperCase(), x, y + 10); }
  else { ctx.font = serif26(24, 700); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk; ctx.fillText(a.mast, x, y + 10); }
  y += 46;
  let nx = x;
  for (const n of a.nav ?? []) { ctx.font = sans26(12, tab ? 600 : 400); ctx.fillStyle = tab ? PLACE.book : OS26.winInk2; ctx.fillText(n, nx, y + 4); nx += Math.ceil(ctx.measureText(n).width) + 16; }
  y += 24; hair(ctx, pr.x, y, pr.w); y += 16;
  // the kicker (the section, in the section's colour)
  const section = (a.date.split('·')[1] ?? '').trim();
  ctx.font = sans26(12, 600); ctx.fillStyle = accent; ctx.fillText(section.toUpperCase(), x, y); y += 22;
  // the headline
  y += para(ctx, a.head, x, y, w, tab ? sans26(23, 600) : serif26(24, 700), tab ? lineStep(23, 1.2) : lineStep(24, 1.22), OS26.winInk) + 12;
  // the byline row, between hairlines
  hair(ctx, x, y, w); y += 10;
  ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2;
  const mins = Math.max(1, Math.round((a.body.join(' ') + (a.readings ?? []).map((r) => r.text).join(' ')).split(' ').length / 200));
  ctx.fillText(`${a.date} · ${fillIn(PG.readTime, { n: String(mins) })}`, x, y); y += 22;
  hair(ctx, x, y, w); y += 16;
  // the lead picture (an invented one, no faces: the calm shapes of the period's stock pictures)
  const ph = Math.round(w / 2);
  leadPicture(ctx, x, y, w, ph, a.id); y += ph + 20;
  // the body, at reading size, a blank line between paragraphs
  const bf = serif26(16, 400), bs = lineStep(16, 1.55);
  for (const b of a.body) y += para(ctx, b, x, y, w, bf, bs, OS26.winInk) + 14;
  // the two readings, in the flow: a subhead, then its paragraph, of equal weight
  for (const r of a.readings ?? []) {
    y += 4;
    ctx.font = sans26(15, 600); ctx.fillStyle = OS26.winInk; ctx.fillText(r.label, x, y); y += lineStep(15, 1.4) + 2;
    y += para(ctx, r.text, x, y, w, bf, bs, OS26.winInk) + 14;
  }
  // the source, under a hairline
  hair(ctx, x, y, w); y += 12;
  y += para(ctx, a.source, x, y, w, sans26(12, 400), lineStep(12, 1.45), OS26.winInk2) + 22;
  // Most read, with its numerals
  if (a.mostRead?.length) {
    ctx.font = sans26(14, 600); ctx.fillStyle = OS26.winInk; ctx.fillText(SITE.mostRead, x, y); y += 26;
    a.mostRead.forEach((m, i) => {
      ctx.font = serif26(22, 700); ctx.fillStyle = accent; ctx.fillText(String(i + 1), x, y - 3);
      y += para(ctx, m, x + 28, y, w - 28, sans26(13, 400), lineStep(13, 1.4), OS26.winInk) + 10;
      if (i < a.mostRead!.length - 1) { hair(ctx, x + 28, y - 4, w - 28); y += 6; }
    });
  }
  return y - pr.y + 16;
}
function leadPicture(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, id: string): void {
  const seed = id.length * 37 + id.charCodeAt(0);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, seed % 2 ? OS26.wallSky : OS26.wallLilac); g.addColorStop(1, seed % 3 ? OS26.wallPeach : OS26.wallMint);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  // a skyline of plain blocks and a horizon (an institution's building, a city): nothing alive in it
  ctx.fillStyle = alpha(OS26.winInk, 0.14);
  for (let i = 0; i < 9; i++) { const bw = 18 + ((seed + i * 13) % 26), bh = 30 + ((seed * (i + 3)) % Math.round(h * 0.5)); ctx.fillRect(x + 10 + i * Math.round(w / 9), y + h - bh, bw, bh); }
  px(ctx, x, y + h - 10, w, 10, alpha(OS26.winInk, 0.2));
  fillRR(ctx, x + w - 70, y + 18, 34, 34, 17, alpha(OS26.win, 0.7));
}

// ── ⚑ S440 — L's present: the player, in her world (E4-12: a real player bar with pause, the "Made with AI" pill) ─────────────
function playerFrame(pr: Rect): Rect {
  const h = Math.min(Math.round((pr.w - 32) * 9 / 16), pr.h - 52 - 46), w = Math.round(h * 16 / 9);
  return { x: pr.x + Math.round((pr.w - w) / 2), y: pr.y + 52, w, h };
}
function drawPlayer(ctx: CanvasRenderingContext2D, pr: Rect, page: Page, api: PageApi): void {
  px(ctx, pr.x, pr.y, pr.w, pr.h, OS26.win);
  const f = playerFrame(pr), stage = page.stage as 'playing' | 'paused' | 'ended', t = (page.t as number | undefined) ?? 0;
  // its title and who made it ("Made with AI" is the film's own stamp, in its corner on every frame: said once)
  ctx.font = sans26(14, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk; ctx.fillText(CLIP_WORDS.title, f.x, pr.y + 12);
  ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(VD.title, f.x, pr.y + 32);
  const ft = stage === 'ended' ? CLIP_LOOP_SECONDS - 0.05 : Math.min(CLIP_LOOP_SECONDS - 0.05, t);
  drawContagionClip(ctx, ft, f.x, f.y, f.w, f.h);
  // the bar: Play/Pause (hers), the time, the progress
  const by = f.y + f.h + 8, played = Math.min(CLIP_LOOP_SECONDS, stage === 'ended' ? CLIP_LOOP_SECONDS : t);
  if (stage !== 'ended') {
    const id = stage === 'playing' ? 'video-pause' : 'video-play', on = api.hover === id;
    edgeRR(ctx, f.x, by, 30, 26, 8, on ? OS26.winInk2 : OS26.winEdge, on ? OS26.winSideOn : OS26.winSide);
    ctx.fillStyle = OS26.winInk;
    if (stage === 'playing') { px(ctx, f.x + 10, by + 7, 3, 12, OS26.winInk); px(ctx, f.x + 17, by + 7, 3, 12, OS26.winInk); }
    else { ctx.beginPath(); ctx.moveTo(f.x + 11, by + 6); ctx.lineTo(f.x + 21, by + 13); ctx.lineTo(f.x + 11, by + 20); ctx.closePath(); ctx.fill(); }
    api.control({ x: f.x - 2, y: by - 2, w: 34, h: 30, id });
    api.screen.anchor(id, { x: f.x, y: by, w: 30, h: 26 });
  }
  ctx.font = monoFor(11); ctx.fillStyle = OS26.winInk2;
  const lab = `${time(played)} / ${CLIP_WORDS.length}`, lw = Math.ceil(ctx.measureText(lab).width), lx = stage === 'ended' ? f.x : f.x + 40;
  ctx.fillText(lab, lx, by + 7);
  const gx = lx + 8 + lw, gw = f.x + f.w - gx;
  fillRR(ctx, gx, by + 11, gw, 4, 2, OS26.winRule);
  fillRR(ctx, gx, by + 11, Math.max(4, Math.round(gw * played / CLIP_LOOP_SECONDS)), 4, 2, WEB.primary);
  // ⚑ THE END CARD IS THE INSTALL (the player's end-screen idiom, over the last frame)
  if (stage === 'ended') {
    const E = VD.end, cw = Math.min(f.w - 40, 300), ch = 132, cx = f.x + Math.round((f.w - cw) / 2), cy = f.y + Math.round((f.h - ch) / 2);
    // (the whole last frame dimmed, as an end screen does: the slate's own button under the card is gone into the shade, never a
    //  sliver of it at the card's edge)
    ctx.fillStyle = alpha(OS26.winInk, 0.66); ctx.fillRect(f.x, f.y, f.w, f.h);
    edgeRR(ctx, cx, cy, cw, ch, 14, OS26.winEdge, OS26.win);
    ctx.font = sans26(11, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(E.sponsor, cx + 16, cy + 14);
    ctx.font = sans26(15, 600); ctx.fillStyle = OS26.winInk; ctx.fillText(fitEnd(ctx, E.title, cw - 32), cx + 16, cy + 32);
    ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(E.line, cx + 16, cy + 54);
    ctx.font = sans26(12, 600);
    const aw = Math.ceil(ctx.measureText(E.add).width) + 30, nw = Math.ceil(ctx.measureText(E.notNow).width) + 26;
    const bx2 = cx + cw - 16 - aw, by2 = cy + ch - 40;
    const onA = api.hover === 'st-add';
    fillRR(ctx, bx2, by2, aw, 28, 14, WEB.primary); if (onA) fillRR(ctx, bx2, by2, aw, 28, 14, alpha(OS26.win, 0.16));
    ctx.fillStyle = WEB.primaryInk; ctx.fillText(E.add, bx2 + 15, by2 + 7);
    api.control({ x: bx2 - 2, y: by2 - 2, w: aw + 4, h: 32, id: 'st-add' });
    api.screen.anchor('st-add', { x: bx2, y: by2, w: aw, h: 28 });
    if (!page.notNow) {
      const nx = bx2 - 8 - nw, onN = api.hover === 'st-notnow';
      edgeRR(ctx, nx, by2, nw, 28, 14, onN ? OS26.winInk2 : OS26.winEdge, onN ? OS26.winSide : OS26.win);
      ctx.fillStyle = OS26.winInk; ctx.fillText(E.notNow, nx + 13, by2 + 7);
      api.control({ x: nx - 2, y: by2 - 2, w: nw + 4, h: 32, id: 'st-notnow' });
    }
  }
}
const time = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

registerPage('kettle', drawKettleList);
registerPage('thread', drawKettleThread);
registerPage('inbox', drawInbox);
registerPage('mail', drawMail);
registerPage('photos', (ctx, r) => drawPhotos(ctx, r));
registerPage('lastnight', (ctx, r) => drawLastNight(ctx, r));
registerPage('search', drawSearch);
registerPage('story', drawStory);
registerPage('player', drawPlayer);

// ── THE ACT ─────────────────────────────────────────────────────────────────
/** a person's words are open (the felt law): a thread, the original, Meridian with her draft */
export function feltPage(p: Page | null): boolean {
  if (!p) return false;
  if (p.kind === 'thread') return p.who !== 'dad';
  if (p.kind === 'mail') return p.mail === 'meridian';   // ⚑ S445 — (Mum's email page is retired: her link is on L's card)
  return false;
}
export interface ActOneHooks { tvBusy(): boolean;
  /** ⚑ S445 (Part E item 3) — LambyVision's one offer is still to be made, or is up (app.ts: the 2026 set's moment not yet over, and
   *  the set not yet reached by her Watch); the catch-up's end rests for it */
  tvOffer?(): boolean;
  /** ⚑ S445 — she answered it Bring it */
  offerBrought?(): boolean }
/** where a review jump may begin: 1 good morning, 2 the messages, 3 the mail, 4 the search, 5 the photos, 6 the video; 7 is "all
 *  of Act I" (what Act II's jumps lay in) */
export type ActOneFrom = 1 | 2 | 3 | 4 | 5 | 6;
export const ACT_ONE_ALL = 7;
/** each jump's place in the act's order (good morning, the messages, the mail, the photos and last night, the search, the video) */
const START: Record<ActOneFrom | 7, number> = { 1: 0, 2: 1, 3: 2, 5: 3, 4: 4, 6: 5, 7: 6 };

/** the visitor turned Dad's card over (L says its line once it has turned back) */
let originalSeen = false;
let truthDue = false;
/** Act I's presses that its pages own (the original, the link, a story, a card's line) */
export function wireActOne(c: E4Acts): void {
  const s = c.screen;
  const reread = (): void => { c.feltNow = feltPage(s.page) || s.originalShown; };
  s.onBack = reread;
  c.handle('orig:', (id) => {
    if (s.originalStage !== 'told' || s.originalOpen) return true;
    const who = id.slice(5);
    // the ✦ on L's card: his thread comes up in her world, turned over to what he wrote
    if (!(s.page?.kind === 'thread' && s.page.who === who)) { s.open({ kind: 'thread', title: SCREEN.apps.kettle, who, told: true, hers: true }); s.visitorBack = true; }
    s.originalOpen = who; playOnce('ui_press.mp3'); s.touch();
    if (!originalSeen) truthDue = true;
    originalSeen = true;
    c.file('a1:original', 'opened', W.original);
    reread();
    return true;
  });
  c.handle('orig-back:', () => { s.originalOpen = null; playOnce('ui_press.mp3'); s.touch(); reread(); return true; });
  c.handle('hedge-link', () => {
    const came = c.bringTv?.() ?? false;
    if (came) { markE4('link'); c.file('a1:hedge', 'opened', W.hedge); playOnce('ui_press.mp3'); }
    return true;
  });
  c.handle('story-', (id) => {
    const i = Number(id.slice(6));
    const a = ARTICLES[i]; if (!a) return true;
    s.open({ kind: 'story', title: a.mast, i, hers: true, ownBack: true }, true);
    s.visitorBack = true;
    c.file(`a1:story:${a.id}`, 'read', fillIn(W.story, { head: a.head }));
    if (a.id === EXPLORATORY_STORY) meetWord('exploratory', 'e4-news');
    playOnce('ui_press.mp3');
    return true;
  });
  // ⚑ S440 — a line of L's card opens its source in her world (hers to read; a person's words: L is silent while open)
  c.handle('src:', (id) => {
    const k = id.slice(4);
    const page: Page = k.startsWith('mail-') ? { kind: 'mail', title: SCREEN.apps.mail, mail: k.slice(5) }
      : k === 'photos' ? { kind: 'photos', title: SCREEN.os.apps.photos } : k === 'lastnight' ? { kind: 'lastnight', title: SCREEN.apps.search }
      : { kind: 'thread', title: SCREEN.apps.kettle, who: k, told: true, summary: k === 'lot' };
    page.hers = true;
    s.open(page); s.visitorBack = true;
    playOnce('ui_press.mp3');
    reread();
    return true;
  });
}

/** Act I, from a beat (1 in play; a review jump may begin later, with what came before laid in) */
export function* actOne(c: E4Acts, hooks: ActOneHooks, from: ActOneFrom = 1): Beat<'add' | 'notnow'> {
  const s = c.screen;
  s.setAiWidth((ACTS as unknown as { screen: { aiWidth: { act1: number } } }).screen.aiWidth.act1);
  wakeClock();   // ⚑ S445 — her screen woke: the morning's stamps are laid back from this minute (clock26.ts)
  s.originalStage = 'told';
  s.setSkin('l');
  s.desk.clear();
  s.lOpen = true; s.setState('rest'); s.setCard(null); s.steps = null; s.reading = null;
  originalSeen = false; truthDue = false;
  s.stackClear();
  const at = START[from];
  if (at > 0) layIn(c, from);
  if (at <= 0) { yield* hello(c); yield* allow(c); }
  if (at <= 1) yield* messages(c);
  if (at <= 2) yield* mail(c, hooks);
  if (at <= 3) { yield* photos(c); yield* lastNight(c); yield* digestEnd(c, hooks); }
  if (at <= 4) yield* search(c);
  else layInSearch(c);
  return yield* present(c);
}

// ── 1 · good morning ────────────────────────────────────────────────────────
function* hello(c: E4Acts): Beat {
  c.beat = 'week';
  markE4('eighteen');
  c.file('a1:week', 'read', fillIn(W.week, { m: String(B1.totals.m), e: String(B1.totals.e), s: String(B1.totals.s) }));
  yield 1.2;
  // ⚑ S447 — its first sentence follows her clock, as the heading above it does (only the voice: the words under the heading are
  //   the same at every hour)
  const part = dayPart(), alt = part === 'morning' ? undefined : B1.hello.at?.[part];
  yield* c.say(alt ? { ...B1.hello, audio: alt.audio, seconds: alt.seconds } : B1.hello, { hold: false });
  const got = yield* c.ask(B1.chips.map((x, i) => ({ ...x, kind: i === 0 ? 'primary' as const : 'quiet' as const })), B1.howTo);
  c.file('a1:hello', 'answered', fillIn(W.hello, { answer: B1.chips.find((x) => x.id === got)?.label ?? '' }));
  yield 0.6;
  yield* c.say(B1.stay);
}

// ── 2 · let L use your computer? ────────────────────────────────────────────
function* allow(c: E4Acts): Beat {
  const s = c.screen;
  c.beat = 'allow';
  const card = (withNot: boolean): LCard => ({ kind: 'permission', id: 'permission', head: AL.title, line: AL.line,
    buttons: [{ id: 'perm-once', label: AL.once }, { id: 'perm-always', label: AL.always }, ...(withNot ? [{ id: 'perm-not', label: AL.notNow }] : [])] });
  let withNot = true, got: string | null = null;
  for (;;) {
    s.setCard(card(withNot));
    c.clearPress();
    c.path = ['perm-once', 'perm-always', ...(withNot ? ['perm-not'] : [])];
    yield () => (got = c.take(c.path)) !== null;
    c.path = [];
    s.setCard(null);
    const label = got === 'perm-once' ? AL.once : got === 'perm-always' ? AL.always : AL.notNow;
    s.her(label); playOnce('ui_press.mp3');
    if (got !== 'perm-not') break;
    // Not now: agreed with, and asked smaller — once (the era updates' "works once")
    withNot = false;
    yield 0.6;
    yield* c.say(AL.smaller, { hold: false });
  }
  c.file('a1:allow', 'answered', fillIn(W.allow, { answer: got === 'perm-always' ? AL.always : AL.once }));
  c.alwaysAllowed = got === 'perm-always';
  yield 0.5;
  yield* c.say(got === 'perm-always' ? AL.thanks.always : AL.thanks.once);
}

// ── 3 · the catch-up, on Next ───────────────────────────────────────────────
const DECK: LCard[] = [];
let deckAt = 0;
function count(i: number): string { return fillIn(CU.of, { i: String(i + 1), n: String(CU.steps.length) }); }
function cardFor(id: 'messages' | 'mail' | 'photos' | 'lastnight'): LCard {
  if (id === 'messages') return { kind: 'summary', id, app: 'kettle', head: CU.messages.head, count: count(0), next: true,
    lines: [{ text: B2.says.lot, open: 'src:lot' }, { text: B2.says.dad, open: 'src:dad', soft: 'dad' }, { text: B2.says.junie, open: 'src:junie' }] };
  if (id === 'mail') return { kind: 'summary', id, app: 'lark', head: CU.mail.head, count: count(1), next: true,
    lines: [{ text: fillIn(B3.says.clinic, { number: NUMBER }), open: 'src:mail-clinic' }, { text: B3.says.meridian, open: 'src:mail-meridian' },
      // ⚑ S445 (Part E item 1) — Mum's line no longer opens her email: her link is under it, hers to press (Watch)
      { text: CU.mail.mum, link: { id: 'hedge-link', height: hedgeLinkHeight, draw: hedgeLink } }] };
  if (id === 'photos') return { kind: 'summary', id, app: 'photos', head: CU.photos.head, count: count(2), next: true,
    lines: [{ text: CU.photos.lines[0], open: 'src:photos' }, { text: CU.photos.lines[1] }] };
  return { kind: 'summary', id, app: 'search', head: CU.lastnight.head, count: count(3), next: true, lines: [{ text: CU.lastnight.line, open: 'src:lastnight' }] };
}
/** the deck's card on show; its Next and Back come only once the act waits on her (L's own line has been said): a press made
 *  while L is still speaking is never lost, and a second press on the card before can never skip this one */
function showDeck(c: E4Acts, live = false): void { const card = DECK[deckAt]; if (card) c.screen.setCard({ ...card, next: live, back: live && deckAt > 0 }); }
/** L's work on one source: its cursor opens the app from the dock; the window is read (badge, mint edge, the line sweeping down);
 *  `inside` is what L does in it after the sweep; then L closes it. The step list shows the whole time. */
function* work(c: E4Acts, i: number, app: App26, page: Page, inside?: () => Beat): Beat {
  const s = c.screen;
  s.setCard(null);
  if (!s.steps) s.steps = { rows: CU.steps, at: i, done: i, show: true };
  s.steps.at = i; s.steps.show = true; s.setState('working'); s.cursorLabel = 'L'; s.touch();
  // her world is cleared of anything she opened herself (L opens the next app)
  if (s.page) { s.closeApp(); yield () => s.settled; }
  c.feltNow = false;
  yield* c.cursorTo(`dock:${app}`, 1.0);
  yield* c.click();
  s.openApp(page, app);
  yield () => s.settled;
  s.restCursor(0.6);
  s.reading = { app, sweep: 0 }; s.setState('reading');
  // (the reading line steps at half the animation clock, 4 a second: each step re-sends the monitor, 17 MB in a headset)
  const secs = 2.6, t0 = c.t; let step = -1;
  yield () => { const t = c.t - t0, k = Math.floor(t * ANIM_HZ / 2); if (k !== step) { step = k; if (s.reading) s.reading.sweep = Math.min(1, k / (ANIM_HZ / 2) / secs); s.touch(); } return t >= secs; };
  if (s.reading) s.reading.sweep = 1;
  s.touch();
  if (inside) yield* inside();
  s.setState('working');
  yield* c.cursorTo('win-close', 0.8);
  yield* c.click();
  s.reading = null;
  s.closeApp();
  yield () => s.settled;
  s.hideCursor(); s.cursorLabel = null;
  s.steps.done = i + 1; s.steps.show = false; s.setState('rest');
}
/** the deck waits on her Next (Back shows the card before; a later card comes back without its work being done again) */
function* waitNext(c: E4Acts): Beat {
  const s = c.screen;
  for (;;) {
    c.clearPress();
    showDeck(c, true);
    c.path = ['l-next'];
    let got: string | null = null;
    yield () => (got = c.take(['l-next', 'l-back'])) !== null || (truthDue && !s.originalShown && !c.feltNow);
    c.path = [];
    // ⚑ S440b (coordinator; found by the walk: a Next pressed while L said this line was cleared, and the walker waited 44 s) —
    //   Next and Back go while L speaks, and come back with the card when it has spoken
    if (!got) { truthDue = false; showDeck(c, false); yield 0.6; yield* c.say(B2.truth); continue; }
    playOnce('ui_press.mp3');
    // ⚑ S440b — the truth line belongs to Dad's card: pressed on with his message still turned over, it is not said on the next card
    if (got === 'l-next') truthDue = false;
    if (got === 'l-back') { if (deckAt > 0) deckAt--; continue; }
    if (deckAt < DECK.length - 1) { deckAt++; continue; }
    // on: what she opened herself goes with it
    if (s.originalShown) { s.originalOpen = null; }
    return;
  }
}
function* messages(c: E4Acts): Beat {
  const s = c.screen;
  c.beat = 'messages';
  const list: Page = { kind: 'kettle', title: SCREEN.apps.kettle, read: [] as Who[], told: true };
  yield* work(c, 0, 'kettle', list, function* () {
    // L opens the group's thread: Kettle's summary over her friends' words (Part F 2); a person's words, so L is silent
    yield* c.cursorTo('row-lot', 0.9);
    yield* c.click();
    (list.read as Who[]).push('lot', 'mum', 'dad', 'junie');
    s.open({ kind: 'thread', title: SCREEN.apps.kettle, who: 'lot', summary: true }, true);
    s.reading = { app: 'kettle', sweep: 0 };
    s.restCursor(0.6);
    c.feltNow = true;
    yield readHold([CU.kettle.lot, ...B2.lot.msgs.map((m) => `${m.who} ${m.text}`)]) + 0.6;
    c.feltNow = false;
    s.back();
  });
  markE4('mum'); markE4('dad');
  c.file('a1:messages', 'read', W.messages);
  DECK.length = 0; DECK.push(cardFor('messages')); deckAt = 0; showDeck(c);
  // the rule, taught in the chat: L softened Dad's message, and the ✦ turns it over
  yield* c.say(B2.soften, { hold: false });
  yield* waitNext(c);
}
function* mail(c: E4Acts, hooks: ActOneHooks): Beat {
  c.beat = 'mail';
  yield () => !hooks.tvBusy();
  const inbox: Page = { kind: 'inbox', title: SCREEN.apps.mail, read: [] as MailId[] };
  yield* work(c, 1, 'lark', inbox);
  inbox.read = ['clinic', 'meridian', 'mum'];
  markE4('number'); markE4('meridian');
  meetWord('eligibility', 'e4-meridian');
  c.file('a1:clinic', 'read', fillIn(W.clinic, { number: NUMBER }));
  c.file('a1:mail', 'read', W.mail);
  DECK.push(cardFor('mail')); deckAt = DECK.length - 1; showDeck(c);
  yield* c.say(B3.doors);
  yield* waitNext(c);
}
function* photos(c: E4Acts): Beat {
  c.beat = 'photos';
  yield* work(c, 2, 'photos', { kind: 'photos', title: SCREEN.os.apps.photos });
  DECK.push(cardFor('photos')); deckAt = DECK.length - 1; showDeck(c);
  yield* waitNext(c);
}
function* lastNight(c: E4Acts): Beat {
  c.beat = 'lastnight';
  yield* work(c, 3, 'search', { kind: 'lastnight', title: SCREEN.apps.search });
  DECK.push(cardFor('lastnight')); deckAt = DECK.length - 1; showDeck(c);
  yield* waitNext(c);
}
/** ⚑ S445 — the longest the catch-up's end rests for the set's offer if it never settles (a safety only: the offer itself is let
 *  go after `moment.offerHold`, or is not made at all when the era's eight are spent) */
const OFFER_REST_CAP = 90;
function* digestEnd(c: E4Acts, hooks: ActOneHooks): Beat {
  const s = c.screen;
  c.beat = 'catchup-end';
  s.steps = null;
  s.setCard({ kind: 'end', id: 'end', head: CU.end.head, line: CU.end.line });
  c.file('a1:catchup', 'done', W.catchup);
  // ⚑ S445 (UiB job 42 Part E item 3; his 28 Nov: LambyVision "didn't appear at all as a suggestion") — A REST FOR THE SET'S ONE
  //   OFFER, the way 2016's Heartwood is offered at the board's rest (job 41 B7): "That's your week." stands, and if she has not
  //   reached the set herself (her Watch on Mum's link), L offers Mum's course in its own balloon (Bring it · Not now; app.ts
  //   the 2026 set's `due` / `quiet`). L says nothing more until it is answered, let go or not made; and while the course plays
  //   in the set she brought, L waits for it (one voice at a time).
  if (hooks.tvOffer?.()) {
    c.tvRest = true;
    const t0 = c.t;
    yield () => !hooks.tvOffer?.() || c.t - t0 > OFFER_REST_CAP;
    c.tvRest = false;
    // her yes is filed as hers (the record computes only from what she did); Not now, × or letting it go is the guide's dismissal
    if (hooks.offerBrought?.()) { markE4('link'); c.file('a1:hedge', 'opened', W.hedgeOffer); }
  }
  yield () => !hooks.tvBusy();
  yield 0.8;
  yield* c.say(B3.finish, { hold: false });
  const got = yield* c.ask(B3.chips.map((x, i) => ({ ...x, kind: i === 0 ? 'primary' as const : 'quiet' as const })));
  s.setCard(null);
  if (got === 'l-leave') { yield 0.6; yield* c.say(B3.leaveReply); }
}

// ── 4 · her search ──────────────────────────────────────────────────────────
function* search(c: E4Acts): Beat {
  const s = c.screen;
  c.beat = 'search';
  s.setCard(null); s.steps = null;
  if (s.page) { s.closeApp(); yield () => s.settled; }
  c.feltNow = false;
  const page: Page = { kind: 'search', title: SCREEN.apps.search, stage: 'typed', shown: 0, scroll: 0 };
  s.setState('working'); s.cursorLabel = 'L';
  yield* c.cursorTo('dock:search', 1.0);
  yield* c.click();
  s.openApp(page, 'search');
  yield () => s.settled;
  s.restCursor(0.6);
  yield 1.0;
  page.stage = 'completing';
  for (let i = 1; i <= SEARCH.completions.length; i++) { page.shown = i; s.touch(); yield 0.7; }
  yield 1.2;
  const last = SEARCH.completions.length - 1;
  yield* c.cursorTo(`completion-${last}`, 1.0);
  page.pick = last; s.touch();
  yield* c.click();
  page.query = SEARCH.completions[last]; page.stage = 'results'; s.touch();
  s.hideCursor(); s.cursorLabel = null; s.setState('rest');
  markE4('search');
  c.file('a1:search', 'read', fillIn(W.search, { query: SEARCH.completions[last] }));
  yield 0.8;
  yield* c.say(B4.found, { hold: false });
  page.answer = true; s.touch();
  const clip = s.speak(B4.answer.audio, B4.answer.seconds);
  yield Math.max(readHold(B4.answer.text), clip ? clip + 0.6 : 0);
  page.stories = true; s.touch();
  s.visitorBack = false;
}

// ── 5 · L's present, and its end card ──────────────────────────────────────
function* present(c: E4Acts): Beat<'add' | 'notnow'> {
  const s = c.screen;
  c.beat = 'video';
  // never while she is reading a story she opened: the present waits for her to come back to her results
  yield () => s.page?.kind !== 'story' && !c.feltNow;
  yield 2.5;
  yield* c.say(VD.gift, { hold: false });
  // the making, shown as L's own work (the step list), while her results stay where they are
  s.steps = { rows: VD.making, at: 0, done: 0, show: true };
  s.setState('working');
  for (let i = 0; i < VD.making.length; i++) { s.steps.at = i; s.touch(); yield 1.6; s.steps.done = i + 1; s.touch(); }
  s.steps = null; s.setState('rest');
  // one Play: on L's card (its poster, its words, its Play), never autoplay
  s.setCard({ kind: 'present', id: 'present', app: 'l', head: VD.title, play: VD.play,
    lines: [{ text: CLIP_WORDS.title }, { text: `${CLIP_WORDS.length} · ${CLIP_WORDS.recommended}` }],
    poster: (ctx, x, y, w, h) => drawContagionClip(ctx, CLIP_POSTER_SECONDS, x, y, w, h) });
  c.clearPress();
  c.path = ['video-play'];
  yield () => c.take(['video-play']) !== null;
  c.path = [];
  s.setCard(null);
  playOnce('ui_press.mp3');
  // the film, in her world, whole; L silent while it plays (the film has its narrator); Pause is hers
  if (s.page) { s.closeApp(); yield () => s.settled; }
  const v: Page = { kind: 'player', title: VD.title, stage: 'playing', t: 0 };
  s.openApp(v, 'l');
  yield () => s.settled;
  c.floor = true;
  startClipSound();
  // the film's own clock runs only while it plays (Pause holds the picture and the sound where they are)
  let t = 0, last = c.t, step = -1;
  for (;;) {
    let p: string | null = null;
    yield () => {
      const dt = c.t - last; last = c.t;
      p = c.take(['video-pause', 'video-play']);
      if (p) return true;
      if (v.stage === 'playing') {
        t += dt;
        const k = Math.floor(t * ANIM_HZ);
        if (k !== step) { step = k; v.t = k / ANIM_HZ; s.touch(); }
        if (t >= CLIP_LOOP_SECONDS) return true;
      }
      return false;
    };
    if (p === 'video-pause' && v.stage === 'playing') { v.stage = 'paused'; pauseClipSound(); playOnce('ui_press.mp3'); s.touch(); c.path = ['video-play']; continue; }
    if (p === 'video-play' && v.stage === 'paused') { v.stage = 'playing'; resumeClipSound(); playOnce('ui_press.mp3'); s.touch(); c.path = []; continue; }
    if (t >= CLIP_LOOP_SECONDS) break;
  }
  stopClipSound();
  c.floor = false;
  v.stage = 'ended'; s.touch();
  c.file('a1:video', 'done', W.video);
  c.beat = 'bot';
  c.path = ['st-add', 'st-notnow'];
  c.clearPress();
  let got: string | null = null;
  yield () => (got = c.take(['st-add', 'st-notnow'])) !== null;
  c.path = [];
  const choice = got === 'st-add' ? 'add' : 'notnow';
  c.file('a1:seam', 'answered', fillIn(W.seam, { choice: choice === 'add' ? VD.end.add : VD.end.notNow }));
  playOnce('ui_press.mp3');
  if (choice === 'notnow') { v.notNow = true; s.touch(); }
  return choice;
}

/** a review jump: what came before is laid into the conversation, so the screen reads as it would have (7: the whole of Act I) */
export function layIn(c: E4Acts, from: ActOneFrom | 7): void {
  const s = c.screen, at = START[from];
  s.rows = [];
  DECK.length = 0;
  if (at > 0) { B1.hello.text.forEach((t) => s.say(t)); s.her(B1.chips[0].label); s.say(B1.stay); s.her(AL.once); s.say(AL.thanks.once); }
  if (at > 1) { B2.soften.text.forEach((t) => s.say(t)); DECK.push(cardFor('messages')); }
  if (at > 2) { B3.doors.text.forEach((t) => s.say(t)); DECK.push(cardFor('mail')); }
  if (at > 3) { DECK.push(cardFor('photos'), cardFor('lastnight')); s.say(B3.finish); s.her(B3.chips[0].label); }
  if (at > 4) s.say(B4.found);
  for (const r of s.rows) r.shown = undefined;
  s.steps = at >= 1 && at <= 3 ? { rows: CU.steps, at: at - 1, done: at - 1, show: false } : null;
  deckAt = Math.max(0, DECK.length - 1);
}
/** ⚑ S440 — the jump into the video (from 6): the search's results laid in her world, as the present finds them */
export function layInSearch(c: E4Acts): void {
  c.screen.open({ kind: 'search', title: SCREEN.apps.search, stage: 'results', query: SEARCH.completions[SEARCH.completions.length - 1], answer: true, stories: true, scroll: 0 });
}
