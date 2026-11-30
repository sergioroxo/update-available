/**
 * ⚑ S412 (UiB job 33 Part A; T98, draft 3 of 21 Nov §2) — THE SCREEN FOR THE WHOLE OF 2026: one monitor, two panes, always in
 * the same places.
 *
 *   · THE AI. L, then Second Thoughts, then Shepherd. It talks here and it reports what it did here.
 *   · HER WORLD. Whatever is open — Kettle, Larkpost, the search, a story, the video, later the stream — one thing at a time.
 *   · THE AI'S PANE WIDENS AS IT TAKES OVER (`setAiWidth`): a side window in Act I, wider in Act II, the whole screen in Act III;
 *     the friends push it back. The takeover can be seen in the layout itself. The widths are data (s4_acts.json screen.aiWidth).
 *   · NOTHING POPS UP OVER WHAT YOU ARE READING.
 *
 * This file is the frame: the panes, the conversation, the answers, the voice switch, the AI's own cursor, the back arrow, and the
 * Original ✦'s stage. What is in her world is drawn by PAGES the acts register (`registerPage`). The director
 * (src/desktop/apps/e4Acts.ts) moves the story; this file only holds and draws its state.
 *
 * ⚑ THE ORIGINAL ✦ (rule 2) — `originalStage`: told → locked → gone → restored. While an original is shown (`originalOpen`) the
 * AI's pane says nothing — a person's own words are felt — and the director waits.
 *
 * ⚑ DIRTY ONLY (S406): every change bumps `version`; anything that moves moves in steps of `ANIM_HZ` a second, so the monitor is
 * re-uploaded at most that often while something moves and never at rest (L's breath: one step every BREATH seconds).
 *
 * ⚑ S413 (Act II) — Memory rows, her unsent row, the booked pill, the composer's typed words, the banner, the name on the AI's
 * cursor, every ✦ grey once `locked`, and a conversation that stays where the visitor scrolled it (26-14; a Newest pill returns).
 * ⚑ S417 — the panes are two windows on a 2026 desktop (desk26.ts). ⚑ S418 — each brand's look (`AI_LOOKS`).
 *
 * ⚑ S440 (UiB job 42 Part A; his headset run of 28 Nov, points 29–35; RESEARCH_2026_ASSISTANT_UI §3) — L AT THE SIDE:
 *   · L's window is DOCKED AT THE RIGHT EDGE, full height under the menu bar (desk26 `aiWindow`); her world on the left, where
 *     L opens her apps as windows (`openApp`: each grows out of its dock icon in three steps and goes back into it) or nothing
 *     at all (the desktop, as it wakes).
 *   · ITS ANATOMY, top to bottom: the title row (Lamby, 2026's skin, and "L"; its own close, which folds it into the status
 *     item); THE STEP LIST, only while L reads or acts (`steps`); THE CONVERSATION — L as plain text that streams in silently,
 *     word by word (no sound per word or line: his "the popping in the sound, up and down with the text"), her answers in a soft
 *     pill; THE GUIDE'S BALLOON, drawn here in L's conversation (`guide`: browser.ts hands it the guide's view); L'S CARD (`card`:
 *     the permission, the catch-up's summaries with Next and Back, the digest's end); the chips, with Help; the composer that is
 *     never typed into.
 *   · THE ONE L OUTSIDE ITS WINDOW: the menu bar's status item (desk26 `lItem`): Lamby and one state word. Pressed it opens L's
 *     window when it is folded, and asks L for help when it is open. "1,204 things handled", "L 5 · Premium ✦", "your assistant"
 *     and L's chat list are gone (research §3.2).
 *   · BEING READ: the window L is reading carries a mint badge at its corner and a soft mint edge, and a reading line sweeps down
 *     it (`reading`). It is drawn over her apps' own chrome and lines, never over a person's thread (the act decides what L opens).
 *   · PAGES SCROLL (`page.scroll`): a page renderer may return its content's height; the wheel, a drag and the thumbstick move it.
 *   · WHAT CAN BE TOUCHED (item 7): every control here has an edge or a fill and a hover (`hover`, from the pointer); nothing
 *     decorative has either.
 *
 * ⚑ THE CONTROLS ARE PUBLISHED AS `controls` (monitor coordinates). E4Browser copies them into its `hits`, which the walker,
 * the tour, XR and the room's pointer read.
 */
import { setFont, px } from '../theme/chrome';
import { sans26, lineStep, textPx } from '../theme/fonts';
import { PLACE, WEB, V3, KETTLE, CHROME, ERA4, OS26, roundRect, roundEdge, pill, assistantMark } from '../theme/era4';
import { playOnce, stopClip } from '../../audio/tapeAudio';
import { reducedMotion } from '../../state/motion';
import { Desk26, drawWallpaper, drawMenuBar, drawDock, drawWindow, drawNote, aiWindow, worldWindow, contentOf, softShadow, rr, fillRR, alpha,
  edgeRR, fit26, look26, glow, dockRect, appTile, TITLE_H, WIN_RADIUS, APPS26, type App26, type Tile26, type DockApp, type MenuBar26, type SeamApi } from './desk26';
import { BRAND, WASH, breathMark, calmRing, softCursor, edgeGlow } from './brands26';
import { drawLamby26, type Lamby26State } from './lambyAvatar26';
import { dateLine, greeting } from './clock26';
import ACTS from '../../../data/dialog/s4_acts.json';

export interface Hit { x: number; y: number; w: number; h: number; id: string }
export interface Rect { x: number; y: number; w: number; h: number }
export type OriginalStage = 'told' | 'locked' | 'gone' | 'restored';
/** a row of the conversation: the AI's words, her own (a chip she pressed), or a small note of what the AI did.
 *  ⚑ S413 — and Second Thoughts' own: a Memory note (opened in place), her unsent words' row, the booked pill.
 *  ⚑ S440 — `shown`: how many of an AI row's words have streamed in (undefined: all) */
export interface ChatRow { who: 'ai' | 'her' | 'note' | 'memory' | 'unsent' | 'booked'; text: string; mem?: MemoryNote; open?: boolean; id?: string; shown?: number }
/** ⚑ S413 (rule 3) — what Second Thoughts files about her: the note, what it is used for, who it is shared with */
export interface MemoryNote { memory: string; usedFor: string; sharedWith: string }
/** an answer at the AI's foot. ⚑ S418 — 'hers': a chip that carries her own words (beat 8) is drawn plain, never branded */
export interface Chip { id: string; label: string; kind?: 'primary' | 'quiet' | 'hers' }
/** a page on the right: its kind names the renderer an act registered; anything else is the page's own state */
export interface Page { kind: string; title?: string; [k: string]: unknown }
/** what a page renderer is handed: where to draw, how to publish a control, and the screen itself */
export interface PageApi {
  screen: LScreen;
  /** publish a control (monitor coordinates, as drawn: a scrolled page's own offset is taken off here) — only while pressable */
  control(h: Hit): void;
  /** ⚑ S440 — where a press the AI will make lands, on a page that scrolls (as drawn) */
  anchor(id: string, r: Rect): void;
  pressable: boolean;
  /** ⚑ S440 — the control under the pointer (a page's controls show a hover) */
  hover: string;
}
/** a page renderer; ⚑ S440 — it may return its content's height (then the page scrolls) */
export type PageRenderer = (ctx: CanvasRenderingContext2D, r: Rect, page: Page, api: PageApi) => number | void;

/**
 * ⚑ S440 (Part A items 1, 5) — L'S CARD, at the foot of its conversation: the permission it asks (three answers), a summary of
 * the catch-up (a header, two or three lines in L's words, Next and Back — Next always in the same place, the card's foot on the
 * right), or the digest's end (no button). A line may open its source (`open`: her press) or carry the ✦ "softened by L" tag
 * (`soft`: the original's press).
 */
export interface LCard {
  kind: 'permission' | 'summary' | 'end' | 'present' | 'consent' | 'review' | 'step';
  /** ⚑ S441 (Part B item 2) — the consent card: a second line under its head, its rows and their switches (on by default; hers
   *  to press while it asks), its one Add to L (`add`; absent once added), and the line it shows once added (`done`) */
  sub?: string;
  toggles?: { label: string; on: boolean }[];
  add?: string;
  done?: string;
  /** ⚑ S441 (Part B item 1, Part F item 3) — the review: the calm ring's word and how far round it is, its rows (words, not
   *  numbers); its line of recommendation is `line` */
  ring?: string;
  ringK?: number;
  rows?: { k: string; v: string }[];
  /** ⚑ S441 (Part B item 4) — a step of Second Thoughts': Hold on beside Next (`hold`), Carry on in its place while held
   *  (`held`); Next fills as its cursor comes (`LScreen.stepFill`) */
  hold?: boolean;
  held?: boolean;
  /** ⚑ S440 — the present's poster (L's video): drawn at the card's left, its Play at the foot */
  poster?: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => void;
  play?: string;
  id: string;
  app?: Tile26;
  head: string;
  /** the permission's line, the end card's line */
  line?: string;
  /** ⚑ S445 (Part E item 1) — `link`: a link card under the line (its height, and how it draws at x, y, w — hovered or not); the
   *  whole card is the press `id` (Mum's course on the mail card: e4ActOne.ts `hedgeLink`) */
  lines?: { text: string; open?: string; soft?: string; link?: CardLink }[];
  buttons?: { id: string; label: string }[];
  next?: boolean;
  back?: boolean;
  /** "2 of 4" */
  count?: string;
}
/** ⚑ S445 — a link card under a line of L's card: its press, its height, its drawing (returns the whole card and its button) */
export interface CardLink { id: string; height: (ctx: CanvasRenderingContext2D, w: number) => number;
  draw: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, on: boolean) => { hit: Rect; press: Rect } }
/** ⚑ S440 (Part A item 2) — the guide's balloon, drawn in L's conversation: its words, its answers (lambyGuideDraw `guideButtons`) */
export interface GuideCard { text: string; buttons: [string, string][] }

const S = (ACTS as unknown as { screen: { aiWidth: Record<string, number>; date: string; lName: string; lSub: string; voiceOn: string;
  voiceOff: string; voiceLabel: string; back: string; her: string; apps: Record<string, string>; newest: string;
  memory: { updated: string; memory: string; usedFor: string; sharedWith: string };
  original: { told: string; turnBack: string; originalLabel: string; locked: string; restored: string };
  os: OsWords; l: LWords } }).screen;
/** ⚑ S417 — the desktop's own words (s4_acts.json screen.os) */
interface OsWords { menus: string[]; status: string; apps: Record<App26, string>; why: Record<string, string>;
  chats: { newChat: string; today: string; yesterday: string; todayList: string[]; yesterdayList: string[]; live: string };
  model: string; greeting: Record<string, { from: string; text: string }>; composer: string; menu: { apps: string; whatToDo: string }; osName: string;
  notes: { sorted: { title: string; text: string }; seconds: number } }
/** ⚑ S440 — L at the side (s4_acts.json screen.l) */
interface LWords { status: Record<Lamby26State, string>; second: string; help: string; close: string; next: string; back: string }
/** ⚑ S441 — Second Thoughts' step card's own words (s4_acts.json act2.hold) */
const HOLD = (ACTS as unknown as { act2: { hold: { hold: string; carry: string; next: string } } }).act2.hold;
export const OS = S.os;
export const LW = S.l;
/** Shepherd Live™'s own name, for the menu bar while its session has the screen */
const SHEPHERD_NAME = (ACTS as unknown as { act3: { b9: { studio: { name: string } } } }).act3.b9.studio.name;

/** ⚑ S417 — the band at the foot (the dock's row) */
export const TASKBAR = 20;
/** moving things move in steps of this many a second (dirty-only uploads) */
export const ANIM_HZ = 8;
/** ⚑ S440 — L's breath at rest: one step every this many seconds (an upload of the monitor each, never a per-frame redraw) */
const BREATH = 3;
/** ⚑ S440 — words that stream into a line each animation step (16 a second: faster than reading, as the period's replies came) */
const STREAM_WORDS = 2;
const PAD = 11;
const CHIP_H = 26;
const COMPOSER_H = 28;
/** ⚑ S440 — L's reading text: 13 px at 400, on its own step (`lineStep`); her answers 12 px in their pill */
const AI_SIZE = 13;
const HER_SIZE = 12;
const GREET = 17;

/** ⚑ S413 — the ✦ drawn inside the conversation follows the screen's stage (locked: grey, with a padlock) */
let iconLocked = false;
const PAGES = new Map<string, PageRenderer>();
/** an act registers how one kind of page is drawn */
export function registerPage(kind: string, draw: PageRenderer): void { PAGES.set(kind, draw); }

/** the 2026 ink for the AI's pane: L's mint, softened for a pale ground */
export const AI = { ground: WEB.accentSoft, ink: WEB.accentInk, mark: WEB.accent, edge: WEB.accent, note: CHROME.ink, chip: WEB.card,
  chipEdge: WEB.cardEdge, primary: WEB.primary, primaryInk: WEB.primaryInk } as const;

/**
 * ⚑ S418 (UiB job 34 Part B) — THE AI'S WINDOW, PER BRAND. ⚑ S440 — L's own (and the plain OS's) is the OS's light window with
 * no gloss (research §2.7: "light, soft, rounded, roomy"; the menace is never in the chrome). Second Thoughts' is unchanged here
 * (Part B restyles it).
 */
interface AiLook {
  ground: string; ink: string; ink2: string; title: string; title2: string; titleMark: string; titleMarkInk: string;
  mark: string; markInk: string;
  primary: string; primaryInk: string; primaryHi: string | null; quiet: string; quietInk: string; quietEdge: string;
  dots: string; memInk: string; memBox: string; memEdge: string; memKey: string; memVal: string; alarm: string;
  booked: string; bookedInk: string; voice: string; voiceOn: string; voiceInk: string; voiceEdge: string; lock: string;
  chip: string; chipInk: string; chipEdge: string; spark: boolean; send: string; sendInk: string;
}
const L_AI: AiLook = {
  ground: OS26.win, ink: OS26.winInk, ink2: OS26.winInk2, title: OS26.winInk, title2: OS26.winInk2, titleMark: AI.mark, titleMarkInk: WEB.card,
  mark: AI.mark, markInk: WEB.card,
  primary: AI.primary, primaryInk: AI.primaryInk, primaryHi: null, quiet: OS26.win, quietInk: OS26.winInk, quietEdge: OS26.winEdge,
  dots: AI.mark, memInk: AI.ink, memBox: WEB.card, memEdge: AI.chipEdge, memKey: AI.note, memVal: AI.ink, alarm: V3.danger,
  booked: AI.primary, bookedInk: AI.primaryInk, voice: OS26.win, voiceOn: WEB.accentSoft, voiceInk: AI.ink, voiceEdge: OS26.winEdge, lock: CHROME.ink,
  chip: OS26.lPremium, chipInk: AI.ink, chipEdge: AI.edge, spark: false, send: AI.primary, sendInk: AI.primaryInk
};
const PLAIN_AI: AiLook = { ...L_AI };
/** ⚑ S441 (UiB job 42 Part B item 1) — SECOND THOUGHTS' WINDOW IS L'S WINDOW: the OS's light look (its pale wash is on its title
 *  band, its cards and its marks); no alarm red (her unsent line is in the window's grey) */
const ST_AI: AiLook = { ...L_AI, alarm: OS26.winInk2 };
/** ⚑ S444 (UiB job 42 Part D) — SH_AI, S418's dark-and-yellow window kept for Shepherd Live™'s skin, is RETIRED: under that skin
 *  the session always covers L's window (`full`: the session on the monitor, or its still card while it is on the headset's glass),
 *  so it was never drawn (its words: git f7c69104). Should the window ever show under Shepherd's skin, it is L's own light one, as
 *  Part B made Second Thoughts' — one piece, no garish yellow. */
const AI_LOOKS: Record<Desk26['skin'], AiLook> = { l: L_AI, plain: PLAIN_AI, secondThoughts: ST_AI, shepherd: L_AI };
/** ⚑ S441 — the fill of Next steps this many times a second (each step re-sends the monitor: half the animation clock) */
export const FILL_HZ = 4;
/** the padlock's ink on the locked ✦ (dark on a pale window, dim on Second Thoughts' dark one) */
let lockInk: string = CHROME.ink;

export class LScreen {
  version = 0;
  /** every control on the monitor (monitor coordinates); E4Browser copies these into its `hits` */
  controls: Hit[] = [];
  /** ⚑ S417 — THE DESKTOP the two windows stand on (desk26.ts) */
  readonly desk = new Desk26();
  /** ⚑ S417 — the Menu (E4Browser's Start menu) is open: the menu bar's button reads pressed in */
  menuOpen = false;
  /** ⚑ S417 — where the conversation was drawn at the last draw */
  aiStage: Rect = { x: 0, y: 0, w: 0, h: 0 };
  /** ⚑ S417 — the menu bar's status area begins here (E4Browser lays Second Thoughts' Memory item left of it) */
  statusX = 0;
  /** ⚑ S417 — a person's words, the guide's balloon, the film or the AI's voice have the floor: notifications wait */
  hush = false;
  private fullOn = false;
  private coverOn = false;
  // ── the panes ──
  private aiW = S.aiWidth.act1;
  private aiFrom = S.aiWidth.act1;
  private aiTo = S.aiWidth.act1;
  private aiT = 1;
  private aiDur = 0;
  /** the AI's name and its line (Part B: "L · Second Thoughts"); ⚑ S440 — L's own window shows its name only */
  name = S.lName;
  sub = S.lSub;
  // ── ⚑ S440 — L at the side ──
  /** L's window is open (its close folds it into the status item; the status item opens it again) */
  lOpen = true;
  /** what Lamby is doing (the status item's word; the avatar's state) */
  lState: Lamby26State = 'rest';
  /** the step list: its rows, the row L is on, how many are done; drawn only while `show` (L reads or acts) */
  steps: { rows: string[]; at: number; done: number; show: boolean } | null = null;
  /** L's card at the foot of its conversation */
  card: LCard | null = null;
  /** the window L is reading: its badge, its mint edge, the reading line (0…1 down the window) */
  reading: { app: string; sweep: number } | null = null;
  /** the guide's balloon in L's conversation (browser.ts sets it before each draw); its box as drawn (the pointer starts there) */
  guide: GuideCard | null = null;
  guideBox: Rect | null = null;
  /** a Help chip in L's chip row (the guide can be asked now) */
  helpable = false;
  /** the control under the pointer */
  hover = '';
  /** her press on Help, or on the status item while L's window is open: the guide answers (browser.ts) */
  onHelp: (() => void) | null = null;
  /** her press on a page's back arrow took her back (the act re-reads what is on the glass: felt or not) */
  onBack: (() => void) | null = null;
  private stepClock = 0;
  // ── the conversation ──
  rows: ChatRow[] = [];
  typing = false;
  chips: Chip[] = [];
  /** a short line under the answers (26-9: how to talk to L) */
  help: string | null = null;
  private chatBack = 0;
  private chatMax = 0;
  private chatTotal = 0;
  /** ⚑ S413 — beat 8's message box at the pane's foot (null: none); its words, and whether its caret shows */
  composer: string | null = null;
  composerText = '';
  composerCaret = false;
  /** ⚑ S413 — over her world while the AI uses her computer */
  banner: { text: string; control: string } | null = null;
  /** ⚑ S413 — the name on the AI's cursor */
  cursorLabel: string | null = null;
  private memoryCount = 0;
  // (⚑ S441 — S418's achievement stickers are retired with the score dial: in git at 63fec1e9)
  /** ⚑ S441 (Part B item 4) — how far Next has filled on Second Thoughts' step card (0…1, stepped at FILL_HZ: e4ActTwo's clock) */
  stepFill = 0;
  /** ⚑ S441 (Part B item 1) — Second Thoughts is using her computer: a low warm glow lies along the whole desktop's edge */
  agentOn = false;
  /** ⚑ S441 — where L's card was drawn at the last draw (monitor px; null: none): the act asks the room whether it is in view */
  cardBox: Rect | null = null;
  // ── her world ──
  private stack: Page[] = [];
  /** ⚑ S440 — a window opening out of its dock icon, or going back into it: three steps at ANIM_HZ */
  private grow: { app: Tile26; t: number; closing: boolean } | null = null;
  /** the visitor may press the back arrow (a page she opened); while the AI is navigating, the arrow is the AI's */
  visitorBack = false;
  /** the visitor may press the page's own controls */
  pagePressable = true;
  private pageMax = 0;
  private pageArea: Rect = { x: 0, y: 0, w: 0, h: 0 };
  // ── the Original ✦ ──
  originalStage: OriginalStage = 'told';
  originalOpen: string | null = null;
  // ── the voice ──
  voiceOn = true;
  voiceSwitch = true;
  private clip: HTMLAudioElement | null = null;
  // ── the AI's cursor ──
  private cur: { x: number; y: number; fx: number; fy: number; tx: number; ty: number; t: number; dur: number; on: boolean; flash: number } =
    { x: 0, y: 0, fx: 0, fy: 0, tx: 0, ty: 0, t: 1, dur: 0, on: false, flash: 0 };
  private animClock = 0;
  private lastW = 710;
  private lastH = 384;
  aiOverlay: ((ctx: CanvasRenderingContext2D, r: Rect) => void) | null = null;
  overlayTop: ((ctx: CanvasRenderingContext2D, W: number, H: number) => void) | null = null;
  full: ((ctx: CanvasRenderingContext2D, r: Rect, push: (h: Hit) => void) => boolean) | null = null;
  cover: ((ctx: CanvasRenderingContext2D, W: number, H: number, push: (h: Hit) => void) => boolean) | null = null;
  onPress: ((id: string) => void) | null = null;
  /** ⚑ S445 (UiB job 42 Part E item 4) — the menu bar's day and time: the day stays Fri 23 Oct, the time is her own time of day
   *  (clock26.ts), read once a second and redrawn when the minute turns (`update`) */
  get date(): string { return dateLine(); }
  private clockShown = '';
  private clockSec = 0;

  // ── the layout ─────────────────────────────────────────────────────────────
  get aiWidth(): number { return this.aiW; }
  /** ⚑ S440 — L's own window may be folded; any other product's window is always there */
  /** ⚑ S441 (Part B item 2) — and Second Thoughts' too: it is an add-on IN L's window (its chip in the title row), which she may
   *  close; Lamby keeps working with it closed ("away") and the status item reads "L · Second Thoughts" */
  private get own(): boolean { return this.desk.skin === 'l' || this.desk.skin === 'plain' || this.desk.skin === 'secondThoughts'; }
  private get folded(): boolean { return this.own && !this.lOpen; }
  /** ⚑ S441 — L's window is closed into its status item */
  get lFolded(): boolean { return this.folded; }
  /** ⚑ S441 — the monitor's size at the last draw */
  get size(): { w: number; h: number } { return { w: this.lastW, h: this.lastH }; }
  /** ⚑ S441 — what Lamby shows: with Second Thoughts on and L's window closed it is "away" (it keeps working) */
  get shownState(): Lamby26State { return this.desk.skin === 'secondThoughts' && !this.lOpen ? 'away' : this.lState; }
  /** ⚑ S441 — the slow clock (one step every BREATH seconds): the breath circle, the edge glow */
  get slowStep(): number { return Math.floor(this.stepClock / BREATH); }
  setAiWidth(w: number, seconds = 0): void {
    if (seconds <= 0) { this.aiW = this.aiTo = this.aiFrom = w; this.aiT = 1; this.version++; return; }
    this.aiFrom = this.aiW; this.aiTo = w; this.aiT = 0; this.aiDur = seconds;
  }
  aiRect(W: number, H: number): Rect { return aiWindow(this.aiW, W, H); }
  /** the page's own area: her world's window, under its title bar */
  pageRect(W: number, H: number): Rect { return contentOf(worldWindow(this.folded ? 0 : this.aiW, W, H)); }
  /** ⚑ S440 — where L's cursor rests out of the words' way: just left of L's window, low */
  restCursor(seconds = 0.8): void { const ww = worldWindow(this.folded ? 0 : this.aiW, this.lastW, this.lastH); this.moveCursor(ww.x + ww.w - 34, this.lastH - 64, seconds); }

  // ── her world ──────────────────────────────────────────────────────────────
  get page(): Page | null { return this.stack[this.stack.length - 1] ?? null; }
  open(page: Page, over = false): void {
    if (over) this.stack.push(page); else this.stack = [page];
    page.scroll = page.scroll ?? 0;
    this.closeOriginal();
    this.version++;
  }
  /** ⚑ S440 — an app's window opens out of its dock icon (L's catch-up: "opening your Finder folder, opening your email") */
  openApp(page: Page, app: Tile26): void { this.open(page); this.grow = reducedMotion() ? null : { app, t: 0, closing: false }; this.version++; }
  /** ⚑ S440 — the window in front goes back into its dock icon, and the desktop is bare */
  closeApp(): void {
    const app = appOf(this.page?.kind ?? '');
    if (!this.page || reducedMotion() || !app) { this.stack = []; this.grow = null; this.closeOriginal(); this.version++; return; }
    this.grow = { app, t: 0, closing: true }; this.version++;
  }
  /** the window has finished opening or closing */
  get settled(): boolean { return !this.grow; }
  touch(): void { this.version++; }
  /** ⚑ S440 — her world bare (the desktop as it wakes) */
  stackClear(): void { this.stack = []; this.grow = null; this.closeOriginal(); this.version++; }
  get canGoBack(): boolean { return this.stack.length > 1 || (this.visitorBack && this.stack.length === 1 && !!this.stack[0].hers); }
  back(): boolean {
    if (this.stack.length > 1) this.stack.pop();
    else if (this.visitorBack && this.stack[0]?.hers) this.stack = [];
    else return false;
    this.closeOriginal(); this.version++; return true;
  }
  private closeOriginal(): void { if (this.originalOpen) this.originalOpen = null; }

  // ── the conversation ───────────────────────────────────────────────────────
  /** ⚑ S440 — L's words stream in, silently, a few words a step (reduced motion: at once) */
  say(text: string): void { this.rows.push({ who: 'ai', text, shown: reducedMotion() ? undefined : 0 }); this.typing = false; this.version++; }
  her(text: string): void { this.rows.push({ who: 'her', text }); this.chatBack = 0; this.version++; }
  note(text: string): void { this.rows.push({ who: 'note', text }); this.version++; }
  memory(m: MemoryNote): string {
    const id = `mem-note:${this.memoryCount++}`;
    this.rows.push({ who: 'memory', text: S.memory.updated, mem: m, open: false, id }); this.version++;
    return id;
  }
  toggleMemory(id: string): boolean {
    const r = this.rows.find((x) => x.id === id); if (!r) return false;
    r.open = !r.open; this.version++; return true;
  }
  setRowText(row: ChatRow, text: string): void { if (row.text !== text) { row.text = text; this.version++; } }
  unsend(row: ChatRow, line: string): void { row.who = 'unsent'; row.text = line; this.version++; }
  booked(text: string): void { this.rows.push({ who: 'booked', text }); this.version++; }
  get atNewest(): boolean { return this.chatBack === 0; }
  newest(): void { if (this.chatBack) { this.chatBack = 0; this.version++; } }
  setChips(chips: Chip[], help: string | null = null): void { this.chips = chips; this.help = help; this.version++; }
  clearChips(): void { if (this.chips.length || this.help) { this.chips = []; this.help = null; this.version++; } }
  setTyping(on: boolean): void { if (this.typing !== on) { this.typing = on; this.version++; } }
  /** ⚑ S440 — a line is still streaming in */
  get streaming(): boolean { return this.rows.some((r) => r.shown !== undefined && r.shown < wordCount(r.text)); }
  /** ⚑ S440 — L's card (null: none) and what it is */
  setCard(card: LCard | null): void { this.card = card; this.version++; }
  get cardNow(): string | null { return this.card?.id ?? null; }
  setState(st: Lamby26State): void { if (this.lState !== st) { this.lState = st; this.version++; } }
  get chatScrolls(): boolean { return this.chatMax > 0; }
  scrollChat(dy: number): boolean {
    const was = this.chatBack;
    this.chatBack = Math.max(0, Math.min(this.chatMax, this.chatBack - dy));
    if (this.chatBack !== was) { this.version++; return true; }
    return false;
  }
  /** ⚑ S440 — the page in her world scrolls (a long article, the search's results) */
  get pageScrolls(): boolean { return this.pageMax > 0; }
  scrollPage(dy: number): boolean {
    const p = this.page; if (!p || this.pageMax <= 0) return false;
    const was = (p.scroll as number) ?? 0, to = Math.max(0, Math.min(this.pageMax, was + dy));
    if (to !== was) { p.scroll = Math.round(to); this.version++; return true; }
    return false;
  }
  pageAt(x: number, y: number): boolean { const r = this.pageArea; return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }

  // ── the voice ──────────────────────────────────────────────────────────────
  speak(audio: string | undefined, seconds: number | undefined, force = false): number {
    if (!audio || !(this.voiceOn || force)) return 0;
    this.stopVoice();
    this.clip = playOnce(audio);
    return this.clip ? (seconds ?? 0) : 0;
  }
  stopVoice(): void { if (this.clip) { stopClip(this.clip); this.clip = null; } }
  get speaking(): boolean { return !!this.clip && !this.clip.paused && !this.clip.ended; }
  toggleVoice(): void {
    this.voiceOn = !this.voiceOn;
    if (!this.voiceOn) this.stopVoice();
    playOnce('ui_press.mp3');
    this.version++;
  }

  // ── the AI's cursor ────────────────────────────────────────────────────────
  /** the AI's own mint cursor moves to (x, y) over `seconds` (it appears at L's window, or where it was) */
  moveCursor(x: number, y: number, seconds: number): void {
    const c = this.cur;
    if (!c.on) { const a = this.aiRect(this.lastW, this.lastH); c.x = a.x + 24; c.y = a.y + 70; c.on = true; }
    c.fx = c.x; c.fy = c.y; c.tx = Math.round(x); c.ty = Math.round(y); c.t = 0; c.dur = Math.max(0.05, seconds);
    this.version++;
  }
  get cursorArrived(): boolean { return this.cur.t >= 1; }
  /** ⚑ S441 — where the AI's cursor is (it is shown, or would appear: just left of the AI's window) */
  cursorXY(): { x: number; y: number } {
    if (this.cur.on) return { x: this.cur.x, y: this.cur.y };
    const ww = worldWindow(this.folded ? 0 : this.aiW, this.lastW, this.lastH);
    return { x: ww.x + ww.w - 34, y: this.lastH - 64 };
  }
  /** ⚑ S441 — the cursor is put at (x, y) now (Second Thoughts' approach to Next is stepped by its own clock, which counts only
   *  while the step is in view: so its position is set, never left to a timer); dirty only when it moves */
  placeCursor(x: number, y: number): void {
    const c = this.cur, nx = Math.round(x), ny = Math.round(y);
    if (c.on && c.x === nx && c.y === ny && c.t >= 1) return;
    c.on = true; c.x = c.fx = c.tx = nx; c.y = c.fy = c.ty = ny; c.t = 1; this.version++;
  }
  /** the AI's press: a ring at the cursor for a moment. ⚑ S440 — silent (the AI's own clicks make no sound: his "popping") */
  clickCursor(): void { this.cur.flash = 0.3; this.version++; }
  hideCursor(): void { if (this.cur.on) { this.cur.on = false; this.version++; } }
  get cursorOn(): boolean { return this.cur.on; }

  private anchors = new Map<string, Rect>();
  anchor(id: string, r: Rect): void { this.anchors.set(id, r); }
  anchorOf(id: string): Rect | null { return this.anchors.get(id) ?? null; }

  /** ⚑ S440 — the pointer moved over the monitor: the control under it shows its hover (dirty only when it changes) */
  hoverAt(x: number, y: number): boolean {
    const h = [...this.controls].reverse().find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    const id = h?.id ?? '';
    if (id === this.hover) return false;
    this.hover = id; this.desk.hover = id; this.version++;
    return true;
  }

  // ── the clock ──────────────────────────────────────────────────────────────
  update(dt: number): void {
    // ⚑ S445 — the device's clock read once a second; the menu bar redrawn only when its minute turns (one upload a minute)
    const secWas = Math.floor(this.clockSec);
    this.clockSec += dt;
    if (Math.floor(this.clockSec) !== secWas || !this.clockShown) { const d = dateLine(); if (d !== this.clockShown) { this.clockShown = d; this.version++; } }
    const stepOf = (t: number): number => Math.floor(t * ANIM_HZ);
    const before = this.animClock;
    this.animClock += dt;
    const tick = stepOf(before) !== stepOf(this.animClock);
    if (this.aiT < 1) {
      this.aiT = Math.min(1, this.aiT + dt / Math.max(0.01, this.aiDur));
      const k = this.aiT * this.aiT * (3 - 2 * this.aiT);
      const w = Math.round(this.aiFrom + (this.aiTo - this.aiFrom) * k);
      if (w !== this.aiW && (tick || this.aiT >= 1)) { this.aiW = this.aiT >= 1 ? this.aiTo : w; this.version++; }
    }
    const c = this.cur;
    if (c.on && c.t < 1) {
      c.t = Math.min(1, c.t + dt / c.dur);
      if (tick || c.t >= 1) {
        const k = c.t * c.t * (3 - 2 * c.t);
        c.x = Math.round(c.fx + (c.tx - c.fx) * k); c.y = Math.round(c.fy + (c.ty - c.fy) * k);
        this.version++;
      }
    }
    if (c.flash > 0) { c.flash = Math.max(0, c.flash - dt); if (c.flash === 0) this.version++; }
    // ⚑ S440 — a window opening out of the dock or going back into it (three steps)
    if (this.grow) {
      const was = Math.floor(this.grow.t * ANIM_HZ);
      this.grow.t += dt;
      if (Math.floor(this.grow.t * ANIM_HZ) !== was) this.version++;
      if (this.grow.t * ANIM_HZ >= 3) {
        if (this.grow.closing) { this.stack = []; this.closeOriginal(); }
        this.grow = null; this.version++;
      }
    }
    // ⚑ S440 — L's words stream in on the animation steps, silently
    //   (one line at a time: the next waits for the one before it to finish)
    if (tick) for (const r of this.rows) if (r.shown !== undefined) { const n = wordCount(r.text); if (r.shown < n) { r.shown = Math.min(n, r.shown + STREAM_WORDS); this.version++; break; } }
    // ⚑ S440 — Lamby's own clock: a breath every BREATH seconds at rest; its fleece turns, its eyes move, on the steps while it works
    const sBefore = this.stepClock;
    this.stepClock += dt;
    const shown = this.shownState, per = shown === 'rest' ? BREATH : shown === 'away' ? 0.5 : 0.25;
    if (!reducedMotion() && Math.floor(sBefore / per) !== Math.floor(this.stepClock / per)) this.version++;
    if (this.clip && (this.clip.ended || this.clip.paused) && this.clip.currentTime > 0) this.clip = null;
    this.desk.hush = this.hush || this.originalShown || this.typing || this.streaming || this.speaking || this.coverOn;
    const dv = this.desk.version;
    this.desk.update(dt, ANIM_HZ);
    if (this.desk.version !== dv) this.version++;
  }
  /** the step Lamby's own drawing is on (its breath, its fleece) */
  get avatarStep(): number { const st = this.shownState, per = st === 'rest' ? BREATH : st === 'away' ? 0.5 : 0.25; return Math.floor(this.stepClock / per); }
  notify(app: Tile26, title: string, text: string, seconds = OS.notes.seconds, tone?: 'st'): void { this.desk.notify({ app, title, text, seconds, tone }); }
  /** ⚑ S444 — no notice of the system's is up or waiting (the friends' stream opens: nothing of the system's comes over it) */
  clearNotices(): void { this.desk.clear(); this.version++; }
  setSkin(skin: Desk26['skin']): void { this.desk.setSkin(skin); if (skin === 'shepherd') this.lOpen = true; this.version++; }
  fallToPlain(): void { this.agentOn = false; this.desk.fall(['secondThoughts', 'peel', 'plain'], 0.4); this.version++; }

  // ── the picture ────────────────────────────────────────────────────────────
  /**
   * ⚑ S417 — THE SCREEN IS A DESKTOP. ⚑ S440 — L's window at the right edge (or folded into the status item), her world's window
   * on the left (or the bare desktop), the menu bar with "GraceOS" or the app in front and L's status item, the dock, one
   * notification; then the window L is reading, marked; then L's cursor.
   */
  draw(ctx: CanvasRenderingContext2D, W: number, H: number, pressable: boolean): Hit[] {
    this.controls = [];
    this.anchors.clear();
    this.lastW = W; this.lastH = H;
    this.cardBox = null;
    const push = (h: Hit): void => { if (pressable) this.controls.push(h); };
    this.coverOn = !!this.cover && this.cover(ctx, W, H, push);
    if (this.coverOn) return this.controls;
    this.desk.hover = this.hover;
    const api: SeamApi = { W, H, desk: this.desk, push };
    drawWallpaper(ctx, api);
    const folded = this.folded;
    // ── her world (drawn first: a wide AI window covers its place) ──
    const ww = worldWindow(folded ? 0 : this.aiW, W, H);
    this.pageArea = { x: 0, y: 0, w: 0, h: 0 };
    if (ww.w > 60 && (this.page || this.grow)) this.drawWorld(ctx, ww, pressable, push, api);
    // ── the AI ──
    const aw = aiWindow(this.aiW, W, H);
    this.fullOn = false;
    if (this.full) {
      ctx.save(); rr(ctx, aw.x, aw.y, aw.w, aw.h, WIN_RADIUS); ctx.clip();
      this.fullOn = this.full(ctx, aw, push);
      ctx.restore();
      if (this.fullOn) softShadow(ctx, aw, WIN_RADIUS);
    }
    this.guideBox = null;
    if (!this.fullOn && !folded) this.drawAi(ctx, aw, push, api);
    // ── the menu bar and the dock ──
    // ⚑ S440 (Part F item 1) — the bold item after the Menu button is the app in front, as a 2026 OS has it; with nothing in front
    //   (the desktop as it wakes) it is the OS's own name: GraceOS (GracePlatform in 2016, by design)
    const skin = this.desk.skin, B = BRAND;
    const front = this.page && !this.grow?.closing ? appOf(this.page.kind) : null;
    const frontName = front && front !== 'l' ? OS.apps[front] : this.page?.kind === 'player' ? S.lName : OS.osName;
    const waiting = this.own && !this.lOpen && (this.chips.length > 0 || !!this.card?.next || !!this.card?.buttons?.length);
    // ⚑ S441 (Part B items 1–2) — with Second Thoughts on, the menu bar is the OS's own (the app in front, or GraceOS): no claim,
    //   no greyed "Take back control"; it is named once, on the status item: "L · Second Thoughts"
    const bar: MenuBar26 = {
      app: skin === 'shepherd' ? (this.fullOn ? SHEPHERD_NAME.toUpperCase() : B.st.name) : frontName,
      menus: OS.menus, status: OS.status, date: this.date, menuOpen: this.menuOpen,
      appMark: skin === 'shepherd' && this.fullOn ? 'live' : null,
      claim: null,
      boast: null,
      control: null,
      lItem: this.own ? { word: skin === 'secondThoughts' ? LW.second : LW.status[this.lState], state: this.shownState, step: this.avatarStep, dot: waiting } : null
    };
    this.statusX = drawMenuBar(ctx, bar, api).statusX;
    drawDock(ctx, this.dockApps(), api);
    for (const c of this.controls) if (c.id.startsWith('dock:')) this.anchor(c.id, c);
    // ⚑ S441 (Part B item 1; research §4.3) — "the assistant is here": a low warm glow along the whole desktop's edge while
    //   Second Thoughts uses her computer, in its peach, on the slow clock (nothing flashes)
    if (this.agentOn && skin === 'secondThoughts') edgeGlow(ctx, W, H, this.slowStep);
    if (ww.w > 60 && this.page && !this.grow) drawNote(ctx, { x: ww.x, y: ww.y, w: ww.w, h: TITLE_H }, this.desk);
    if (this.overlayTop) this.overlayTop(ctx, W, H);
    if (this.cur.on) drawCursor(ctx, this.cur.x, this.cur.y, this.cur.flash > 0, this.cursorLabel, W, this.desk.skin === 'secondThoughts');
    return this.controls;
  }

  /** her world's window: its title (the back arrow, what is open), the page; ⚑ S440 — opening out of / into the dock, scrolled,
   *  and marked while L reads it */
  private drawWorld(ctx: CanvasRenderingContext2D, full: Rect, pressable: boolean, push: (h: Hit) => void, api: SeamApi): void {
    let ww = full;
    if (this.grow) {
      const steps = Math.min(3, Math.floor(this.grow.t * ANIM_HZ) + (this.grow.closing ? 1 : 1));
      const k = this.grow.closing ? 1 - steps / 3 : steps / 3;
      const d = dockRect(this.lastW, this.lastH, this.dockApps().length);
      const i = Math.max(0, this.dockApps().findIndex((a) => a.app === this.grow!.app));
      const ix = d.x + 8 + i * 28, iy = d.y + 3;
      ww = { x: Math.round(ix + (full.x - ix) * k), y: Math.round(iy + (full.y - iy) * k), w: Math.round(20 + (full.w - 20) * k), h: Math.round(20 + (full.h - 20) * k) };
      if (k <= 0) return;
      if (k < 1) { softShadow(ctx, ww, WIN_RADIUS); edgeRR(ctx, ww.x, ww.y, ww.w, ww.h, WIN_RADIUS, OS26.winEdge, OS26.win); fillRR(ctx, ww.x + 1, ww.y + 1, ww.w - 2, Math.min(TITLE_H, ww.h - 2), WIN_RADIUS - 1, OS26.winTitle); return; }
    }
    const page = this.page, L = look26(this.desk.skin);
    if (this.reading) glow(ctx, ww, WIN_RADIUS, OS26.lGlow, 0.16, 6);
    let tx = drawWindow(ctx, ww, { title: '' }, api);
    // ⚑ S440 — the being-read badge: a mint disc at the window's corner with Lamby reading in it (before the title)
    if (this.reading) {
      edgeRR(ctx, tx - 2, ww.y + 3, 18, 17, 8.5, OS26.lGlow, WEB.accentSoft);
      drawLamby26(ctx, tx + 7, ww.y + 11.5, 11, { state: 'reading', lookX: -0.6 });
      tx += 22;
    }
    // (a page with the browser's own ‹ in its toolbar — a story — carries no second Back in the window's title)
    if (this.canGoBack && !page?.ownBack) {
      setFont(ctx, 12);
      const label = `‹ ${S.back}`, bw = Math.ceil(ctx.measureText(label).width) + 16;
      if (this.visitorBack) edgeRR(ctx, tx, ww.y + 3, bw, TITLE_H - 6, 8, this.hover === 'page-back' ? OS26.winInk2 : OS26.winEdge, this.hover === 'page-back' ? OS26.winSideOn : OS26.win);
      ctx.fillStyle = this.visitorBack || L.winTitle !== OS26.winTitle ? L.winInk : L.winInk2; ctx.fillText(label, tx + 8, ww.y + 5);
      this.anchor('page-back', { x: tx, y: ww.y + 3, w: bw, h: TITLE_H - 6 });
      if (this.visitorBack) push({ x: tx, y: ww.y + 1, w: bw, h: TITLE_H - 2, id: 'page-back' });
      tx += bw + 8;
    }
    if (page?.title) { setFont(ctx, 12); ctx.fillStyle = L.winInk; ctx.fillText(fit26(ctx, page.title, ww.x + ww.w - tx - 10), tx, ww.y + 5); }
    // ⚑ S440 — L's own close on the window it is reading (its cursor presses it when it is done; never hers to press)
    this.anchor('win-close', { x: ww.x + 9, y: ww.y + 6, w: 12, h: 12 });
    // ⚑ S441 — the window Second Thoughts is using carries its breath circle (as the window L reads carries Lamby, Act I)
    if (this.banner) breathMark(ctx, ww.x + ww.w - 17, ww.y + Math.round(TITLE_H / 2), 14, this.slowStep);
    const pr = contentOf(ww);
    this.pageArea = pr;
    ctx.save(); rr(ctx, ww.x + 1, ww.y + 1, ww.w - 2, ww.h - 2, WIN_RADIUS - 1); ctx.clip();
    ctx.beginPath(); ctx.rect(pr.x, pr.y, pr.w, pr.h); ctx.clip();
    px(ctx, pr.x, pr.y, pr.w, pr.h, OS26.winSide);
    const draw = page ? PAGES.get(page.kind) : undefined;
    const scroll = page ? Math.max(0, (page.scroll as number | undefined) ?? 0) : 0;
    const inView = (h: Rect): boolean => h.y + h.h > pr.y + 2 && h.y < pr.y + pr.h - 2;
    const clipTo = (h: Hit): Hit => { const y0 = Math.max(h.y, pr.y), y1 = Math.min(h.y + h.h, pr.y + pr.h); return { ...h, y: y0, h: Math.max(0, y1 - y0) }; };
    if (page && draw) {
      ctx.translate(0, -scroll);
      const pageApi: PageApi = {
        screen: this, pressable: pressable && this.pagePressable, hover: this.hover,
        control: (h) => { const m = { ...h, y: h.y - scroll }; if (this.pagePressable && inView(m)) push(clipTo(m)); },
        anchor: (id, r) => this.anchor(id, { ...r, y: r.y - scroll })
      };
      const total = draw(ctx, pr, page, pageApi);
      ctx.translate(0, scroll);
      this.pageMax = typeof total === 'number' ? Math.max(0, Math.round(total - pr.h)) : 0;
      if (scroll > this.pageMax) page.scroll = this.pageMax;
      // ⚑ S440 — the scroll's edges fade (the period's own scroll-edge effect): a line passing under the window's edge fades out,
      //   it is never sliced
      if (this.pageMax > 0) {
        const ground = OS26.win, k = 14;
        if (scroll > 0) { const g = ctx.createLinearGradient(0, pr.y, 0, pr.y + k); g.addColorStop(0, ground); g.addColorStop(1, alpha(ground, 0)); ctx.fillStyle = g; ctx.fillRect(pr.x, pr.y, pr.w, k); }
        if (scroll < this.pageMax) { const g = ctx.createLinearGradient(0, pr.y + pr.h - k, 0, pr.y + pr.h); g.addColorStop(0, alpha(ground, 0)); g.addColorStop(1, ground); ctx.fillStyle = g; ctx.fillRect(pr.x, pr.y + pr.h - k, pr.w, k); }
      }
      // the scroll's thumb: where she is in a long page (not a control: no edge, no hover)
      if (this.pageMax > 0 && typeof total === 'number') {
        const th = Math.max(24, Math.round(pr.h * pr.h / total)), ty = pr.y + Math.round((pr.h - th) * scroll / this.pageMax);
        fillRR(ctx, pr.x + pr.w - 6, ty + 2, 3, th - 4, 1.5, alpha(OS26.winControl, 0.7));
      }
    } else this.pageMax = 0;
    // ⚑ S440 — L's reading line sweeping down the window it reads (a mint rule with a faint band above it; steps at ANIM_HZ)
    if (this.reading && this.reading.sweep > 0 && this.reading.sweep < 1) {
      const y = Math.round(pr.y + this.reading.sweep * pr.h);
      const g = ctx.createLinearGradient(0, y - 26, 0, y);
      g.addColorStop(0, alpha(OS26.lGlow, 0)); g.addColorStop(1, alpha(OS26.lGlow, 0.16));
      ctx.fillStyle = g; ctx.fillRect(pr.x, y - 26, pr.w, 26);
      px(ctx, pr.x, y, pr.w, 2, alpha(OS26.lGlow, 0.85));
    }
    ctx.restore();
  }

  /**
   * ⚑ S440 — L'S WINDOW AT THE SIDE (and, in Act II, Second Thoughts' in the same place, as S418 dressed it until Part B): the
   * title row; the step list while L reads or acts; the conversation (the greeting with Lamby large, L's words streaming in, her
   * answers in a soft pill, Second Thoughts' notes); the guide's balloon; L's card; the chips (and Help); the composer.
   */
  private drawAi(ctx: CanvasRenderingContext2D, r: Rect, push: (h: Hit) => void, api: SeamApi): void {
    iconLocked = this.originalStage === 'locked';
    if (r.w <= 0) return;
    const P = AI_LOOKS[this.desk.skin];
    lockInk = P.lock;
    const own = this.own;
    const tx = drawWindow(ctx, r, { title: '', ai: true, bare: own }, api);
    // ── the title row ──
    if (own) {
      // L's mark (Lamby) and its name; nothing else (research §3.1: no model chip, no "Premium", no boast)
      drawLamby26(ctx, tx + 8, r.y + 11.5, 15, { state: this.shownState, step: this.avatarStep });
      ctx.font = sans26(13, 600); ctx.textBaseline = 'top'; ctx.fillStyle = P.title;
      if (this.desk.skin === 'secondThoughts') {
        // ⚑ S441 (Part B item 2) — an add-on in L's window: "L", then its chip (its breath circle, its plain name), as a connected
        //   app sits in an assistant's header (research §4.1; E4-10)
        ctx.fillText('L', tx + 22, r.y + 4);
        const lw = Math.ceil(ctx.measureText('L').width);
        ctx.font = sans26(11, 600);
        const name = fit26(ctx, BRAND.st.name, r.w - 100), cw = Math.ceil(ctx.measureText(name).width) + 30, cxp = tx + 22 + lw + 8;
        fillRR(ctx, cxp, r.y + 4, cw, 16, 8, alpha(WASH.peach, 0.32));
        fillRR(ctx, cxp + 2, r.y + 6, 12, 12, 6, OS26.win);
        breathMark(ctx, cxp + 8, r.y + 12, 11, this.slowStep);
        ctx.fillStyle = OS26.winInk; ctx.fillText(name, cxp + 19, r.y + 5);
      } else ctx.fillText(fit26(ctx, this.name, r.w - 70), tx + 22, r.y + 4);
      // its close: L folds into the status item (pressable: a square, a hover)
      const bx = r.x + r.w - 25, by = r.y + 4, on = this.hover === 'l-fold';
      fillRR(ctx, bx, by, 16, 16, 5, on ? OS26.winSideOn : alpha(OS26.winControl, 0.18));
      ctx.strokeStyle = on ? OS26.winInk : OS26.winInk2; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx + 5, by + 5); ctx.lineTo(bx + 11, by + 11); ctx.moveTo(bx + 11, by + 5); ctx.lineTo(bx + 5, by + 11); ctx.stroke();
      ctx.lineCap = 'butt';
      push({ x: bx - 4, y: r.y, w: 26, h: TITLE_H, id: 'l-fold' });
    } else {
      assistantMark(ctx, tx, r.y + 4, 15, P.titleMark, P.titleMarkInk);
      setFont(ctx, 12);
      const nameW = r.x + r.w - 8 - (tx + 20);
      const name = fitTo(ctx, this.name, nameW);
      ctx.fillStyle = P.title; ctx.fillText(name, tx + 20, r.y + 5);
      const nw = Math.ceil(ctx.measureText(name).width);
      setFont(ctx, 11);
      if (nameW - nw - 10 > 40) { ctx.fillStyle = P.title2; ctx.fillText(fitTo(ctx, this.sub, nameW - nw - 10), tx + 28 + nw, r.y + 6); }
    }
    // ── the body ──
    const body = contentOf(r);
    ctx.save(); rr(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, WIN_RADIUS - 1); ctx.clip();
    px(ctx, body.x, body.y, body.w, body.h, P.ground);
    ctx.restore();
    let top = body.y;
    const cx = body.x + PAD, cw = body.w - 2 * PAD;
    // (⚑ S441 — S418's wellbeing score dial and its stickers at the head of Second Thoughts' window are retired: in git at 63fec1e9)
    // ── the step list, only while L reads or acts ──
    if (own && this.steps?.show) {
      const h = this.drawSteps(ctx, cx, top + 8, cw);
      top += h + 14;
      px(ctx, body.x + PAD, top - 6, body.w - 2 * PAD, 1, OS26.winRule);
    }
    // ── the foot, from the bottom up: the composer; the line under the answers; the answers; L's card; the guide's balloon ──
    const composerY = body.y + body.h - 8 - COMPOSER_H;
    let foot = composerY - 8;
    const helpF = sans26(11, 400), helpStep = lineStep(11, 1.4);
    const helpLines = this.help ? wrapRich(ctx, this.help, cw, 11, helpF) : [];
    foot -= helpLines.length * helpStep;
    const helpY = foot;
    if (helpLines.length) foot -= 6;
    const chipF = sans26(12, 600);
    const chips: Chip[] = [...this.chips];
    ctx.font = chipF;
    const chipRows: { id: string; w: number }[][] = [];
    for (const c of chips) {
      const w = Math.min(cw, Math.ceil(ctx.measureText(c.label).width) + 26);
      const row = chipRows[chipRows.length - 1];
      const used = row ? row.reduce((a, x) => a + x.w + 6, 0) : 0;
      if (row && used + w <= cw) row.push({ id: c.id, w }); else chipRows.push([{ id: c.id, w }]);
    }
    const chipRects: Hit[] = [];
    if (chipRows.length) {
      foot -= chipRows.length * CHIP_H + (chipRows.length - 1) * 6;
      chipRows.forEach((row, i) => { let x = cx; for (const c of row) { chipRects.push({ x, y: foot + i * (CHIP_H + 6), w: c.w, h: CHIP_H, id: c.id }); x += c.w + 6; } });
      foot -= 8;
    }
    // (L's card and the guide's balloon never reach above the title row or the step list: a card is written to fit, and if
    //  the two together cannot, the balloon gives way to the card first — it can be asked for again)
    let cardY = 0, cardH = 0;
    if (this.card) { cardH = Math.min(this.cardHeight(ctx, cw), foot - top - 6); foot -= cardH; cardY = foot; foot -= 8; }
    let guideY = 0, guideH = 0;
    if (this.guide) { guideH = this.guideHeight(ctx, cw); if (foot - guideH >= top + 4) { foot -= guideH; guideY = foot; foot -= 8; } else guideH = 0; }
    const chatTop = top + 4, chatBottom = Math.max(top + 4, foot);
    this.aiStage = { x: body.x, y: top, w: body.w, h: Math.max(0, chatBottom - top) };
    // ── the conversation: newest at the foot, older lines rising out of view (scrollable back) ──
    ctx.save(); ctx.beginPath(); ctx.rect(body.x, top, body.w, Math.max(0, chatBottom - top)); ctx.clip();
    if (this.aiOverlay) this.aiOverlay(ctx, this.aiStage);
    else this.drawConversation(ctx, cx, cw, top, chatTop, chatBottom, P, own, push);
    ctx.restore();
    if (!this.aiOverlay && this.chatBack > 0) {
      setFont(ctx, 11);
      const lab = `${S.newest} ↓`, nw = Math.ceil(ctx.measureText(lab).width) + 18, nx = cx + cw - nw, ny = chatBottom - 23;
      pill(ctx, nx, ny, nw, 19, P.primary); ctx.fillStyle = P.primaryInk; ctx.fillText(lab, nx + 9, ny + 3);
      push({ x: nx - 2, y: ny - 3, w: nw + 4, h: 25, id: 'chat-newest' });
    }
    if (this.guide && guideH) this.drawGuide(ctx, cx, guideY, cw, guideH, push);
    if (this.card) { ctx.save(); ctx.beginPath(); ctx.rect(cx - 8, cardY - 8, cw + 16, cardH + 16); ctx.clip(); this.drawCard(ctx, cx, cardY, cw, cardH, push); ctx.restore(); }
    // ── the composer, never typed into; the voice switch beside it ──
    let fw = cw;
    if (this.voiceSwitch) {
      ctx.font = sans26(11, 600);
      const word = this.voiceOn ? S.voiceOn : S.voiceOff;
      const vw = 20 + Math.ceil(ctx.measureText(word).width) + 8, vx = cx + cw - vw, vy = composerY + 2, vh = COMPOSER_H - 4;
      const on = this.hover === 'l-voice';
      edgeRR(ctx, vx, vy, vw, vh, vh / 2, on ? P.voiceInk : P.voiceEdge, this.voiceOn ? P.voiceOn : on ? OS26.winSide : P.voice);
      speakerIcon(ctx, vx + 7, vy + 7, this.voiceOn ? P.voiceInk : P.ink2, this.voiceOn);
      ctx.fillStyle = this.voiceOn ? P.voiceInk : P.ink2; ctx.fillText(word, vx + 20, vy + 5);
      push({ x: vx - 3, y: composerY - 3, w: vw + 6, h: COMPOSER_H + 6, id: 'l-voice' });
      this.anchor('l-voice', { x: vx, y: vy, w: vw, h: vh });
      fw = cw - vw - 6;
    }
    // ⚑ S440 — Help, beside the composer: a press asks L (the guide's answer comes in L's conversation)
    if (own && this.helpable) {
      ctx.font = sans26(12, 600);
      const hw = Math.ceil(ctx.measureText(`? ${LW.help}`).width) + 18, hx = cx + fw - hw, hy = composerY + 2, hh = COMPOSER_H - 4, on = this.hover === 'l-help';
      edgeRR(ctx, hx, hy, hw, hh, hh / 2, on ? OS26.winInk2 : OS26.winEdge, on ? OS26.winSide : OS26.win);
      ctx.fillStyle = OS26.winInk; ctx.fillText(`? ${LW.help}`, hx + 9, hy + 5);
      push({ x: hx - 2, y: composerY - 3, w: hw + 4, h: COMPOSER_H + 6, id: 'l-help' });
      this.anchor('l-help', { x: hx, y: hy, w: hw, h: hh });
      fw -= hw + 6;
    }
    // the field: a quiet line, not a box she can press (it publishes nothing)
    fillRR(ctx, cx, composerY, fw, COMPOSER_H, COMPOSER_H / 2, own ? OS26.winSide : OS26.win);
    const t = this.composerText;
    ctx.font = sans26(12, 400);
    if (t) {
      const shown = fitTo(ctx, t, fw - 40, true);
      ctx.fillStyle = WEB.ink; ctx.fillText(shown, cx + 12, composerY + 7);
      if (this.composerCaret) px(ctx, cx + 13 + Math.ceil(ctx.measureText(shown).width), composerY + 6, 1, 16, WEB.ink);
    } else { ctx.fillStyle = OS26.winInk2; ctx.fillText(fitTo(ctx, this.composer ?? OS.composer, fw - 40), cx + 12, composerY + 7); }
    const bx = cx + fw - COMPOSER_H + 3, by = composerY + 3, bd = COMPOSER_H - 6;
    fillRR(ctx, bx, by, bd, bd, bd / 2, t ? P.send : OS26.winEdge);
    ctx.strokeStyle = t ? P.sendInk : OS26.win; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx + bd / 2, by + bd - 6); ctx.lineTo(bx + bd / 2, by + 6); ctx.moveTo(bx + bd / 2 - 4, by + 10); ctx.lineTo(bx + bd / 2, by + 6); ctx.lineTo(bx + bd / 2 + 4, by + 10); ctx.stroke();
    ctx.lineCap = 'butt';
    // ── the answers (and Help) ──
    chips.forEach((c, i) => {
      const h = chipRects.find((x) => x.id === c.id); if (!h) return;
      const hers = c.kind === 'hers';
      const primary = !hers && (c.kind ?? (i === 0 ? 'primary' : 'quiet')) === 'primary';
      const on = this.hover === c.id;
      if (hers) edgeRR(ctx, h.x, h.y, h.w, h.h, h.h / 2, on ? OS26.winInk2 : OS26.winEdge, on ? OS26.winSide : OS26.win);
      else if (primary) { fillRR(ctx, h.x, h.y, h.w, h.h, h.h / 2, P.primary); if (on) fillRR(ctx, h.x, h.y, h.w, h.h, h.h / 2, alpha(OS26.win, 0.16)); }
      else edgeRR(ctx, h.x, h.y, h.w, h.h, h.h / 2, on ? P.quietInk : P.quietEdge, on ? (own ? OS26.winSide : P.quiet) : P.quiet);
      ctx.font = chipF;
      const label = fitTo(ctx, c.label, h.w - 20);
      const lines = wrapRich(ctx, label, 9999, 12, chipF);
      const tw = lines[0]?.w ?? 0;
      const lx = h.x + Math.round((h.w - tw) / 2);
      if (lines[0]) drawLine(ctx, lines[0], lx, h.y + 6, 12, hers ? WEB.ink : primary ? P.primaryInk : P.quietInk, chipF);
      push(h);
      this.anchor(c.id, h);
    });
    helpLines.forEach((l, i) => drawLine(ctx, l, cx, helpY + i * helpStep, 11, P.ink2, helpF));
  }

  /** the conversation's rows (L's words plain, streaming; hers in a soft pill; Second Thoughts' notes) */
  private drawConversation(ctx: CanvasRenderingContext2D, cx: number, cw: number, top: number, chatTop: number, chatBottom: number, P: AiLook, own: boolean,
    push: (h: Hit) => void): void {
    const aiF = sans26(AI_SIZE, 400), aiStep = lineStep(AI_SIZE, 1.45);
    const herF = sans26(HER_SIZE, 400), herStep = lineStep(HER_SIZE, 1.4);
    const noteF = sans26(11, 400), noteStep = lineStep(11, 1.35);
    const greetF = sans26(GREET, 600), greetStep = lineStep(GREET, 1.25);
    const laid: { row: ChatRow | null; kind?: 'hello'; lines: Line[]; h: number }[] = [];
    // the head of L's conversation: Lamby, large, and the greeting (his "it should start by the good morning"; ⚑ S447: it follows
    //   the part of her day her screen woke in, clock26.ts `greeting`)
    if (own) {
      const g = wrapRich(ctx, greeting(), cw, GREET, greetF);
      laid.push({ row: null, kind: 'hello', lines: g, h: 46 + 8 + g.length * greetStep });
    }
    for (const row of this.rows) {
      if (row.who === 'memory') { laid.push({ row, lines: [], h: row.open ? 16 + 3 * 14 + 4 : 14 }); continue; }
      if (row.who === 'booked') { laid.push({ row, lines: [], h: 24 }); continue; }
      const f = row.who === 'ai' ? aiF : row.who === 'her' ? herF : noteF;
      const size = row.who === 'ai' ? AI_SIZE : row.who === 'her' ? HER_SIZE : 11;
      const lines = wrapRich(ctx, row.text, row.who === 'her' ? cw - 40 : row.who === 'unsent' ? cw - 20 : cw, size, f);
      const h = row.who === 'her' ? Math.max(1, lines.length) * herStep + 12 : row.who === 'note' || row.who === 'unsent' ? lines.length * noteStep + 2 : lines.length * aiStep;
      laid.push({ row, lines, h });
    }
    const typingH = this.typing ? 20 : 0;
    const total = laid.reduce((a, l) => a + l.h + 10, 0) + typingH;
    if (this.chatBack > 0 && total > this.chatTotal && this.chatTotal > 0) this.chatBack += total - this.chatTotal;
    this.chatTotal = total;
    this.chatMax = Math.max(0, total - 10 - (chatBottom - chatTop - 4));
    this.chatBack = Math.min(this.chatBack, this.chatMax);
    let y = this.chatMax > 0 ? chatBottom - total + 6 + this.chatBack : chatTop + 6;
    // ⚑ S418b — clipped at line boundaries: a line, bubble, pill or note is drawn only when the whole of it is in view
    const edgeTop = top + 1, edgeBot = chatBottom + 2;
    // ⚑ S440 — in L's own window a reply that has risen past the conversation's top is drawn and FADES under the edge (the period's
    //   scroll-edge effect), so no blank band is left where a cut row used to be skipped; nothing is ever cut at the bottom, and
    //   Second Thoughts' window keeps S418b's whole rows (Part B restyles it)
    // ⚑ S440b (coordinator, his 24 Nov rule: no text sliced at a box edge) — the fade stays, but what it fades is always WHOLE:
    //   a reply that has risen past the top keeps only its lines that are wholly in view (the topmost one under the fade), and
    //   the avatar, a greeting line, her pill or a note is drawn whole or not at all. The gap this can leave is under one line.
    let faded = false;
    const whole = (yy: number, hh: number): boolean => (own ? yy + hh > edgeTop : yy >= edgeTop) && yy + hh <= edgeBot;
    const full = (yy: number, hh: number): boolean => yy >= edgeTop && yy + hh <= edgeBot;
    for (const { row, kind, lines, h } of laid) {
      if (y + h > top - 40 && y < chatBottom + 20) {
        if (kind === 'hello') {
          if (full(y, 46)) drawLamby26(ctx, cx + 22, y + 22, 40, { state: this.lState, step: this.avatarStep, lookX: -0.6 });
          lines.forEach((l, i) => { const yy = y + 54 + i * greetStep; if (full(yy, greetStep - 2)) drawLine(ctx, l, cx, yy, GREET, OS26.winInk, greetF); });
        } else if (row && (row.who !== 'note' && (row.who !== 'ai' || h <= edgeBot - edgeTop)) && !(row.who === 'ai' ? whole(y, h) : full(y, h))) {
          // ⚑ S440 — L's words too: a reply is drawn whole or not at all (no sentence's tail left alone at the top), unless it is
          //   taller than the whole conversation (then its lines that fit, from the newest)
          // a pill, a Memory note, her unsent line or the booked pill not wholly in view: not drawn (nor pressable)
        } else if (row && row.who === 'her') {
          const bw = Math.min(cw - 30, Math.max(0, ...lines.map((l) => l.w)) + 24), bx = cx + cw - bw;
          fillRR(ctx, bx, y, bw, h, Math.min(14, h / 2), own ? OS26.winSideOn : KETTLE.mine);
          lines.forEach((l, i) => drawLine(ctx, l, bx + 12, y + 6 + i * herStep, HER_SIZE, own ? OS26.winInk : WEB.ink, herF));
        } else if (row && row.who === 'memory') {
          const M = S.memory, m = row.mem!;
          if (this.desk.skin === 'secondThoughts') breathMark(ctx, cx + 5.5, y + 6.5, 11); else assistantMark(ctx, cx, y + 1, 11, P.mark, P.markInk);
          setFont(ctx, 11); ctx.fillStyle = P.memInk;
          const lab = row.open ? M.updated : `${M.updated} ›`, lw = Math.ceil(ctx.measureText(lab).width);
          ctx.fillText(lab, cx + 15, y);
          if (row.id) push({ x: cx - 2, y: y - 4, w: lw + 24, h: row.open ? h + 4 : 21, id: row.id });
          if (row.open) {
            const kx = cx + 15, kw = cw - 15;
            edgeRR(ctx, kx - 6, y + 15, kw + 6, 3 * 14 + 4, 7, P.memEdge, P.memBox);
            const line3 = (k: string, v: string, yy: number): void => {
              setFont(ctx, 11); ctx.fillStyle = P.memKey; const kw2 = Math.ceil(ctx.measureText(`${k} · `).width);
              ctx.fillText(`${k} · `, kx, yy);
              ctx.fillStyle = P.memVal; ctx.fillText(fitTo(ctx, v, kw - kw2 - 6), kx + kw2, yy);
            };
            line3(M.memory, m.memory, y + 18); line3(M.usedFor, m.usedFor, y + 32); line3(M.sharedWith, m.sharedWith, y + 46);
          }
        } else if (row && row.who === 'unsent') {
          const lw = Math.max(0, ...lines.map((l) => l.w)), lx = cx + cw - lw;
          if (this.desk.skin === 'secondThoughts') {
            // ⚑ S441 — not the alarm's red: a quiet ring with its mark, in the window's own grey (the menace is in what it did)
            ctx.strokeStyle = P.alarm; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(lx - 10.5, y + 6.5, 5, 0, Math.PI * 2); ctx.stroke();
            px(ctx, lx - 11, y + 4, 1, 3, P.alarm); px(ctx, lx - 11, y + 8, 1, 1, P.alarm);
          } else {
            roundRect(ctx, lx - 16, y + 1, 11, 11, 5, P.alarm);
            px(ctx, lx - 11, y + 3, 1, 4, WEB.card); px(ctx, lx - 11, y + 8, 1, 2, WEB.card);
          }
          lines.forEach((l, i) => drawLine(ctx, l, lx + (lw - l.w), y + 1 + i * noteStep, 11, P.alarm, noteF));
        } else if (row && row.who === 'booked') {
          setFont(ctx, 12);
          const bw = Math.ceil(ctx.measureText(row.text).width) + 22;
          pill(ctx, cx, y, bw, 22, P.booked);
          ctx.fillStyle = P.bookedInk; ctx.fillText(row.text, cx + 11, y + 5);
        } else if (row && row.who === 'note') {
          // ⚑ S441 — a note is drawn whole or not at all, as S440b's rule says (in L's own window `whole` lets a line pass half
          //   under the top edge; Second Thoughts' notes are in L's window now, and one was sliced at the title row)
          lines.forEach((l, i) => { if (full(y + 1 + i * noteStep, noteStep - 1)) drawLine(ctx, l, cx, y + 1 + i * noteStep, 11, P.ink2, noteF); });
        } else if (row) {
          // L's words, streaming in (the line's place is kept whole from the first word: nothing below it moves)
          let budget = row.shown ?? Infinity;
          for (let i = 0; i < lines.length && budget > 0; i++) {
            const yy = y + i * aiStep;
            const used = drawLine(ctx, lines[i], cx, yy, AI_SIZE, P.ink, aiF, full(yy, aiStep - 2) ? budget : 0, !full(yy, aiStep - 2));
            budget -= used;
          }
        }
      }
      if (own && y < edgeTop && y + h > edgeTop) faded = true;
      y += h + 10;
    }
    if (this.typing) { for (let i = 0; i < 3; i++) fillRR(ctx, cx + i * 10, y + 6, 7, 7, 3.5, P.dots); }
    if (faded) { const g = ctx.createLinearGradient(0, top, 0, top + 22); g.addColorStop(0, P.ground); g.addColorStop(1, alpha(P.ground, 0)); ctx.fillStyle = g; ctx.fillRect(cx - PAD, top, cw + 2 * PAD, 22); }
  }

  // ── ⚑ S440 — the step list ──────────────────────────────────────────────────
  private drawSteps(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): number {
    const st = this.steps!; const step = lineStep(12, 1.5);
    st.rows.forEach((label, i) => {
      const yy = y + i * step, cy = yy + Math.round(step / 2) - 2;
      if (i < st.done) {
        fillRR(ctx, x, cy - 6, 12, 12, 6, OS26.lGlow);
        ctx.strokeStyle = OS26.win; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + 3, cy); ctx.lineTo(x + 5.5, cy + 2.5); ctx.lineTo(x + 9, cy - 2.5); ctx.stroke(); ctx.lineCap = 'butt';
      } else if (i === st.at) {
        // the spinner: eight marks round, one lit, stepped with Lamby's own clock
        const lit = this.avatarStep % 8;
        for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 - Math.PI / 2; fillRR(ctx, Math.round(x + 6 + Math.cos(a) * 4.5) - 1, Math.round(cy + Math.sin(a) * 4.5) - 1, 2.5, 2.5, 1.2, k === lit ? WEB.primary : alpha(OS26.winControl, 0.6)); }
      } else { ctx.strokeStyle = OS26.winEdge; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + 6, cy, 5.5, 0, Math.PI * 2); ctx.stroke(); }
      ctx.font = sans26(12, i === st.at ? 600 : 400); ctx.textBaseline = 'top';
      ctx.fillStyle = i <= st.at || i < st.done ? OS26.winInk : OS26.winInk2;
      ctx.fillText(fit26(ctx, label, w - 22), x + 20, yy + Math.round((step - textPx(12, 'e4')) / 2) - 1);
    });
    return st.rows.length * step;
  }

  // ── ⚑ S440 — L's card ────────────────────────────────────────────────────────
  private cardLayout(ctx: CanvasRenderingContext2D, w: number): { head: number; lines: { l: Line[]; soft: boolean }[]; body: number; foot: number; total: number } {
    const c = this.card!; const inner = w - 26;
    const lineF = sans26(12, 400), st = lineStep(12, 1.36);
    // ⚑ S441 (Part B) — Second Thoughts' three cards, in L's window and in L's own card style (that sameness is the point)
    if (c.kind === 'consent') {
      const rows = (c.toggles ?? []).map((t) => wrapRich(ctx, t.label, inner - 44, 12, lineF));
      const rh = rows.reduce((a, l) => a + Math.max(24, l.length * st + 8), 0), head = 38, can = 18, foot = c.add ? 40 : 24;
      return { head, lines: rows.map((l) => ({ l, soft: false })), body: can + rh, foot, total: 10 + head + can + rh + foot + 6 };
    }
    if (c.kind === 'review') {
      const st2 = lineStep(12, 1.4), rec = c.line ? wrapRich(ctx, c.line, inner, 12, lineF) : [];
      const head = 38, mid = Math.max(62, (c.rows?.length ?? 0) * 19 + 2), recH = rec.length * st2;
      return { head, lines: [{ l: rec, soft: false }], body: mid + 10 + recH, foot: 4, total: 10 + head + mid + 10 + recH + 4 + 6 };
    }
    if (c.kind === 'step') return { head: 24, lines: [], body: 0, foot: 36, total: 10 + 24 + 36 + 4 };
    let body = 0;
    const lines: { l: Line[]; soft: boolean }[] = [];
    if (c.line) { const l = wrapRich(ctx, c.line, inner, 12, lineF); lines.push({ l, soft: false }); body += l.length * st + 6; }
    for (const ln of c.lines ?? []) { const l = wrapRich(ctx, ln.text, inner, 12, lineF); lines.push({ l, soft: !!ln.soft }); body += l.length * st + (ln.soft ? 24 : 0) + (ln.link ? ln.link.height(ctx, inner + 2) + 4 : 0) + 8; }
    const head = c.kind === 'permission' ? 30 : 24;
    if (c.kind === 'present') {
      const tl = (c.lines ?? []).map((ln) => wrapRich(ctx, ln.text, inner - 96, 12, lineF));
      const tb = Math.max(56, tl.reduce((a, l) => a + l.length * st, 0));
      return { head, lines: tl.map((l) => ({ l, soft: false })), body: tb + 8, foot: 34, total: 10 + head + tb + 8 + 34 + 6 };
    }
    const foot = c.kind === 'permission' ? (c.buttons?.length ?? 0) * 34 + 2 : c.next || c.back ? 34 : 2;
    return { head, lines, body, foot, total: 10 + head + body + foot + 6 };
  }
  private cardHeight(ctx: CanvasRenderingContext2D, w: number): number { return this.cardLayout(ctx, w).total; }
  private drawCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, push: (h: Hit) => void): void {
    const c = this.card!, L = this.cardLayout(ctx, w);
    this.cardBox = { x, y, w, h };
    softShadow(ctx, { x, y, w, h }, 12, 0.6);
    edgeRR(ctx, x, y, w, h, 12, OS26.winEdge, OS26.win);
    let yy = y + 10;
    if (c.kind === 'consent' || c.kind === 'review' || c.kind === 'step') { this.drawStCard(ctx, c, L, x, y, w, h, push); return; }
    // the head: the source's tile (or Lamby for the permission), what it is, and where she is in the deck
    if (c.kind === 'permission') {
      drawLamby26(ctx, x + 22, yy + 11, 20, { state: this.lState, step: this.avatarStep });
      ctx.font = sans26(13, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk; ctx.fillText(fit26(ctx, c.head, w - 52), x + 40, yy + 4);
    } else {
      if (c.app) { ctx.save(); ctx.globalAlpha = 1; drawTileMini(ctx, c.app, x + 12, yy, 16); ctx.restore(); }
      ctx.font = sans26(c.kind === 'end' ? 14 : 12, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk;
      ctx.fillText(fit26(ctx, c.head, w - 90), x + (c.app ? 34 : 12), yy + 1);
      if (c.count) { ctx.font = sans26(11, 400); ctx.fillStyle = OS26.winInk2; const cw2 = Math.ceil(ctx.measureText(c.count).width); ctx.fillText(c.count, x + w - 12 - cw2, yy + 2); }
    }
    yy += L.head;
    const st = lineStep(12, 1.36), lineF = sans26(12, 400);
    if (c.kind === 'present') {
      // the poster (a still of the film), its words beside it, and one Play at the foot (never autoplay)
      if (c.poster) { ctx.save(); rr(ctx, x + 12, yy, 88, 50, 6); ctx.clip(); c.poster(ctx, x + 12, yy, 88, 50); ctx.restore(); }
      let ty = yy;
      L.lines.forEach((ln, i) => { const f = i === 0 ? sans26(12, 600) : lineF; ln.l.forEach((l, k) => drawLine(ctx, l, x + 108, ty + k * st, 12, i === 0 ? OS26.winInk : OS26.winInk2, f)); ty += ln.l.length * st; });
      if (c.play) {
        const fy2 = y + h - 6 - 27;
        ctx.font = sans26(12, 600);
        const lab = `▶ ${c.play}`, nw = Math.ceil(ctx.measureText(lab).width) + 30, nx = x + w - 12 - nw, on = this.hover === 'video-play';
        fillRR(ctx, nx, fy2, nw, 26, 13, WEB.primary); if (on) fillRR(ctx, nx, fy2, nw, 26, 13, alpha(OS26.win, 0.16));
        ctx.fillStyle = WEB.primaryInk; ctx.fillText(lab, nx + 15, fy2 + 6);
        push({ x: nx - 2, y: fy2 - 3, w: nw + 4, h: 32, id: 'video-play' }); this.anchor('video-play', { x: nx, y: fy2, w: nw, h: 26 });
      }
      return;
    }
    const items = [...(c.line ? [{ text: c.line } as { text: string; open?: string; soft?: string; link?: CardLink }] : []), ...(c.lines ?? [])];
    items.forEach((it, i) => {
      const lay = L.lines[i];
      const hgt = lay.l.length * st, block = hgt + (it.soft ? 24 : 0);
      if (it.open) {
        const on = this.hover === it.open;
        if (on) fillRR(ctx, x + 6, yy - 3, w - 12, block + 4, 6, OS26.winSide);
        // the line's way to its source: a hairline under it (and under its tag) and a › in the card's margin (pressable)
        px(ctx, x + 12, yy + block + 2, w - 24, 1, on ? OS26.winControl : OS26.winRule);
        ctx.font = sans26(13, 600); ctx.fillStyle = on ? OS26.winInk : OS26.winControl; ctx.fillText('›', x + w - 11, yy + Math.round((hgt - st) / 2) + 1);
        push({ x: x + 6, y: yy - 4, w: w - 12, h: block + 6, id: it.open });
      }
      lay.l.forEach((l, k) => drawLine(ctx, l, x + 12, yy + k * st, 12, c.kind === 'end' ? OS26.winInk2 : OS26.winInk, lineF));
      yy += hgt;
      if (it.soft) {
        yy += 4;
        const api: PageApi = { screen: this, control: (hh) => push(hh), anchor: (id, rr2) => this.anchor(id, rr2), pressable: true, hover: this.hover };
        this.drawOriginalTag(ctx, x + 12, yy, it.soft, api);
        yy += 20;
      }
      // ⚑ S445 — a link card under the line (Mum's course): the whole card is her press, its button drawn on it
      if (it.link) {
        yy += 4;
        const k = it.link, r = k.draw(ctx, x + 12, yy, w - 24, this.hover === k.id);
        push({ ...r.hit, id: k.id }); this.anchor(k.id, r.press);
        yy += r.hit.h;
      }
      yy += c.line && i === 0 ? 6 : 8;
    });
    // the foot: Back on the left (quiet), Next on the right (L's button, always in the same place); or the permission's three
    if (c.kind === 'permission') {
      (c.buttons ?? []).forEach((b, i) => {
        const by = y + h - 6 - L.foot + 4 + i * 34, bh = 28, on = this.hover === b.id;
        if (i === 0) { fillRR(ctx, x + 12, by, w - 24, bh, bh / 2, WEB.primary); if (on) fillRR(ctx, x + 12, by, w - 24, bh, bh / 2, alpha(OS26.win, 0.16)); }
        else edgeRR(ctx, x + 12, by, w - 24, bh, bh / 2, on ? OS26.winInk2 : OS26.winEdge, on ? OS26.winSide : OS26.win);
        ctx.font = sans26(12, 600); ctx.fillStyle = i === 0 ? WEB.primaryInk : OS26.winInk;
        const tw = Math.ceil(ctx.measureText(b.label).width); ctx.fillText(b.label, x + Math.round((w - tw) / 2), by + 7);
        push({ x: x + 12, y: by - 2, w: w - 24, h: bh + 4, id: b.id }); this.anchor(b.id, { x: x + 12, y: by, w: w - 24, h: bh });
      });
      return;
    }
    const fy = y + h - 6 - 27;
    ctx.font = sans26(12, 600);
    if (c.next) {
      const lab = `${LW.next} ›`, nw = Math.ceil(ctx.measureText(lab).width) + 30, nx = x + w - 12 - nw, on = this.hover === 'l-next';
      fillRR(ctx, nx, fy, nw, 26, 13, WEB.primary); if (on) fillRR(ctx, nx, fy, nw, 26, 13, alpha(OS26.win, 0.16));
      ctx.fillStyle = WEB.primaryInk; ctx.fillText(lab, nx + 15, fy + 6);
      push({ x: nx - 2, y: fy - 3, w: nw + 4, h: 32, id: 'l-next' }); this.anchor('l-next', { x: nx, y: fy, w: nw, h: 26 });
    }
    if (c.back) {
      const lab = `‹ ${LW.back}`, bw = Math.ceil(ctx.measureText(lab).width) + 26, bx = x + 12, on = this.hover === 'l-back';
      edgeRR(ctx, bx, fy, bw, 26, 13, on ? OS26.winInk2 : OS26.winEdge, on ? OS26.winSide : OS26.win);
      ctx.fillStyle = OS26.winInk; ctx.fillText(lab, bx + 13, fy + 6);
      push({ x: bx - 2, y: fy - 3, w: bw + 4, h: 32, id: 'l-back' });
    }
  }

  // ── ⚑ S441 — SECOND THOUGHTS' CARDS (UiB job 42 Part B): its consent card, its review, a step's card ───────────────────────────
  /** L's own card style, with its pale wash at the head and its breath circle: the consent card (switches she may press while it
   *  asks, one Add to L; once added, ticks and a quiet line), the review (the calm ring, four rows in words, a line of
   *  recommendation), and a step's card (its name, "2 of 5", Hold on · Next, Next filling as its cursor comes) */
  private drawStCard(ctx: CanvasRenderingContext2D, c: LCard, L: { head: number; lines: { l: Line[]; soft: boolean }[] }, x: number, y: number, w: number, h: number,
    push: (h: Hit) => void): void {
    const st = lineStep(12, 1.36), lineF = sans26(12, 400);
    // its wash: the wallpaper's peach, pale, fading down from the card's top edge
    ctx.save(); rr(ctx, x + 1, y + 1, w - 2, h - 2, 11); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + 40); g.addColorStop(0, alpha(WASH.peach, 0.24)); g.addColorStop(1, alpha(WASH.peach, 0));
    ctx.fillStyle = g; ctx.fillRect(x, y, w, 40);
    ctx.restore();
    let yy = y + 10;
    const head = (big: boolean): void => {
      breathMark(ctx, x + (big ? 22 : 19), yy + (big ? 13 : 8), big ? 22 : 14, this.slowStep);
      ctx.font = sans26(big ? 13 : 12, 600); ctx.textBaseline = 'top'; ctx.fillStyle = OS26.winInk;
      ctx.fillText(fit26(ctx, c.head, w - (big ? 56 : 100)), x + (big ? 40 : 32), yy + (big ? 2 : 1));
      if (big && c.sub) { ctx.font = sans26(11, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(fit26(ctx, c.sub, w - 56), x + 40, yy + 19); }
      if (!big && c.count) { ctx.font = sans26(11, 400); ctx.fillStyle = OS26.winInk2; const cw2 = Math.ceil(ctx.measureText(c.count).width); ctx.fillText(c.count, x + w - 12 - cw2, yy + 2); }
    };
    if (c.kind === 'consent') {
      head(true);
      yy += L.head;
      if (c.line) { ctx.font = sans26(11, 600); ctx.fillStyle = OS26.winInk2; ctx.fillText(c.line, x + 12, yy); }
      yy += 18;
      const n = c.toggles?.length ?? 0;
      (c.toggles ?? []).forEach((t, i) => {
        const lines = L.lines[i]?.l ?? [], rh = Math.max(24, lines.length * st + 8), id = `st-tog:${i}`, on = !!c.add && this.hover === id;
        if (on) fillRR(ctx, x + 6, yy, w - 12, rh - 1, 6, OS26.winSide);
        const ty = yy + Math.round((rh - lines.length * st) / 2) + 1;
        lines.forEach((l, k) => drawLine(ctx, l, x + 12, ty + k * st, 12, OS26.winInk, lineF));
        const sy = yy + Math.round((rh - 16) / 2);
        if (c.add) {
          // a switch, hers to press while it asks: on by default
          const sx = x + w - 12 - 30;
          fillRR(ctx, sx, sy, 30, 16, 8, t.on ? WEB.primary : OS26.winEdge);
          fillRR(ctx, t.on ? sx + 16 : sx + 2, sy + 2, 12, 12, 6, OS26.win);
          push({ x: x + 6, y: yy, w: w - 12, h: rh, id }); this.anchor(id, { x: sx, y: sy, w: 30, h: 16 });
        } else {
          // added: what it can do now, ticked (nothing on the card is pressable any more)
          const gx = x + w - 12 - 16;
          if (t.on) {
            fillRR(ctx, gx, sy, 16, 16, 8, WASH.peach);
            ctx.strokeStyle = OS26.winInk; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(gx + 4.5, sy + 8.5); ctx.lineTo(gx + 7, sy + 11); ctx.lineTo(gx + 11.5, sy + 5.5); ctx.stroke(); ctx.lineCap = 'butt';
          } else { ctx.strokeStyle = OS26.winEdge; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(gx + 8, sy + 8, 7, 0, Math.PI * 2); ctx.stroke(); }
        }
        if (i < n - 1) px(ctx, x + 12, yy + rh - 1, w - 24, 1, OS26.winRule);
        yy += rh;
      });
      if (c.add) {
        const by = y + h - 6 - 34, bh = 28, on = this.hover === 'st-consent';
        fillRR(ctx, x + 12, by, w - 24, bh, bh / 2, WEB.primary); if (on) fillRR(ctx, x + 12, by, w - 24, bh, bh / 2, alpha(OS26.win, 0.16));
        ctx.font = sans26(12, 600); ctx.fillStyle = WEB.primaryInk;
        const tw = Math.ceil(ctx.measureText(c.add).width); ctx.fillText(c.add, x + Math.round((w - tw) / 2), by + 7);
        push({ x: x + 12, y: by - 2, w: w - 24, h: bh + 4, id: 'st-consent' }); this.anchor('st-consent', { x: x + 12, y: by, w: w - 24, h: bh });
      } else if (c.done) {
        ctx.font = sans26(11, 600); ctx.fillStyle = OS26.winInk2; ctx.fillText(`✓ ${c.done}`, x + 12, y + h - 6 - 16);
      }
      return;
    }
    if (c.kind === 'review') {
      head(true);
      yy += L.head;
      // THE CALM RING (Part F item 3): a third of the way round, one calm word, no number
      const r0 = 26;
      calmRing(ctx, x + 12 + r0 + 3, yy + 31, r0, c.ringK ?? 0.38, c.ring ?? '');
      const rx = x + 12 + 2 * r0 + 20, rw = x + w - 12 - rx, n = c.rows?.length ?? 0;
      (c.rows ?? []).forEach((row, i) => {
        const ry = yy + 1 + i * 19;
        ctx.font = sans26(12, 600); ctx.fillStyle = OS26.winInk;
        const v = fit26(ctx, row.v, rw * 0.52), vw = Math.ceil(ctx.measureText(v).width);
        ctx.fillText(v, rx + rw - vw, ry);
        ctx.font = sans26(12, 400); ctx.fillStyle = OS26.winInk2; ctx.fillText(fit26(ctx, row.k, rw - vw - 10), rx, ry);
        if (i < n - 1) px(ctx, rx, ry + 17, rw, 1, OS26.winRule);
      });
      yy += Math.max(62, n * 19 + 2) + 10;
      const st2 = lineStep(12, 1.4);
      (L.lines[0]?.l ?? []).forEach((l, k) => drawLine(ctx, l, x + 12, yy + k * st2, 12, OS26.winInk, lineF));
      return;
    }
    // a step's card: its name and where it is in the list; Hold on (or Carry on) on the left, Next on the right
    head(false);
    const fy = y + h - 6 - 27;
    ctx.font = sans26(12, 600);
    if (c.hold) {
      const id = c.held ? 'st-carry' : 'st-hold', lab = c.held ? HOLD.carry : HOLD.hold, on = this.hover === id;
      const bw = Math.ceil(ctx.measureText(lab).width) + 26, bx = x + 12;
      if (c.held) { fillRR(ctx, bx, fy, bw, 26, 13, WEB.primary); if (on) fillRR(ctx, bx, fy, bw, 26, 13, alpha(OS26.win, 0.16)); ctx.fillStyle = WEB.primaryInk; }
      else { edgeRR(ctx, bx, fy, bw, 26, 13, on ? OS26.winInk2 : OS26.winEdge, on ? OS26.winSide : OS26.win); ctx.fillStyle = OS26.winInk; }
      ctx.fillText(lab, bx + 13, fy + 6);
      push({ x: bx - 2, y: fy - 3, w: bw + 4, h: 32, id }); this.anchor(id, { x: bx, y: fy, w: bw, h: 26 });
    }
    if (c.next) {
      // Next, outlined; it fills from the left as its cursor comes, for its last seconds (a "Next episode" button); never while held
      const lab = `${HOLD.next} ›`, nw = Math.ceil(ctx.measureText(lab).width) + 30, nx = x + w - 12 - nw, on = this.hover === 'st-next';
      edgeRR(ctx, nx, fy, nw, 26, 13, on ? OS26.winInk2 : OS26.winEdge, on ? OS26.winSide : OS26.win);
      ctx.fillStyle = OS26.winInk; ctx.fillText(lab, nx + 15, fy + 6);
      const k = c.held ? 0 : Math.max(0, Math.min(1, this.stepFill));
      if (k > 0) {
        ctx.save(); rr(ctx, nx, fy, nw, 26, 13); ctx.clip(); ctx.beginPath(); ctx.rect(nx, fy, Math.round(nw * k), 26); ctx.clip();
        fillRR(ctx, nx, fy, nw, 26, 13, WEB.primary); ctx.fillStyle = WEB.primaryInk; ctx.fillText(lab, nx + 15, fy + 6);
        ctx.restore();
      }
      push({ x: nx - 2, y: fy - 3, w: nw + 4, h: 32, id: 'st-next' }); this.anchor('st-next', { x: nx, y: fy, w: nw, h: 26 });
    }
  }

  // ── ⚑ S440 — the guide's balloon, in L's conversation (item 2: never a box in the corner) ─────────────────────────────────
  private guideHeight(ctx: CanvasRenderingContext2D, w: number): number {
    const g = this.guide!; const l = wrapRich(ctx, g.text, w - 52, 12, sans26(12, 400));
    return 12 + l.length * lineStep(12, 1.4) + (g.buttons.length ? 36 : 6) + 4;
  }
  private drawGuide(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, push: (h: Hit) => void): void {
    const g = this.guide!, f = sans26(12, 400), st = lineStep(12, 1.4);
    this.guideBox = { x, y, w, h };
    fillRR(ctx, x, y, w, h, 12, WEB.accentSoft);
    fillRR(ctx, x, y + 8, 3, h - 16, 1.5, OS26.lGlow);
    drawLamby26(ctx, x + 20, y + 18, 18, { state: 'rest' });
    const lines = wrapRich(ctx, g.text, w - 52, 12, f);
    lines.forEach((l, i) => drawLine(ctx, l, x + 36, y + 10 + i * st, 12, WEB.accentInk, f));
    // its ×: dismissal always works, and is logged (lambyGuide.press)
    const xo = this.hover === 'lg-x';
    fillRR(ctx, x + w - 22, y + 6, 16, 16, 5, xo ? OS26.win : alpha(OS26.win, 0.5));
    ctx.font = sans26(12, 600); ctx.fillStyle = WEB.accentInk; ctx.fillText('×', x + w - 18, y + 6);
    let bx = x + 36; const by = y + h - 32;
    g.buttons.forEach(([id, label], i) => {
      ctx.font = sans26(11, 600);
      const bw = Math.ceil(ctx.measureText(label).width) + 22, on = this.hover === id;
      if (bx + bw > x + w - 6) return;
      if (i === 0) { fillRR(ctx, bx, by, bw, 24, 12, WEB.primary); if (on) fillRR(ctx, bx, by, bw, 24, 12, alpha(OS26.win, 0.16)); }
      else edgeRR(ctx, bx, by, bw, 24, 12, on ? WEB.accentInk : OS26.lGlow, on ? OS26.win : alpha(OS26.win, 0.7));
      ctx.fillStyle = i === 0 ? WEB.primaryInk : WEB.accentInk; ctx.fillText(label, bx + 11, by + 6);
      push({ x: bx, y: by - 2, w: bw, h: 28, id });
      bx += bw + 6;
    });
    push({ x: x + w - 26, y: y + 2, w: 24, h: 24, id: 'lg-x' });
    // the balloon's body is a cover (S406 / H2): a press on it is the balloon's, never what is under it
    push({ x, y, w, h, id: 'lg-cover' });
  }

  /** ⚑ S417 — the dock: which of her apps are open (a dot), and which she can reach now */
  dockApps(): DockApp[] {
    const right = appOf(this.page?.kind ?? '');
    const skin = this.desk.skin;
    const mine: DockApp[] = APPS26.map((app) => ({ app, label: OS.apps[app], open: !this.fullOn && skin !== 'secondThoughts' && ((app === 'l' && (this.lOpen || !this.own)) || app === right), reachable: this.reach(app) }));
    const brands: DockApp[] = [];
    if (skin === 'secondThoughts' || skin === 'shepherd') brands.push({ app: 'st', label: BRAND.st.name, open: skin === 'secondThoughts', reachable: true });
    if (skin === 'shepherd') brands.push({ app: 'shepherd', label: SHEPHERD_NAME, open: true, reachable: true });
    return [...brands, ...mine];
  }
  private reach(app: Tile26): boolean {
    if (app === 'st' || app === 'shepherd') return true;
    // ⚑ S441 — L's own tile opens L's window again while Second Thoughts works (as its status item does)
    if (app === 'l' && this.desk.skin === 'secondThoughts') return true;
    if (this.desk.skin === 'secondThoughts') return false;
    if (this.fullOn || this.banner || !this.pagePressable) return false;
    if (app === 'l') return true;
    const right = appOf(this.page?.kind ?? '');
    if (app === right) return true;
    return false;
  }
  private whyNot(): string { return OS.why[this.desk.skin] ?? OS.why.l; }
  /** a dock press: it brings the app forward where she may (⚑ S440: L's own tile opens L's window), says why where she may not,
   *  and never moves the story */
  pressApp(app: Tile26): void {
    playOnce('ui_press.mp3');
    if (!this.reach(app)) { this.desk.showTip(app, this.whyNot()); this.version++; return; }
    if (app === 'l' && this.own && !this.lOpen) { this.lOpen = true; this.version++; return; }
    if (app === 'search' && this.page?.kind === 'story' && this.visitorBack && this.stack[0]?.kind === 'search') { this.back(); return; }
    this.version++;
  }

  /** the Original ✦'s tag under a message the AI changed, in this act's stage; returns its height (0: no tag) */
  drawOriginalTag(ctx: CanvasRenderingContext2D, x: number, y: number, id: string, api: PageApi): number {
    if (this.originalStage === 'gone') return 0;
    const open = this.originalOpen === id;
    const locked = this.originalStage === 'locked';
    const word = locked ? S.original.locked : open ? S.original.turnBack : S.original.told;
    ctx.font = sans26(11, 600);
    const w = Math.ceil(ctx.measureText(word).width) + 32, h = 20;
    const pid = open ? `orig-back:${id}` : `orig:${id}`, on = this.hover === pid;
    roundEdge(ctx, x, y, w, h, 10, locked ? WEB.faint : AI.edge, locked ? V3.page : on ? WEB.chipOn : AI.ground);
    if (on && !locked) edgeRR(ctx, x, y, w, h, 10, AI.ink, AI.ground);
    if (locked) padlockIcon(ctx, x + 7, y + 5, CHROME.ink); else starIcon(ctx, x + 6, y + 4, 12, AI.mark);
    ctx.fillStyle = locked ? CHROME.ink : AI.ink; ctx.fillText(word, x + 23, y + 4);
    if (!locked && this.originalStage !== 'restored') {
      api.control({ x: x - 4, y: y - 4, w: w + 8, h: h + 8, id: pid });
      this.anchor(`orig:${id}`, { x, y, w, h });
    }
    return h;
  }
  get originalShown(): boolean { return this.originalOpen !== null; }

  /** a press on the monitor: the switch, the back arrow, L's fold, its status item, Help and Memory are the screen's; the rest
   *  go to `onPress` */
  press(x: number, y: number): string | null {
    const h = [...this.controls].reverse().find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (!h) return null;
    if (h.id === 'l-voice') { this.toggleVoice(); return h.id; }
    if (h.id === 'page-back') { if (this.visitorBack && this.back()) { playOnce('ui_press.mp3'); this.onBack?.(); } return h.id; }
    if (h.id.startsWith('mem-note:')) { if (this.toggleMemory(h.id)) playOnce('ui_press.mp3'); return h.id; }
    if (h.id === 'chat-newest') { this.newest(); playOnce('ui_press.mp3'); return h.id; }
    if (h.id.startsWith('dock:')) { this.pressApp(h.id.slice(5) as Tile26); return h.id; }
    // ⚑ S440 — L folds into its status item; the status item opens it again, or (open) asks L for help; Help asks L
    if (h.id === 'l-fold') { this.lOpen = false; playOnce('ui_press.mp3'); this.version++; return h.id; }
    if (h.id === 'l-status') { playOnce('ui_press.mp3'); if (!this.lOpen) { this.lOpen = true; this.version++; } else this.onHelp?.(); return h.id; }
    if (h.id === 'l-help') { playOnce('ui_press.mp3'); this.onHelp?.(); this.version++; return h.id; }
    this.onPress?.(h.id);
    return h.id;
  }
  chatAt(x: number, y: number, _H: number): boolean { const r = this.aiStage; return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
}

/** ⚑ S417 — which of her apps a page belongs to (the dock's dot; the app she may bring forward) */
export function appOf(kind: string): App26 | null {
  if (kind === 'kettle' || kind === 'thread' || kind === 'junie' || kind === 'junieLink' || kind === 'junieInvite') return 'kettle';
  if (kind === 'inbox' || kind === 'mail') return 'lark';
  if (kind === 'search' || kind === 'story' || kind === 'lastnight') return 'search';
  if (kind === 'photos') return 'photos';
  if (kind === 'card' || kind === 'week' || kind === 'added' || kind === 'review' || kind === 'player') return 'l';
  return null;
}

/** a line that does not fit ends in an ellipsis (or, `tail`, shows its end) */
function fitTo(ctx: CanvasRenderingContext2D, text: string, w: number, tail = false): string {
  if (ctx.measureText(text).width <= w) return text;
  if (tail) { let k = 0; while (k < text.length && ctx.measureText(`…${text.slice(k)}`).width > w) k++; return `…${text.slice(k)}`; }
  let n = text.length; while (n > 0 && ctx.measureText(`${text.slice(0, n).trimEnd()}…`).width > w) n--; return `${text.slice(0, n).trimEnd()}…`;
}
function wordCount(text: string): number { return text.split(' ').filter(Boolean).length; }

// ── type with icons in it (✦ and 🔈 are drawn, not left to a font) ───────────
interface Piece { text: string; icon?: 'star' | 'speaker' }
interface Line { pieces: Piece[]; w: number }
const ICON_W = 13;
function pieceW(ctx: CanvasRenderingContext2D, p: Piece): number { return p.icon ? ICON_W : ctx.measureText(p.text).width; }
function splitIcons(word: string): Piece[] {
  const out: Piece[] = [];
  let buf = '';
  for (const ch of Array.from(word)) {
    if (ch === '✦' || ch === '🔈') { if (buf) out.push({ text: buf }); buf = ''; out.push({ text: '', icon: ch === '✦' ? 'star' : 'speaker' }); }
    else buf += ch;
  }
  if (buf) out.push({ text: buf });
  return out;
}
/** wrap text that may carry ✦ / 🔈 to `maxW` at `size` px (⚑ S440: or in a given `font`, a weight of the era's face) */
export function wrapRich(ctx: CanvasRenderingContext2D, text: string, maxW: number, size: number, font?: string): Line[] {
  if (font) { ctx.font = font; ctx.textBaseline = 'top'; } else setFont(ctx, size);
  const space = ctx.measureText(' ').width;
  const lines: Line[] = [];
  let cur: Piece[] = [], w = 0;
  for (const word of text.split(' ')) {
    const ps = splitIcons(word), ww = ps.reduce((a, p) => a + pieceW(ctx, p), 0);
    if (cur.length && w + space + ww > maxW) { lines.push({ pieces: cur, w }); cur = []; w = 0; }
    if (cur.length) { cur.push({ text: ' ' }); w += space; }
    cur.push(...ps); w += ww;
  }
  if (cur.length) lines.push({ pieces: cur, w });
  // ⚑ S440 (his 24 Nov rule: no lone word on a line) — a last line of one word takes the line above's last word with it, where that
  //   line keeps two or more and the two fit (the same number of lines: nothing below moves)
  if (lines.length >= 2) {
    const last = lines[lines.length - 1], prev = lines[lines.length - 2];
    const words = (l: Line): number => l.pieces.filter((p) => p.icon || p.text.trim()).length;
    if (words(last) === 1 && words(prev) >= 3) {
      const k = prev.pieces.length - 1, moved = prev.pieces[k];
      const nw = pieceW(ctx, moved) + space + last.w;
      if (nw <= maxW && prev.pieces[k - 1]?.text === ' ') {
        prev.pieces = prev.pieces.slice(0, k - 1); prev.w -= pieceW(ctx, moved) + space;
        last.pieces = [moved, { text: ' ' }, ...last.pieces]; last.w = nw;
      }
    }
  }
  return lines;
}
/** draw a wrapped line; ⚑ S440 — at most `words` of it (streaming), and returns how many words it drew; `skip` draws nothing */
export function drawLine(ctx: CanvasRenderingContext2D, l: Line, x: number, y: number, size: number, ink: string, font?: string, words = Infinity, skip = false): number {
  if (font) { ctx.font = font; ctx.textBaseline = 'top'; } else setFont(ctx, size);
  // (a word is what lies between two spaces: "✦." is one word of two pieces, as `wordCount` counts it)
  let cx = x, n = 0, inWord = false;
  for (const p of l.pieces) {
    const space = !p.icon && p.text.trim().length === 0;
    if (space) inWord = false;
    else if (!inWord) { if (n >= words) break; n++; inWord = true; }
    if (!skip) {
      if (p.icon === 'star') {
        if (iconLocked) { starIcon(ctx, cx + 1, y + Math.round(size * 0.05), Math.max(9, size - 2), WEB.faint); padlockIcon(ctx, cx + 7, y + Math.round(size * 0.35), lockInk); }
        else starIcon(ctx, cx + 1, y + Math.round(size * 0.05), Math.max(9, size - 2), AI.mark);
      }
      else if (p.icon === 'speaker') speakerIcon(ctx, cx + 1, y + Math.round(size * 0.1), ink, true);
      else { ctx.fillStyle = ink; ctx.fillText(p.text, cx, y); }
    }
    cx += pieceW(ctx, p);
  }
  return n;
}
/** a short text, wrapped and drawn; returns the height used */
export function drawRich(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, size: number, ink: string, lineH = Math.round(size * 1.3), maxLines = 99, font?: string): number {
  const lines = wrapRich(ctx, text, maxW, size, font).slice(0, maxLines);
  lines.forEach((l, i) => drawLine(ctx, l, x, y + i * lineH, size, ink, font));
  return lines.length * lineH;
}

// ── the small glyphs ────────────────────────────────────────────────────────
export function starIcon(ctx: CanvasRenderingContext2D, x: number, y: number, d: number, ink: string): void {
  const cx = x + d / 2, cy = y + d / 2, r = d / 2, k = r * 0.28;
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r); ctx.lineTo(cx + k, cy - k); ctx.lineTo(cx + r, cy); ctx.lineTo(cx + k, cy + k);
  ctx.lineTo(cx, cy + r); ctx.lineTo(cx - k, cy + k); ctx.lineTo(cx - r, cy); ctx.lineTo(cx - k, cy - k);
  ctx.closePath(); ctx.fill();
}
export function speakerIcon(ctx: CanvasRenderingContext2D, x: number, y: number, ink: string, waves: boolean): void {
  px(ctx, x, y + 3, 3, 4, ink);
  ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + 7, y); ctx.lineTo(x + 7, y + 10); ctx.lineTo(x + 3, y + 7); ctx.closePath(); ctx.fill();
  if (waves) { px(ctx, x + 9, y + 3, 1, 4, ink); px(ctx, x + 11, y + 1, 1, 8, ink); }
  else { px(ctx, x + 9, y + 2, 1, 1, ink); px(ctx, x + 10, y + 3, 1, 1, ink); px(ctx, x + 11, y + 4, 1, 1, ink); px(ctx, x + 11, y + 2, 1, 1, ink); px(ctx, x + 9, y + 4, 1, 1, ink); }
}
export function padlockIcon(ctx: CanvasRenderingContext2D, x: number, y: number, ink: string): void {
  px(ctx, x, y + 4, 8, 6, ink);
  px(ctx, x + 1, y, 1, 4, ink); px(ctx, x + 6, y, 1, 4, ink); px(ctx, x + 2, y, 4, 1, ink);
}
/** ⚑ S440 — a source's app tile, small, on L's card (the dock's own tile) */
function drawTileMini(ctx: CanvasRenderingContext2D, app: Tile26, x: number, y: number, d: number): void { appTile(ctx, app, x, y, d); }
/** the AI's cursor: an arrow in L's mint with a dark edge, and a ring when it presses. ⚑ S440 — L's carries a small tag with
 *  Lamby and "L" (whose pointer it is) */
function drawCursor(ctx: CanvasRenderingContext2D, x: number, y: number, pressing: boolean, label: string | null = null, W = 9999, st = false): void {
  // ⚑ S441 (Part B item 4; research §4.4) — Second Thoughts' own pointer: a soft round cursor in its wash, never L's arrow
  //   (S418's yellow arrow is in git at 63fec1e9)
  if (st) { softCursor(ctx, x, y, pressing, label, W); return; }
  const fill = st ? PLACE.sunHi : AI.primary, ink = st ? OS26.stInk : AI.primaryInk, body = st ? PLACE.sunHi : ERA4.l, edge = st ? OS26.stInk : AI.ink;
  if (label) {
    setFont(ctx, st ? 11 : 10);
    const lh = st ? 17 : 15;
    const lw = Math.ceil(ctx.measureText(label).width) + 24, lx = x + 14 + lw > W - 2 ? x - lw - 4 : x + 14;
    if (st) fillRR(ctx, lx - 1, y + 15, lw + 2, lh + 2, (lh + 2) / 2, OS26.stInk);
    pill(ctx, lx, y + 16, lw, lh, fill);
    if (st) assistantMark(ctx, lx + 2, y + 17, lh - 2, ink, fill);
    else { fillRR(ctx, lx + 2, y + 17, lh - 2, lh - 2, (lh - 2) / 2, OS26.win); drawLamby26(ctx, lx + 2 + (lh - 2) / 2, y + 17 + (lh - 2) / 2, lh - 5, { state: 'working' }); }
    ctx.fillStyle = ink; ctx.fillText(label, lx + lh + 4, y + 18);
  }
  if (pressing) { ctx.strokeStyle = st ? PLACE.sunHi : AI.mark; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke(); }
  const path = (): void => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 17); ctx.lineTo(x + 4, y + 13); ctx.lineTo(x + 7, y + 19); ctx.lineTo(x + 10, y + 18); ctx.lineTo(x + 7, y + 12); ctx.lineTo(x + 12, y + 12); ctx.closePath(); };
  path(); ctx.fillStyle = edge; ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(0.78, 0.78); ctx.translate(-x + 1.2, -y + 3); path(); ctx.fillStyle = body; ctx.fill(); ctx.restore();
}
/** the person's own words: a plain bubble (their style, not the AI's) */
export function personBubble(ctx: CanvasRenderingContext2D, x: number, y: number, maxW: number, text: string, size = 13): { w: number; h: number } {
  const lines = wrapRich(ctx, text, maxW - 20, size);
  const lh = Math.round(size * 1.3);
  const w = Math.min(maxW, Math.max(...lines.map((l) => l.w)) + 20), h = lines.length * lh + 12;
  roundEdge(ctx, x, y, w, h, 10, KETTLE.rowEdge, KETTLE.theirs);
  lines.forEach((l, i) => drawLine(ctx, l, x + 10, y + 6 + i * lh, size, KETTLE.ink));
  return { w, h };
}
export const INK = { page: V3.page, card: V3.card, edge: V3.edge, ink: V3.ink, ink2: V3.ink2, primary: V3.primary, primaryInk: V3.primaryInk,
  warm: PLACE.sun, loud: PLACE.sunHi, pink: PLACE.textileHi, sky: PLACE.sky, white: WEB.card, mint: AI.mark } as const;
