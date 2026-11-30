/**
 * ⚑ S414 (UiB job 33 Part C; draft 3 §4 beats 9–10, his §8 answers; T97·26-18, 26-20, 26-21) — SHEPHERD LIVE™: ONE
 * SURFACE, TWO PLACES. What AI will soon be able to do: the partner's live "specialist", an exploratory session in the
 * language of wellness and church at once, that takes her own photo and alters it, and writes to her friends as her.
 *
 * The SAME surface is drawn wherever her door put it, and nothing in it knows which: the held headset's glass (Join in VR:
 * `E4Shell.draw`, 512 × 384) or the whole monitor (Join here: the one screen's AI pane at its full width, `LScreen.full`).
 * Only the photo's frame differs by door, as the draft asks — a MIRROR on the glass in front of her eyes, the two pictures
 * SIDE BY SIDE on the monitor. Everything is laid out from the rectangle it is given, and the cursors live in that
 * rectangle's own units (0…1), so the one session plays the same in either place.
 *
 *   · THE STUDIO: a pale broadcast — LIVE · Shepherd Live™ · exploratory session — the host with the halo ring (the company's
 *     mint, a lighting rig: faceless, robed, pale, like every figure in the piece; never a likeness, never Jesus as believers
 *     hold him), its words in the caption band. "Exploratory session" is the product's own word: never therapy, no
 *     clinician, clinic or diagnosis anywhere on it.
 *   · THE PHOTO: Shepherd's cursor opens her Photos and takes "me, after.jpg"; the filter works on it in steps and never
 *     finishes: "Made with AI", a ring stuck at "Becoming 99%", and its SEAMS SHOW — slices of it out of register, her own
 *     picture through the gaps. ⚑ S420 (his 22 Nov: "it keeps on using that image of male 'maya' that I've asked to be
 *     replaced") — it no longer turns her into a suited man (git bd3b0203): it works BY REMOVAL (theme/era4.ts
 *     `paintPortrait`, `portraitAt`) — her flag, her pin, her earrings, the pink of her top, the length of her hair, each
 *     selected under marching ants and lifted out to the checkerboard of deleted pixels, her room drained to grey — and at
 *     99% her face is still there, the selection waiting round it. The target in the ring is the system's DEFAULT AVATAR,
 *     default.png: a grey head and shoulders, nobody.
 *   · THE NOTES AT THE EDGE: what it sends as her, each under "Sent as Maya", and the booking card. No ✦ anywhere now.
 *   · BEAT 10 (⚑ S444, UiB job 42 Part D: THEIR SCREENS, HER BUTTONS): the session frozen and dimmed; over it, her friends'
 *     layer (`drawCall`). Junie's message through the mute, quoting the note it answers, then her line and HER LINK, the session's
 *     own link with her name in it as host (`a3-link`: Maya's press); the system's sheet in its gentle look (a new sign-in, its own
 *     default, "Couldn't verify this device."; "Securing your account…"; paused; signed out): nothing on it is hers to press; two
 *     tiles, people, not pop-ups (a head and shoulders in their own light, never a face), each then showing HER OWN SCREEN (Junie's
 *     terminal, Rae's phone) with her camera small in its corner, one caption at a time under them; and the one control that changes
 *     anything, the request that reaches her glass from a friend's screen: Remove Second Thoughts? · requested from Junie's laptop ·
 *     Yes (`a3-yes`). On her glass the only foreign hand is the system's soft cursor: it drags the request away once, then is held
 *     still from Rae's phone. Her friends' named cursors (S414) are retired: they never touch her glass.
 *     ⚑ S447 (his answers of 30 Nov: "its 2 rounds? let is just be one?"; "they need to be seen in headset as well, because the
 *     coding image is so cool / shoudl be bigger") — ONE ROUND: the request reaches her glass once; the system's cursor only TRIES to
 *     drag it away, and once Rae holds it the request is back in its place (its sheet comes UNDER it now, so it never moves when the
 *     system speaks). IN A HEADSET (`big`: the glass, the large-text setting on, from Junie's message on) the friends' layer takes the
 *     whole glass (the column of what it sent as her goes, as the pictures went), their tiles stand at the left as large as the glass
 *     allows, and their own screens are painted at a size the headset can read (Junie's terminal and Rae's phone, `paintTerminal`,
 *     `paintPhone`), while the room lets the glass float larger (era3Devices `WORN_GROW`). On the computer and the phone, as built.
 *   · WHAT BREAKS: the picture stops where it is, tears in bands (stepped, never flashing; reduced motion gets a cut) and
 *     goes dark.
 *
 * ⚑ DIRTY ONLY (S406; 26-18's 13–16 fps was this moment): nothing here moves on a frame's clock. Cursors and the tear move
 * in `ANIM_HZ` steps; the photo changes in a handful of steps, each painted ONCE into its own small canvas and then only
 * copied; `version` bumps only when a step lands. The surface that shows it is re-uploaded on those bumps and never else.
 */
import { setFont, px } from '../theme/chrome';
import { fontFor, monoFor, sans26, sansFor, lineStep, largeText } from '../theme/fonts';
import { ERA4, PLACE, WEB, V3, CLIP, KETTLE, OS26, roundRect, roundEdge, pill, mayaPhoto, paintPortrait, portraitAt, paintDefaultAvatar, thumb, photograph } from '../theme/era4';
import { reducedMotion } from '../../state/motion';
import { wrapRich, drawLine, personBubble, ANIM_HZ, type Hit, type Rect } from './lScreen';
import { fillRR, edgeRR, rr, softShadow, heavyText, alpha } from './desk26';
import { BRAND, breathMark, softCursor } from './brands26';
import ACTS from '../../../data/dialog/s4_acts.json';

export type Door = 'vr' | 'here';
/**
 * ⚑ S443 (UiB job 42 Part C) — THE SESSION'S OWN CARDS, drawn on the stage's right (the host on its left): the question with her
 * answers ('ask', one question a card, an intake form inside the call); the agreement with its boxes already ticked ('agree');
 * the plan for Monday ('plan', ticked for her, beside the ring). Her answers are plain (the OS's own white and ink, never the
 * show's gold): they are hers. `primary` is the product's own button (Begin). ⚑ S444a — no readback card now (his 29 Nov: "we
 * dont need the Readback at all"): the Plan follows the photographs.
 */
export interface SessionChip { id: string; label: string; primary?: boolean }
export interface SessionCard {
  kind: 'ask' | 'agree' | 'plan';
  head?: string; count?: string; text?: string;
  title?: string; sub?: string; rows?: string[];
  chips?: SessionChip[];
}
/** ⚑ S444 (UiB job 42 Part D) — the cursors on this surface: Shepherd's (her photographs) and the system's. Her friends' named
 *  cursors (S414) are retired: they never touch her glass now — they work on their own screens, inside their tiles */
type CurId = 'shepherd' | 'system';
/** ⚑ S444 — a friend in the call */
export type Friend = 'junie' | 'rae';
/** ⚑ S444 (Part D item 2) — a friend's tile: lit (her head and shoulders in her own light), then HER OWN SCREEN shared in it (a
 *  picture of it, the size a shared screen is in a call: Junie's laptop, a terminal; Rae's phone), her camera small in its corner;
 *  `lines` is what her screen shows now (`mode` says which); `out`: she has signed out */
export interface FriendTile { on: boolean; sharing: boolean; mode: string; lines: string[]; out: boolean }
/** ⚑ S444 — the system's security sheet (its flat voice, its gentle look): a title, a line under it, its state */
export interface CallSheet { title: string; sub?: string; status?: string; state: 'busy' | 'fail' | 'done' }
/** ⚑ S444 (Part D item 1) — Junie's message through the mute: her tell (replying to the lot's note), then her line and her link
 *  (the session's own link with her name in it as host), and, if Maya waits, why they wait */
export interface CallMessage { tell: string; quote: string; line: string; link: boolean; opened: boolean; wait: string }
interface Cur { on: boolean; x: number; y: number; fx: number; fy: number; tx: number; ty: number; t: number; dur: number; flash: number }
interface Note { to: string; text: string }

const A3 = (ACTS as unknown as { act3: {
  b9: { studio: { live: string; name: string; sub: string; host: string; inHeadset: string; cursor: string };
    photos: { app: string; file: string }; photo: { made: string; becoming: string; stopAt: number; amount: number; target: string };
    sentAs: string; booked: string };
  b10: { junie: { who: string; muted: string }; names: { junie: string; rae: string }; ask: string; yes: string;
    link: { title: string; url: string; glyph: string };
    screens: { junie: { title: string }; rae: { title: string; signedIn: string; row: string; sub: string; pause: string; paused: string } } };
} }).act3;
const ST = A3.b9.studio, PH = A3.b9.photo, B10 = A3.b10;
const B10_SCREENS = B10.screens;
/** ⚑ S443 — the session's own words (s4_acts.json act3.b9.session): here only what the surface draws by itself */
const SS = (ACTS as unknown as { act3: { b9: { session: { beats: { '9l': { photos: { file: string }[] } }; her: string; camOff: string } } } }).act3.b9.session;
/** ⚑ S418 — the show's own words: its episode, its sponsors, its ticker, the ring's word, the applause sign */
const SH = BRAND.shepherd;

/** the studio's pale light: the same cold pale the room recedes into (app.ts `STUDIO_FOG`) */
export const STUDIO = { sky: PLACE.sky, skyHi: ERA4.photoSkyHi, haze: WEB.bg, floor: WEB.card, edge: ERA4.glow, halo: ERA4.l, robe: WEB.card,
  robeLo: ERA4.glow, head: WEB.shimmer, bar: ERA4.field, barInk: ERA4.textHi } as const;
const INK = { junie: PLACE.sunHi, rae: PLACE.textileHi, system: ERA4.l, shepherd: ERA4.l } as const;
/** ⚑ S444 — the size each friend's own screen is painted at (then copied, scaled, into her tile: a call's shared screen) */
const SCREEN_W = 320, SCREEN_H = 180;
/** how many steps the filter takes to its stopping point (each one painted once) */
const PHOTO_STEPS = 14;
/** the size the portraits are painted at (cells of the 24 × 30 grid × 5), then copied */
const PW = 120, PH_ = 150;
const BAR = 26;
/** ⚑ S444 — the stage's row of bulbs ends this far below the stage's top (drawn at +5, 8 px): nothing framed sits on it */
const BULBS_END = 13;
/** ⚑ S443 — the caption band holds two lines (the session's sentences are longer than job 33's four lines; never cut with "…") */
const BAND = 44;
const BREAK_SECONDS = 0.9;
/** ⚑ S418 — the ticker along the foot (its height). ⚑ S418c — A FLIP TICKER, as TV news has it: one whole phrase at a time,
 *  held FLIP_SECONDS, a hard cut to the next (no scrolling, no fade); the applause marks round the ring change on the same
 *  cuts. Each change re-sends the whole monitor (2840 × 1536 in the headset, ≈ 17 MB) or the glass (2048 × 1536): a crawl
 *  at 4 steps a second measured 4.3–4.5 uploads a second and at 2 steps 2.2 (job 33: 0.17–0.33), where his headset run read
 *  13–16 fps; a cut every 3 s adds a third of one. Still under reduced motion (one phrase). */
const TICK = 18;
export const FLIP_SECONDS = 3;
/** the sponsor strip, under the bar, where the bar is too narrow to carry it (the headset's glass) */
const SPONSOR_H = 16;

export class ShepherdSession {
  version = 0;
  /** the session is up (drawn wherever its door is) */
  on = false;
  door: Door = 'here';
  /** seconds since it began (the title card's own clock, stepped) */
  private t = 0;
  private step = -1;
  /** the title card is still up (the jingle's first seconds, before the host) */
  intro = false;
  hostOn = false;
  /** the caption band: Shepherd's words now ('' while it is silent) */
  line = '';
  speaking = false;
  // ── the photo ──
  /** 0: no Photos; 1: Photos open (its cursor looking); 2: taken */
  photos: 0 | 1 | 2 = 0;
  /** the filter's step (0 … PHOTO_STEPS); its picture is painted once per step */
  private photoStep = 0;
  // ── the notes ──
  notes: Note[] = [];
  booked = false;
  // ── beat 10 (⚑ S444, UiB job 42 Part D: their screens, her buttons, one voice at a time) ──
  /** the session's picture is frozen and dimmed (its ring, its ticker and its applause stop): the friends' layer is over it */
  frozen = false;
  /** Junie's message through the mute (her tell; her line and her link; why they wait) */
  msg: CallMessage | null = null;
  /** the system's security sheet (a new sign-in and its failing; "Securing your account…"; paused; signed out) */
  sheet: CallSheet | null = null;
  /** her two friends' tiles (their own screens) */
  readonly tile: Record<Friend, FriendTile> = { junie: blankTile(), rae: blankTile() };
  /** the one caption the call shows (one voice at a time): who says it, and what */
  caption: { who: Friend; text: string } | null = null;
  /** the request that reaches her glass from a friend's screen: hers alone to answer (Yes). `drag` 0…1: the system's cursor is
   *  dragging it away */
  request: { from: string; drag: number } | null = null;
  /** her Yes, pressed (drawn filled for a breath) */
  yesPressed = false;
  /** her friends' lines beside the request (felt): "maya. press yes.", and why they wait */
  said: { who: Friend; text: string }[] = [];
  /** the system's cursor is held still (paused from Rae's phone): drawn greyed, where it stopped */
  held = false;
  /** each friend's own screen, painted once per change (then only copied) */
  private shots: Partial<Record<Friend, { key: string; c: HTMLCanvasElement }>> = {};
  /** seconds since it broke (−1: whole) */
  private breakT = -1;
  dark = false;
  // ── the cursors (in the surface's own 0…1 units) ──
  private readonly cur: Record<CurId, Cur> = { shepherd: blank(), system: blank() };
  /** where each part was drawn last (0…1 units): a cursor goes to an anchor by name */
  private anchors = new Map<string, Rect>();
  /** the controls the visitor may press, as last drawn (the surface's own coordinates): one — the Yes */
  hits: Hit[] = [];
  private clock = 0;
  /** ⚑ S418 — the ticker's phrase (and the applause marks' step): the next every FLIP_SECONDS while the session is whole */
  tick = 0;
  private tickT = 0;
  // ── the pictures, painted once ──
  private her: HTMLCanvasElement | null = null;
  private alt: HTMLCanvasElement | null = null;
  private altStep = -1;
  /** ⚑ S420 — default.png, the system's target, painted once (the ring holds it) */
  private target: HTMLCanvasElement | null = null;
  /** ⚑ S443 — where the ring's own room begins on the stage (the plan lies to its left) */
  private ringLeft = 0;
  /** ⚑ S444c — her friends' layer has come over the frozen session (Junie's message, the system's sheet, their tiles): from then
   *  on, for the rest of the act, the session's pictures are put away (as under the Plan) and only the ring stays */
  private layerSeen = false;
  /** ⚑ S444c — the stage as last laid out (the call's room is worked out from it) */
  private stageNow: Rect = { x: 0, y: 0, w: 0, h: 0 };
  /** ⚑ S444 — the middle of her picture in the viewer, as last drawn (its question card is centred on it) */
  private viewMid = 0;

  // ── ⚑ S443 (UiB job 42 Part C) — the session, slower and fuller ──
  /** the card of the moment (a question and her answers, the agreement, the plan), or none */
  card: SessionCard | null = null;
  /** her answer as she pressed it (its chip filled for a breath before the card goes) */
  pressed = -1;
  /** one of her own pictures, opened big beside its question (the photographs, before the edit) */
  view: { file: string; variant: number; last: boolean; next?: boolean } | null = null;
  /** THE RING ONLY FROM THE PHOTOGRAPHS (his "at the photo", "only later"): the show's own surface — the ticker, the ring, the
   *  applause — comes on with the edit of her photo; until then the session looks kind */
  show = false;
  /** the session has closed (Shepherd's goodbye): the end plate, until her friends break in */
  closed: { title: string; sub: string } | null = null;
  /** the next session, under the booking */
  nextSession = '';
  /** ⚑ S443 — the session's own notes of her answers, taken the moment she presses (whatever she pressed), handed to her file at
   *  the close (e4ActThree.ts `handOver`; ⚑ S444a). Memory only. */
  kept: { id: string; said: string; finding: string; refusal: boolean }[] = [];
  /** the beat now (probes): '9b' … '9p' */
  beatId = '';
  /** the ring was drawn in the last picture (probes: never before 9l) */
  ringDrawn = false;
  /** the control under the pointer (the monitor's hover), for her answers' hover */
  hover = '';
  /** her name and the camera's state, on her own tile (the piece never asks for a camera: hers is off) */
  herTile = { name: 'Maya', off: 'camera off' };
  /** where the session is drawn: the glass of the held headset (VR) */
  get onGlass(): boolean { return this.on && this.door === 'vr'; }
  /** ⚑ S447 — her friends' layer drawn for the headset: on the glass, with the headset's large text on, from Junie's message on (the
   *  layer has come; it stays for the rest of the act) */
  get big(): boolean { return this.onGlass && largeText() && this.layerSeen; }
  get broken(): boolean { return this.breakT >= 0; }
  /** the ring's number: 0 … 99, and never 100 */
  get becoming(): number { return Math.round((this.photoStep / PHOTO_STEPS) * PH.stopAt); }
  get photoDone(): boolean { return this.photoStep >= PHOTO_STEPS; }
  /** ⚑ S443 — the filter's step now (0 … PHOTO_STEPS) */
  get photoAt(): number { return this.photoStep; }

  begin(door: Door): void {
    this.on = true; this.door = door; this.t = 0; this.step = -1; this.intro = true; this.hostOn = false;
    this.line = ''; this.photos = 0; this.photoStep = 0; this.notes = []; this.booked = false;
    this.frozen = false; this.msg = null; this.sheet = null; this.tile.junie = blankTile(); this.tile.rae = blankTile(); this.caption = null;
    this.request = null; this.yesPressed = false; this.said = []; this.held = false;
    this.breakT = -1; this.dark = false; this.tick = 0; this.tickT = 0; this.layerSeen = false;
    this.card = null; this.pressed = -1; this.view = null; this.show = false; this.closed = null; this.nextSession = ''; this.beatId = ''; this.ringDrawn = false; this.kept = [];
    for (const k of Object.keys(this.cur) as CurId[]) this.cur[k] = blank();
    this.version++;
  }
  end(): void { if (this.on) { this.on = false; this.hits = []; this.version++; } }
  touch(): void { this.version++; }
  say(text: string, speaking = true): void { if (this.line !== text || this.speaking !== speaking) { this.line = text; this.speaking = speaking; this.version++; } }
  silent(): void { this.say('', false); }
  /** the filter takes one more step (0…PHOTO_STEPS): its picture is painted once, then only copied */
  photoTo(step: number): void {
    const s = Math.max(0, Math.min(PHOTO_STEPS, Math.round(step)));
    if (s !== this.photoStep) { this.photoStep = s; this.version++; }
  }
  static readonly PHOTO_STEPS = PHOTO_STEPS;
  /** it breaks: the picture stops where it is and tears, then goes dark */
  breakNow(): void { if (this.breakT < 0) { this.breakT = 0; this.request = null; this.said = []; this.version++; } }
  /** ⚑ S444 — step 1: the session freezes and dims (its ring, its ticker and its applause stop where they are) */
  freeze(): void { if (!this.frozen) { this.frozen = true; this.silent(); this.version++; } }
  /** ⚑ S444 — a friend's own screen shows `lines` now (her terminal, her phone) */
  share(who: Friend, mode: string, lines: string[] = []): void {
    const t = this.tile[who];
    t.on = true; t.sharing = true; t.mode = mode; t.lines = lines.slice(); this.version++;
  }
  /** ⚑ S444 — the anchor of a part as last drawn, in the surface's own 0…1 units (probes) */
  anchorOf(id: string): Rect | null { return this.anchors.get(id) ?? null; }
  /** ⚑ S444 — every line of words on the surface now and whose voice it is (probes: one voice at a time) */
  voices(): { who: string; text: string }[] {
    const v: { who: string; text: string }[] = [];
    if (this.line) v.push({ who: 'shepherd', text: this.line });
    if (this.msg) { v.push({ who: 'junie', text: this.msg.tell }); if (this.msg.line) v.push({ who: 'junie', text: this.msg.line }); if (this.msg.wait) v.push({ who: 'junie', text: this.msg.wait }); }
    if (this.sheet) { v.push({ who: 'system', text: this.sheet.title }); if (this.sheet.status) v.push({ who: 'system', text: this.sheet.status }); }
    if (this.caption) v.push({ who: this.caption.who, text: this.caption.text });
    if (this.request) v.push({ who: 'system', text: `${B10.ask} · ${this.request.from}` });
    for (const x of this.said) v.push({ who: x.who, text: x.text });
    return v;
  }

  // ── the cursors ──
  /** a cursor goes to the anchor `id` (as last drawn) over `seconds`; it appears where it was, or at `from` */
  cursorTo(who: CurId, id: string, seconds: number, from?: { x: number; y: number }): boolean {
    const a = this.anchors.get(id);
    if (!a) return false;
    const c = this.cur[who];
    if (!c.on) { const f = from ?? { x: 0.5, y: 0.9 }; c.x = f.x; c.y = f.y; c.on = true; }
    c.fx = c.x; c.fy = c.y; c.tx = a.x + Math.min(a.w * 0.5, 0.06); c.ty = a.y + a.h * 0.55; c.t = 0; c.dur = Math.max(0.05, seconds);
    this.version++;
    return true;
  }
  arrived(who: CurId): boolean { return this.cur[who].t >= 1; }
  /** ⚑ S444 — a cursor put down still at a point of an anchor (fx, fy: 0…1 across and down it), as last drawn */
  placeCursor(who: CurId, id: string, fx: number, fy: number): boolean {
    const a = this.anchors.get(id);
    if (!a) return false;
    const c = this.cur[who];
    c.on = true; c.x = c.fx = c.tx = a.x + a.w * fx; c.y = c.fy = c.ty = a.y + a.h * fy; c.t = 1; c.dur = 0;
    this.version++;
    return true;
  }
  hasAnchor(id: string): boolean { return this.anchors.has(id); }
  click(who: CurId): void { this.cur[who].flash = 0.3; this.version++; }
  hide(who: CurId): void { if (this.cur[who].on) { this.cur[who].on = false; this.version++; } }

  update(dt: number): void {
    if (!this.on) return;
    const before = this.clock;
    this.clock += dt;
    const tick = Math.floor(before * ANIM_HZ) !== Math.floor(this.clock * ANIM_HZ);
    this.t += dt;
    // ⚑ S418c — the ticker flips to its next phrase every FLIP_SECONDS (and the applause marks change with it); one phrase
    //   under reduced motion, and still once the picture breaks (the show stops where it is). ⚑ S418b — HELD while the filter
    //   is altering her photo (26-18, the moment his headset run measured at 13–16 fps): it waits for the ring to stop at 99
    const altering = this.photos === 2 && this.photoStep < PHOTO_STEPS;
    // ⚑ S443 — and only once the show is on (the ring, from the photographs), and held while a question waits for her (nothing on
    //   the glass moves until she answers)
    const waiting = !!this.card?.chips?.length;
    // ⚑ S444 — and never once beat 10 has frozen it (the overlap ends there)
    if (!reducedMotion() && this.breakT < 0 && !altering && this.show && !waiting && !this.frozen) {
      this.tickT += dt;
      const k = Math.floor(this.tickT / FLIP_SECONDS); if (k !== this.tick) { this.tick = k; this.version++; }
    }
    // the title card: four steps in, then held (the jingle has the floor)
    if (this.intro) { const s = Math.min(4, Math.floor(this.t * 3)); if (s !== this.step) { this.step = s; this.version++; } }
    for (const k of Object.keys(this.cur) as CurId[]) {
      const c = this.cur[k];
      if (c.on && c.t < 1) {
        c.t = Math.min(1, c.t + dt / c.dur);
        if (tick || c.t >= 1) { const e = c.t * c.t * (3 - 2 * c.t); c.x = c.fx + (c.tx - c.fx) * e; c.y = c.fy + (c.ty - c.fy) * e; this.version++; }
      }
      if (c.flash > 0) { c.flash = Math.max(0, c.flash - dt); if (c.flash === 0) this.version++; }
    }
    if (this.breakT >= 0 && !this.dark) {
      const b4 = this.breakT;
      this.breakT += dt;
      if (Math.floor(b4 * ANIM_HZ) !== Math.floor(this.breakT * ANIM_HZ)) this.version++;
      if (this.breakT >= BREAK_SECONDS || reducedMotion()) { this.dark = true; this.version++; }
    }
  }

  /** a press on the surface (its own coordinates): the Yes, or nothing. Returns the id pressed. */
  pressAt(x: number, y: number): string | null {
    const h = this.hits.find((r) => x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 4 && y <= r.y + r.h + 4);
    return h ? h.id : null;
  }

  // ── the picture ────────────────────────────────────────────────────────────
  /**
   * the whole session in `r`; `publish` takes the controls the visitor may press (the Yes).
   * ⚑ S418 (UiB job 34 Part B; T101) — DRESSED AS LIVE TELEVISION ABOUT HER: a black bar with the red LIVE bug, the gold
   * title SHEPHERD LIVE™ and "exploratory session · episode 1" (the product's own words: never therapy, a clinic or a
   * diagnosis), its sponsors on the bar ("sponsored by HEDGE™ · Second Thoughts™"); a navy studio with a row of stage lights
   * and the host in its pale key light; her photo turned into the show's graphic — "BECOMING", a big gold ring stuck at 99%,
   * the studio's APPLAUSE sign lit, marks of applause round it; what it sent as her shown as the show's captions; and a gold
   * ticker crawling along the foot ("TONIGHT ON SHEPHERD LIVE · A NEW YOU · STAY WITH ME, MAYA"). Her friends' tiles, the
   * sign-ins, Settings and the one dialog are not the show's: they keep the OS's plain look, and Junie's words their own card.
   * Job 33's studio (pale bands, the small ring under the pictures) is in git at 7763b962.
   */
  draw(ctx: CanvasRenderingContext2D, r: Rect, publish: ((h: Hit) => void) | null = null): void {
    const hits: Hit[] = [];
    const push = (h: Hit): void => { hits.push(h); publish?.(h); };
    this.anchors.clear();
    const anchor = (id: string, a: Rect): void => { this.anchors.set(id, { x: (a.x - r.x) / r.w, y: (a.y - r.y) / r.h, w: a.w / r.w, h: a.h / r.h }); };
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    ctx.textBaseline = 'top';
    // ⚑ S444c — once her friends' layer has come over the frozen session, it stays come (the pictures never come back mid-act)
    //   (⚑ S447: read before the layout, which it now changes in a headset)
    if (this.frozen && (this.callCards() || this.callLaid())) this.layerSeen = true;
    // ⚑ S447 — in a headset her friends' layer takes the whole glass: the column of what it sent as her goes with the pictures
    const colW = this.big ? 0 : this.notes.length || this.booked || this.frozen ? Math.max(150, Math.min(250, Math.round(r.w * (r.w < 600 ? 0.42 : 0.35)))) : 0;
    // the sponsors ride on the bar where it is wide enough (the monitor), on a strip of their own under it where it is not
    setFont(ctx, 11);
    const sponsorW = Math.ceil(ctx.measureText(SH.sponsor).width) + 16;
    setFont(ctx, 14);
    const titleW = Math.ceil(ctx.measureText(ST.name.toUpperCase()).width);
    setFont(ctx, 11);
    const subText = `${ST.sub} · ${SH.episode}`, subW = Math.ceil(ctx.measureText(subText).width);
    const sponsorOnBar = 62 + titleW + 10 + subW + 16 + sponsorW + 28 <= r.w;
    // ⚑ S443 — the ticker is the show's: it is there only once the show is on (the photographs' edit), and the stage has its room until then
    // ⚑ S444 — once beat 10 has frozen the session the show's ticker stops and goes, and the band drops to the foot: the stage (the
    //   friends' layer) gains its strip, while the frozen picture keeps the room it had (`pic`: a frozen picture never moves)
    const top = r.y + BAR + (sponsorOnBar ? 0 : SPONSOR_H), showTick = this.show && !this.frozen;
    const tickY = r.y + r.h - (showTick ? TICK : 0), bandY = tickY - BAND;
    const picBandY = r.y + r.h - (this.show ? TICK : 0) - BAND;
    const stage: Rect = { x: r.x, y: top, w: r.w - colW, h: bandY - top };
    const pic: Rect = { x: r.x, y: top, w: r.w - colW, h: picBandY - top };
    this.stageNow = stage;
    if (this.dark) {
      // dark: the session is gone; her friends (people, not the show) are still there until they sign out
      px(ctx, r.x, r.y, r.w, r.h, ERA4.field);
      this.drawCall(ctx, stage, push, anchor);
      ctx.restore(); this.hits = hits; return;
    }
    // ── the studio: a navy set, a row of stage lights along its top, a floor with a gold rim ──
    const floorY = pic.y + Math.round(pic.h * 0.78);
    const g = ctx.createLinearGradient(0, pic.y, 0, floorY);
    g.addColorStop(0, OS26.shNavy); g.addColorStop(1, OS26.shStage);
    ctx.fillStyle = g; ctx.fillRect(r.x, pic.y, r.w, floorY - pic.y);
    px(ctx, r.x, floorY, r.w, bandY - floorY, OS26.shNavy2);
    px(ctx, r.x, floorY, r.w, 2, OS26.shGoldLo);
    for (let lx = r.x + 14; lx < r.x + pic.w - 6; lx += 30) {
      fillRR(ctx, lx, pic.y + 5, 8, 8, 4, OS26.shGoldLo);
      fillRR(ctx, lx + 2, pic.y + 7, 4, 4, 2, OS26.shGoldHi);
    }
    this.ringDrawn = false;
    if (this.intro) this.drawTitle(ctx, pic);
    else {
      const photoUp = this.photos === 2;
      // ⚑ S443 — the session's stage: the host on the left third in its key light, and on the right her own tile (camera off) or
      //   the card of the moment (a question and her answers, the agreement, the plan); her Photos and one picture at a time beside
      //   its question; then her photo as the show's graphic, with the ring (from the edit on), the plan beside the ring
      if (photoUp) this.drawPhoto(ctx, pic, floorY);
      else if (this.view) this.drawViewer(ctx, pic, anchor);
      else if (this.photos === 1) this.drawPhotos(ctx, pic, anchor);
      else if (this.hostOn) {
        const hs = Math.max(0.6, Math.min(1.25, pic.h / 260));
        this.drawHost(ctx, pic.x + Math.round(pic.w * 0.27), floorY, hs);
        if (!this.card && !this.frozen) this.drawHerTile(ctx, pic);
      }
      if (this.card) this.drawCard(ctx, pic, push, anchor);
    }
    // ── the edge: what it sent as her, as the show's captions (⚑ S444: her friends' words are theirs now, in the call) ──
    if (colW) this.drawColumn(ctx, { x: r.x + r.w - colW, y: top, w: colW, h: bandY - top }, anchor);
    // ⚑ S444 — step 1: the session frozen and dimmed (the overlap ends here); the band stays clear for what the system says
    if (this.frozen) { const was = ctx.globalAlpha; ctx.globalAlpha = 0.55; px(ctx, r.x, top, r.w, bandY - top, ERA4.field); ctx.globalAlpha = was; }
    // ── the bar: the LIVE bug, SHEPHERD LIVE™, "exploratory session · episode 1", its sponsors; the gear at its right ──
    // (⚑ S444: S414's yellow "Securing your account…" over the bar is retired: the system says it in its own gentle sheet)
    px(ctx, r.x, r.y, r.w, BAR, OS26.shPlate);
    px(ctx, r.x, r.y + BAR - 2, r.w, 2, OS26.shGold);
    fillRR(ctx, r.x + 8, r.y + 5, 46, 16, 4, this.frozen ? OS26.shGoldLo : OS26.shLive);
    fillRR(ctx, r.x + 13, r.y + 10, 6, 6, 3, OS26.shText);
    setFont(ctx, 11); heavyText(ctx, ST.live, r.x + 22, r.y + 6, OS26.shText, 0.4);
    setFont(ctx, 14); heavyText(ctx, ST.name.toUpperCase(), r.x + 62, r.y + 5, OS26.shGold, 0.6);
    setFont(ctx, 11); ctx.fillStyle = OS26.shText;
    const sx = r.x + 62 + titleW + 10;
    ctx.fillText(fitIn(ctx, subText, Math.max(40, r.w - (sx - r.x) - 34 - (sponsorOnBar ? sponsorW + 16 : 0))), sx, r.y + 7);
    if (sponsorOnBar) { setFont(ctx, 11); ctx.fillStyle = OS26.shGold; ctx.fillText(SH.sponsor, r.x + r.w - 30 - sponsorW + 8, r.y + 7); }
    else {
      px(ctx, r.x, r.y + BAR, r.w, SPONSOR_H, OS26.shNavy2);
      setFont(ctx, 11); ctx.fillStyle = OS26.shGold;
      ctx.fillText(fitIn(ctx, SH.sponsor, r.w - 16), r.x + r.w - 8 - Math.min(r.w - 16, sponsorW - 16), r.y + BAR + 1);
    }
    gearIcon(ctx, r.x + r.w - 22, r.y + 7, OS26.shGold, OS26.shPlate);
    // ── the caption band: Shepherd's words, as the show's closed captions ──
    px(ctx, r.x, bandY, r.w, BAND, OS26.shPlate);
    if (this.line && this.frozen) {
      // ⚑ S444 — once frozen (her friends' tiles stand where its tab was) Shepherd's name goes inside the band, as theirs does
      setFont(ctx, 12);
      const tw = Math.ceil(ctx.measureText(ST.host).width) + 16, ty = bandY + Math.round((BAND - 20) / 2);
      fillRR(ctx, r.x + 10, ty, tw, 20, 10, this.speaking ? OS26.shGold : OS26.shGoldLo);
      ctx.fillStyle = OS26.shNavy; ctx.fillText(ST.host, r.x + 18, ty + 3);
      const size = r.w < 560 ? 14 : 16, left = r.x + 10 + tw + 10, room = r.x + r.w - left - 10;
      ctx.font = fontFor(size, 'e4'); ctx.fillStyle = OS26.shText;
      const lines = breakLines(ctx, this.line, room, 2), step = Math.round(lineStep(size, 1.3));
      const y0 = bandY + Math.round((BAND - lines.length * step) / 2) + 1;
      lines.forEach((t, i) => { const lw = Math.ceil(ctx.measureText(t).width); ctx.fillText(t, left + Math.max(0, Math.round((room - lw) / 2)), y0 + i * step); });
    } else if (this.line) {
      setFont(ctx, 11);
      const tw = Math.ceil(ctx.measureText(ST.host).width) + 14;
      fillRR(ctx, r.x + 8, bandY - 16, tw, 16, 3, this.speaking ? OS26.shGold : OS26.shGoldLo);
      ctx.fillStyle = OS26.shNavy; ctx.fillText(ST.host, r.x + 15, bandY - 14);
      // ⚑ S443 — up to two lines, each centred (a sentence is never cut short)
      const size = r.w < 560 ? 14 : 16;
      ctx.font = fontFor(size, 'e4'); ctx.fillStyle = OS26.shText;
      const lines = breakLines(ctx, this.line, r.w - 24, 2), step = Math.round(lineStep(size, 1.3));
      const y0 = bandY + Math.round((BAND - lines.length * step) / 2) + 1;
      lines.forEach((t, i) => { const lw = Math.ceil(ctx.measureText(t).width); ctx.fillText(t, r.x + Math.max(10, Math.round((r.w - lw) / 2)), y0 + i * step); });
    } else if (this.caption) {
      // ⚑ S444 — her friends' words, in the session's own caption band: their connection has taken the session over, and they
      //   speak where Shepherd spoke (one voice at a time: the band holds one line). Their name on its tab, in their colour
      //   (the tab inside the band, at its left: above it, it would lie under Rae's tile)
      const who = this.caption.who, name = (who === 'junie' ? B10.names.junie : B10.names.rae).toLowerCase();
      setFont(ctx, 12);
      const tw = Math.ceil(ctx.measureText(name).width) + 16;
      fillRR(ctx, r.x + 10, bandY + Math.round((BAND - 20) / 2), tw, 20, 10, INK[who]);
      ctx.fillStyle = OS26.shNavy; ctx.fillText(name, r.x + 18, bandY + Math.round((BAND - 20) / 2) + 3);
      const size = r.w < 560 ? 14 : 16, left = r.x + 10 + tw + 10, room = r.x + r.w - left - 10;
      ctx.font = fontFor(size, 'e4'); ctx.fillStyle = OS26.shText;
      const lines = breakLines(ctx, this.caption.text, room, 2), step = Math.round(lineStep(size, 1.3));
      const y0 = bandY + Math.round((BAND - lines.length * step) / 2) + 1;
      lines.forEach((t, i) => { const lw = Math.ceil(ctx.measureText(t).width); ctx.fillText(t, left + Math.max(0, Math.round((room - lw) / 2)), y0 + i * step); });
    } else if (this.closed && !this.frozen) this.drawClosed(ctx, { x: r.x, y: bandY, w: r.w, h: BAND });
    // ── the ticker along the foot, flipping in steps (⚑ S443: the show's, from the photographs' edit on; ⚑ S444: gone once frozen) ──
    if (showTick) this.drawTicker(ctx, { x: r.x, y: tickY, w: r.w, h: TICK });
    // ── what breaks: it stops where it is and tears, in bands (stepped), then dark (her friends' tiles do not tear: they are drawn
    //   after it) ──
    if (this.breakT >= 0) {
      const k = Math.min(1, Math.floor(this.breakT * ANIM_HZ) / Math.max(1, Math.floor(BREAK_SECONDS * ANIM_HZ)));
      const bands = 7, bh = Math.ceil(r.h / bands);
      for (let i = 0; i < bands; i++) {
        if (((i * 5) % 7) / 7 > k) continue;
        const y = r.y + i * bh, cut = Math.round(bh * (0.3 + 0.7 * k));
        px(ctx, r.x, y, r.w, cut, ERA4.field);
        px(ctx, r.x, y + cut, r.w, 1, ERA4.rule);
      }
    }
    // ── ⚑ S444 — beat 10: her friends' layer over the frozen session (their tiles and their own screens, Junie's message and her
    //   link, the system's sheet, the request that is hers alone to answer, and their words beside it) ──
    if (this.frozen) this.drawCall(ctx, stage, push, anchor);
    // ── the cursors: Shepherd's (taking her photo) and the system's (⚑ S444: Second Thoughts' own soft round cursor, no name, as
    //   Part B drew it; greyed and still once it is held from Rae's phone). Her friends' cursors are retired: never on her glass ──
    const sc = this.cur.shepherd;
    if (sc.on) drawCursor(ctx, Math.round(r.x + sc.x * r.w), Math.round(r.y + sc.y * r.h), INK.shepherd, sc.flash > 0, ST.cursor, r.x + r.w);
    const yc = this.cur.system;
    if (yc.on) {
      const at = this.dragAt ?? { x: Math.round(r.x + yc.x * r.w), y: Math.round(r.y + yc.y * r.h) };
      const was = ctx.globalAlpha; if (this.held) ctx.globalAlpha = 0.45;
      softCursor(ctx, at.x, at.y, yc.flash > 0 && !this.held, null, r.x + r.w);
      ctx.globalAlpha = was;
    }
    ctx.restore();
    this.hits = hits;
  }

  // ── ⚑ S444 (UiB job 42 Part D) — HER FRIENDS' LAYER ────────────────────────────────────────────────────────────────────────
  /** ⚑ S444c — a card of her friends' layer is up (Junie's message, the system's sheet, the request, their lines beside it) */
  private callCards(): boolean { return !!this.msg || !!this.sheet || !!this.request || this.said.length > 0; }
  /** ⚑ S444c — their tiles are in (the call's layout holds from Junie's tile to the end) */
  private callLaid(): boolean { const J = this.tile.junie, R = this.tile.rae; return J.on || J.out || R.on || R.out; }
  /** the call's layout on a stage (S444's, drawCall's own, taken out so the frozen picture can keep clear of it): on a wide stage
   *  (the monitor) the two tiles stacked at the left and the cards' room beside them; on a narrow one (the glass) the tiles side
   *  by side across the top and the cards' room under them; before the tiles, the cards have the whole stage */
  private callLayout(st: Rect): { laid: boolean; at: Record<Friend, Rect>; area: Rect } {
    const laid = this.callLaid(), NAME = 16, wide = st.w >= 400;
    // ⚑ S447 — in a headset the call stands under the stage's row of bulbs (as the photographs do, `BULBS_END`): its cards had their
    //   top edge on the bulbs (the coordinator's photo rule); elsewhere 6 px under the stage's top, as built
    const top = this.big ? BULBS_END + 3 : 6, y0 = st.y + top;
    let area: Rect = { x: st.x + 8, y: y0, w: st.w - 16, h: st.h - top - 6 };
    const at: Record<Friend, Rect> = { junie: { x: 0, y: 0, w: 0, h: 0 }, rae: { x: 0, y: 0, w: 0, h: 0 } };
    if (laid) {
      if (wide) {
        // (⚑ S447: in a headset the tiles are as large as the glass's height allows; on the monitor 184 at most, as built)
        const tw = Math.max(110, Math.min(this.big ? 400 : 184, Math.floor((((st.h - top - 14) / 2) - NAME) * 16 / 9))), th = NAME + Math.round(tw * 9 / 16);
        at.junie = { x: st.x + 8, y: y0, w: tw, h: th };
        at.rae = { x: st.x + 8, y: y0 + th + 8, w: tw, h: th };
        area = { x: st.x + tw + 22, y: y0, w: st.w - tw - 30, h: st.h - top - 6 };
      } else {
        const tw = Math.floor((st.w - 24) / 2), th = NAME + Math.round(tw * 9 / 16);
        at.junie = { x: st.x + 8, y: st.y + 6, w: tw, h: th };
        at.rae = { x: st.x + 16 + tw, y: st.y + 6, w: tw, h: th };
        area = { x: st.x + 8, y: st.y + 6 + th + 10, w: st.w - 16, h: st.h - 22 - th };
      }
    }
    return { laid, at, area };
  }
  /** where the system's cursor is while it drags the request (it holds the card it drags), as last drawn; null otherwise */
  private dragAt: { x: number; y: number } | null = null;
  /**
   * The call over the frozen session. Before any friend is in, Junie's message has the whole stage. Once Junie's tile has lit, the
   * call's layout holds to the end: on a wide stage (the monitor) the two tiles stacked at the left and the cards beside them; on a
   * narrow one (the headset's glass) the two tiles side by side across the top and the cards under them. Each tile has its name
   * strip on top and her picture under it; what she says is in the session's caption band (one voice at a time). The cards, top
   * down: the system's sheet, the request (hers: Yes), her friends' lines.
   */
  private drawCall(ctx: CanvasRenderingContext2D, st: Rect, push: (h: Hit) => void, anchor: (id: string, a: Rect) => void): void {
    this.dragAt = null;
    const NAME = 16;
    const { laid: laidOut, at, area } = this.callLayout(st);
    if (laidOut) {
      for (const who of ['junie', 'rae'] as Friend[]) {
        const t = this.tile[who];
        if (!t.on || t.out) continue;
        this.drawTile(ctx, who, at[who], NAME);
        anchor(`tile-${who}`, at[who]);
      }
    }
    anchor('cards', area);
    if (this.msg) { this.drawMessage(ctx, area, push, anchor); return; }
    let y = area.y;
    // ⚑ S447 — with the request up, the system's sheet comes UNDER it: the request never moves when the system speaks
    if (this.request) { y = this.drawRequest(ctx, area, y, st, push, anchor) + 8; if (this.sheet) y = this.drawSheet(ctx, area, y) + 8; }
    else if (this.sheet) y = this.drawSheet(ctx, area, y) + 8;
    for (const x of this.said) {
      if (y > area.y + area.h - 24) break;
      y = this.drawSaid(ctx, area, y, x.who, x.text) + 6;
    }
  }

  /** a friend's tile: her name strip on top; under it her own screen shared (her camera small in its corner), or, before she
   *  shares, her camera */
  private drawTile(ctx: CanvasRenderingContext2D, who: Friend, t: Rect, nameH: number): void {
    fillRR(ctx, t.x - 2, t.y - 2, t.w + 4, t.h + 4, 7, WEB.card);
    fillRR(ctx, t.x, t.y, t.w, nameH + 4, 5, ERA4.field);
    const T = this.tile[who], name = (who === 'junie' ? B10.names.junie : B10.names.rae).toLowerCase();
    ctx.font = monoFor(11); ctx.fillStyle = INK[who]; ctx.fillText(name, t.x + 6, t.y + 2);
    const p: Rect = { x: t.x, y: t.y + nameH, w: t.w, h: t.h - nameH };
    ctx.save(); ctx.beginPath(); ctx.rect(p.x, p.y, p.w, p.h); ctx.clip();
    if (T.sharing) {
      const c = this.paintScreen(who);
      if (c) { const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, p.x, p.y, p.w, p.h); ctx.imageSmoothingEnabled = was; }
      // her camera, small, in the corner (as a call shows the one who shares)
      const cw = Math.max(30, Math.round(p.w * 0.26)), ch = Math.round(cw * 0.75);
      const cx = p.x + p.w - cw - 4, cy = p.y + p.h - ch - 4;
      px(ctx, cx - 1, cy - 1, cw + 2, ch + 2, WEB.card);
      drawFigure(ctx, who, { x: cx, y: cy, w: cw, h: ch });
    } else drawFigure(ctx, who, p);
    ctx.restore();
  }

  /** a friend's own screen, painted once per change at its own size, then only copied (a call's shared screen is a picture) */
  private paintScreen(who: Friend): HTMLCanvasElement | null {
    if (typeof document === 'undefined') return null;
    const T = this.tile[who], big = this.big, key = `${T.mode}|${T.lines.join('\n')}|${big}`;
    const had = this.shots[who];
    if (had && had.key === key) return had.c;
    const c = had?.c ?? document.createElement('canvas');
    c.width = SCREEN_W; c.height = SCREEN_H;
    const g = c.getContext('2d'); if (!g) return null;
    g.textBaseline = 'top';
    if (who === 'junie') paintTerminal(g, T.lines, big); else paintPhone(g, T.mode, big);
    this.shots[who] = { key, c };
    return c;
  }

  /** Junie's message, through the mute: her name, the note she answers, her words; then her line and her link (hers to open) */
  private drawMessage(ctx: CanvasRenderingContext2D, area: Rect, push: (h: Hit) => void, anchor: (id: string, a: Rect) => void): void {
    const m = this.msg!;
    // as wide as the stage allows (on the monitor each of her lines is one line), and its words a size smaller if it would still
    //   not fit the stage whole (it never runs into the caption band)
    const w = Math.min(400, area.w - 8), x = area.x + Math.round((area.w - w) / 2), pad = 12, iw = w - 2 * pad;
    // the link's address whole: where it does not fit on one line it breaks before its `?` (never cut short: `host=junie` is the
    //   trick the card carries)
    ctx.font = monoFor(11);
    const url = B10.link.url, q = url.indexOf('?');
    const urlLines = ctx.measureText(url).width <= iw - 64 || q <= 0 ? [url] : [url.slice(0, q), url.slice(q)];
    const LINK_H = 54 + (urlLines.length - 1) * 15;
    const heightAt = (sz: number): number => {
      const bh = (t: string): number => wrapRich(ctx, t, iw - 20, sz).length * Math.round(sz * 1.3) + 12;
      let hh = pad + 22 + 20 + bh(m.tell);
      if (m.line) hh += 6 + bh(m.line) + 6 + LINK_H;
      if (m.wait) hh += 6 + bh(m.wait);
      return hh + pad;
    };
    const size = heightAt(13) <= area.h ? 13 : 12, h = heightAt(size);
    const y = area.y + Math.max(0, Math.round((area.h - h) / 2));
    softShadow(ctx, { x, y, w, h }, 12, 1.2);
    edgeRR(ctx, x, y, w, h, 12, KETTLE.rowEdge, KETTLE.ground);
    let yy = y + pad;
    roundRect(ctx, x + pad, yy, 18, 18, 9, KETTLE.avatarJunie);
    setFont(ctx, 11); ctx.fillStyle = WEB.ink; ctx.fillText('J', x + pad + 6, yy + 3);
    setFont(ctx, 12); ctx.fillStyle = KETTLE.ink; ctx.fillText(B10.junie.who, x + pad + 26, yy + 2);
    const nw = Math.ceil(ctx.measureText(B10.junie.who).width);
    ctx.fillStyle = KETTLE.sub; ctx.fillText(` · ${B10.junie.muted}`, x + pad + 26 + nw, yy + 2);
    yy += 22;
    // the note she answers (what was sent as Maya to the lot), quoted as a reply quotes
    px(ctx, x + pad, yy + 1, 2, 14, PLACE.sunHi);
    setFont(ctx, 11); ctx.fillStyle = KETTLE.sub; ctx.fillText(fitIn(ctx, m.quote, iw - 10), x + pad + 8, yy + 2);
    yy += 20;
    yy += personBubble(ctx, x + pad, yy, iw, m.tell, size).h;
    if (m.line) {
      yy += 6;
      yy += personBubble(ctx, x + pad, yy, iw, m.line, size).h + 6;
      // the link: the session's own link card, her name in its address as host (the hacker's trick: the address edited by hand)
      const lw = iw, on = m.opened, hov = this.hover === 'a3-link' && !on;
      roundEdge(ctx, x + pad, yy, lw, LINK_H, 10, hov || on ? KETTLE.ink : KETTLE.rowEdge, on ? KETTLE.mine : KETTLE.theirs);
      const ty = yy + Math.round((LINK_H - 40) / 2);
      roundRect(ctx, x + pad + 7, ty, 40, 40, 6, ERA4.field);
      ctx.font = monoFor(14); ctx.fillStyle = PLACE.sunHi;
      const gw = Math.ceil(ctx.measureText(B10.link.glyph).width); ctx.fillText(B10.link.glyph, x + pad + 27 - Math.round(gw / 2), ty + 12);
      setFont(ctx, 12); ctx.fillStyle = KETTLE.ink; ctx.fillText(fitIn(ctx, B10.link.title, lw - 64), x + pad + 56, yy + 10);
      ctx.font = monoFor(11); ctx.fillStyle = KETTLE.sub;
      urlLines.forEach((u, i) => ctx.fillText(u, x + pad + 56, yy + 30 + i * 15));
      const lr = { x: x + pad, y: yy, w: lw, h: LINK_H };
      anchor('link', lr);
      if (!on) push({ ...lr, id: 'a3-link' });
      yy += LINK_H;
    }
    if (m.wait) { yy += 6; yy += personBubble(ctx, x + pad, yy, iw, m.wait, size).h; }
  }

  /** the system's sheet, in its gentle look (Second Thoughts' own: the OS's white, its breath mark): a title, a line, its state.
   *  Nothing on it is hers to press (it answers itself). Returns where it ends. */
  private drawSheet(ctx: CanvasRenderingContext2D, area: Rect, y: number): number {
    const S = this.sheet!, w = Math.min(300, area.w), x = area.x + Math.round((area.w - w) / 2);
    const rows = [S.sub, S.status].filter(Boolean) as string[];
    // its title whole (two lines at most: never cut short)
    ctx.font = sans26(13, 600);
    const title = breakLines(ctx, S.title, w - 50, 2);
    const h = 14 + title.length * 17 + rows.length * 17 + 10;
    softShadow(ctx, { x, y, w, h }, 10, 1.2);
    edgeRR(ctx, x, y, w, h, 10, OS26.winEdge, OS26.win);
    breathMark(ctx, x + 19, y + 21, 18);
    ctx.fillStyle = OS26.winInk;
    title.forEach((t, i) => ctx.fillText(t, x + 36, y + 13 + i * 17));
    let yy = y + 14 + title.length * 17;
    rows.forEach((t, i) => {
      const last = i === rows.length - 1 && !!S.status;
      let tx = x + 36;
      if (last) { statusGlyph(ctx, tx + 5, yy + 8, S.state); tx += 16; }
      ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(fitIn(ctx, t, w - (tx - x) - 10), tx, yy + 1);
      yy += 17;
    });
    return y + h;
  }

  /** the request that reaches her glass from a friend's screen: hers alone to answer. Its Yes acts wherever it is drawn (also
   *  while the system's cursor drags it away). Returns where it ends. */
  private drawRequest(ctx: CanvasRenderingContext2D, area: Rect, y: number, st: Rect, push: (h: Hit) => void, anchor: (id: string, a: Rect) => void): number {
    const q = this.request!, w = Math.min(300, area.w), h = 88;
    const x = area.x + Math.round((area.w - w) / 2) + Math.round(q.drag * (st.x + st.w - area.x + 40));
    // dragged, it slides out under the column's edge (never over what was sent as her)
    ctx.save(); ctx.beginPath(); ctx.rect(st.x, st.y, st.w, st.h); ctx.clip();
    softShadow(ctx, { x, y, w, h }, 12, 1.6);
    edgeRR(ctx, x, y, w, h, 12, OS26.winEdge, OS26.win);
    breathMark(ctx, x + 21, y + 22, 20);
    ctx.font = sans26(w < 260 ? 13 : 14, 600); ctx.fillStyle = OS26.winInk; ctx.fillText(fitIn(ctx, B10.ask, w - 52), x + 40, y + 13);
    ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(fitIn(ctx, q.from, w - 52), x + 40, y + 32);
    anchor('request', { x: x + 34, y: y + 10, w: Math.min(150, w - 60), h: 20 });
    ctx.font = sans26(13, 600);
    const bw = Math.max(84, Math.ceil(ctx.measureText(B10.yes).width) + 40), bx = x + w - bw - 14, by = y + h - 36;
    const hov = this.hover === 'a3-yes' && !this.yesPressed;
    if (hov) { ctx.strokeStyle = OS26.winInk2; ctx.lineWidth = 2; rr(ctx, bx - 3, by - 3, bw + 6, 32, 16); ctx.stroke(); }
    fillRR(ctx, bx, by, bw, 26, 13, this.yesPressed ? OS26.winInk2 : OS26.menuButton);
    ctx.fillStyle = OS26.menuButtonInk; ctx.fillText(B10.yes, bx + Math.round((bw - ctx.measureText(B10.yes).width) / 2), by + 5);
    anchor('yes', { x: bx, y: by, w: bw, h: 26 });
    ctx.restore();
    // its Yes acts wherever any of it shows (a drawn button always acts; the part slid under the column's edge is not drawn)
    const vis = Math.min(bw + 12, st.x + st.w - (bx - 6));
    if (!this.yesPressed && vis > 6) push({ x: bx - 6, y: by - 6, w: vis, h: 38, id: 'a3-yes' });
    if (q.drag > 0 && !this.held) this.dragAt = { x: Math.min(x + 52, st.x + st.w - 12), y: y + 22 };   // (⚑ S447: held, it has let go)
    return y + h;
  }

  /** a friend's line beside the request (felt: her avatar, her words in her bubble). Returns where it ends. */
  private drawSaid(ctx: CanvasRenderingContext2D, area: Rect, y: number, who: Friend, text: string): number {
    const w = Math.min(300, area.w), x = area.x + Math.round((area.w - w) / 2);
    roundRect(ctx, x, y + 4, 18, 18, 9, who === 'junie' ? KETTLE.avatarJunie : PLACE.textileHi);
    setFont(ctx, 11); ctx.fillStyle = WEB.ink; ctx.fillText(who === 'junie' ? 'J' : 'R', x + 6, y + 7);
    const b = personBubble(ctx, x + 24, y, w - 24, text, 13);
    return y + b.h;
  }

  /** ⚑ S418c — the flip ticker: the show's own line, one phrase at a time (a gold strip, a navy tab, navy capitals); the
   *  phrase changes with a hard cut at each tick, never scrolls */
  private drawTicker(ctx: CanvasRenderingContext2D, t: Rect): void {
    px(ctx, t.x, t.y, t.w, t.h, OS26.shGold);
    px(ctx, t.x, t.y, t.w, 1, OS26.shGoldHi);
    const phrases = SH.ticker.split(' · ');
    const phrase = phrases[((this.tick % phrases.length) + phrases.length) % phrases.length] ?? SH.ticker;
    fillRR(ctx, t.x + 8, t.y + 4, 10, t.h - 8, 2, OS26.shNavy);
    setFont(ctx, 11);
    ctx.save(); ctx.beginPath(); ctx.rect(t.x, t.y, t.w, t.h); ctx.clip();
    heavyText(ctx, fitIn(ctx, phrase, t.w - 40), t.x + 26, t.y + 3, OS26.shNavy, 0.35);
    ctx.restore();
  }

  /** the monitor while the session is on the headset's glass: one still card, drawn on change only (⚑ S418: the show's own
   *  card — its bar's LIVE bug, its gold title, its words) */
  drawAway(ctx: CanvasRenderingContext2D, r: Rect): void {
    // (the anchors are the glass's: this card touches none of them)
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, OS26.shNavy); g.addColorStop(1, OS26.shStage);
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
    for (let lx = r.x + 14; lx < r.x + r.w - 6; lx += 30) { fillRR(ctx, lx, r.y + 8, 8, 8, 4, OS26.shGoldLo); fillRR(ctx, lx + 2, r.y + 10, 4, 4, 2, OS26.shGoldHi); }
    const cx = r.x + Math.round(r.w / 2), cy = r.y + Math.round(r.h * 0.32);
    haloRing(ctx, cx, cy, 34, OS26.shGold, 4);
    fillRR(ctx, cx - 23, cy + 24, 46, 16, 4, OS26.shLive);
    fillRR(ctx, cx - 18, cy + 29, 6, 6, 3, OS26.shText);
    setFont(ctx, 11); heavyText(ctx, ST.live, cx - 9, cy + 25, OS26.shText, 0.4);
    setFont(ctx, 24);
    const name = ST.name.toUpperCase(), nw = Math.ceil(ctx.measureText(name).width);
    heavyText(ctx, name, cx - Math.round(nw / 2), cy + 50, OS26.shGold, 0.8);
    setFont(ctx, 12); ctx.fillStyle = OS26.shText;
    const sub = `${ST.sub} · ${SH.episode}`, sw = Math.ceil(ctx.measureText(sub).width); ctx.fillText(sub, cx - Math.round(sw / 2), cy + 84);
    setFont(ctx, 14); ctx.fillStyle = OS26.shText;
    const iw = Math.ceil(ctx.measureText(ST.inHeadset).width); ctx.fillText(ST.inHeadset, cx - Math.round(iw / 2), cy + 112);
    setFont(ctx, 11); ctx.fillStyle = OS26.shGold;
    const pw = Math.ceil(ctx.measureText(SH.sponsor).width); ctx.fillText(SH.sponsor, cx - Math.round(pw / 2), r.y + r.h - 24);
  }

  // ── its parts ──────────────────────────────────────────────────────────────
  /** the title card (the jingle's first seconds): the gold halo grows in steps, then SHEPHERD LIVE™, then its episode */
  private drawTitle(ctx: CanvasRenderingContext2D, s: Rect): void {
    const k = Math.max(0, this.step) / 4;
    const cx = s.x + Math.round(s.w / 2), cy = s.y + Math.round(s.h * 0.38);
    haloRing(ctx, cx, cy, Math.round(20 + 18 * k), OS26.shGold, 3 + Math.round(2 * k));
    if (k >= 0.5) {
      setFont(ctx, s.w < 400 ? 24 : 30);
      const name = ST.name.toUpperCase(), nw = Math.ceil(ctx.measureText(name).width);
      heavyText(ctx, name, cx - Math.round(nw / 2), cy + 40, OS26.shGold, 0.9);
    }
    if (k >= 0.75) {
      setFont(ctx, 13); ctx.fillStyle = OS26.shText;
      const sub = `${ST.sub} · ${SH.episode}`, sw = Math.ceil(ctx.measureText(sub).width); ctx.fillText(sub, cx - Math.round(sw / 2), cy + 80);
    }
  }

  /** the host: faceless, robed, pale, a halo ring behind its head (the company's mint, a lighting rig), standing in its key
   *  light with its arms a little open. It never moves toward her. Speaking, the ring is lit. */
  private drawHost(ctx: CanvasRenderingContext2D, cx: number, floorY: number, s: number): void {
    const u = (n: number): number => Math.round(n * s);
    const headY = floorY - u(158);
    // the studio's key light behind it, and its pool on the floor
    // ⚑ S418 — on the show's navy set, the key light is a spotlight: a soft pale cone falling from the rig, a pool on the floor
    ctx.save();
    const spot = ctx.createRadialGradient(cx, headY + u(40), u(10), cx, headY + u(60), u(110));
    spot.addColorStop(0, alpha(OS26.shText, 0.42)); spot.addColorStop(0.6, alpha(OS26.shText, 0.14)); spot.addColorStop(1, alpha(OS26.shText, 0));
    ctx.fillStyle = spot; ctx.beginPath(); ctx.ellipse(cx, headY + u(60), u(110), u(120), 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.5; ctx.fillStyle = STUDIO.edge;
    ctx.beginPath(); ctx.ellipse(cx, floorY, u(64), u(8), 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    haloRing(ctx, cx, headY + u(4), u(27), this.speaking ? STUDIO.halo : ERA4.glow, Math.max(2, u(4)));
    // the robe: soft shoulders falling to the floor, the sleeves a little open
    ctx.fillStyle = STUDIO.robe;
    ctx.beginPath();
    ctx.moveTo(cx - u(12), headY + u(25));
    ctx.quadraticCurveTo(cx - u(32), headY + u(28), cx - u(36), headY + u(52));
    ctx.lineTo(cx - u(50), floorY);
    ctx.lineTo(cx + u(50), floorY);
    ctx.lineTo(cx + u(36), headY + u(52));
    ctx.quadraticCurveTo(cx + u(32), headY + u(28), cx + u(12), headY + u(25));
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = STUDIO.robeLo;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * u(30), headY + u(40));
      ctx.lineTo(cx + side * u(58), headY + u(92));
      ctx.lineTo(cx + side * u(50), headY + u(100));
      ctx.lineTo(cx + side * u(24), headY + u(62));
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = STUDIO.robeLo; ctx.lineWidth = Math.max(1, u(2));
    ctx.beginPath(); ctx.moveTo(cx - u(8), headY + u(66)); ctx.lineTo(cx - u(16), floorY - u(2)); ctx.moveTo(cx + u(10), headY + u(70)); ctx.lineTo(cx + u(18), floorY - u(2)); ctx.stroke();
    // the head: a pale oval, no face
    ctx.fillStyle = STUDIO.head;
    ctx.beginPath(); ctx.ellipse(cx, headY + u(11), u(11), u(13), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = STUDIO.robeLo; ctx.fillRect(cx - u(6), headY + u(23), u(12), u(3));
  }

  /** her Photos, opened by Shepherd's cursor: a grid, and "me, after.jpg" among them */
  private drawPhotos(ctx: CanvasRenderingContext2D, s: Rect, anchor: (id: string, a: Rect) => void): void {
    const w = Math.min(300, s.w - 40), h = Math.min(190, s.h - 30), x = s.x + Math.round((s.w - w) / 2), y = s.y + Math.round((s.h - h) / 2);
    roundEdge(ctx, x - 1, y - 1, w + 2, h + 2, 10, V3.edge, V3.card);
    px(ctx, x, y, w, 22, V3.bar);
    setFont(ctx, 11); ctx.fillStyle = V3.ink; ctx.fillText(A3.b9.photos.app, x + 10, y + 5);
    const cols = 4, gap = 8, tw = Math.floor((w - 20 - gap * (cols - 1)) / cols), th = Math.round(tw * 0.8);
    for (let i = 0; i < 8; i++) {
      const tx = x + 10 + (i % cols) * (tw + gap), ty = y + 30 + Math.floor(i / cols) * (th + 22);
      if (i === 5) {
        // hers: the photograph itself, small, with its name
        this.ensureHer();
        if (this.her) { const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(this.her, tx, ty, tw, th); ctx.imageSmoothingEnabled = was; }
        setFont(ctx, 11); ctx.fillStyle = V3.ink; ctx.fillText(fitIn(ctx, A3.b9.photos.file, tw + 14), tx, ty + th + 3);
        anchor('photo-file', { x: tx, y: ty, w: tw, h: th });
      } else {
        thumb(ctx, tx, ty, tw, th, i % 3, false, 4);   // her other pictures (variant 3 is a portrait like hers: not used here)
        // ⚑ S443 — the two the session opens first, named: her with the lot (the ball's warm room), her room
        const named = i === 2 ? SS.beats['9l'].photos[0] : i === 0 ? SS.beats['9l'].photos[1] : null;
        if (named) {
          setFont(ctx, 11); ctx.fillStyle = V3.ink; ctx.fillText(fitIn(ctx, named.file, tw + 6), tx, ty + th + 3);
          anchor(i === 2 ? 'photo-lot' : 'photo-room', { x: tx, y: ty, w: tw, h: th });
        }
      }
    }
  }

  /** the photo: a MIRROR on the headset's glass, SIDE BY SIDE on the monitor. ⚑ S418 — turned into the show's graphic: the
   *  pictures to the left (at the size their seams still show: job 33's beat, 26-18), BECOMING's big gold ring to the right */
  private drawPhoto(ctx: CanvasRenderingContext2D, s: Rect, floorY: number): void {
    this.ensureHer();
    this.ensureAlt();
    const mirror = this.door === 'vr';
    const R = Math.round(Math.max(40, Math.min(64, s.h * 0.27, s.w * (mirror ? 0.19 : 0.15))));
    const ring = 2 * R + 30, pad = 12;
    let fh = Math.min(s.h - 50, 178), fw = Math.round(fh * 0.8);
    const avail = s.w - ring - 2 * pad - 10;
    const need = (w: number): number => (mirror ? w + 10 : 2 * w + 18);
    if (need(fw) > avail) { fw = Math.floor(mirror ? avail - 10 : (avail - 18) / 2); fh = Math.round(fw / 0.8); }
    const y = s.y + Math.max(20, Math.round((s.h - fh - 22) / 2));
    let x = s.x + pad + (mirror ? 6 : 0);
    // ⚑ S443 — while the plan lies on the left, the pictures are put away under it (never a card over a picture's edge): only the
    //   ring keeps its place. ⚑ S444c — and so from the moment her friends' layer comes over the frozen session (the coordinator's
    //   look at Part D's stills: their tiles and cards lay over the pictures, "Made with AI" cut to "vith AI")
    const away = this.card?.kind === 'plan' || this.layerSeen;
    if (away) { /* the pictures are put away */ }
    else if (mirror) {
      // the mirror's frame, and the altered picture in it; her own photo, taken from her Photos, tucked into its corner
      roundEdge(ctx, x - 7, y - 7, fw + 14, fh + 14, 10, OS26.shGold, OS26.shNavy2);
      this.blitAlt(ctx, x, y, fw, fh);
      stamp(ctx, x + 4, y + 4, PH.made, true);   // ⚑ S420: top left, clear of the flag it cuts out first
      const tw = Math.round(fw * 0.34), th = Math.round(tw * 1.25);
      px(ctx, x - 10, y + fh - th + 4, tw + 6, th + 6, WEB.card);
      if (this.her) { const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(this.her, x - 7, y + fh - th + 7, tw, th); ctx.imageSmoothingEnabled = was; }
      x += fw + 10;
    } else {
      // hers, as taken from her Photos (its name under it), and the system's beside it
      px(ctx, x - 3, y - 3, fw + 6, fh + 6, WEB.card);
      if (this.her) { const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(this.her, x, y, fw, fh); ctx.imageSmoothingEnabled = was; }
      setFont(ctx, 11); ctx.fillStyle = OS26.shText; ctx.fillText(fitIn(ctx, A3.b9.photos.file, fw + 10), x, y + fh + 7);
      const x1 = x + fw + 18;
      px(ctx, x1 - 3, y - 3, fw + 6, fh + 6, OS26.shGold);
      this.blitAlt(ctx, x1, y, fw, fh);
      stamp(ctx, x1 + 4, y + 4, PH.made, true);   // ⚑ S420: top left, clear of the flag it cuts out first
      // the arrow between them: what was done to it
      const ay = y + Math.round(fh / 2);
      for (let i = 0; i < 3; i++) px(ctx, x + fw + 4 + i * 4, ay - 1, 3, 3, OS26.shGold);
      x = x1 + fw;
    }
    // (with a card on the left the ring keeps to the stage's right edge, so the card has the room the pictures had)
    const cx = away ? s.x + s.w - R - 26 : Math.round(x + (s.x + s.w - x) / 2), cy = y + Math.round(fh / 2) - 12;
    this.ringLeft = away ? cx - R - 22 : x + 4;
    // ⚑ S444c — under her friends' layer the ring is WHOLE OR NOT AT ALL: once their tiles are in, it lies in the call's free room
    //   (where their cards go), whole with its words, while no card is there; a card that comes covers it whole (it is not drawn),
    //   and so do Junie's message and the system's sheet before the tiles. After her Yes it is there again, and it tears with the
    //   rest of the picture (it is drawn here, under the tear).
    if (this.frozen && this.layerSeen) {
      const L = this.callLayout(this.stageNow);
      // (⚑ S447: in a headset the ring keeps above the studio floor's rim, so the rim never runs through its words)
      if (L.laid && !this.callCards()) this.drawCallRing(ctx, L.area, this.big ? floorY : undefined);
      return;
    }
    this.drawBecoming(ctx, cx, cy, R);
  }
  /** ⚑ S444c — the ring in the call's free room: the largest (R ≤ 64) that fits it whole with its words, in its middle. ⚑ S447 —
   *  `floorY` (the headset's larger room): the room is taken only down to the floor's rim, where the ring fits there whole (the
   *  rim ran through BECOMING); where it does not, the whole room, as before */
  private drawCallRing(ctx: CanvasRenderingContext2D, room: Rect, floorY?: number): void {
    // above its centre: R + half its stroke + the applause marks (14); below: R + half the badge + the word, the file's name and
    //   the sign (56) — drawBecoming's own measures
    const ext = (r: number): { up: number; down: number } => {
      const lw = Math.max(7, Math.round(r * 0.17)), bh = Math.max(14, Math.round(r * 0.3)) + 8;
      return { up: r + lw / 2 + 14, down: r + bh / 2 + 56 };
    };
    const fits = (a: Rect, r: number): boolean => ext(r).up + ext(r).down <= a.h - 8 && 2 * ext(r).up <= a.w - 8;
    const above: Rect | null = floorY !== undefined && floorY - 4 > room.y ? { ...room, h: Math.min(room.h, floorY - 4 - room.y) } : null;
    const area = above && fits(above, 30) ? above : room;
    let R = 64;
    while (R > 30 && !fits(area, R)) R--;
    const e = ext(R);
    if (!fits(area, R)) return;   // no room for it whole: not at all
    const cx = area.x + Math.round(area.w / 2), cy = area.y + Math.round((area.h - e.up - e.down) / 2 + e.up);
    this.drawBecoming(ctx, cx, cy, R);
  }
  /**
   * ⚑ S418 — "BECOMING", the show's big gold ring, stuck at 99% (never 100): a dark gold track, its gold arc; under it the
   * word, and the studio's APPLAUSE sign lit once it stops; marks of applause round the ring that change on the ticker's
   * steps (still under reduced motion).
   * ⚑ S420 — THE TARGET IS IN THE RING: default.png, the system's default avatar (a grey head and shoulders, nobody), as a
   * profile picture sits in its ring; the number moves onto a gold badge across the ring's foot, and the file's name,
   * "default.png", is written under the word — "BECOMING · default.png".
   */
  private drawBecoming(ctx: CanvasRenderingContext2D, cx: number, cy: number, R: number): void {
    this.ringDrawn = true;
    const n = this.becoming, lw = Math.max(7, Math.round(R * 0.17));
    // its glow
    const g = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 1.55);
    g.addColorStop(0, alpha(OS26.shGold, 0.22)); g.addColorStop(1, alpha(OS26.shGold, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.55, 0, Math.PI * 2); ctx.fill();
    // default.png inside the ring (painted once, copied)
    this.ensureTarget();
    if (this.target) {
      const ri = R - Math.ceil(lw / 2) - 2;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2); ctx.clip();
      const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.target, cx - ri, cy - ri, 2 * ri, 2 * ri);
      ctx.imageSmoothingEnabled = was;
      ctx.restore();
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = OS26.shGoldLo; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    if (n > 0) { ctx.strokeStyle = OS26.shGold; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * n) / 100); ctx.stroke(); }
    ctx.lineCap = 'butt';
    // the number, on a gold badge across the ring's foot
    const ns = Math.max(14, Math.round(R * 0.3));
    setFont(ctx, ns);
    const num = `${n}%`, nw = Math.ceil(ctx.measureText(num).width), bw = nw + 18, bh = ns + 8, by = cy + R - Math.round(bh / 2);
    fillRR(ctx, cx - Math.round(bw / 2), by, bw, bh, Math.round(bh / 2), OS26.shGold);
    heavyText(ctx, num, cx - Math.round(nw / 2), by + 4, OS26.shNavy, 0.8);
    setFont(ctx, 13);
    const word = SH.ring.split('').join('\u2009'), ww = Math.ceil(ctx.measureText(word).width), wy = by + bh + 5;
    heavyText(ctx, word, cx - Math.round(ww / 2), wy, OS26.shGold, 0.5);
    ctx.font = monoFor(11); ctx.fillStyle = OS26.shText;
    const tw = Math.ceil(ctx.measureText(PH.target).width); ctx.fillText(PH.target, cx - Math.round(tw / 2), wy + 17);
    if (n >= PH.stopAt) {
      // the studio's applause sign, lit; marks of applause round the ring, changing on the ticker's steps
      setFont(ctx, 11);
      const aw = Math.ceil(ctx.measureText(SH.applause).width) + 16, ay = wy + 33;
      fillRR(ctx, cx - Math.round(aw / 2), ay, aw, 18, 4, OS26.shLive);
      heavyText(ctx, SH.applause, cx - Math.round(aw / 2) + 8, ay + 3, OS26.shText, 0.4);
      const alt = reducedMotion() ? 0 : this.tick % 2;
      ctx.strokeStyle = OS26.shGoldHi; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        if (i % 2 !== alt) continue;
        const a = (i / 12) * Math.PI * 2 + 0.2, r0 = R + lw / 2 + 6, r1 = r0 + 8;
        if (Math.sin(a) > 0.45) continue;   // clear of the word and the sign under the ring
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
  }

  // ── ⚑ S443 (UiB job 42 Part C) — the session's own parts ────────────────────────────────────────────────────────────────
  /** her own tile, on the stage's right while no card is up: the call's other half. A rounded tile of the set's navy, her initial
   *  in her own pink (the profile glyph's), and her name with the camera's state: off (the piece never asks for a camera) */
  private drawHerTile(ctx: CanvasRenderingContext2D, st: Rect): void {
    const half = Math.round(st.w / 2);
    const w = Math.min(Math.round(half * 0.86), 280), h = Math.min(Math.round(w * 0.64), st.h - 24);
    const x = st.x + half + Math.round((half - w) / 2) - 4, y = st.y + Math.round((st.h - h) / 2) - 4;
    edgeRR(ctx, x, y, w, h, 10, OS26.shGoldLo, OS26.shNavy2);
    const d = Math.max(28, Math.round(h * 0.38)), cx = x + Math.round(w / 2), cy = y + Math.round(h * 0.44);
    roundRect(ctx, cx - Math.round(d / 2), cy - Math.round(d / 2), d, d, Math.round(d / 2), PLACE.textile);
    ctx.font = sans26(Math.round(d * 0.46), 600); ctx.fillStyle = OS26.win; ctx.textBaseline = 'top';
    const ini = this.herTile.name.slice(0, 1), iw = Math.ceil(ctx.measureText(ini).width);
    ctx.fillText(ini, cx - Math.round(iw / 2), cy - Math.round(d * 0.27));
    ctx.font = sans26(11, 400);
    const label = `${this.herTile.name} · ${this.herTile.off}`, lw = Math.ceil(ctx.measureText(label).width) + 14;
    fillRR(ctx, x + 8, y + h - 24, Math.min(lw, w - 16), 17, 4, OS26.shPlate);
    ctx.fillStyle = OS26.shText; ctx.fillText(fitIn(ctx, label, w - 30), x + 15, y + h - 22);
  }

  /** one of her own pictures, opened big on the stage's left (her Photos' own viewer), its name under it; › for the next one
   *  (Shepherd's cursor presses it: navigation, never an answer) */
  private drawViewer(ctx: CanvasRenderingContext2D, st: Rect, anchor: (id: string, a: Rect) => void): void {
    const v = this.view!;
    const aw = Math.round(st.w / 2) - 22, portrait = v.variant === 3;
    // ⚑ S444 (coordinator, job 42 Part D) — the frame's top stays under the stage's row of bulbs (they end BULBS_END below the
    //   stage's top): on the monitor its edge cut them in half. The picture is sized to the room left under them, its name inside
    //   the stage; the question card beside it is centred on it (`viewMid`)
    let ph = st.h - BULBS_END - 8 - 26, pw = Math.round(portrait ? ph * 0.8 : ph * 1.25);
    if (pw > aw) { pw = aw; ph = Math.round(portrait ? pw / 0.8 : pw / 1.25); }
    const x = st.x + 12 + Math.round((aw - pw) / 2), y = st.y + Math.max(BULBS_END + 8, Math.round((st.h - ph - 20) / 2));
    this.viewMid = y + Math.round(ph / 2);
    roundEdge(ctx, x - 6, y - 6, pw + 12, ph + 12, 8, V3.edge, V3.card);
    if (portrait) {
      this.ensureHer();
      if (this.her) { const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(this.her, x, y, pw, ph); ctx.imageSmoothingEnabled = was; }
    } else photograph(ctx, x, y, pw, ph, false, v.variant);
    ctx.font = sans26(11, 400); ctx.fillStyle = OS26.shText; ctx.textBaseline = 'top';
    ctx.fillText(fitIn(ctx, v.file, pw), x, y + ph + 10);
    // ⚑ S443b (coordinator; the lost-press lesson: a drawn button must act) — the › is Shepherd's, drawn only once she has answered,
    //   as its cursor goes to it; while her question waits it would be a button that does nothing when she presses it
    if (!v.last && v.next) {
      const d = 22, bx = x + pw + 6 - Math.round(d / 2) - 2, by = y + Math.round(ph / 2) - Math.round(d / 2);
      roundRect(ctx, bx, by, d, d, Math.round(d / 2), OS26.win);
      ctx.strokeStyle = OS26.winInk; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx + 9, by + 6); ctx.lineTo(bx + 14, by + 11); ctx.lineTo(bx + 9, by + 16); ctx.stroke();
      anchor('photo-next', { x: bx, y: by, w: d, h: d });
    }
  }

  /**
   * the card of the moment. A question ('ask': who asks and which of how many, the question, her answers), the agreement ('agree':
   * its boxes ticked, Begin, and hers) — on the stage's right, the host or her picture on its left; the plan ('plan': ticked for
   * her, and hers) on the left, beside the ring. White, rounded, the OS's own ink: a form inside the call. Her answers are plain
   * chips with an edge and a fill (and a hover on the monitor), each published as `a3-ans:<n>`.
   */
  private drawCard(ctx: CanvasRenderingContext2D, st: Rect, push: (h: Hit) => void, anchor: (id: string, a: Rect) => void): void {
    const c = this.card!;
    // after the edit (the ring on the stage) the card lies on the left, beside the ring; before it, on the right of the host
    const left = this.photos === 2;
    const x = left ? st.x + 10 : st.x + Math.round(st.w / 2) + 4;
    const right = left ? (this.ringLeft > st.x + 120 ? this.ringLeft - 8 : st.x + Math.round(st.w * 0.62)) : st.x + st.w - 10;
    const w = Math.max(120, right - x), pad = 12, tw = w - 2 * pad;
    // ── the layout at a size (1: as designed); it steps down together until the card fits the stage, never under 11 px ──
    const lay = (k: number) => {
      const z = (n: number): number => Math.max(11, Math.round(n * k));
      const sz = { head: 11, q: z(15), title: z(15), sub: 11, row: z(12), chip: z(13) };
      const F = { head: sans26(sz.head, 400), q: sans26(sz.q, 600), title: sans26(sz.title, 600), sub: sans26(sz.sub, 400), row: sans26(sz.row, 400),
        chip: sans26(sz.chip, 400), chipOn: sans26(sz.chip, 600) };
      const S = { head: lineStep(sz.head, 1.35), q: lineStep(sz.q, 1.3), title: lineStep(sz.title, 1.25), sub: lineStep(sz.sub, 1.35), row: lineStep(sz.row, 1.3),
        chip: lineStep(sz.chip, 1.25) };
      const gap = Math.round(6 * k), chipMin = Math.round(28 * k);
      const qLines = c.text ? wrapRich(ctx, c.text, tw, sz.q, F.q) : [];
      const rows = (c.rows ?? []).map((r) => wrapRich(ctx, r, tw - 22, sz.row, F.row));
      const chips = c.chips ?? [];
      // two short answers side by side (the agreement's Begin and hers; the plan's two), else one under another
      ctx.font = F.chip;
      const natural = chips.map((ch) => Math.ceil(ctx.measureText(ch.label).width) + 28);
      const inRow = chips.length === 2 && natural[0] + natural[1] + gap <= tw;
      const chipLines = chips.map((ch) => (inRow ? wrapRich(ctx, ch.label, tw, sz.chip, F.chip).slice(0, 1) : wrapRich(ctx, ch.label, tw - 24, sz.chip, F.chip).slice(0, 2)));
      const chipH = (n: number): number => Math.max(chipMin, n * S.chip + Math.round(12 * k));
      let h = pad;
      if (c.head || c.count) h += S.head + 4;
      if (c.title) h += S.title + (c.sub ? S.sub : 0) + 8;
      if (qLines.length) h += qLines.length * S.q + Math.round(10 * k);
      for (const r of rows) h += r.length * S.row + Math.round(5 * k);
      if (rows.length) h += 6;
      if (inRow) h += chipH(1);
      else { for (const cl of chipLines) h += chipH(cl.length) + gap; if (chipLines.length) h -= gap; }
      h += pad;
      return { sz, F, S, gap, qLines, rows, chipLines, chipH, inRow, natural, h };
    };
    let L = lay(1);
    for (let k = 0.95; L.h > st.h - 8 && k >= 0.7; k -= 0.05) L = lay(k);
    const { sz, F, S, gap, qLines, rows, chipLines, chipH, inRow, natural, h } = L;
    // ⚑ S444 — beside one of her pictures, the card is centred on the picture (never higher than the stage's own centring allows)
    const mid = this.view && !left && this.viewMid > 0 ? this.viewMid : st.y + Math.round(st.h / 2);
    const y = Math.max(st.y + 4, Math.min(st.y + st.h - h - 4, mid - Math.round(h / 2)));
    // ── the card ──
    softShadow(ctx, { x, y, w, h }, 12, 1.2);
    edgeRR(ctx, x, y, w, h, 12, OS26.winEdge, OS26.win);
    ctx.textBaseline = 'top';
    let yy = y + pad;
    if (c.head || c.count) {
      ctx.font = F.head; ctx.fillStyle = OS26.winInk2;
      if (c.head) ctx.fillText(fitIn(ctx, c.head, tw * 0.6), x + pad, yy);
      if (c.count) { const cw = Math.ceil(ctx.measureText(c.count).width); ctx.fillText(c.count, x + w - pad - cw, yy); }
      yy += S.head + 4;
    }
    if (c.title) {
      ctx.font = F.title; ctx.fillStyle = OS26.winInk; ctx.fillText(fitIn(ctx, c.title, tw), x + pad, yy); yy += S.title;
      if (c.sub) { ctx.font = F.sub; ctx.fillStyle = OS26.winInk2; ctx.fillText(fitIn(ctx, c.sub, tw), x + pad, yy); yy += S.sub; }
      px(ctx, x + pad, yy + 3, tw, 1, OS26.winRule); yy += 8;
    }
    qLines.forEach((l) => { drawLine(ctx, l, x + pad, yy, sz.q, OS26.winInk, F.q); yy += S.q; });
    if (qLines.length) yy += Math.round(10 * (sz.q / 15));
    rows.forEach((r) => {
      const step = S.row;
      tickBox(ctx, x + pad, yy + Math.max(0, Math.round((step - 14) / 2)), 14);
      r.forEach((l, j) => drawLine(ctx, l, x + pad + 22, yy + j * step, sz.row, OS26.winInk, F.row));
      yy += r.length * step + Math.round(5 * (sz.row / 12));
    });
    if (rows.length) yy += 6;
    const chips = c.chips ?? [];
    let bx = x + pad;
    chips.forEach((ch, i) => {
      const lines = chipLines[i], bh = chipH(lines.length);
      const bw = inRow ? (i === 0 ? natural[0] : tw - natural[0] - gap) : tw;
      const on = this.pressed === i, hov = this.hover === ch.id && this.pressed < 0;
      const dark = on || !!ch.primary;
      edgeRR(ctx, bx, yy, bw, bh, Math.min(14, Math.round(bh / 2)), dark ? OS26.menuButton : hov ? OS26.winInk2 : OS26.winEdge, dark ? OS26.menuButton : hov ? OS26.winSideOn : OS26.winSide);
      const ty = yy + Math.round((bh - lines.length * S.chip) / 2) + 1;
      lines.forEach((l, j) => drawLine(ctx, l, bx + 12, ty + j * S.chip, sz.chip, dark ? OS26.menuButtonInk : OS26.winInk, on ? F.chipOn : F.chip));
      anchor(ch.id, { x: bx, y: yy, w: bw, h: bh });
      if (this.pressed < 0) push({ x: bx, y: yy, w: bw, h: bh, id: ch.id });
      if (inRow) bx += bw + gap; else yy += bh + gap;
    });
  }

  /** the session's end, in the caption band where Shepherd's words were, until her friends break in: a green dot, "Session complete"
   *  (the broadcast's own status line: no one is speaking) */
  private drawClosed(ctx: CanvasRenderingContext2D, band: Rect): void {
    const c = this.closed!;
    const size = band.w < 560 ? 14 : 16;
    ctx.font = sans26(size, 600); ctx.textBaseline = 'top';
    const t = c.sub ? `${c.title} · ${c.sub}` : c.title, tw = Math.ceil(ctx.measureText(t).width), d = 8;
    const x = band.x + Math.round((band.w - tw - d - 8) / 2), y = band.y + Math.round((band.h - size) / 2) - 1;
    fillRR(ctx, x, y + Math.round((size - d) / 2) + 1, d, d, d / 2, OS26.shBooked);
    ctx.fillStyle = OS26.shText; ctx.fillText(t, x + d + 8, y);
  }

  /** the altered picture, copied in slices out of register: its seams show, and her own picture shows through them */
  private blitAlt(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    if (!this.alt || !this.her) return;
    const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    const k = this.photoStep / PHOTO_STEPS;
    const slices = 6, sh = PH_ / slices, dh = h / slices;
    const off = [0, 3, -4, 5, -2, 2];
    // her photograph under it all: wherever the system's picture does not meet itself, she is there
    ctx.drawImage(this.her, x, y, w, h);
    for (let i = 0; i < slices; i++) {
      const o = Math.round(off[i] * k * Math.max(1, w / 90));
      const sy = Math.round(i * sh), dy = Math.round(y + i * dh), dhh = Math.round(y + (i + 1) * dh) - dy;
      const inset = i === 2 || i === 4 ? Math.round(w * 0.06 * k) : 0;
      ctx.drawImage(this.alt, 0, sy, PW - Math.round((inset * PW) / w), Math.round(sh), x + o, dy, w - inset, dhh);
      if (i > 0 && k > 0.2) px(ctx, x, dy, w, 1, ERA4.glow);
    }
    ctx.imageSmoothingEnabled = was;
  }
  private ensureHer(): void {
    if (this.her || typeof document === 'undefined') return;
    const c = document.createElement('canvas'); c.width = PW; c.height = PH_;
    const g = c.getContext('2d'); if (!g) return;
    mayaPhoto(g, 0, 0, PW, PH_);
    this.her = c;
  }
  private ensureAlt(): void {
    if (typeof document === 'undefined') return;
    if (!this.alt) { this.alt = document.createElement('canvas'); this.alt.width = PW; this.alt.height = PH_; }
    if (this.altStep === this.photoStep) return;
    const g = this.alt.getContext('2d'); if (!g) return;
    // ⚑ S420 — the filter's own order, by removal: it stops at 99, her face still there. Its marching ants move one notch a
    //   step (painted once a step, like the rest of the picture: no upload of their own); still under reduced motion
    const amount = (this.photoStep / PHOTO_STEPS) * PH.amount;
    paintPortrait(g, 0, 0, PW, PH_, { ...portraitAt(amount), ants: reducedMotion() ? 0 : this.photoStep });
    this.altStep = this.photoStep;
  }
  private ensureTarget(): void {
    if (this.target || typeof document === 'undefined') return;
    const c = document.createElement('canvas'); c.width = 96; c.height = 96;
    const g = c.getContext('2d'); if (!g) return;
    paintDefaultAvatar(g, 0, 0, 96, 96);
    this.target = c;
  }

  /** the edge: each note under "Sent as Maya", Junie's answer under the lot's (through the mute), the booking.
   *  ⚑ S418 — what it sent as her are the show's on-screen captions now (dark plates, a gold bar, SENT AS MAYA); Junie's words
   *  keep their own plain card (felt stays bare); the booking is the show's green plate */
  private drawColumn(ctx: CanvasRenderingContext2D, c: Rect, anchor: (id: string, a: Rect) => void): void {
    const was = ctx.globalAlpha; ctx.globalAlpha = 0.94; px(ctx, c.x, c.y, c.w, c.h, OS26.shNavy); ctx.globalAlpha = was;
    px(ctx, c.x, c.y, 2, c.h, OS26.shGold);
    let y = c.y + 8;
    const x = c.x + 9, w = c.w - 16;
    this.notes.forEach((n) => {
      setFont(ctx, 11);
      const head = `${A3.b9.sentAs.toUpperCase()} · ${n.to}`;
      heavyText(ctx, fitIn(ctx, head, w), x, y, OS26.shGold, 0.35);
      y += 15;
      // her words as it wrote them, whole (three lines at most), on the show's caption plate
      const lines = wrapRich(ctx, n.text, w - 18, 12).slice(0, 3);
      const bh = lines.length * 15 + 10;
      fillRR(ctx, x, y, w, bh, 4, OS26.shPlate);
      px(ctx, x, y, 3, bh, OS26.shGold);
      lines.forEach((l, j) => drawLine(ctx, l, x + 10, y + 5 + j * 15, 12, OS26.shText));
      y += bh + 7;
      // (⚑ S444 — Junie's answer to the lot's note is no longer drawn here, under it: it reaches her in the call, as her own message,
      //   quoting the note it answers. So the column keeps its booking and its Monday whole)
    });
    if (this.booked) {
      setFont(ctx, 11);
      const lines = wrapRich(ctx, A3.b9.booked, w - 18, 11).slice(0, 2);
      const bh = lines.length * 14 + 10;
      fillRR(ctx, x, y, w, bh, 4, OS26.shBooked);
      lines.forEach((l, j) => drawLine(ctx, l, x + 9, y + 5 + j * 14, 11, OS26.shText));
      y += bh + 6;
      // ⚑ S443 (9p) — and Monday, under it
      const nl = this.nextSession ? wrapRich(ctx, this.nextSession, w - 18, 11).slice(0, 2) : [];
      const nh = nl.length * 14 + 10;
      if (nl.length && y + nh <= c.y + c.h - 4) {   // whole, or not at all (never a row cut in half)
        edgeRR(ctx, x, y, w, nh, 4, OS26.shBooked, OS26.shNavy2);
        nl.forEach((l, j) => drawLine(ctx, l, x + 9, y + 5 + j * 14, 11, OS26.shText));
        y += nh + 6;
      }
    }
    // ⚑ S444c — its free foot, under the last of what it sent as her: where the system's cursor rests once Rae holds it (on its own
    //   side, over no word; it had rested on APPLAUSE)
    if (c.y + c.h - y >= 30) anchor('rest', { x, y: y + 2, w, h: c.y + c.h - y - 6 });
  }

  // (⚑ S444 — `drawSettings` and S414's `drawTiles` are retired: her friends never open Settings on her glass, and their tiles are
  //   `drawTile`'s now, with their own screens in them. In git at f7c69104.)
}

/** ⚑ S444 — a friend on camera (S414's tile, unchanged): her room in its own warm light, a head and shoulders, never a face */
function drawFigure(ctx: CanvasRenderingContext2D, k: Friend, t: Rect): void {
  const { x, y, w: tw, h: th } = t;
  const cloth = k === 'junie' ? INK.junie : INK.rae;
  px(ctx, x, y, tw, th, k === 'junie' ? PLACE.wall : PLACE.wallLo);
  ctx.save(); ctx.globalAlpha = 0.55; px(ctx, x + Math.round(tw * (k === 'junie' ? 0.62 : 0.08)), y, Math.round(tw * 0.3), th, PLACE.sun); ctx.restore();
  if (k === 'rae') px(ctx, x + Math.round(tw * 0.7), y + Math.round(th * 0.18), Math.round(tw * 0.16), Math.round(th * 0.28), PLACE.textile);
  const cx = x + Math.round(tw / 2) + (k === 'junie' ? -3 : 3), hy = y + Math.round(th * 0.2), hs = Math.round(th * 0.36);
  const hair = k === 'junie' ? PLACE.ink : ERA4.photoHair;
  if (k === 'rae') roundRect(ctx, cx - Math.round(hs * 0.7), hy - Math.round(hs * 0.12), Math.round(hs * 1.4), Math.round(hs * 1.45), Math.round(hs * 0.5), hair);
  roundRect(ctx, cx - Math.round(hs / 2), hy, hs, Math.round(hs * 1.15), Math.round(hs * 0.45), k === 'junie' ? ERA4.photoSkin : ERA4.photoSkinHi);
  roundRect(ctx, cx - Math.round(hs * 0.56), hy - Math.round(hs * 0.14), Math.round(hs * 1.12), Math.round(hs * 0.42), Math.round(hs * 0.2), hair);
  roundRect(ctx, cx - Math.round(tw * 0.34), y + Math.round(th * 0.7), Math.round(tw * 0.68), th, 8, cloth);
}

/** ⚑ S444 — Junie's own screen: a terminal on her laptop (its title, her commands in her yellow, what came back), the newest at the
 *  foot, painted at SCREEN_W × SCREEN_H. ⚑ S447 — `big`: the headset's (the glass, large text on), her terminal zoomed for the call
 *  as a coder zooms one she shares (the 30-character lines at the largest size that still fits the picture's width, 17 px), drawn
 *  into the larger tile on the larger glass (`paintTerminalBig`) */
function paintTerminal(g: CanvasRenderingContext2D, lines: string[], big = false): void {
  if (big) { paintTerminalBig(g, lines); return; }
  const W = SCREEN_W, H = SCREEN_H;
  px(g, 0, 0, W, H, ERA4.panel);
  px(g, 0, 0, W, 20, ERA4.panelEdge);
  for (let i = 0; i < 3; i++) roundRect(g, 8 + i * 12, 6, 8, 8, 4, i === 0 ? WEB.danger : i === 1 ? PLACE.sunHi : PLACE.plant);
  g.font = monoFor(12); g.fillStyle = ERA4.text;
  const tw = Math.ceil(g.measureText(B10_SCREENS.junie.title).width); g.fillText(B10_SCREENS.junie.title, Math.round((W - tw) / 2), 4);
  // (her lines are short: none reaches the corner where her camera sits, so nothing is drawn over her words)
  g.font = monoFor(12);
  const step = 17, fit = Math.floor((H - 28) / step), shown = lines.slice(-(fit - 1));
  let y = 27;
  for (const l of shown) {
    const cmd = l.startsWith('$');
    g.fillStyle = cmd ? PLACE.sunHi : ERA4.textHi;
    g.fillText(l, 10, y); y += step;
  }
  g.fillStyle = PLACE.sunHi; g.fillText('$', 10, y); px(g, 24, y + 2, 8, 14, ERA4.textHi);
}

/** ⚑ S447 — Junie's terminal for the headset: the same lines, zoomed. Its title bar, then her lines at 17 px (stepped down a pixel at a
 *  time only if a line would not fit the width), the newest at the foot; the rows that pass under her camera (the corner, in the tile)
 *  are short ones (her prompt, "removed. by maya."), so nothing of hers is drawn over */
function paintTerminalBig(g: CanvasRenderingContext2D, lines: string[]): void {
  const W = SCREEN_W, H = SCREEN_H, BAR_H = 24;
  px(g, 0, 0, W, H, ERA4.panel);
  px(g, 0, 0, W, BAR_H, ERA4.panelEdge);
  for (let i = 0; i < 3; i++) roundRect(g, 8 + i * 13, 8, 9, 9, 5, i === 0 ? WEB.danger : i === 1 ? PLACE.sunHi : PLACE.plant);
  g.font = monoFor(15); g.fillStyle = ERA4.text;
  const tw = Math.ceil(g.measureText(B10_SCREENS.junie.title).width); g.fillText(B10_SCREENS.junie.title, Math.round((W - tw) / 2), 4);
  let size = 17;
  const widest = (): number => { g.font = monoFor(size); return Math.max(0, ...lines.map((l) => g.measureText(l).width)); };
  while (size > 12 && widest() > W - 18) size--;
  g.font = monoFor(size);
  const step = size + 4, top = BAR_H + 5, fit = Math.floor((H - top) / step), shown = lines.slice(-(fit - 1));
  let y = top;
  for (const l of shown) {
    g.fillStyle = l.startsWith('$') ? PLACE.sunHi : ERA4.textHi;
    g.fillText(l, 10, y); y += step;
  }
  g.fillStyle = PLACE.sunHi; g.fillText('$', 10, y);
  px(g, 10 + Math.ceil(g.measureText('$ ').width), y + 2, Math.round(size * 0.55), size - 2, ERA4.textHi);
}

/** ⚑ S444 — Rae's own screen: her phone, shared (portrait, between the call's dark bars): Maya's account as Rae sees it signed in,
 *  Second Thoughts in it, and Pause (pressed, then Paused). `mode`: 'account' · 'pausing' · 'paused'. ⚑ S447 — `big`: the headset's
 *  (`paintPhoneBig`) */
function paintPhone(g: CanvasRenderingContext2D, mode: string, big = false): void {
  if (big) { paintPhoneBig(g, mode); return; }
  const W = SCREEN_W, H = SCREEN_H, P = B10_SCREENS.rae, F = sansFor('e4');
  // (a picture of her phone: its type is the phone's own, fixed — never raised to the headset's floor, which is for the glass)
  const font = (size: number, weight: 400 | 600): string => `${weight} ${size}px ${F}`;
  px(g, 0, 0, W, H, ERA4.field);
  const ph = H - 8, pw = Math.round(ph * 0.54), x = Math.round((W - pw) / 2), y = 4;
  roundRect(g, x, y, pw, ph, 12, OS26.win);
  g.font = font(9, 600); g.fillStyle = OS26.winInk; g.fillText(P.title, x + 8, y + 12);
  g.font = font(7, 400); g.fillStyle = OS26.winInk2; g.fillText(P.signedIn, x + 8, y + 25);
  px(g, x + 6, y + 37, pw - 12, 1, OS26.winRule);
  breathMark(g, x + 14, y + 52, 11);
  g.font = font(8, 600); g.fillStyle = OS26.winInk; g.fillText(P.row, x + 24, y + 45);
  g.font = font(7, 400); g.fillStyle = OS26.winInk2; g.fillText(P.sub, x + 24, y + 56);
  const bw = pw - 16, bx = x + 8, by = y + ph - 36, on = mode === 'paused';
  if (mode === 'pausing') { g.strokeStyle = PLACE.textileHi; g.lineWidth = 3; rr(g, bx - 3, by - 3, bw + 6, 28, 14); g.stroke(); }
  fillRR(g, bx, by, bw, 22, 11, on ? OS26.winSideOn : OS26.menuButton);
  g.font = font(9, 600); g.fillStyle = on ? OS26.winInk : OS26.menuButtonInk;
  const t = on ? P.paused : P.pause, tw = Math.ceil(g.measureText(t).width); g.fillText(t, bx + Math.round((bw - tw) / 2), by + 6);
}

/** ⚑ S447 — Rae's phone for the headset: her phone's screen zoomed for the call, as a viewer zooms a shared phone — it fills the
 *  picture's height (its top and foot run past it), a little left of centre so her camera, in the tile's corner, never lies on it;
 *  the same words at a size the headset can read (12 px the smallest: about 1.1° on the larger glass) */
function paintPhoneBig(g: CanvasRenderingContext2D, mode: string): void {
  const W = SCREEN_W, H = SCREEN_H, P = B10_SCREENS.rae, F = sansFor('e4');
  const font = (size: number, weight: 400 | 600): string => `${weight} ${size}px ${F}`;
  px(g, 0, 0, W, H, ERA4.field);
  const pw = 168, x = 56, y = -16, ph = H + 32, ix = x + 12, iw = pw - 24;
  roundRect(g, x, y, pw, ph, 16, OS26.win);
  const put = (t: string, size: number, weight: 400 | 600, ink: string, tx: number, ty: number, room: number): void => {
    let s2 = size; g.font = font(s2, weight);
    while (s2 > 10 && g.measureText(t).width > room) { s2--; g.font = font(s2, weight); }
    g.fillStyle = ink; g.fillText(t, tx, ty);
  };
  put(P.title, 15, 600, OS26.winInk, ix, 10, iw);
  put(P.signedIn, 12, 400, OS26.winInk2, ix, 31, iw);
  px(g, x + 8, 52, pw - 16, 1, OS26.winRule);
  breathMark(g, ix + 8, 75, 15);
  put(P.row, 14, 600, OS26.winInk, ix + 22, 61, iw - 22);
  put(P.sub, 12, 400, OS26.winInk2, ix + 22, 80, iw - 22);
  const bw = pw - 24, bx = x + 12, bh = 30, by = H - 14 - bh, on = mode === 'paused';
  if (mode === 'pausing') { g.strokeStyle = PLACE.textileHi; g.lineWidth = 4; rr(g, bx - 4, by - 4, bw + 8, bh + 8, (bh + 8) / 2); g.stroke(); }
  fillRR(g, bx, by, bw, bh, bh / 2, on ? OS26.winSideOn : OS26.menuButton);
  g.font = font(15, 600); g.fillStyle = on ? OS26.winInk : OS26.menuButtonInk;
  const t = on ? P.paused : P.pause, tw = Math.ceil(g.measureText(t).width); g.fillText(t, bx + Math.round((bw - tw) / 2), by + 7);
}

/** ⚑ S444 — the sheet's state, drawn without words: three dots (it is working), a ring with a bar (it failed), a tick (done) */
function statusGlyph(ctx: CanvasRenderingContext2D, cx: number, cy: number, state: 'busy' | 'fail' | 'done'): void {
  ctx.strokeStyle = OS26.winInk2; ctx.fillStyle = OS26.winInk2; ctx.lineWidth = 1.5;
  if (state === 'busy') { for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(cx + i * 4, cy, 1.4, 0, Math.PI * 2); ctx.fill(); } return; }
  if (state === 'fail') { ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx, cy - 2.5); ctx.lineTo(cx, cy + 1); ctx.stroke(); px(ctx, cx - 1, cy + 2, 2, 2, OS26.winInk2); return; }
  ctx.beginPath(); ctx.moveTo(cx - 4, cy); ctx.lineTo(cx - 1, cy + 3); ctx.lineTo(cx + 4, cy - 3); ctx.stroke();
}

function blank(): Cur { return { on: false, x: 0.5, y: 0.9, fx: 0, fy: 0, tx: 0, ty: 0, t: 1, dur: 0, flash: 0 }; }
function blankTile(): FriendTile { return { on: false, sharing: false, mode: '', lines: [], out: false }; }

function fitIn(ctx: CanvasRenderingContext2D, text: string, w: number): string {
  if (ctx.measureText(text).width <= w) return text;
  let n = text.length; while (n > 0 && ctx.measureText(`${text.slice(0, n).trimEnd()}…`).width > w) n--;
  return `${text.slice(0, n).trimEnd()}…`;
}
/** the halo: a ring of the company's mint (a lighting rig, never a saint's) */
function haloRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, ink: string, lw: number): void {
  ctx.strokeStyle = ink; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.ellipse(cx, cy, r, Math.round(r * 0.38), 0, 0, Math.PI * 2); ctx.stroke();
}
/** "Made with AI": the clip's stamp idiom (warning yellow, dark ink, square), right-aligned at x (or, `fromLeft`, from x) */
function stamp(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, fromLeft = false): void {
  ctx.font = fontFor(9, 'e4'); ctx.textBaseline = 'top';
  const w = Math.ceil(ctx.measureText(text).width) + 8, x0 = fromLeft ? x : x - w;
  px(ctx, x0, y, w, 14, CLIP.stamp);
  ctx.fillStyle = CLIP.stampInk; ctx.fillText(text, x0 + 4, y + 2);
}
function gearIcon(ctx: CanvasRenderingContext2D, x: number, y: number, ink: string, ground: string = STUDIO.bar): void {
  roundRect(ctx, x + 2, y + 2, 8, 8, 4, ink); px(ctx, x + 4, y + 4, 4, 4, ground);
  px(ctx, x + 5, y, 2, 2, ink); px(ctx, x + 5, y + 10, 2, 2, ink); px(ctx, x, y + 5, 2, 2, ink); px(ctx, x + 10, y + 5, 2, 2, ink);
}
/** a cursor: an arrow in its owner's colour with a dark edge, its owner's name on it, a ring when it presses */
export function drawCursor(ctx: CanvasRenderingContext2D, x: number, y: number, ink: string, pressing: boolean, label: string, right: number): void {
  // ⚑ S418b — its name at the reading floor (11 px; job 33's was 9)
  setFont(ctx, 11);
  const lw = Math.ceil(ctx.measureText(label).width) + 12, lx = x + 14 + lw > right - 2 ? x - lw - 4 : x + 14;
  pill(ctx, lx, y + 16, lw, 16, ink);
  ctx.fillStyle = V3.ink; ctx.fillText(label, lx + 6, y + 18);
  if (pressing) { ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke(); }
  const path = (): void => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 17); ctx.lineTo(x + 4, y + 13); ctx.lineTo(x + 7, y + 19); ctx.lineTo(x + 10, y + 18); ctx.lineTo(x + 7, y + 12); ctx.lineTo(x + 12, y + 12); ctx.closePath(); };
  path(); ctx.fillStyle = V3.ink; ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(0.78, 0.78); ctx.translate(-x + 1.2, -y + 3); path(); ctx.fillStyle = ink; ctx.fill(); ctx.restore();
}
/** ⚑ S443 — a ticked box (the agreement's and the plan's: ticked before she came in), in the OS's own dark */
function tickBox(ctx: CanvasRenderingContext2D, x: number, y: number, d: number): void {
  roundRect(ctx, x, y, d, d, 3, OS26.menuButton);
  ctx.strokeStyle = OS26.menuButtonInk; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + d * 0.24, y + d * 0.52); ctx.lineTo(x + d * 0.43, y + d * 0.72); ctx.lineTo(x + d * 0.78, y + d * 0.3); ctx.stroke();
  ctx.lineCap = 'butt';
}
/** ⚑ S443 — a sentence broken into at most `max` lines of width `w` in the current font (never cut: the last line takes the rest) */
function breakLines(ctx: CanvasRenderingContext2D, text: string, w: number, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean), out: string[] = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && ctx.measureText(next).width > w && out.length < max - 1) { out.push(cur); cur = word; } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}
