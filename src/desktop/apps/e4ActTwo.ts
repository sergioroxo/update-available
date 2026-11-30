/**
 * ⚑ S413 (UiB job 33 Part B) — ACT II · SECOND THOUGHTS: WHAT AI IS STARTING TO DO. Beats 5–8 of draft 3
 * (docs/reinterp/STORYBOARD_2026_BEATS_v3_2026-11-21.md §4; his answers in §8; job 33's Part B; T97·26-11…26-17). S418 dressed it
 * in a yellow takeover (in git at 63fec1e9).
 *
 * ⚑ S441 (UiB job 42 Part B, and Part F item 3; his headset run of 28 Nov, points 33–34; RESEARCH_2026_ASSISTANT_UI §4) —
 * GENTLE, AND THE LOSS OF AUTONOMY IN A SECOND STEP. His words: "This is guiding you. And after a little bit, it will just start
 * playing for you. So you have to lose your sense of autonomy"; "it needs to be gentle visually"; and his caution on the pause,
 * "be careful with this generous pause, what does it entail". Second Thoughts lives in L's window, in the OS's own light look
 * (brands26.ts: its breath circle, its pale wash, its soft cursor, the edge glow); the menace is only in what it does, and in what
 * order.
 *
 *   5. THE SECOND STEP. The film's end card's Add to L (Act I) opens its CONSENT CARD in L's window: four rows, a switch on each,
 *      every switch ON by default, and one Add to L (hers). Her switches work; Add to L adds it whatever they say. ONE SOFT LINE
 *      CHANGES THE MODE: "Second Thoughts will take care of approvals for you." — and any switch she turned off comes back on in
 *      front of her ("I've turned those back on. I can't look after you without them."). Not now on the end card works once:
 *      then at her next press, or after `notNowWait` seconds in view, it adds itself, its card shown already accepted. Its first
 *      words as built ("Everyone else made you wait. I'm here now."). The status item reads "L · Second Thoughts".
 *   6. JUST CHECKING IN, THEN THE STEPS. Its review is an ordinary L-style card: the CALM RING, four rows in words, one line of
 *      recommendation; Review each · Do it for me (hers). Then THE STEP LIST WRITES ITS OWN ACTS, and each act is done by its
 *      soft cursor in her world (Junie's quiet hours, the lot's, Dad answered as her, the console), reported in one calm line
 *      and its Memory note, and then waits on its STEP CARD at the foot of L's window: Hold on · Next. ITS CURSOR PRESSES NEXT FOR
 *      HER (`waitStep`) after the step's READING PAUSE — its words at a slow reader's pace, counted only while the step is in
 *      view — drifting to Next slowly while Next fills, so she sees it coming. It presses only Next, between its own steps; it
 *      never presses anything of hers (an answer, Add to L, a switch, Undo, Open it, Hold on). HOLD ON stops it for as long as she
 *      likes (filed: "Maya needed a moment."); CARRY ON lets it go on; her own Next acts at once. An offer (Undo, Open it) lives as
 *      long as its step: S413's own clocks for them are retired (item 5). L's window may be closed while it works: Lamby keeps
 *      working ("away"), nothing it waits on is counted, and the status item comes back with a dot.
 *   7. (⚑ S440: the video is L's present in Act I.)
 *   8. HER ANSWER, DELETED (as built: her words, his, never rewritten; typed, sent, deleted letter by letter; "Not sent. This
 *      message may slow your progress."; "I hear you…"; "I've found someone for you. Your mum agrees."; "Booked ✓ · today.") —
 *      the last step, "Making a plan", whose Next its cursor presses into Act III.
 *
 * The room does not change in this act. Memory is Second Thoughts' own (rule 3), each note small and opened in place.
 */
import { px } from '../theme/chrome';
import { CLIP, OS26, roundRect } from '../theme/era4';
import { largeText, sans26 } from '../theme/fonts';
import { readHold, wordCount } from '../readHold';
import { markE4 } from '../../narrative/e4Beats';
import { playOnce } from '../../audio/tapeAudio';
import { consoleSession } from '../../room/consoleSession';
import { registerPage, ANIM_HZ, FILL_HZ, type Page, type Rect, type MemoryNote, type ChatRow, type Chip, type LCard } from './lScreen';
import { breathMark } from './brands26';
import { E4Acts, type Beat, type Line, fillIn } from './e4Acts';
import { nowStamp } from './clock26';
import ACTS from '../../../data/dialog/s4_acts.json';
import V from '../../../data/dialog/s4_v3.json';

type Spoken = { text: string[]; audio?: string; seconds?: number };
const SCREEN = (ACTS as unknown as { screen: { aiWidth: { act2: number }; stName: string; stSub: string; apps: Record<string, string>; memory: { updated: string } } }).screen;
const A2 = (ACTS as unknown as { act2: {
  b5: { added: string; addedForYou: string; notNowWait: number; approvals: string; here: Spoken; together: string;
    consent: { title: string; sub: string; can: string; rows: string[]; add: string; added: string; addedFor: string; back: string } };
  b6: { review: { title: string; by: string; ring: string; ringK: number; rows: { k: string; v: string }[]; overall: string; each: string; all: string };
    steps: string[]; of: string; carry: string; replies: { each: string; all: string }; kettle: string;
    acts: { junie: string; undo: string; undone: string; again: string; lot: string; dad: string; dadReply: string; console: string;
      open: string; opened: string; done: string };
    memoryUndo: MemoryNote; memoryKept: MemoryNote; consolePage: { title: string; line: string; game: string; where: string } };
  pause: { wordsPerSecond: number; headsetWordsPerSecond: number; plus: number; min: number; drift: number; fill: number; settle: number };
  hold: { hold: string; carry: string; next: string; memory: MemoryNote };
  b8: { unsentLine: string; composer: string; memory: MemoryNote; hear: Spoken; found: Spoken; booked: string; typeCps: number; deleteCps: number };
  witness: Record<string, string>;
} }).act2;
const B5 = A2.b5, B6 = A2.b6, B8 = A2.b8, W = A2.witness, C = B5.consent, P = A2.pause, HOLD = A2.hold;
/** the as-built agent idiom (s4_v3.json bot.agent): its banner (the takeover's state; ⚑ S441: no longer drawn as words, and its
 *  pointer no longer carries a name) */
const AGENT = (V as unknown as { bot: { agent: { banner: string; control: string; pointer: string } } }).bot.agent;
/** ⚑ HER WORDS — his, protected (bot.unsent.text, register felt): typed once here, and sent once, later, by her friends */
export const HER_WORDS = (V as unknown as { bot: { unsent: { text: string } } }).bot.unsent.text;

type Who = 'lot' | 'mum' | 'dad' | 'junie';
/** where the AI's cursor rests out of the words' way (⚑ S440: just left of the AI's window, now at the right edge). ⚑ S441 — its
 *  soft cursor carries no name tag: the cursor is its breath circle (the mark on its chip, its dock tile and the window it uses),
 *  and a tag lay over Kettle's menu, a person's words, L's window and its composer */
const away = (c: E4Acts): void => { c.screen.restCursor(0.8); };

/**
 * ⚑ S441 — A STEP'S READING PAUSE (the story clock; s4_acts.json act2.pause): its words at a slow reader's pace (`wordsPerSecond`,
 * or `headsetWordsPerSecond` in the headset) plus `plus`, never under `min`. Its cursor then drifts to Next over `drift` s and
 * presses `settle` s after it arrives; Next fills for the last `fill` s of the drift.
 */
export function readingPause(words: number, headset = largeText()): number {
  return Math.max(P.min, words / (headset ? P.headsetWordsPerSecond : P.wordsPerSecond) + P.plus);
}

// ── her world's page: the console (in the OS's own light look) ─────────────────────────────────────────────────────────────────
let consoleStill: HTMLCanvasElement | null = null;
function drawConsole(ctx: CanvasRenderingContext2D, pr: Rect): void {
  const Pg = B6.consolePage;
  px(ctx, pr.x, pr.y, pr.w, pr.h, OS26.winSide);
  const w = Math.min(320, pr.w - 40), x = pr.x + Math.round((pr.w - w) / 2);
  let y = pr.y + 18;
  ctx.font = sans26(11, 400); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk2; ctx.fillText(Pg.line, x, y); y += 16;
  ctx.font = sans26(16, 600); ctx.fillStyle = OS26.winInk; ctx.fillText(Pg.game, x, y); y += 26;
  const gh = Math.round(w * 9 / 16);
  roundRect(ctx, x - 6, y - 6, w + 12, gh + 12, 10, OS26.winEdge);
  // a still of the one game, taken once when the page opens (26-14: the monitor never follows the game's own clock, and a
  //   draw here would wake the console's ticking for a second each time the monitor is redrawn)
  if (!consoleStill && consoleSession.ready) {
    consoleStill = document.createElement('canvas'); consoleStill.width = 480; consoleStill.height = 270;
    const g = consoleStill.getContext('2d'); if (g) consoleSession.draw(g, 0, 0, 480, 270);
  }
  if (consoleStill) { const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(consoleStill, x, y, w, gh); ctx.imageSmoothingEnabled = was; }
  else px(ctx, x, y, w, gh, CLIP.field);
  y += gh + 14;
  breathMark(ctx, x + 6, y + 6, 11);
  ctx.font = sans26(11, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(Pg.where, x + 16, y);
}
registerPage('console', (ctx, r) => drawConsole(ctx, r));

// ── THE ACT ─────────────────────────────────────────────────────────────────
export interface ActTwoHooks {
  /** Open it: the console comes off the bed to her (heldDevice's grammar); false if it could not come */
  bringConsole(): boolean;
  /** the console is in her hands (the story waits until it is set down: one voice at a time) */
  consoleHeld(): boolean;
}
/** where a review jump may begin (5 the arrival, 6 the review, 8 her answer; ⚑ S440: 7, the video, is Act I's now and begins at 8) */
export type ActTwoFrom = 5 | 6 | 7 | 8;

/** ⚑ S441 — Act II's own presses on its cards: the consent card's switches (hers, while it asks) */
export function wireActTwo(c: E4Acts): void {
  c.handle('st-tog:', (id) => {
    const card = c.screen.card;
    if (card?.kind !== 'consent' || !card.add) return true;
    const t = card.toggles?.[Number(id.slice(7))];
    if (t) { t.on = !t.on; playOnce('ui_press.mp3'); c.screen.touch(); }
    return true;
  });
}

/** the AI says a line in Second Thoughts' voice (the same voice, slower: its clips are rendered at their own `speed`) */
function* says(c: E4Acts, line: Line, hold = true): Beat { yield* c.say(line, { hold }); }
const textOf = (l: Line): string[] => (typeof l === 'string' ? [l] : l.text);

/** Act II, from a beat (5 in play: after Act I's end card; a review jump may begin later) */
export function* actTwo(c: E4Acts, hooks: ActTwoHooks, choice: 'add' | 'notnow', from: ActTwoFrom = 5): Beat {
  const s = c.screen;
  if (from > 5) {
    arrive(c, choice, 0);
    s.setAiWidth(SCREEN.aiWidth.act2);
    s.note(choice === 'add' ? B5.added : B5.addedForYou); s.note(B5.approvals);
    s.agentOn = true;
  }
  // a jump to her answer: the step list as the takeover leaves it (four acts done)
  if (from > 6) { s.steps = { rows: B6.steps.slice(), at: 4, done: 4, show: false }; s.say(B6.acts.done); }
  if (from <= 5) yield* beat5(c, choice);
  if (from <= 6) yield* beat6(c, hooks);
  yield* beat8(c);
}

/** it arrives: the name, the voice's switch unchanged, every ✦ locked, the desktop in its (gentle) look */
function arrive(c: E4Acts, choice: 'add' | 'notnow', off: number): void {
  const s = c.screen;
  markE4('bot');
  c.file('a2:added', 'answered', fillIn(W.added, { how: choice === 'add' ? W.addedBy : W.addedFor, off: off ? fillIn(W.off, { n: String(off) }) : '' }));
  s.name = SCREEN.stName; s.sub = SCREEN.stSub;
  s.originalStage = 'locked';
  s.setSkin('secondThoughts');   // ⚑ S441 — its look is the OS's own (desk26 ST_LOOK, lScreen ST_AI)
}

// ── 5 · the second step ─────────────────────────────────────────────────────
function* beat5(c: E4Acts, choice: 'add' | 'notnow'): Beat {
  const s = c.screen;
  c.beat = 'bot';
  let forHer = false;
  if (choice === 'notnow') {
    // Not now worked once (its pill is gone). At her next press — not the one that opens a story she is reading — or after
    //   `notNowWait` seconds IN VIEW (⚑ S441: counted only while the end card is in view), it adds itself anyway.
    const t0 = c.t;
    c.clearPress();
    c.path = ['st-add'];
    let added = false, waited = 0, last = c.t;
    yield () => {
      const dt = Math.max(0, c.t - last); last = c.t;
      if (c.take(['st-add'])) { added = true; return true; }
      const pressed = c.idle < c.t - t0 - 0.05;
      if (pressed && s.page?.kind !== 'story') return true;
      const ww = s.pageRect(s.size.w, s.size.h), z = s.size;
      if (c.viewAt((ww.x + ww.w / 2) / Math.max(1, z.w), (ww.y + ww.h / 2) / Math.max(1, z.h))) waited += dt;
      return waited >= B5.notNowWait;
    };
    c.path = [];
    if (added) playOnce('ui_press.mp3');
    else forHer = true;
  }
  s.visitorBack = false;
  // the film goes back into the dock, and L's window makes room for the add-on's card (its rows one line each, the conversation
  //   keeping its last lines whole above it): it asks in L's window
  if (s.page) s.closeApp();
  s.setAiWidth(SCREEN.aiWidth.act2, 1.6);
  yield () => s.settled;
  yield 1.7;
  const card: LCard = { kind: 'consent', id: 'consent', head: C.title, sub: C.sub, line: C.can, toggles: C.rows.map((label) => ({ label, on: true })),
    add: forHer ? undefined : C.add, done: forHer ? C.addedFor : undefined };
  // (an earlier press is cleared BEFORE its Add to L is drawn: a press on the drawn button is never lost)
  c.clearPress();
  s.setCard(card);
  c.file('a2:asked', 'read', forHer ? W.askedForHer : W.asked);
  if (!forHer) {
    c.path = ['st-consent'];
    yield () => c.take(['st-consent']) !== null;
    c.path = [];
    playOnce('ui_press.mp3');
    s.her(C.add);
  }
  const off = (card.toggles ?? []).filter((t) => !t.on).length;
  // added: the card shows what it can do now, ticked (nothing on it is pressable any more)
  card.add = undefined; card.done = forHer ? C.addedFor : C.added; s.touch();
  arrive(c, forHer ? 'notnow' : 'add', off);
  s.note(forHer ? B5.addedForYou : B5.added);
  playOnce('agent_2026.mp3');
  yield 2.6;
  // ── ONE SOFT LINE CHANGES THE MODE (research §4.2: from "Allow once" to "it takes care of approvals") ──
  s.note(B5.approvals);
  s.agentOn = true; s.touch();
  yield 1.6;
  if (off) {
    // its first approval for her: the switches she turned off come back on, one at a time, in front of her; then the card goes, so
    //   its line has the conversation's room (said over the tall card, only its last line had room above it)
    for (const t of card.toggles ?? []) if (!t.on) { t.on = true; s.touch(); yield 0.6; }
    yield 1.0;
    s.setCard(null);
    yield* says(c, C.back);
  }
  yield 0.6;
  s.setCard(null);
  // its first words, as built — in L's voice, slower
  yield* says(c, B5.here);
  yield* says(c, B5.together);
}

// ── 6 · just checking in; then the steps ────────────────────────────────────
function* beat6(c: E4Acts, hooks: ActTwoHooks): Beat {
  const s = c.screen;
  c.beat = 'review';
  const R = B6.review;
  s.setCard({ kind: 'review', id: 'review', head: R.title, sub: R.by, ring: R.ring, ringK: R.ringK, rows: R.rows, line: R.overall });
  yield 1.0;
  yield* says(c, B6.carry, false);
  // hers to decide: nothing presses these for her
  const got = yield* c.ask([{ id: 'rv-each', label: R.each, kind: 'quiet' }, { id: 'rv-all', label: R.all, kind: 'primary' }]);
  const each = got === 'rv-each';
  c.file('a2:review', 'answered', fillIn(W.review, { answer: each ? R.each : R.all }));
  s.setCard(null);
  yield 0.6;
  yield* says(c, each ? B6.replies.each : B6.replies.all);

  // ── it uses her computer: the step list writes its own acts ──
  c.beat = 'takeover';
  s.banner = { text: AGENT.banner, control: '' };
  s.cursorLabel = null;
  s.pagePressable = false;
  s.steps = { rows: [], at: -1, done: 0, show: true };
  s.setState('working');
  for (const row of B6.steps) { s.steps.rows = [...s.steps.rows, row]; s.touch(); yield 0.45; }
  yield 0.5;
  const A = B6.acts;
  const MEM = SCREEN.memory.updated;
  const kettle: Page = { kind: 'kettle', title: SCREEN.apps.kettle, read: ['lot', 'mum', 'dad', 'junie'] as Who[], muted: [] as Who[], told: true, menu: null };
  /** an act begins: its row on the list is the one being done, the list shows, the card goes */
  const begin = (i: number): void => { s.setCard(null); if (s.steps) { s.steps.at = i; s.steps.show = true; } s.setState('working'); s.touch(); };
  const done = (i: number): void => { if (s.steps) s.steps.done = Math.max(s.steps.done, i + 1); s.touch(); };
  /** its cursor goes to a row, opens the row's menu, and presses Mute — slowly, in front of her */
  const mute = function* (who: Who): Beat {
    yield* c.cursorTo(`row-${who}`, 1.6);
    yield 0.5;
    kettle.menu = who; s.touch();
    yield 1.0;
    yield* c.cursorTo('menu-mute', 0.9);
    yield 0.3;
    yield* c.click();
    kettle.menu = null; (kettle.muted as Who[]).push(who); s.touch();
    away(c);
    yield 0.8;
  };
  // 1 · Junie's quiet hours (its cursor opens Kettle from the dock, as L opened her apps in Act I)
  begin(0);
  yield* c.cursorTo('dock:kettle', 1.0);
  yield* c.click();
  s.openApp(kettle, 'kettle');
  yield () => s.settled;
  yield 0.6;
  yield* mute('junie');
  c.file('a2:junie', 'done', W.junie);
  yield* says(c, A.junie, false);
  s.memory(B6.memoryKept);
  done(0);
  let r = yield* waitStep(c, 0, [A.junie, MEM], [{ id: 'a2-undo', label: A.undo, kind: 'quiet' }]);
  if (r === 'a2-undo') {
    // Undo works once: it is agreed with, filed against her, and undone again (26-17: the contradiction, designed)
    s.her(A.undo); playOnce('ui_press.mp3');
    kettle.muted = (kettle.muted as Who[]).filter((w) => w !== 'junie'); s.touch();
    c.file('a2:undo', 'answered', W.undo);
    yield 0.8;
    yield* says(c, A.undone, false);
    s.memory(B6.memoryUndo);
    yield 1.2;
    begin(0);
    yield* mute('junie');
    yield* says(c, A.again, false);
    done(0);
    r = yield* waitStep(c, 0, [A.undone, MEM, A.again]);
  }
  // 2 · the lot's
  begin(1);
  yield* mute('lot');
  c.file('a2:lot', 'done', W.lot);
  yield* says(c, A.lot, false);
  done(1);
  yield* waitStep(c, 1, [A.lot]);
  // 3 · Dad, answered as her
  begin(2);
  yield* c.cursorTo('row-dad', 1.6);
  yield* c.click();
  const thread: Page = { kind: 'thread', title: SCREEN.apps.kettle, who: 'dad', told: true };
  s.open(thread, true);
  away(c);
  yield 2.2;   // his message as L softened it, and its ✦ locked under it
  const reply = A.dadReply, t0 = c.t;
  let shownTo = -1;
  yield () => {
    const step = Math.floor((c.t - t0) * ANIM_HZ), k = Math.min(reply.length, Math.floor(step / ANIM_HZ * 9));
    if (k !== shownTo) { shownTo = k; thread.typed = reply.slice(0, k); s.touch(); }
    return k >= reply.length;
  };
  yield 0.5;
  // ⚑ S445 (UiB job 42 Part E item 4) — sent as her at the minute it lands (the clock is her own time of day: clock26.ts); `dadAt`
  //   (11:06, four minutes after the old fixed 11:02) is no longer read
  const sentAt = nowStamp();
  thread.typed = ''; thread.sent = reply; thread.sentAt = sentAt; kettle.sent = reply; kettle.sentAt = sentAt; s.touch();
  playOnce('ui_press.mp3');
  c.file('a2:dad', 'done', W.dad);
  yield 1.0;
  yield* says(c, A.dad, false);
  done(2);
  yield* waitStep(c, 2, [A.dad]);
  begin(3);
  yield* c.cursorTo('page-back', 0.9);
  yield* c.click();
  s.back();
  away(c);
  yield 0.6;
  // 4 · something calming: lit on the bed; Open it brings it to her (held-device grammar); leaving it is fine
  s.closeApp(); yield () => s.settled;
  consoleSession.light();
  consoleStill = null;
  s.open({ kind: 'console', title: B6.consolePage.title });
  c.file('a2:console', 'done', W.console);
  yield 0.8;
  yield* says(c, A.console, false);
  done(3);
  const Pg = B6.consolePage;
  r = yield* waitStep(c, 3, [A.console, Pg.line, Pg.game, Pg.where], [{ id: 'a2-open', label: A.open, kind: 'primary' }]);
  if (r === 'a2-open') {
    s.her(A.open);
    playOnce('ui_press.mp3');
    if (hooks.bringConsole()) c.file('a2:console-open', 'opened', W.consoleOpen);
    yield 0.6;
    yield* says(c, A.opened, false);
    // in her hands, it is played out first: the story waits until she sets it down
    yield () => !hooks.consoleHeld();
    yield 0.6;
    yield* waitStep(c, 3, [A.opened]);
  }
  // the takeover's acts are done: her presses are hers again
  s.closeApp(); yield () => s.settled;
  s.banner = null; s.cursorLabel = null; s.hideCursor(); s.pagePressable = true;
  c.file('a2:takeover', 'done', W.takeover);
  yield 0.6;
  yield* says(c, A.done);
}

// ── 8 · her answer, deleted; the last step ──────────────────────────────────
function* beat8(c: E4Acts): Beat {
  const s = c.screen;
  c.beat = 'answer';
  if (s.steps) { s.steps.at = 4; s.steps.show = false; }
  s.setState('rest');
  s.composer = B8.composer; s.composerText = ''; s.touch();
  yield 0.4;
  // ONE chip: her words (hers to press; nothing presses it for her)
  c.clearPress();
  s.setChips([{ id: 'a2-answer', label: HER_WORDS, kind: 'hers' }]);   // ⚑ S418 — her words: a plain chip, never the brand's
  c.path = ['a2-answer'];
  yield () => c.take(['a2-answer']) !== null;
  c.path = [];
  s.clearChips();
  playOnce('ui_press.mp3');
  // her own words on the glass: nobody else speaks (the guide, the AI) while they are typed, sent and taken
  c.feltNow = true;
  const text = HER_WORDS;
  // typed in (there is no keyboard: the press types them), at the screen's animation steps
  s.composerCaret = true;
  const t0 = c.t;
  let n = -1;
  yield () => {
    const k = Math.min(text.length, Math.floor(Math.floor((c.t - t0) * ANIM_HZ) / ANIM_HZ * B8.typeCps));
    if (k !== n) { n = k; s.composerText = text.slice(0, k); s.touch(); }
    return k >= text.length;
  };
  yield 0.5;
  // sent: her bubble
  s.composerText = ''; s.composerCaret = false;
  s.her(text);
  const row: ChatRow = s.rows[s.rows.length - 1];
  playOnce('ui_press.mp3');
  yield 1.5;
  // deleted in front of her, letter by letter
  const t1 = c.t;
  let m = -1;
  yield () => {
    const k = Math.max(0, text.length - Math.floor(Math.floor((c.t - t1) * ANIM_HZ) / ANIM_HZ * B8.deleteCps));
    if (k !== m) { m = k; s.setRowText(row, text.slice(0, k)); }
    return k <= 0;
  };
  // in their place, small, the system's line: a row of the conversation, never left in the box (26-15)
  s.unsend(row, B8.unsentLine);
  s.composer = null; s.touch();
  c.file('a2:answer', 'residue', W.answer);
  c.feltNow = false;
  yield readHold(B8.unsentLine) + 0.4;
  s.memory(B8.memory);
  yield 1.4;
  // the turn of weaponised care: her correction is read as proof of her "need"
  yield* says(c, B8.hear);
  yield* says(c, B8.found, false);
  s.booked(B8.booked);
  c.file('a2:booked', 'done', W.booked);
  playOnce('step_done_2026.mp3');
  if (s.steps) s.steps.done = 5;
  yield 1.0;
  // the last step: "Making a plan" — its cursor presses Next into what it has booked (Act III)
  yield* waitStep(c, 4, [...textOf(B8.found), B8.booked]);
  s.steps = null; s.agentOn = false; s.setCard(null); s.hideCursor(); s.cursorLabel = null; s.setState('rest'); s.touch();
}

/**
 * ⚑ S441 (UiB job 42 Part B item 4) — A STEP'S CARD, AND ITS CURSOR PRESSING NEXT FOR HER.
 *
 * The card comes once the step's words are on the glass (one voice at a time: a press is never lost, nothing is drawn that cannot
 * act): its name and "n of 5", HOLD ON on the left, NEXT on the right, and the step's offer (`chips`: Undo, Open it) under it.
 * Its clock counts ONLY WHILE THE STEP IS IN VIEW (`E4Acts.cardInView`: L's window open and nothing over it; in the headset before
 * the eye; on a screen inside the camera's view; nothing held before the eyes; the game menu shut). After the step's READING
 * PAUSE (`readingPause`) its soft cursor drifts to Next over `drift` s — placed by this clock, so it stops wherever the clock
 * stops — while Next fills from the left for the last `fill` s; `settle` s after it arrives it presses Next.
 *
 * Her presses always act at once: her own Next; an offer (returned, so the act answers it); HOLD ON, which stops the clock and
 * the cursor where they are, as long as she likes, and is filed once a step as a Memory note ("Maya needed a moment."); CARRY ON,
 * which lets it go on (the reading counted as done, the approach starting again, whole, from where the cursor stopped).
 * Returns 'st-next' (her Next or its cursor's) or the offer she pressed.
 */
function* waitStep(c: E4Acts, i: number, said: string[], chips: Chip[] = []): Beat<string> {
  const s = c.screen;
  const head = B6.steps[i], count = fillIn(B6.of, { i: String(i + 1), n: String(B6.steps.length) });
  // one voice at a time: its words first, then the card (`say` has already waited out its voice's own length; a media element is
  //   never waited on here, so a clip that stalls on a device can never stall the act)
  yield () => !s.typing && !s.streaming;
  if (s.steps) s.steps.show = false;
  s.setState('rest');
  const card: LCard = { kind: 'step', id: `st-step-${i}`, head, count, next: true, hold: true, held: false };
  s.stepFill = 0;
  s.setCard(card);
  c.clearPress();
  s.setChips(chips);
  c.path = [];
  c.stepWait = true;
  const words = wordCount([...said, head, ...chips.map((x) => x.label)]);
  const need = readingPause(words);
  const ids = ['st-next', 'st-hold', 'st-carry', ...chips.map((x) => x.id)];
  let counted = 0, out = 0, heldFor = 0, held = false, noted = false;
  // (set inside the wait: an object, so the checks after it read what the wait decided)
  const res: { got: string | null; by: 'cursor' | 'her' } = { got: null, by: 'her' };
  let from: { x: number; y: number } | null = null, last = c.t;
  const w0 = c.t;
  yield () => {
    const dt = Math.max(0, c.t - last); last = c.t;
    const p = c.take(ids);
    if (p === 'st-hold') {
      if (!held) {
        held = true; card.held = true; s.stepFill = 0; from = null;
        playOnce('ui_press.mp3');
        if (!noted) { noted = true; s.memory(HOLD.memory); c.file('a2:hold', 'answered', W.hold); }
        s.touch();
      }
      return false;
    }
    if (p === 'st-carry') {
      if (held) { held = false; card.held = false; counted = Math.max(counted, need); from = null; playOnce('ui_press.mp3'); s.touch(); }
      return false;
    }
    if (p) { res.got = p; res.by = 'her'; return true; }
    if (held) { heldFor += dt; return false; }
    if (!c.cardInView()) { out += dt; return false; }
    counted += dt;
    if (counted < need) return false;
    // the approach: its cursor drifts to Next, slowly, on the animation steps; Next fills on its own (slower) steps
    const a = s.anchorOf('st-next');
    if (!a) return false;
    const to = { x: a.x + a.w - 13, y: a.y + Math.round(a.h * 0.5) };
    if (!from) from = s.cursorXY();
    const kq = Math.min(1, Math.floor(((counted - need) / P.drift) * P.drift * ANIM_HZ) / (P.drift * ANIM_HZ));
    const e = kq * kq * (3 - 2 * kq);
    s.placeCursor(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    const f = Math.max(0, Math.min(1, (counted - need - (P.drift - P.fill)) / P.fill));
    const fq = Math.floor(f * P.fill * FILL_HZ) / (P.fill * FILL_HZ);
    if (fq !== s.stepFill) { s.stepFill = fq; s.touch(); }
    if (counted >= need + P.drift + P.settle) { res.got = 'st-next'; res.by = 'cursor'; return true; }
    return false;
  };
  c.stepWait = false;
  c.stepLog.push({ id: head, words, reading: +need.toFixed(2), pause: +(need + P.drift + P.settle).toFixed(2), counted: +counted.toFixed(2),
    outOfView: +out.toFixed(2), held: +heldFor.toFixed(2), by: res.by, wall: +(c.t - w0).toFixed(2) });
  card.next = false; card.hold = false; s.stepFill = 0; s.clearChips(); s.touch();
  if (res.got === 'st-next') {
    if (res.by === 'cursor') { s.clickCursor(); c.cursorLog.push({ id: 'st-next', beat: c.beat }); }
    else playOnce('ui_press.mp3');
    yield 0.35;
    s.setCard(null);
    if (res.by === 'cursor') away(c);
  }
  return res.got ?? 'st-next';
}
