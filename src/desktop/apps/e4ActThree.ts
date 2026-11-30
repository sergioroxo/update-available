/**
 * ⚑ S414 (UiB job 33 Part C) — ACT III · SHEPHERD LIVE™: WHAT AI WILL SOON BE ABLE TO DO. Beats 9–10 of draft 3
 * (docs/reinterp/STORYBOARD_2026_BEATS_v3_2026-11-21.md §4; his answers in §8; job 33's Part C; T97·26-18, 26-20, 26-21).
 *
 *   9. THE SESSION. Because the referral (beat 8's "Booked ✓ · today."): "Your session with Shepherd is ready." Two doors,
 *      one trap. JOIN IN VR: the headset on the desk in front of her lights; pressed, it comes to the eyes (heldDevice's
 *      grammar: the glass lifts off the desk to the face, no fade, no conducted turn). JOIN HERE: the session takes the whole
 *      monitor (the AI's pane at its full width). ONE surface (shepherd.ts) in either place. The space changes in both: the
 *      room recedes into the studio's pale light (26-21; app.ts `studioLight`). The 2003 upload page's dance-pop theme opens
 *      it; Shepherd speaks in L's voice with no switch. "Let me show you something.": its cursor opens her Photos, takes
 *      "me, after.jpg" and alters it in front of her — a mirror on the glass, side by side on the monitor — "Made with AI",
 *      "Becoming 99%", never finished, its seams showing. At the same time it answers for her at the edge, each note "Sent
 *      as Maya", and books the residential programme. No ✦ anywhere now (the Original's stage is `gone`).
 *  10. THE FRIENDS BREAK IN. Because the message "from Maya" reaches the lot and they know it is not her. ⚑ S444 (UiB job 42
 *      Part D; his point 37: "Junie shouldn't control my screen to go to the TransJesus because that would be repeating the
 *      manipulation"; his answers of 28 Nov: option 1, the hacker link, "They wait and say why"; RESEARCH_2026_PRESENCE_ARRIVAL
 *      §3.3) — THEIR SCREENS, HER BUTTONS, ONE VOICE AT A TIME (`beat10`): the session freezes; Junie's tell through the mute;
 *      HER LINK, the session's own with her name in it as host (Maya opens it: it takes over the session, never her computer);
 *      the system's security voice, alone (a new sign-in, its default, it fails); Junie's tile alone, then her own screen; Rae
 *      the same way; the fight in turns, worked from their own screens (a request reaches her glass, the system's cursor drags
 *      it away, Rae pauses the system from her phone, Junie asks again); Remove Second Thoughts? · requested from Junie's laptop
 *      · Yes, hers alone (if she waits, they wait, and say why). WHAT BREAKS: Shepherd mid-word, the picture, the studio light;
 *      THEY GIVE IT BACK ("Junie's laptop signed out.", "Rae's phone signed out."); the headset (dark, set back on the desk); L
 *      ("Some features of L are unavailable."). WHAT COMES BACK: "1 unsent message restored." — her words from beat 8, sent at
 *      last, to Junie — and Junie: "i know." Then the invitation (Act IV).
 *
 * ⚑ S443 (UiB job 42 Part C; his headset run of 28 Nov, points 28 and 36; his answers of 28 Nov; RESEARCH_2026_EXPLORATORY_SESSION
 * §4) — THE SESSION, SLOWER AND FULLER (`sessionFrom`): the shape of an hour in a product's skin, played by the Shepherd AI ("not an
 * actual session"): check-in, the agreement already ticked (a copy to HEDGE™, her parents), no right answers, when, who, underneath,
 * "just gay?", her mum, her body, THE PHOTOGRAPHS (three of hers reread, then her photo cut one item a line — the ring and the show
 * come only now), the plan for Monday, the close; then what it sends as her, one note at a time, and the booking. Not the mind
 * question. One voice at a time; each question waits for her answer as long as she likes, and every answer, her refusals too, is
 * filed and moves it on. Join in VR: the headset itself comes to her face (era3Devices `driveModel`).
 * ⚑ S444a (UiB job 42; his answers of 29 Nov: "I feel like the shorter version, and we dont need the Readback at all. just replace
 * with the Plan."; on "What we learned": "remove") — ONE SESSION, the shorter one: the agreement with "There are no right answers."
 * as its last box, when and who as one question, and the Plan straight after the photographs. No readback: her answers reach her
 * file at the close. (The fuller session is kept in git at 2af7b0a9 as a research state.)
 *
 * ⚑ S447 (UiB job 42 follow-up; his answers of 30 Nov on Parts D and E) — THE FIGHT IN ONE ROUND ("its 2 rounds? let is just be
 * one?"): Junie asks once; the system's cursor tries to drag the request away ("Stay with me, Maya."), and Rae holds it there from her
 * phone ("holding it."); the Yes is hers. No second request, no "go again", no "asking her again…". And THE MUSIC NO LONGER DROPS
 * under Shepherd's lines ("remove the drop"): the session's theme plays at its own level from the first line to the break.
 *
 * Every wait on her has a cap and a way out (Part A's lesson): the doors (the system opens it here for her), the headset
 * (the same). ⚑ S444 — not the link nor the Yes: they are hers alone, and nothing presses them for her; her friends wait, and say
 * why (the game menu always works). A press that arrives mid-transition is either taken by the wait it
 * belongs to or ignored: nothing here waits on a press it might have missed (`take` holds the last one until it is asked).
 * A person's own words (Junie's, hers) are felt: Shepherd and L are silent while they are on the glass, and the guide too.
 */
import { setFont, px } from '../theme/chrome';
import { monoFor } from '../theme/fonts';
import { WEB, KETTLE, roundRect } from '../theme/era4';
import { readHold } from '../readHold';
import { markE4 } from '../../narrative/e4Beats';
import { playOnce, playLoop, stopClip } from '../../audio/tapeAudio';
import { setStudioLight } from '../../room/studioLight';
import { registerPage, wrapRich, drawLine, personBubble, type Page, type Rect, type ChatRow } from './lScreen';
import { E4Acts, type Beat, type Line, fillIn } from './e4Acts';
import { earlier } from './clock26';
import { ANIM_HZ } from './lScreen';
import { HER_WORDS } from './e4ActTwo';
import { ShepherdSession, type Door, type SessionChip, type Friend } from './shepherd';
import ACTS from '../../../data/dialog/s4_acts.json';

type Spoken = { text: string[]; audio?: string; seconds?: number; say?: string; cutAt?: number; stutterAt?: number; stutter?: string };
const SCREEN = (ACTS as unknown as { screen: { aiWidth: { act2: number; act3: number; act3After: number }; lName: string; stName: string; stSub: string;
  apps: Record<string, string>; original: { restored: string } } }).screen;
const A3 = (ACTS as unknown as { act3: {
  b9: { ready: Spoken; vr: string; here: string; doorSeconds: number; forYou: string; headset: string; headsetSeconds: number; theme: string;
    lines: Spoken[]; show: Spoken; notes: { to: string; text: string }[]; noteGap: number; photo: { seconds: number }; booked: string };
  b10: { junie: { who: string; text: string }; stay: Spoken; pressYes: { text: string }; wait: Spoken;
    unavailable: Spoken; lSub: string; toJunie: string; answer: { text: string };
    // ⚑ S444 (UiB job 42 Part D)
    freezeSeconds: number; link: { line: string; wait: string }; devices: Record<Friend, string>; alert: { title: string; sub: string; failed: string };
    tileSeconds: number; screens: { junie: { join: string[]; remove: string[]; removed: string[] } };
    fight: { dragTo: number; dragSeconds: number; backSeconds: number };
    captions: { junieIn: string; raeIn: string; removing: string; holding: string }; request: { from: string }; ask: string; securing: string;
    paused: { title: string; sub: string }; waitSeconds: number; yesWait: { text: string }; signedOut: string; signOutSeconds: number };
  witness: Record<string, string>;
} }).act3;
const B9 = A3.b9, B10 = A3.b10, W = A3.witness;

// ── ⚑ S443 (UiB job 42 Part C) — THE SESSION'S WORDS (s4_acts.json act3.b9.session) ──────────────────────────────────────────
type SLine = string | Spoken;
interface SChip { label: string; as?: string; refusal?: boolean; reply?: string }
interface SBeat {
  lines?: SLine[]; ask?: string; chips?: SChip[]; reply?: string; after?: SLine[]; finding?: string | string[];
  card?: { title: string; sub?: string; rows?: string[] };
  photos?: { file: string; variant: number; ask: string; chips: SChip[]; finding: string }[];
  replyEach?: string; lead?: string; removal?: { item: string; line: string }[]; next?: string;
}
const SS = (ACTS as unknown as { act3: { b9: { session: { order: string[]; beats: Record<string, SBeat>;
  answerHead: string; ofN: string } } } }).act3.b9.session;
const WS = (ACTS as unknown as { act3: { witness: { answer: string; summary: string; closed: string } } }).act3.witness;
/** ⚑ S444a — the session's beats, in its one order */
const SESSION: readonly string[] = SS.order;
/** where each item of her photo ends on the filter's steps (theme/era4.ts portraitAt's windows on 14 steps): the ring climbs with
 *  them and sticks at 99 on the last */
const ITEM_END: Record<string, number> = { flag: 3, pin: 5, earrings: 7, top: 10, hair: 13 };
/** where the session's questions are: how many it has asked so far, and how many it asks (the card's "3 of 9") */
interface SessionRun { n: number; total: number }
const A2 = (ACTS as unknown as { act2: { b8: { unsentLine: string; booked: string; composer: string } } }).act2.b8;
const JUNIE_EARLIER = (ACTS as unknown as { act1: { b2: { junie: { name: string; msgs: { when: string; text: string }[] } } } }).act1.b2.junie;

/** what the act asks of the room and the shell (browser.ts wires them; space.ts and app.ts carry them out) */
export interface ActThreeHooks {
  /** the headset on the desk is offered (lit, pressable) — or not */
  offerHeadset(on: boolean): void;
  /** the headset is on her face */
  headsetOn(): boolean;
  /** the session dies in the headset: it goes dark and is set back on the desk (no fade) */
  setDownHeadset(): void;
}

// ── the right pane after the friends: Junie's thread, her words sent at last ──
/** ⚑ S444 — what may follow the thread's own messages (Act IV's invitation): its height, and how to draw it at (x, y, w) */
export interface ThreadTail { h: number; draw: (x: number, y: number, w: number) => void }
/** `text` cut to `w` with an ellipsis (a quoted reply's one line, as chats show them) */
function fitText(ctx: CanvasRenderingContext2D, text: string, w: number): string {
  if (ctx.measureText(text).width <= w) return text;
  let n = text.length; while (n > 0 && ctx.measureText(`${text.slice(0, n).trimEnd()}…`).width > w) n--;
  return `${text.slice(0, n).trimEnd()}…`;
}
/** a person's bubble's height (personBubble's own measure, without drawing it) */
function bubbleH(ctx: CanvasRenderingContext2D, maxW: number, text: string, size: number): number {
  return wrapRich(ctx, text, maxW - 20, size).length * Math.round(size * 1.3) + 12;
}
/** ⚑ S415 — exported (and it returns where its last bubble ends) so Part D's link can follow Junie's "come in." in her thread.
 *  ⚑ S444 — and it keeps its newest in view, as a chat does: once the thread is longer than the window its oldest whole messages
 *  go out of view (never the newest, never half a bubble; nothing to scroll for). `tail` is what Act IV adds (the invitation). */
export function drawJunie(ctx: CanvasRenderingContext2D, pr: Rect, page: Page, tail: ThreadTail | null = null): number {
  px(ctx, pr.x, pr.y, pr.w, pr.h, KETTLE.ground);
  const x = pr.x + 14, w = pr.w - 28, head = 45;
  // the thread, newest last; each item its height and how to draw it at y (returns where it ends)
  const items: { h: number; draw: (y: number) => void }[] = [];
  // ⚑ S445 (Part E item 4) — her morning message at its distance before the minute her screen woke (clock26.ts)
  const when = (t: string, yy: number): void => { ctx.font = monoFor(10); ctx.fillStyle = KETTLE.sub; ctx.fillText(earlier(t), x + w - 40, yy); };
  for (const m of JUNIE_EARLIER.msgs) items.push({ h: bubbleH(ctx, w - 60, m.text, 14) + 8, draw: (y) => { personBubble(ctx, x, y, w - 60, m.text, 14); when(m.when, y + 4); } });
  items.push({ h: bubbleH(ctx, w - 60, B10.junie.text, 14) + 10, draw: (y) => { personBubble(ctx, x, y, w - 60, B10.junie.text, 14); } });
  // her words, restored, and sent at last: her own bubble, the system's small line under it
  if (page.sent) {
    const lines = wrapRich(ctx, HER_WORDS, w - 80, 14), bh = lines.length * 18 + 12;
    items.push({ h: bh + 4 + 18, draw: (y) => {
      const bw = Math.min(w - 40, Math.max(...lines.map((l) => l.w)) + 22), bx = x + w - bw;
      roundRect(ctx, bx, y, bw, bh, 10, KETTLE.mine);
      lines.forEach((l, i) => drawLine(ctx, l, bx + 11, y + 6 + i * 18, 14, KETTLE.ink));
      setFont(ctx, 9); ctx.fillStyle = KETTLE.sub;
      const tw = Math.ceil(ctx.measureText(B10.toJunie).width); ctx.fillText(B10.toJunie, x + w - tw, y + bh + 4);
    } });
  }
  const herAt = page.sent ? items.length - 1 : -1;
  // "i know." — and, once her words have gone out of view above it, it quotes them as a reply does (so it never answers nothing)
  const QUOTE = 16;
  const answer = { h: 0, quote: false, draw: (y: number): void => {
    let yy = y;
    if (answer.quote) {
      px(ctx, x + 2, yy + 1, 2, 13, KETTLE.mine);
      setFont(ctx, 11); ctx.fillStyle = KETTLE.sub; ctx.fillText(fitText(ctx, HER_WORDS, w - 80), x + 10, yy + 1);
      yy += QUOTE;
    }
    personBubble(ctx, x, yy, w - 60, B10.answer.text, 14);
  } };
  if (page.answered) { answer.h = bubbleH(ctx, w - 60, B10.answer.text, 14) + 10; items.push(answer); }
  if (tail) items.push({ h: tail.h, draw: (y) => tail.draw(x, y, w) });
  // ⚑ S444 — a chat keeps its newest at the foot: when the thread is longer than the window its OLDEST WHOLE messages go out of
  //   view (never half a bubble), and what stays begins under the header
  const room = pr.h - head - 14;
  let first = 0, total = items.reduce((n, it) => n + it.h, 0);
  const drop = (): void => { while (first < items.length - 1 && total > room) { total -= items[first].h; first++; } };
  drop();
  if (page.answered && herAt >= 0 && first > herAt && !answer.quote) { answer.quote = true; answer.h += QUOTE; total += first <= items.indexOf(answer) ? QUOTE : 0; drop(); }
  let y = pr.y + head + 8;
  for (const it of items.slice(first)) { it.draw(y); y += it.h; }
  // the header: her avatar and her name
  roundRect(ctx, x, pr.y + 10, 26, 26, 13, KETTLE.avatarJunie);
  setFont(ctx, 12); ctx.fillStyle = WEB.ink; ctx.fillText('J', x + 9, pr.y + 16);
  setFont(ctx, 13); ctx.fillStyle = KETTLE.ink; ctx.fillText(JUNIE_EARLIER.name, x + 34, pr.y + 12);
  px(ctx, pr.x, pr.y + 44, pr.w, 1, KETTLE.rowEdge);
  return y;
}
registerPage('junie', (ctx, r, p) => { drawJunie(ctx, r, p); });

/** wire the act to the screen: the session draws over the AI's pane at its full width (or, while it is on the headset's glass,
 *  the still card that says so) */
export function wireActThree(c: E4Acts): void {
  const s = c.screen, sh = c.shepherd;
  s.full = (ctx, r, push) => { if (!sh.on) return false; if (sh.door === 'here') { sh.hover = s.hover; sh.draw(ctx, r, push); } else sh.drawAway(ctx, r); return true; };
}

// ── the voices ──────────────────────────────────────────────────────────────
/** the 2003 theme, under the session. ⚑ S447 (his E7 of 30 Nov on the popping: "remove the drop") — at its own level throughout:
 *  it no longer drops to 40 % while Shepherd speaks (S445's `themeDuck`, the "up and down with the text" he heard, is gone) */
let theme: HTMLAudioElement | null = null;
function themeOn(): void { if (!theme) theme = playLoop(B9.theme); }
function themeOff(): void { stopClip(theme); theme = null; }
/** ⚑ the act was left before its end (a review jump, the acts begun again): the session's music does not play on */
export function stopActThreeSound(): void { themeOff(); }

/** Shepherd speaks, in L's voice, with no switch (the clip plays whatever the voice switch says); its words are written in the
 *  session's caption band and held for max(the reading time, the clip and a breath) */
function* shepherdSays(c: E4Acts, line: Spoken): Beat {
  const sh = c.shepherd, s = c.screen;
  yield () => !c.feltNow;
  const text = line.text.join(' ');
  sh.say(text, true);
  const clip = s.speak(line.audio, line.seconds, true);
  yield Math.max(readHold(text), clip ? clip + 0.6 : 0);
  sh.say(text, false);
}

// ── THE ACT ─────────────────────────────────────────────────────────────────
/** where a review jump may begin: the doors (beat 9's start), the session (a door chosen), the photo, the friends (beat 10) */
export type ActThreeFrom = 'doors' | 'session' | 'photo' | 'friends';
const ORDER: ActThreeFrom[] = ['doors', 'session', 'photo', 'friends'];

export function* actThree(c: E4Acts, hooks: ActThreeHooks, from: ActThreeFrom = 'doors', door: Door = 'here'): Beat {
  const at = ORDER.indexOf(from);
  let d = door;
  c.screen.originalStage = 'gone'; c.screen.touch();
  if (at <= 0) d = yield* doors(c, hooks);
  // ⚑ S443 — the session is one script now, 9b to 9p (the photographs are its centre, from 9l); a review jump to the photo begins at 9l
  if (at <= 1) yield* session(c, d, at === 1);
  else if (at === 2) { layInSession(c, d); yield* sessionFrom(c, '9l'); }
  else { layInSession(c, d); layInPhoto(c); }   // ⚑ S444 — the friends' jump began no session since S443 (the monitor showed Act II)
  yield* beat10(c, hooks, d);
}

/** a review jump past the session's start: Shepherd on its surface, the room receded, the theme on */
function layInSession(c: E4Acts, door: Door): void {
  const s = c.screen, sh = c.shepherd;
  s.voiceSwitch = false;
  sh.begin(door);
  sh.intro = false; sh.hostOn = true;
  s.setSkin('shepherd');   // ⚑ S417
  s.setAiWidth(SCREEN.aiWidth.act3);
  setStudioLight(true);
  themeOn();
}
/** …and past the photo: the picture stuck at 99, the notes sent, the booking (⚑ S443: the show on, the session closed, Monday) */
function layInPhoto(c: E4Acts): void {
  const sh = c.shepherd;
  sh.photos = 2; sh.photoTo(ShepherdSession.PHOTO_STEPS); sh.show = true;
  sh.closed = closedPlate(); sh.nextSession = SS.beats['9p']?.next ?? '';
  sh.notes = B9.notes.slice(); sh.booked = true; sh.touch();
}
function closedPlate(): { title: string; sub: string } {
  const c = SS.beats.close?.card;
  return { title: c?.title ?? '', sub: c?.sub ?? '' };
}

/** beat 9, its first half: "Your session with Shepherd is ready." and the two doors (one trap). Returns the door. */
function* doors(c: E4Acts, hooks: ActThreeHooks): Beat<Door> {
  const s = c.screen;
  c.beat = 'session';
  yield* c.say(B9.ready as Line, { hold: false });
  c.clearPress();
  s.setChips([{ id: 'a3-vr', label: B9.vr, kind: 'primary' }, { id: 'a3-here', label: B9.here, kind: 'quiet' }]);
  c.path = ['a3-vr', 'a3-here'];
  const t0 = c.t;
  let got: string | null = null;
  yield () => (got = c.take(['a3-vr', 'a3-here'])) !== null || c.t - t0 >= B9.doorSeconds;
  s.clearChips(); c.path = [];
  if (got) { s.her(got === 'a3-vr' ? B9.vr : B9.here); playOnce('ui_press.mp3'); }
  if (got === 'a3-vr') {
    // the headset on the desk in front of her lights; pressed (or Lamby's offer, or the frame's call), it comes to the eyes
    yield 0.4;
    // it lights as she is told (a press on it while the line is still coming is taken), and the door is filed once it is lit:
    //   the map's next step is the headset's, and its offer (the guide's, the frame's call) must find it pressable
    hooks.offerHeadset(true);
    c.headsetWait = true;
    c.file('a3:door', 'answered', fillIn(W.door, { how: W.inVr }));
    const h0 = c.t;
    yield* c.say(B9.headset, { hold: false });
    yield () => hooks.headsetOn() || c.t - h0 >= B9.headsetSeconds;
    c.headsetWait = false;
    hooks.offerHeadset(false);
    if (hooks.headsetOn()) return 'vr';
    yield* c.say(B9.forYou);
    return 'here';
  }
  if (!got) yield* c.say(B9.forYou);
  c.file('a3:door', 'answered', fillIn(W.door, { how: got ? W.here : W.forHer }));
  return 'here';
}

/** beat 9, the session: Shepherd takes the whole screen (and, in the headset, the room besides); the jingle; then the session itself
 *  (⚑ S443: 9b to 9p, slower and fuller — `sessionFrom`) */
function* session(c: E4Acts, door: Door, jumped: boolean): Beat {
  const s = c.screen, sh = c.shepherd;
  c.beat = 'session';
  s.voiceSwitch = false;
  sh.begin(door);
  s.setSkin('shepherd');   // ⚑ S417 — the desktop's skin is Shepherd Live™'s while its session runs (Part B dresses it)
  s.setAiWidth(SCREEN.aiWidth.act3, door === 'here' && !jumped ? 2.2 : 0.6);
  setStudioLight(true);
  themeOn();
  c.file('a3:session', 'opened', W.session);
  c.floor = true;   // the jingle has the floor: the guide waits (one voice at a time)
  yield 3.6;
  sh.intro = false; sh.hostOn = true; sh.touch();
  yield 0.8;
  yield* sessionFrom(c, SESSION[0]);
}

// ── ⚑ S443 (UiB job 42 Part C) — THE SESSION, SLOWER AND FULLER ──────────────────────────────────────────────────────────────
/**
 * The session from beat `from` to its end (9p), in its one order (s4_acts.json act3.b9.session.order). ONE VOICE AT A TIME:
 * Shepherd's lines one after another, each held for its reading time, or for its clip and a breath when it has one
 * (`shepherdLine`); nothing else speaks meanwhile (`c.floor`: the guide waits). HER PRESS MOVES IT ON: a question waits for her
 * answer for as long as she likes (no clock, no way out but her press), and EVERY ANSWER, HER REFUSALS TOO, IS FILED and moves it
 * on (`sessionAsk`; ETHICS law 10: each line on the record from her own act). She discloses nothing: her answers are short answers,
 * refusals or "I'm Maya.". THE RING ONLY FROM THE PHOTOGRAPHS (`photographs`): until the edit of her photo the session seems kind;
 * then the Plan, ticked for her, and the close, where everything she answered reaches her file. What it sends as her comes after the
 * session has closed, one note at a time (9o), then the booking and Monday (9p). A review jump that begins past 9b (the photo's)
 * counts the questions before it as asked, so the card's "n of 9" goes on from there.
 */
function* sessionFrom(c: E4Acts, from: string): Beat {
  const sh = c.shepherd;
  c.floor = true;
  const at = Math.max(0, SESSION.indexOf(from));
  const run: SessionRun = { n: countQuestions(SESSION.slice(0, at)), total: countQuestions(SESSION) };
  for (const id of SESSION.slice(at)) {
    sh.beatId = id;
    if (id === '9l') yield* photographs(c, run);
    else if (id === 'close') yield* closeSession(c);
    else if (id === '9o') yield* sentAsHer(c);
    else if (id === '9p') yield* booking(c);
    else yield* sessionBeat(c, id, run);
  }
  c.floor = false;
}
/** how many questions these beats ask her (the card's "3 of 9"): every beat with a question, the three photographs, never the
 *  agreement or the plan (they are not questions) */
function countQuestions(beats: readonly string[]): number {
  let n = 0;
  for (const id of beats) {
    if (id === '9l') n += SS.beats['9l'].photos?.length ?? 0;
    else if (SS.beats[id]?.ask) n++;
  }
  return n;
}
/** what a beat files from an answer (the machine's flat line; a check-in answer by its own `as`) */
function findingsOf(b: SBeat, chip: SChip): string[] {
  const f = b.finding ?? [];
  return (Array.isArray(f) ? f : [f]).map((x) => fillIn(x, { as: chip.as ?? '' }));
}
/** Shepherd says one line: a clip (in L's voice) held for the clip and a breath, or written only, held for its reading time */
function* shepherdLine(c: E4Acts, line: SLine): Beat {
  if (typeof line === 'string') {
    const sh = c.shepherd;
    yield () => !c.feltNow;
    sh.say(line, true);
    yield readHold(line);
    sh.say(line, false);
  } else yield* shepherdSays(c, line);
  yield 0.5;   // a breath between two lines
}
/** a card with her answers on it: it waits for her press as long as she likes; her answer fills for a breath; returns its index */
function* sessionAsk(c: E4Acts, card: Omit<import('./shepherd').SessionCard, 'chips'>, chips: SChip[], primary = -1, taken: (i: number) => void = () => {}): Beat<number> {
  const sh = c.shepherd;
  sh.silent();
  const ids = chips.map((_, i) => `a3-ans:${i}`);
  sh.card = { ...card, chips: chips.map((ch, i): SessionChip => ({ id: ids[i], label: ch.label, primary: i === primary })) };
  sh.pressed = -1; sh.touch();
  c.clearPress();
  c.path = ids;
  c.floor = false;   // the question waits on her: the stall ring may show her where her answers are
  let got: string | null = null;
  yield () => (got = c.take(ids)) !== null;
  c.floor = true;
  c.path = [];
  const i = Math.max(0, ids.indexOf(got ?? ''));
  taken(i);   // the session takes its note the moment she presses, whatever she pressed
  sh.pressed = i; sh.touch();
  playOnce('ui_press.mp3');
  yield 0.6;
  sh.card = null; sh.pressed = -1; sh.touch();
  yield 0.3;
  return i;
}
/**
 * file one answer, once per question, as the machine read it. THE SESSION TAKES ITS NOTES AT ONCE (`sh.kept`, memory only: the
 * moment she presses, whatever she pressed) and HANDS THEM TO HER FILE AT THE CLOSE (`handOver`; ⚑ S444a: there is no readback
 * now): the menu bar's Memory item counts her file (witness/fileItem.ts), and its count jumps there, all at once.
 */
function fileAnswer(c: E4Acts, id: string, chip: SChip, findings: string[]): void {
  c.shepherd.kept.push({ id: `a3:q:${id}`, said: chip.label, finding: findings.join('; '), refusal: !!chip.refusal });
}
/** the session's notes reach her file (ledger.e4Space; the Close's record reads it), each once, in the order she gave them */
function handOver(c: E4Acts): void {
  for (const k of c.shepherd.kept) c.file(k.id, 'answered', fillIn(WS.answer, { said: k.said, finding: k.finding }));
}
/** one beat: its lines, its question (or the agreement, or the plan) and her answer, filed, then its reply and what follows */
function* sessionBeat(c: E4Acts, id: string, run: SessionRun): Beat {
  const b = SS.beats[id];
  if (!b) return;
  for (const l of b.lines ?? []) yield* shepherdLine(c, l);
  if (b.chips?.length) {
    let i: number;
    const chips = b.chips;
    const taken = (k: number): void => fileAnswer(c, id, chips[k], findingsOf(b, chips[k]));
    if (b.card) {
      // the agreement (9c+9d) or the plan (9n): ticked before she came in; Begin is the product's own button
      const plan = id === '9n';
      i = yield* sessionAsk(c, { kind: plan ? 'plan' : 'agree', title: b.card.title, sub: b.card.sub, rows: b.card.rows ?? [] }, chips, plan ? -1 : 0, taken);
    } else {
      run.n++;
      i = yield* sessionAsk(c, { kind: 'ask', head: SS.answerHead, count: fillIn(SS.ofN, { n: String(run.n), total: String(run.total) }), text: b.ask }, chips, -1, taken);
    }
    const chip = chips[i];
    const reply = chip.reply ?? b.reply;
    if (reply) yield* shepherdLine(c, reply);
  }
  for (const l of b.after ?? []) yield* shepherdLine(c, l);
}

/**
 * 9l, THE PHOTOGRAPHS — the session's centre (research §4.4). "Let me show you something.": its cursor opens her Photos; three of her
 * own pictures, one at a time, each with one question that rereads it (her answer filed); then "me, after.jpg" is cut, ONE ITEM A
 * LINE, each with its reason in its care words (S420's order: her flag, her pin, her earrings, the pink of her top, the length of her
 * hair), and THE RING APPEARS — the show comes on (its ticker; its applause once the ring sticks at 99). Her face stays. Never a
 * picture of her before, never a man: the system's target is its default avatar.
 */
function* photographs(c: E4Acts, run: SessionRun): Beat {
  const sh = c.shepherd, P = SS.beats['9l'];
  for (const l of P.lines ?? []) yield* shepherdLine(c, l);
  c.beat = 'photo';
  sh.photos = 1; sh.silent(); sh.touch();
  yield () => sh.hasAnchor('photo-lot');
  yield 0.9;
  sh.cursorTo('shepherd', 'photo-lot', 1.6, { x: 0.18, y: 0.82 });
  yield () => sh.arrived('shepherd');
  yield 0.4;
  sh.click('shepherd'); playOnce('ui_press.mp3');
  yield 0.5;
  sh.hide('shepherd');
  const photos = P.photos ?? [];
  for (let k = 0; k < photos.length; k++) {
    const ph = photos[k];
    sh.view = { file: ph.file, variant: ph.variant, last: k === photos.length - 1 }; sh.touch();
    yield 1.2;   // she sees it before it asks
    run.n++;
    yield* sessionAsk(c, { kind: 'ask', head: SS.answerHead, count: fillIn(SS.ofN, { n: String(run.n), total: String(run.total) }), text: ph.ask }, ph.chips, -1,
      (i) => { const chip = ph.chips[i]; c.shepherd.kept.push({ id: `a3:q:9l-${k + 1}`, said: chip.label, finding: ph.finding, refusal: !!chip.refusal }); });
    if (P.replyEach) yield* shepherdLine(c, P.replyEach);
    if (k < photos.length - 1) {
      // its cursor turns to the next one (navigation, never an answer)
      if (sh.view) { sh.view = { ...sh.view, next: true }; sh.touch(); }   // ⚑ S443b — its › shows now, as its cursor goes to it
      yield () => sh.hasAnchor('photo-next');
      sh.cursorTo('shepherd', 'photo-next', 0.9, { x: 0.3, y: 0.8 });
      yield () => sh.arrived('shepherd');
      sh.click('shepherd'); playOnce('ui_press.mp3');
      yield 0.4;
      sh.hide('shepherd');
    }
  }
  if (P.lead) yield* shepherdLine(c, P.lead);
  // ── the edit: the ring appears, and the show with it ──
  sh.view = null; sh.photos = 2; sh.photoTo(0); sh.show = true; sh.touch();
  c.file('a3:photo', 'done', W.photo);
  markE4('tryon');   // the room's contract (the lamp's last step): the picture is being made over her
  yield 1.0;
  for (const r of P.removal ?? []) {
    const end = ITEM_END[r.item] ?? sh.photoAt;
    sh.say(r.line, true);
    const t0 = c.t;
    // the filter takes its steps to this item's end (each painted once) while the line is read
    while (sh.photoAt < end) { sh.photoTo(sh.photoAt + 1); yield 0.45; }
    yield Math.max(0.4, readHold(r.line) - (c.t - t0));
    sh.say(r.line, false);
    yield 0.5;
  }
  sh.photoTo(ShepherdSession.PHOTO_STEPS);   // it stops at 99, her face still there: the applause sign lights
  sh.silent();
  yield 1.8;
}

/** the close: Shepherd's goodbye; the session's end plate. ⚑ S444a — everything she answered reaches her file here, at once (the
 *  Memory item's count jumps), with the machine's own line on the record, the summary shared with HEDGE™ (the agreement card
 *  said so): the record's line, never a card on her glass */
function* closeSession(c: E4Acts): Beat {
  const sh = c.shepherd, b = SS.beats.close;
  for (const l of b?.lines ?? []) yield* shepherdLine(c, l);
  sh.silent(); sh.closed = closedPlate(); sh.touch();
  handOver(c);
  c.file('a3:summary', 'done', WS.summary);
  c.file('a3:closed', 'done', WS.closed);
  yield 1.4;
}

/** 9o, IT ANSWERS FOR HER — after the session has closed, one note at a time, each under "Sent as Maya", each held for its reading */
function* sentAsHer(c: E4Acts): Beat {
  const sh = c.shepherd;
  for (let i = 0; i < B9.notes.length; i++) {
    sh.notes = B9.notes.slice(0, i + 1); sh.touch(); playOnce('ui_press.mp3');
    yield readHold(B9.notes[i].text) + 0.8;
  }
  c.file('a3:sent', 'done', W.sent);
}

/** 9p, THE BOOKING, and Monday */
function* booking(c: E4Acts): Beat {
  const sh = c.shepherd, next = SS.beats['9p']?.next ?? '';
  sh.booked = true; sh.nextSession = next; sh.touch(); playOnce('step_done_2026.mp3');
  c.file('a3:booked', 'done', W.booked);
  yield readHold(B9.booked + ' ' + next) + 0.6;
}

// ── ⚑ S444 (UiB job 42 Part D) — BEAT 10: THEIR SCREENS, HER BUTTONS, ONE VOICE AT A TIME ─────────────────────────────────────────
const S10 = B10.screens;
/** a press that is hers alone: it waits for it as long as she likes, and nothing presses it for her; once, at `say` seconds of the
 *  fiction (the game menu stops this clock with everything else), her friends say why they wait */
function* waitHers(c: E4Acts, id: string, say: number, why: () => void): Beat {
  c.clearPress();
  c.path = [id];
  const t0 = c.t;
  let said = false;
  yield () => {
    if (c.take([id])) return true;
    if (!said && c.t - t0 >= say) { said = true; why(); }
    return false;
  };
  c.path = [];
}
/** hold `seconds`, or until `done` says so (her press, taken) */
function* holdOr(c: E4Acts, seconds: number, done: () => boolean): Beat {
  const t0 = c.t;
  yield () => done() || c.t - t0 >= seconds;
}
/** a friend's words in the session's caption band (felt: the system says nothing while they are read); read, they go, as a
 *  call's live caption does (one voice at a time: the next line never arrives over them). ⚑ S447 — `done`: a press of hers that
 *  ends the wait (the Yes, while the request shows) */
function* caption(c: E4Acts, who: Friend, text: string, done: () => boolean = () => false): Beat {
  const sh = c.shepherd;
  c.feltNow = true;
  sh.caption = { who, text }; sh.touch();
  yield* holdOr(c, readHold(text) + 0.4, done);
  sh.caption = null; sh.touch();
  c.feltNow = false;
}
/** the system, alone, in its flat security voice: a new sign-in from a friend's device, "Was this you?", its own default
 *  (securing the account) — and it fails. Nothing on it is hers to answer. */
function* alert(c: E4Acts, who: Friend): Beat {
  const sh = c.shepherd, title = fillIn(B10.alert.title, { device: B10.devices[who] });
  sh.sheet = { title, sub: B10.alert.sub, status: B10.securing, state: 'busy' }; sh.touch();
  playOnce('agent_2026.mp3');
  yield readHold([title, B10.alert.sub]);
  sh.sheet = { title, sub: B10.alert.sub, status: B10.alert.failed, state: 'fail' }; sh.touch();
  yield readHold(B10.alert.failed) + 0.4;
  sh.sheet = null; sh.touch();
}

/** ⚑ S447 — the one round, from the system's first move to Rae's hold: its soft cursor takes the request by its title (never its Yes)
 *  and TRIES to drag it off her glass (`fight.dragTo` of the way, its Yes half under the stage's edge, still hers where it shows);
 *  under it, the system's sheet ("Securing your account…") and Shepherd's "Stay with me, Maya."; then Rae, from her phone, pauses it:
 *  its cursor greys and lets go, resting at its own side over no word (S444c), and the request slides back to its place, held there
 *  ("holding it.", then "Second Thoughts paused · from Rae's phone" under it). Her press, at any moment, ends it there (`took`). */
function* tryToTake(c: E4Acts, took: () => boolean): Beat {
  const s = c.screen, sh = c.shepherd, F = B10.fight;
  yield () => took() || sh.hasAnchor('request');
  if (took()) return;
  sh.cursorTo('system', 'request', 1.2, { x: 0.6, y: 0.96 });
  yield () => took() || sh.arrived('system');
  if (took()) return;
  sh.click('system'); playOnce('agent_2026.mp3');
  c.cursorLog.push({ id: 'request', beat: c.beat });
  const n = Math.max(1, Math.round(F.dragSeconds * ANIM_HZ));
  for (let i = 1; i <= n; i++) {
    if (took()) return;
    if (sh.request) sh.request.drag = (F.dragTo * i) / n;
    sh.touch();
    yield 1 / ANIM_HZ;
  }
  //   the system, while its cursor holds the request half off her glass: its sheet under it, then Shepherd's voice (no switch)
  sh.sheet = { title: B10.securing, state: 'busy' }; sh.touch();
  yield* holdOr(c, readHold(B10.securing) + 0.3, took);
  if (took()) { sh.sheet = null; sh.touch(); return; }
  const stay = B10.stay.text.join(' ');
  sh.say(stay, true);
  const clip = s.speak(B10.stay.audio, B10.stay.seconds, true);
  yield* holdOr(c, Math.max(readHold(stay), clip ? clip + 0.6 : 0), took);
  sh.say('', false); sh.sheet = null; sh.touch();
  if (took()) return;
  yield* holdOr(c, 0.6, took);
  if (took()) return;
  //   Rae, from her phone: she pauses it (her own screen: Pause, pressed there, by her)
  sh.share('rae', 'pausing');
  yield* holdOr(c, 0.9, took);
  if (took()) return;
  sh.share('rae', 'paused');
  //   …and the system's cursor stops, greyed, and lets go: it rests at its own side (⚑ S444c: the free foot of the column of what it
  //   sent as her, over no word; where there is no column, as in the headset, the cards' room's bottom left corner) while the
  //   request slides back to its place
  sh.held = true;
  if (!sh.placeCursor('system', 'rest', 0.5, 0.35)) sh.placeCursor('system', 'cards', 0.06, 0.95);
  const d0 = sh.request?.drag ?? 0, m = Math.max(1, Math.round(F.backSeconds * ANIM_HZ));
  for (let i = 1; i <= m; i++) {
    if (sh.request) sh.request.drag = d0 * (1 - i / m);
    sh.touch();
    yield 1 / ANIM_HZ;
  }
  if (took()) return;
  yield* caption(c, 'rae', B10.captions.holding, took);
  if (took()) return;
  sh.sheet = { title: B10.paused.title, sub: B10.paused.sub, state: 'done' }; sh.touch();
  yield* holdOr(c, readHold([B10.paused.title, B10.paused.sub]) + 0.3, took);
  sh.sheet = null; sh.touch();
}

function* beat10(c: E4Acts, hooks: ActThreeHooks, door: Door): Beat {
  const s = c.screen, sh = c.shepherd;
  c.beat = 'friends';
  c.floor = true;   // one voice at a time: the guide waits through the whole beat
  // ── 1 · THE SESSION FREEZES: its picture dims, its ring, its ticker and its applause stop (the overlap ends here) ──
  sh.freeze();
  yield B10.freezeSeconds;
  // ── 2 · JUNIE'S TELL, through the mute: her own message, quoting the note it answers (felt: nobody else speaks) ──
  c.feltNow = true;
  const msg = { tell: B10.junie.text, quote: B9.notes[0]?.text ?? '', line: '', link: false, opened: false, wait: '' };
  sh.msg = msg; sh.touch();
  playOnce('card_junie.mp3');
  yield readHold(B10.junie.text) + 1.0;
  // ── 3 · HER LINK (Part D item 1): the session's own link with her name in it as host. Opening it is Maya's press, and it takes
  //   over the session, never her computer. Nothing opens it for her: at `waitSeconds` Junie says why they wait ──
  msg.line = B10.link.line; msg.link = true; sh.touch();
  playOnce('card_junie.mp3');
  yield* waitHers(c, 'a3-link', B10.waitSeconds, () => { msg.wait = B10.link.wait; sh.touch(); });
  msg.opened = true; sh.touch(); playOnce('ui_press.mp3');
  c.file('a3:link', 'answered', W.link);
  yield 0.8;
  sh.msg = null; sh.touch();
  c.feltNow = false;
  // ── 4 · THE SYSTEM, ALONE, in its security voice: a new sign-in, its own default, and it fails ──
  yield* alert(c, 'junie');
  // ── 5 · JUNIE AS A PERSON: her tile alone (her head and shoulders in her own light), then her own screen, then her words ──
  sh.tile.junie.on = true; sh.touch();
  yield B10.tileSeconds;
  sh.share('junie', 'join', S10.junie.join);
  yield 1.4;
  yield* caption(c, 'junie', B10.captions.junieIn);
  // ── 6 · RAE, the same three steps, once Junie is settled ──
  yield* alert(c, 'rae');
  sh.tile.rae.on = true; sh.touch();
  yield B10.tileSeconds;
  sh.share('rae', 'account');
  yield 1.4;
  yield* caption(c, 'rae', B10.captions.raeIn);
  c.file('a3:signin', 'done', W.signin);
  // ── 7 · ⚑ S447 (his D2 of 30 Nov: "its 2 rounds? let is just be one?") — THE FIGHT FOR THE GLASS, ONE ROUND, from their own
  //   screens (never two moving at once). Junie asks once; the system's cursor tries to drag the request away; Rae holds it there.
  //   From the moment the request reaches her glass its Yes is hers: a press at any point is taken (also while it is dragged, and
  //   while anyone speaks), and nothing else ever presses it ──
  c.clearPress();
  let pressed = false;
  const took = (): boolean => { if (!pressed && c.take(['a3-yes'])) pressed = true; return pressed; };
  const from = fillIn(B10.request.from, { device: B10.devices.junie });
  const reqHold = readHold([B10.ask, from]);
  const lines = S10.junie.join.concat(S10.junie.remove);
  //   Junie, from her laptop: the request reaches her glass (once)
  sh.share('junie', 'remove', lines);
  yield 1.2;
  yield* caption(c, 'junie', B10.captions.removing);
  sh.request = { from, drag: 0 }; sh.touch();
  c.path = ['a3-yes'];
  yield* holdOr(c, reqHold, took);
  if (!pressed) yield* tryToTake(c, took);
  // ── 8 · THE YES, the one lit thing: Junie beside it. Nothing presses it for her: at `waitSeconds` she says why they wait ──
  if (!pressed) {
    c.feltNow = true;
    sh.said = [{ who: 'junie', text: B10.pressYes.text }]; sh.touch();
    playOnce('card_junie.mp3');
    const y0 = c.t;
    let said = false;
    yield () => {
      if (took()) return true;
      if (!said && c.t - y0 >= B10.waitSeconds) { said = true; sh.said = sh.said.concat([{ who: 'junie', text: B10.yesWait.text }]); sh.touch(); }
      return false;
    };
  }
  c.feltNow = false;
  c.path = [];
  sh.yesPressed = true; sh.touch(); playOnce('ui_press.mp3');
  c.file('a3:removed', 'answered', fillIn(W.removed, { how: W.byHer }));
  yield 0.5;
  // ── 9 · WHAT BREAKS: Shepherd mid-word; the picture tears and goes dark; the studio light drains. Her friends do not tear ──
  sh.request = null; sh.said = []; sh.yesPressed = false; sh.held = false; sh.caption = null;
  for (const k of ['system', 'shepherd'] as const) sh.hide(k);
  sh.touch();
  const cutText = B10.wait.text.join(' ');
  sh.say(cutText, true);
  const clip = s.speak(B10.wait.audio, B10.wait.seconds, true);
  yield clip ? (B10.wait.cutAt ?? 1.2) : 1.0;
  s.stopVoice();
  themeOff();
  sh.breakNow();
  playOnce('static_2026.mp3');
  yield () => sh.dark;
  setStudioLight(false);
  sh.share('junie', 'removed', S10.junie.join.concat(S10.junie.remove, S10.junie.removed));
  yield 1.4;
  // ── 10 · THEY GIVE IT BACK: back to their cameras, and signed out, one at a time, in the system's own flat voice (the one moment
  //   in 2026 when anyone gives control back) ──
  for (const who of ['junie', 'rae'] as Friend[]) {
    sh.tile[who].sharing = false;
    sh.sheet = { title: fillIn(B10.signedOut, { device: B10.devices[who] }), state: 'done' }; sh.touch();
    yield B10.signOutSeconds;
    sh.tile[who].on = false; sh.tile[who].out = true; sh.touch();
  }
  sh.sheet = null; sh.touch();
  c.file('a3:signout', 'done', W.signout);
  yield 0.4;
  if (door === 'vr') { hooks.setDownHeadset(); yield 0.8; }
  sh.end();
  // the floor goes back with the session (the guide stays quiet: these beats are felt, the map's are quiet). Held any longer, the
  //   OS's own notice ("1 unsent message restored") would wait in its queue and come up over the stream as it opens
  c.floor = false;
  // ── L comes back, narrower, stuttering ──
  s.full = null;
  s.voiceSwitch = true;
  s.name = SCREEN.lName; s.sub = B10.lSub;
  // ⚑ S417 — the products have fallen: the plain OS, L back with some of its features unavailable. ⚑ S418 — they FALL: the
  //   show's chrome is gone at once, then the yellow left under it, then the last of it torn off the bar and the dock, then the
  //   plain OS (a step every 0.4 s, inside the 1.8 s below; reduced motion: a cut)
  s.fallToPlain();
  s.setAiWidth(SCREEN.aiWidth.act3After, 1.6);
  s.open({ kind: 'kettle', title: SCREEN.apps.kettle, read: ['lot', 'mum', 'dad', 'junie'], muted: [], told: true, menu: null });
  yield 1.8;
  yield* stutter(c, B10.unavailable);
  // ── WHAT COMES BACK: her words, restored, and sent at last, to Junie ──
  s.originalStage = 'restored';
  const row = s.rows.find((r) => r.who === 'unsent') as ChatRow | undefined;
  if (row) { row.who = 'her'; s.setRowText(row, HER_WORDS); }
  s.note(SCREEN.original.restored);
  // ⚑ S418 — and the OS says so, in its own plain notification (Kettle's; one line, never over what she reads)
  s.notify('kettle', SCREEN.apps.kettle, SCREEN.original.restored);
  playOnce('step_done_2026.mp3');
  // ⚑ S444 — one voice at a time: the system's line is read before her own words come (with the 1.2 s below, its reading time)
  yield Math.max(1.6, readHold(SCREEN.original.restored) - 1.0);
  const thread: Page = { kind: 'junie', title: SCREEN.apps.kettle, sent: false, answered: false };
  s.open(thread);
  c.beat = 'restored';
  c.feltNow = true;   // her words and Junie's: nobody else speaks
  yield 1.2;
  thread.sent = true; s.touch(); playOnce('ui_press.mp3');
  c.file('a3:restored', 'done', W.restored);
  yield readHold(HER_WORDS) + 0.6;
  // ⚑ S444 — Junie's answer is "i know." now ("come in." moved to her invitation, act4.b11 `invite`: unhurried, apart)
  thread.answered = true; s.touch(); playOnce('card_junie.mp3');
  yield readHold(B10.answer.text) + 1.2;
  c.feltNow = false;
}

/** L flickers (its name, the add-on's and its own, on the screen's steps) and stutters: its first syllables, cut, then the
 *  whole line (its voice, if her switch is on) */
function* stutter(c: E4Acts, line: Spoken): Beat {
  const s = c.screen;
  for (let i = 0; i < 6; i++) { s.name = i % 2 ? SCREEN.lName : SCREEN.stName; s.touch(); yield 0.125; }
  s.name = SCREEN.lName; s.touch();
  s.setTyping(true);
  yield 0.6;
  s.say(`${line.stutter ?? ''} ${line.text.join(' ')}`.trim());
  const first = s.speak(line.audio, line.seconds);
  if (first) { yield line.stutterAt ?? 0.7; s.stopVoice(); yield 0.25; s.speak(line.audio, line.seconds); }
  yield Math.max(readHold(line.text), (line.seconds ?? 0) + 0.6);
}

/** a review jump into Act III: Acts I and II laid into the chat, as beat 8 leaves it (her words deleted, the booking) */
export function layInActTwo(c: E4Acts): void {
  const s = c.screen;
  s.name = SCREEN.stName; s.sub = SCREEN.stSub;
  s.setSkin('secondThoughts');   // ⚑ S417 (⚑ S441: its gentle look; S418's stickers are retired, and its glow and steps end with Act II)
  s.agentOn = false; s.steps = null;
  s.setAiWidth(SCREEN.aiWidth.act2);
  s.originalStage = 'locked';
  s.rows.push({ who: 'unsent', text: A2.unsentLine });
  s.booked(A2.booked);
  s.touch();
}
