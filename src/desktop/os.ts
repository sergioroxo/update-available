import { readHold } from './readHold';
import { GuideWait } from '../narrative/guideWait';
import { xrRectsOwned, xrTarget, xrOutline, type XrRect } from '../frame/xrTargets';
import { pathTargets, drawGlow } from '../witness/pathGlow';
/** S281 — the desktop's free things: they shimmer, they never ring (the glow logic's `may`) */
/** ⚑ S339 — 2003's two icon columns (left of Restorify's window, which now sits on the right) */
const E2_COL1 = 8;
const E2_COL2 = 60;
/** ⚑ S401 (job 29 D2) — 1997's file in the tray: the status well ends this far from the right edge (it ended at 116),
 *  and the file's well sits between it and Lamby's tray (W − 108) */
const FILE_TRAY_RIGHT = 160;
/** (S404's FILE_LABEL_ROOM, the room for the words "Your file" beside the well, went with the words in S407 / 97-5) */
const FILE_TRAY_W = 46;
const GLOW_MAY = new Set(['icon-folder1997', 'icon-rootcause', 'icon-provotype', 'icon-netvision']);
import * as pc from 'playcanvas';
import polish from '../../data/strings/playtestPolish.json';
import { reducedMotion } from '../state/motion';
import { LambyGuide, type GuideInput } from '../narrative/lambyGuide';
import { drawLambyGuide, type GuideHit, type GuidePaint } from './apps/lambyGuideDraw';
import decisions from '../../data/strings/cx3b.json';
import lambyGuideCopy from '../../data/strings/lambyGuide.json';
import { gameMenuBus } from '../state/gameMenuBus';
import { registerSetupHost, type LambySetup } from './setup/setup';
/**
 * The desktop OS — phase state machine for the vertical slice:
 * warning → boot → name → desktop (mIRC → DM → log toast) → [flip happens
 * in the engine] → dossier card #1. All display text from data/strings/.
 *
 * Registers: warning/left = frame (bare); name/desktop = operable;
 * the ESC pause overlay is care infrastructure and preempts everything.
 */
import { buildStartModel } from '../witness/startModel';
import { isSpeedrun } from '../state/cut';
import { StartMenuMap } from './apps/startMenuMap';
import { mapState, beatDone, type MapState } from '../witness/map';
import { gameMenuBus as startMenuBus } from '../state/gameMenuBus';
import { meetWord } from '../room/lexicon';
import { WomensTrackApp } from './apps/womensTrack';
import lexStrings from '../../data/strings/lexicon.json';
import { ERA1, ERA1_CANVAS, RENDER_SCALE } from './theme/era1';
import { xrCanvasScale } from '../engine/screenTexture';
import * as ui from './theme/chrome';
import institutionStrings from '../../data/strings/institution.json';
import { entriesByEra, practiceOf } from '../witness/record';
import { FileWatch, FILE_ITEM } from '../witness/fileItem';
import { drawYesPoster, YES_W, YES_H } from './apps/yesPoster';
import { Web1997App } from './apps/web1997';
import browserStrings from '../../data/dialog/s1_browser.json';
import { Web2003App } from './apps/web2003';
import { TestimonyApp } from './apps/testimony';
import testimonyStrings from '../../data/dialog/s2_testimony.json';
import forumStrings from '../../data/dialog/s2_forum.json';
import ircDialog from '../../data/dialog/s1_irc.json';
import { drawPixelIcon, hasPixelIcon } from './theme/icons';
import { drawProfilePicture } from './theme/profileIcons';
import { drawRestorifyWallpaper } from './theme/restorifyWallpaper';
import { CAL_2003 } from './theme/calendar';
import { setFaceEra, withFace } from './theme/fonts';
import { IrcApp } from './apps/irc';
import { KitApp } from './apps/kit';
import kitStrings from '../../data/dialog/s1_kit.json';
import { PacketApp } from './apps/packet';
import { DiaryApp } from './apps/diary';
import { ProvotypeApp, type Provotype } from './apps/provotype';
import { UpdateApp, type UpdateKey } from './apps/update';
import { RestorifyApp } from './apps/restorify';
import { NetVisionPlayerApp } from './apps/netvision';
import { CalebThreadApp } from './apps/caleb';
import { AccountabilityApp } from './apps/accountability';
import { LambyRigFileApp } from './apps/lambyRigFile';
import { RootCauseApp } from './apps/rootCause';
import { MediaPlayerApp } from './apps/mediaPlayer';
import rootCauseStrings from '../../data/strings/rootcause.json';
// ERA 4's SHELL (S76) — the place the visor opens. See that module's header:
// this file draws it INSTEAD of a desktop from `e4` on, because E4 has none.
import { E4Shell, setE4Bridge, roomIsMounted } from './apps/space';
// ONE Lamby (see src/desktop/apps/lambyChar.ts's header — that module is the
// single definition, shared with ?lambyrig=1). His debut draws the CHARACTER,
// not the little blocky mark this file used to carry: a conductor introducing
// himself by name should be the same creature the rest of the era shows.
import { drawLambyChar, type LambyAction } from './apps/lambyChar';
import { E2_SPLASH, drawE2Splash, e2SplashVersion } from './apps/bootSplash';
import { drawLambyCartoon, e2CartoonVersion, E2_CARTOON } from './apps/lambyCartoon';
// the boot jingle hook — an unregistered name is never requested (registry law
// in that module's header), so this is silent and error-free until an asset lands
import { playOnce } from '../audio/tapeAudio';
import { GuideThread } from '../narrative/guide';
import { setPauseOS, pauseItems, pauseWords, wayBackLine } from '../narrative/pauses';
import pauseCopy from '../../data/strings/pauses.json';
import { Screensaver, SAVER_SECONDS } from './apps/screensaver';
import { StartPanel } from './apps/startPanel';   // S229 / W1-A6
import { anythingPlaying, stopOneShots, releaseBus, playLoop, stopClip, adoptOneShot } from '../audio/tapeAudio';
import { BelongingsSystem } from '../narrative/belongings';
import sendsData from '../../data/sends.json';
import { sendSummary, fillSendText } from '../narrative/sendText';
import { ledger, wipeLedger, ledgerGeneration } from '../state/ledger';
import strings from '../../data/strings/slice.json';
import reinterpStrings from '../../data/strings/reinterp.json';
import opening from '../../data/strings/opening.json';
import lambyStrings from '../../data/dialog/s2_lamby.json';
import jingleLyrics from '../../data/dialog/s2_jingle_lyrics.json';
import s4update from '../../data/dialog/s4_update.json';
import mediaStrings from '../../data/dialog/s2_media.json';
import calebStrings from '../../data/dialog/s2_caleb.json';
import pillowProvotypeData from '../../data/provotypes/pillow.json';
import originIntakeProvotypeData from '../../data/provotypes/origin_intake_e1.json';
import { Folder1997App } from './apps/folder1997';
import { CompanionApp, type CompanionStage } from './apps/companion';
import folderStrings from '../../data/strings/folder1997.json';
import { voiceHeld, filmAudible, gameAudible } from '../state/voiceHold';

/**
 * S2R.0/S2R.1 (R28-2d-i/ii): the E2 arrival sub-state machine, only
 * meaningful while desktopEra === 'e2'.
 *   'silence'    the waiting screen (felt · bare, S2R.0c) — one dim line;
 *   'osBoot'     THE LAMBYOS BOOT (Session 60) — the machine has been updated
 *                and this is where it says so, crawl + jingle hook;
 *   'lambyBoot'  the brief "Restorify — finishing installation…" beat;
 *   'lambyIntro' ⚑ LAMBY IS PRESENTED — his debut, in character, two lines;
 *   'lambyProgram' he presents RESTORIFY — so the face and the apparatus stop
 *                reading as two competing systems (Sérgio, finding A4);
 *   'active'     the ordinary era-2 desktop (icons + taskbar).
 *
 * SESSION 60, why the middle three exist. Sérgio: *"there is no boot up
 * sequence for the new version of LambyOS… we need to be presented to Lamby,
 * if not it doesn't make much connection with the overall experience. Also it
 * may create a bit of conflict with the overall Restorify system, so Lamby
 * needs to present it to us."* The era used to go silence → 1.6s of installer
 * text → a window in which a lamb was simply, unaccountably, already there.
 * The version change passed unmarked and the conductor the whole guidance
 * lineage hangs on arrived without a name.
 *
 * ASSISTANT LAW ARITHMETIC (CLAUDE.md R28 amendment 2 + the shipped cap):
 * two conduction beats, exactly two lines each — four assistant lines across
 * the whole arrival, under the ≤5-per-stage cap, and ≤2 per beat as required.
 * Dismissal works at BOTH beats and files at both; dismissing the
 * introduction skips the program beat entirely (the era does not chase).
 */
type E2Stage = 'silence' | 'post' | 'welcome' | 'splash' | 'osBoot' | 'lambyBoot' | 'lambyCartoon' | 'lambyIntro' | 'lambyProgram' | 'active';
/** S156 / R3-48 — the black beat before the splash (the POST beep and the drive), and the black
 *  beat before Lamby's panel: a 2003 machine goes dark between the things it shows you */
const E2_POST_SECONDS = 2.0;
/** ⚑ Phase 7 (his: "the song needs a fade-out, not a drop cut") — the jingle at half (S155), fading to nothing over its last seconds */
const JINGLE_VOLUME = 0.5;
/** S272 — between the filed Family Form and the placement letter: the game and the racket's turn (was the spine's
 *  RACKET_WAIT, after the journal, S268) */
const PACKET_WAIT = 60, PACKET_WAIT_SPEEDRUN = 20;
/** P8 — how long the opening's Leave waits for its second press */
const LEAVE_CONFIRM_SECONDS = 4;
/** P8 — after Rob's last line, the chat holds this long before the Family Form opens */
const FORM_AUTO_SECONDS = 3.5;
/** S280 (his: "an intermission space… I can give you a bit of time") — the room is free this long before the form opens itself */
const FORM_INTERMISSION = 60, FORM_INTERMISSION_SPEEDRUN = 25;
/** S283 — 2003: the desktop is free this long before the daily check-in comes first */
const CHECKIN_GRACE = 45, CHECKIN_GRACE_SPEEDRUN = 15;
const JINGLE_FADE_SECONDS = 3.5;
type LyricLine = { t: number; words: Array<[number, string]> };
const JINGLE_LINES = (jingleLyrics as unknown as { lines: LyricLine[] }).lines;
/** ⚑ Phase 7 — how long a new guide line stands in full above the taskbar before it folds into its well */
const GUIDE_TIP_SECONDS = 7;
/** S157 / R3-50: how long a 2003 program's loading box holds before its window */
// ⚑ S369 (UiB job 16, the reading rule) — "Loading, please wait…" under the program's name: 3.6 s (2 s + 0.4 s a word, and the
//   window's own arrival; was 1.6)
const PROGRAM_SPLASH_SECONDS = 3.6;
/** ⚑ S408 / 03-19 — the longest the 2003 update's deferral stands still while he plays (then it returns regardless) */
const DEFER_HOLD_MAX = 240;
const MEDIA_PLAYER_TITLE = 'Media Player';
const E2_LAMBY_BLACK = 0.9;
// ⚑ S369 (UiB job 16 Part B, the flow audit: "RESTORIFY IS NOW PART OF THIS COMPUTER." left 2.3 s after it was typed; it needs 4.8) —
//   the completed crawl holds the reading time of its last two lines (never under the old 2.2 s) before the installer line
const E2_BOOT_HOLD = Math.max(2.2, readHold((lambyStrings.osBootLines as string[]).slice(-6)));   // the after-run: 8.2 s of 10 — the block is read whole
const LAMBY_BOOT_HOLD = 4.4; // s — black (S156), then the "finishing installation…" line's hold (S369: 2.4 → the line's reading time + its black)
/** ⚑ S408 / 03-2 — the film dissolves into Lamby's dialog: 8 × 8 blocks in a 4 × 4 ordered (Bayer) order, PowerPoint 2003's
 *  own "Dissolve", over this many seconds in DISSOLVE_STEPS steps (so the screen re-uploads only on a step; no alpha, so no
 *  colour that is not the palette's). On the monitor's content only — the view never fades, so it is the headset's too. */
const FILM_DISSOLVE_SECONDS = 1.4;
const FILM_DISSOLVE_STEPS = 14;
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** S2R.5: s of ordinary desktop between the video beat ending and the
 *  PureMail envelope. The collapse is triggered by the apparatus's own
 *  documented failure, never by the player — the delay is only pacing.
 *  S60: 2.4 → 5.0. Caleb's toast now arrives at the END of the video rather
 *  than at the break's start (finding D17), and it needs a moment of ordinary
 *  desktop to be seen and pressed before the collapse takes the screen. */
const PUREMAIL_DELAY = 5.0;
/** s for the desktop to come back up out of the residue's fade-to-black
 *  (S60, finding F25 — the beat used to end on a hard cut to the desktop) */
const DESKTOP_RETURN_FADE = 1.8;

// The shipped opening (warning→off→boot→splash→name→desktop) is UNTOUCHED.
// Behind ?reinterp=1 the four r_* phases REPLACE it (OPENING_AND_FLOW_SPEC
// §1, O1–O3): O1 (start screen) is a DOM overlay owned by the engine while the
// monitor sits in `r_dark`; O2 boot + O3 profile/recap render on the monitor.
type Phase =
  | 'warning' | 'off' | 'boot' | 'splash' | 'name' | 'desktop' | 'left'
  | 'r_dark' | 'r_post' | 'r_boot' | 'r_splash' | 'r_profile' | 'r_recap';
type DesktopEra = 'e1' | 'e2' | 'e3' | 'e4';

const SPLASH_SECONDS = 4.6;        // hold the loading screen long enough to read
const BOOT_CPS = 0.030;            // seconds per char — slower BIOS crawl
const BOOT_HOLD = 4.8;             // hold completed BIOS so the install lines read
// ⚑ S369 — the hold now runs from the crawl's END (it ran from the boot's start, so with a 6.6 s crawl the splash came the moment
//   "You don't need to do anything." was typed: 1.0 s on screen, 6.4 s needed). Never under the old 3.2 s.
const R_BOOT_HOLD = Math.max(3.2, readHold((opening.o2_boot_lines as string[]).slice(-6)) + 0.8);   // the after-run: 7.5 s of 9.6 — the block is read whole
/** S156 (Sérgio: "we are missing the chime of the boot-up… it jumps to the profile setup"): the
 *  OS splash between the crawl and the profile, with the era's own startup chime */
const R_SPLASH_SECONDS = 4.2;
/**
 * ⚑ S472 (UiB job 44 Part D item 1; the lineage pass, RESEARCH_MOODBOARDS_1997_2003 §7 item 1; his 20 Sep "we only see the registry") —
 * A 1997 START WAS TEXT, THEN THE SPLASH, THEN THE LOG-ON. The June BIOS screen (`slice.json` boot.lines, unused since the reinterp)
 * comes back before "LambyOS — starting up", its maker renamed to LambyOS's (opening.json `o2_post_lines`): the memory count, the
 * keyboard and the modem, and the two lines that say the machine is filing before anyone types (PROFILE SERVICES … STANDBY,
 * CLASSIFICATION … STANDBY). A line a beat, then a short hold; a press (or Enter) goes straight to the LambyOS crawl, as a press there
 * skips it to the splash. The opening's Leave stays where it is on the boot screens.
 */
const R_POST_LINE_S = 0.22, R_POST_HOLD = 2.4;   // the two STANDBY lines stand ~3 s before the crawl

const WARNING_ARM_DELAY = 4; // s before CONTINUE becomes active (ethics)
// ⚑ S343 / T17 (his 8 Nov, answer 4: "the summer-weekend wait is too long because the desktop version uses the blue
//   'look behind' glow… add that same glow in VR or remove the wait") — and the 10 Oct law: no beat may wait on a look.
//   24 s → 8 s of quiet: the turn stays an invitation (the glow, the corner line), never the gate. Same in both builds.
const ESCALATION_FALLBACK = 8; // s after the hook: Rob escalates even if the player never flips (main-parity)
// display text lives in data/ — never in code (CLAUDE.md law)
const BOOT_LINES: ReadonlyArray<string> = strings.boot.lines;

interface Hit { x: number; y: number; w: number; h: number; id: string }

interface DesktopOSOptions {
  reinterp?: boolean;
}

export interface OpeningProfileSnapshot {
  active: boolean;
  stage: 'inactive' | 'boot' | 'profile' | 'recap';
  icon: string;
  chips: string[];
  goal: string;
  filed: boolean;
}

export class DesktopOS {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly reinterp: boolean;
  /** the glass has changed since its last upload (app.ts uploads and clears it) — ⚑ S406 / H4: and setting it marks the
   *  canvas to be drawn again (`needsDraw`): the canvas is painted only when it has changed, never every frame */
  get dirty(): boolean { return this._dirty; }
  set dirty(v: boolean) { this._dirty = v; if (v) this.needsDraw = true; }
  private _dirty = true;
  private needsDraw = true;
  /** ⚑ S406 / H4 — paint now if something changed since the last paint (app.ts asks this before an upload, so a change
   *  made after this frame's update is never sent as the picture from before it) */
  drawIfChanged(): void { if (this.needsDraw) this.draw(); }
  /**
   * ⚑ S437 (UiB job 41 B3) — WHAT THE LAST PAINT WAS, WHEN IT IS KNOWN TO BE THE SAME PICTURE. From 2016 on Daniel's CRT is dark
   * (the room is mounted: drawDesktop's blackout), yet every `dirty` (Lambient's balloon, a hover, each frame of the update's
   * notice) re-sent the whole 2048 × 1536 canvas, black, to a screen nobody can read. While the paint is that dark screen this is a
   * key of everything on it (the size, the review marker, the pause card, the Start ring, the headset's outline); null otherwise.
   * app.ts sends the canvas only when the key differs from the one it last sent.
   */
  paintKey: string | null = null;
  /** The pre-story setup owns this same canvas, never a second UI surface. */
  setup: LambySetup | null = null;

  private phase: Phase = 'warning';
  private t = 0;
  private phaseT = 0;
  private hits: Hit[] = [];
  private hover = '';
  /** ⚑ S207 — the era's pause (data/strings/pauses.json): open now, and which eras have had theirs */
  private pauseOpen: 'e1' | 'e2' | null = null;
  private pauseLines: string[] = [];
  private readonly pauseShown = new Set<string>();
  /** ⚑ Phase 7 — the 2003 jingle, kept so its tail can fade and its words can be drawn */
  private e2Jingle: HTMLAudioElement | null = null;
  private jingleLyricKey = '';
  /** ⚑ Phase 7 — the guide's tooltip: when its line last changed (−1: folded), and whether a press holds it up */
  private guideTipAt = -1;
  private guideTipPinned = false;
  paused = false;

  // boot
  private bootChars = 0;
  private readonly bootTotal = BOOT_LINES.reduce((n, l) => n + Math.max(l.length, 1), 0);

  // name
  private nameInput = '';
  private greeting = false;

  // reinterp opening (O2/O3, ?reinterp=1 only — see the r_* phases)
  private rBootChars = 0;
  /** ⚑ S472 — the POST's lines shown so far */
  private rPostLines = 0;
  private readonly rBootTotal = (opening.o2_boot_lines as string[])
    .reduce((n, l) => n + Math.max(l.length, 1), 0);
  private profileGroup = 0;
  private profileIcon = '';
  private profileChips: string[] = [];
  private profileGoal = ''; // '' until chosen; 'declined' files as a choice too
  private profileFiled = false;

  // desktop
  kit: KitApp | null = null;
  irc: IrcApp | null = null;
  packet: PacketApp | null = null;
  diary: DiaryApp | null = null;
  private desktopEra: DesktopEra = 'e1';
  /** the reinterpretation provotype runtime — reachable behind ?reinterp=1 only */
  provotype: ProvotypeApp | null = null;
  /** S55 — lamby_rig.exe, the Era-1 easter egg (the puppet-rigging tool,
   *  found BEFORE Lamby the character exists). E1-only, reinterp-only, never
   *  advertised. See src/desktop/apps/lambyRigFile.ts's header for the rules
   *  this field's own gating (e1DesktopIdle, below) exists to satisfy. */
  private lambyRigFile: LambyRigFileApp | null = null;
  /** S153 — ROOTCAUSE.EXE, the second file on the disk (W-L1, his pick) */
  rootCause: RootCauseApp | null = null;
  /** S157 / R3-52 — the 2003 media player Caleb's file opens in */
  mediaPlayer: MediaPlayerApp | null = null;
  /** S157 / R3-50 — a program starting: the loading box every 2003 app shows first
   *  (Sérgio: "Daily Realignment should have a loading box, like old Windows") */
  private programSplash: { title: string; t: number } | null = null;
  /** the era-update ritual (spine-armed; never player-triggered) */
  updateApp: UpdateApp | null = null;
  /** ⚑ ERA 4's SHELL (S76) — null until the era is `e4`, and from then on it is
   *  the whole of this canvas: the headset's standby field, then THE PLACE.
   *  There is no desktop underneath it (`drawDesktop` returns before any
   *  chrome), which is the era's own statement: the application layer is gone
   *  and the OS is the assistant. Published on the bridge so the room can mount
   *  this same canvas on the visor — see src/desktop/apps/space.ts. */
  e4: E4Shell | null = null;
  /** R28-2a: the Era-1 side-message guide thread (reinterp only, pre-Lamby) */
  guide: GuideThread | null = null;
  /** R28-2c: the belongings beat (T1's gathering window), reinterp only */
  belongings: BelongingsSystem | null = null;
  /** S2R.0/S2R.1: the E2 arrival sub-stage (silence → osBoot → lambyBoot →
   *  lambyIntro → lambyProgram → active) */
  private e2Stage: E2Stage = 'silence';
  private e2StageT = 0;
  /** the LambyOS 2003 crawl's typed-character counter (same grammar as the
   *  BIOS and O2 crawls above — this machine boots the way it always has, at
   *  a new version number) */
  /**
   * ⚑ S116 — the splash's own clock and its dissolve. `e2StageT` is reset when
   * the stage turns over, so the splash needs a second counter to keep
   * dissolving OVER the crawl that has already started typing underneath it.
   * That overlap is the whole of Sérgio's note: *"not skipable but we can have
   * the system appearing as the song still plays."*
   */
  private e2SplashFade = 0;
  /** ⚑ S408 / 03-2 (his headset, 20 Nov: "fade into this one instead of just being a hard cut… Lamby also appears in the
   *  first one") — the film's last frame, held, and how far it has dissolved into Lamby's dialog (s left) */
  private e2FilmLast: HTMLCanvasElement | null = null;
  private e2FilmDissolve = 0;
  private e2BootChars = 0;
  private e2BootDoneAt = Infinity; // e2StageT at which the crawl completed (typed OR click-completed)
  private readonly e2BootTotal = (lambyStrings.osBootLines as string[])
    .reduce((n, l) => n + Math.max(l.length, 1), 0);
  /** seconds since the Lamby surface currently on screen appeared — drives his
   *  appear-pop and his idle fidget. Reset when a Lamby window opens; NOT reset
   *  between his introduction and his presentation of Restorify, so the debut
   *  reads as one arrival with two things said, rather than two pop-ins. */
  private lambyPoseT = 0;
  /** S2R.3 seam (finding B8): a message has landed and has not been opened.
   *  While true, the Messenger sits on the desktop with its unread mark — the
   *  door stays there whether or not Lamby's notice was dismissed. */
  private messagePending = false;
  /** ⚑ S408 / 03-13 — the message has landed and Lamby is to say so (his one prompt; the toast only when his balloons are spent) */
  private messageOfferDue = false;
  /** ⚑ S408 / 03-19 — the 2003 update was put off: Lamby's line about what else is on the desk, and its Yes (or none) */
  private remindOfferDue: string | null = null;
  private remindOfferAct: string | undefined = undefined;
  /** ⚑ S408 / 03-19 — seconds the deferral has stood still for him (capped: the update does come back) */
  private deferHeldT = 0;
  /** ⚑ S408 / 03-19 — set by the engine: a device (the phone) is in the hand */
  heldExternal?: () => boolean;
  /** ⚑ S408 / 03-19 — set by the engine: hand him the 2003 phone (CLEAR), as the press on it does */
  onClearTake?: () => void;
  /** Lamby's notice ABOUT that message (one conduction beat, two lines, both
   *  answers work). Never open during a felt scene: it is armed only from the
   *  check-in card's own Continue press, on the ordinary desktop. */
  private messageNoticeOpen = false;
  private messageNoticeShown = false;
  /** S2R.2: the Restorify check-in window (opened by Begin, or the desktop icon) */
  restorify: RestorifyApp | null = null;
  /** S2R.4 (R28-2d-iv): Lamby's video offer — small popup, ≤2 lines + 2 chips.
   *  Provisional trigger: after the FIRST completed Restorify check-in (the
   *  FINAL trigger moves to the Caleb/S2R.3 relapse beat once that lane
   *  builds — documented in the session log, not decided here). */
  private netvisionOfferOpen = false;
  private netvisionOfferedThisSession = false;
  /** the NetVision Player itself (the New You Program video) */
  netvision: NetVisionPlayerApp | null = null;
  /** S2R.3–S2R.6 (Session 45): the Caleb thread's FELT surfaces — the
   *  messenger window, the redaction, his return, the residue commit. Lamby
   *  is never drawn inside any of them (the law is a module boundary: this
   *  object's module imports no Lamby renderer at all). */
  caleb: CalebThreadApp | null = null;
  /** every OPERABLE intrusion on that window — the accountability alert, the
   *  flag, the streak's death, the shame hold, and the PureMail collapse. */
  accountability: AccountabilityApp | null = null;
  private calebOpenedThisSession = false;
  /** when the collapse's envelope lands (Infinity = not armed) */
  private pureMailAt = Infinity;
  /** S46's WAV while it is sounding (S60). os.ts owns it so Esc/pause and
   *  Leave can reach it; null whenever nothing is playing. */
  private pureMailVoice: HTMLAudioElement | null = null;
  /** `t` at which the desktop began coming back up out of the residue's black */
  private desktopReturnAt = -1;
  /** ⚑ S164 / R3-61 — THE NOTICE RISES OUT OF THE RESIDUE'S DARK. Sérgio
   *  (2026-09-20): "didn't we make Caleb the breaking point of the narrative?
   *  then it should be in him." So after the residue the desktop does NOT come
   *  back: the monitor stays black — no icons, no taskbar, no toast — and the
   *  Service Transition notice (u3) is the next thing on it. True until the
   *  era changes (`setDesktopEra`). */
  private residueDark = false;
  /**
   * ⚑ S165 / W-E2 (a) — MINIMISED WINDOWS. Sérgio (2026-09-20): "ALL 1997/2003
   * windows get a taskbar button and a minimise box, period-true." The PROGRAM
   * windows — the channel, the wizard, the rig file, Root Cause Digger, the found
   * file, Restorify, the media player, the video — carry a `_` box
   * (`ui.windowFrame`'s `minKey`) and a taskbar button: pressed in while the
   * window is up, raised while it waits; the box or the button minimises, the
   * button (or the desktop icon) restores. Minimised = `open` false with the
   * instance kept, exactly S151's wizard, generalised. ⚑ NOT the felt windows —
   * the Messenger, the diary, the letter own the screen by the register law
   * (CLAUDE.md: felt = no mechanics) — and not the ritual's dialogs.
   */
  private minimised = new Set<string>();
  /** S281 — the ids the story waits on now (pathGlow.ts); rebuilt on every draw */
  private glowPath = new Set<string>();
  private highlightPreference = false;
  private windowOf(key: string): { open: boolean; hits?: unknown[]; restore?: () => void } | null {
    type Win = { open: boolean; hits?: unknown[]; restore?: () => void };
    switch (key) {
      case 'irc': return this.irc as unknown as Win | null;
      case 'web': return this.web as unknown as Win | null;
      case 'kit': return this.kit as unknown as Win | null;
      case 'lambyrig': return this.lambyRigFile as unknown as Win | null;
      case 'rootcause': return this.rootCause as unknown as Win | null;
      case 'restorify': return this.restorify as unknown as Win | null;
      case 'media': return this.mediaPlayer as unknown as Win | null;
      case 'netvision': return this.netvision as unknown as Win | null;
      case 'dossier': return { get open() { return false; } };   // handled by `dossierOpen` below
      default: return null;
    }
  }
  private windowOpen(key: string): boolean {
    return key === 'dossier' ? this.dossierOpen : !!this.windowOf(key)?.open;
  }
  private windowPresent(key: string): boolean {
    return key === 'dossier' ? (this.dossierOpen || this.minimised.has('dossier')) : !!this.windowOf(key);
  }
  minimiseWindow(key: string): void {
    if (!this.windowPresent(key) || !this.windowOpen(key)) return;
    if (key === 'dossier') this.dossierOpen = false;
    else {
      const w = this.windowOf(key)!;
      w.open = false;
      if (Array.isArray(w.hits)) w.hits.length = 0;   // nothing of a minimised window is aimable
    }
    this.minimised.add(key);
    this.dirty = true;
  }
  restoreWindow(key: string): void {
    this.minimised.delete(key);
    if (key === 'dossier') { this.dossierOpen = true; this.dirty = true; return; }
    const w = this.windowOf(key);
    if (!w) return;
    if (w.restore) w.restore(); else w.open = true;
    this.dirty = true;
  }
  /** the taskbar's window buttons, in a fixed order: present windows only */
  private taskbarWindows(): { key: string; label: string }[] {
    const all: { key: string; label: string }[] = [
      { key: 'kit', label: kitStrings.taskbarLabel },
      { key: 'irc', label: strings.desktop.taskbarIrc },
      { key: 'web', label: browserStrings.taskbar },
      { key: 'dossier', label: strings.desktop.taskbarDossier },
      { key: 'lambyrig', label: strings.desktop.taskbarLambyRig },
      { key: 'rootcause', label: strings.desktop.taskbarRootCause },
      { key: 'restorify', label: strings.desktop.taskbarRestorify },
      { key: 'media', label: strings.desktop.taskbarMedia },
      { key: 'netvision', label: strings.desktop.taskbarNetvision }
    ];
    // ⚑ P8 C1 (headset B: "The start menu mIRC, NetPilot was still showing there") — while the update owns the
    //   machine, the old year's windows are not on its taskbar
    if (this.updateApp) return [];
    return all.filter((w) => this.windowPresent(w.key) && (this.windowOpen(w.key) || this.minimised.has(w.key)));
  }
  /** a live send OFFER (master script §4) — icon + summons window on the desktop */
  private sendOffer: { id: string; open: boolean } | null = null;
  /** ⚑ S87 — hit rects from the last `drawSendOfferExternal` call (era3Devices.ts's
   *  workstation composite; see that method's own comment for why it exists). Kept
   *  separate from `this.hits`, which stays Daniel's own (dead, in E3) click
   *  table, so the two draw paths can never cross-hit each other. */
  private externalSendHits: Hit[] = [];
  /** ⚑ S87 — bumped whenever `sendOffer` changes, so era3Devices.ts's workstation
   *  screen knows to redraw+reupload (its dirty-upload law needs a version
   *  number, and the send offer is not on the workstation's own `graceQueueLite`
   *  clock). Static content otherwise — no per-frame animation to track. */
  private sendOfferVersion = 0;
  /** engine listens: the update restart landed — morph the space to `era` */
  onEraShift?: (era: string) => void;
  /** ⚑ S86 — engine listens: the player pressed I Agree / Install and the
   *  ascent must start NOW, so the room ages underneath them rather than after
   *  them. See UpdateApp.onInstallBegin for the whole argument. The engine
   *  decides which transitions take it; the OS only reports the press. */
  onEraRelocate?: (era: string) => void;
  /** engine listens: the player answered a summons (visit dollies the camera) */
  /** The next story action is back on Daniel's monitor. */
  onMessageReady?: () => void;
  onSendResolve?: (id: string, outcome: 'visited' | 'declined') => void;
  /** `act`: a toast that is also a door (W1-D17 — Caleb's message): a press on it does the thing it names */
  private _toast: { text: string; t: number; act?: 'message-open'; title?: string } | null = null;
  /** ⚑ W1-D17 — a door-toast is not talked over: the send offer's, the forum's and the era's own ambient toasts all
   *  wrote this one slot, and Caleb's message was gone within a second of landing (the Route sheet arrived with it —
   *  his W1-D16). Anything that clears it (null) or replaces it with another door still works. */
  /** ⚑ S390 — a toast is up (one voice at a time: the teaching TV waits for it, and a playing TV pauses for a new one) */
  get toastUp(): boolean { return !!this._toast; }
  /** ⚑ S390 — which toast is up ('' none): a NEW one is a voice arriving, even while another was showing */
  get toastKey(): string { return this._toast ? `${this._toast.title ?? ''}:${this._toast.text}` : ''; }
  private get toast(): { text: string; t: number; act?: 'message-open'; title?: string } | null { return this._toast; }
  private set toast(v: { text: string; t: number; act?: 'message-open'; title?: string } | null) {
    if (this._toast?.act && v && !v.act && this._toast.t > 0) return;
    this._toast = v;
  }
  /** ⚑ S219 / W1-B4 — LambyOS's Start menu (the taskbar's MENU), and the icons drawn this frame it lists */
  private startOpen = false;
  /** ⚑ S428 (UiB job 38 B2) — a Start menu (or Shut Down's refusal) is open on this desktop: the headset's ?debug=1 plate stands aside */
  get startMenuOpen(): boolean { return this.startOpen || this.startMap.menu || this.shutRefused; }
  private readonly startMap = new StartMenuMap();
  /** Scene position after returning from the Close; memory only, independent of its old update entry. */
  mapAtClose?: boolean;
  /** The same felt silence as the guide, without its operable/modal gates. */
  get startMapSilent(): boolean {
    return !!this.irc?.open || !!this.caleb?.open || this.residueDark || this.desktopReturnAt >= 0 || !!this.testimony?.playbackActive
      || !!this.accountability || !!this.diary?.open || !!this.packet?.open || !!this.netvision?.open || !!this.mediaPlayer?.open;
  }
  private startHits: Hit[] = [];
  private iconsDrawn: { id: string; label: string }[] = [];
  /** the desktop's own presses while the Start menu covers them, so a program entry can press its icon */
  private hitsUnderStart: Hit[] = [];
  private kitToastShown = false;
  private behindToastShown = false;
  /** ⚑ S376 (job 19 B, VISUAL_REVIEW #3) — 2003's status ("journey file migrated") is said ONCE, in an XP tray balloon
   *  above the clock, on the first calm desktop of the era (it used to be printed on a navy slab across the top) */
  private eraBalloonSaid = false;
  private behindToastAt = Infinity;
  private escalationFallbackAt = Infinity; // Rob escalates on this deadline if the player never flips
  /** ⚑ S226 / W1-C8 (cadence study 1.12, his "sounds okay") — the fallback's 24 s are counted only while the player is
   *  quiet with the channel open: a player turning slowly, or reading Rob's last line, is not left behind by a clock */
  private escalationQuietT = 0;
  private packetAfterForm = false;
  /** P8 — the opening's Leave, pressed once: a second press inside LEAVE_CONFIRM_SECONDS leaves */
  private leaveArmedAt = -Infinity;
  /** P8 — Rob has finished and the form is not filed: the Family Form opens itself at this time (the piece takes you there) */
  private formAutoAt = Infinity;
  /** P8 — the chat closes this long after Rob's last line, so Lamby can offer the intermission */
  private chatCloseAt = Infinity;
  /** S281 — the intermission is over: any desktop press opens the form until it is filed */
  formForced = false;
  /** S283 — 2003's daily check-in, the same grammar: a grace while, then whatever is pressed opens Restorify first */
  private checkinForced = false;
  private checkinWaitT = 0;
  /** S280 — is a 1997 exercise window up (the racket's Release Work or Session): the form waits for it */
  private provotypeBusy(): boolean { return !!this.provotype?.open; }
  /** ⚑ S226 — set by the frame loop each frame (engine/app.ts): false while she is turned away from the desk */
  screenFacing = true;
  private diaryPendingAt = Infinity; // soft beat between the packet and the diary
  /** S272 — the form is filed: the letter comes once the desk is quiet, after the racket or a while (packetWait) */
  private packetDueFrom = Infinity;
  private packetQuiet = 0;
  /** S306 — independent, bounded waits; no clock dirties the desktop. */
  private guideWait = new GuideWait();
  private afterGuide(key: string, action: () => void): void {
    this.guideWait.run(key, this.reinterp && this.lambyGuide.active, action);
  }
  private guideReady(key: string): boolean {
    return this.guideWait.ready(key, this.reinterp && this.lambyGuide.active);
  }
  private diaryPendingFromForm = false;
  /** ⚑ S208 / A4 (REVIEW_ROUND_5, ERA97-02) — the Family Form has been opened (finished or abandoned: both count —
   *  dismissal always works). The diary waits for it, so the MAIN beat can never be skipped past and lost. */
  /** S209 / B18 — the ad waits on the desktop after a dismissed alert */
  private netvisionIcon = false;
  /** ⚑ S209 / P7-47 — each update's own Word of the Day (data/strings/lexicon.json wotdApps): once per era, on a quiet
   *  desktop after the pause; the word is met (ledger.lexicon) and the Lexicon will turn it over at the Close */
  private wotdOpen: 'e1' | 'e2' | null = null;
  /** ⚑ S220 — Shut Down… refused (his, 2026-10-08): the machine will not let you go; the frame's Leave always does */
  private shutRefused = false;
  private wotdShown = new Set<string>();
  private modalCalm = 0;
  private pendingUpdate: UpdateKey | null = null;
  /** ⚑ S229 / W1-A6 — "what you can do here": the era's own card, once per era, 1997 and 2003 on this canvas
   *  (2016's lives on Vera's workstation, 2026's in the browser). Under every window; closes with its own box. */
  private startPanels: { e1: StartPanel; e2: StartPanel } = {
    e1: new StartPanel('e1', (k) => beatDone(k, this)),
    e2: new StartPanel('e2', (k) => beatDone(k, this))
  };
  private diaryAfterForm = false;
  /** engine reads this to creep the cold (witness) side into peripheral vision */
  hasUnseenWitness = false;
  dossierUnlocked = false;
  private dossierOpen = false;
  /** ⚑ S183f / R5-04 — 2003's "Your file (read only)" (drawYourFile) */
  private yourFileOpen = false;
  /** ⚑ S274 — the "1997" folder (felt; DESIGN_MISSING_YEARS §2a) and its unread pip, set when Caleb's song arrives */
  folder1997: Folder1997App | null = null;
  private folder1997Unread = false;
  /** S274 — he has opened it himself (S275's third leaving act reads this) */
  folder1997Seen = false;
  /** ⚑ S275 — the pocket pet (companion.ts): one per visit, its LCD shared with the keychain on the 2003 desk */
  readonly companion = new CompanionApp({
    mood: () => {
      const last = [...ledger.checkins].reverse().find((ch) => !ch.id.startsWith('e3'))?.id ?? '';
      return last === 'struggling' ? 'sad' : last === 'tired' ? 'sterile' : last === 'idontknow' || last === 'reminder' ? 'clinical' : 'cheerful';
    },
    fed: () => ledger.checkins.some((ch) => !ch.id.startsWith('e3')),
    stage: () => this.companionStage(),
    streakDays: () => 412
  });
  private companionBroke = false;
  /** ⚑ S275 — the three leaving acts (DESIGN_MISSING_YEARS §11): the evening check-in, the reminder left waiting */
  private eveningCheckin: 'none' | 'due' | 'done' = 'none';
  private restorifyReminder = false;
  private companionStill = false;
  /** alive until Caleb's commit-press; broken through the intervention; still once it has collapsed */
  companionStage(): CompanionStage {
    const p = this.caleb?.phase;
    if (p === 'sealed' || p === 'restoring' || p === 'returning') this.companionBroke = true;
    if (p === 'answer' || p === 'done') this.companionStill = true;
    return this.companionStill ? 'still' : this.companionBroke ? 'broken' : 'alive';
  }
  openCompanion(): void {
    if (this.desktopEra !== 'e2' || this.caleb?.open) return;   // never over the felt thread
    if (this.restorify) this.restorify.open = false;   // one window at a time: the pet stands alone on the desk
    // ⚑ S286 (headset B: "the companion appears out of the blue… then it disappeared") — it came out of Restorify, so
    //   closing it goes back into Restorify: a window you opened from somewhere returns you there
    // ⚑ S408 / 03-5 — and if he opened it from the check-in's answer, what he comes back to is the day's Today
    this.companion.onClose = () => { if (this.restorify && this.desktopEra === 'e2' && !this.caleb?.open) this.restorify.returnFromCompanion(); this.dirty = true; };
    this.companion.open = true; this.dirty = true;
  }
  private yourFilePage: 'record' | 'conduct' = 'record';
  /** ⚑ Phase 7 — the map's ○ beat: the folder has been opened once (menu state, never filed) */
  yourFileSeen = false;
  /** ⚑ S401 (UiB job 29 D2) — the person's file on the screen: its count and its light (src/witness/fileItem.ts) */
  readonly fileWatch = new FileWatch();
  /** ⚑ S404 — how far from the right edge 1997's file begins (the well and its words; drawFileTray measures it) */
  private fileTrayRight = FILE_TRAY_RIGHT;
  /** ⚑ S407 (97-5) — the tray's well as last drawn, and whether the pointer (or the headset's ray) rests on it: its tooltip */
  private fileTrayRect: { x: number; y: number; w: number; h: number } | null = null;
  private fileTrayHover = false;
  /** ⚑ S407 (97-14) — the shut diary whose collapse song is still dying, and whether the update's cascade has been up since */
  private collapseSong: DiaryApp | null = null;
  private collapseSawCascade = false;
  /** ⚑ S190 — the 1997 browser: the search, between the dial-up and the channel */
  web: Web1997App | null = null;
  /** ⚑ S191 — 2003's forum: recommended after the first check-in; opened from its desktop icon */
  forum: Web2003App | null = null;
  /** ⚑ S408 / 03-11 — the women's track, one page: what the women's-group task opens in 2003 */
  womensTrack: WomensTrackApp | null = null;
  private forumRecommended = false;
  private lambyWaitShown = false;
  /** ⚑ S194 — seconds since the last press on the desktop (the helpers wait for quiet) */
  /** Reinterp-only shared guide. Surface adapters report real silence/voice gates. */
  lambyGuide = this.makeLambyGuide();
  private guideLedger = ledgerGeneration;
  lambyGuidePaint: GuidePaint = { rings: [], balloon: false };
  guideIdleScale: () => number = () => 1;
  /** ⚑ S428 (UiB job 38 B3/B4) — a surface the OS does not own (2016's workstation) may also say that its button answers when asked
   *  (`askOnly`), and name its own step for the guide (`beat`: the step's id and the line an asked answer says) */
  guideExternal: (() => { silent: boolean; voice: boolean; askOnly?: boolean; beat?: { id: string; label: string; hint: string }; ring?: string[]; ringHere?: string }) | null = null;
  onGuidePress: ((id: string) => void) | null = null;
  onGuideFocus: ((id: string) => void) | null = null;
  onGuideMove: ((target: string) => void) | null = null;
  /** ⚑ S390 — Lamby's offer to take a stalled visitor back to the teaching TV: the engine says when and in what words
   *  (`tvOffer`, undefined when there is nothing to offer) and performs the Yes (`onGuideTv`: the conducted turn) */
  tvOffer: (() => string | undefined) | null = null;
  /** ⚑ S392 — Lamby's call while the piece takes the visitor to the teaching TV (src/room/teachingTv.ts TvHost.call) */
  tvCall: (() => string | undefined) | null = null;
  onGuideTv: (() => void) | null = null;
  /** ⚑ S407 (97-8) — 1997's "Did you know" and the Lamby set (app.ts): its button brings the set (true: it is coming), the
   *  set is lit once named, and the card leaves it out once it is lit */
  onPauseTv: (() => boolean) | null = null;
  pauseTvShown: (() => void) | null = null;
  tvLit: (() => boolean) | null = null;
  /** the pause card lists the set this time (its button is drawn) */
  private pauseTv = false;
  /** ⚑ S407 (97-19) — 2003's arrival is over (the set behind the seat may be pressed from here) */
  get e2Arrived(): boolean { return this.desktopEra === 'e2' && this.e2Stage === 'active'; }
  private makeLambyGuide(): LambyGuide {
    return new LambyGuide({
      log: (outcome, beat, countDismissal, acknowledged) => {
        if (beat === 'personalise' && this.restorify) this.restorify.offerPending = false;
        if (countDismissal) ledger.assistant.dismissals++;
        const line = acknowledged ? lambyGuideCopy.witness.acknowledged : outcome === 'let-go' ? lambyGuideCopy.witness.letGo : lambyGuideCopy.witness[outcome];
        this.fileLambyRecord(outcome, `guide:${beat}`, line.replace('{beat}', beat));
      },
      act: (act) => this.performGuideAct(act)
    });
  }
  /** Only navigational acts are allowed. This list deliberately excludes every answer/release/take. */
  private performGuideAct(act: string): void {
    // ⚑ S424 (UiB job 35 Part D, Act I beat 5) — the Lamby set's own call is said OVER the floor its moment holds (the TV's
    //   voice hold): its yes must reach the set. It was swallowed here by that same hold, and S394's call brought the set
    //   anyway after its hold, so nobody saw the press fail; 2016's offer brings nothing unasked, so the yes has to work.
    if (act === 'open:tv') { this.onGuideTv?.(); return; }   // S390: take me to the TV (it does not start itself)
    if (this.guideSilence.silent || this.guideSilence.voice) return;
    if (act === 'open:personalise') { this.openRestorify(); this.restorify?.showPersonalise(); return; }
    if (act === 'open:rootcause') { this.openRootCause(); return; }
    if (act === 'open:harbor') { this.recommendForum(true); this.openForum(); this.forum?.showThread(); return; }   // S345
    if (act === 'open:messenger') { this.messageOfferDue = false; this.fileLambyRecord('begun', 'message-notice', lambyStrings.witness.messageOpened); this.openMessenger(); return; }   // S408 / 03-13
    if (act === 'take:clear') { this.onClearTake?.(); return; }   // S408 / 03-19
    if (act === 'open:form') { this.openProvotype(originIntakeProvotypeData as unknown as Provotype); return; }
    // ⚑ S362 / H33 — the other answer of Lamby's "Release Work or the Family Form": the racket exercise, the way the room's racket opens it
    if (act === 'open:releasework') { this.openProvotype(pillowProvotypeData as unknown as Provotype); return; }
    if (act.startsWith('focus:')) { this.onGuideFocus?.(act.slice(6)); return; }
    if (act.startsWith('move:')) { this.onGuideMove?.(act.slice(5)); return; }
    if (this.desktopEra === 'e3' || this.desktopEra === 'e4') { this.onGuidePress?.(act.slice(6)); return; }
    const allowed = ['icon-a', 'web-join', 'icon-restorify', 'icon-story', 'icon-send', 'start-menu', 'done', 'play', 'connect',
      'file-tray', 'icon-your-file'];   // S401: the file (navigation: it opens, read only)
    const id = act.slice(6);
    if (!act.startsWith('press:') || !allowed.includes(id)) return;
    const hit = this.guideTargets().find(h => h.id === id);
    if (hit) this.handleClick(hit.x + hit.w / 2, hit.y + hit.h / 2);
  }
  guideTargets(): GuideHit[] {
    const children = [this.kit, this.web, this.irc, this.testimony];
    return [...this.hits.filter(h => !h.id.startsWith('lg-')), ...children.flatMap(w => {
      const v = w as unknown as { open: boolean; hits?: GuideHit[]; replyRects?: GuideHit[] } | null;
      return v?.open ? [...(v.hits ?? []), ...(v.replyRects ?? [])] : [];
    })];
  }
  get guideSilence(): { silent: boolean; voice: boolean; askOnly: boolean } {
    const external = this.guideExternal?.();
    const own = !this.reinterp || this.phase !== 'desktop' || this.paused || gameMenuBus.isOpen || !!this.setup?.open
        || !!this.caleb?.open || this.residueDark || this.desktopReturnAt >= 0 || !!this.testimony?.playbackActive
        || !!this.irc?.open || !!this.provotype?.open || !!this.diary?.open || !!this.packet?.open || this.dossierOpen || !!this.accountability || this.yesOpen || !!this.pauseOpen
        || !!this.updateApp?.visible || !!this.sendOffer?.open || !!this.saver || this.startOpen || !!this.wotdOpen
        || this.shutRefused || this.startMap.active || !!this.netvision?.open || !!this.mediaPlayer?.open
        || (this.desktopEra === 'e2' && this.e2Stage !== 'active');
    return {
      silent: own || !!external?.silent,
      // ⚑ S428 — the surface answers its button even where it says nothing unasked (only while the OS itself is not silent)
      askOnly: !own && !!external?.askOnly,
      voice: this.otherVoices
        || (this.desktopEra === 'e1' && !this.lambyGuide.hasStep && !!this.guide?.activeText && (this.guideTipAt >= 0 || this.guideTipPinned))
    };
  }
  /** ⚑ S369 / F15 — every voice but the 1997 side-line's own: the taskbar line was silenced by its OWN tooltip (it counts itself as a
   *  voice so Lamby waits for it), so it was never drawn while new — the flow audit found all six 1997 side-lines active and unseen */
  private get otherVoices(): boolean {
    return !!this.restorify?.open || !!this.toast || this.lambyOnScreen || this.readAloudPlaying || !!this.guideExternal?.()?.voice
      || voiceHeld();   // S390: the teaching TV's conducted tape holds the floor
  }
  /** ⚑ S428 (UiB job 38 B4) — the map the guide reads: the OS's, or, where a surface names its own step (2016's chain), that step as
   *  the current beat (its id keys the guide's tips; its hint is what an asked answer says) */
  private guideMap(): Pick<MapState, 'current' | 'quiet'> {
    const m = mapState(this), b = this.guideExternal?.()?.beat;
    if (!b) return m;
    return { current: { era: m.current?.era ?? this.desktopEra, beat: { ...(m.current?.beat ?? { done: '' }), id: b.id, label: b.label, hint: b.hint } }, quiet: m.quiet };
  }
  private updateLambyGuide(dt: number): void {
    if (!this.reinterp) return;
    if (this.guideLedger !== ledgerGeneration) { this.lambyGuide = this.makeLambyGuide(); this.guideLedger = ledgerGeneration; }
    const before = this.lambyGuide.version;
    const input: GuideInput = { era: this.desktopEra, map: this.guideMap(), ...this.guideSilence,
      // ⚑ S272 (his 31 Oct: 2003's "cascade of events is bizarre because it all at the same time") — Lamby no longer
      //   offers his own personalisation over the story's request; it is a button beside the streak (Restorify)
      personaliseOffer: undefined,
      deferredUpdate: this.desktopEra === 'e1' && !!this.updateApp?.deferred,
      formAvailable: this.formAvailable, formForced: this.formForced, formOpened: !!this.provotype?.open || ledger.provotypes.some(p => p.id === 'origin_intake_e1'),
      formFiled: !this.provotype?.open && ledger.provotypes.some(p => p.id === 'origin_intake_e1'), rootOpened: ledger.records.includes('rootcause-opened'),
      racketDone: ledger.provotypes.some(p => p.id === 'pillow'),   // S362 / H33
      robDone: this.desktopEra === 'e1' && this.formAvailable && !this.irc?.open,   // S343 / T16
      fillText: (t) => fillSendText(t, this.sendOffer?.id),
      harborDue: this.desktopEra === 'e2' && ledger.records.includes('testimony-online') && !ledger.records.includes('forum-posted') && !this.forum?.open,   // S345
      tvOffer: this.tvOffer?.() ?? undefined,   // S390
      tvCall: this.tvCall?.() ?? undefined,   // S392: the TV's call (the moment is taking the visitor there)
      ...this.fileOffer(),   // S401: Lamby's one pointer per era at the person's file
      messageDue: this.messageOfferDue && this.messagePending && !this.caleb ? lambyGuideCopy.message.text : undefined,   // S408 / 03-13
      remindDue: this.remindOfferDue && this.updateApp?.deferred ? this.remindOfferDue : undefined, remindAct: this.remindOfferAct,   // S408 / 03-19
      idleScale: this.guideIdleScale(), reducedMotion: reducedMotion(), startTarget: 'start-menu',
      ring: this.guideExternal?.()?.ring, ringHere: this.guideExternal?.()?.ringHere };   // ⚑ S438 (UiB job 41 B8b, B10): 2016's chain names the press on her phone the guide may ring
    this.lambyGuide.tick(dt, input);
    // ⚑ S283 (headset B: "I pressed show me, and it didn't show me because the NetPilot window is closed, so it needs to
    //   show me to open the NetPilot and then take me there") — Lamby is pointing at something on a window that is
    //   shut or minimised: open that window first, then the ring has something to land on
    const v = this.lambyGuide.view;
    if (v.rung === 'show' && v.targets.length && !v.targets.some((t) => this.hits.some((h) => h.id === t))) {
      const owner = v.targets.some((t) => t.startsWith('web-')) ? 'web' : v.targets.some((t) => t.startsWith('reply:')) ? 'irc' : null;
      if (owner && this.windowPresent(owner) && !this.windowOpen(owner)) this.restoreWindow(owner);
    }
    if (before !== this.lambyGuide.version) { this.dirty = true; if (this.e4) this.e4.browser.version++; }
  }
  /**
   * ⚑ S401 (UiB job 29 D2) — LAMBY POINTS AT THE FILE, once per era, as the helper who is also the system ("I've kept
   * everything for you"). Offered only once the era's file holds something to show (three entries) and only on a stall
   * (src/narrative/lambyGuide.ts `file`); inside the era's cap, never in felt or respite (the guide's own gates), and
   * dismissal is logged. Where the item is: 1997 the tray, 2003 the icon, 2016 the account button on the workstation's
   * taskbar, 2026 Memory on GraceOS's taskbar (the last two press through the engine, as their other guide targets do).
   */
  private fileOffer(): { fileOffer?: string; fileTarget?: string } {
    const era = this.desktopEra;
    const target = era === 'e1' ? 'file-tray' : era === 'e2' ? 'icon-your-file' : era === 'e3' ? 'account-activity' : 'mem-open';
    let n: number;
    if (era === 'e1' || era === 'e2') n = this.fileWatch.count;
    else n = entriesByEra()[era].length;
    return n >= 3 ? { fileOffer: FILE_ITEM[era].lamby, fileTarget: target } : {};
  }
  idleSeconds = 0;
  /** ⚑ S208 — the era's own screensaver (1997 the starfield, then the kit's WALK ON; 2003 Restorify's flock), after
   *  SAVER_SECONDS of quiet on an idle desktop with nothing playing */
  saver: Screensaver | null = null;
  private joinChannel: () => void = () => {};
  /** ⚑ S186 — the image Rob sent over DCC, open in its viewer (owns the screen until closed) */
  private yesOpen = false;
  private yesArt: HTMLCanvasElement | null = null;
  /** engine listens: pulse the flip affordance when the hook lands */
  onFlipReady?: () => void;
  /** engine listens: user chose LEAVE */
  onLeave?: () => void;
  /** engine listens: hide the physical floppy once it is in the drive */
  onKitInserted?: () => void;
  /** S151 — the Un-Walk's pray step presses play on Tape A (app.ts owns the boombox) */
  openTapePlayer(): boolean {
    if (!this.reinterp || this.desktopEra !== 'e1' || this.startMapSilent || mapState(this).quiet) return false;
    this.startOpen = false; this.startMap.openTapes(); this.dirty = true; return true;
  }
  onPlayTape?: () => void;
  onFitIn?: () => void;
  /** …and Amen before the end takes it off */
  onStopTape?: () => void;
  /** S151 — what the boombox is doing, for the prayer's words (app.ts) */
  tapeProbe?: () => { inserted: string | null; playing: boolean; elapsed: number };
  /** engine listens: mirror O3's live selections onto the rear cork/record plane */
  onOpeningProfileChange?: (snapshot: OpeningProfileSnapshot) => void;
  /** engine listens: a soft full-frame glitch — warm for the person's breakout */
  onGlitch?: (kind: 'person' | 'system') => void;

  constructor(options: DesktopOSOptions = {}) {
    this.reinterp = options.reinterp === true;
    setPauseOS(this);   // S207 — the pauses read the same map from every era's surface
    this.canvas = document.createElement('canvas');
    this.canvas.width = ERA1_CANVAS.width * RENDER_SCALE;
    this.canvas.height = ERA1_CANVAS.height * RENDER_SCALE;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    if (this.reinterp) registerSetupHost(this);
    this.ctx.scale(RENDER_SCALE, RENDER_SCALE); // all layout stays logical
    // reinterp replaces the shipped opening: the monitor waits dark (O1 lives
    // as the engine's DOM overlay) until beginReinterpOpening() lights the boot.
    if (this.reinterp) {
      this.phase = 'r_dark';
      // ⚑ S77 — THE RECORD HOLDS A NAME FROM THE FIRST FRAME, and this is a
      // BUG FIX, not tidying. `beginReinterpOpening` prefills it ("they already
      // know your name" — there is no typed name in this branch), but a review
      // jump (`?era=4`, `?flat=1`, any debug-panel landing) never runs the
      // opening, so the ledger sat on its display placeholder `—`. Era 4's
      // deadname beat reads the name from `ledger.name` and from nowhere else,
      // by design — so in exactly the state Sérgio reviews in, the era's
      // highest-risk line rendered as "…still lists you as —." Found by looking
      // at the frame. Setting it here makes it true of any reinterp session
      // however it was entered; `beginReinterpOpening` still sets the same value
      // and is now a no-op restatement rather than the only source.
      ledger.name = opening.o3_prefilled_name;
      this.guide = new GuideThread(this);
      this.belongings = new BelongingsSystem();
      // S76 — the room reads the era's shell and the last ritual through here.
      // Lazy by construction: app.ts builds era3Devices BEFORE the OS.
      setE4Bridge({
        canvas: () => this.canvas,
        update: () => this.updateApp,
        shell: () => this.e4,
        armFinal: () => this.armUpdate('u4'),
        // ⚑ S87 — the era-3 send offer's own workstation composite; see
        // `drawSendOfferExternal`'s comment and the blackout condition above.
        sendOfferActive: () => this.sendOfferActive,
        sendOfferVersion: () => this.sendOfferVersionNum,
        drawSendOfferExternal: (ctx) => this.drawSendOfferExternal(ctx),
        handleSendOfferExternalClick: (x, y) => this.handleSendOfferExternalClick(x, y)
      });
    }
  }

  /** the current desktop era — read by the guide-thread conditions */
  get assistantReady(): boolean { return this.desktopEra === 'e2' && this.e2Stage === 'active'; }

  get era(): DesktopEra {
    return this.desktopEra;
  }

  get inDesktop(): boolean {
    return this.phase === 'desktop';
  }

  /**
   * True while a phase is capturing typed characters (name entry / IRC). The
   * engine consults this so browser CAMERA shortcuts (R/F, §0-REV-5) never
   * steal a letter from the typing hand. The reinterp opening (O1–O3) captures
   * no text — every choice is a click — so shortcuts are free there.
   */
  get isCapturingText(): boolean {
    // only the name entry types now — the IRC is lurk-only/press-only, so the
    // camera shortcuts (R/F) stay free while it's open (main-parity)
    if (this.phase === 'name' && !this.greeting) return true;
    return false;
  }

  /** O1→O2: the engine's start screen calls this on Continue (flat calls it at
   *  start, having no O1 overlay). Lights the LambyOS boot on the monitor. */
  beginReinterpOpening(): void {
    if (!this.reinterp || this.phase !== 'r_dark') return;
    ledger.name = opening.o3_prefilled_name; // "they already know your name"
    this.rPostLines = 0;
    this.setPhase('r_post');   // S472: the BIOS screen first, then the LambyOS crawl
    playOnce('startup_1997.mp3'); // T33: heard with the first LambyOS screen
    // (S156: the machine's own start is heard EARLIER now — app.ts plays it during the
    //  descent, "as we travel", so the crawl arrives on a machine already running)
  }

  /** S156 — the splash: the OS's mark, the loading bands, and the startup chime (ours) */
  private startReinterpSplash(): void {
    if (this.phase !== 'r_boot') return;
    this.setPhase('r_splash');
  }

  /** R3-13 — the Family Form exists once Rob has said "i spoke with your mother"
   *  (irc.ts files the turn's `record`); read by the desktop icon, the wizard's
   *  fourth step and the guide's `form` message */
  get formAvailable(): boolean {
    // ⚑ S272 (his 31 Oct, superseding S268's journal-first order) — the form comes straight after Rob's call to your
    //   mother: you answer it, THEN the placement is drawn up from it and you sign, and the journal is the last thing
    return ledger.records.includes('rob-spoke-mother');
  }
  /** S272 — Rob has finished: the Family Form is what 1997 waits on (the letter is drawn up from it) */
  get formDue(): boolean { return this.packetAfterForm; }

  /** S1.0 power-on beat: the machine waits dark until the player acts */
  get isOff(): boolean {
    return this.phase === 'off';
  }

  /** S145 — the player has left (the menu's Leave); the frame's helper stays down */
  get hasLeft(): boolean {
    return this.phase === 'left';
  }

  powerOn(): void {
    if (this.phase === 'off') this.setPhase('boot');
  }

  /** S1.2 — the disk goes in (3D floppy click, or the A:\ icon) */
  insertKit(): void {
    if (this.phase !== 'desktop') return;
    // S151: the wizard keeps its state — the A:\ icon and the taskbar button
    // bring it back where it was (W-E2 for this window; Cancel minimises)
    if (this.kit) { this.kit.restore(); this.minimised.delete('kit'); this.dirty = true; return; }
    this.kit = new KitApp();
    if (this.reinterp) {
      this.kit.minimiseLabel = pauseCopy.returnCues.minimise;
      this.kit.setupBackLabel = pauseCopy.returnCues.kitSetupBack;
    }
    this.toast = null;
    playOnce('floppy_1997.mp3');   // S141: the disk goes in, the drive reads it
    if (!ledger.records.includes('kit-inserted')) ledger.records.push('kit-inserted');
    if (this.reinterp && !ledger.records.includes('rootcause-installed')) ledger.records.push('rootcause-installed');
    this.onKitInserted?.();
    // S151 — the programme's steps reach into the room and the desktop
    this.kit.onCancel = () => this.minimiseWindow('kit');   // W1-C3: Cancel is the minimise box, with its taskbar button
    this.kit.onPlayTape = () => this.onPlayTape?.();
    this.kit.onStopTape = () => this.onStopTape?.();
    this.kit.tapeProbe = () => this.tapeProbe?.() ?? { inserted: null, playing: false, elapsed: 0 };
    this.kit.formAvailable = () => this.formAvailable;
    this.kit.diaryAvailable = () => this.diary !== null || ledger.records.includes('enrollment-acknowledged');
    this.kit.onOpenForm = () => this.openProvotype(originIntakeProvotypeData as unknown as Provotype);
    this.kit.onOpenDiary = () => { if (!this.diary) this.openDiary(); };
    // R3-24: the dial-up is heard as the connecting page opens, not after it
    this.kit.onDial = () => playOnce('dialup_1997.mp3');
    this.kit.onConnect = () => {
      // S1.4 — online. ⚑ S190: the browser opens first — the search is how he finds the channel
      //   (Phase 5; data/dialog/s1_browser.json); the channel opens from any page's Join
      if (!ledger.records.includes('went-online')) ledger.records.push('went-online');
      this.web = new Web1997App();
      this.web.onClose = () => this.minimiseWindow('web');
      this.web.onRootCause = () => this.openRootCause();
      this.web.onFitIn = () => this.onFitIn?.();
      // ⚑ S479 (job 44 Part D item 10) — the anonymous mailer's press is filed
      this.web.onMailer = () => { if (!ledger.records.includes('mailer-anonymous')) ledger.records.push('mailer-anonymous'); this.dirty = true; };
      // ⚑ S479 (item 11) / S490 (job 45 Part B) — the camp's TV spot: the movie, played and paused from its box and the plugin's bar
      this.web.onSpot = (play) => { this.spotPress(play); this.dirty = true; };
      this.web.onSearch = () => { if (!ledger.records.includes('search-1997')) ledger.records.push('search-1997'); this.dirty = true; };
      this.web.onJoin = () => { this.minimiseWindow('web'); this.joinChannel(); this.dirty = true; };
      this.dirty = true;
    };
    this.joinChannel = () => {
      if (this.irc) { this.restoreWindow('irc'); return; }
      if (!ledger.records.includes('channel-joined')) ledger.records.push('channel-joined');
      this.irc = new IrcApp();
      this.irc.onClose = () => this.minimiseWindow('irc');
      this.irc.onLine = () => playOnce('irc_1997.mp3');
      this.irc.onImage = () => { this.yesOpen = true; this.dirty = true; };
      this.irc.onHooked = () => {
        this.afterGuide('log-toast', () => { this.toast = { text: strings.desktop.logToast, t: 10 }; this.dirty = true; });
        // ⚑ S401 (UiB job 29 D1) — the visit sends nobody behind the seat: no creep, no "Record filed." toast, no glow
        //   on the turn control. Rob escalates on the quiet fallback below. (The old build keeps its nudges.)
        if (!this.reinterp) {
          this.hasUnseenWitness = true; // the cold side begins to creep in
          this.behindToastAt = this.t + 11; // a beat later: a reason to look back
          this.onFlipReady?.();
        }
        // the flip EARNS the escalation (main's resolved design): Rob only
        // pushes the residential program after you've turned and witnessed the
        // record — with a fallback so a player who never turns still advances.
        this.escalationFallbackAt = this.t + ESCALATION_FALLBACK;
        this.escalationQuietT = 0;
      };
      // S1.7 → S1.8: the chosen reply summons the placement packet. The diary
      // glitch, not the IRC, is the true E1 → T1 trigger.
      // ⚑ S272 (his 31 Oct: "the signing of the document only comes after you fill out the form… and the diary txt
      //   can be the element that makes the transition") — Rob's call to your mother → the Family Form → a quiet
      //   while for the game and the racket → the placement letter, drawn up from the form, to sign → DIARY.TXT,
      //   whose failed erase IS the update. (S268's diary-first order is superseded.)
      this.irc.onEscalationDone = () => {
        if (ledger.provotypes.some(p => p.id === 'origin_intake_e1')) this.packetDueFrom = this.t;
        else { this.packetAfterForm = true; this.chatCloseAt = this.t + FORM_AUTO_SECONDS; this.formAutoAt = this.t + FORM_AUTO_SECONDS + (isSpeedrun() ? FORM_INTERMISSION_SPEEDRUN : FORM_INTERMISSION); }
      };
    };
    this.dirty = true;
  }

  /** the residential pitch begins — after the witness flip, or on the fallback */
  private escalate(): void {
    this.escalationFallbackAt = Infinity;
    this.irc?.beginEscalation();
    this.dirty = true;
  }

  /** S1.8 — the enrollment form appears; OK leads after a quiet beat to DIARY.TXT */
  private openPacket(): void {
    if (this.packet || this.diary) return;
    this.packet = new PacketApp();
    this.packet.onAck = () => {
      this.packet = null;
      // S268: the journal follows the letter directly (the form comes after it now)
      this.diaryPendingFromForm = false; this.diaryPendingAt = this.t + 1.0;
      this.dirty = true;
    };
    this.dirty = true;
  }

  /** S1.85 — the deletion fails; the person's glitch arms the real T1 update */
  private openDiary(): void {
    if (this.diary) return;
    const pending = this.diaryPendingAt !== Infinity;
    this.diaryPendingAt = Infinity;
    this.diary = new DiaryApp();
    if (this.reinterp && pending) this.diary.arrivalLine = this.diaryPendingFromForm
      ? pauseCopy.returnCues.diaryFromForm : pauseCopy.returnCues.diaryFromPacket;
    this.diary.onBreakout = () => this.onGlitch?.('person');
    this.diary.onDone = () => {
      this.collapseSong = this.diary; this.collapseSawCascade = false;   // S407 (97-14): its song is faded on from here
      this.diary = null;
      if (!ledger.records.includes('diary-glitch')) ledger.records.push('diary-glitch');
      this.dirty = true;
    };
    this.dirty = true;
  }

  /** the player has turned to the witness side — stop nudging them back, and
   *  let Rob escalate (turning to witness the record is what earns it) */
  markWitnessSeen(): void {
    this.hasUnseenWitness = false;
    this.behindToastAt = Infinity;
    if (this.irc && !this.irc.escalationActive) this.escalate();
    this.dirty = true;
  }

  /** open a reinterpretation provotype (diegetic invitation lives inside it) */
  /**
   * ⚑ THE ROOM'S ONE DOOR INTO A SCREEN BEAT — the racket opens the session it
   * is the instrument of. Same guard as the found file and lamby_rig.exe: only
   * on an otherwise-idle desktop, so it can never fire over a window or during
   * a felt scene, and never while a provotype is already open.
   */
  openPillowFromRoom(): void {
    if (this.provotype || !this.desktopIdle()) return;
    this.openProvotype(pillowProvotypeData as unknown as Provotype);
  }

  /** the room asks before it offers the racket — same law, exposed */
  desktopIdleForProps(): boolean { return this.desktopIdle(); }

  /** ⚑ S269 — what 1997's notice waits for: the era's beats (the form, the racket, the journal, the packet, the
   *  game on the disk), not the channel or the browser. Once he is online the browser is never null (closing it
   *  minimises it), so `desktopIdle()` could not come true again and the walk sat in 1997 for hours. */
  e1BeatsQuiet(): boolean {
    return !this.kit?.open && !this.packet?.open && !this.diary?.open && !this.provotype && !this.lambyRigFile
      && !this.rootCause && !this.startMap.active && !this.dossierOpen && !this.yourFileOpen && !this.yesOpen
      && !this.updateApp && !this.sendOffer?.open;
  }

  private openProvotype(data: Provotype): void {
    if (!this.reinterp || this.provotype) return;
    this.provotype = new ProvotypeApp(data);
    const isForm = data === (originIntakeProvotypeData as unknown as Provotype);
    this.provotype.onClose = () => {
      this.provotype = null; this.dirty = true;
      // S272 — a filed form (finished or set aside: dismissal always works) brings the letter, after a quiet while
      if (isForm && this.packetAfterForm && ledger.provotypes.some(p => p.id === 'origin_intake_e1')) {
        this.packetAfterForm = false; this.packetDueFrom = this.t; this.wayBack(this.desktopEra); return;
      }
      // The diary follows a filed form when the placement was already acknowledged.
      if (isForm && this.diaryAfterForm && ledger.provotypes.some(p => p.id === 'origin_intake_e1' && p.outcome === 'completed')) {
        this.diaryAfterForm = false; this.diaryPendingFromForm = true; this.diaryPendingAt = this.t + 1.0; return;
      }
      this.wayBack(this.desktopEra);   // S207
    };
    this.dirty = true;
  }

  /** true only when the Era-1 desktop is otherwise bare — no kit/irc/packet/
   *  diary/provotype window open. `lamby_rig.exe` (S55) is drawn AND
   *  hit-tested only while this holds, so it can never be seen or clicked
   *  during a `felt` scene (the IRC channel, the placement packet, both
   *  register: felt — src/desktop/apps/irc.ts, packet.ts) or over any other
   *  E1 window. This is stricter than the click-priority ordering alone
   *  would require (that ordering already makes it unREACHABLE while those
   *  windows are open) — it also keeps it from merely being VISIBLE behind a
   *  felt window that doesn't cover the whole screen (the packet form does
   *  not), which the click ordering alone would not have prevented. */
  private e1DesktopIdle(): boolean {
    return !this.kit?.open && !this.irc?.open && !this.packet?.open && !this.diary?.open
      && !this.provotype && !this.lambyRigFile && !this.rootCause && !this.web;
  }

  /** the same idea, era-wide (Session 60): NOTHING is open — no window, no
   *  conduction, no ritual. The found file (the renamed dossier) is drawn only
   *  here, which is what makes "never reachable during a felt scene" a
   *  property of the code rather than a promise: the felt surfaces (the
   *  Messenger, the residue) are windows, and a window means not idle. */
  /** ⚑ S339 — the 2003 icons: shown beside ordinary windows, cleared only for the felt thread and the apparatus */
  private e2IconsShown(): boolean {
    return !this.caleb && !this.accountability && !this.netvision && !this.netvisionOfferOpen && !this.messageNoticeOpen
      && !this.updateApp && !this.testimony?.playbackActive;
  }

  private desktopIdle(): boolean {
    return this.e1DesktopIdle()
      && !this.dossierOpen && !this.yourFileOpen && !this.folder1997?.open && !this.yesOpen && !this.forum?.open && !this.testimony?.open && !this.womensTrack?.open
      && !this.restorify?.open && !this.caleb && !this.accountability
      && !this.netvision && !this.netvisionOfferOpen && !this.messageNoticeOpen
      && !this.updateApp && !this.sendOffer?.open;
  }

  /** S55 — opens the found file. Never rewarded (no toast, no assistant
   *  remark); filed to the ledger like any other one-off act, and only ever
   *  once per session (a second open is not a second "discovery"). */
  /** S153 — the game on the disk: opened like the rig file, never rewarded,
   *  filed once on opening; its endings file themselves (rootCause.ts) */
  private openRootCause(): void {
    if (!this.reinterp || this.startMapSilent || mapState(this).quiet) return;
    this.minimiseWindow('web'); this.minimiseWindow('kit'); this.minimiseWindow('irc');
    this.startOpen = false; this.startMap.openRoot(this.desktopEra);
    meetWord('roots', 'e1-rootcause');
    this.dirty = true;
  }

  private openLambyRigFile(): void {
    if (!this.reinterp || this.lambyRigFile) return;
    this.lambyRigFile = new LambyRigFileApp();
    this.lambyRigFile.onClose = () => { this.lambyRigFile = null; this.dirty = true; this.wayBack(this.desktopEra); };   // S207
    if (!ledger.records.includes('lamby-rig-opened')) ledger.records.push('lamby-rig-opened');
    this.dirty = true;
  }

  /** ARM an era update (the spine calls this on a documented failure —
   *  never the player; SCRIPT_UPDATE v0.5 §1). Modal over the desktop. */
  armUpdate(key: UpdateKey): void {
    if (!this.reinterp || this.updateApp) return;
    if (this.modalCalm > 0 || this.pauseOpen || this.wotdOpen) { this.pendingUpdate = key; return; }
    this.updateApp = new UpdateApp(key);
    // ⚑ S86: the press, reported the moment it happens. The engine starts the
    // relocation off this and finishes the era off `onComplete` below, so the
    // two halves of an era change are ONE movement instead of two events.
    this.updateApp.onInstallBegin = (toEra) => this.onEraRelocate?.(toEra);
    this.updateApp.onComplete = (toEra) => {
      this.updateApp = null;
      // S2R.7 item 5 — THE LAST FILING UNDER DANIEL'S NAME. It lands at the
      // restart, not at the notice: the record files the migration when the
      // migration happens. Witness-symmetric in the plainest sense — the
      // system's own act, filed in the system's own cold register, with no
      // player choice anywhere near it (src/witness/intake.ts renders it, the
      // line itself lives in data/strings/updates.json).
      if (key === 'u3' && !ledger.records.includes('subject-migrated')) {
        ledger.records.push('subject-migrated');
      }
      // S76 — the same filing at the same moment for the LAST update: the
      // service became continuous and the companion was registered. Filed at
      // the restart, not at the notice, and filed as the system's own act with
      // no player choice near it (witness symmetry, the plainest kind).
      // ⚑ TWO LINES, because two things happened and the record separates them:
      // the service stopped being an application, and a companion was
      // registered to the file. L is INSTALLED, agreed to in a dialog nobody
      // read — never a character who appears.
      if (key === 'u4' && ledger.e4Space.length === 0) {
        ledger.e4Space.push(
          { id: 'update', outcome: 'installed', witness: s4update.witness.installed },
          { id: 'companion', outcome: 'installed', witness: s4update.witness.arrived }
        );
      }
      // ⚑ P8 (headset B, 1 Nov: the 2003 song "kept playing into 2016", "the new you program" over 2026) — a new
      //   year ends the last one's clips: songs, jingles, read-alouds, and anything the menu was holding. Only the
      //   jump did this before; the update ritual itself never did.
      this.stopReadAloud(); stopOneShots(); this.e2Jingle?.pause(); this.e2Jingle = null;
      this.setDesktopEra(toEra);
      this.dirty = true;
      this.onEraShift?.(toEra);
    };
    // R28-2c/S2R.7: the belongings beat runs ONCE PER DEPARTURE — pass 1 on
    // the T1 notice (u2, the teenager leaves for the placement), pass 2 on the
    // u3 notice ("what do you take from THIS life?", the adult's migration).
    // Same wiring, same window, a different pass number; u4/close have no
    // gathering (there is no room left to gather from — the apparatus is
    // ambient by then, and the final restart is bare by law).
    // ⚑ S219 / W1-C10 (his, 2026-10-08: "drop the mechanic and drop it from the text") — the gathering is OFF:
    //   'Remind me later' defers the update once and opens nothing in the room. The beat's code stays (one flag)
    //   so it can return; its lines in data/ are gone.
    // ⚑ S339 — u3's deferral has somewhere to be: the Messenger, where Caleb answers what Daniel just said
    // ⚑ S408 / 03-19 (his headset, 20 Nov 22:00: "I should be able to press Lamby after this and it should tell me other stuff
    //   that I can do… it didn't give me much time to play") — the deferral used to bring the Messenger back with nothing new
    //   in it (S342: Caleb's answer already stands). Now the conversation is put down (its icon opens it again, whole) and
    //   Lamby, the programme's guide, says what is still on the desk; the update's clock stands still while he plays.
    if (key === 'u3') this.updateApp.onRemindLaterUsed = () => {
      if (this.caleb) this.caleb.open = false;
      const R = lambyGuideCopy.remind as { lead: string; items: Record<string, string>; none: string };
      const left = (['clear', 'forum', 'yourfile'] as const).filter((id) => !beatDone(({ clear: 'clearPlayed', forum: 'forumRules', yourfile: 'yourFileSeen' } as const)[id], this));
      const line = left.length ? `${R.lead} ${left.map((id) => R.items[id]).join('; ')}.` : R.none;
      // Lamby says it — or, when his balloons for the era are spent (the cap), the corner line does, so it is never lost
      if (this.lambyGuide.offersLeft('e2') > 0) {
        this.remindOfferDue = line;
        this.remindOfferAct = left.includes('clear') && this.onClearTake ? 'take:clear' : undefined;
      } else this.afterGuide('remind-toast', () => { this.toast = { text: line, t: 12 }; this.dirty = true; });
      this.deferHeldT = 0;
      this.dirty = true;
    };
    const GATHERING = false;
    const pass = key === 'u2' ? 1 : key === 'u3' ? 2 : 0;
    if (GATHERING && pass !== 0 && this.belongings) {
      const belongings = this.belongings;
      const p = pass as 1 | 2;
      this.updateApp.onRemindLaterUsed = () => {
        belongings.openWindow(p);
        // R3-40 (Sérgio: "I deferred the update and there is nothing to do; the
        // IRC window is still there"): the notice took the channel with it — the
        // deferral's one act is in the ROOM, and the desktop must not argue
        if (this.irc) this.irc.open = false;
        this.dirty = true;
      };
      this.updateApp.onWindowClosed = () => belongings.closeWindow();
      this.updateApp.onUpdateNowDirect = () => belongings.fileProcessed(p);
    }
    this.dirty = true;
  }

  /** The room morphs by era; this keeps the monitor from remaining 1997.
   *  `settled`: skip the E2 arrival narrative (silence → Lamby) and land
   *  directly in the ordinary desktop — for `?era=` review jumps only; the
   *  real update ritual and the debug "era — the rooms age" jump both want
   *  the real S2R.0/S2R.1 beats to play. */
  setDesktopEra(era: string, settled = false): void {
    if (era !== 'e1' && era !== 'e2' && era !== 'e3' && era !== 'e4') return;
    // The Library's 1997 computer uses the settled return path; ordinary updates still move forward.
    if (era === 'e1' && !settled) return;
    this.residueDark = false;   // S164: the dark after the residue ends with the era
    this.minimised.clear();     // S165: nothing waits in a taskbar the era no longer draws
    // ⚑ S104 — and the era's own surfaces stop publishing controls when the era
    //   does. See `clearExternalSendHits`: this is the belt to that brace, and it
    //   catches the case the retirement points cannot — an era ending while an
    //   offer is still live.
    this.clearExternalSendHits();
    const entering = this.desktopEra !== era;
    this.guideWait.clear();
    this.desktopEra = era;
    if (!ledger.reachedEras.includes(era)) ledger.reachedEras.push(era);
    setFaceEra(era);   // 2026-09-13: the era's face (theme/fonts.ts)
    this.retireEra1Windows();
    // ⚑ E4 HAS NO DESKTOP (docs/REINTERP_E4_THE_SPACE_2026-08-06.md §6). E1, E2
    // and E3 all had one — icons, a taskbar, a thing you opened. This era
    // arrives as a device that is already on and already waiting, so the shell
    // takes the whole surface and no chrome is drawn around it ever again.
    if (era === 'e4') {
      if (!this.e4) this.e4 = this.newE4Shell();
      // A `?era=4` REVIEW JUMP never plays the opening, so this canvas can
      // still be sitting in `r_dark` — which was harmless while E3/E4 drew a
      // dead monitor and is not harmless now that the visor is textured with
      // it. In play the phase is already `desktop` and this changes nothing.
      if (this.phase !== 'desktop') this.setPhase('desktop');
      this.toast = null; // no era-status toast: there is no taskbar to sit in
      this.dirty = true;
      return;
    }
    // ⚑ S145 — A `?era=2|3` REVIEW JUMP never plays the opening either, so this
    //   canvas can still be sitting in `r_dark` — and `handleClick` routes the
    //   E2 arrival (the return press, the greeting's chips) only from `desktop`.
    //   `tools/tour.mjs --era 2` pressed the dark glass for ninety seconds and
    //   filed nothing. Same fix Era 4's branch above has carried since S76; in
    //   play the phase is already `desktop` and this changes nothing.
    if (this.phase !== 'desktop') this.setPhase('desktop');
    if (era === 'e2' && entering) {
      // S2R.0c: THE SILENCE — nothing speaks, not even the era-status toast.
      // The monitor holds only the S2R.0 waiting-screen line until pressed.
      this.e2Stage = settled ? 'active' : 'silence';
      this.e2StageT = 0;
      if (!settled) { this.dirty = true; return; } // no toast, no chrome — the silence holds
    }
    // ⚑ S428 (UiB job 38 B3; HEADSET_RUN answer e) — no era-status toast for 2016 either: Daniel's monitor is dead from E3 on (S61), so it
    //   was never drawn, yet it counted as a voice (`otherVoices`) until it expired; and it only expires while she faces this screen
    //   (`screenFacing`), which in the headset at Vera's seat reads as turned away (S88's flagged hemisphere): Lambient's button went
    //   unanswered all through 2016 in the headset mock. (It was `{ text: status, t: 6 }` for E3: 40a59042.)
    this.toast = era === 'e2' ? { title: this.eraSkin().brand, text: this.eraSkin().status, t: 8 } : era === 'e3' ? null : { text: this.eraSkin().status, t: 6 };
    if (era === 'e2') this.eraBalloonSaid = true;
    this.dirty = true;
  }

  private retireEra1Windows(): void {
    this.kit = null;
    this.irc = null;
    this.packetAfterForm = false;
    this.packetDueFrom = Infinity;
    this.packet = null;
    this.diary = null;
    this.provotype = null;
    this.lambyRigFile = null; // S55 — E1-only scope; the file has no E2+ existence
    this.web = null;          // S190 — the 1997 browser stays in 1997
    this.forum = null;        // S191 — and the forum in 2003
    this.forumRecommended = false;
    this.testimony = null;    // S205 — and his story
    this.testimonyOffered = false;
    this.testimonyToastPending = false;
    this.lambyWaitShown = false;
    this.rootCause = null;
    this.startOpen = false; this.startMap.close(); // add-on instance survives in session memory
    this.sendOffer = null;
    this.clearExternalSendHits();
    this.dossierOpen = false;
    this.yourFileOpen = false;
    this.folder1997 = null; this.folder1997Unread = false; this.folder1997Seen = false;
    this.eveningCheckin = 'none'; this.restorifyReminder = false; this.companion.open = false;   // S275
    this.kitToastShown = true;
    this.behindToastShown = true;
    this.behindToastAt = Infinity;
    this.escalationFallbackAt = Infinity;
    this.diaryPendingAt = Infinity;
    this.diaryPendingFromForm = false;
    this.hasUnseenWitness = false;
    if (this.desktopEra !== 'e2') {
      this.restorify = null; // leaving e2 closes Restorify
      this.netvisionOfferOpen = false;
      this.netvision = null;
      this.caleb = null;
      this.accountability = null;
      this.pureMailAt = Infinity;
      this.messagePending = false;
      this.messageNoticeOpen = false;
      this.messageNoticeShown = false;
    }
  }

  /** the E2 arrival's own click routing (silence / boot / the two conduction beats) */
  private handleE2ArrivalClick(id: string): void {
    if (this.e2Stage === 'silence') {
      // THE RETURN PRESS (S2R.0, revised): the machine was already waiting —
      // any press on the dark glass advances it, same grammar as S1.0's
      // power press. Files once, immediately.
      this.fileLambyRecord('returned', 'return-press', lambyStrings.witness.returnPressed);
      this.startE2Post();
      return;
    }
    if (this.e2Stage === 'post') return;   // the machine is starting; nothing to press
    // ⚑ S472 — the Welcome screen: his tile is the one press (anywhere else on the screen does nothing, as on the real one)
    if (this.e2Stage === 'welcome') { if (id === 'e2-welcome-daniel') this.startE2Cartoon(); return; }
    /**
     * ⚑ NOT SKIPPABLE (Sérgio, 2026-09-04: *"not skipable"*). A press during
     * the splash does nothing at all — and that is the beat, not an oversight:
     * a program that holds you for half a minute before it will let you touch
     * anything is the era performing its own self-regard. The FRAME's escape
     * is untouched (Esc/pause opens the game menu throughout, CLAUDE.md's
     * amendment 4), so the accessibility floor is intact while the fiction's
     * own surface refuses you.
     */
    if (this.e2Stage === 'splash') return;
    if (this.e2Stage === 'osBoot') {
      // same courtesy the O2 crawl gives: a press completes the typing. It
      // does NOT skip the beat — the boot still holds and resolves on its own.
      this.e2BootChars = this.e2BootTotal;
      this.dirty = true;
      return;
    }
    if (this.e2Stage === 'lambyBoot' || this.e2Stage === 'lambyCartoon') return; // the beat resolves on its own (no click-through)
    if (this.e2Stage === 'lambyIntro') {
      if (id === 'lamby-hello') {
        this.fileLambyRecord('begun', 'introduction', lambyStrings.witness.lambyIntroduced);
        this.e2Stage = 'lambyProgram';
        this.e2StageT = 0;
        this.dirty = true;
        return;
      }
      if (id === 'lamby-intro-dismiss') {
        // DISMISSAL LAW: it works at the debut too. He does not then go on to
        // present the program — a dismissed conductor does not keep talking.
        this.fileLambyRecord('dismissed', 'introduction', lambyStrings.witness.lambyIntroDismissed);
        ledger.assistant.dismissals += 1;
        this.e2Stage = 'active';
        this.e2StageT = 0;
        this.dirty = true;
        return;
      }
    }
    if (this.e2Stage === 'lambyProgram') {
      if (id === 'lamby-begin') { this.beginRestorify(true); return; }
      if (id === 'lamby-dismiss') { this.dismissLamby(); return; }
    }
  }

  /** S2R.0b — THE LAMBYOS BOOT. The update ritual restarted the machine; this
   *  is the machine coming back up at a new version, saying so, with its
   *  jingle. `playOnce` is silent (and never requests anything) until a real
   *  asset is registered — see data/dialog/s2_lamby.json's `_osBootDoc`. */
  /**
   * ⚑ S116 — THE SPLASH COMES FIRST. Restorify's own CD-ROM animation runs for
   * 23.7 s over the era's jingle, and the machine's boot text starts typing
   * underneath its dissolve while the last 7 s of the track plays. The order is
   * the one every disc-based product of that decade used — the publisher's
   * animation, then the machine's own boot, then the program — except that here
   * a bundled program has taken over the machine's boot entirely, which is what
   * the crawl's last line says out loud.
   */
  /** S156 / R3-48: black → the POST beep and the drive → the splash */
  private startE2Post(): void {
    this.e2Stage = 'post';
    this.e2StageT = 0;
    playOnce('boot_2003.mp3');
    this.dirty = true;
  }

  private startE2Splash(): void {
    this.e2Stage = 'splash';
    this.e2StageT = 0;
    this.e2SplashFade = 0;
    // (S166: the jingle is the software's now — see `startE2Cartoon`; the splash is a review surface)
    this.dirty = true;
  }

  /** S166 — the programme's boot: the cartoon, and the song is the programme's */
  private startE2Cartoon(): void {
    this.e2Stage = 'lambyCartoon';
    this.e2StageT = 0;
    // S155 / R3-48 (Sérgio: "boot music too loud"): the jingle at half
    const jingle = playOnce(lambyStrings.osBootTrack);
    if (jingle) jingle.volume = JINGLE_VOLUME;
    this.e2Jingle = jingle;
    jingle?.addEventListener('ended', () => { this.e2Jingle = null; this.dirty = true; });
    this.dirty = true;
  }

  private startE2Boot(): void {
    this.e2Stage = 'osBoot';
    this.e2StageT = 0;
    this.e2BootChars = 0;
    this.e2BootDoneAt = Infinity;
    this.dirty = true;
  }

  /** any surface that has Lamby drawn in it right now — his pose clock runs
   *  only while he is actually on screen */
  private get lambyOnScreen(): boolean {
    if (this.desktopEra === 'e2' && (this.e2Stage === 'lambyIntro' || this.e2Stage === 'lambyProgram')) return true;
    return this.messageNoticeOpen || this.netvisionOfferOpen;
  }

  /** File an S2R.0/S2R.1 record — witness resolved from data, never composed
   *  here. The three outcomes are `src/state/ledger.ts`'s own union and this
   *  session cannot widen it (that file is outside the fence), so the two new
   *  beats reuse it exactly: acting on a conduction is `begun`, refusing one
   *  is `dismissed`, and the `id` + the data-resolved witness line carry WHICH
   *  beat it was (`introduction`, `first-greeting`, `message-notice`). */
  private fileLambyRecord(
    outcome: 'returned' | 'begun' | 'dismissed' | 'let-go', id: string, witness: string
  ): void {
    ledger.lamby.push({ id, outcome, witness });
  }

  /** Begin (from the greeting) or the Restorify icon (later) both land here */
  private openRestorify(): void {
    if (!this.restorify) {
      this.restorify = new RestorifyApp();
      // ⚑ S205 — the first check-in brings the testimony request; Caleb's message waits for the story to be out
      this.restorify.onCheckinFiled = () => { this.offerTestimony(); this.recommendForum(true); };
      // ⚑ S408 / 03-5 — the Today he comes back to says what the old pause card and the 'while you wait' line said
      this.restorify.onCheckinAcknowledged = () => { this.lambyWaitShown = true; this.maybeAnnounceMessage(); };
      this.restorify.onOpenCompanion = () => this.openCompanion();
      this.restorify.storyPending = () => this.testimonyOffered && !ledger.records.includes('testimony-online');   // S358 / H03
      this.restorify.onOpenStory = () => this.openTestimony();
      this.startProgram(lambyStrings.restorifyTitle);
    } else if (!this.restorify.open) this.restorify.showToday();
    this.restorify.open = true;
    this.dirty = true;
  }

  /** ⚑ S191 — the recommendation event, 2003: a senior member picks the next thing for him */
  private recommendForum(quiet = false): void {
    if (this.forumRecommended || this.desktopEra !== 'e2') return;
    this.forumRecommended = true;
    if (!ledger.records.includes('forum-recommended')) ledger.records.push('forum-recommended');
    // S205: at the first check-in the testimony's request has the one toast; the forum's icon carries its pip
    if (!quiet) this.afterGuide('forum-toast', () => { this.toast = { text: forumStrings.toast, t: 6 }; this.dirty = true; });
    this.dirty = true;
  }

  /**
   * ⚑ S207 — THE PAUSE, 1997 and 2003 (pauses.json; SKETCH §4). Once per era, while the main path is waiting
   * anyway, the era's software says what else is on the desk — only what has not been opened yet:
   *   1997 · once he is online and the screen has been quiet a while (he is waiting on the channel): the
   *          Un-Walk's "Did you know?" — Win95's tip of the day, in the programme's voice;
   *   2003 · after the first check-in, on a quiet desktop: Restorify's "Today" — Your Story first.
   * A modal dialog, one button; nothing filed. If there is nothing left to list, there is no pause.
   */
  /** ⚑ S208 — the screensaver: only on a desktop with nothing open (no window, no media, no notice) and nothing
   *  playing, never over the pause; anything the system opens or plays wakes it, as a dialog would. A press wakes it
   *  and does nothing else. */
  private updateSaver(dt: number): void {
    const era = this.desktopEra;
    if (!this.saver) {
      if (this.reinterp && this.phase === 'desktop' && (era === 'e1' || (era === 'e2' && this.e2Stage === 'active')) && this.idleSeconds > SAVER_SECONDS   // A6: 2003's only once the era has begun
          && this.desktopIdle() && !this.startOpen && !this.startMap.active && !this.lambyGuide.active && !this.lambyGuide.waiting && !this.pauseOpen && !this.wotdOpen && !this.toast && !this.paused && !this.e2Jingle && !anythingPlaying()) {
        this.saver = new Screensaver(era === 'e2' ? 'lambs' : ledger.records.includes('kit-inserted') ? 'text' : 'stars').rotate(era);
        this.dirty = true;
      }
      return;
    }
    if (this.phase !== 'desktop' || !this.desktopIdle() || this.pauseOpen || this.toast || anythingPlaying() || (era !== 'e1' && era !== 'e2')) { this.saver = null; this.dirty = true; return; }
    if (this.saver.update(dt)) this.dirty = true;
  }

  /** ⚑ S229 / W1-A6 — the screen is calm: the desktop is bare and nothing modal, felt or booting owns it. The card
   *  sits under every window, so this is also the only time it is drawn (and the only time its close box exists). */
  private startPanelCalm(): boolean {
    const era = this.desktopEra;
    if (!this.reinterp || this.phase !== 'desktop' || (era !== 'e1' && era !== 'e2')) return false;
    if (era === 'e2' && this.e2Stage !== 'active') return false;
    return this.desktopIdle() && !this.pauseOpen && !this.wotdOpen && !this.shutRefused && !this.startOpen && !this.startMap.active && !this.saver
      && !this.programSplash && !this.e2Jingle && this.desktopReturnAt < 0 && !this.residueDark
      && !mapState(this).quiet && this.guideReady('start-panel');
  }
  private updateStartPanel(dt: number): void {
    const era = this.desktopEra;
    if (era !== 'e1' && era !== 'e2') return;
    if (this.startPanels[era].tick(dt, this.startPanelCalm())) this.dirty = true;
  }

  private maybeWotd(): void {
    const era = this.desktopEra;
    if (this.modalCalm > 0 || this.wotdOpen || this.pauseOpen || this.saver || this.phase !== 'desktop' || !this.reinterp) return;
    // ⚑ S219 / W1-B14 (walkthrough 1: "the word of the day didn't appear at all") — it waited for the era's
    //   pause to have shown AND for 30 s more of stillness, which a moving player never gives. It now needs
    //   only a quiet desktop for 15 s, once per era
    if ((era !== 'e1' && era !== 'e2') || this.wotdShown.has(era)) return;
    // ⚑ never over a screen something else owns: 2003's arrival draws without the desktop tail, so an
    //   unseen Word of the Day swallowed every press on the dark glass (the walk stopped at "Welcome back")
    if ((era === 'e2' && this.e2Stage !== 'active') || this.updateApp?.open) return;
    if (this.idleSeconds < 15 || !this.desktopIdle() || this.toast) return;
    if (!this.guideReady('wotd')) return;   // Lamby owns the current step; vocabulary waits.
    this.wotdShown.add(era);
    this.wotdOpen = era;
    meetWord((lexStrings.wotdApps as Record<string, { word: string }>)[era].word, `${era}-wotd`);   // S372: where
    this.dirty = true;
  }

  private drawWotd(W: number, H: number): void {
    if (!this.wotdOpen) return;
    const { ctx } = this;
    const app = (lexStrings.wotdApps as Record<string, { title: string; word: string }>)[this.wotdOpen];
    const t = (lexStrings.terms as { id: string; word: string | null; line: string | null }[]).find((x) => x.id === app.word);
    if (!t?.word) { this.wotdOpen = null; return; }
    const dw = 320;
    ui.setFont(ctx, 10);
    const rows = ui.wrapText(ctx, t.line ?? '', dw - 40);
    const dh = 110 + rows.length * 13;
    const dx = Math.round((W - dw) / 2), dy = Math.round((H - dh) / 2) - 10;
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, app.title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.beige);
    if (c.closeBox.w > 0) this.hits.push({ ...c.closeBox, id: 'wotd-ok' });
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(lexStrings.wotdPrefix, c.x + 14, c.y + 10);
    ui.setFont(ctx, 16); ctx.fillStyle = ERA1.navy; ctx.fillText(t.word, c.x + 14, c.y + 24);
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black;
    rows.forEach((r, i) => ctx.fillText(r, c.x + 14, c.y + 50 + i * 13));
    const bw = 70, bx = c.x + c.w - bw - 10, by = c.y + c.h - 28;
    ui.button(ctx, bx, by, bw, 20, lexStrings.ok, { hover: this.hover === 'wotd-ok' });
    this.hits.push({ x: bx, y: by, w: bw, h: 20, id: 'wotd-ok' });
  }

  /** ⚑ S220 — the machine's refusal: Shut Down… is LambyOS's, and LambyOS does not let a subject leave the
   *  treatment. The door that works is the one under it (Leave…, the frame's). Modal, one OK, like the Word of the Day. */
  private drawShutRefused(W: number, H: number): void {
    const { ctx } = this;
    const R = strings.desktop.startMenu.shutRefused;
    const dw = 300;
    ui.setFont(ctx, 10);
    const rows = ui.wrapText(ctx, R.line, dw - 40);
    const dh = 74 + rows.length * 13;
    const dx = Math.round((W - dw) / 2), dy = Math.round((H - dh) / 2) - 10;
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, R.title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.beige);
    if (c.closeBox.w > 0) this.hits.push({ ...c.closeBox, id: 'shut-ok' });
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black;
    rows.forEach((r, i) => ctx.fillText(r, c.x + 14, c.y + 12 + i * 13));
    const bw = 70, bx = c.x + c.w - bw - 10, by = c.y + c.h - 28;
    ui.button(ctx, bx, by, bw, 20, R.ok, { hover: this.hover === 'shut-ok' });
    this.hits.push({ x: bx, y: by, w: bw, h: 20, id: 'shut-ok' });
  }

  private maybePause(): void {
    if (this.modalCalm > 0 || this.wotdOpen || this.updateApp?.open || this.pauseOpen || this.phase !== 'desktop' || !this.reinterp) return;
    const era = this.desktopEra;
    if (era !== 'e1' && era !== 'e2') return;
    if (this.pauseShown.has(era)) return;
    let due = false;
    if (era === 'e1') {
      due = ledger.records.includes('went-online') && this.idleSeconds > 16
        && !this.provotype && !this.diary?.open && !this.packet?.open && !this.yesOpen && !this.updateApp && !this.kit?.open
        && !this.irc?.open;   // S208 / A5 (REVIEW_ROUND_5, ERA97-01) — never over the channel: Lume's welcome is the first warm contact
    } else {
      // ⚑ S223 cloud / W1-D16 — and never over Caleb's door-toast: the once-per-era pause is modal and used to open
      //   on top of "A message came in while we were talking", hiding it (it opens after the toast if still quiet)
      // ⚑ S339 (his 8 Nov / T21: "This today in Restorify appears very late now") — it comes as soon as the first
      //   check-in has been answered and its card put down (2 s of quiet, was 12: the player was usually already
      //   inside Your Story by then, and the card waited for that whole window to close)
      // ⚑ S408 / 03-5 (his headset, 20 Nov: two "Today" windows, "very similar", the second over the Companion) — 2003 has
      //   ONE Today: Restorify's own, after the day's check-in (and after the Companion, if he opens it from the answer).
      //   This card said the same things again, so 2003 no longer has it; its one line of its own (the desktop is yours to
      //   explore, his T21) is on Restorify's Today now (startPanel.json e2).
      due = false;
    }
    if (!due || !this.guideReady('pause')) return;
    this.pauseShown.add(era);
    // ⚑ S407 (97-8) — 1997's card names the Lamby set until it is lit (data/strings/pauses.json e1 `tv`), with its button
    const lines = pauseItems(era, era === 'e1' && this.tvLit?.() ? ['tv'] : []);
    if (!lines.length) return;
    this.pauseLines = lines;
    this.pauseOpen = era;
    this.pauseTv = era === 'e1' && !!this.onPauseTv && lines.includes((pauseCopy.pause.e1.items as Record<string, string>).tv ?? '\u0000');
    if (this.pauseTv) this.pauseTvShown?.();
    if (era === 'e2') this.lambyWaitShown = true;   // the pause says it all; the older 'while you wait' toast retires
    this.dirty = true;
  }

  /** ⚑ S207 — THE WAY BACK: an optional thing was closed; the era's voice names the main path's next step.
   *  Never called for the people's things (Caleb's song, the tapes, the outtake, the ball). */
  wayBack(era: string): void {
    // ⚑ S208 / A19 (REVIEW_ROUND_5, ERA03-08) — said once per next step, and never twice within 90 s: a way back
    //   is a pointer, not a nag, and a two-second look is not "a good stretch"
    const l = era === 'e1' || era === 'e2' || era === 'e4' ? wayBackLine(era as 'e1' | 'e2' | 'e4') : null;
    if (!l || this.wayBackSaid.has(l) || this.t - this.wayBackAt < 90) return;
    this.wayBackSaid.add(l); this.wayBackAt = this.t;
    if (era === 'e4') this.e4?.browser.sayLine(l);
    else this.afterGuide('way-back', () => { this.toast = { text: l, t: 7 }; this.dirty = true; });
  }
  private wayBackSaid = new Set<string>();
  private wayBackAt = -Infinity;

  private drawPauseDialog(W: number, H: number): void {
    if (!this.pauseOpen) return;
    const { ctx } = this;
    const P = pauseWords(this.pauseOpen);
    ui.setFont(ctx, 10);
    const dw = 360;
    const wrapped = this.pauseLines.map((l) => ui.wrapText(ctx, l, dw - 60));
    const rows = wrapped.reduce((n, w) => n + w.length, 0);
    const dh = 112 + rows * 13 + this.pauseLines.length * 4;   // room for the outro above the button
    // ⚑ S339 — 2003's on the right, beside the icons it lists, never over them
    const dx = this.pauseOpen === 'e2' ? W - dw - 8 : Math.round((W - dw) / 2), dy = Math.round((H - dh) / 2) - 10;
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, P.title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.beige);
    if (c.closeBox.w > 0) this.hits.push({ ...c.closeBox, id: 'pause-close' });
    // the period's tip: a lit bulb (1997) or Restorify's house (2003), then the list
    if (this.pauseOpen === 'e1') {
      ui.px(ctx, c.x + 12, c.y + 10, 14, 14, ERA1.tooltip); ui.px(ctx, c.x + 15, c.y + 24, 8, 4, ERA1.grey);
      ui.px(ctx, c.x + 12, c.y + 10, 14, 1, ERA1.greyDark); ui.px(ctx, c.x + 12, c.y + 10, 1, 14, ERA1.greyDark); ui.px(ctx, c.x + 25, c.y + 10, 1, 14, ERA1.greyDark);
    } else if (hasPixelIcon('icon-restorify')) drawPixelIcon(ctx, c.x + 8, c.y + 8, 'icon-restorify');
    ui.setFont(ctx, 12); ctx.fillStyle = ERA1.navy; ctx.fillText(P.lead, c.x + 40, c.y + 10);
    let y = c.y + 32;
    ui.setFont(ctx, 10);
    wrapped.forEach((rowsOf) => {
      ui.px(ctx, c.x + 42, y + 4, 3, 3, ERA1.navy);
      rowsOf.forEach((r) => { ctx.fillStyle = ERA1.black; ctx.fillText(r, c.x + 50, y); y += 13; });
      y += 4;
    });
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(P.outro, c.x + 40, y + 4);
    const bw = 80, bx = c.x + c.w - bw - 10, by = c.y + c.h - 28;
    ui.button(ctx, bx, by, bw, 20, P.close, { hover: this.hover === 'pause-close' });
    this.hits.push({ x: bx, y: by, w: bw, h: 20, id: 'pause-close' });
    // ⚑ S407 (97-8) — the Lamby set's offer, the card's one other button (only while the card names it)
    if (this.pauseTv && this.pauseOpen === 'e1') {
      ui.setFont(ctx, 10);
      const label = P.tvBring ?? '', tw = Math.ceil(ctx.measureText(label).width) + 20, tx = c.x + 40;
      ui.button(ctx, tx, by, tw, 20, label, { hover: this.hover === 'pause-tv' });
      this.hits.push({ x: tx, y: by, w: tw, h: 20, id: 'pause-tv' });
    }
  }

  /** ⚑ S205 — 2003's testimony: Lamby asks for his story after the first check-in (s2_testimony.json) */
  testimony: TestimonyApp | null = null;
  private testimonyOffered = false;
  /** ⚑ S223 cloud / W1-B3 (walkthrough 1: "wait for the player's interaction before the narrative moves on") —
   *  the offer's line used to land the moment a check-in answer was pressed, over the card he was reading Lamby's
   *  reply on. The Your Story icon still appears at once (nothing hides); the line waits for the card to close. */
  private testimonyToastPending = false;
  private offerTestimony(): void {
    if (this.testimonyOffered || this.desktopEra !== 'e2') return;
    this.testimonyOffered = true;
    this.testimonyToastPending = true;
    this.flushTestimonyToast();
    this.dirty = true;
  }
  private flushTestimonyToast(): void {
    if (!this.testimonyToastPending || this.restorify?.open) return;
    this.testimonyToastPending = false;
    // The Your Story icon and Lamby’s stall/requested hint own this invitation.
    this.dirty = true;
  }
  private openTestimony(): void {
    if (!this.testimony) {
      this.testimony = new TestimonyApp();
      this.testimony.onFile = (id) => {
        if (!ledger.records.includes(id)) ledger.records.push(id);
        // ⚑ S339 — the cut is saved into his "1997" folder: its icon takes the unread pip
        if (id === 'testimony-cut') { this.folder1997Unread = true; if (this.folder1997) this.folder1997.storyReady = true; }
        this.dirty = true;
      };
      // ⚑ S339 (his answer 8) — "Open the folder": he goes to his own folder to send his story, and so learns it exists
      this.testimony.onOpenFolder = () => { if (this.testimony) this.testimony.open = false; this.openFolder1997(); };
      // the story is out — and now Caleb writes ("saw they put yours up")
      this.testimony.onDone = () => { this.maybeLandMessage(); this.maybeAnnounceMessage(); this.dirty = true; };
    }
    this.testimony.open = true;
    this.dirty = true;
  }
  private openForum(): void {
    if (!this.forum) {
      this.forum = new Web2003App();
      this.forum.onAgree = () => { if (!ledger.records.includes('forum-rules')) ledger.records.push('forum-rules'); this.dirty = true; };
      this.forum.onPost = () => { if (!ledger.records.includes('forum-posted')) ledger.records.push('forum-posted'); this.dirty = true; };
      this.forum.onApply = () => { if (!ledger.records.includes('forum-applied')) ledger.records.push('forum-applied'); this.dirty = true; };
    }
    this.forum.open = true;
    this.dirty = true;
  }

  /** S157 / R3-50 — the loading box: a small centred window with the program's name and a
   *  bar that fills over PROGRAM_SPLASH_SECONDS; nothing under it takes a press meanwhile */
  private startProgram(title: string): void {
    if (this.desktopEra !== 'e2') return;   // 2003's furniture; the other eras have their own
    this.programSplash = { title, t: 0 };
    this.dirty = true;
  }
  private deferBusy(dt: number): boolean {
    if (!this.updateApp?.deferred || this.desktopEra !== 'e2' || this.deferHeldT >= DEFER_HOLD_MAX) return false;
    const busy = !!this.heldExternal?.() || !!this.forum?.open || this.yourFileOpen || !!this.folder1997?.open || !!this.mediaPlayer?.open
      || (this.lambyGuide.active && this.lambyGuide.view.rung === 'remind');
    if (busy) this.deferHeldT += dt;
    return busy;
  }
  /** ⚑ S408 — the program named `title` is still loading (its window waits behind the box) */
  private loadingWindow(title: string): boolean { return this.programSplash?.title === title; }
  private drawProgramSplash(W: number, H: number): void {
    const sp = this.programSplash;
    if (!sp) return;
    const { ctx } = this;
    const dw = 240; const dh = 64;
    const dx = Math.round((W - dw) / 2); const dy = Math.round((H - dh) / 2);
    ui.bevel(ctx, dx, dy, dw, dh, true);
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.black;
    ctx.fillText(sp.title, dx + 12, dy + 10);
    ui.setFont(ctx, 9);
    ctx.fillStyle = ERA1.greyDark;
    ctx.fillText(lambyStrings.programLoading, dx + 12, dy + 26);
    const bw = dw - 24; const by = dy + 42;
    ui.px(ctx, dx + 11, by - 1, bw + 2, 12, ERA1.greyDark);
    ui.px(ctx, dx + 12, by, bw, 10, ERA1.white);
    const k = Math.min(1, sp.t / PROGRAM_SPLASH_SECONDS);
    const blocks = Math.floor((bw / 9) * k);
    for (let i = 0; i < blocks; i++) ui.px(ctx, dx + 13 + i * 9, by + 1, 7, 8, ERA1.navy);
  }

  /**
   * S2R.3 (rebuilt, Session 60 — findings B7 + B8): Caleb's message ARRIVES
   * after the first completed check-in, and that is all it does. It used to
   * also open itself, over the top of the card the player had just answered,
   * so the answer went unanswered and the Messenger appeared out of nowhere.
   * Now: it lands here, the program replies to the answer, and Lamby says so
   * when the card closes. Fires at most once per session.
   */
  private maybeLandMessage(): void {
    if (this.calebOpenedThisSession || this.messagePending) return;
    // ⚑ S205 — not at the first check-in any more: after his testimony is published (they met again at the shoot)
    if (!ledger.records.includes('testimony-online')) return;
    // ⚑ S226 (his, 2026-10-10: the summons "should be part of the main narrative") — the programme's call comes FIRST:
    //   his message lands only once the first summons has been answered or set aside, so every player meets the
    //   programme's pull before Caleb reaches through it (a player who went straight to Caleb used to never see it)
    if (!ledger.sends.some((s) => s.id === 's1' && (s.outcome === 'visited' || s.outcome === 'declined'))) return;
    // ⚑ S275 — the first leaving act: the programme asks once more, in the evening, before he writes. Every chip
    //   works ("I don't know" files as non-responsive); closing it works too. Then the message lands.
    if (this.eveningCheckin !== 'done') {
      // dismissal always works: however the evening window went away (closed, answered, put down for the pet), it counts
      if (this.eveningCheckin === 'due' && !this.restorify?.open) { this.eveningCheckin = 'done'; if (this.restorify) this.restorify.evening = false; }
      else if (this.eveningCheckin === 'none' && this.desktopIdle() && this.guideReady('evening')) {
        this.eveningCheckin = 'due'; this.openRestorify();
        if (this.restorify) { this.restorify.onEveningDone = () => { this.eveningCheckin = 'done'; this.dirty = true; }; this.restorify.startEvening(); this.toast = { text: lambyStrings.eveningToast, t: 6 }; }
      }
      return;
    }
    this.messagePending = true;
    // ⚑ S300 (headset B: "now the messenger appeared. Like this needs like a pop-in sound … like a small, like cute sound")
    //   — the messenger's own ping (caleb.ts plays it per line), once, as its icon lands on the desk
    playOnce('notify_2003.mp3');
    // the second act's set-up: the programme's reminder waits on Restorify's icon; the third's: his folder is marked
    this.restorifyReminder = true; this.folder1997Unread = true;
    this.onMessageReady?.();
    this.dirty = true;
  }

  /** ⚑ S339 / T34 — Restorify's own music (tools/make_restorify_loop.py; his 8 Nov: "Should we also have one for the
   *  Restorify? I think we should"). The programme's voice: it plays only while Restorify's window is up and nothing
   *  that is a person's is on screen (Caleb's Messenger, the song he sent, the video, the alert), never under the pause
   *  menu, the screensaver or an update. */
  private restorifyLoop: HTMLAudioElement | null = null;
  private syncRestorifyLoop(): void {
    // ⚑ S408 / 03-5 (his: "if I am touching the companion from the daily realignment, the music should continue") — the
    //   Companion is the programme's too: its loop plays on while the pet stands on the desk in Restorify's place
    const want = this.phase === 'desktop' && this.desktopEra === 'e2' && (!!this.restorify?.open || this.companion.open) && !this.caleb?.open
      && !this.mediaPlayer?.open && !this.netvision?.open && !this.accountability && !this.pauseOpen && !this.saver
      && !this.updateApp && !this.testimony?.playbackActive && !this.releaseWorkUp
      // ⚑ S362 / H37 — Restorify Media (the story window) has its own theme (testimony.ts); the programme's menu loop yields to it
      && !this.testimony?.open;
    if (want && !this.restorifyLoop) { this.restorifyLoop = playLoop('restorify_loop_2003.mp3'); if (this.restorifyLoop) this.restorifyLoop.volume = 0.35; }
    else if (!want && this.restorifyLoop) { stopClip(this.restorifyLoop); this.restorifyLoop = null; }
    else if (this.restorifyLoop && this.restorifyLoop.ended) this.restorifyLoop = null;
  }

  /** ⚑ S343 / T34 + T35 — 1997's programme music, one at a time: Root Cause Digger's tune while the game is open, the
   *  Family Form's music box while the form asks (never under a felt line or the close), the Fellowship Network's MIDI
   *  while its pages are up (never with Rob's chat, the kit's hymn, or the picture open). The kit's own hymn (app.ts)
   *  yields to these. Never under the pause menu, the screensaver or an update. */
  private e1Loop: HTMLAudioElement | null = null;
  e1LoopName: string | null = null;
  /** ⚑ S351 / T34 — Release Work (the racket, pillow.json) is up and its programme is speaking: never under the
   *  person's felt line, the close or the hold (provotype.programmeVoice) */
  private get releaseWorkUp(): boolean { return !!this.provotype?.open && this.provotype.id === 'pillow' && this.provotype.programmeVoice; }
  /**
   * ⚑ S479 / S490 (UiB job 45 Part B) — THE CAMP'S TV SPOT, the movie (public/assets/video/weekend_spot_1997.mp4: drawn and scored in
   * code, tools/spot97/, 30.5 s, 160 × 120 at 15 frames a second). One sound at a time: the page's MIDI yields while it plays. The
   * setup advert's way (S245): the picture is drawn on the page only when the movie has a new frame, so the canvas (and the headset's
   * texture) is uploaded only while it plays; no new draw call. Its sound is a film's: under the frame's mute, the menu's hold and
   * the idle cycle's mute (adoptOneShot, FILM channel). It pauses under the menu, and stops (back to its start) when its page is left.
   * The first time it plays, the 1997 file gets the ministry's server log (slice.json recordLines `spot-downloaded`).
   */
  private spotVideo: HTMLVideoElement | null = null;
  private spotWant = false;
  private spotLoadAt = 0;
  private spotFrameT = -1;
  private spotPlayed = false;   // we started it (so a pause from outside, stopOneShots at an era's end, is not undone)
  private spotPress(play: boolean): void {
    const w = this.web; if (!w) return;
    if (!play) { this.spotWant = false; this.spotPlayed = false; this.spotVideo?.pause(); return; }
    if (!this.spotVideo) {
      const v = document.createElement('video');
      v.src = 'assets/video/weekend_spot_1997.mp4';
      v.preload = 'auto'; v.playsInline = true; v.controls = false; v.disablePictureInPicture = true;
      v.setAttribute('disablepictureinpicture', ''); v.setAttribute('controlslist', 'nodownload noremoteplayback');
      v.addEventListener('ended', () => { this.spotWant = false; this.spotPlayed = false; this.dirty = true; });   // its last frame stays in the box
      v.addEventListener('error', () => { this.spotWant = false; if (this.web) this.web.spotLoading = null; this.dirty = true; });
      this.spotVideo = v;
    }
    const v = this.spotVideo;
    if (v.ended || (v.duration > 0 && v.currentTime >= v.duration - 0.05)) v.currentTime = 0;   // ► after the end: from the start
    if (!ledger.records.includes('spot-downloaded')) { w.spotLoading = 0; this.spotLoadAt = performance.now(); }   // the first time: the plugin fetches it
    this.spotWant = true; this.spotPlayed = false;   // not started yet: the rewind above is ours, not a pause from outside
  }
  private syncSpot(): void {
    const w = this.web;
    if (!w) return;
    const v = this.spotVideo;
    const onPage = w.onSpotPage && !this.paused && !this.pauseOpen;
    if (v && !onPage) {
      if (!v.paused) v.pause();
      this.spotWant = false; this.spotPlayed = false; if (w.spotLoading !== null) { w.spotLoading = null; this.dirty = true; }
      if (!w.onSpotPage && v.currentTime > 0) { v.currentTime = 0; this.dirty = true; }   // the page left: stopped, back to its start
    }
    if (v && this.spotWant && this.spotPlayed && v.paused && !v.ended && w.spotLoading === null) { this.spotWant = false; this.spotPlayed = false; this.dirty = true; }
    if (v && this.spotWant && onPage) {
      if (w.spotLoading !== null) {   // the band: at least 0.9 s, at most 1.5 s, then the movie
        const s = (performance.now() - this.spotLoadAt) / 1000;
        const ready = v.readyState >= 3 || (s >= 1.5 && v.readyState >= 2);
        const k = Math.min(1, s / (ready ? 0.9 : 1.5));
        if (ready && s >= 0.9) { w.spotLoading = null; if (!ledger.records.includes('spot-downloaded')) ledger.records.push('spot-downloaded'); }
        else if (Math.abs(k - w.spotLoading) > 0.02) w.spotLoading = k;
        this.dirty = true;
      }
      if (w.spotLoading === null && v.paused && !v.ended) {
        adoptOneShot(v, 'weekend_spot_1997.mp4', 'film');   // again on every play: a film that ended left the mute set
        this.spotPlayed = true;
        v.play().catch(() => { this.spotWant = false; this.spotPlayed = false; this.dirty = true; });
      }
    }
    const playing = !!v && !v.paused && !v.ended;
    // a new frame: redraw (and so upload) only then; never while it is paused or ended
    if (v && playing && v.readyState >= 2 && v.currentTime !== this.spotFrameT) { this.spotFrameT = v.currentTime; this.dirty = true; }
    w.spotFrame = v && v.readyState >= 2 ? v : null;
    w.spotTime = v ? v.currentTime : 0;
    const p = v && v.duration > 0 ? v.currentTime / v.duration : 0;
    if (w.spotPlaying !== playing || Math.abs(w.spotProgress - p) > 0.01) { w.spotPlaying = playing; w.spotProgress = p; this.dirty = true; }
  }
  private sync1997Loop(): void {
    this.syncSpot();   // S479
    let want: string | null = null;
    const quiet = this.phase === 'desktop' && !this.paused && !this.pauseOpen && !this.saver && !this.updateApp?.visible
      && !filmAudible()   // S390: the programme's own music yields to the fellowship's video on the TV
      && !gameAudible();   // S407 (97-9): and to a handheld game held before the eyes (FIT IN's own music)
    // ⚑ S351 / T34 — Release Work's own tape (tools/make_releasework_loop.py), in 1997 and in 2003 where "Release Work
    //   '97" came with him; it owns this channel while it is up, and Restorify's loop yields to it
    if (quiet && this.releaseWorkUp && (this.desktopEra === 'e1'
      || (this.desktopEra === 'e2' && !this.caleb?.open && !this.mediaPlayer?.open && !this.netvision?.open && !this.testimony?.playbackActive))) {
      want = 'releasework_loop_1997.mp3';
    }
    else if (quiet && this.desktopEra === 'e1') {
      if (this.startMap.rootOpen) want = 'rootcause_loop_1997.mp3';
      else if (this.provotype?.open && this.provotype.id === 'origin_intake_e1' && this.provotype.programmeVoice) want = 'familyform_loop_1997.mp3';
      else if (this.web?.open && this.web.onFellowshipPage && !this.kit?.open && !this.irc?.open && !this.provotype && !this.yesOpen
        && !this.packet?.open && !this.diary?.open && !this.web.midiStopped && !this.web.spotPlaying) want = 'fellowship_loop_1997.mp3';   // S474: its player's ■; S479: the spot
    }
    if (this.web) { const on = want === 'fellowship_loop_1997.mp3'; if (this.web.midiPlaying !== on) { this.web.midiPlaying = on; this.dirty = true; } }
    if (want === this.e1LoopName && (!this.e1Loop || !this.e1Loop.ended)) return;
    if (this.e1Loop) { stopClip(this.e1Loop); this.e1Loop = null; }
    this.e1LoopName = want;
    if (want) { this.e1Loop = playLoop(want); if (this.e1Loop) this.e1Loop.volume = want === 'rootcause_loop_1997.mp3' ? 0.3 : 0.35; }
  }

  /** Retry delivery as either prerequisite can arrive first; s1 still always precedes Caleb. */
  private deliverCaleb(): void {
    if (this.desktopEra === 'e2' && this.e2Stage === 'active') this.maybeLandMessage();
    if (this.messagePending && !this.messageNoticeShown && !this.caleb && this.desktopIdle() && this.screenFacing && !this.sendOffer) this.maybeAnnounceMessage();
  }

  /** ⚑ W1-D14 — while Caleb's Messenger is on screen no other corner line is drawn or spends its life over it */
  private get calebHoldsToasts(): boolean { return !!this.caleb?.open && !this.toast?.act; }

  /** ⚑ W1-D14 (walkthrough 1: "Caleb is very important here but feels lost in all the text") — his message gets the
   *  room to itself: every other window is minimised (the taskbar brings each back) or put down (its icon does), so
   *  nothing is lost and the toast that announces him and the Messenger that follows stand on a clear desktop */
  private clearDeskForCaleb(): void {
    for (const key of ['kit', 'irc', 'web', 'dossier', 'lambyrig', 'rootcause', 'media', 'netvision']) this.minimiseWindow(key);
    // Restorify and the forum are put down, not parked on the taskbar (a row of buttons is more text round him); their
    // desktop icons open them again
    if (this.restorify?.open) this.restorify.open = false;
    if (this.forum?.open) this.forum.open = false;
    this.yourFileOpen = false;
    if (this.folder1997) this.folder1997.open = false;   // put down, its pip kept: the song re-marks it (option (b))
    this.companion.open = false;   // S275: the pet is the programme's — never beside the person's window
    this.startPanels.e2.close();   // the era's "what you can do here" card: the Start menu opens it again
    this.dirty = true;
  }

  /** …and THEN he tells you (one conduction beat, two lines, both answers
   *  work). Only ever on the ordinary desktop — never over a felt window. */
  private maybeAnnounceMessage(): void {
    if (!this.messagePending || this.messageNoticeShown || !this.guideReady('message-notice')) return;
    if (this.caleb) return; // the person's window is already open: nothing to announce
    this.messageNoticeShown = true;
    this.clearDeskForCaleb();   // W1-D14
    // ⚑ S150 — ONE LINE AND THE DOT, no card (OPEN_ITEMS R3-55). The pop-up sat
    //   over the desktop beside PureMail's envelope and the two read as one
    //   choice; the Messenger's unread mark is the door, Lamby names it once.
    // ⚑ W1-D17 (walkthrough 1: "the pop-up doesn't work with Caleb's message") — the line was text only: nothing
    //   answered a press on it, and it was gone in eight seconds. It is the door now, for as long as it is up
    //   (and the Messenger's unread mark stays on the desktop after it) — still one line, no card (S150).
    // ⚑ S408 / 03-13 (his headset, 20 Nov: the toast and Lamby's balloon both pointed at the message) — Lamby says it, once;
    //   the corner line stays only for a visit whose balloons are already spent, so the door is never lost
    if (this.lambyGuide.offersLeft('e2') > 0) this.messageOfferDue = true;
    else this.toast = { text: lambyStrings.messageToast, t: 14, act: 'message-open' };
    this.lambyPoseT = 0;
    this.dirty = true;
  }

  private handleMessageNoticeClick(id: string): void {
    if (id === 'message-open') {
      this.messageNoticeOpen = false;
      this.fileLambyRecord('begun', 'message-notice', lambyStrings.witness.messageOpened);
      this.openMessenger();
      return;
    }
    if (id === 'message-notnow') {
      // DISMISSAL LAW again: it works, it files, and the door stays open —
      // the Messenger keeps its unread mark on the desktop. The era waits.
      this.messageNoticeOpen = false;
      this.fileLambyRecord('dismissed', 'message-notice', lambyStrings.witness.messageDeferred);
      ledger.assistant.dismissals += 1;
      this.dirty = true;
    }
  }

  /** the player opens the message — from Lamby's notice, or from the unread
   *  Messenger icon if they dismissed him. Same door either way. */
  private openMessenger(): void {
    if (this.caleb) { this.caleb.open = true; this.dirty = true; return; }
    if (this.calebOpenedThisSession) return;
    this.calebOpenedThisSession = true;
    this.messagePending = false;
    this.messageNoticeOpen = false;
    this.openCaleb();
  }

  /** S2R.3A — the messenger window (felt). The apparatus is not in it. */
  private openCaleb(): void {
    if (this.caleb) return;
    this.clearDeskForCaleb();   // W1-D14: he takes the screen, and the desk with it
    if (this.restorify) this.restorify.open = false;
    const thread = new CalebThreadApp();
    this.caleb = thread;
    // ⚑ S275 — the second act: he opened the private message and left the programme's reminder waiting
    if (this.restorifyReminder) { this.restorifyReminder = false; ledger.checkins.push({ id: 'reminder', witness: lambyStrings.reminderWitness }); }
    this.startProgram(calebStrings.window.title);   // S157 / R3-50: the messenger loads first
    thread.onClose = () => { thread.open = false; this.dirty = true; };
    thread.onCommit = () => this.afterGuide('accountability', () => this.openAccountabilityAlert());
    // S60 (finding E20): he pressed the notification. The felt module reports
    // the press and learns nothing; the apparatus answers it, by re-asserting
    // the block it is holding. The affordance is real — the refusal is the
    // content. (This is also the ONLY thing that could honestly happen: the
    // block lifts on the apparatus's own failure, never on a player's press.)
    // S157 / R3-52: the file he sent opens in a player, by a press
    thread.onSongArrived = () => { if (!this.folder1997?.open) { this.folder1997Unread = true; this.dirty = true; } };
    thread.onOpenAttachment = (file) => {
      if (this.mediaPlayer) return;
      this.mediaPlayer = new MediaPlayerApp(file);
      this.mediaPlayer.onClose = () => { this.mediaPlayer = null; this.dirty = true; };
      void MEDIA_PLAYER_TITLE;   // ⚑ S339: no loading box over the player (his 8 Nov: "an error that goes on top of it")
      this.dirty = true;
    };
    thread.onThreadDone = () => {
      // ⚑ S339 (his answer 14: "It becomes something Daniel says to Caleb in the conversation, and that sparks the
      //   update") — Daniel has said it. The Messenger STAYS (the conversation is theirs; the update arrives over it,
      //   and if it is put off, Caleb answers there — see armUpdate's u3 deferral). No dark monitor, no wait: the
      //   spine reads the residue filing and arms u3 at once (src/narrative/spine.ts RESIDUE_GAP). The update is still
      //   the apparatus's documented failure (PureMail: "Restorify is closing"); the press only gives it its moment.
      this.accountability = null;
      this.guideWait.clear();
      //   Any UNANSWERED summons is withdrawn: the network that issued it can no longer vouch for itself.
      this.sendOffer = null;
      this.clearExternalSendHits();
      this.toast = null;
      this.dirty = true;
    };
    this.dirty = true;
  }

  /** S2R.3B/C — the commit-press has landed, and the apparatus answers it.
   *  This is the ONLY place the two registers touch: the felt module never
   *  imports the operable one, and vice versa. */
  private openAccountabilityAlert(): void {
    if (this.accountability) return;
    const alert = new AccountabilityApp();
    this.accountability = alert;
    // ⚑ S275 — the third act: if he opened his own folder, the system says it saw (a line after the ⟨S⟩ ones, never in them)
    if (this.folder1997Seen) alert.extraSystemLine = lambyStrings.folderAlertLine;
    this.mediaPlayer?.close();   // S157: the block cuts the song — the player goes with it
    playOnce('alert_2003.mp3');   // S141: the messenger's chime, lower — care and surveillance share a voice
    if (this.caleb) alert.setChatRect(this.caleb.windowRect);
    alert.onRedactionStart = () => this.caleb?.beginRedaction();
    alert.onAlertDone = (dismissed) => {
      // The transcript stays blocked through the offered video.
      // Only closing the later system letter restores Caleb's words.
      // S2R.4: "I found something that helped others like you." If Lamby was
      // dismissed instead, the offer never comes — the era does not chase —
      // but the collapse still arrives: it was never the player's to trigger.
      if (dismissed || this.netvisionOfferedThisSession) {
        this.pureMailAt = this.t + PUREMAIL_DELAY;
        // ⚑ S209 / B18 (REVIEW_ROUND_5, ERA03-01; his "maybe also offer") — dismissing Lamby no longer costs the ad:
        //   it waits on the desktop as an unread icon. The era still does not chase; it is simply there.
        if (dismissed && !this.netvisionOfferedThisSession) this.netvisionIcon = true;
      }
      else {
        this.netvisionOfferedThisSession = true;
        this.netvisionOfferOpen = true;
        this.lambyPoseT = 0; // he arrives in that window too — same pop, one creature
      }
      this.dirty = true;
    };
    alert.onMailClosed = () => {
      // S2R.5 — the block LIFTS: the same component, run in reverse
      this.accountability?.liftStamp();
      // ⚑ S339 — the HopeRestored Messenger comes back to life: the same window, on top, its words returning
      this.clearDeskForCaleb();
      this.caleb?.beginRestore();
      this.stopReadAloud();
      this.dirty = true;
    };
    // T14: PureMail is a text-only system letter.
    alert.readAloudAvailable = false;
    this.dirty = true;
  }

  /** true while Lamby is audibly reading the letter — the now-playing row's
   *  only source of truth (it never claims anything the element isn't doing) */
  private get readAloudPlaying(): boolean {
    const a = this.pureMailVoice;
    return !!a && !a.paused && !a.ended;
  }

  private stopReadAloud(): void {
    if (!this.pureMailVoice) return;
    this.pureMailVoice.pause();
    this.pureMailVoice = null;
    this.dirty = true;
  }

  private handleNetvisionOfferClick(id: string): void {
    // ⚑ ONLY ONE OF THESE IS A BUTTON (S60, finding C12). "Not now" on the
    // "don't be discouraged" pop-up is drawn GREYED and pushes no hit rect —
    // Sérgio named this beat as coercive, and a visibly inert option is the
    // honest rendering of it: the apparatus offers a choice that is not one.
    // Nothing branches; the player is not trapped either, because the video's
    // own skip arms at 15s and Leave/pause are live throughout.
    if (id === 'netvision-watch') {
      this.netvisionOfferOpen = false;
      this.openNetVision();
    }
  }

  private openNetVision(): void {
    // S2R.4 (revised): the skip arms at 15s, not instantly — Lamby is SHOWING
    // you this, so leaving is a social act rather than a UI convenience. The
    // value lives in data/dialog/s2_caleb.json and supersedes s2_media.json's.
    this.netvision = new NetVisionPlayerApp({
      skipDelaySeconds: calebStrings.video.skipDelaySeconds
    });
    this.netvision.onClosed = (result) => {
      this.netvision = null;
      void result;   // S339: an interrupted video no longer raises Caleb's "1 new message"
      if (this.caleb) this.pureMailAt = this.t + PUREMAIL_DELAY;
      this.dirty = true;
    };
    this.dirty = true;
  }

  /**
   * Lamby's two-line dialog — ONE layout, used by his debut (S2R.1) and by the
   * video offer (S2R.4), because they are the same window and used to carry the
   * same bug.
   *
   * Session 49 (finding 3, Sérgio: "Welcome back Daniel… renders out of frame"):
   * both drew their lines with a bare `fillText` at a fixed inset inside a
   * 300px-wide frame. That leaves 252px of room, and BOTH first lines are wider
   * than that — "Welcome back, Daniel. We kept your room ready." measures 277px
   * and "I found something that helped others like you." 277px — so each spilled
   * ~25px (about four characters) past the window's right bevel and onto the
   * desktop behind it. The window was centred on the monitor the whole time; it
   * was the TEXT that was out of its frame.
   *
   * Fixed twice over, because every string here is still PLACEHOLDER pending
   * Sérgio's voice pass and a layout that merely just-fits is a trap: the frame
   * is wider, AND the lines wrap to the real measured width. A wrapped line is
   * still ONE line of Lamby speech — the ≤2-lines-per-conduction-beat law is
   * about utterances, not rendered rows.
   */
  private drawLambyDialog(
    W: number, H: number, title: string, line1: string, line2: string,
    opts: { dy?: number; hideChar?: boolean } = {}
  ): ui.ContentRect {
    const { ctx } = this;
    const dw = 348; const dh = 138;
    const dx = Math.round((W - dw) / 2);
    const dy = opts.dy ?? Math.round((H - dh) / 2);
    // Callers publish dismissal as the X on the first greeting, or as their explicit Not now button.
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.beige);
    // Session 60: the little blocky mark this window used to carry is gone —
    // it is the SAME Lamby here as everywhere else (src/desktop/apps/lambyChar.ts,
    // the single definition), just small and seated in his own column. The
    // hero beats pass `hideChar` because they already draw him full size above.
    // 0.38 is the size at which his paperclip (which reaches ~84px left of his
    // centre at scale 1) clears the window's own bevel instead of being cut by it
    if (!opts.hideChar) this.drawLambySeated(c.x + 44, c.y + 48, 0.38);
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.black;
    const textX = c.x + (opts.hideChar ? 10 : 78);
    const maxW = c.w - (opts.hideChar ? 10 : 78) - 8; // his column, and a margin off the bevel
    let row = 0;
    for (const line of [line1, line2]) {
      for (const wrapped of ui.wrapText(ctx, line, maxW)) {
        ctx.fillText(wrapped, textX, c.y + 10 + row * 13);
        row++;
      }
    }
    return c;
  }

  /** Lamby, drawn from the one definition. `appear` for his first CYCLE on
   *  screen (the Clippy-lineage pop), `idle` after — the rig's own grammar. */
  private drawLambySeated(cx: number, cy: number, scale: number): void {
    const action: LambyAction = this.lambyPoseT < 3.2 ? 'appear' : 'idle';
    drawLambyChar(this.ctx, cx, cy, {
      mood: 'cheerful', action, t: this.lambyPoseT, moodStart: 0, scale
    });
  }

  /**
   * ⚑ THE DEBUT (S2R.1, rebuilt Session 60) — one full-screen conduction beat:
   * Lamby at full size, his two lines under him, and two answers that both
   * work. Used for BOTH his introduction and his presentation of Restorify, so
   * the two beats read as one creature saying two things, not two popups.
   */
  private drawE2Conduction(
    W: number, H: number, title: string, line1: string, line2: string,
    accept: { label: string; id: string }, dismiss: { label: string; id: string }, dismissAsClose = false
  ): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.tealDark);
    this.drawLambySeated(Math.round(W / 2), 106, 0.85);
    const c = this.drawLambyDialog(W, H, title, line1, line2, { dy: 200, hideChar: true });
    const by = c.y + c.h - 26;
    ui.button(ctx, c.x + c.w - 104, by, 96, 18, accept.label, { hover: this.hover === accept.id });
    this.hits.push({ x: c.x + c.w - 104, y: by, w: 96, h: 18, id: accept.id });
    // ⚑ S227 / W1-D1 (walkthrough 1: "Remove the first Not Now button in 2003") — on Lamby's first greeting the
    //   dismissal is the window's own close box, not a second button beside "hello": the dismissal law still holds
    //   (it works and is filed exactly as the button was), the greeting just no longer offers two doors at once
    const cb = (c as { closeBox?: { x: number; y: number; w: number; h: number } }).closeBox;
    if (dismissAsClose && cb && cb.w > 0) { this.hits.push({ ...cb, id: dismiss.id }); return; }
    ui.button(ctx, c.x + 8, by, 96, 18, dismiss.label, { hover: this.hover === dismiss.id });
    this.hits.push({ x: c.x + 8, y: by, w: 96, h: 18, id: dismiss.id });
  }

  /** finding B8 — the notice that a message arrived. Lamby's window, on the
   *  ordinary desktop, never over the felt one. */
  private drawMessageNotice(W: number, H: number): void {
    const { ctx } = this;
    const c = this.drawLambyDialog(W, H, lambyStrings.messageTitle,
      lambyStrings.messageLine1, lambyStrings.messageLine2);
    const by = c.y + c.h - 26;
    ui.button(ctx, c.x + c.w - 86, by, 78, 18, lambyStrings.messageOpen, { hover: this.hover === 'message-open' });
    ui.button(ctx, c.x + 8, by, 96, 18, lambyStrings.messageNotNow, { hover: this.hover === 'message-notnow' });
    this.hits.push({ x: c.x + c.w - 86, y: by, w: 78, h: 18, id: 'message-open' });
    this.hits.push({ x: c.x + 8, y: by, w: 96, h: 18, id: 'message-notnow' });
  }

  private drawNetvisionOffer(W: number, H: number): void {
    const { ctx } = this;
    const c = this.drawLambyDialog(W, H, lambyStrings.videoOfferWindowTitle,
      lambyStrings.videoOfferLine1, lambyStrings.videoOfferLine2);
    const by = c.y + c.h - 26;
    ui.button(ctx, c.x + c.w - 86, by, 78, 18, lambyStrings.videoOfferWatch, { hover: this.hover === 'netvision-watch' });
    // greyed, and no hit rect — see handleNetvisionOfferClick's own note
    ui.button(ctx, c.x + 8, by, 96, 18, lambyStrings.videoOfferNotNow, { disabled: true });
    this.hits.push({ x: c.x + c.w - 86, y: by, w: 78, h: 18, id: 'netvision-watch' });
  }

  /** Lamby's "Begin" chip: files the greeting as begun, then opens Restorify */
  private beginRestorify(fromGreeting: boolean): void {
    if (fromGreeting) this.fileLambyRecord('begun', 'first-greeting', lambyStrings.witness.lambyBegun);
    this.e2Stage = 'active';
    this.e2StageT = 0;
    this.openRestorify();
  }

  /** DISMISSAL LAW (R28 amendment 2): always works, always files. Lamby does
   *  not return until the player opens Restorify themselves (the icon). */
  private dismissLamby(): void {
    this.fileLambyRecord('dismissed', 'first-greeting', lambyStrings.witness.lambyDismissed);
    ledger.assistant.dismissals += 1;
    this.e2Stage = 'active';
    this.e2StageT = 0;
    // S150 — the system says where the program went (R3-49); Lamby stays quiet
    this.toast = { text: lambyStrings.dismissedToast, t: 7 };
    this.openRestorify();
    this.dirty = true;
  }

  private eraSkin(): { clock: string; brand: string; status: string; icons: string[] } {
    if (this.desktopEra === 'e1') {
      return {
        clock: strings.desktop.clock,
        brand: strings.splash.title,
        status: '',
        icons: [strings.desktop.iconA, strings.desktop.iconIrc]
      };
    }
    const skins = strings.desktop.eraSkins as unknown as Record<string, {
      clock: string; brand: string; status: string; icons: string[];
    }>;
    return skins[this.desktopEra];
  }

  private desktopColors(): { bg: string; panel: string; text: string } {
    switch (this.desktopEra) {
      case 'e2': return { bg: ERA1.titleBlue, panel: ERA1.navy, text: ERA1.white };
      case 'e3': return { bg: ERA1.beige, panel: ERA1.olive, text: ERA1.black };
      case 'e4': return { bg: ERA1.black, panel: ERA1.greyDark, text: ERA1.silver };
      default: return { bg: ERA1.teal, panel: ERA1.navy, text: ERA1.black };
    }
  }

  get updateArmed(): boolean {
    return this.updateApp !== null;
  }

  /** a SEND offer lands (script §4: a summons, not a door). An icon appears;
   *  its window carries the reason + Turn-and-look / Not-now. Both file. */
  offerSend(id: string): void {
    if (!this.reinterp || this.sendOffer) return;
    const def = (sendsData as unknown as { sends: { id: string; offer: { icon: string } }[] })
      .sends.find(s => s.id === id);
    if (!def) return;
    this.sendOffer = { id, open: false };
    // ⚑ S362 / H38 (his headset, 10 Nov 20:48: "'Next task' … confusing next to the information sent by Lamby") — the
    //   toast that announces the icon says what the task's window and Lamby say (src/narrative/sendText.ts), not just its label
    this.afterGuide('send-toast', () => { this.toast = { text: sendSummary(id) || def.offer.icon, t: 9 }; this.dirty = true; });
    this.dirty = true;
    this.sendOfferVersion++;
  }

  /** The spine reads this as "hold your breath" (src/narrative/spine.ts). It
   *  now covers a live summons OR a modal narrative beat: a send offer must
   *  never surface on top of S2R.3's felt window, and u3 must not arm while
   *  the Caleb thread is still running. */
  get sendOfferPending(): boolean {
    // ⚑ S223 cloud / W1-D16 (walkthrough 1: "Caleb's message conflicts with the rest of the mail arriving") — his
    //   message lands at `testimony-online`, and in the same frame the spine offered the Route sheet. While Caleb's
    //   door-toast is up the summons now waits; if the toast passes unanswered the summons arrives after it, and if
    //   the player presses it the Caleb thread holds the spine as before (W1-D17 made the toast a door).
    // ⚑ S339: once Daniel has said it, the Messenger stays on screen but no longer holds the spine
    return this.sendOffer !== null || this.messagePending || (this.caleb !== null && this.caleb.phase !== 'done') || this.e4HoldsTheSpine
      || this.toast?.act === 'message-open';
  }

  /** ⚑ S223 cloud / W1-D7 (walkthrough 1: "The helper keeps showing lines while your story's videos play") — a
   *  picture or a sound of the fiction's is moving by its own clock: his story's clips, preview, export and page; the
   *  song Caleb sent; Lamby's video; the alert's timed holds and the network failing. The frame's helper reads this
   *  (engine/app.ts) and stays silent — and its idle clock restarts — until it is false. Play/pause: a paused clip
   *  is not playing, so a player who stops the tape and wanders is still helped. */
  get fictionPlaying(): boolean {
    return !!this.testimony?.playbackActive
      || !!this.mediaPlayer?.playing
      || !!this.netvision?.open
      || !!this.accountability?.autoRunning
      || !!this.caleb?.blackingOut;
  }

  /**
   * ⚑ S76 — ERA 4 OWNS ITS OWN CLOCK, and the spine must not run one against it.
   *
   * `src/narrative/spine.ts` (outside this session's fence) still carries a
   * placeholder `E4_HOLD = 22` — twenty-two seconds after arriving in E4 it
   * arms the bare final restart and closes the piece. That was a stand-in for
   * an era that did not exist yet. It exists now, it is four sessions long, and
   * a 22-second timer would end it while the player is still looking out of the
   * window.
   *
   * So the era holds the spine's breath the same way a live summons or a modal
   * narrative beat already does — one honest sentence: while E4 is running and
   * has not handed off, the spine has no business here. ⚑ The hand-off is
   * S79's: when the ball is over, `E4Shell.handOff()` releases this and the
   * bare restart arms exactly as the spine always meant it to.
   */
  private get e4HoldsTheSpine(): boolean {
    return this.desktopEra === 'e4' && this.e4 !== null && !this.e4.handedOffToClose;
  }

  private resolveSend(outcome: 'visited' | 'declined'): void {
    if (!this.sendOffer) return;
    const id = this.sendOffer.id;
    this.sendOffer = null;
    this.clearExternalSendHits();
    this.dirty = true;
    this.sendOfferVersion++;
    this.onSendResolve?.(id, outcome);
    // ⚑ S408 / 03-11 (his 21 Nov answer: "Yes, or even a manuel, brochure something") — the women's-group task's "Go there"
    //   opens its one page here, on the monitor (it used to file and change nothing)
    if (outcome === 'visited' && id === 's1' && this.desktopEra === 'e2') this.openWomensTrack();
    this.maybeLandMessage();
  }
  private openWomensTrack(): void {
    if (this.womensTrack?.open) return;
    const wt = new WomensTrackApp();
    wt.onClose = () => { this.womensTrack = null; this.dirty = true; this.wayBack('e2'); };
    this.womensTrack = wt;
    meetWord('dependency', 'e2-womens-track');   // the Lexicon: where the word reached him
    this.dirty = true;
  }

  private drawSendOffer(W: number, H: number): void {
    this.drawSendOfferInto(this.ctx, this.hits, W, H);
  }

  /** ⚑ Phase 7 — the summons' icon on Daniel's own desktop, in the icon pass (x 12 · y 188, the grid's free cell) */
  private drawSendOfferIcon(ctx: CanvasRenderingContext2D, hits: Hit[]): void {
    if (!this.sendOffer || this.sendOffer.open) return;
    const def = (sendsData as unknown as { sends: { id: string; offer: { icon: string } }[] }).sends
      .find(s => s.id === this.sendOffer?.id);
    // ⚑ S408 / 03-6 — 2003's first column closes up where Care Log was (one slot higher)
    if (def) this.drawIconInto(ctx, hits, this.desktopEra === 'e1' ? 10 : E2_COL1, this.desktopEra === 'e2' ? 140 : 188, def.offer.icon, 'icon-send');
  }

  /**
   * ⚑ S87 — THE SEND OFFER'S GEOMETRY, factored out so it can be drawn into
   * ANY context/hit table — Daniel's own (the ordinary call above, unchanged
   * pixels) or `drawSendOfferExternal` below, which era3Devices.ts's workstation
   * uses. Daniel's monitor is dead for the whole of E3 (S61) and stays that
   * way; the offer needs a live screen to draw on at all, so it draws on
   * Vera's workstation instead, exactly the technique already used for the u4
   * ritual (`era3Devices.ts`'s `RITUAL_OFFSET`/`drawWorkstation`).
   *
   * ⚑ THE DECLINE-ONLY GATE IS LIFTED — 2026-08-17, on measurement, not on
   * mood. S87 built it because s3/s4 share the machinery that flew the s2
   * dolly at 6.874 m/s against a 0.43 m/s envelope, sixteen times over. Sérgio
   * has since chosen the fix (checklist D-B: lengthen, don't blink-cut) and
   * `CAMERA_POSES.dollySeconds` is now 39 s, wired to the real call site.
   *
   * ⚑ THE NUMBERS THAT LIFTED IT, from `node tools/shots.mjs comfort` with a
   * sampling window long enough to watch the whole leg: s3 and s4 fly 4.65 m
   * and measure **0.279 m/s** — comfortably inside on the linear axis and
   * inside on the rotational one too. s2's 8.87 m is the long leg and the one
   * that set 39.
   *
   * ⚑ WHAT IS STILL TRUE, and belongs to whoever reads this next: the 0.43 m/s
   * envelope is DESKTOP-MEASURED and **A11, the in-headset pass, has never run
   * in this project's history**. These legs are inside a threshold nobody has
   * validated in stereo. That is a far better position than sixteen times over
   * it — but it is not the same as proven comfortable, and the first person
   * into a headset should watch this seam specifically.
   */
  private drawSendOfferInto(ctx: CanvasRenderingContext2D, hits: Hit[], W: number, H: number): void {
    if (!this.sendOffer) return;
    const def = (sendsData as unknown as {
      sends: { id: string; offer: { icon: string; lines: string[]; go: string; decline: string } }[];
    }).sends.find(s => s.id === this.sendOffer?.id);
    if (!def) return;
    if (!this.sendOffer.open) {
      // Daniel's desktop draws the icon with its other icons (drawSendOfferIcon); a borrowed screen draws it here
      if (ctx !== this.ctx) this.drawIconInto(ctx, hits, 10, 200, def.offer.icon, 'icon-send');
      return;
    }
    const dw = 300; const dh = ctx === this.ctx ? 168 : 150;
    const dx = Math.round((W - dw) / 2); const dy = Math.round((H - dh) / 2);
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, def.offer.icon, true);
    ui.setFont(ctx, 9);
    ctx.fillStyle = ERA1.black;
    def.offer.lines.forEach((line, i) => ctx.fillText(line, c.x + 10, c.y + 6 + i * 12));
    // ⚑⚑ RE-GATED 2026-08-21, and the lift was my error. I removed S87's
    // decline-only gate on COMFORT evidence — the dolly is now 39 s and all
    // three legs measure inside the envelope, which was true and was not the
    // whole question. I verified the JOURNEY and never checked the ARRIVAL.
    //
    // `data/sends.json` targets s3 at `{kind:"bay", yaw:0}` and s4 at
    // `{kind:"facet", facet:"transmasc"}` — both authored for the RETIRED
    // radial/hexagon layout, and s4's facet belongs to Room 3, which does not
    // exist in Era 3 at all. So accepting either flies the camera at a
    // destination that is not there: Sérgio hit a white box on the table, a
    // fly-over that locked, and a beat that vanished — and lost the whole era
    // to it (WALKTHROUGH_2026-08-21 §C).
    //
    // ⚑ This is the project's own dominant bug class wearing a new coat:
    // content that cannot be met. The comfort numbers were real evidence about
    // the wrong thing. Decline still files a genuine outcome and lets the era
    // advance, so E3 is playable with the gate on — which it is not with the
    // gate off. RESTORE THIS ONLY AFTER RETARGETING s3/s4 TO PLACES THAT EXIST
    // IN E3 UNDER THE THREE-ROOM MODEL, verified by arriving at them.
    const allowVisit = this.sendOffer.id !== 's3' && this.sendOffer.id !== 's4';
    if (allowVisit && ctx === this.ctx) {
      // ⚑ S339 (his 8 Nov / T21: "the next task has two areas of interaction… we're missing an indication that we can
      //   explore other stuff") — ONE button, inside its box; the close box puts the task down on the desktop (its
      //   icon waits there, nothing filed) and a line under the text says so
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.navy;
      ui.wrapText(ctx, polish.sendExplore, c.w - 20).forEach((l, i) => ctx.fillText(l, c.x + 10, c.y + c.h - 50 + i * 11));
      ui.setFont(ctx, 10);
      const gw = Math.ceil(ctx.measureText(polish.sendGo).width) + 28;
      ui.button(ctx, c.x + c.w - gw - 8, c.y + c.h - 26, gw, 20, polish.sendGo, { hover: this.hover === 'send-go', primary: true });
      hits.push({ x: c.x + c.w - gw - 8, y: c.y + c.h - 26, w: gw, h: 20, id: 'send-go' });
      hits.push({ ...c.closeBox, id: 'send-wait' });
      return;
    }
    if (allowVisit) {
      ui.button(ctx, c.x + c.w - 190, c.y + c.h - 26, 182, 18, polish.sendGo, {});
      hits.push({ x: c.x + c.w - 190, y: c.y + c.h - 26, w: 182, h: 18, id: 'send-go' });
    }
    const declineW = allowVisit ? 70 : dw - 16;
    ui.button(ctx, c.x + 8, c.y + c.h - 26, declineW, 18, def.offer.decline, {});
    hits.push({ x: c.x + 8, y: c.y + c.h - 26, w: declineW, h: 18, id: 'send-decline' });
  }

  /** ⚑ S87 — the workstation composite (era3Devices.ts, via the E4 bridge; see the
   *  DesktopOS constructor's `setE4Bridge` call). `W`/`H` are always
   *  `ERA1_CANVAS`'s own — the same logical surface the u4 ritual draws at,
   *  which is why the caller can reuse `RITUAL_OFFSET` for both. */
  drawSendOfferExternal(ctx: CanvasRenderingContext2D): void {
    this.externalSendHits = [];
    this.drawSendOfferInto(ctx, this.externalSendHits, ERA1_CANVAS.width, ERA1_CANVAS.height);
  }

  /**
   * ⚑ S104 — AND IT HAS TO BE EMPTIED WHEN NOBODY IS DRAWING IT.
   *
   * `drawSendOfferExternal` clears and refills this list every time it runs, so
   * it is correct for exactly as long as it keeps being called. The moment Era 3
   * ends it stops being called and the list keeps its last contents **forever** —
   * a control published as live on a surface that is not in the room any more.
   *
   * Review round 1 blamed `os.hits` for this and `os.hits` is innocent: `draw()`
   * clears it on its first line and the Era-4 branch pushes only `e4-touch`
   * before returning. It was THIS list, and it was found the way these always
   * are — `tools/walk.mjs` collects rects reflectively from any field whose name
   * ends in `hits`/`rects`, aimed at Era 2's `icon-send` in Era 4, projected it
   * through the visor plane, and pressed the frame's pause button instead. Three
   * runs and two sessions were spent concluding the piece was stuck.
   *
   * ⚑ The fix is not "make the walker smarter". A rect list that outlives its
   * surface is wrong for any reader — a probe, a check, or a person reasoning
   * about the code. Empty it.
   */
  private clearExternalSendHits(): void {
    if (this.externalSendHits.length) this.externalSendHits = [];
  }

  /** ⚑ S87 — whether the workstation has anything to composite this frame. */
  get sendOfferActive(): boolean {
    return this.sendOffer !== null;
  }

  /** ⚑ S87 — bumped on every `sendOffer` change; era3Devices.ts folds it into
   *  the workstation screen's own dirty-upload version so a real change (offered,
   *  opened, resolved) re-uploads the texture without polling every frame. */
  get sendOfferVersionNum(): number {
    return this.sendOfferVersion;
  }

  /** ⚑ S87 — resolves a click against the geometry `drawSendOfferExternal`
   *  just drew. era3Devices.ts owns the workstation's own ray→logical-canvas
   *  conversion (its plane orientation differs from the desktop monitor's),
   *  so this takes already-local coordinates rather than a world ray. Returns
   *  whether the click landed on anything, exactly like the room's other
   *  device-screen handlers (`handleWorkstationPointer`'s own callees). */
  handleSendOfferExternalClick(x: number, y: number): boolean {
    const hit = this.externalSendHits.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (!hit) return false;
    if (hit.id === 'icon-send') {
      if (this.sendOffer) { this.sendOffer.open = true; this.toast = null; this.sendOfferVersion++; }
      return true;
    }
    if (hit.id === 'send-go') { this.resolveSend('visited'); return true; }
    if (hit.id === 'send-decline') { this.resolveSend('declined'); return true; }
    return false;
  }

  private setPhase(p: Phase): void {
    this.phase = p;
    this.phaseT = 0;
    this.dirty = true;
    this.emitOpeningProfile();
  }

  openingProfileSnapshot(): OpeningProfileSnapshot {
    const stage = this.phase === 'r_post' || this.phase === 'r_boot' || this.phase === 'r_splash' ? 'boot'
      : this.phase === 'r_profile' ? 'profile'
        : this.phase === 'r_recap' ? 'recap'
          : 'inactive';
    return {
      active: this.reinterp && stage !== 'inactive',
      stage,
      icon: this.profileIcon,
      chips: [...this.profileChips],
      goal: this.profileGoal,
      filed: this.profileFiled
    };
  }

  private emitOpeningProfile(): void {
    if (!this.reinterp) return;
    this.onOpeningProfileChange?.(this.openingProfileSnapshot());
  }

  private clearProfileTags(): void {
    for (let i = ledger.tags.length - 1; i >= 0; i--) {
      if (ledger.tags[i].startsWith('profile:')) ledger.tags.splice(i, 1);
    }
  }

  /** The witness flip completed its return — the found file appears on the
   *  desktop. Session 60: FILED SILENTLY. It used to raise a "Dossier updated"
   *  toast, which is exactly the advertising the easter-egg rules forbid (S55's
   *  lamby_rig.exe: never advertised, never rewarded). Nothing announces it;
   *  it is simply there, for the player who looks at their own desktop. */
  unlockDossier(): void {
    if (this.dossierUnlocked) return;
    this.dossierUnlocked = true;
    if (!ledger.dossier.includes('card1')) ledger.dossier.push('card1');
    this.dirty = true;
  }

  // ── update / draw ──────────────────────────────────────────────────────
  update(dt: number): void {
    // ⚑ S401 (job 29 D2) — the file's item changes on the glass when something is filed: two redraws, lit and unlit
    if (this.reinterp && (this.desktopEra === 'e1' || this.desktopEra === 'e2')
      && this.fileWatch.tick(dt, this.desktopEra, this.desktopEra === 'e2' ? ['e1', 'e2'] : ['e1'])) this.dirty = true;
    const highlights = ledger.view.highlights === true;
    if (highlights !== this.highlightPreference) {
      this.highlightPreference = highlights; this.dirty = true;
      if (this.e4) this.e4.browser.version++;
    }
    if (!this.paused) this.guideWait.tick(dt, this.reinterp && this.lambyGuide.active);
    if (this.paused) this.updateLambyGuide(0);
    if (!this.paused && this.startMap.update(dt)) this.dirty = true;
    if (this.setup?.open) {
      if (!this.paused) this.setup.update(dt);
      if (this.setup.dirty) { this.setup.dirty = false; this.dirty = true; this.draw(); }
      return;
    }
    if (!this.paused) this.modalCalm = Math.max(0, this.modalCalm - dt);
    if (this.pendingUpdate && !this.modalCalm && !this.pauseOpen && !this.wotdOpen && this.guideReady('pending-update')) {
      const key = this.pendingUpdate; this.pendingUpdate = null; this.armUpdate(key);
    }
    this.idleSeconds += dt;
    this.flushTestimonyToast();   // S223 cloud / W1-B3 — the offer's line, once the check-in card has closed
    this.updateSaver(dt);
    if (this.testimony?.open) { this.testimony.update(dt); if (this.testimony.dirty) this.dirty = true; }   // S205
    else this.testimony?.syncSound();   // S358 / H04 — shut, its sound stops with it
    if (this.folder1997?.open) { this.folder1997.update(dt); if (this.folder1997.dirty) { this.folder1997.dirty = false; this.dirty = true; } }   // S339: the upload bar
    this.deliverCaleb();
    this.maybePause();
    this.maybeWotd();   // S209 / P7-47
    this.updateStartPanel(dt);   // S229 / W1-A6
    // ⚑ S201 — Lamby's "while you wait": once, on a quiet 2003 desktop, after the thread was recommended
    if (!this.lambyWaitShown && this.desktopEra === 'e2' && this.e2Stage === 'active' && this.forumRecommended
        && !this.forum && this.idleSeconds > 30 && this.desktopIdle() && !this.toast && this.guideReady('while-waiting')) {
      this.lambyWaitShown = true;
      this.toast = { text: forumStrings.lambyWait, t: 8 };
      this.lambyPoseT = 0;
      this.dirty = true;
    }
    this.t += dt;
    this.phaseT += dt;
    if (this.paused) {
      // Esc/pause silences Lamby's reading too — "the game's pause literally
      // pauses audio, it does not keep playing silently" (tapeAudio's own
      // doctrine, applied to the one element os.ts owns).
      if (this.readAloudPlaying) this.pureMailVoice?.pause();
      if (this.needsDraw) this.draw();   // S406 / H4: the pause card is drawn once, not every frame it stands
      return;
    }
    if (this.pureMailVoice?.paused && !this.pureMailVoice.ended) {
      void this.pureMailVoice.play().catch(() => { /* autoplay policy — never thrown */ });
    }

    if (this.phase === 'boot') {
      const next = Math.min(Math.floor(this.phaseT / BOOT_CPS), this.bootTotal);
      if (next !== this.bootChars) { this.bootChars = next; this.dirty = true; }
      if (this.bootChars >= this.bootTotal && this.phaseT > BOOT_HOLD) this.setPhase('splash');
    }
    if (this.phase === 'splash' && this.phaseT >= SPLASH_SECONDS) this.setPhase('name');
    if (this.phase === 'r_post') {
      const lines = (opening.o2_post_lines as string[]).length;
      const next = Math.min(Math.floor(this.phaseT / R_POST_LINE_S) + 1, lines);
      if (next !== this.rPostLines) { this.rPostLines = next; this.dirty = true; }
      if (this.phaseT >= lines * R_POST_LINE_S + R_POST_HOLD) { this.rBootChars = 0; this.setPhase('r_boot'); }
    }
    if (this.phase === 'r_boot') {
      const next = Math.min(Math.floor(this.phaseT / BOOT_CPS), this.rBootTotal);
      if (next !== this.rBootChars) { this.rBootChars = next; this.dirty = true; }
      if (this.rBootChars >= this.rBootTotal && this.phaseT > this.rBootTotal * BOOT_CPS + R_BOOT_HOLD) this.startReinterpSplash();
    }
    if (this.phase === 'r_splash') {
      this.dirty = true;   // the loading bands travel
      if (this.phaseT >= R_SPLASH_SECONDS) this.setPhase('r_profile');
    }
    if (this.phase === 'name' && this.greeting && this.phaseT > 2.8) {
      this.setPhase('desktop'); // empty desk — the kit is the only way in (S1.1)
    }
    // reinterp: the guide thread's floppy side-message carries this nudge
    // (R28-2a) — two simultaneous "insert the disk" surfaces would compete.
    // The shipped baseline keeps its toast exactly as-is.
    if (this.phase === 'desktop' && !this.kit && !this.kitToastShown && this.phaseT > 6
        && !this.reinterp) {
      this.kitToastShown = true;
      this.toast = { text: strings.desktop.kitToast, t: 8 };
      this.dirty = true;
    }
    if (this.phase === 'desktop' && this.kit) this.kit.update(dt);
    if (this.programSplash) {
      this.programSplash.t += dt;
      this.dirty = true;
      if (this.programSplash.t >= PROGRAM_SPLASH_SECONDS) this.programSplash = null;
    }
    if (this.mediaPlayer) this.mediaPlayer.update(dt);
    this.syncRestorifyLoop();
    this.sync1997Loop();
    // S275 — the pet's LCD runs in 2003 whether its window is up or not (the keychain on the desk shows it)
    if (this.desktopEra === 'e2') { this.companion.update(dt); if (this.companion.dirty) { this.companion.dirty = false; if (this.companion.open) this.dirty = true; } }
    if (this.phase === 'desktop' && this.web?.open && this.web.update(dt)) this.dirty = true;
    if (this.phase === 'desktop' && this.rootCause) this.rootCause.update(dt);
    if (this.phase === 'desktop' && this.irc) this.irc.update(dt);
    if (this.phase === 'desktop' && this.packet) this.packet.update(dt);
    if (this.phase === 'desktop' && this.diary) this.diary.update(dt);
    // ⚑ S407 (97-14) — the collapse's song, handed on when the diary shut: it keeps dying under the cascade, and once the
    //   pile has come and gone it is out within 1.5 s (DiaryApp.fadeSong)
    if (this.collapseSong) {
      if (this.updateApp?.cascading) this.collapseSawCascade = true;
      if (!this.collapseSong.fadeSong(dt, this.collapseSawCascade && !this.updateApp?.cascading)) this.collapseSong = null;
    }
    if (this.phase === 'desktop' && !this.diary && this.t >= this.diaryPendingAt && this.guideReady('diary')) this.openDiary();
    // S272 — the letter: the extras (Root Cause, the racket) have their turn between the form and the signature
    if (this.phase === 'desktop' && this.packetDueFrom !== Infinity && this.desktopEra === 'e1') {
      // S306: count the balloon wait only once the letter is otherwise due.
      this.packetQuiet = this.e1BeatsQuiet() ? this.packetQuiet + dt : 0;
      const racket = ledger.provotypes.some(p => p.id === 'pillow');
      const waited = racket || this.t - this.packetDueFrom >= (isSpeedrun() ? PACKET_WAIT_SPEEDRUN : PACKET_WAIT);
      if (waited && this.packetQuiet >= 1.2 && this.guideReady('packet')) { this.packetDueFrom = Infinity; this.packetQuiet = 0; this.openPacket(); }
    }
    // the fallback: if the player never turns to witness the record, Rob
    // escalates anyway once the deadline passes (main-parity — the flip is
    // the earned path, not a hard gate)
    // ⚑ P8 (headset B, 1 Nov: after Rob's "i don't want to go." — "it stopped… I don't know what to do"): the chat
    //   closes itself, so Lamby can speak. ⚑ S280 (his, 1 Nov: "we want to give space for people to try out… an
    //   intermission… a fake defiance") — Lamby's 'form' line now offers time ("you might not want to file Rob's
    //   form…"), and only when the time is up does the form open itself. No rule asks the visitor to find the next
    //   thing (2026-10-10): the piece takes them there, after a breath.
    if (this.chatCloseAt !== Infinity && this.t >= this.chatCloseAt && this.phase === 'desktop' && this.desktopEra === 'e1') {
      this.chatCloseAt = Infinity;
      if (this.irc && !this.provotype) { this.irc.open = false; this.dirty = true; }
    }
    // ⚑ S343 / T35 — Root Cause comes BEFORE the Family Form: while the game is open, the intermission does not run
    // ⚑ S362 / H33 — and while Release Work (Lamby's other answer to "what now?") is open: the form waits for it too
    if (this.formAutoAt !== Infinity && (this.startMap.rootOpen || (this.provotype?.open && this.provotype.id === 'pillow'))) this.formAutoAt += dt;
    if (this.formAutoAt !== Infinity && this.t >= this.formAutoAt && this.phase === 'desktop' && this.desktopEra === 'e1') {
      if (this.provotype || ledger.provotypes.some(p => p.id === 'origin_intake_e1')) this.formAutoAt = Infinity;
      else if (!this.packet?.open && !this.diary?.open && !this.kit?.open && !this.rootCause?.open && !this.provotypeBusy() && this.guideReady('form-forced')) {
        // ⚑ S281 (his, 1 Nov: "instead of opening itself … a message from lamby … that it is time for you to go, and
        //   even you say no, it forces you to by always opening the file when you touch something, that helps create
        //   space for refusal and breakage of the system") — Lamby says it (lambyGuide formForced); from here every
        //   press on the desktop that is not Lamby's own, Start, the menu or Leave opens the form instead
        this.formAutoAt = Infinity;
        if (this.irc) this.irc.open = false;
        this.formForced = true; this.dirty = true;
      }
    }
    if (this.escalationFallbackAt !== Infinity) {
      // quiet time counts in full, busy time at half (a player who keeps clicking is never left without the
      //   escalation: the S226 four-era walk stalled 1997 here), and nothing counts while Rob's picture is open
      if (!this.yesOpen) this.escalationQuietT += this.idleSeconds > 4 ? dt : dt * 0.5;
      if (this.escalationQuietT >= ESCALATION_FALLBACK && this.guideReady('escalation')) this.escalate();
    }
    if (this.phase === 'desktop' && this.provotype) this.provotype.update(dt);
    if (this.phase === 'desktop' && this.restorify?.open && !this.startMapSilent) this.restorify.update(dt);
    if (this.phase === 'desktop' && this.lambyRigFile?.open) this.lambyRigFile.update(dt);
    // ⚑ S76: the ritual and the era's shell tick regardless of the phase, and
    // the two other phase gates around them are gone. Every other window here
    // is a window ON this canvas, so gating them on `desktop` is right; these
    // two are not — u4 draws on Vera's workstation and the shell draws on the visor,
    // both in the room, and a canvas that happens to be dark must not stop a
    // ritual the player is watching somewhere else. (It also makes the review
    // jumps honest: `?era=3` + the update4 button now actually runs.)
    // ⚑ S408 / 03-19 — while the 2003 update waits, its clock stands still as long as he is playing or reading (the phone in
    //   the hand, Harbor, his file, the "1997" folder, a player, Lamby's line), up to DEFER_HOLD_MAX: then it comes back
    if (this.updateApp) this.updateApp.update(this.deferBusy(dt) ? 0 : dt);
    // the era's shell keeps its own slow clock (the standby light, quantised —
    // see space.ts). It runs whether or not the device has been touched.
    // S105: its `version` is read below, the way era3Devices reads it for the visor.
    const e4VersionBefore = this.e4?.version ?? 0;
    if (this.e4) this.e4.update(dt);
    if (this.phase === 'desktop' && this.netvision) this.netvision.update(dt);
    // S2R.3–S2R.6: the person's window and the apparatus's answer to it
    // ⚑ S408 / 03-14 — the conversation's clock starts when the Messenger has loaded, not under its loading box
    if (this.phase === 'desktop' && this.caleb && !this.loadingWindow(calebStrings.window.title)) this.caleb.update(dt);
    if (this.phase === 'desktop' && this.accountability) this.accountability.update(dt);
    // ⚑ S339 (his answer 14 / T13) — Caleb no longer knocks during the video or the network's failure: no corner toast,
    //   no "1 new message". The order is the video → the network tried → the 404 → PureMail → THEN the Messenger.
    if (this.t >= this.pureMailAt && !this.netvisionOfferOpen && !this.netvision?.open && !this.caleb?.blackingOut && this.guideReady('pure-mail')) {
      this.pureMailAt = Infinity;
      this.accountability?.beginNetworkFailure();   // S157 / R3-58: seen failing, then the mail
      this.dirty = true;
    }
    // R28-2a: the guide is condition-driven only (no timers) — one tick per
    // frame. Era-1-only (CLAUDE.md R28 amendment 2: Lamby conducts from E2 —
    // the guide thread must not go on evaluating/filing once the era has
    // moved past it, even though its rendering was already E1-gated below).
    // S105: its one taskbar line is compared before/after, so a guide that
    // evaluates every frame but says nothing new costs no upload.
    const guideTextBefore = this.guide?.activeText ?? null;
    if (this.phase === 'desktop' && this.desktopEra === 'e1' && this.guide && !voiceHeld()) this.guide.update();   // S390: side-messages wait while the TV holds the floor
    // ⚑ Phase 7 — the jingle: its tail fades; the drawn words change only when a word does
    if (this.e2Jingle) {
      const a = this.e2Jingle;
      const left = (Number.isFinite(a.duration) ? a.duration : 30.77) - a.currentTime;
      a.volume = JINGLE_VOLUME * Math.max(0, Math.min(1, left / JINGLE_FADE_SECONDS));
      // ⚑ S408 / 03-2 — the words are the film's: once the film has handed over, the song plays on without them
      //   (and changes nothing on the screen, so it costs no redraw)
      const key = this.e2Stage === 'lambyCartoon' ? this.jingleKey() : '';
      if (key !== this.jingleLyricKey) { this.jingleLyricKey = key; this.dirty = true; }
    }
    // ⚑ S408 / 03-2 — the dissolve redraws only when a step turns
    if (this.e2FilmDissolve > 0) {
      const before = this.filmDissolveStep();
      this.e2FilmDissolve = Math.max(0, this.e2FilmDissolve - dt);
      if (this.filmDissolveStep() !== before) this.dirty = true;
      if (this.e2FilmDissolve <= 0) this.e2FilmLast = null;
    }
    // ⚑ Phase 7 — a new line rises in full above the bar for a moment (see the taskbar's tooltip)
    if ((this.guide?.activeText ?? null) !== guideTextBefore) { this.guideTipAt = this.t; this.guideTipPinned = false; }
    // ⚑ S369 — the tooltip holds its line's reading time when that is longer than GUIDE_TIP_SECONDS
    if (this.guideTipAt >= 0 && this.t - this.guideTipAt > Math.max(GUIDE_TIP_SECONDS, readHold(this.guide?.activeText ?? '')) && !this.guideTipPinned) { this.guideTipAt = -1; this.dirty = true; }
    // S2R.0/S2R.1: the E2 arrival's own transient beats. 'silence' holds until
    // pressed (no timer — click-only, rail); 'lambyBoot' is a brief system
    // beat ("Restorify — finishing installation…") that resolves on its own,
    // same pacing family as the BIOS/LambyOS boot holds above.
    // ⚑ S283 (headset B, 1 Nov: "the daily check-in, it should be forced, so person can try, but it's still forced";
    //   "this Restorify today should appear in the beginning") — after a grace while on the 2003 desktop, the check-in is
    //   due: a line says so, and whatever is pressed next opens Restorify first (the same grammar as Rob's form)
    if (this.reinterp && this.phase === 'desktop' && this.desktopEra === 'e2' && this.e2Stage === 'active' && !this.checkinForced
      && !ledger.checkins.some((c) => !c.id.startsWith('e3'))) {
      if (!this.restorify?.open && this.desktopIdle()) this.checkinWaitT += dt;
      if (this.checkinWaitT >= (isSpeedrun() ? CHECKIN_GRACE_SPEEDRUN : CHECKIN_GRACE) && this.guideReady('checkin-due')) {
        this.checkinForced = true; this.toast = { text: lambyStrings.checkinDue, t: 8 }; this.dirty = true;
      }
    }
    if (this.phase === 'desktop' && this.desktopEra === 'e2' && this.e2Stage !== 'active') {
      const e2Before = this.e2StageT;
      this.e2StageT += dt;
      if (this.e2Stage === 'silence' && !reducedMotion() && Math.floor(this.e2StageT) !== Math.floor(e2Before)) this.dirty = true;
      // ⚑ S166: the machine boots in SILENCE — post → the crawl; the jingle is the
      //   software's now and plays over Lamby's cartoon (`lambyCartoon`, below).
      //   The CD-ROM splash (S116) is retired from play; `e2Splash` reviews it.
      // ⚑ S408 / 97-20 (his 21 Nov answer: ONE installer moment, the one read while rising out of 1997; "Yes") — 2003 starts
      //   at "Welcome back, Daniel": after the return press and the machine's own beep, the programme's film. The crawl and
      //   the second "finishing installation" are gone from the visit (their words are the rising installer's, updates.json
      //   u2); `e2Crawl` still reviews the crawl.
      // ⚑ S472 (UiB job 44 Part D item 2) — and the machine comes up on its Welcome screen: one tile, one press, then the film
      if (this.e2Stage === 'post' && this.e2StageT >= E2_POST_SECONDS) { this.e2Stage = 'welcome'; this.e2StageT = 0; this.dirty = true; }
      if (this.e2Stage === 'lambyBoot' && e2Before < E2_LAMBY_BLACK && this.e2StageT >= E2_LAMBY_BLACK) this.dirty = true;
      if (this.e2Stage === 'splash') {
        // the surface only re-uploads when something on it has actually moved
        if (e2SplashVersion(this.e2StageT) !== e2SplashVersion(e2Before)) this.dirty = true;
        if (this.e2StageT >= E2_SPLASH.handoff) {
          // ⚑ the handoff: the crawl starts NOW and the splash dissolves over it
          this.e2SplashFade = E2_SPLASH.fade;
          this.startE2Boot();
        }
      } else if (this.e2SplashFade > 0) {
        this.e2SplashFade = Math.max(0, this.e2SplashFade - dt);
        this.dirty = true;
      }
      if (this.e2Stage === 'osBoot') {
        const next = Math.min(Math.floor(this.e2StageT / BOOT_CPS), this.e2BootTotal);
        // never walk back a click-completed crawl
        if (next > this.e2BootChars) { this.e2BootChars = next; this.dirty = true; }
        if (this.e2BootChars >= this.e2BootTotal && this.e2BootDoneAt === Infinity) {
          this.e2BootDoneAt = this.e2StageT;
        }
        // the crawl finishes, the footer holds, THEN the installer line
        if (this.e2StageT > this.e2BootDoneAt + E2_BOOT_HOLD) {
          this.e2Stage = 'lambyBoot';
          this.e2StageT = 0;
          this.dirty = true;
        }
      }
      if (this.e2Stage === 'lambyBoot' && this.e2StageT > LAMBY_BOOT_HOLD) {
        // ⚑ S166 — THE SOFTWARE BOOTS: Lamby's cartoon over the programme's own
        //   song (Sérgio: "a song from the program… it needs not to be the boot-in
        //   of the computer and OS, but of the software"). The jingle starts here
        //   and plays on under his introduction and into the programme.
        this.startE2Cartoon();
      }
      if (this.e2Stage === 'lambyCartoon') {
        if (e2CartoonVersion(this.e2StageT) !== e2CartoonVersion(e2Before)) this.dirty = true;
        if (this.e2StageT >= E2_CARTOON.handoff) {
          // ⚑ S408 / 03-2 — the film's last frame is kept (its lyric band with it) and dissolves into the dialog
          this.holdFilmFrame();
          // ⚑ and here he is, for the first time in the piece
          this.e2Stage = 'lambyIntro';
          playOnce('chime_2003.mp3');   // S141: the machine has a sound card now, and it is pleased about it — Lamby arrives on it
          playOnce('lamby_pop.mp3');    // S155 / W-G1: and Lamby has a sound of his own — a small pop, the way a desk assistant announced itself
          this.e2StageT = 0;
          this.lambyPoseT = 0;
          this.dirty = true;
        }
      }
    }
    // Lamby's own clock — his appear-pop and idle fidget run whenever he is on
    // screen, in any of his windows (the debut, the notice, the video offer).
    if (this.phase === 'desktop' && this.lambyOnScreen) this.lambyPoseT += dt;
    // ⚑ S376 — 2003's tray balloon: once, when the era's desktop is first calm (Restorify closed, nothing speaking)
    if (this.reinterp && !this.eraBalloonSaid && this.phase === 'desktop' && this.desktopEra === 'e2' && this.e2Stage === 'active'
        && !this.toast && this.idleSeconds > 2 && this.desktopIdle() && !this.startOpen && !this.saver && this.guideReady('era-balloon')) {
      this.eraBalloonSaid = true;
      const sk = this.eraSkin();
      this.toast = { title: sk.brand, text: sk.status, t: 8 };
      this.dirty = true;
    }
    // ⚑ S226 (cadence study 1.11) — "look behind you" waits for the player to be quiet, not on Rob's last line or the picture
    if (!this.behindToastShown && this.t >= this.behindToastAt && this.idleSeconds > 6 && !this.yesOpen && this.guideReady('behind-toast')) {
      this.behindToastShown = true;
      this.toast = { text: strings.desktop.behindToast, t: 7 };
      this.dirty = true;
    }
    if (this.toast) {
      // ⚑ S226 (his, cadence study Q7: "yes") — a corner line only spends its life while she is facing the screen:
      //   a line that landed while she was turned away waits for her instead of expiring unseen
      //   ⚑ W1-D7 — and only while none of his story's pictures is moving: a corner line that lands over a clip waits
      //   for the clip to end (it is held, not spent, and not drawn — see the toast's draw)
      //   ⚑ W1-D14 — likewise while Caleb's window is up: the era's ambient lines wait for him (his own door-toast is
      //   drawn before he opens it, so it is not held)
      if (this.screenFacing && !this.testimony?.playbackActive && !this.calebHoldsToasts) this.toast.t -= dt;
      // the text does not animate; only its arrival and its going matter
      if (this.toast.t <= 0) { this.toast = null; this.dirty = true; }
    }

    /**
     * ⚑ S105 — DIRTY ONLY WHEN SOMETHING DRAWN CHANGED (review R1, finding B-1).
     *
     * This block replaces one line — `this.dirty = true; // caret blink etc.;
     * dirty-rect optimization comes later` — which cost the piece a measured
     * ~240 texture uploads per second, FLAT, idle or animating, in every era,
     * on the two busiest surfaces in the work. CLAUDE.md's Quest budget says
     * "render-texture uploads on dirty only"; that line was the law's only
     * standing exception and nothing about it was ever an optimization
     * question — the surface was simply never asked whether it had changed.
     *
     * Two things make the answer cheap, and neither needed a new field:
     *
     * 1. **The windows already keep their own flags.** `kit.dirty`,
     *    `irc.dirty`, `diary.dirty`, `caleb.dirty`, `netvision.dirty`,
     *    `packet.dirty`, `provotype.dirty`, `restorify.dirty`,
     *    `accountability.dirty`, `updateApp.dirty` all exist and are
     *    maintained carefully (caleb's own comment: "the dissolve, the line's
     *    fade-in and the commit cross-fade all need every frame; nothing else
     *    in this beat does"). **Nothing in the repository read a single one of
     *    them** — os.ts flagged itself every frame instead, so all that care
     *    was dead code. `consume` below reads and clears them, which is also
     *    what makes hover changes inside those windows keep arriving: their
     *    `handleMove` returns early without touching this class, and their own
     *    flag is the only signal that anything moved.
     * 2. **Time-driven changes are QUANTISED and compared against the frame
     *    before**, the pattern `space.ts` and `era3Devices.ts` already use
     *    (`version++` on a step change). The caret genuinely blinks and must
     *    keep blinking — but it changes 4.4 times a second, not 120, so the
     *    step is what is compared, not the clock. `this.t - dt` is last
     *    frame's clock, so no previous-step field has to be stored anywhere.
     *
     * What stays per-frame is what genuinely moves per frame: the splash bar's
     * travelling bands, the fade up out of the residue, Lamby's continuous
     * sway, and the rig file's panel (the one window on this canvas with a
     * clock and no flag of its own).
     */
    const consume = (w: { dirty: boolean } | null | undefined): void => {
      if (w?.dirty) { w.dirty = false; this.dirty = true; }
    };
    consume(this.kit); consume(this.irc); consume(this.packet); consume(this.diary); consume(this.rootCause);
    consume(this.provotype); consume(this.restorify); consume(this.netvision); consume(this.mediaPlayer);
    consume(this.caleb); consume(this.accountability); consume(this.updateApp);
    // the era's shell keeps a real version counter instead of a flag (space.ts) —
    // it was read against `lastVersion` for the visor and never for this canvas.
    if (this.e4 && this.e4.version !== e4VersionBefore) this.dirty = true;
    // the guide's line is condition-driven: it changes when it changes.
    if (guideTextBefore !== (this.guide?.activeText ?? null)) this.dirty = true;

    // the caret — 2.2 Hz, and only where one is actually drawn
    const caretDrawn = this.phase === 'boot' || this.phase === 'name' || this.phase === 'r_post' || this.phase === 'r_boot'
      || (this.phase === 'desktop'
          && (this.irc?.open === true
              || (this.desktopEra === 'e2' && this.e2Stage === 'osBoot')));
    if (caretDrawn && Math.floor(this.t * 2.2) !== Math.floor((this.t - dt) * 2.2)) {
      this.dirty = true;
    }
    // the one-shot arming of the warning's Continue button
    if (this.phase === 'warning'
        && this.phaseT >= WARNING_ARM_DELAY && this.phaseT - dt < WARNING_ARM_DELAY) {
      this.dirty = true;
    }
    // and the genuinely continuous handful
    if (this.phase === 'splash') this.dirty = true;                       // the loading bands travel
    if (this.desktopReturnAt >= 0) this.dirty = true;                     // the fade back up out of black
    // ⚑ S406 / H4 — …drawn at a cartoon's rate, not the headset's: Lamby's sway at 15 drawings a second (30 while he pops
    //   in), and the rig file's panel at 15. Each was a full upload of the monitor (×4 in a headset) on every frame he stood
    //   on the glass; a pixel-art character drawn 15 times a second is the period's own animation, not a lesser one.
    const step = (hz: number): boolean => Math.floor(this.t * hz) !== Math.floor((this.t - dt) * hz);
    if (this.phase === 'desktop' && this.lambyOnScreen && step(this.lambyPoseT < 3.2 ? 30 : 15)) this.dirty = true; // his sway is a sine, not a step
    if (this.phase === 'desktop' && this.lambyRigFile?.open && step(15)) this.dirty = true; // panel on a bare clock

    this.updateLambyGuide(dt);
    /**
     * ⚑ S406 / H4 (his headset run, 20 Nov: 2003 at 55–69 fps for the whole era, 1997 at 65–90, with FEWER draw calls in
     * 2003) — THE CANVAS IS DRAWN ONLY WHEN IT HAS CHANGED. S105 made the UPLOAD wait for `dirty`, but the whole desktop was
     * still repainted here on every frame: in a headset that is a 2048 × 1536 canvas (×4) cleared, wallpapered, every window
     * and every line of text laid out again, ~50–70 text calls a frame, sixty to ninety times a second, for a picture that
     * was then thrown away unless something had changed. 2003's desktop is the dearest to paint (its wallpaper, its gradients
     * and rounded windows), which is why the era with fewer draws ran slower. What is on the glass is exactly what was drawn
     * at the last change, as before; the hit rects are the ones drawn with it (they always matched the glass, never a
     * repaint nobody saw).
     */
    if (this.needsDraw) this.draw();
  }

  private caretOn(): boolean {
    return Math.floor(this.t * 2.2) % 2 === 0;
  }

  /**
   * ⚑ S358 / H01 (his headset, 10 Nov, said four times: "I'm still seeing the buttons from the desktop… the phantom
   * buttons" — through "Daniel, your story", at Next task, at the Harbor, behind the NetVision player). The ray's
   * targets were every open window's rects plus the desktop's, with no notion of which window is on top, so a
   * desktop icon or Restorify's buttons under the forum were outlined, and the press snapped to them. A rect is
   * aimable now only if a press at its centre would reach the thing that published it (`pressOwnerAt`, which follows
   * handleClick's order), and a desktop icon is never aimable under a window.
   */
  private xrAimable(): XrRect[] {
    const owned = xrRectsOwned(this);
    if (this.phase !== 'desktop') return owned.map(o => o.rect);
    return owned.filter(({ rect, owner }) => {
      const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
      const route = this.pressOwnerAt(cx, cy);
      if (route === undefined) return true;   // a press not routed by position (the e4 shell, a forced form): as before
      if (route !== owner) return false;
      return !(owner === this && rect.id?.startsWith('icon-') && ui.topFrameAt(cx, cy));
    }).map(o => o.rect);
  }
  /** the desktop's own hit under a point — a desktop icon under a window is covered, and takes no press (S358 / H01) */
  private hitAt(x: number, y: number): Hit | undefined {
    return this.hits.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h
      && !(h.id.startsWith('icon-') && ui.topFrameAt(x, y)));
  }
  /** ⚑ S358 / H01 — who a press at (x, y) reaches: the desktop's own list (`this`), an open window, null (nothing), or
   *  undefined where a press is not routed by position. It follows handleClick's order below; keep the two in step. */
  private pressOwnerAt(x: number, y: number): object | null | undefined {
    if (this.paused || this.saver || this.shutRefused || this.wotdOpen || this.phase !== 'desktop') return this;
    const hit = this.hitAt(x, y);
    if (hit?.id.startsWith('lg-')) return this;
    if (this.updateApp?.open && this.updateApp.visible) return this.updateApp;
    if (hit?.id === 'taskbar-whattodo') return this;
    if ((this.startMap.active && !this.startOpen && !this.startMapSilent) || this.startOpen || hit?.id === 'start-menu') return this;
    if (this.checkinForced || this.formForced) return undefined;
    if (this.desktopEra === 'e4') return undefined;
    if (this.desktopEra === 'e2' && this.e2Stage !== 'active') return this;
    if (this.pauseOpen || this.yesOpen) return this;
    if (hit && (hit.id === 'taskbar-guide' || hit.id === 'toast-act' || hit.id.startsWith('min-') || hit.id.startsWith('taskbar-'))) return this;
    if (this.desktopEra === 'e1' && (this.yourFileOpen || hit?.id === 'file-tray')) return this;   // S401: the file, before the windows
    if (this.netvision?.open) return this.netvision;
    if (this.messageNoticeOpen || this.netvisionOfferOpen) return this;
    if (this.accountability?.modal) return this.accountability;
    if (this.programSplash) return null;
    if (this.mediaPlayer?.open && this.mediaPlayer.contains(x, y)) return this.mediaPlayer;
    if (this.caleb?.open) return this.caleb;
    if (this.provotype?.open) return this.provotype;
    if (this.lambyRigFile?.open) return this.lambyRigFile;
    if (this.rootCause?.open) return this.rootCause;
    if (this.folder1997?.open) return this.folder1997;
    if (this.companion.open && this.desktopEra === 'e2') return this.companion;
    if (this.diary?.open) return this.diary;
    if (this.packet?.open) return this.packet;
    if (this.web?.open) return this.web;
    if (this.testimony?.open) return this.testimony;
    if (this.womensTrack?.open) return this.womensTrack;   // S408 / 03-11
    if (this.forum?.open) return this.forum;
    if (this.restorify?.open && (this.restorify.contains(x, y) || !hit?.id.startsWith('icon-'))) return this.restorify;
    if (hit) return this;
    if (this.kit?.open) return this.kit;
    if (this.irc?.open) return this.irc;
    return this;
  }

  private xrScale = false;
  private xrHover: XrRect | null = null;
  /**
   * ⚑ S467 (UiB job 44 Part C item 1) — THE LIT THING ON THIS SCREEN, for the press's pulse: the rect the ray is on (S406's ring), and
   * whether the moment is a quiet one here (1997's diary or packet open, 2003's thread with Caleb: the person's own pages) and, then,
   * whether the rect is that window's own (a page, a reply). The orchestrator's ruling (6 Dec): in a felt or respite beat the pulse comes
   * only on that beat's own presses, never on Lamby's tray, the taskbar or a thing in the room.
   */
  xrLit(): { id: string | null; quiet: boolean; own: boolean } {
    const r = this.xrHover;
    const felt = this.phase !== 'desktop' ? null : this.desktopEra === 'e1' ? (this.diary?.open ? this.diary : this.packet?.open ? this.packet : null)
      : this.desktopEra === 'e2' ? (this.caleb?.open ? this.caleb : null) : null;
    // by value: the hover keeps the rect of the frame it was found in, and a window draws its rects anew each frame
    const same = (k: XrRect): boolean => !!r && k.id === r.id && k.x === r.x && k.y === r.y && k.w === r.w && k.h === r.h;
    return { id: r ? r.id ?? '' : null, quiet: !!felt, own: !!r && !!felt && xrRectsOwned(this).some((o) => o.owner === felt && same(o.rect)) };
  }
  /** ⚑ S467 — what the stick scrolls here (1997's DM with Rob, 2003's thread with Caleb) has more to read */
  stickRoom(): boolean {
    if (this.paused) return false;
    if (this.desktopEra === 'e1') return !!this.irc?.open && !!this.irc.stickRoom;
    if (this.desktopEra === 'e2') return !!this.caleb?.open && this.caleb.stickRoom;
    return false;
  }
  xrPoint(x: number, y: number): { x: number; y: number } {
    // ⚑ S407 (UiB job 32, 97-13; his headset 20 Nov 21:41:31, frames 214159/214204: "I cannot press the no thanks") — while
    //   "Time's up" forces the form every rect stays aimable (`pressOwnerAt` → undefined), and the rects are tried newest
    //   first, so the FIT IN advertisement UNDER Lamby's balloon won the ray: its outline (the "empty white box") was drawn
    //   over the balloon's buttons and the press snapped to the advertisement, which opened the form. Lamby's balloon is on
    //   top, so it owns its own rectangle: inside it only its buttons are aimable, and nothing whose centre it covers is.
    const box = this.lambyGuidePaint.box;
    const inside = (px: number, py: number): boolean => !!box && px >= box.x && px <= box.x + box.w && py >= box.y && py <= box.y + box.h;
    const own = (r: XrRect): boolean => !!r.id?.startsWith('lg-');
    const rects = this.xrAimable().filter(r => inside(x, y) ? own(r) : own(r) || !inside(r.x + r.w / 2, r.y + r.h / 2));
    const rect = xrTarget(rects, x, y, 56);   // S271 (his 31 Oct: "it feels like it needs a target") — a wider catch: ~4° from the seat
    if (JSON.stringify(rect) !== JSON.stringify(this.xrHover)) { this.xrHover = rect; this.dirty = true; }
    return rect ? { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 } : { x, y };
  }
  /** ⚑ S458 (UiB job 44 A1) — the desktop draws in its OS's face (theme/fonts.ts `withFace`); its pages and Notepad name theirs */
  private draw(): void { withFace('ui', () => this.drawScreen()); }
  private drawScreen(): void {
    this.needsDraw = false;   // S406 / H4 (set again below if the draw itself changes the canvas's size)
    const immersive = !!pc.Application.getApplication()?.xr?.active;
    if (immersive !== this.xrScale) {
      this.xrScale = immersive;
      const scale = immersive ? Math.max(xrCanvasScale(), RENDER_SCALE) : RENDER_SCALE;   // S374: ?xrcanvas=3
      this.canvas.width = ERA1_CANVAS.width * scale; this.canvas.height = ERA1_CANVAS.height * scale;
      this.ctx.setTransform(scale, 0, 0, scale, 0, 0); this.ctx.imageSmoothingEnabled = false;
      this.dirty = true;
    }
    const W = ERA1_CANVAS.width;
    const H = ERA1_CANVAS.height;
    this.hits = [];
    this.lambyGuidePaint = { rings: [], balloon: false };
    this.iconsDrawn = [];
    ui.setFrameSkin(this.phase === 'desktop' && this.desktopEra === 'e2' ? 'xp' : 'classic');   // S295: 2003's windows
    this.glowPath = this.reinterp && this.phase === 'desktop' && this.desktopEra !== 'e4' ? pathTargets(this, this.desktopEra) : new Set();
    if (this.setup?.open) { this.setup.draw(this.ctx); if (this.xrScale && this.xrHover) xrOutline(this.ctx, this.xrHover, this.setup.hits); return; }

    switch (this.phase) {
      case 'warning': this.drawWarning(W, H); break;
      case 'off': ui.px(this.ctx, 0, 0, W, H, ERA1.black); break;
      case 'boot': withFace('mono', () => this.drawBoot()); break;   // ⚑ S458 (job 44 A1): the boot text keeps Fixedsys
      case 'splash': this.drawSplash(W, H); break;
      case 'name': this.drawName(W, H); break;
      case 'desktop':
        this.drawDesktop(W, H);
        /**
         * ⚑ S398 (UiB job 29 A2) — AN ICON UNDER A WINDOW IS NOT OFFERED. A press on a desktop icon that a window is
         * drawn over never reaches it (`hitAt` skips an icon wherever a frame lies on top), yet the icon stayed in the
         * published hits as live: the 16 Nov walk pressed the IRC and Family Form icons eleven times under the IRC
         * window during 1997's intermission (steps 124–145), each press dead. The same rule, at the icon's centre,
         * now decides what is published. (The frames are known only once the whole desktop is drawn: hence here.)
         */
        this.hits = this.hits.filter((h) => !(h.id.startsWith('icon-') && ui.topFrameAt(h.x + h.w / 2, h.y + h.h / 2)));
        break;
      case 'left': this.drawLeft(W, H); break;
      case 'r_dark': ui.px(this.ctx, 0, 0, W, H, ERA1.black); break; // O1: monitor off
      case 'r_post': withFace('mono', () => this.drawReinterpPost(W, H)); break;   // S472: the BIOS screen (Fixedsys)
      case 'r_boot': withFace('mono', () => this.drawReinterpBoot(W, H)); break;   // O2 (S458: in Fixedsys)
      case 'r_splash': this.drawSplash(W, H); break;                 // S156: the OS coming up, and its chime
      case 'r_profile': this.drawReinterpProfile(W, H); break;       // O3
      case 'r_recap': this.drawReinterpRecap(W, H); break;           // O3 close
    }
    // ⚑ S408 / 03-2 (his headset, 20 Nov: "The purest joy you've ever seen" stayed under Lamby's dialog, 214554) — the
    //   lyric band belongs to the film; it goes with the film (dissolving with its last frame) and the song plays on bare
    if (this.phase === 'desktop' && this.desktopEra === 'e2' && this.e2Jingle && this.e2Stage === 'lambyCartoon') this.drawJingleLyrics(W, H);
    if (this.phase === 'desktop' && this.e2FilmLast && this.e2FilmDissolve > 0) this.drawFilmDissolve(W, H);
    // ⚑ S219 / W1-B10 (walkthrough 1: "those bars" sat against the windows' close boxes) — the build's dev marker left
    //   the player's screen. ⚑ S459 (job 44 B, the orchestrator's check of Part A) — and the review's too: under ?debug=1
    //   it still sat on the close box of every full-size window (Relay32, Harbor's WebView, the messenger), on his
    //   headset runs and in every photo page. The debug panel's era chip already says which build is running.
    if (this.paused) this.drawPause(W, H);
    // S281 — Start, when the story waits on it (the update): the taskbar is always on top, so its ring is drawn last
    if (this.phase === 'desktop' && this.glowPath.has('start-menu')) {
      const st = this.hits.find((h) => h.id === 'start-menu');
      if (st) drawGlow(this.ctx, st, 'path', ERA1.tooltip, ERA1.silver);
    }
    if (this.xrScale && this.xrHover) xrOutline(this.ctx, this.xrHover, this.hits);   // S406 / H2: never across Lamby's balloon
    // ⚑ S437 — the dark CRT's key (see `paintKey`): the blackout is taken whenever the room is mounted in 2016
    const dark = this.phase === 'desktop' && this.desktopEra === 'e3' && roomIsMounted() && !this.residueDark && !this.paused;
    this.paintKey = dark ? `e3-dark|${this.canvas.width}|${this.glowPath.has('start-menu') ? 1 : 0}|${this.xrScale && this.xrHover ? JSON.stringify(this.xrHover) : ''}` : null;
  }

  /** ⚑ S408 / 03-2 — keep the film's last drawn frame (the screen as it stands, its lyric band included) to dissolve away */
  private holdFilmFrame(): void {
    if (reducedMotion()) return;   // reduced motion: the cut, as before
    const c = document.createElement('canvas');
    c.width = this.canvas.width; c.height = this.canvas.height;
    c.getContext('2d')?.drawImage(this.canvas, 0, 0);
    this.e2FilmLast = c;
    this.e2FilmDissolve = FILM_DISSOLVE_SECONDS;
  }
  private filmDissolveStep(): number {
    return Math.min(FILM_DISSOLVE_STEPS, Math.floor((1 - this.e2FilmDissolve / FILM_DISSOLVE_SECONDS) * FILM_DISSOLVE_STEPS));
  }
  /** the film's frame over the dialog, its 8 × 8 blocks going in Bayer order: a block stays while its rank is above the step */
  private drawFilmDissolve(W: number, H: number): void {
    const snap = this.e2FilmLast;
    if (!snap) return;
    const k = this.filmDissolveStep() / FILM_DISSOLVE_STEPS;
    const { ctx } = this;
    ctx.save();
    ctx.beginPath();
    const B = 8;
    for (let y = 0; y < H; y += B) for (let x = 0; x < W; x += B) {
      const rank = (BAYER4[((y / B) % 4) * 4 + ((x / B) % 4)] + 0.5) / 16;
      if (rank > k) ctx.rect(x, y, B, B);
    }
    ctx.clip();
    ctx.drawImage(snap, 0, 0, W, H);
    ctx.restore();
  }

  /** the line being sung (index) and how many of its words are lit — '' when none is up */
  private jingleKey(): string {
    const a = this.e2Jingle;
    if (!a) return '';
    const now = a.currentTime;
    let li = -1;
    for (let i = 0; i < JINGLE_LINES.length; i++) if (JINGLE_LINES[i].t <= now) li = i;
    if (li < 0) return '';
    const L = JINGLE_LINES[li];
    if (li === JINGLE_LINES.length - 1 && now - L.words[L.words.length - 1][0] > 2.5) return '';
    return `${li}:${L.words.filter((w) => w[0] <= now).length}`;
  }

  /**
   * ⚑ Phase 7 (his: "The Lamby boot-up needs lyrics") — the programme's song, sung under its cartoon:
   * one line at a time on Restorify's navy band at the foot of the screen, each word lit as it is sung
   * (FloppySheep's karaoke, in 2003's chrome). The song is the programme's; nothing is filed.
   */
  private drawJingleLyrics(W: number, H: number): void {
    const key = this.jingleKey();
    if (!key || !this.e2Jingle) return;
    const [li] = key.split(':').map(Number);
    const now = this.e2Jingle.currentTime;
    const words = JINGLE_LINES[li].words;
    const { ctx } = this;
    ui.setFont(ctx, 12);
    const text = words.map((w) => w[1]).join(' ');
    const tw = Math.ceil(ctx.measureText(text).width);
    const bw = Math.min(W - 16, tw + 28), bh = 22;
    const bx = Math.round((W - bw) / 2), by = H - (this.e2Stage === 'active' ? 22 : 0) - bh - 10;
    ui.px(ctx, bx, by, bw, bh, ERA1.navy);
    ui.px(ctx, bx, by, bw, 1, ERA1.titleBlue);
    let x = Math.round((W - tw) / 2);
    for (const [t, w] of words) {
      ctx.fillStyle = t <= now ? ERA1.white : ERA1.grey;
      ctx.fillText(w, x, by + 5);
      x += ctx.measureText(w + ' ').width;
    }
  }

  /** ⚑ S219 / W1-B4 — LambyOS's Start menu: what the piece is waiting on, what is on this desktop, what waits
   *  in the room, and the way out. The words are the map's (data/strings/map.json); the labels slice.json's. */
  private drawStartMenu(W: number, H: number): void {
    const era = this.desktopEra;
    this.startMap.menu = this.startOpen;
    const programs = [...this.iconsDrawn];
    if (era === 'e2') programs.push({ id: 'icon-restorify-today', label: decisions.restorify.today });
    if (era === 'e1' && !programs.some(p => p.id === 'icon-rootcause')) programs.push({ id: 'icon-rootcause', label: rootCauseStrings.icon });
    this.startHits = this.startMap.draw(this.ctx, W, H, era, buildStartModel(this, era), this.startMapSilent, programs);
  }

  private pressStart(id: string): void {
    const S = strings.desktop.startMenu;
    if (this.startMap.press(id, buildStartModel(this, this.desktopEra), this.startMapSilent)) {
      this.startOpen = this.startMap.menu; this.dirty = true; return;
    }
    this.startMap.menu = false;
    const st = mapState(this);
    const era = st.eras.find((e) => e.here);
    if (id === 'sm-whattodo' && !this.startMapSilent && (this.desktopEra === 'e1' || this.desktopEra === 'e2')) { this.startPanels[this.desktopEra].reopen(); this.dirty = true; return; }
    if (id === 'sm-shut') { this.shutRefused = true; this.dirty = true; return; }
    if (id === 'sm-leave') { startMenuBus.openLeave?.(); return; }
    if (id === 'sm-now' && st.current) { this.toast = { text: st.current.beat.hint, t: 9 }; return; }
    if (id.startsWith('sm-room:')) {
      const b = era?.beats.find((x) => x.beat.id === id.slice(8))?.beat;
      if (b) this.toast = { text: S.roomPrefix.replace('{where}', b.where ?? '').replace('{hint}', b.hint), t: 9 };
      return;
    }
    if (id.startsWith('sm-prog:')) {
      // the same press its desktop icon answers: find the icon's rect and press it
      const iid = id.slice(8);
      if (iid === 'icon-restorify-today') { this.openRestorify(); this.restorify?.showToday(); return; }
      if (iid === 'icon-rootcause') { this.openRootCause(); return; }
      const ih = this.hitsUnderStart.find((h) => h.id === iid);
      if (ih) { this.hits = this.hitsUnderStart; this.handleClick(ih.x + ih.w / 2, ih.y + ih.h / 2); }
    }
  }

  private drawSplash(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.black);
    // four-square mark (invented, era-true) + wordmark
    const mx = Math.round(W / 2) - 50; const my = Math.round(H / 2) - 40;
    ui.px(ctx, mx, my, 14, 14, ERA1.warn);
    ui.px(ctx, mx + 16, my, 14, 14, ERA1.ok);
    ui.px(ctx, mx, my + 16, 14, 14, ERA1.titleBlue);
    ui.px(ctx, mx + 16, my + 16, 14, 14, ERA1.olive);
    ui.setFont(ctx, 16);
    ctx.fillStyle = ERA1.white;
    ctx.fillText(strings.splash.title, mx + 40, my + 2);
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.grey;
    ctx.fillText(strings.splash.subtitle, mx + 40, my + 22);
    // banded loading bar, looping
    const bw = 180; const bx = Math.round((W - bw) / 2); const by = my + 56;
    ui.px(ctx, bx - 1, by - 1, bw + 2, 12, ERA1.greyDark);
    ui.px(ctx, bx, by, bw, 10, ERA1.black);
    const off = Math.floor((this.phaseT * 60) % (bw + 30)) - 30;
    for (let i = 0; i < 5; i++) {
      const sx = off + i * 7;
      if (sx >= 0 && sx + 5 <= bw) ui.px(ctx, bx + sx, by + 1, 5, 8, ERA1.titleBlue);
    }
  }

  private drawWarning(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.black);
    ui.setFont(ctx, 11);
    ctx.fillStyle = ERA1.silver;
    ctx.fillText(strings.warning.title, 40, 24);
    ui.setFont(ctx, 10);
    strings.warning.body.forEach((line, i) => {
      ctx.fillStyle = i > 4 ? ERA1.grey : ERA1.silver;
      ctx.fillText(line, 40, 52 + i * 14);
    });
    const armed = this.phaseT >= WARNING_ARM_DELAY;
    ui.button(ctx, 40, H - 56, 200, 20, strings.warning.continue, {
      disabled: !armed, hover: this.hover === 'continue' && armed
    });
    ui.button(ctx, 256, H - 56, 70, 20, strings.warning.leave, { hover: this.hover === 'leave' });
    if (armed) this.hits.push({ x: 40, y: H - 56, w: 200, h: 20, id: 'continue' });
    this.hits.push({ x: 256, y: H - 56, w: 70, h: 20, id: 'leave' });
    if (!armed) {
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.greyDark;
      ctx.fillText('(one moment)', 40, H - 30);
    }
  }

  private drawBoot(): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, ERA1_CANVAS.width, ERA1_CANVAS.height, ERA1.black);
    ui.setFont(ctx, 12);
    ctx.fillStyle = ERA1.silver;
    let remaining = this.bootChars;
    let y = 12;
    for (const line of BOOT_LINES) {
      if (remaining <= 0) break;
      const take = Math.min(line.length, remaining);
      ctx.fillText(line.slice(0, take), 12, y);
      remaining -= Math.max(line.length, 1);
      y += 16;
    }
    if (this.caretOn()) ui.px(ctx, 12, y, 7, 12, ERA1.silver);
  }

  private drawName(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.tealDark);
    const dw = 280; const dh = 110;
    const dx = Math.round((W - dw) / 2); const dy = Math.round((H - dh) / 2);
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, strings.name.title, true);
    ui.setFont(ctx, 11);
    ctx.fillStyle = ERA1.black;
    if (!this.greeting) {
      ctx.fillText(strings.name.prompt, c.x + 8, c.y + 6);
      ui.inputField(ctx, c.x + 8, c.y + 24, c.w - 16, 20, this.nameInput, this.caretOn());
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.grey;
      ctx.fillText(strings.name.hint, c.x + 8, c.y + 50);
      ui.button(ctx, c.x + c.w - 60, c.y + c.h - 26, 52, 18, strings.name.ok, {
        disabled: this.nameInput.trim().length === 0, hover: this.hover === 'ok'
      });
      if (this.nameInput.trim().length > 0) {
        this.hits.push({ x: c.x + c.w - 60, y: c.y + c.h - 26, w: 52, h: 18, id: 'ok' });
      }
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.greyDark;
      ctx.fillText(strings.name.footnote, 40, H - 20);
    } else {
      ui.setFont(ctx, 13);
      ctx.fillStyle = ERA1.navy;
      ctx.fillText(strings.name.greeting.replace('{name}', ledger.name), c.x + 8, c.y + 16);
      // the tell — dim, easy to miss (Storyboard A3)
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.greyDark;
      ctx.fillText(strings.name.classifying, 8, H - 14);
    }
  }

  private drawDesktop(W: number, H: number): void {
    ui.resetFrames();   // S165: the frames drawn this frame, for the minimise boxes
    // S2R.0/S2R.1: the E2 arrival owns the WHOLE monitor until it settles —
    // no taskbar, no icons, no toast (the silence law; the Lamby beats are
    // transient conduction, not ordinary desktop chrome).
    if (this.desktopEra === 'e2' && this.e2Stage !== 'active') {
      this.drawE2Arrival(W, H);
      return;
    }
    // ⚑ S164 / R3-61 — and after it, the dark stays: the era says nothing else
    //   in its own voice; the next thing on the monitor is the system noticing
    //   its own end (u3's notice, the one window drawn here), out of the black.
    if (this.residueDark) {
      ui.px(this.ctx, 0, 0, W, H, ERA1.tealDark);
      ui.setFont(this.ctx, 12); this.ctx.fillStyle = ERA1.paper;
      ui.wrapText(this.ctx, calebStrings.residue.line, W - 64).forEach((line, i) => this.ctx.fillText(line, 32, H / 2 + i * 16));
      if (this.updateApp?.open) this.updateApp.draw(this.ctx);
      return;
    }
    // ⚑ ERA 4 — AND THERE IS NO DESKTOP HERE (THE_SPACE §6). Every branch below
    // this one draws a desktop of some kind; this era draws a device that is
    // already on. The shell owns the whole surface — standby, then THE PLACE —
    // and nothing frames it: no taskbar, no icons, no clock, no era toast. In
    // the room this same canvas is textured onto the VISOR rather than a
    // monitor (src/room/era3Devices.ts), and under `?flat=1` it is the screen.
    // The update ritual is deliberately NOT excluded: u4 runs on Vera's workstation
    // and is over before this era begins, and any later ritual (the bare final
    // restart) is the frame's business, not the era's.
    if (this.desktopEra === 'e4' && this.e4) {
      this.e4.draw(this.ctx, W, H);
      // ⚑ NOT WHILE L IS STILL ON THE LAPTOP (2026-09-01). This full-screen rect
      //   IS the one touch — the OS canvas is textured onto the visor in E4, so
      //   pressing it is pressing the headset. Era 4 now opens on the laptop and
      //   `E4Shell.wear()` refuses until that is done, which left this rect
      //   registered and dead: a control the piece advertises as live and then
      //   ignores. `tools/walk.mjs` found it by pressing it and watching nothing
      //   move, which is the entire reason that check exists.
      // ⚑ S412 — and not under 2026's one screen (job 33's acts): the monitor publishes its own controls there, and this
      //   whole-glass rect pressed the monitor's centre — whatever happened to be under it (a story card, a thread)
      if (!this.e4.worn && this.e4.stage !== 'laptop' && this.e4.browser.storyStep !== 'acts') {
        this.hits.push({ x: 0, y: 0, w: W, h: H, id: 'e4-touch' });
      }
      if (this.updateApp?.open) this.updateApp.draw(this.ctx);
      return;
    }
    const { ctx } = this;
    const skin = this.eraSkin();
    const colors = this.desktopColors();
    // ⚑ S61 — DANIEL'S MONITOR IS DEAD AT E3, and stays dead. The u3 ritual
    // used to hand the Room-1 CRT a full GracePlatform 2016 desktop the
    // instant the era flipped: "community profile migrated · testimony tools
    // ready", glowing on a 2003 machine in a room whose occupant has just
    // been transferred, and glowing THROUGH the whole relocation as the
    // camera flies over it. That is the other half of Sérgio's *"it installs
    // on the Era-2 session — a design that makes no sense"*: the arrival now
    // happens on Vera's workstation (src/room/graceQueueLite.ts), so this machine
    // has nothing left to show. It ran its removal, it restarted, and it is
    // an empty computer in a closed room.
    // ⚑ S76 CLOSES S61's OPEN QUESTION — *"where the OS surface should LIVE once
    // the player has left Room 1 for good"*. It lives on the screen the player
    // is actually looking at. The last update no longer comes back to this dead
    // CRT: u4 lands on VERA'S LAPTOP (src/room/era3Devices.ts composites it
    // there), so Daniel's machine stays off from E3 to the end, with no
    // exception at all. `?flat=1` has no room and no workstation to composite
    // anything onto, so the one canvas this file owns is the only screen it
    // has — the condition below draws there for exactly that reason, a fact
    // about `?flat=1`'s own geometry, not a decision made FOR shipped
    // behaviour by a review tool (CLAUDE.md: `?flat=1` is not an audience
    // target and no design decision should be justified by it).
    //
    // ⚑ S87 — AND THE SEND OFFER (s3/s4) GETS THE SAME TREATMENT AS u4, for
    // the same reason. This blackout used to be the whole of the send offer's
    // problem: `spine.ts` called `offerSend('s3')`/`offerSend('s4')` on the
    // ordinary E3 path, `offerSend` set state and a toast, and then this
    // early return fired first, every time — `drawSendOffer()` was never
    // reached, no hit rect was ever pushed, and `ledger.sends` never heard
    // about either send. IN THE ROOM it now draws on Vera's workstation instead
    // (`drawSendOfferExternal`/`handleSendOfferExternalClick`, wired through
    // the same E4-bridge seam as `update()`/`armFinal()` — see the
    // constructor's `setE4Bridge` call), so Daniel's monitor stays exactly as
    // dead as S61 left it. UNDER `?flat=1` there is no workstation either, so the
    // condition below now also lets a live send offer through — the same
    // exemption `!this.updateApp` already carves out for u4, extended to the
    // offer that precedes it. ⚑⚑ SAFETY: see `drawSendOfferInto`'s own
    // comment for the s3/s4 gate — the "go" button is withheld until Sérgio
    // picks the s2 dolly fix (08 §17); decline still draws, takes a click,
    // and files.
    if (this.desktopEra === 'e3' && (roomIsMounted() || (!this.updateApp && !this.sendOffer))) {
      ui.px(ctx, 0, 0, W, H, ERA1.black);
      return;
    }
    // ⚑ S376 (job 19 B, VISUAL_REVIEW #3) — 2003 stands on Restorify's own OEM wallpaper (theme/restorifyWallpaper.ts),
    //   not a flat titleBlue field
    if (this.desktopEra === 'e2') drawRestorifyWallpaper(ctx, W, H);
    else ui.px(ctx, 0, 0, W, H, colors.bg);

    if (this.desktopEra === 'e1') {
      // icons — the channel only exists once the kit has routed you there
      // S151: the disk stays on the desktop; once inserted it brings the wizard back
      if (!this.kit?.open) this.drawIcon(10, 8, strings.desktop.iconA, true, 'icon-a');
      if (this.irc && !this.irc.open) this.drawIcon(10, 56, strings.desktop.iconIrc, true, 'icon-irc');
      // reinterpretation-only: the provotype launchers (the invitation is inside each)
      if (this.reinterp && !this.provotype) {
        this.drawIcon(10, 104, reinterpStrings.launcherIcon, true, 'icon-provotype');
        // ⚑ R3-13 (Sérgio: "the companion form comes after Mom talked with Rob —
        //   I shouldn't be able to play it now"): the Family Form exists on this
        //   desktop only once Rob's "i spoke with your mother" has been said.
        //   The ledger IS the if-this-then-this — no storage, the line is filed.
        if (this.formAvailable) this.drawIcon(10, 152, reinterpStrings.launcherIconIntake, true, 'icon-provotype-intake');
      }
      // S55 — lamby_rig.exe: an unremarked file, never advertised, drawn only
      // on the otherwise-bare E1 desktop (see e1DesktopIdle's doc comment for
      // why that gate exists, not just click-priority).
      if (this.reinterp && this.e1DesktopIdle()) {
        this.drawIcon(10, 200, 'lamby_rig.exe', true, 'icon-lambyrig');
      }
      // S153 — the game came with the disk: on the desktop from the moment it is in (○ sandbox).
      // ⚑ P8 B8 (headset B: "there's no root cause game here") — it sat inside lamby_rig's bare-desktop gate, so
      //   with Rob's chat open it vanished; it is a program, and stays on the desktop with the others
      // ⚑ S343 / T35 (his answer 3: "its icon appears as soon as the Un-Walk is installed") — from the disk going in,
      //   not from the channel
      if (this.reinterp && ledger.records.includes('rootcause-installed')) this.drawIcon(10, 248, rootCauseStrings.icon, true, 'icon-rootcause');
    } else {
      this.drawEraDesktopChrome(W, skin, colors);
      /**
       * ⚑⚑ S86 — THE TWO E1 PROVOTYPES USED TO VANISH AT THE ERA CHANGE, AND
       * NOBODY EVER CHOSE TO LEAVE THEM.
       *
       * Sérgio, after finding "Today's lesson" late: *"If I didn't go back I
       * would never find it… so they only exist before you press the floppy."*
       * And, playing the deployed build: *"Also where are the provotypes
       * here?"* — `data/provotypes/` holds five, check-spec counts five, and
       * the project lead, on the device this will be exhibited on, could not
       * reach one. **The check has been proving the FILES exist; it has never
       * proved a PLAYER can meet them.**
       *
       * The mechanism was exact: both launchers drew inside the `e1` branch
       * above with no equivalent for any later era, and Era 1 does not end by
       * a player's choice — the diary glitch files, spine.ts arms T1 1.2 s
       * later, and the era turns. Two authored surfaces closed for good on a
       * timer, with nothing anywhere saying they were closing.
       *
       * They are carried forward to E2 instead, on the FOUND FILE'S OWN LAW
       * (`desktopIdle()`, Session 60): never during a felt scene, never over a
       * window, never announced, never rewarded — there for the player who
       * looks. The fiction was already carrying them: E2's own boot crawl says
       * JOURNEY FILE … MIGRATED and *"Your file was kept while you were
       * away."* A session and an intake form kept on the new desktop is the
       * piece's own thesis about what a migration keeps.
       *
       * A SECOND COLUMN, not the era's shelf: `drawEraDesktopChrome` owns
       * x 12 (its icons run y 92, 140) and the Messenger and the found file
       * take y 236 and 296 below them. x 100 clears the first column's widest
       * label (centred on x+18, clipped at 62 px, so it ends by x 61) and
       * reads as what it is — files that came with you, beside the ones the
       * new software brought.
       *
       * ⚑ FOR SÉRGIO — a composition call, not a bug fix, and yours to
       * overrule: it is E2 ONLY. E3 leaves Daniel's monitor dead by law (S61)
       * and E4 is ambient, so "carry them forward" cannot mean "forever" here
       * without answering where an OS surface lives after Room 1, which is
       * S76's question and another session's fence.
       */
      // ⚑ S339 (his 8 Nov / T18) — the 2003 icons stay on the desktop while a window is open (they used to vanish
      //   until it closed); only the felt thread and the apparatus's own beats clear them. Two narrow columns
      //   (x 8 and x 60, labels wrapped at 50 px) so Restorify's window, now on the right, never covers them.
      if (this.reinterp && this.desktopEra === 'e2' && this.e2IconsShown()) {
        this.drawIcon(E2_COL2, 92, reinterpStrings.launcherIcon2003, true, 'icon-provotype');   // ⚑ S209h / ERA03-15 — 1997's files, named as such
        // ⚑ P8 D4 (headset B, 1 Nov: "Why is the … Family Form still here?"; "the release work, it's okay") — the
        //   Family Form stays in 1997; Release Work '97, Your file and the "1997" folder come with him
        // ⚑ S183f / R5-04 — and his own file, which came with him too
        this.drawIcon(E2_COL2, 188, institutionStrings.yourFile.icon, true, 'icon-your-file');
        // ⚑ S401 (UiB job 29 D2) — and it is the file that keeps growing: its count on the icon, lit for a moment when
        //   something is filed (silently; the stamp went with the wall)
        //   ⚑ S410 (his 21 Nov "yes": the file items of 2003–2026 stop lighting too, as 97-6 did for 1997's tray) — it counts, quietly; it never lights
        this.drawFileCount(this.ctx, E2_COL2 + 26, 184, this.fileWatch.count, false);
        // ⚑ S274 — Daniel's own folder of the years between (felt; nothing points to it but the song's pip)
        this.drawIcon(E2_COL2, 140, folderStrings.icon, true, 'icon-folder1997', this.folder1997Unread);
        // ⚑ S191 — the forum, once a thread has been recommended; unread until he opens it
        if (this.forumRecommended) this.drawIcon(E2_COL2, 236, forumStrings.icon, true, 'icon-forum', !this.forum);
        // ⚑ S205 — his story, once it has been asked for; unread until it is out
        if (this.testimonyOffered) this.drawIcon(E2_COL2, 284, testimonyStrings.icon, true, 'icon-story', !ledger.records.includes('testimony-online'));
        // ⚑ S209 / B18 — the ad, after a dismissed alert: unread until watched
        if (this.netvisionIcon) this.drawIcon(E2_COL2, 324, mediaStrings.icon, true, 'icon-netvision', !this.netvisionOfferedThisSession);
      }
    }
    // THE FOUND FILE (Session 60) — the renamed dossier, in every era, on the
    // same terms as lamby_rig.exe: only on an otherwise-idle desktop (so it is
    // never on screen during a felt beat, and never competes with a window),
    // never announced, never rewarded. It is there for the player who looks.
    if (this.reinterp && this.dossierUnlocked && (this.desktopEra === 'e2' ? this.e2IconsShown() : this.desktopIdle())) {
      // ⚑ Phase 7 — on its column's 48 px grid in 2003 (it sat 12 px under it)
      this.drawIcon(this.desktopEra === 'e1' ? 10 : E2_COL1, this.desktopEra === 'e1' ? 296 : 236, strings.dossier.icon, true, 'icon-found-file');   // S408: 284 → 236 (03-6)
    }
    // ⚑ Phase 7 (his: the Route sheet "is not lined" and "appears on top of other stuff") — the summons'
    //   icon is a desktop object: drawn here with the others, UNDER every window, on the first column's grid
    this.drawSendOfferIcon(this.ctx, this.hits);
    // …and the Messenger, once a message has landed and not yet been read
    // (finding B8): the door stays visible whether or not Lamby's notice was
    // taken, so nothing depends on having said yes to him.
    if (this.desktopEra === 'e2' && (this.messagePending || (this.caleb && !this.caleb.open))) {
      this.drawIcon(E2_COL1, 188, lambyStrings.messengerIcon, true, 'icon-messenger', true);   // S408: 236 → 188 (03-6)
    }
    // ⚑ S229 / W1-A6 — "what you can do here": a desktop object, so UNDER every window (and drawn only while the
    //   desktop is calm, which is when its close box is published; hits go first so nothing behind can take it)
    if ((this.desktopEra === 'e1' || this.desktopEra === 'e2') && this.startPanels[this.desktopEra].open && this.startPanelCalm()) {
      const sp = this.startPanels[this.desktopEra];
      const pw = 240;
      const rects = sp.draw(ctx, W - pw - 10, 84, pw);
      this.hits.unshift(...rects.map((r) => ({ ...r, id: 'startpanel-close' })));
    }
    // windows
    // S151 — the wizard minimises itself when the channel opens, and comes back
    // only by a press (the A:\ icon, the taskbar): a window brought back is on top
    if (this.irc?.open) this.irc.draw(ctx, this.caretOn());
    if (this.kit?.open) this.kit.draw(ctx);
    if (this.web?.open) this.web.draw(ctx);
    if (this.packet?.open) this.packet.draw(ctx);
    if (this.diary?.open) this.diary.draw(ctx);
    if (this.dossierOpen) this.drawDossier(W, H);
    if (this.yourFileOpen) this.drawYourFile(W, H);
    if (this.folder1997?.open) { this.folder1997.draw(this.ctx, W, H); this.hits.push(...this.folder1997.hits); }
    if (this.companion.open && this.desktopEra === 'e2') { this.companion.draw(this.ctx, W, H); this.hits.push(...this.companion.hits); }
    if (this.provotype?.open) this.provotype.draw(ctx);
    if (this.lambyRigFile?.open) this.lambyRigFile.draw(ctx);
    if (this.rootCause?.open) this.rootCause.draw(ctx);
    // ⚑ a tray under another window is not pressable and publishes nothing
    if (this.irc?.open && (this.kit?.open || this.packet?.open || this.diary?.open || this.dossierOpen
        || this.provotype?.open || this.lambyRigFile?.open || this.rootCause?.open)) this.irc.covered();
    // S186 — the picture Rob sent, on top of everything, until it is closed
    if (this.yesOpen) {
      this.drawYesViewer(W, H);
      this.irc?.covered();
    }
    // ⚑ S408 / 03-4, 03-14 (his headset, 20 Nov: "the loading bar doesn't make sense to already have the Restorify there
    //   written"; "if it's loading it shouldn't appear the rest of it", 215438) — a 2003 program's window is not drawn while
    //   its loading box is up: the box comes first, on the desktop, and the window after it
    if (this.restorify?.open && !this.startMapSilent && !this.loadingWindow(lambyStrings.restorifyTitle)) this.restorify.draw(ctx);
    // the summons is a DESKTOP object, so it belongs under the windows. It was
    // drawn after them, and a real playthrough caught it: the s1 "Route sheet"
    // icon sat on top of the Caleb transcript, inside the felt window, next to
    // the reply chips. os.ts's own `sendOfferPending` law says a summons must
    // never surface on top of S2R.3's window; this is that law in the paint
    // order. (Clicks were never affected — the chat takes them first.)
    this.drawSendOffer(W, H);
    // ⚑ S191 — 2003's forum: over the desktop's objects and Restorify, under the felt window and the intrusions
    if (this.forum?.open) { this.forum.storyReady = ledger.records.includes('testimony-cut'); this.forum.draw(ctx); }   // S342: Post posts his story
    if (this.womensTrack?.open) { this.womensTrack.draw(ctx); this.hits.push(...this.womensTrack.hits); }   // S408 / 03-11
    if (this.testimony?.open) this.testimony.draw(ctx);   // S205
    // S2R.3: the person's window FIRST (felt), then every intrusion on it
    // (operable) drawn over it. Lamby lives only in the second of these two
    // calls — he is never drawn inside the chat's frame, in any beat.
    if (this.caleb?.open && !this.loadingWindow(calebStrings.window.title)) {
      this.caleb.coverFromY = this.accountability?.bandTop ?? null;   // S369 / F07
      this.caleb.coverTopY = this.mediaPlayer?.open ? this.mediaPlayer.bottomY : null;   // S369: his song's player
      this.caleb.draw(ctx);
    }
    if (this.accountability) this.accountability.draw(ctx);
    if (this.mediaPlayer?.open) this.mediaPlayer.draw(ctx);
    // finding B8: Lamby's message notice — over the desktop, never over the
    // Messenger itself (it is closed by the time that window opens)
    if (this.messageNoticeOpen) this.drawMessageNotice(W, H);
    if (this.programSplash) this.drawProgramSplash(W, H);   // S157: over the window it precedes
    // S2R.4: Lamby's video offer, then the player itself (over Restorify, but
    // still under the system-modal update ritual below)
    if (this.netvisionOfferOpen) this.drawNetvisionOffer(W, H);
    if (this.netvision?.open) this.netvision.draw(ctx);
    // the update ritual is SYSTEM-modal — it draws over everything.
    // S61: `.visible` is false only during a DEFERRAL, and the app now draws
    // one dim standing line there (Sérgio: "Remind me later — what does it
    // do?"), so the gate is `open` and the app decides what a withdrawn
    // notice looks like. It still draws nothing at all in any other case.
    if (this.updateApp?.open) this.updateApp.draw(ctx);
    // S165: the minimise boxes are aimable (the affordance is the target) — the
    //   uncovered ones, by geometry; the press itself resolves by `topFrameAt`
    for (const mb of ui.minBoxesVisible()) this.hits.push({ x: mb.x, y: mb.y, w: mb.w, h: mb.h, id: `min-${mb.key}` });
    // taskbar
    // ⚑ S272 (his 31 Oct: "the design of the start bar… it should be different from 1997, so there is more clear
    //   understanding of the evolution of the systems") — 2003 is a newer machine and its bar says so at a glance: a
    //   dark blue bar, a rounded green start, a teal clock tray. Built from the period palette (no invented colours).
    const xp = this.desktopEra === 'e2';
    if (xp) {
      ui.px(ctx, 0, H - 22, W, 22, ERA1.navy);
      ui.px(ctx, 0, H - 22, W, 1, ERA1.white); ui.px(ctx, 0, H - 21, W, 1, ERA1.titleBlue);
      // the start button: green, its right end rounded in pixel steps
      const sw = 54;
      ui.px(ctx, 0, H - 20, sw - 3, 20, this.startOpen ? ERA1.tealDark : ERA1.ok);
      ui.px(ctx, sw - 3, H - 19, 1, 18, this.startOpen ? ERA1.tealDark : ERA1.ok);
      ui.px(ctx, sw - 2, H - 18, 1, 16, this.startOpen ? ERA1.tealDark : ERA1.ok);
      ui.px(ctx, sw - 1, H - 16, 1, 12, this.startOpen ? ERA1.tealDark : ERA1.ok);
      ui.setFont(ctx, 11); ctx.fillStyle = ERA1.white;
      ctx.fillText(strings.desktop.startMenu.button.toLowerCase(), 10, H - 17);
      if (this.reinterp) this.hits.push({ x: 0, y: H - 20, w: sw, h: 20, id: 'start-menu' });
      // the tray: the clock in a darker well
      ui.px(ctx, W - 47, H - 20, 47, 20, ERA1.tealDark); ui.px(ctx, W - 47, H - 20, 1, 20, ERA1.titleBlue);
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.white;
      // ⚑ S477 (job 44 Part D item 8) — a document waits at the printer: the application he sent to print, for the rest of 2003
      const printing = this.desktopEra === 'e2' && !!this.forum?.printed;
      if (printing) {
        const gx = W - 44, gy = H - 15;
        ui.px(ctx, gx + 2, gy, 6, 3, ERA1.white); ui.px(ctx, gx, gy + 3, 10, 5, ERA1.silver); ui.px(ctx, gx, gy + 3, 10, 1, ERA1.white);
        ui.px(ctx, gx + 2, gy + 7, 6, 3, ERA1.white); ui.px(ctx, gx + 8, gy + 4, 1, 1, ERA1.ok);
        ctx.fillStyle = ERA1.white;   // the year in the tray's own white again
      }
      ctx.fillText(skin.clock, printing ? W - 31 : W - 42, H - 16);
    } else {
      ui.bevel(ctx, 0, H - 22, W, 22, true);
      ui.button(ctx, 3, H - 19, 50, 16, strings.desktop.startMenu.button, { hover: this.startOpen });
      if (this.reinterp) this.hits.push({ x: 3, y: H - 19, w: 50, h: 16, id: 'start-menu' });
      ui.setFont(ctx, 10);
      ctx.fillStyle = ERA1.black;
      ctx.fillText(skin.clock, W - 44, H - 16);
    }
    // R28-2a: the side-message guide line (data/dialog/s1_guide.json) — the
    // apparatus's own status voice (register: operable), NOT frame chrome.
    // It lives in the taskbar's sunken status well, one terse line at a time,
    // Era 1 only (Lamby conducts from E2). Not clickable, never a popup.
    // S165 / W-E2 (a) — every present program window has a taskbar button, the
    //   way a window did: pressed in while it is up, raised while it waits
    //   (S151's wizard button, generalised — see `minimiseWindow`)
    let wellX = 58;
    if (this.reinterp && this.phase === 'desktop' && (this.desktopEra === 'e1' || this.desktopEra === 'e2')) {
      const bw = 64;
      for (const w of this.taskbarWindows()) {
        if (wellX + bw > W - (this.desktopEra === 'e1' ? this.fileTrayRight : 116)) break;   // the well keeps at least its stub
        if (xp) {
          // 2003: flat blue tabs, the window that is up a shade darker, white type
          ui.px(ctx, wellX, H - 19, bw, 16, this.windowOpen(w.key) ? ERA1.tealDark : ERA1.titleBlue);
          ui.px(ctx, wellX, H - 19, bw, 1, this.windowOpen(w.key) ? ERA1.black : ERA1.white);
          ui.setFont(ctx, 9); ctx.fillStyle = ERA1.white;
        } else {
          ui.button(ctx, wellX, H - 19, bw, 16, '', {});
          if (this.windowOpen(w.key)) ui.bevel(ctx, wellX, H - 19, bw, 16, false);
          ui.setFont(ctx, 9);
          ctx.fillStyle = ERA1.black;
        }
        ctx.fillText(w.label, wellX + 8, H - 16);
        this.hits.push({ x: wellX, y: H - 19, w: bw, h: 16, id: `taskbar-${w.key}` });
        wellX += bw + 4;
      }
    }
    if (this.reinterp && this.desktopEra === 'e1') {
      const wellW = Math.max(0, W - this.fileTrayRight - wellX);
      // ⚑ S401 (UiB job 29 D2) — THE FILE IN THE TRAY: a folder and its count beside Lamby, on every 1997 screen
      this.drawFileTray(W, H);
      ui.bevel(ctx, wellX, H - 19, wellW, 16, false);
      // ⚑ S407 (UiB job 32, 97-15; his headset 20 Nov, frame 214342) — "Update deferred. It will ask again." used to stand in
      //   its own bevelled strip just above the taskbar, over whatever window was there: it lay across the Family Form's
      //   Close and Hold. It is the system talking to itself, so it lives IN the taskbar's status well now (updates.json
      //   u2 `remindedOnHost`), clear of every window, for the whole deferral.
      const deferLine = this.updateApp?.remindedLine ?? null;
      if (deferLine) {
        ui.setFont(ctx, 9); ctx.fillStyle = ERA1.black;
        // a narrow well (several windows on the taskbar) keeps the first sentence whole rather than cutting the second
        let shown = ctx.measureText(deferLine).width <= wellW - 12 ? deferLine : (deferLine.match(/^[^.]*\./)?.[0] ?? deferLine);
        while (shown.length > 4 && ctx.measureText(shown).width > wellW - 12) shown = `${shown.slice(0, -4).trimEnd()}...`;
        ctx.fillText(shown, wellX + 6, H - 16);
      }
      const guideLine = deferLine || this.lambyGuide.active || this.lambyGuide.hasStep || this.guideSilence.silent || this.otherVoices ? null : this.guide?.activeText;
      if (guideLine) {
        // ⚑ Phase 7 (his: "the suggestion flows over in the menu bar") — the line is kept inside its
        //   well; when it does not fit, the well shows its start and the whole line rises above the bar
        //   as a 1997 tooltip (the system's yellow slip, no character): for a moment when the line is
        //   new, and again whenever the well is pressed. Nothing is filed by reading it.
        ui.setFont(ctx, 9);
        ctx.fillStyle = ERA1.greyDark;
        const room = wellW - 12;
        const fits = ctx.measureText(guideLine).width <= room;
        let shown = guideLine;
        if (!fits) {
          while (shown.length > 4 && ctx.measureText(`${shown}...`).width > room) shown = shown.slice(0, -1);
          shown = `${shown.trimEnd()}...`;
        }
        ctx.fillText(shown, wellX + 6, H - 16);
        if (!fits) {
          this.hits.push({ x: wellX, y: H - 19, w: wellW, h: 16, id: 'taskbar-guide' });
          if (this.guideTipAt >= 0 || this.guideTipPinned) {
            const lines = ui.wrapText(ctx, guideLine, Math.min(300, wellW + 40) - 12);
            const tw = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + 12;
            const th = lines.length * 11 + 6;
            const tx = Math.max(4, Math.min(W - tw - 4, wellX)); const ty = H - 22 - th - 2;
            ui.px(ctx, tx, ty, tw, th, ERA1.black);
            ui.px(ctx, tx + 1, ty + 1, tw - 2, th - 2, ERA1.tooltip);
            ctx.fillStyle = ERA1.black;
            lines.forEach((l, i) => ctx.fillText(l, tx + 6, ty + 4 + i * 11));
          }
        }
      }
    }
    if (this.reinterp && (this.desktopEra === 'e1' || this.desktopEra === 'e2')) {
      this.updateLambyGuide(0);
      const targets = this.guideTargets();
      this.lambyGuidePaint = drawLambyGuide(ctx, this.desktopEra, this.lambyGuide.view, targets);
      this.hits.push(...targets.filter(h => h.id.startsWith('lg-')));
    }
    // …and the desktop comes UP OUT OF BLACK after the residue (finding F25):
    // caleb.ts fades its field out, this fades the room back in. The era's
    // quietest beat is not allowed to end on a cut.
    if (this.desktopReturnAt >= 0) {
      const k = (this.t - this.desktopReturnAt) / DESKTOP_RETURN_FADE;
      if (k >= 1) this.desktopReturnAt = -1;
      else {
        ctx.save();
        ctx.globalAlpha = 1 - Math.max(0, k);
        ui.px(ctx, 0, 0, W, H, ERA1.black);
        ctx.restore();
      }
    }
    // toast
    // ⚑ S86 — NOT OVER THE PROVOTYPE'S CARE ROW. Seen with my own eyes the
    // moment the two E1 launchers were carried onto the E2 desktop (above) and
    // the Family Form opened there for the first time: the era-status well
    // ("journey file migrated · accountability online") paints a box at
    // y H-42…H-26, and the provotype's FIXED Leave/Pause/primary row sits at
    // y 332…352 — so the toast ate the bottom third of the card's own primary
    // button. Clicks were never affected, but this is the same impression the
    // dossier overflow made: an evidence surface that looks unmaintained.
    // The provotype is the one modal whose care row reaches these rows, and
    // that row is load-bearing by its own law (Leave and Pause live from frame
    // one, at a fixed position, every phase) — so an ambient system remark
    // yields to it and comes back when the card closes.
    if (this.toast?.title && xp && !this.provotype?.open && !this.testimony?.playbackActive && !this.calebHoldsToasts) {
      this.drawTrayBalloon(W, H, this.toast.title, this.toast.text);
    } else if (this.toast && !this.provotype?.open && !this.testimony?.playbackActive && !this.calebHoldsToasts) {   // W1-D7: never over his story's picture; W1-D14: nor over Caleb
      ui.setFont(ctx, 9);
      const tw = this.reinterp ? Math.min(W - 16, Math.ceil(ctx.measureText(this.toast.text).width) + 12)
        : ctx.measureText(this.toast.text).width + 12;
      const rows = this.reinterp ? ui.wrapText(ctx, this.toast.text, tw - 12) : [this.toast.text];
      const th = rows.length * 12 + 4;
      const ty = H - 26 - th;
      ui.px(ctx, W - tw - 6, ty, tw, th, ERA1.tooltip);
      ui.px(ctx, W - tw - 6, ty, tw, 1, ERA1.black);
      ui.px(ctx, W - tw - 6, ty, 1, th, ERA1.black);
      ui.px(ctx, W - tw - 6, H - 27, tw, 1, ERA1.black);
      ui.px(ctx, W - 7, ty, 1, th, ERA1.black);
      ctx.fillStyle = ERA1.black;
      rows.forEach((row, i) => ctx.fillText(row, W - tw, ty + 4 + i * 12));
      if (this.toast.act) {
        // pressable: a raised edge says so, as every other press in this era's chrome does (the fill stays)
        ui.px(ctx, W - tw - 5, ty + 1, tw - 2, 1, ERA1.white); ui.px(ctx, W - tw - 5, ty + 1, 1, th - 2, ERA1.white);
        ui.px(ctx, W - tw - 5, H - 28, tw - 2, 1, this.hover === 'toast-act' ? ERA1.navy : ERA1.greyDark);
        ui.px(ctx, W - 8, ty + 1, 1, th - 2, this.hover === 'toast-act' ? ERA1.navy : ERA1.greyDark);
        this.hits.push({ x: W - tw - 6, y: ty, w: tw, h: th, id: 'toast-act' });
      }
    }
    // ⚑ S186 — the picture Rob sent owns the screen (the click routing says so): the taskbar and the
    //   minimise boxes drawn after it are not pressable while it is up, so they are not published
    if (this.yesOpen) this.hits = this.hits.filter((h) => h.id === 'yes-close' || h.id === 'lg-tray');   // S284: Lamby can still be asked
    // ⚑ S207 — the pause is modal: drawn last, and the only thing pressable while it is up
    if (this.pauseOpen) { this.hits = []; this.drawPauseDialog(W, H); }
    if (this.wotdOpen) { this.hits = []; this.drawWotd(W, H); }   // S209 / P7-47 — modal, like the pause
    if (this.shutRefused && this.phase === 'desktop') { this.hits = []; this.drawShutRefused(W, H); }   // S220
    // ⚑ S219 / W1-B4 — the Start menu draws over the desktop and owns the press while it is open
    // ⚑ open, it is the ONLY pressable thing (a press outside just closes it, as Windows' did), so only its entries
    //   and MENU are published — the walk spent every icon behind an open menu as 'inert' and stalled in 2003
    if (this.startOpen && this.phase === 'desktop' && !this.pauseOpen && !this.wotdOpen && !this.shutRefused) {
      this.drawStartMenu(W, H);
      this.hitsUnderStart = this.hits;
      this.hits = [...this.startHits, ...this.hits.filter((h) => h.id === 'start-menu' || h.id === 'taskbar-whattodo')];
    } else this.startHits = [];
    if (!this.startOpen && this.startMap.active && !this.startMapSilent && !this.updateApp?.open && !this.pauseOpen && !this.wotdOpen && !this.shutRefused) {
      const helpHits = this.hits.filter(h => h.id === 'taskbar-whattodo');
      this.hits = [...this.startMap.draw(ctx, W, H, this.desktopEra, buildStartModel(this, this.desktopEra), false, this.iconsDrawn), ...helpHits];
    }
    // ⚑ S208 — the screensaver covers everything; the whole glass is the one thing to press (it only wakes)
    if (this.saver) { this.saver.draw(ctx, W, H); this.hits = [{ x: 0, y: 0, w: W, h: H, id: 'saver-wake' }]; }
    // Match the click routing above: a modal must not publish the browser's covered controls.
    if (this.web?.open && (this.pauseOpen || this.wotdOpen || this.shutRefused || this.saver
        || this.startOpen || this.startMap.active || this.yesOpen || this.dossierOpen || this.yourFileOpen
        || this.provotype?.open || this.lambyRigFile?.open || this.diary?.open || this.packet?.open
        || this.programSplash || this.updateApp?.visible)) this.web.covered();

  }

  /** ⚑ S376 (job 19 B, VISUAL_REVIEW #3) — XP's notification balloon over the tray clock: a cream bubble, a black rule,
   *  corners stepped round, the tail pointing down at the clock, the blue (i), a bold heading and one line. Nothing to
   *  press: it says its line and goes (the toast's own clock). */
  private drawTrayBalloon(W: number, H: number, title: string, body: string): void {
    const { ctx } = this;
    ui.setFont(ctx, 10);
    const t1 = Math.ceil(ctx.measureText(title).width);
    ui.setFont(ctx, 9);
    const t2 = Math.ceil(ctx.measureText(body).width);
    const bw = Math.min(W - 16, Math.max(t1, t2) + 40), bh = 36;
    const bx = W - bw - 6, by = H - 22 - 12 - bh;
    const K = ERA1.black, F = ERA1.tooltip;
    // the body, its corners cut two steps
    ui.px(ctx, bx + 2, by, bw - 4, bh, K); ui.px(ctx, bx + 1, by + 1, bw - 2, bh - 2, K); ui.px(ctx, bx, by + 2, bw, bh - 4, K);
    ui.px(ctx, bx + 2, by + 1, bw - 4, bh - 2, F); ui.px(ctx, bx + 1, by + 2, bw - 2, bh - 4, F);
    // the tail: down and to the right, at the clock
    const tx = W - 30;
    for (let i = 0; i < 10; i++) {
      const w = Math.max(1, 10 - i);
      ui.px(ctx, tx - w + Math.floor(i / 2), by + bh - 1 + i, w + 2, 1, K);
      if (w > 2) ui.px(ctx, tx - w + Math.floor(i / 2) + 1, by + bh - 1 + i, w, 1, F);
    }
    // the (i): a blue disc, a white letter
    const gx = bx + 7, gy = by + 6;
    for (const [dy, x0, w] of [[0, 3, 4], [1, 1, 8], [2, 1, 8], [3, 0, 10], [4, 0, 10], [5, 0, 10], [6, 0, 10], [7, 1, 8], [8, 1, 8], [9, 3, 4]]) {
      ui.px(ctx, gx + x0, gy + dy, w, 1, ERA1.titleBlue);
    }
    ui.px(ctx, gx + 4, gy + 2, 2, 1, ERA1.white); ui.px(ctx, gx + 4, gy + 4, 2, 4, ERA1.white);
    ui.setFont(ctx, 10); ctx.fillStyle = K; ctx.fillText(title, bx + 23, by + 6);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(body, bx + 23, by + 20);
  }

  private drawEraDesktopChrome(
    W: number,
    skin: { brand: string; status: string; icons: string[] },
    colors: { panel: string; text: string }
  ): void {
    const { ctx } = this;
    if (this.desktopEra === 'e2') {
      // ⚑ S376 (job 19 B, VISUAL_REVIEW #3) — no slab: the brand is the wallpaper's OEM mark, bottom right, the way a
      //   branded machine shipped; its status is said once in the tray balloon (see `eraBalloonSaid`)
      //   (his ruling, 12 Nov: the wallpaper darker so the icons read — so the mark is white on the far hill's dark green,
      //   with a navy drop shadow, under the setting sun)
      const tag = (skin as { tagline?: string }).tagline ?? '';
      ui.setFont(ctx, 22);
      const bw = Math.ceil(ctx.measureText(skin.brand).width);
      ctx.fillStyle = ERA1.navy; ctx.fillText(skin.brand, W - 18 - bw + 1, 258 + 1);
      ctx.fillStyle = CAL_2003.brandShadow; ctx.fillText(skin.brand, W - 18 - bw, 258);
      if (tag) {
        ui.setFont(ctx, 10);
        const tw = Math.ceil(ctx.measureText(tag).width);
        ctx.fillStyle = ERA1.navy; ctx.fillText(tag, W - 18 - tw + 1, 284 + 1);
        ctx.fillStyle = CAL_2003.sunCore; ctx.fillText(tag, W - 18 - tw, 284);
      }
    } else {
      ui.px(ctx, 26, 24, W - 52, 44, colors.panel);
      ui.setFont(ctx, 16);
      ctx.fillStyle = colors.text;
      ctx.fillText(skin.brand, 42, 34);
      ui.setFont(ctx, 9);
      ctx.fillStyle = this.desktopEra === 'e4' ? ERA1.grey : ERA1.paper;
      ctx.fillText(skin.status, 42, 56);
    }
    skin.icons.forEach((label, i) => {
      // S2R.1 dismissal law: Lamby does not return until the player opens
      // Restorify themselves — E2's own first icon IS already named
      // "Restorify" (data/strings/slice.json eraSkins.e2), so that existing
      // icon is the door, present for the rest of era 2 regardless of how
      // the debut resolved (begun or dismissed). No duplicate icon added.
      // Session 60: the third icon in every era's list used to be the served
      // "Dossier" card. It is not on this shelf any more — see drawDesktop's
      // found-file block and data/strings/slice.json's `dossier._doc`.
      const id = this.desktopEra === 'e2' && i === 0 ? 'icon-restorify' : `icon-era-${i}`;
      // S275 — the second act: when Caleb's message lands, the programme's evening reminder waits on its icon
      this.drawIcon(this.desktopEra === 'e2' ? E2_COL1 : 12, 92 + i * 48, label, true, id, id === 'icon-restorify' && this.restorifyReminder);
    });
  }

  /** S2R.0/S2R.1 — the E2 arrival: silence → "finishing installation…" →
   *  Lamby's debut. Owns the whole monitor (no taskbar/icons) until it
   *  settles into the ordinary era-2 desktop. */
  private drawE2Arrival(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.black);
    if (this.e2Stage === 'silence') {
      // felt · bare (S2R.0c): two lines, nothing else — no hint, no music.
      // Session 60 (finding A1, Sérgio: *"'Welcome Back Daniel' typeface is
      // not visible enough"*): it was 10px in `greyDark` — the palette's
      // darkest non-black, on black, at the far end of a room, through a CRT
      // that is itself a texture on a monitor mesh. The BARENESS was the
      // law, not the dimness; the fix keeps the one-line-in-the-dark staging
      // and makes it readable from the seat — bigger, in `silver`, with the
      // instruction under it kept quieter than the greeting so the hierarchy
      // still reads as a machine waiting rather than a dialog box shouting.
      ui.setFont(ctx, 15);
      ctx.fillStyle = ERA1.silver;
      ctx.fillText(lambyStrings.returnLine1, 30, Math.round(H / 2) - 18);
      ui.setFont(ctx, 11);
      ctx.fillStyle = ERA1.grey;
      ctx.fillText(polish.returnLine, 30, Math.round(H / 2) + 8);
      ui.px(ctx, W - 20, H - 18, 5, 5, reducedMotion() || Math.floor(this.e2StageT) % 2 === 0 ? ERA1.titleBlue : ERA1.navy);
      return;
    }
    if (this.e2Stage === 'post') return;   // black: the machine is starting (the sound says so)
    if (this.e2Stage === 'welcome') { this.drawE2Welcome(W, H); return; }   // S472
    if (this.e2Stage === 'splash') { drawE2Splash(ctx, this.e2StageT); return; }
    if (this.e2Stage === 'osBoot') {
      this.drawE2Boot(H);
      // the dissolve: the splash is still on top of the crawl for 1.2 s, which
      // is what makes the handoff read as one movement rather than a cut
      if (this.e2SplashFade > 0) {
        drawE2Splash(ctx, E2_SPLASH.handoff, this.e2SplashFade / E2_SPLASH.fade);
      }
      return;
    }
    if (this.e2Stage === 'lambyCartoon') { drawLambyCartoon(ctx, this.e2StageT); return; }
    if (this.e2Stage === 'lambyBoot') {
      if (this.e2StageT < E2_LAMBY_BLACK) return;   // S156 / R3-48: black before the installer line
      ui.setFont(ctx, 11);
      ctx.fillStyle = ERA1.silver;
      ctx.fillText(lambyStrings.installingLine, 22, Math.round(H / 2));
      return;
    }
    if (this.e2Stage === 'lambyIntro') {
      this.drawE2Conduction(W, H, lambyStrings.introTitle,
        lambyStrings.introLine1, lambyStrings.introLine2,
        { label: lambyStrings.introAccept, id: 'lamby-hello' },
        { label: lambyStrings.introDismiss, id: 'lamby-intro-dismiss' }, true);
      return;
    }
    // 'lambyProgram' — and now the program he is the face of
    this.drawE2Conduction(W, H, lambyStrings.programTitle,
      lambyStrings.programLine1, lambyStrings.programLine2,
      { label: lambyStrings.programBegin, id: 'lamby-begin' },
      { label: lambyStrings.programDismiss, id: 'lamby-dismiss' });
  }

  /**
   * ⚑ S472 (UiB job 44 Part D item 2; RESEARCH_MOODBOARDS_1997_2003 §7 item 2; June's log-on, BL-main Round 15) — THE WELCOME SCREEN, as
   * 2003's machines came up on it: two dark bands, the lighter middle split by a soft line, the system's name and "To begin, click your
   * name" at the left, the accounts at the right. One account, his, and under his name the line that makes the watching part of the
   * furniture before Restorify speaks: "· accountability on ·". One press on his tile starts the programme's film. No "Turn off" (a
   * press that would do nothing), no logo (the name in type). The 1997 palette, as 2003's windows use it. s2_lamby.json `welcomeScreen`.
   */
  private drawE2Welcome(W: number, H: number): void {
    const { ctx } = this, Wc = lambyStrings.welcomeScreen as { wordmark: string; prompt: string; user: string; under: string };
    const band = 58, mid = Math.round(W / 2);
    ui.px(ctx, 0, 0, W, H, ERA1.titleBlue);
    ui.px(ctx, 0, 0, W, band, ERA1.navy); ui.px(ctx, 0, band, W, 1, ERA1.silver);
    ui.px(ctx, 0, H - band, W, band, ERA1.navy); ui.px(ctx, 0, H - band - 1, W, 1, ERA1.silver);
    ui.px(ctx, mid, band + 40, 1, H - 2 * band - 80, ERA1.silver);
    ctx.textAlign = 'right'; ctx.fillStyle = ERA1.white;
    ui.setFont(ctx, 20, 'bold'); ctx.fillText(Wc.wordmark, mid - 22, Math.round(H / 2) - 26);
    ui.setFont(ctx, 11); ctx.fillText(Wc.prompt, mid - 22, Math.round(H / 2) + 6);
    ctx.textAlign = 'left';
    // his tile: the picture, the name, the line under it; the tile lit while the pointer is on it
    const tx = mid + 20, ty = Math.round(H / 2) - 30, tw = 200, th = 60;
    if (this.hover === 'e2-welcome-daniel') { ui.px(ctx, tx, ty, tw, th, ERA1.navy); ui.px(ctx, tx, ty, tw, 1, ERA1.silver); }
    const px0 = tx + 6, py0 = ty + 6;
    ui.px(ctx, px0 - 2, py0 - 2, 52, 52, ERA1.white);
    ui.px(ctx, px0, py0, 48, 48, ERA1.titleBlue);              // the sky
    ui.px(ctx, px0 + 30, py0 + 8, 10, 10, ERA1.tooltip);       // the sun
    ui.px(ctx, px0, py0 + 30, 48, 18, ERA1.ok);                // the hill
    ui.px(ctx, px0 + 8, py0 + 26, 22, 4, ERA1.ok);
    ui.setFont(ctx, 14, 'bold'); ctx.fillStyle = ERA1.white; ctx.fillText(Wc.user, tx + 64, ty + 12);
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.silver; ctx.fillText(Wc.under, tx + 64, ty + 34);
    this.hits.push({ x: tx, y: ty, w: tw, h: th, id: 'e2-welcome-daniel' });
  }

  /** S2R.0b — the LambyOS 2003 boot crawl (finding A2). Same typewriter
   *  grammar as the BIOS and O2 crawls, at a new version number: the machine
   *  has been UPDATED and the boot is where it says so. */
  private drawE2Boot(H: number): void {
    const { ctx } = this;
    ui.setFont(ctx, 12);
    let remaining = this.e2BootChars;
    let y = 40;
    for (const line of lambyStrings.osBootLines as string[]) {
      if (remaining <= 0) break;
      const take = Math.min(line.length, remaining);
      ctx.fillStyle = ERA1.silver;
      ctx.fillText(line.slice(0, take), 30, y);
      remaining -= Math.max(line.length, 1);
      y += 18;
    }
    if (this.caretOn() && this.e2BootChars < this.e2BootTotal) ui.px(ctx, 30, y, 7, 12, ERA1.silver);
    if (this.e2BootChars >= this.e2BootTotal) {
      ui.setFont(ctx, 10);
      ctx.fillStyle = ERA1.grey;
      ctx.fillText(lambyStrings.osBootFooter, 30, H - 34);
    }
  }

  private drawIcon(
    x: number, y: number, label: string, enabled: boolean, id: string, unread = false
  ): void {
    if (enabled) this.iconsDrawn.push({ id, label });
    this.drawIconInto(this.ctx, this.hits, x, y, label, id, enabled, unread);
  }

  /** ⚑ S87 — `drawIcon`'s geometry, into any context/hit table; see
   *  `drawSendOfferInto`'s comment for why this exists. Label-width fitting
   *  still measures against `this.ctx` (font state, not pixels, is what
   *  matters there, and both contexts share the same `ui.setFont` scale). */
  private drawIconInto(
    ctx: CanvasRenderingContext2D, hits: Hit[],
    x: number, y: number, label: string, id: string, enabled = true, unread = false
  ): void {
    // S169 / R3-09: each launcher has its own picture (theme/icons.ts); the box stands in for an id without one
    // ⚑ S281 — the glow logic (src/witness/pathGlow.ts): the icon the story waits on, or one that is free to open
    const glow = enabled ? (this.glowPath.has(id) ? 'path' : GLOW_MAY.has(id) ? 'may' : null) : null;
    if (glow) drawGlow(ctx, { x: x + 4, y: y - 3, w: 30, h: 34 }, glow, ERA1.tooltip, ERA1.silver);
    if (enabled && hasPixelIcon(id)) drawPixelIcon(ctx, x + 7, y - 1, id);
    else {
      ui.px(ctx, x + 8, y, 20, 16, enabled ? ERA1.beige : ERA1.tealDark);
      ui.px(ctx, x + 8, y, 20, 4, enabled ? ERA1.navy : ERA1.tealDark);
    }
    // the unread mark (finding B8): a pip, not a number in the label — the
    // label is clipped to 62px and "Messenger (1)" lost its own count to the
    // ellipsis. `warn` is reserved for narrative events, and an unopened
    // message from Caleb is precisely one.
    if (unread) ui.px(ctx, x + 25, y - 3, 6, 6, ERA1.warn);
    ui.setFont(ctx, 9);
    ui.setFont(this.ctx, 9); // fitIconLabel measures against this.ctx — keep it in sync
    ctx.fillStyle = enabled ? ERA1.white : ERA1.tealDark;
    // ⚑ S339 (his 8 Nov: "you cannot see the full name of the file… referral…") — a long name wraps onto a second
    //   line under the icon, as the period's desktop did, instead of being cut; only a third line's worth is clipped
    const rows = this.wrapIconLabel(label, this.desktopEra === 'e2' ? 50 : 70);
    // ⚑ S376 — on 2003's wallpaper a label wears XP's dark drop shadow, so white type reads on sky and on grass
    const shadow = enabled && this.desktopEra === 'e2';
    const ink = ctx.fillStyle;
    rows.forEach((row, i) => {
      const tw = ctx.measureText(row).width;
      // ⚑ S404 (UiB job 30 C4; his mark on the 1997 still: "lamby_rig.exe" ran off the desktop's left edge) — centred under
      //   the icon, but never past the screen's left edge: a label wider than the column starts at the edge instead
      const lx = Math.max(2, Math.round(x + 18 - tw / 2));
      if (shadow) { ctx.fillStyle = ERA1.black; ctx.fillText(row, lx + 1, y + 20 + i * 10 + 1); ctx.fillStyle = ink; }
      ctx.fillText(row, lx, y + 20 + i * 10);
    });
    if (enabled) hits.push({ x, y, w: 38, h: rows.length > 1 ? 42 : 32, id });
  }

  /** ⚑ S339 — up to two lines: break at spaces, or inside a file name after '_' / '.' / '-', else anywhere */
  private wrapIconLabel(label: string, maxWidth: number): string[] {
    const { ctx } = this;
    if (ctx.measureText(label).width <= maxWidth) return [label];
    let cut = -1;
    for (let i = 1; i < label.length; i++) {
      const head = label.slice(0, i);
      if (ctx.measureText(head.trimEnd()).width > maxWidth) break;
      if (label[i] === ' ' || '_.-'.includes(label[i - 1])) cut = i;
    }
    if (cut < 0) { cut = 1; while (cut < label.length && ctx.measureText(label.slice(0, cut + 1)).width <= maxWidth) cut++; }
    return [label.slice(0, cut).trimEnd(), this.fitIconLabel(label.slice(cut).trimStart(), maxWidth)];
  }

  private fitIconLabel(label: string, maxWidth: number): string {
    const { ctx } = this;
    if (ctx.measureText(label).width <= maxWidth) return label;
    let out = label;
    while (out.length > 4 && ctx.measureText(`${out}...`).width > maxWidth) out = out.slice(0, -1);
    return `${out}...`;
  }

  /**
   * THE FOUND FILE (Session 60) — what the Dossier card became. Sérgio,
   * 2026-07-26: *"it can stay as like an easter egg with a different name and
   * like an explainer of the program."* So it is not a card served to the
   * player any more; it is a text file sitting on the machine, written by the
   * program about itself, and the analyst furniture it used to wear (TACTIC /
   * LAYER / STATUS / ARCHIVE, and the researcher note that leaked in S58) is
   * gone with the authoring voice. A plain document window, one footer stamp,
   * nothing to press but close. The tactic content — the part he called
   * interesting — is untouched in substance and re-voiced in data.
   * ⚑ The name and every line are PLACEHOLDER-draft awaiting his pass.
   */
  private drawDossier(W: number, H: number): void {
    const { ctx } = this;
    const dw = 340; const dh = 216;
    const dx = Math.round((W - dw) / 2); const dy = Math.round((H - dh) / 2) - 8;
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, strings.dossier.title, true, 'dossier');
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.paper);
    ui.setFont(ctx, 9);
    ctx.fillStyle = ERA1.black;
    strings.dossier.body.forEach((line, i) => {
      ctx.fillText(line, c.x + 10, c.y + 10 + i * 12);
    });
    ctx.fillStyle = ERA1.greyDark;
    ctx.fillText(strings.dossier.footer, c.x + 10, c.y + c.h - 16);
    this.hits.push({ x: c.closeBox.x, y: c.closeBox.y, w: c.closeBox.w, h: c.closeBox.h, id: 'found-file-close' });
  }

  /**
   * ⚑ S183f / R5-04 — YOUR FILE (READ ONLY), 2003's device face of the record (PLAN_ROUND5 Phase 3:
   * "1997 the file is paper (the cabinet); 2003 a desktop folder; 2016 the accountability app; 2026
   * the record tab"). Daniel's whole file — 1997 and 2003, the same entries the wall shows him in
   * 2003 — newest first, each with the practice it belongs to (practices.json's title). Nothing
   * in it answers a press but the close box: it is a copy, and it says so.
   */
  /** S274 — the "1997" folder: opened from its icon (and, in the room, the shoebox); never filed, never announced */
  openFolder1997(): void {
    if (!this.folder1997) this.folder1997 = new Folder1997App();
    const folder = this.folder1997;
    folder.storyReady = ledger.records.includes('testimony-cut') && this.desktopEra === 'e2';
    // ⚑ S339 — the upload done: the folder is put down and his page comes up in the testimony window
    folder.onUploaded = () => { folder.open = false; this.testimony?.uploaded(); if (this.testimony) this.testimony.open = true; this.dirty = true; };
    this.folder1997.open = true; this.folder1997Unread = false; this.folder1997Seen = true;   // felt: nothing is filed
    this.dirty = true;
  }

  /**
   * ⚑ S401 (UiB job 29 D2) — 1997'S FILE IN THE TRAY. The record left the back wall (D1) and comes to the screen: a
   * sunken tray well beside Lamby with a manila folder and the number of entries on file. It is there from the first
   * view of the desktop (the profile is the first entry), it changes when something is filed — the count goes up and the
   * well lights navy for a moment, silently — and a press opens Daniel's 1997 file, read only (drawYourFile). Not drawn
   * while DIARY.TXT is open (felt: his own words, nothing of the apparatus beside them).
   */
  private drawFileTray(W: number, H: number): void {
    if (this.diary?.open) return;
    const { ctx } = this;
    // ⚑ S407 (UiB job 32, 97-5; his headset 20 Nov, 21:28:51, frame 213004: "Your File" as the symbol only, so it is not
    //   confused with Lamby) — S404's words "Your file" beside the well are gone from the taskbar: the folder and its number
    //   are the item. The words (institution.json fileItem.e1 `label`) come back only as the tray's own 1997 tooltip, above
    //   it, while the pointer (or the headset's ray) rests on it.
    // ⚑ S407 (97-6; 21:38:26, frame 213926: "every time that I press a button this shouldn't light up … it's kind of forcing
    //   me to look at it") — the well no longer lights navy when something is filed: the number goes up, and that is all.
    this.fileTrayRight = FILE_TRAY_RIGHT;
    const x = W - this.fileTrayRight + 4, y = H - 19, w = FILE_TRAY_W, h = 16;
    ui.bevel(ctx, x, y, w, h, false);
    // the folder: a manila tab and body, 11 × 9
    const fx = x + 5, fy = y + 4;
    ui.px(ctx, fx, fy, 5, 2, ERA1.olive);
    ui.px(ctx, fx, fy + 1, 11, 8, ERA1.olive);
    ui.px(ctx, fx + 1, fy + 3, 9, 5, ERA1.beige);
    ui.setFont(ctx, 9);
    ctx.fillStyle = ERA1.black;
    ctx.fillText(String(this.fileWatch.count), fx + 15, H - 16);
    this.hits.push({ x, y, w, h, id: 'file-tray' });
    this.fileTrayRect = { x, y, w, h };
    // the divider: a 1997 tray's etched line between Lamby (the tray) and the clock "1997"
    ui.px(ctx, W - 51, H - 19, 1, 16, ERA1.greyDark); ui.px(ctx, W - 50, H - 19, 1, 16, ERA1.white);
    const tip = FILE_ITEM.e1.label ?? '';
    if (this.fileTrayHover && tip) {
      ui.setFont(ctx, 9);
      const tw = Math.ceil(ctx.measureText(tip).width) + 10, th = 14, tx = Math.min(W - tw - 2, x), ty = y - th - 3;
      ui.px(ctx, tx, ty, tw, th, ERA1.black); ui.px(ctx, tx + 1, ty + 1, tw - 2, th - 2, ERA1.tooltip);
      ctx.fillStyle = ERA1.black; ctx.fillText(tip, tx + 5, ty + 3);
    }
  }

  /** ⚑ S401 — 2003's Your file wears its count: a small white tag at the icon's corner, XP blue while it is lit */
  private drawFileCount(ctx: CanvasRenderingContext2D, x: number, y: number, n: number, lit: boolean): void {
    ui.setFont(ctx, 9);
    const label = String(n), tw = Math.ceil(ctx.measureText(label).width), bw = Math.max(12, tw + 6);
    ui.px(ctx, x - 1, y - 1, bw + 2, 13, ERA1.navy);
    ui.px(ctx, x, y, bw, 11, lit ? ERA1.titleBlue : ERA1.white);
    ctx.fillStyle = lit ? ERA1.white : ERA1.navy;
    ctx.fillText(label, x + Math.round((bw - tw) / 2), y + 1);
  }

  private drawYourFile(W: number, H: number): void {
    const { ctx } = this;
    // ⚑ S401 — 1997's file is his 1997 entries only, in the same window; 2003's carries both years and the camp's page
    const e1 = this.desktopEra === 'e1';
    const S = e1 ? { ...institutionStrings.yourFile, ...FILE_ITEM.e1 } : institutionStrings.yourFile;
    if (this.yourFilePage === 'conduct' && !e1) { this.drawConductRecord(W, H); return; }
    const dw = 400; const dh = 236;
    const dx = Math.round((W - dw) / 2); const dy = Math.round((H - dh) / 2) - 8;
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, S.title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.paper);
    const by = entriesByEra();
    const all = (e1 ? [...by.e1] : [...by.e1, ...by.e2]).reverse();
    ui.setFont(ctx, 9);
    ctx.fillStyle = ERA1.greyDark;
    ctx.fillText((S.sub ?? '').replace('{n}', String(all.length)), c.x + 10, c.y + 8);
    ui.px(ctx, c.x + 8, c.y + 22, c.w - 16, 1, ERA1.grey);
    const ROW = 13; const top = c.y + 28; const PW = 128;
    const room = Math.floor((c.h - 28 - 26) / ROW);
    const rows = all.length > room ? all.slice(0, room - 1) : all;
    if (all.length === 0) { ctx.fillStyle = ERA1.greyDark; ctx.fillText(S.empty ?? '', c.x + 10, top); }
    rows.forEach((e, i) => {
      const y = top + i * ROW;
      ctx.save(); ctx.beginPath(); ctx.rect(c.x + 8, y - 2, c.w - 16 - PW - 6, ROW); ctx.clip();
      ctx.fillStyle = e.flagged ? ERA1.warnDark : ERA1.black;
      ctx.fillText(e.witness, c.x + 10, y);
      ctx.restore();
      ctx.fillStyle = ERA1.grey;
      ui.setFont(ctx, 8);
      ctx.fillText((practiceOf(e.kind)?.title ?? '').toUpperCase(), c.x + c.w - 8 - PW, y + 1);
      ui.setFont(ctx, 9);
    });
    if (rows.length < all.length) {
      ctx.fillStyle = ERA1.grey;
      ctx.fillText((S.more ?? '').replace('{n}', String(all.length - rows.length)), c.x + 10, top + rows.length * ROW);
    }
    ctx.fillStyle = ERA1.greyDark;
    ctx.fillText(S.footer ?? '', c.x + 10, c.y + c.h - 14);
    if (e1) { this.hits.push({ x: c.closeBox.x, y: c.closeBox.y, w: c.closeBox.w, h: c.closeBox.h, id: 'your-file-close' }); return; }
    // S274 — the second page, for the visitor who looks: the fourteen days as the institution kept them
    const bw = 116, bx = c.x + c.w - bw - 8, bby = c.y + c.h - 20;
    ui.button(ctx, bx, bby, bw, 16, S.conductButton, { hover: this.hover === 'your-file-conduct' });
    this.hits.push({ x: bx, y: bby, w: bw, h: 16, id: 'your-file-conduct' });
    this.hits.push({ x: c.closeBox.x, y: c.closeBox.y, w: c.closeBox.w, h: c.closeBox.h, id: 'your-file-close' });
  }

  /** S274 — "New Morning · conduct record · 14 days": a page of the read-only file (operable; the staff's voice) */
  private drawConductRecord(W: number, H: number): void {
    const { ctx } = this;
    const S = institutionStrings.yourFile;
    const dw = 400; const dh = 286;
    const dx = Math.round((W - dw) / 2); const dy = Math.max(4, Math.round((H - dh) / 2) - 10);
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, S.title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.paper);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.navy;
    ctx.fillText(S.conductTitle, c.x + 10, c.y + 8);
    ui.px(ctx, c.x + 8, c.y + 22, c.w - 16, 1, ERA1.grey);
    (S.conductRows as string[][]).forEach(([day, line], i) => {
      const y = c.y + 28 + i * 14;
      const last = i === S.conductRows.length - 1;
      ctx.fillStyle = ERA1.greyDark; ctx.fillText(day, c.x + 10, y);
      ctx.fillStyle = last ? ERA1.grey : ERA1.black; ctx.fillText(line, c.x + 84, y);
    });
    ctx.fillStyle = ERA1.navy;
    ctx.fillText(S.conductEnd, c.x + 10, c.y + 28 + S.conductRows.length * 14 + 6);
    const bby = c.y + c.h - 20;
    ui.button(ctx, c.x + 8, bby, 90, 16, S.conductBack, { hover: this.hover === 'your-file-record' });
    this.hits.push({ x: c.x + 8, y: bby, w: 90, h: 16, id: 'your-file-record' });
    this.hits.push({ x: c.closeBox.x, y: c.closeBox.y, w: c.closeBox.w, h: c.closeBox.h, id: 'your-file-close' });
  }

  /** ⚑ S186 — yes.gif in a 1997 image viewer: the pixel art at ×2, nearest-neighbour; one close box */
  private drawYesViewer(W: number, H: number): void {
    const { ctx } = this;
    if (!this.yesArt) {
      const cv = document.createElement('canvas');
      cv.width = YES_W; cv.height = YES_H;
      const c2 = cv.getContext('2d');
      if (c2) drawYesPoster(c2);
      this.yesArt = cv;
    }
    const S = 2, iw = YES_W * S, ih = YES_H * S;
    // ⚑ W1-C12 (walkthrough 1: the image's descriptions sat outside its frame) — the foot is wrapped to the
    //   picture's own width and the frame takes the lines it needs, so no size can push it past the edge
    ui.setFont(ctx, 8);
    const footLines = ui.wrapText(ctx, ircDialog.dcc.viewerFoot, iw);
    const dw = iw + 16, dh = ih + 36 + footLines.length * 10;
    const dx = Math.round((W - dw) / 2), dy = Math.max(4, Math.round((H - dh) / 2) - 10);
    const c = ui.windowFrame(ctx, dx, dy, dw, dh, ircDialog.dcc.viewerTitle, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.greyDark);
    const smooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.yesArt, c.x + 4, c.y + 4, iw, ih);
    ctx.imageSmoothingEnabled = smooth;
    ui.setFont(ctx, 8);
    ctx.fillStyle = ERA1.silver;
    footLines.forEach((ln, i) => ctx.fillText(ln, c.x + 4, c.y + ih + 10 + i * 10));
    this.hits.push({ x: c.closeBox.x, y: c.closeBox.y, w: c.closeBox.w, h: c.closeBox.h, id: 'yes-close' });
  }

  private drawPause(W: number, H: number): void {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(0, 0, W, H);
    ui.setFont(ctx, 13);
    ctx.fillStyle = ERA1.silver;
    ctx.fillText(strings.pause.title, Math.round(W / 2 - 24), 90);
    ui.button(ctx, Math.round(W / 2 - 80), 130, 70, 20, strings.pause.resume, { hover: this.hover === 'resume' });
    ui.button(ctx, Math.round(W / 2 + 10), 130, 70, 20, strings.pause.leave, { hover: this.hover === 'pleave' });
    this.hits.push({ x: Math.round(W / 2 - 80), y: 130, w: 70, h: 20, id: 'resume' });
    this.hits.push({ x: Math.round(W / 2 + 10), y: 130, w: 70, h: 20, id: 'pleave' });
  }

  private drawLeft(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.black);
    ui.setFont(ctx, 11);
    ctx.fillStyle = ERA1.silver;
    strings.left.body.forEach((line, i) => {
      ctx.fillText(line, 40, Math.round(H / 2) - 20 + i * 16);
    });
  }

  // ── reinterp opening (O2/O3) ────────────────────────────────────────────
  /** a small Leave, drawn from the first frame of every opening beat (rail) */
  private drawOpeningLeave(W: number, H: number): void {
    const armed = this.t - this.leaveArmedAt < LEAVE_CONFIRM_SECONDS;
    ui.button(this.ctx, armed ? W - 130 : W - 70, H - 26, armed ? 120 : 60, 18, armed ? opening.leaveConfirm : opening.o1_leave, { hover: this.hover === 'r-leave' });
    this.hits.push({ x: armed ? W - 130 : W - 70, y: H - 26, w: armed ? 120 : 60, h: 18, id: 'r-leave' });
  }

  /** O2 — the LambyOS boot: this computer was made FOR you (spec §1 O2) */
  /** ⚑ S472 — the BIOS screen before the LambyOS crawl: silver on black, a line at a time, the caret under the last */
  private drawReinterpPost(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.black);
    ui.setFont(ctx, 12);
    ctx.fillStyle = ERA1.silver;
    const lines = (opening.o2_post_lines as string[]).slice(0, this.rPostLines);
    let y = 22;
    for (const line of lines) { if (line) ctx.fillText(line, 22, y); y += 18; }
    if (this.caretOn()) ui.px(ctx, 22, y, 7, 12, ERA1.silver);
    this.drawOpeningLeave(W, H);
  }

  private drawReinterpBoot(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.black);
    ui.setFont(ctx, 12);
    let remaining = this.rBootChars;
    let y = 22;
    for (const line of opening.o2_boot_lines as string[]) {
      if (remaining <= 0) break;
      const take = Math.min(line.length, remaining);
      ctx.fillStyle = ERA1.silver;
      ctx.fillText(line.slice(0, take), 22, y);
      remaining -= Math.max(line.length, 1);
      y += 18;
    }
    if (this.caretOn() && this.rBootChars < this.rBootTotal) ui.px(ctx, 22, y, 7, 12, ERA1.silver);
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.grey;
    ctx.fillText(opening.o2_boot_footer, 22, H - 30);
    this.drawOpeningLeave(W, H);
  }

  /** the profile grid's pictures — era-true, none are people. ⚑ S376 (job 19 B, VISUAL_REVIEW #2): six 32 × 32 icons in
   *  the Win95 manner (theme/profileIcons.ts); the star and the moon used to be cream on cream, about 1.05 : 1 */
  private drawProfileIcon(x: number, y: number, id: string): void {
    drawProfilePicture(this.ctx, x, y, id);
  }

  /** O3 — profile creation: name pre-filled, pick icon + 3 chips + 1 goal */
  private drawReinterpProfile(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.teal);
    const wx = 26, wy = 12, ww = 460, wh = 360;
    const c = ui.windowFrame(ctx, wx, wy, ww, wh, opening.o3_window_title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.beige);
    const L = c.x + 8;

    // name — already filled in (they know it)
    ui.setFont(ctx, 13);
    ctx.fillStyle = ERA1.navy;
    ctx.fillText(`${opening.o3_name_label} ${ledger.name}`, L, c.y + 6);
    ui.setFont(ctx, 9);
    ctx.fillStyle = ERA1.grey;
    ctx.fillText(`(${opening.o3_name_note})`, L, c.y + 24);

    {
    // icon grid
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.black;
    ctx.fillText(opening.o3_icon_prompt, L, c.y + 40);
    const icons = opening.o3_icons as { id: string; label: string }[];
    const cellW = 70, iconRowY = c.y + 54;
    icons.forEach((ic, i) => {
      const cellX = L + i * cellW;
      const boxX = cellX + 12, boxY = iconRowY, boxS = 40;
      ui.bevel(ctx, boxX, boxY, boxS, boxS, true);
      ui.px(ctx, boxX + 2, boxY + 2, boxS - 4, boxS - 4, ERA1.paper);
      this.drawProfileIcon(boxX + 4, boxY + 4, ic.id);   // S376: a 32 px picture in the 36 px well
      if (this.profileIcon === ic.id) { // selection ring
        ui.px(ctx, boxX - 1, boxY - 1, boxS + 2, 2, ERA1.navy);
        ui.px(ctx, boxX - 1, boxY + boxS - 1, boxS + 2, 2, ERA1.navy);
        ui.px(ctx, boxX - 1, boxY - 1, 2, boxS + 2, ERA1.navy);
        ui.px(ctx, boxX + boxS - 1, boxY - 1, 2, boxS + 2, ERA1.navy);
      }
      this.hits.push({ x: boxX, y: boxY, w: boxS, h: boxS, id: `picon:${ic.id}` });
    });

    }
    {
    // chips — pick three
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.black;
    ctx.fillText(opening.o3_chip_prompt, L, c.y + 108);
    // ⚑ S227 / W1-C1 (walkthrough 1: "make it clearer that you choose 3 things about yourself") — three boxes that
    //   fill as she chooses, beside the words, instead of a small grey "(pick three: 0/3)"
    {
      const px0 = L + 196;
      for (let i = 0; i < 3; i++) {
        const filled = i < this.profileChips.length;
        ui.bevel(ctx, px0 + i * 16, c.y + 106, 12, 12, !filled);
        if (filled) ui.px(ctx, px0 + i * 16 + 3, c.y + 109, 6, 6, ERA1.navy);
      }
      ui.setFont(ctx, 10);
      ctx.fillStyle = this.profileChips.length === 3 ? ERA1.ok : ERA1.navy;
      ctx.fillText(opening.o3_chip_count, px0 + 52, c.y + 108);
    }
    const chips = opening.o3_chips as { id: string; label: string }[];
    const chipW = 216, chipH = 18, chipGap = 6;
    chips.forEach((ch, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = L + col * (chipW + chipGap);
      const y = c.y + 124 + row * (chipH + 4);
      const on = this.profileChips.includes(ch.id);
      ui.bevel(ctx, x, y, chipW, chipH, !on); // selected → sunken
      ui.setFont(ctx, 10);
      ctx.fillStyle = on ? ERA1.navy : ERA1.black;
      ctx.fillText((on ? '✓ ' : '') + ch.label, x + 6, y + 4);   // S227 / W1-C1 — a chosen one says so
      this.hits.push({ x, y, w: chipW, h: chipH, id: `pchip:${ch.id}` });
    });

    }
    {
    // goal — insisted; no neutral option; declining files too
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.black;
    ctx.fillText(opening.o3_goal_prompt, L, c.y + 198);
    const goals = opening.o3_goals as { id: string; label: string }[];
    goals.forEach((g, i) => {
      const y = c.y + 214 + i * 18;
      const on = this.profileGoal === g.id;
      ui.px(ctx, L + 1, y + 1, 10, 10, ERA1.white);
      ui.px(ctx, L + 1, y + 1, 10, 1, ERA1.grey);
      ui.px(ctx, L + 1, y + 1, 1, 10, ERA1.grey);
      if (on) ui.px(ctx, L + 3, y + 3, 6, 6, ERA1.navy);
      ui.setFont(ctx, 10);
      ctx.fillStyle = ERA1.black;
      ctx.fillText(g.label, L + 18, y + 1);
      this.hits.push({ x: L, y, w: 260, h: 14, id: `pgoal:${g.id}` });
    });
    const declineY = c.y + 214 + goals.length * 18 + 2;
    ui.setFont(ctx, 9);
    ctx.fillStyle = this.profileGoal === 'declined' ? ERA1.navy : ERA1.grey;
    ctx.fillText(`— ${opening.o3_goal_decline}`, L + 18, declineY);
    this.hits.push({ x: L + 12, y: declineY - 2, w: 200, h: 14, id: 'pgoal:declined' });

    }
    // confirm / leave
    const armed = this.profileIcon !== '' && this.profileChips.length === 3 && this.profileGoal !== '';
    ui.button(ctx, c.x + c.w - 92, c.y + c.h - 26, 84, 20, opening.o3_continue, {
      disabled: !armed, hover: this.hover === 'r-continue' && armed
    });
    if (armed) this.hits.push({ x: c.x + c.w - 92, y: c.y + c.h - 26, w: 84, h: 20, id: 'r-continue' });

    { const armed = this.t - this.leaveArmedAt < LEAVE_CONFIRM_SECONDS;
    ui.button(ctx, c.x, c.y + c.h - 26, armed ? 120 : 64, 20, armed ? opening.leaveConfirm : opening.o3_leave, { hover: this.hover === 'r-leave' });
    this.hits.push({ x: c.x, y: c.y + c.h - 26, w: armed ? 120 : 64, h: 20, id: 'r-leave' }); }
  }

  /** O3 close — the picks come back RE-CAPTIONED in the system's categories */
  private drawReinterpRecap(W: number, H: number): void {
    const { ctx } = this;
    ui.px(ctx, 0, 0, W, H, ERA1.teal);
    const wx = 46, wy = 20, ww = 420, wh = 344;
    const c = ui.windowFrame(ctx, wx, wy, ww, wh, opening.o3_recap_title, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.paper);
    const L = c.x + 10;
    ui.setFont(ctx, 11);
    ctx.fillStyle = ERA1.black;
    ctx.fillText(opening.o3_recap_intro, L, c.y + 8);

    const recap = opening.recaptions as {
      icon: Record<string, string>; chip: Record<string, string>; goal: Record<string, string>;
    };
    let y = c.y + 34;
    const section = (label: string): void => {
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.warnDark;
      ctx.fillText(label.toUpperCase(), L, y);
      y += 12;
    };
    const row = (line: string): void => {
      ui.setFont(ctx, 11);
      ctx.fillStyle = ERA1.black;
      ctx.fillText(`· ${line}`, L + 6, y);
      y += 16;
    };

    section(opening.o3_recap_icon_label);
    row(recap.icon[this.profileIcon] ?? this.profileIcon);
    y += 4;
    section(opening.o3_recap_chips_label);
    for (const ch of this.profileChips) row(recap.chip[ch] ?? ch);
    y += 4;
    section(opening.o3_recap_goal_label);
    row(recap.goal[this.profileGoal] ?? this.profileGoal);

    ui.setFont(ctx, 9);
    ctx.fillStyle = ERA1.grey;
    ctx.fillText(opening.o3_recap_footer, L, c.y + c.h - 44);

    ui.button(ctx, c.x + c.w - 84, c.y + c.h - 26, 76, 20, opening.o3_recap_continue, {
      hover: this.hover === 'r-enter'
    });
    this.hits.push({ x: c.x + c.w - 84, y: c.y + c.h - 26, w: 76, h: 20, id: 'r-enter' });
    { const armed = this.t - this.leaveArmedAt < LEAVE_CONFIRM_SECONDS;
    ui.button(ctx, c.x, c.y + c.h - 26, armed ? 120 : 64, 20, armed ? opening.leaveConfirm : opening.o3_leave, { hover: this.hover === 'r-leave' });
    this.hits.push({ x: c.x, y: c.y + c.h - 26, w: armed ? 120 : 64, h: 20, id: 'r-leave' }); }
  }

  /** click routing for the reinterp opening beats (O2/O3) */
  private handleOpeningClick(id: string): void {
    // ⚑ P8 (headset B: he left the session from the boot screen by accident) — the opening's Leave asks once:
    //   the first press turns the button into "Leave? Press again", the second leaves. Dismissal still always works.
    if (id === 'r-leave') {
      if (this.t - this.leaveArmedAt < LEAVE_CONFIRM_SECONDS) { this.leave(); return; }
      this.leaveArmedAt = this.t; this.dirty = true; return;
    }
    if (this.phase === 'r_post') { this.rBootChars = 0; this.setPhase('r_boot'); return; }   // S472: a press goes on to the crawl
    if (this.phase === 'r_boot') { this.startReinterpSplash(); return; } // any click skips the crawl
    if (this.phase === 'r_splash') { this.setPhase('r_profile'); return; } // …and the splash
    if (this.phase === 'r_profile') {
      if (id === 'profile-back') { this.profileGroup = Math.max(0, this.profileGroup - 1); this.dirty = true; return; }
      if (id.startsWith('picon:')) {
        this.fileFirstProfileTouch();
        this.profileIcon = id.slice(6);
        if (isSpeedrun()) this.profileGroup = 1;
        this.emitOpeningProfile();
        this.dirty = true;
        return;
      }
      if (id.startsWith('pchip:')) {
        this.fileFirstProfileTouch();
        const c = id.slice(6);
        const i = this.profileChips.indexOf(c);
        if (i >= 0) this.profileChips.splice(i, 1);
        else if (this.profileChips.length < 3) this.profileChips.push(c);
        if (isSpeedrun() && this.profileChips.length === 3) this.profileGroup = 2;
        this.emitOpeningProfile();
        this.dirty = true; return;
      }
      if (id.startsWith('pgoal:')) {
        this.fileFirstProfileTouch();
        this.profileGoal = id.slice(6);
        // Confirmation is explicit on the single profile page.
        this.emitOpeningProfile();
        this.dirty = true;
        return;
      }
      if (id === 'r-continue') this.commitProfile();
      return;
    }
    if (this.phase === 'r_recap' && id === 'r-enter') this.setPhase('desktop'); // identical routing
  }

  /**
   * FIND #5 (ERA_MINING R28): the FIRST filing lands within seconds of the
   * experience starting — the very first profile pick files immediately, not
   * batched at commitProfile. The most innocent click is already evidence;
   * the witness session log shows it later as its own line (intake.ts).
   */
  private fileFirstProfileTouch(): void {
    if (!ledger.records.includes('profile-initialized')) {
      ledger.records.push('profile-initialized');
    }
  }

  /** file the picks to the in-memory ledger, then show the re-captioning */
  private commitProfile(): void {
    if (this.profileIcon === '' || this.profileChips.length !== 3 || this.profileGoal === '') return;
    if (!this.profileFiled) {
      ledger.tags.push(`profile:icon:${this.profileIcon}`);
      for (const c of this.profileChips) ledger.tags.push(`profile:chip:${c}`);
      ledger.tags.push(`profile:goal:${this.profileGoal}`);
      this.profileFiled = true;
    }
    this.setPhase('r_recap');
  }

  // ── debug: jump between reinterp beats (dev panel; gated by ?debug=1) ────
  // Ported from the shipped build's debugJump grammar, scoped to the beats
  // this worktree's OS actually has. Never reachable without the flag.
  debugJump(beat: string): void {
    this.paused = false;
    switch (beat) {
      case 'off': this.setPhase('off'); break;
      case 'boot':
        ledger.name = opening.o3_prefilled_name;
        this.rBootChars = 0;
        this.setPhase('r_boot');
        break;
      case 'profile':
        ledger.name = opening.o3_prefilled_name;
        this.clearProfileTags();
        this.profileGroup = 0;
        this.profileIcon = '';
        this.profileChips = [];
        this.profileGoal = '';
        this.profileFiled = false;
        this.setPhase('r_profile');
        break;
      case 'recap': {
        // the recap needs picks on file — fill from the real option sets
        const icons = opening.o3_icons as { id: string }[];
        const chips = opening.o3_chips as { id: string }[];
        const goals = opening.o3_goals as { id: string }[];
        if (this.profileIcon === '') this.profileIcon = icons[0]?.id ?? 'icon';
        while (this.profileChips.length < 3 && chips[this.profileChips.length]) {
          this.profileChips.push(chips[this.profileChips.length].id);
        }
        if (this.profileGoal === '') this.profileGoal = goals[0]?.id ?? 'declined';
        this.clearProfileTags();
        this.profileFiled = false;
        this.commitProfile();
        break;
      }
      case 'desktop': this.setPhase('desktop'); break;
      case 'kit': this.setPhase('desktop'); if (!this.kit) this.insertKit(); break;
      case 'packet': this.setPhase('desktop'); this.openPacket(); break;
      case 'diary': this.setPhase('desktop'); this.openDiary(); break;
      case 'diaryGlitch':
        this.setPhase('desktop');
        this.packet = null;
        this.diary = null;
        if (!ledger.records.includes('deletion-failed')) ledger.records.push('deletion-failed');
        if (!ledger.records.includes('diary-glitch')) ledger.records.push('diary-glitch');
        this.onGlitch?.('person');
        break;
      case 'pillow':
        this.setPhase('desktop');
        this.openProvotype(pillowProvotypeData as unknown as Provotype);
        break;
      case 'intake':
        this.setPhase('desktop');
        this.openProvotype(originIntakeProvotypeData as unknown as Provotype);
        break;
      case 'lambyRig':
        this.setPhase('desktop');
        this.openLambyRigFile();
        break;
      case 'update2': this.setPhase('desktop'); this.armUpdate('u2'); break;
      // S2R.0/S2R.1/S2R.2 review shortcuts (Session 34) — jump straight to a
      // sub-stage of the E2 arrival without driving the whole update ritual.
      case 'e2Silence':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.e2Stage = 'silence';
        this.e2StageT = 0;
        this.restorify = null;
        this.dirty = true;
        break;
      case 'e2Boot':
        // ⚑ S166: the WHOLE arrival — black, the POST, the crawl (silent), the
        // installer line, then the software's boot: Lamby's cartoon over the jingle.
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.startE2Post();
        break;
      case 'e2Splash':
        // review only: the S116 CD-ROM splash, retired from play (S166)
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.startE2Splash();
        break;
      case 'e2Cartoon':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.startE2Cartoon();
        break;
      case 'e2Crawl':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.startE2Boot();
        break;
      case 'e2Lamby':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.e2Stage = 'lambyIntro';
        this.e2StageT = 0;
        this.lambyPoseT = 0;
        this.dirty = true;
        break;
      case 'e2Program':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.e2Stage = 'lambyProgram';
        this.e2StageT = 0;
        this.lambyPoseT = 0;
        this.dirty = true;
        break;
      case 'e2Restorify':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.e2Stage = 'active';
        this.openRestorify();
        break;
      // Session 60 — the messenger seam (findings B7/B8): the message has
      // landed and Lamby is telling you about it. `messagePending` is set the
      // way the real path sets it, so "Not now" leaves the same unread
      // Messenger icon on the desktop that a played run would.
      case 'e2Message':
        this.setPhase('desktop');
        this.setDesktopEra('e2', true);
        this.e2Stage = 'active';
        this.restorify = null;
        this.calebOpenedThisSession = false;
        this.messagePending = true;
        this.messageNoticeShown = false;
        this.maybeAnnounceMessage();
        break;
      // the renamed dossier, opened directly — it is otherwise found only by
      // looking at an idle desktop, which is the point of it
      case 'foundFile':
        this.setPhase('desktop');
        this.unlockDossier();
        this.dossierOpen = true;
        break;
      // S2R.4 (Session 35) review shortcuts — the video offer and the player
      // itself, without hand-driving a real check-in first.
      case 'netvisionOffer':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.e2Stage = 'active';
        this.openRestorify();
        this.netvisionOfferedThisSession = false;
        this.netvisionOfferOpen = true;
        break;
      case 'netvision':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.e2Stage = 'active';
        this.netvisionOfferOpen = false;
        this.openNetVision();
        break;
      case 'netvisionBreak':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.e2Stage = 'active';
        this.netvisionOfferOpen = false;
        this.openNetVision();
        // S58 fix: this used to seek to `duration - 3` (111s at the current
        // 114s runtime) — past the break's start (100.3s) and deep into the
        // tear, so the debug jump never showed what it was named for. Land ON
        // the break instead, deriving it the same way netvision.ts's own
        // `breakStart` does (the scene flagged `break: true` — the song's
        // first "Call now"), so the two can never drift apart.
        this.netvision?.debugSeek(
          mediaStrings.scenes.find((s) => s.break)?.at ?? mediaStrings.duration - 3
        );
        break;
      case 'netvisionStatic':
        this.setPhase('desktop');
        this.setDesktopEra('e2');
        this.e2Stage = 'active';
        this.netvisionOfferOpen = false;
        this.openNetVision();
        this.netvision?.debugSeek(mediaStrings.duration);
        break;
      // S2R.3–S2R.6 (Session 45) review shortcuts. Each one drives the REAL
      // path (the same chips file, the same acts fire) — it only skips the
      // waiting. `src/debug/panel.ts` was outside this session's file fence,
      // so these have no buttons yet: reach them with
      // `window.__os.debugJump('calebChat')` under ?debug=1.
      case 'calebChat':
        this.setPhase('desktop');
        this.setDesktopEra('e2', true);
        this.e2Stage = 'active';
        this.calebOpenedThisSession = true;
        this.openCaleb();
        break;
      case 'calebCommit':
        this.debugJump('calebChat');
        this.caleb?.debugFastForwardToCommit();
        break;
      case 'calebAlert':
        this.debugJump('calebCommit');
        this.caleb?.debugCommit();
        this.openAccountabilityAlert();
        break;
      case 'calebSad':
        this.debugJump('calebAlert');
        this.caleb?.debugSealNow();
        this.accountability?.debugStep('sad');
        break;
      case 'calebCaught':
        this.debugJump('calebAlert');
        this.caleb?.debugSealNow();
        this.accountability?.debugStep('caught');
        break;
      case 'calebMail':
        this.debugJump('calebAlert');
        this.caleb?.debugSealNow();
        this.accountability?.debugStep('caught');
        this.accountability?.openMail();
        break;
      case 'calebResidue':
        this.debugJump('calebChat');
        this.caleb?.debugFastForwardToCommit();
        this.caleb?.debugResidue();
        break;
      case 'update3': this.setPhase('desktop'); this.armUpdate('u3'); break;
      // S2R.7: the dispersal lives inside u3's INSTALL screen, several clicks
      // and ~40s of deferral deep into the ritual — this lands on it directly
      // so the beat can be reviewed without playing the notice and the terms
      // through every time. Review only; play always takes the long way.
      case 'u3Dispersal':
        this.debugJump('update3');
        this.updateApp?.debugSkipToInstall();
        break;
      // ⚑ S76 — THE LAST UPDATE. In play it arms itself when the correction
      // list is exhausted and it draws on VERA'S LAPTOP, so this button is only
      // useful with the room at E3 (the panel's own era jump) — it arms the
      // ritual, it does not decide where the ritual appears.
      case 'update4': this.setPhase('desktop'); this.armUpdate('u4'); break;
      // E4's two shell states. The ROOM does not follow these (no OS beat has
      // ever moved the room — that is the panel's era jump, which calls
      // app.ts's morph and lands you in Maya's seat); they set what the era's
      // one surface is showing.
      // ⚑ S123 — the browser: the era's boot and its chrome. `e4Browser` is the
      // LINEAR ENTRY (it is what the era opens on); `e4BrowserSearch` lands on
      // the search tab directly, which is the surface that carries the era's
      // one piece of pure evidence.
      case 'e4Browser':
        this.setPhase('desktop'); this.setDesktopEra('e4');
        this.e4 = this.newE4Shell();
        this.e4.beginSession(0.6);
        // ⚑ 2026-09-12: the browser has its real home (the monitor) and the lid
        //   is L's console; the review route no longer borrows the lid.
        break;
      case 'e4BrowserSearch':
        this.debugJump('e4Browser');
        this.e4?.browser.debugJumpTo('search');
        break;
      // ⚑ S412 (UiB job 33 Part A) — Act I on the one screen, from each of its beats (what came before laid into the chat)
      case 'e4Act1':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActs(1);
        break;
      case 'e4Act1Messages':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActs(2);
        break;
      case 'e4Act1Mail':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActs(3);
        break;
      case 'e4Act1Search':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActs(4);
        break;
      // ⚑ S440 (UiB job 42 Part A) — the catch-up's photos (and last night, and the digest's end), and L's present (the video)
      case 'e4Act1Photos':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActs(5);
        break;
      case 'e4Act1Video':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActs(6);
        break;
      // ⚑ S413 (UiB job 33 Part B) — Act II on the one screen, from each of its beats (Act I laid into the chat)
      case 'e4Act2':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActTwo(5);
        break;
      case 'e4Act2Review':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActTwo(6);
        break;
      case 'e4Act2Video':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActTwo(7);
        break;
      case 'e4Act2Answer':
        this.debugJump('e4Browser');
        this.e4?.browser.debugActTwo(8);
        break;
      // ⚑ S414 (UiB job 33 Part C) — Act III, Shepherd Live™ (Acts I and II laid into the chat): the doors; the session in each
      //   door (the VR door puts the device on first); the photo; the friends (in each door)
      case 'e4Act3':
        this.debugJump('e4Browser');
        this.e4?.debugActThree('doors', 'here');
        break;
      case 'e4Act3VR':
        this.debugJump('e4Browser');
        this.e4?.debugActThree('session', 'vr');
        break;
      case 'e4Act3Here':
        this.debugJump('e4Browser');
        this.e4?.debugActThree('session', 'here');
        break;
      case 'e4Act3Photo':
        this.debugJump('e4Browser');
        this.e4?.debugActThree('photo', 'here');
        break;
      case 'e4Act3Friends':
        this.debugJump('e4Browser');
        this.e4?.debugActThree('friends', 'here');
        break;
      case 'e4Act3FriendsVR':
        this.debugJump('e4Browser');
        this.e4?.debugActThree('friends', 'vr');
        break;
      // ⚑ S415 (UiB job 33 Part D) — Act IV on the monitor (Acts I–III laid in as beat 10 leaves them): the stream, the
      //   shutdown, the end (and from there the Close, as in play)
      case 'e4Act4Stream':
        this.debugJump('e4Browser');
        this.e4?.debugActFour('stream');
        break;
      case 'e4Act4Shutdown':
        this.debugJump('e4Browser');
        this.e4?.debugActFour('shutdown');
        break;
      case 'e4Act4End':
        this.debugJump('e4Browser');
        this.e4?.debugActFour('end');
        break;
      case 'e4Standby':
        this.setPhase('desktop');
        this.setDesktopEra('e4');
        this.e4 = this.newE4Shell(); // back to the device untouched, for re-review
        break;
      case 'e4Place':
        this.setPhase('desktop');
        this.setDesktopEra('e4');
        // ⚑ S119 — the laptop opening (2026-09-01) made `wear()` refuse until
        // L has finished on the machine, and this route was never updated, so
        // for five days EVERY E4 panel button landed on the closed laptop. See
        // `space.ts debugSkipLaptop`.
        this.e4?.debugSkipLaptop();
        this.e4?.wear();
        break;
      // ⚑ S77 — L'S CONVERSATION, one button per beat (C6: three sessions have
      // now shipped beats Sérgio could not reach and concluded content was
      // missing when it wasn't). In PLAY there is nothing to jump to: the
      // conversation runs forward from the one touch by ordinary clicking, and
      // `e4L` below is that same linear entry. The rest land on a unit with the
      // record filled in as if the ones before had played.
      case 'e4L': this.debugJump('e4Place'); break;
      case 'e4Captions': this.e4Voice('u2_room'); break;
      case 'e4Unplaced': this.e4Voice('u3_unplaced'); break;
      case 'e4Deadname': this.e4Voice('u4_name_one'); break;
      // ⚑ S120 (P4) — the friction beat is no longer one of L's units: it is the
      // last thing the apparatus asks before the ball, and it lives in the
      // offers now. Same text, same chips, same audio names.
      case 'e4Friction': this.e4Offer('friction'); break;
      case 'e4Deadname2': this.e4Voice('u6_name_two'); break;
      case 'e4Shrink': this.e4Voice('u7_shrink_one'); break;
      case 'e4Shrink2': this.e4Voice('u8_shrink_two'); break;
      case 'e4Narrowed': this.e4Voice('u9_narrowed'); break;
      case 'e4Returns': this.e4Voice('u10_returns'); break;
      // …and the chips of whichever unit is on screen, without waiting the
      // lines out. The shrinking choice is a thing you look AT, so a reviewer
      // needs to be able to sit in front of a chip set.
      case 'e4Chips': this.e4?.voice.debugToChips(); break;
      // ⚑ S78 — THE OFFERS. In PLAY there is nothing to jump to: L's last chip
      // hands over and the whole sequence runs forward by ordinary clicking
      // (`e4Offers` below is that same linear entry — it is L's unit u10, whose
      // second chip starts it). The rest land on one beat directly.
      case 'e4Offers': this.e4Voice('u10_returns'); break;
      case 'e4Memory': this.e4Offer('m1'); break;
      case 'e4MemoryAB': this.e4Offer('m1'); this.e4?.offers.debugToggleEnhanced(); break;
      case 'e4Memory2': this.e4Offer('m2'); break;
      case 'e4Wall': this.e4Offer('wall'); break;
      case 'e4Curation': this.e4Offer('curation'); break;
      case 'e4Pause': this.e4Offer('pause'); break;
      // ⚑ S119 — the beat after the ball: L comes back and cannot process what
      // it just heard. Reached in play only by sitting through the whole ball,
      // so it needs a route of its own or nobody will ever look at it.
      case 'e4BallShots': this.e4Offer('ballshots'); break;
      case 'e4PauseChips': this.e4Offer('pause'); this.e4?.offers.debugToChips(); break;
      case 'e4Glitch': this.e4Offer('glitch'); break;
      case 'e4Cyclorama': this.e4Offer('cyclorama'); break;
      case 'e4Panels': this.e4Offer('panels'); break;
      // ⚑ S79 — THE BALL. `e4Ball` is the LINEAR ENTRY: it puts the beat where
      // `E4Offers.onBreak` puts it in play (the careful pause has just ended,
      // L has stopped talking, and something is coming in from the other side
      // of the building) and everything else runs forward on its own from
      // there, with nothing to press until the categories are over.
      // ⚑ The ROOM's light follows these; the visor does not, because the ball
      // is not on the visor and never will be.
      case 'e4Invite': this.e4BallJump('invited'); break;   // S133: Junie's card, Go in
      // ⚑ S293 — the stream (ENDING_TRANSJESUS): the link, the frame failing, inside, her chips, the system, the end
      case 'e4Ball': this.e4BallJump('raid'); break;   // S355: Let them in → the raid
      case 'e4Studio': this.e4BallJump('host'); break;   // S354: Shepherd Live™'s studio
      case 'e4Naming': this.e4BallJump('naming'); break;   // S355: the people name the script
      case 'e4BallOpen': this.e4BallJump('stream'); break;
      case 'e4StreamAsk': this.e4BallJump('ask'); break;
      case 'e4StreamIntrusion': this.e4BallJump('intrusion'); break;
      case 'e4BallAfter': this.e4BallJump('after'); break;
      case 'closeUpdate': this.setPhase('desktop'); this.armUpdate('close'); break;
      case 'send-s1': this.setPhase('desktop'); this.offerSend('s1'); break;
      case 'send-s3': this.setPhase('desktop'); this.offerSend('s3'); break;
      case 'send-s4': this.setPhase('desktop'); this.offerSend('s4'); break;
    }
    this.dirty = true;
  }

  /** ⚑ S77 review helper: put the device on (so the era's surface is the place,
   *  not the standby glass) and land L on one unit. Never reachable in play. */
  private e4Voice(unitId: string): void {
    this.debugJump('e4Place');
    this.e4?.voice.debugJumpTo(unitId);
  }

  /** ⚑ S78 review helper: the device on, L silent (the offers only run once the
   *  conversation is over), and the offers landed on one beat. Never in play. */
  /**
   * ⚑ THE CLOSE ARRIVES AS AN UPDATE, on her own machine (Sérgio, 2026-09-01).
   *   It is armed through exactly the same door the other four updates use —
   *   nothing bespoke about the ending — and accepted on the spot (S101).
   * ⚑ 2026-09-13: ONE constructor, because the review routes (`e4Browser`,
   *   `e4Standby`) built their own shells WITHOUT this hook, so an Era 4 begun
   *   from the panel's first button ran to the termination and then nothing:
   *   the device stopped, both screens died, and the Close never came. Found
   *   by the tour (tools/tour-e4.mjs), which starts from that button.
   */
  /** ⚑ S150 — the Close's era buttons lead back to a ROOM (OPEN_ITEMS R3-113):
   *  Era 4's shell after the Close is a stopped device with a failed browser and
   *  cannot be re-entered (`beginSession` is a no-op past `dormant`), which is
   *  the black screen Sérgio pressed Maya into. A fresh shell, the device
   *  untouched, as the review's own `e4Standby` jump makes it. */
  resetE4ForReturn(): void {
    if (this.desktopEra !== 'e4') return;
    this.e4 = this.newE4Shell();
    this.dirty = true;
  }

  private newE4Shell(): E4Shell {
    const sh = new E4Shell();
    sh.onCloseRequest = () => { this.armUpdate('close'); this.updateApp?.acceptNow(); };
    return sh;
  }

  private e4Offer(stage: string): void {
    this.debugJump('e4Place');
    this.e4?.voice.debugFinish();
    this.e4?.offers.debugJumpTo(stage);
  }

  /**
   * ⚑ S79 review helper: the device on, L finished, and the offers parked at
   * the BREAK — which is exactly where they are when the ball runs in play, and
   * which matters for more than tidiness: the ball hands back by calling
   * `resumeAfterBreak()`, so a review jump that skipped the hold would end the
   * ball into nothing and the era's finale would never play. Never in play.
   */
  private e4BallJump(where: 'host' | 'invited' | 'raid' | 'naming' | 'stream' | 'ask' | 'intrusion' | 'after'): void {
    this.debugJump('e4Place');
    this.e4?.voice.debugFinish();
    this.e4?.offers.debugHoldForBreak();
    this.e4?.ball.debugJumpTo(where);
  }

  // ── input ──────────────────────────────────────────────────────────────
  handleMove(x: number, y: number): void {
    if (this.setup?.open) { this.setup.handleMove(x, y); return; }
    // ⚑ S407 (97-5) — the file tray names itself in a tooltip while the pointer rests on it, whatever window is up
    const r = this.fileTrayRect, onTray = !!r && this.phase === 'desktop' && this.desktopEra === 'e1'
      && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    if (onTray !== this.fileTrayHover) { this.fileTrayHover = onTray; this.dirty = true; }
    if (this.phase === 'desktop' && this.netvision?.open) { this.netvision.handleMove(x, y); return; }
    if (this.phase === 'desktop' && this.accountability?.modal) { this.accountability.handleMove(x, y); return; }
    if (this.phase === 'desktop' && this.mediaPlayer?.open && this.mediaPlayer.contains(x, y)) { this.mediaPlayer.handleMove(x, y); return; }
    if (this.phase === 'desktop' && this.caleb?.open) { this.caleb.handleMove(x, y); return; }
    if (this.phase === 'desktop' && this.provotype?.open) { this.provotype.handleMove(x, y); return; }
    // ⚑ S271 (the 31 Oct cast: ~70 full-screen uploads a second in a headset) — a headset hover moves every frame;
    //   the browser windows repaint only when what is under the pointer changes
    if (this.phase === 'desktop' && this.web?.open) { if (this.web.handleMove(x, y)) this.dirty = true; return; }
    if (this.phase === 'desktop' && this.testimony?.open) { this.testimony.handleMove(x, y); if (this.testimony.dirty) this.dirty = true; return; }
    if (this.phase === 'desktop' && this.womensTrack?.open) { this.womensTrack.handleMove(x, y); if (this.womensTrack.dirty) { this.womensTrack.dirty = false; this.dirty = true; } return; }   // S408
    if (this.phase === 'desktop' && this.forum?.open) { if (this.forum.handleMove(x, y)) this.dirty = true; return; }
    if (this.phase === 'desktop' && this.lambyRigFile?.open) { this.lambyRigFile.handleMove(x, y); return; }
    if (this.phase === 'desktop' && this.folder1997?.open) { this.folder1997.handleMove(x, y); if (this.folder1997.dirty) { this.folder1997.dirty = false; this.dirty = true; } return; }
    if (this.phase === 'desktop' && this.companion.open && this.desktopEra === 'e2') { this.companion.handleMove(x, y); if (this.companion.dirty) { this.companion.dirty = false; this.dirty = true; } return; }
    if (this.phase === 'desktop' && this.restorify?.open) { this.restorify.handleMove(x, y); return; }
    const hit = this.hits.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    const id = hit ? hit.id : '';
    if (id !== this.hover) { this.hover = id; this.dirty = true; }
  }

  /**
   * ⚑ S406 / H5 (his headset run, 20 Nov, 21:28:51: "I think we're missing a sound for when pressing on the stuff … either
   * you need to decide on that") — 1997'S ONE PRESS SOUND. Every press on the 1997 glass clicks, quietly, and it is Daniel's
   * mouse (tools/make_s406_sounds.py `press_1997`: a microswitch over the hollow of a plastic shell), not the system's voice:
   * the room's sound, as a real mouse is. Nothing else on that desktop sounds a press (the update notice's tick yields to
   * it). A press the programme makes for him (the guide's "take me there") follows within a moment and is not a second click.
   */
  private lastPressSound = -1;
  private pressSound(): void {
    // ⚑ S411 (his 21 Nov: "we can try adding the click sound in 2003 okay") — and 2003's own: the optical mouse six years
    //   on (tools/make_s406_sounds.py `press_2003`), quieter; the accountability alert's and the update notice's clicks
    //   yield to it there too. 2016 and 2026 are unchanged.
    if (!this.reinterp || (this.desktopEra !== 'e1' && this.desktopEra !== 'e2') || this.phase === 'off' || this.phase === 'r_dark' || gameMenuBus.isOpen) return;
    const now = performance.now();
    if (now - this.lastPressSound < 150) return;
    this.lastPressSound = now;
    const a = playOnce(this.desktopEra === 'e2' ? 'press_2003.mp3' : 'press_1997.mp3'); if (a) a.volume = 0.5;
  }
  handleClick(x: number, y: number): void {
    if (this.setup?.open) { if (!this.paused) this.setup.handleClick(x, y); return; }
    this.pressSound();
    if (this.reinterp && !this.paused && !gameMenuBus.isOpen && this.phase === 'desktop' && this.desktopEra !== 'e4' && x >= 3 && x <= 53 && y >= ERA1_CANVAS.height - 19) {
      this.lambyGuide.press('lg-x'); this.pauseOpen = null; this.wotdOpen = null;
      const opening = !this.startOpen; this.startMap.close(); this.startOpen = opening; this.dirty = true; return;
    }
    this.idleSeconds = 0;
    this.lambyGuide.activity();
    this.updateLambyGuide(0);
    const lg = this.hits.find(h => h.id.startsWith('lg-') && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    // ⚑ S284 (headset B: "if I press Lambi, it should … tell me that I can close off the image to continue") — Rob's
    //   picture owns the screen: asked for help over it, Lamby says how to get past it
    if (lg?.id === 'lg-tray' && this.yesOpen) { this.lambyGuide.tell(lambyGuideCopy.ui.closePicture); this.dirty = true; this.draw(); return; }
    if (lg && this.lambyGuide.press(lg.id)) { this.dirty = true; this.draw(); return; }
    this.idleSeconds = 0;   // S194 — the helpers wait for quiet
    if (this.saver) { this.saver = null; this.dirty = true; return; }   // S208 — a press wakes it, and does nothing else
    if (this.shutRefused) {   // S220 — the refusal owns the screen until OK
      const hs = this.hits.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
      if (hs?.id === 'shut-ok') { this.shutRefused = false; this.dirty = true; }
      return;
    }
    if (this.wotdOpen) {   // S209 / P7-47 — the Word of the Day owns the screen until OK
      const hw = this.hits.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
      if (hw?.id === 'wotd-ok') { this.wotdOpen = null; this.modalCalm = 1; this.dirty = true; }
      return;
    }
    const hit = this.hitAt(x, y);
    if (this.paused) {
      if (hit?.id === 'resume') this.paused = false;
      if (hit?.id === 'pleave') this.leave();
      this.dirty = true;
      return;
    }
    if (this.phase === 'off') { // any click on the dark glass = the switch
      this.powerOn();
      return;
    }
    // reinterp opening beats (O2/O3) own the monitor's clicks
    if (this.phase === 'r_post' || this.phase === 'r_boot' || this.phase === 'r_splash' || this.phase === 'r_profile' || this.phase === 'r_recap') {
      this.handleOpeningClick(hit ? hit.id : '');
      return;
    }
    // the update ritual is SYSTEM-modal while visible — it owns every click
    if (this.phase === 'desktop' && this.updateApp?.open && this.updateApp.visible) {
      this.updateApp.handleClick(x, y);
      this.dirty = true;
      return;
    }
    if (hit?.id === 'taskbar-whattodo' && !this.startMapSilent && (this.desktopEra === 'e1' || this.desktopEra === 'e2')) {
      this.startMap.close(); this.startOpen = false;
      this.startPanels[this.desktopEra].toggle(); this.dirty = true; return;
    }
    if (this.startMap.active && !this.startOpen && !this.startMapSilent) {
      if (hit?.id === 'sm-prog:icon-rootcause') { this.startMap.close(); this.openRootCause(); }
      else if (hit) this.startMap.press(hit.id, buildStartModel(this, this.desktopEra), false);
      this.dirty = true; return;
    }
    // ⚑ S219 / W1-B4 — LambyOS's Start menu: open, it owns the press (outside it closes it); MENU toggles it
    //   from anywhere on the desktop, whatever window is up
    if (this.phase === 'desktop' && this.startOpen) {
      const sh = this.startHits.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
      // a closed menu publishes nothing: the walk reads every `…Hits` field, and a stale list read as live entries
      this.startOpen = false; this.startMap.menu = false; this.startHits = []; this.dirty = true;
      if (sh) this.pressStart(sh.id);
      return;
    }
    if (this.phase === 'desktop' && this.reinterp && hit?.id === 'start-menu') { this.startMap.close(); this.startOpen = true; this.dirty = true; return; }
    // ⚑ S281 — the intermission is over and Lamby has said so: whatever is pressed, the form is what opens. Lamby's own
    //   buttons, Start and the frame's menu were answered above; the form itself can still be set aside (dismissal
    //   always works), and a set-aside form is a filed form, so this ends there.
    if (this.checkinForced && this.phase === 'desktop' && this.desktopEra === 'e2') {
      if (ledger.checkins.some((c) => !c.id.startsWith('e3'))) this.checkinForced = false;
      else if (!this.restorify?.open && !this.caleb?.open) {
        this.afterGuide('checkin-open', () => {
          if (this.checkinForced && !this.restorify?.open && !this.caleb?.open
              && !ledger.checkins.some(c => !c.id.startsWith('e3'))) this.openRestorify();
        });
        return;
      }
    }
    if (this.formForced && this.phase === 'desktop' && this.desktopEra === 'e1') {
      if (ledger.provotypes.some(p => p.id === 'origin_intake_e1')) this.formForced = false;
      else if (!this.provotype) {
        this.afterGuide('form-open', () => {
          if (this.formForced && !this.provotype && !ledger.provotypes.some(p => p.id === 'origin_intake_e1'))
            this.openProvotype(originIntakeProvotypeData as unknown as Provotype);
        });
        return;
      }
    }
    // ⚑ S76 — E4's shell owns every press on this surface, because it IS the
    // surface. Closed: any press on the dark glass is THE ONE TOUCH (S1.0's
    // power-press grammar). Worn: nothing is pressable yet, and a press falls
    // through to nothing rather than to a desktop that does not exist. S77's
    // chips land inside `E4Shell.handleClick`.
    if (this.phase === 'desktop' && this.desktopEra === 'e4' && this.e4) {
      this.e4.handleClick(x, y);
      this.dirty = true;
      return;
    }
    // S2R.0/S2R.1: the E2 arrival owns every click until it settles — the
    // silence advances on ANY press (the return press, S1.0-power-press
    // grammar), the boot beat is not clickable through (it resolves on its
    // own), and the greeting's own two chips are hit-tested normally.
    if (this.phase === 'desktop' && this.desktopEra === 'e2' && this.e2Stage !== 'active') {
      this.handleE2ArrivalClick(hit ? hit.id : '');
      return;
    }
    // ⚑ S186 — the picture Rob sent owns the screen while it is open: only its close box answers
    if (this.phase === 'desktop' && this.pauseOpen) {   // S207 — the pause owns the screen until it is closed
      if (hit?.id === 'pause-close') { this.pauseOpen = null; this.modalCalm = 1; this.dirty = true; }
      // ⚑ S407 (97-8) — the card's offer: it closes, and the Lamby set comes before the eye and plays (TeachingTvs.bring)
      if (hit?.id === 'pause-tv') { this.pauseOpen = null; this.pauseTv = false; this.modalCalm = 1; this.dirty = true; this.onPauseTv?.(); }
      return;
    }
    if (this.phase === 'desktop' && this.yesOpen) {
      if (hit?.id === 'yes-close') { this.yesOpen = false; this.irc?.imageClosed(); }
      this.dirty = true;
      return;
    }
    // the taskbar is CHROME: it sits outside every window, so its own hit is
    // asked before the window routing below (which returns unconditionally and
    // would otherwise swallow a press meant for the bar). Finding E20.
    if (this.phase === 'desktop' && hit?.id === 'taskbar-guide') {
      this.guideTipPinned = !this.guideTipPinned; this.guideTipAt = -1;
      this.dirty = true;
      return;
    }
    // W1-D17 — the message toast is a door, drawn over every window like the taskbar: asked before them
    if (this.phase === 'desktop' && hit?.id === 'toast-act' && this.toast?.act === 'message-open') {
      this.toast = null;
      this.fileLambyRecord('begun', 'message-notice', lambyStrings.witness.messageOpened);
      this.openMessenger();
      this.dirty = true;
      return;
    }
    // ⚑ S401 (UiB job 29 D2) — the file's tray item is chrome too: asked before the windows. 1997's file window, while
    //   open, takes the next press and closes (read only: nothing in it is pressable but its close box)
    if (this.phase === 'desktop' && this.desktopEra === 'e1' && this.yourFileOpen) {
      this.yourFileOpen = false; this.dirty = true;
      if (hit?.id === 'your-file-close') this.wayBack('e1');
      return;
    }
    if (this.phase === 'desktop' && this.desktopEra === 'e1' && hit?.id === 'file-tray') {
      this.yourFileOpen = true; this.yourFileSeen = true; this.dirty = true; return;
    }
    // S165 / W-E2: the topmost window's minimise box, before the windows take the
    //   click — only a keyed frame has one, and only the frame on top is asked
    if (this.phase === 'desktop') {
      const top = ui.topFrameAt(x, y);
      const mb = top?.minBox;
      if (top?.key && mb && x >= mb.x && x <= mb.x + mb.w && y >= mb.y && y <= mb.y + mb.h) {
        this.minimiseWindow(top.key);
        return;
      }
      // …and the taskbar's window buttons, which no window covers
      if (hit && hit.id.startsWith('taskbar-') && this.windowOf(hit.id.slice(8))) {
        const key = hit.id.slice(8);
        if (this.windowOpen(key)) this.minimiseWindow(key); else this.restoreWindow(key);
        return;
      }
    }
    // S2R.4: the video player, then Lamby's offer — both own every click
    // while present, ahead of Restorify sitting underneath either of them.
    if (this.phase === 'desktop' && this.netvision?.open) { this.netvision.handleClick(x, y); return; }
    // finding B8: his notice owns the desktop's clicks while it is up (both
    // answers work; neither is a trap door out of the era)
    if (this.phase === 'desktop' && this.messageNoticeOpen) {
      this.handleMessageNoticeClick(hit ? hit.id : '');
      return;
    }
    if (this.phase === 'desktop' && this.netvisionOfferOpen) {
      this.handleNetvisionOfferClick(hit ? hit.id : '');
      return;
    }
    // S2R.3: the apparatus's intrusion sits over the conversation, so it is
    // asked first; the chat's own chips answer underneath it.
    if (this.phase === 'desktop' && this.accountability?.modal) { this.accountability.handleClick(x, y); return; }
    // S157: a program starting takes no press; the player, on top of the messenger, takes its own
    if (this.phase === 'desktop' && this.programSplash) return;
    // ⚑ S339 — the player takes only the presses that land on it: the Messenger's tray (Wait · Go on) stays live
    if (this.phase === 'desktop' && this.mediaPlayer?.open && this.mediaPlayer.contains(x, y)) { this.mediaPlayer.handleClick(x, y); return; }
    if (this.phase === 'desktop' && this.caleb?.open) { this.caleb.handleClick(x, y); return; }
    // the provotype is modal while open — it owns the desktop's clicks
    if (this.phase === 'desktop' && this.provotype?.open) { this.provotype.handleClick(x, y); return; }
    // S55 — lamby_rig.exe is modal while open, same pattern as the provotype
    if (this.phase === 'desktop' && this.lambyRigFile?.open) { this.lambyRigFile.handleClick(x, y); return; }
    if (this.phase === 'desktop' && this.rootCause?.open) { this.rootCause.handleClick(x, y); return; }
    if (this.phase === 'desktop' && this.folder1997?.open) { this.folder1997.handleClick(x, y); if (!this.folder1997.open) this.wayBack('e2'); this.dirty = true; return; }
    if (this.phase === 'desktop' && this.companion.open && this.desktopEra === 'e2') { this.companion.handleClick(x, y); this.dirty = true; return; }
    if (this.phase === 'desktop' && this.diary?.open) { this.diary.handleClick(x, y); return; }   // S398: its published window, or anywhere
    if (this.phase === 'desktop' && this.packet?.open) { this.packet.handleClick(x, y); return; }
    // ⚑ S199 — the browsers are windows over the desktop: asked AFTER the modal windows that draw above them
    //   (the exercise, the rig, the game, the diary, the packet — a walk stuck there when this came first) and
    //   BEFORE Restorify and the desktop's own icons, which sit under their left columns
    if (this.phase === 'desktop' && this.web?.open) { this.web.handleClick(x, y); this.dirty = true; return; }
    if (this.phase === 'desktop' && this.testimony?.open) { this.testimony.handleClick(x, y); this.dirty = true; return; }
    if (this.phase === 'desktop' && this.womensTrack?.open) { this.womensTrack.handleClick(x, y); this.dirty = true; return; }   // S408 / 03-11
    if (this.phase === 'desktop' && this.forum?.open) { this.forum.storyReady = ledger.records.includes('testimony-cut'); this.forum.handleClick(x, y); this.dirty = true; if (!this.forum.open) this.wayBack('e2'); return; }   // S207: closed → the way back
    // ⚑ S339 — Restorify takes the presses on its own window; one beside it reaches the desktop's icons
    if (this.phase === 'desktop' && this.restorify?.open && (this.restorify.contains(x, y) || !hit?.id.startsWith('icon-'))) { this.restorify.handleClick(x, y); return; }
    if (hit) {
      switch (hit.id) {
        case 'continue': this.setPhase('off'); break;
        case 'leave': this.leave(); break;
        case 'ok': this.confirmName(); break;
        case 'startpanel-close': if (this.desktopEra === 'e1' || this.desktopEra === 'e2') this.startPanels[this.desktopEra].close(); break;   // S229 / W1-A6
        case 'icon-a': this.insertKit(); break;
        // (the taskbar's window buttons are resolved above, before the windows take the click — S165)
        case 'icon-irc': if (this.irc) this.irc.open = true; break;
        case 'icon-found-file': this.dossierOpen = true; break;
        case 'found-file-close': this.dossierOpen = false; break;
        case 'icon-your-file': this.yourFileOpen = true; this.yourFileSeen = true; break;
        case 'icon-folder1997': this.openFolder1997(); break;   // S274
        case 'icon-story': this.openTestimony(); break;   // S205
        case 'icon-netvision': if (!this.netvision) { this.netvisionOfferedThisSession = true; this.openNetVision(); } break;   // S209 / B18
        case 'icon-forum': this.openForum(); break;
        case 'your-file-close': this.yourFileOpen = false; this.yourFilePage = 'record'; this.wayBack('e2'); break;   // S207
        case 'your-file-conduct': this.yourFilePage = 'conduct'; break;   // S274
        case 'your-file-record': this.yourFilePage = 'record'; break;
        case 'icon-messenger': this.openMessenger(); break;
        case 'icon-provotype': this.openProvotype(pillowProvotypeData as unknown as Provotype); break;
        case 'icon-provotype-intake': this.openProvotype(originIntakeProvotypeData as unknown as Provotype); break;
        case 'icon-lambyrig': this.openLambyRigFile(); break;
        case 'icon-rootcause': this.openRootCause(); break;
        case 'icon-era-0':
        case 'icon-era-1': this.toast = { text: this.eraSkin().status, t: 5 }; break;
        case 'icon-restorify': this.restorifyReminder = false; this.openRestorify(); break;   // S275: the reminder answered
        case 'icon-send':
          if (this.sendOffer) { this.sendOffer.open = true; this.toast = null; this.sendOfferVersion++; }
          break;
        case 'send-go': this.resolveSend('visited'); break;
        case 'send-decline': this.resolveSend('declined'); break;
        case 'send-wait': if (this.sendOffer) { this.sendOffer.open = false; this.sendOfferVersion++; this.dirty = true; } break;   // S339: it waits on the desktop
      }
      this.dirty = true;
      return;
    }
    if (this.phase === 'desktop' && this.kit?.open) { this.kit.handleClick(x, y); return; }
    if (this.phase === 'desktop' && this.irc?.open) this.irc.handleClick(x, y);
  }

  handleKey(key: string): boolean {
    if (this.setup?.open) return true; // the frame menu owns Esc; setup has no keyboard input
    if (key === 'Escape') {
      if (this.phase === 'desktop' || this.phase === 'name'
          || this.phase === 'r_post' || this.phase === 'r_boot' || this.phase === 'r_splash' || this.phase === 'r_profile' || this.phase === 'r_recap') {
        this.paused = !this.paused;
        this.dirty = true;
        return true;
      }
      return false;
    }
    if (this.paused) return true;

    if (this.phase === 'r_post' && key === 'Enter') { this.rBootChars = 0; this.setPhase('r_boot'); return true; }   // S472
    if (this.phase === 'r_boot' && key === 'Enter') { this.startReinterpSplash(); return true; }
    if (this.phase === 'r_splash' && key === 'Enter') { this.setPhase('r_profile'); return true; }

    if (this.phase === 'warning' && key === 'Enter' && this.phaseT >= WARNING_ARM_DELAY) {
      this.setPhase('off');
      return true;
    }
    if (this.phase === 'off' && key === 'Enter') {
      this.powerOn();
      return true;
    }
    if (this.phase === 'splash' && key === 'Enter') { // skippable
      this.setPhase('name');
      return true;
    }
    if (this.phase === 'name' && !this.greeting) {
      if (key === 'Enter') { this.confirmName(); return true; }
      if (key === 'Backspace') { this.nameInput = this.nameInput.slice(0, -1); this.dirty = true; return true; }
      if (key.length === 1 && this.nameInput.length < 24) { this.nameInput += key; this.dirty = true; return true; }
    }
    if (this.phase === 'desktop' && this.kit?.open) {
      if (key === 'Enter') { this.kit.advance(); return true; }
      return key.length === 1; // reading, not typing — swallow strays
    }
    if (this.phase === 'desktop' && this.diary?.open) {
      if (key === 'Enter') { this.diary.press(); return true; }
      return key.length === 1;
    }
    if (this.phase === 'desktop' && this.packet?.open) {
      if (key === 'Enter') return true; // click/tap OK; no keyboard dependency
      return key.length === 1;
    }
    // the IRC is lurk-only + press-only now (main-parity): no free typing
    // anywhere (VR: no keyboard dependency). Swallow strays while it's open so
    // camera shortcuts never fire mid-read; the reply is a click, not a key.
    if (this.phase === 'desktop' && this.irc?.open) {
      return key.length === 1;
    }
    return false;
  }

  private confirmName(): void {
    const trimmed = this.nameInput.trim();
    if (!trimmed) return;
    ledger.name = trimmed; // memory only — see ledger.ts invariants
    this.greeting = true;
    this.phaseT = 0;
    this.dirty = true;
  }

  private leave(): void {
    this.setup?.destroy(); this.setup = null;
    wipeLedger();
    this.guideWait.clear();
    this.lambyGuide = this.makeLambyGuide();
    this.stopReadAloud(); // the voice does not outlive the session (S60)
    this.paused = false;
    this.setPhase('left');
    this.onLeave?.();
  }

  /** Put surfaces away without invoking story callbacks or recording a dismissal. */
  closeForEraJump(): void {
    this.setup?.destroy(); this.setup = null;
    this.mapAtClose = false;
    this.startOpen = false; this.startMap.close(); this.startHits = []; this.hits = [];
    this.stopReadAloud(); stopOneShots(); releaseBus(); this.e2Jingle?.pause(); this.e2Jingle = null;
    // ⚑ S254 (playtest 2026-10-18: arriving in 2026 after any Start → Jump showed the era's END — the laptop's
    // "Your update has failed" and the close update already filed): closeForEraJump() marks the shell handed off,
    // so a later NORMAL arrival in 2026 found a finished session. Put the device away, then start a fresh shell.
    if (this.e4) { this.e4.closeForEraJump(); this.e4 = this.newE4Shell(); }
    this.restorify = null; this.caleb = null; this.accountability = null; this.netvision = null; this.mediaPlayer = null;
    this.modalCalm = 0; this.pendingUpdate = null;
    this.updateApp = null; this.pauseOpen = null; this.wotdOpen = null; this.shutRefused = false; this.saver = null;
    this.toast = null; this.programSplash = null; this.desktopReturnAt = -1; this.residueDark = false;
    this.messagePending = false; this.messageNoticeOpen = false; this.pureMailAt = Infinity;
    this.messageOfferDue = false; this.remindOfferDue = null; this.remindOfferAct = undefined; this.deferHeldT = 0; this.womensTrack = null;   // S408
    this.startPanels.e1.close(); this.startPanels.e2.close();
    this.retireEra1Windows(); this.dirty = true;
  }

  /** ⚑ S436 (UiB job 41 B18) — the headset's thumbstick (y down +, −1…1, over `dt` s) on 1997's DM with Rob and 2003's thread with
   *  Caleb: they scroll, as their ▲ ▼ do. True when one of them took it. (2016's phone and 2026's browser have their own: app.ts.) */
  stickScroll(y: number, dt: number): boolean {
    if (this.paused) return false;
    const on = this.desktopEra === 'e1' && this.irc?.open && this.irc.dmOpen ? this.irc : this.desktopEra === 'e2' && this.caleb?.open ? this.caleb : null;
    if (!on) return false;
    if (on.stickScroll(y, dt)) { this.lambyGuide.activity(); this.dirty = true; }
    return true;
  }

  /** external Leave — the reinterp O1 start-screen overlay lives outside the
   *  monitor canvas, so it drives the wipe/exit through here (rail: Leave
   *  works from the disclaimer onward). */
  leaveNow(): void { this.leave(); }
}
