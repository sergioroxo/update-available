import mirrorCopy from '../../data/strings/e3_mirror.json';
import { FileWatch } from '../witness/fileItem';
import { voiceHeld, filmAudible } from '../state/voiceHold';
import { GuideWait } from '../narrative/guideWait';
import { drawVeraDistribution, drawRetainedCopies, studioFont } from '../desktop/apps/veraSurfaces';
import { drawRenataFilm, filmToCanvas, FILM_TARGETS, PUBLISHED_FRAME, SENT_FRAME, type FilmFrame } from '../desktop/theme/renataFilm';
import { endScreenK, drawEndShade, drawEndScreen, type EndScreenCopy } from '../desktop/apps/e3EndScreen';
import { drawSendReport, type ReportCopy } from '../desktop/apps/e3Report';
import vera from '../../data/dialog/s3_vera.json';
import { veraDay, resetVeraDay } from '../state/veraDay';
import polish from '../../data/strings/playtestPolish.json';
import { drawLambyGuide, drawGuidePointer, type GuidePaint, type PageLine } from '../desktop/apps/lambyGuideDraw';
import type { LambyGuide } from '../narrative/lambyGuide';
import { refuse, drawLambientNote, measureLambientNote, resetRefusals, REFUSAL, type DeskNote } from '../desktop/apps/lambientDesk';
/**
 * THE CORRECTION LIST — the workstation, Era 3 (Session 64, E3-iii).
 * Spec: `docs/REINTERP_E3_THE_CORRECTION_LIST_2026-07-30.md` (revision 4).
 * Evidence: `docs/REINTERP_E3_REVAMP_BRIEF_2026-07-30.md` (revision 3).
 *
 * THE MECHANIC, in one line: Vera applies corrections from a style guide, every
 * correction is footnoted with scripture, and then the law changes and the light
 * in the room changes with it.
 *
 * ⚑ RETIRED THIS SESSION — the old verbs, and why they were wrong.
 * Session 38 shipped this file as a MODERATION loop: one testimony card at a
 * time, and the verbs `Approve` / `Move to review` / `Let it stand` (plus the
 * Mira gate, `miraGateFlags`, and `ledger.graceQueueMiraStood`). All of it is
 * gone — deleted, not deprecated in place, per the session brief. The reason is
 * evidentiary, not dramatic: the research rates peer forum MODERATION as
 * CONTESTED ("specific digital forum moderation records are largely private or
 * unarchived"), so Vera deciding whether a story is ALLOWED is a claim the piece
 * would have had to label `contested` and carry apologetically. Testimony
 * PRODUCTION — narratives edited and published by the network — is FULLY
 * DOCUMENTED. So the submissions here are ALREADY ACCEPTED. She is never asked
 * whether the person should be corrected; she is asked whether the correction
 * has been APPLIED. That is the whole labour, and it is why it is survivable:
 * it never feels like harm, it feels like copy-editing.
 *
 * ⚑ EVERY CORRECTION IS A PLATFORM. Items 3–6 each name a documented 2010s
 * distribution form — conference podcast, course/webinar funnel, mobile
 * companion app, influencer partnership — and applying one visibly MOVES THE
 * PERSON ONTO THAT CHANNEL: a chip attaches to her submission, and a partner
 * card attaches beside it. The era's content is six named forms that really
 * existed, not "the internet".
 *
 * ⚑ ITEM 7, "ROUTE FOR MENTORSHIP", IS THE ERA'S HINGE, and it gets the
 * QUIETEST presentation on the screen — no tint, no glyph, no commentary, and
 * (deliberately, unlike 3–6) no preview of what it attaches. Someone told a
 * story, and the system's response is to send a person. It is also the one
 * correction E4 will not be able to automate, which is why E4 has to replace
 * her rather than assist her.
 *
 * REGISTER (stated in the session log, checked by hand — C2 only reaches
 * provotype data):
 *   `operable` — the correction column, the chips, the manual/verse lines, the
 *     `3 of 7 applied` counter. May be tidy and charming. The satire is in the
 *     TOOL, and only there.
 *   `felt` — the submissions themselves, and the Malta message on the phone.
 *     Bare: no Lambient lane on any screen showing a person's words, no
 *     mechanics drawn over them, no satire. The submitters are sincere and are
 *     NEVER the joke; the target is the apparatus editing them.
 *   Brief 8: E3 has no respite. All private phone and Wick objects are felt.
 *
 * THE COERCION is that a list with items unticked is simply incomplete. No
 * metrics, no threats, no view counts, nobody comments. Every item is skippable,
 * every skip files to the ledger, and NOTHING HAPPENS — the counter does not
 * move and the work simply stays there, which is worse and truer.
 *
 * ⚑ THE BREAK, and the one inversion — see `maltaOpen`/`liftK` below and
 * `src/room/cluster.ts`'s E3_LIFT. Malta arrives on the phone (December 2016,
 * Act LV) and the ROOM brightens. Every glitch in this piece so far has been
 * degradation; this one is good news. Nothing in the software changes. Not one
 * character of the correction list changes. It is simply lit well enough to be
 * read as what it is.
 *
 * NOTHING IN THE MALTA BEAT FILES TO THE LEDGER — not the message, not the
 * held cursor, not the light. That is not an oversight in the witness-symmetry
 * law; it is the same doctrine as Tape C in Era 1 (`src/narrative/tapes.ts`):
 * the record answers for what the apparatus asked you to do, and the apparatus
 * did not ask for this. The phone is the one thing in the room she chose.
 *
 * ⚑ SESSION 69 — NOA'S VIDEO, AND CORRECTION 13. Her submission opens "I sent
 * a video this time instead of writing it out" and until now there was no
 * video: the player corrected a recording they had never watched. There is one
 * now (`drawVideo` below; the frames are `drawNoaFrame` in the era's theme,
 * where the colours live). Correction 13 grades it with a preset called
 * `Honest Light`, and applying it changes the picture in front of you exactly
 * as the text edits change her words. Three properties, and all three are the
 * design rather than an omission:
 *   · PLAYING IS OPTIONAL and files NOTHING (`togglePlay`) — same doctrine as
 *     Malta: the record answers for what the apparatus asked you to do. It did
 *     not ask you to watch. Nothing anywhere remarks on this, and nothing
 *     should be added that does.
 *   · THE GRADE HAS NO OPINION ABOUT HER. It does not answer what corrections
 *     8 and 9 disagree about, and it must never be given a way to. It makes
 *     her look like a BEFORE, because the documented codebook's phase 1 is
 *     "pre-conversion sickness", and that is the whole of what it knows.
 *   · TRACKED CHANGES, FOR AN IMAGE. Applying the preset leaves the ungraded
 *     frame beside it, small and labelled, the way a cut sentence stays struck
 *     through on the page — and the TABLET publishes the graded still alone,
 *     with no before beside it and no way for a reader to know. The workstation
 *     remembers; the tablet publishes clean. It is the same disagreement
 *     between the two screens that `runs(sub, tracked)` already draws for text.
 *
 * ⚑ SESSION 70 — THE OTHER TWO SCREENS GET A JOB, and this class becomes the
 * desk rather than the workstation. E3's reframe (`REINTERP_E3_THE_JOB_2026-08-03`)
 * is that Vera is a social-media manager and the correction list is her MORNING
 * QUEUE, not her whole day. So:
 *   · THE TABLET now runs `src/desktop/apps/comments.ts` — the network's feed
 *     (unchanged, still this file's `tabletFeed()`) and, under one published
 *     testimony, the comment thread where *"route for mentorship"* stops being
 *     a checkbox and becomes a conversation. All of its own laws live in that
 *     file's header and in `data/dialog/s3_comments.json`'s `_doc` blocks.
 *   · THE PHONE now has one app on it: `src/desktop/apps/floppysheep.ts`, the
 *     publisher's mascot game, one tap away while a comment sits unanswered.
 *     ⚑ It is `operable`, not respite, it files NOTHING, and nothing anywhere
 *     scolds, times, counts or interrupts it.
 * Both are wired here because this class already owns all three screens' state,
 * their hit rects, their version counters and the debug reach — and because
 * `era3Devices.ts` is 3D plumbing that should not learn what a comment is.
 */
import { meetWord } from './lexicon';
import { px, setFont, wrapText } from '../desktop/theme/chrome';
import * as aero from '../desktop/theme/era3';
import { PHONE } from '../desktop/theme/phone';
import { readHold } from '../desktop/readHold';
import { reducedMotion } from '../state/motion';
import { textPx } from '../desktop/theme/fonts';
/** S358 / H08 — the references' leading (10 px type): 11 read as lines laid on each other from the seat */
/** ⚑ S429 (UiB job 38 D) — GracePlatform's loop as its file holds it (grace_loop_2016.mp3, MPEG-2 layer III, mono, 22 050 Hz, read from
 *  its own LAME header): 64.000 s of music, 1 411 200 samples, with 576 samples of encoder delay before and 576 of padding after (2 452
 *  frames of 576 = 1 412 352). A decoder that keeps the delay leaves 576 + 529 before the music and 576 − 529 = 47 after it. */
const GRACE_LOOP_SPEC: LoopSpec = { samples: 1411200, rate: 22050, tailPad: 47 };
/** ⚑ S429 — how far it lowers under a sound of its own (a quarter of its level: still there, under) */
const GRACE_DUCK = 0.25;
const REFS_LEAD = 13;   // S349: the Handset Window's bar is the phone's idiom
import {
  ERA3, drawLambMark, warmGrade, drawNoaFrame, honestLight, NOA_FRAME, NOA_SECONDS, drawMemberFigure, MEMBER_FIGURE
} from '../desktop/theme/era3';
import { drawE3Idle, drawSpinner, e3SpinnerStep } from '../desktop/apps/bootSplash';
import { ledger } from '../state/ledger';
import { CommentsApp, type TabletFeedItem, type CommentTemplate } from '../desktop/apps/comments';
import { FloppySheep } from '../desktop/apps/floppysheep';
import type { TaskSurface } from '../desktop/apps/taskSurface';
import { PhoneE3 } from '../desktop/apps/phoneE3';
import q from '../../data/dialog/s3_queue.json';
import updates from '../../data/strings/updates.json';
import d from '../../data/strings/era3_devices.json';
import { playOnce, anythingPlaying, stopClip, otherSoundPlaying, GaplessLoop, type LoopState, type LoopSpec } from '../audio/tapeAudio';
import { Screensaver, SAVER_SECONDS } from '../desktop/apps/screensaver';
import { pauseWords, wayBackLine } from '../narrative/pauses';
import pauseCopy from '../../data/strings/pauses.json';
import { isSpeedrun, extraOn, markExtraPassed } from '../state/cut';
import { buildStartModel, type StartModel } from '../witness/startModel';
import { stepTargets, drawGlow } from '../witness/pathGlow';
import { StartMenuMap } from '../desktop/apps/startMenuMap';
import { gameMenuBus } from '../state/gameMenuBus';
import startCopy from '../../data/strings/slice.json';
import { StartPanel } from '../desktop/apps/startPanel';   // S229 / W1-A6
import training from '../../data/strings/e3_training.json';   // ⚑ S433 — the welcome and the training's frame
import { drawKicker, drawStepper, drawNowRow, kickerHeight, lessonNow, lessonNowMax, lessonStep, lessonTeaches, TRAINING_STEPS, type LessonKey } from '../desktop/apps/trainingPanel';
/** ⚑ S485 — the platform's report on Renata's story (s3_vera.json send.report) */
const REPORT = (vera.send as unknown as { report: ReportCopy & { link: string; back: string } }).report;

/** re-exported from its Session-64 home so `era3Devices.ts` keeps its import;
 *  the type moved to `desktop/apps/comments.ts` when that module took over the
 *  whole tablet, which is also what keeps the two files acyclic. */
export type { TabletFeedItem };

interface CorrectionDef {
  id: number;
  rule: string;
  why: string;
  /** ⚑ S332 — Lambient's lesson: the rule explained in its own kind voice (drawn in the rule panel) */
  teach?: string;
  /** the style-guide reference (`The Ordering §4.2 — …`) */
  manual: string;
  /** the proof-text (`Household 6:2 — "…"`). Same grey, same size, same
   *  citation shape as `manual` — the interface does not distinguish its two
   *  authorities, so neither can the player. */
  verse: string;
  /** the distribution channel this correction moves the person onto, shown as
   *  a chip on the submission once applied (absent = the edit stays on the page) */
  chip?: string;
  /** correction 6's channel is a partnership, so its mark is a CARD, not a pill */
  partner?: { name: string; note: string };
  /** ⚑ "Route for mentorship" only. Every other correction announces the
   *  channel it attaches; this one does not announce that it sends a person.
   *  It is data, not a hardcoded id, because it is a content judgment. */
  quiet?: boolean;
  /** what applying this correction DOES to her words — see `applyEdits` */
  edit?: { kind: 'replace' | 'cut' | 'mark' | 'append'; find?: string; with?: string; text?: string };
  /** ⚑ correction 13 only: the correction that edits the PICTURE and not the
   *  words. `preset` is the house look's own name (it must sound like care,
   *  not craft); `note` is what the panel says it does, and is the one place
   *  this item is allowed to charm. See `s3_queue.json`'s `_docVideo`. */
  grade?: { preset: string; note: string };
  /** ⚑ S154, correction 14 only: the correction that redraws a member's PICTURE
   *  — her four-line figure becomes the house's one-line one (I-01). */
  figure?: { preset: string; note: string };
  /** ⚑ S386 — what this correction cuts in Renata's FILM, in order, in front of the visitor (s3_queue video `_docS386`) */
  film?: CutKind[];
  /** ⚑ S424 — Lesson 1's first rule: the tag its cut wears (`lessonTag`) and what the record files for it (`lessonWitness`).
   *  ⚑ S438 (UiB job 41 B4) — `show`: Lambient's line while it rings Apply and SHE presses it (S424's `watch`, "Watch. I'll do the
   *  first one.", went with Lambient's own cut) */
  show?: string;
  lessonTag?: string;
  lessonWitness?: string;
  /** ⚑ S424 — the rule's own line in the platform's voice, untagged (the lesson's last rule: no help) */
  line?: string;
  /** ⚑ S424 — the Lexicon word this rule teaches, met when it is applied (the board's old word of the day) */
  lexicon?: string;
  witnessApplied: string;
  witnessSkipped: string;
}

interface SubmissionDef {
  id: number;
  author: string;
  text: string;
  /** a submission that came in as a recording rather than as writing. Noa's
   *  is the only one, and her own first line has always said so. */
  video?: {
    label: string; duration: string; beforeLabel: string; play?: string; pause?: string;
    /** ⚑ S386 — Renata's film (made new): the system's line, the three labels, the platform's caption, its word while it
     *  cuts, her words as subtitles (`cues`, film seconds as sent) and its own list of what it took */
    systemLine?: string; sentLabel?: string; editLabel?: string; publishedLabel?: string; publishedCaption?: string; cutting?: string;
    cues?: { from: number; to: number; text: string }[]; cutLog?: Record<CutKind, [string, string]>;
    /** ⚑ S485 (job 44 F1) — the platform's end screen over the published version's last seconds (e3EndScreen.ts) */
    endScreen?: EndScreenCopy;
  };
  /** S154 — a submission that came in as a DIAGRAM: her four lines on one body */
  diagram?: { label: string; beforeLabel: string; lines: string[]; houseLine: string };
  corrections: number[];
}

// ⚑ S337 (his 9 Nov: "if they aren't relevant let's retire them"; Noa "can just exist in 2026") — the day has ONE
//   testimony, Renata's. Noa, Deb M. and Marisol stay in data/dialog/s3_queue.json as a record but are off the board:
//   no "Next story" leads to them. (Deb M. remains a row in the campaign kit, which lists stories already published.)
const SUBMISSIONS = (q.submissions as SubmissionDef[]).slice(0, 1);

/** one job on the day's board. See `_docBoard` in data/dialog/s3_queue.json:
 *  ⚑ the tiles are TASK KINDS, not submissions (Sérgio, 2026-08-24: "it was 6
 *  jobs not 3") — correcting the testimonies is ONE job that holds all three
 *  women, the way a day's work actually divides. `surface: null` means the
 *  screen for that job is not built yet, and such a tile is NOT DRAWN. */
type BoardTask = { id: string; surface: string | null; label: string; note: string };
const BOARD = (q as unknown as { board: BoardTask[] }).board;
/** ⚑ S227 — VERA'S THREE JOBS, THEN UPDATES (docs/reinterp/VERA_OPTIONS_2026-10-09.md §2, §7; `_docContributorTools`
 *  in s3_queue.json). The board starts with `starters`; each of `updates` is OFFERED by the platform after a finished
 *  piece of work and installs only when she presses Install. `BOARD` stays the roster (labels, notes, surfaces). */
type ToolUpdate = { id: string; tool: string; version: string };
const TOOLS = (q as unknown as {
  contributorTools: { starters: string[]; startersSpeedrun: string[]; updates: ToolUpdate[] };
}).contributorTools;
const CORRECTIONS = new Map((q.corrections as CorrectionDef[]).map(c => [c.id, c]));
/** the submission after which Malta arrives on the phone (Noa's — the era's
 *  contradiction is complete, and the break lands on the person holding it) */
/** ⚑ how many BOARD TILES go grey before Bea's first message arrives.
 *  ERA3_NARRATIVE.md §5 step 2–3: "2–3 tasks, her choice, from the board".
 *  Kept in step with `spine.ts`'s own E3 gate, which reads the same ledger. */
/** S158 / R3-82 — NARRATIVE_FLOW 2016 #5→#6: ONE job done, then the phone (was 2) */
/** ⚑ S209 / B15 (REVIEW_ROUND_5, ERA16-06; his ruling: more of the main beat) — two pieces of work before the phone:
 *  a story to its end and another (a story, or any job — Annette's family calls among them). 1 gave the era's
 *  lesbian story about a minute. */
const MALTA_AFTER_TASKS = 2;
/* (⚑ S428 — S362's KIT_POPIN_AUTO, 22 s after which the platform opened the kit itself, is retired: in 2016 nothing on the monitor
 *  opens by itself (his 26 Nov: "The automatic is 2026 not 2016"); the kit opens on her press. 40a59042 holds it.) */
/* (⚑ S426 — S362/S368's PRIORITY ALERT over the desk as Bea's news landed, `maltaAlertHold` and `MALTA_ALERT_AFTER`, is retired with
 *  the alert: storyboard beat 13. 17847974 holds them.) */
/** ⚑ S399 — the room's light lifts once the news link has landed (s3_maiden.json `news[1]`, Bea's link) */
const MALTA_LIFT_AFTER = 2;
/** ⚑ S368 / F01·F02 (his screenshot: "Return the fa…" under the phone) — THE HANDSET WINDOW IS ONE FIXED WIDTH, docked at the
 *  right, and the board's layout RESERVES its column: nothing of the board is drawn under it. It used to be 188 px and grow to
 *  280 over the board (the cascade's "brought forward", and its title bar's own press). 200 × the 310 px phone draws it at
 *  ×1.07, a touch larger than the old wide view's type, at one width. */
export const MIRROR_W = 200;
const MIRROR_GAP = 4;
/** ⚑ S462 (job 44 B, E3-02) — a board card's label block under its media area: the title's two lines and the note */
const TILE_LABELS = 46;
/* (⚑ S428 — S382's MINIMISED_RETURN_SECONDS, 30 s after which a minimised window came back by itself, and its return whenever the
 *  platform brought something forward, are retired: nothing on the monitor opens by itself. The taskbar button brings it back; the
 *  phone beside it keeps its notifications; the Start map's "Take me there" restores it. 40a59042 holds them.) */
const MIRROR_PHONE_H = 310;
/** ⚑ S369 — the disconnected notice on the Handset Window's place holds its reading time */
const DISCONNECT_SECONDS = Math.max(3, readHold(mirrorCopy.disconnected) + 0.6);
/* (⚑ S428 (UiB job 38 A2) — the conducted Act III's clocks are retired: MALTA_CLEAR_SECONDS (1.5 s of clear board, then Bea's news and
 *  later the review opened the group by themselves), the 40 s failsafe that put cards away for it, TAIL_HOLD_SECONDS (8) and
 *  TAIL_AFTER_SECONDS (2) before the update. Each of those steps waits for her press now. 40a59042 holds them.) */
/* (⚑ S426e, his 24 Nov on the group filling the monitor: "And now the messenger covers all of the screen?? What happened?" — the
 *  Handset Window no longer opens wide or maximises for the group: Act III stays in its own column. MIRROR_WIDE_* and `mirrorWide`
 *  are retired; 9974fe1f holds them.) */
/* (⚑ S428 — S425's MEMORY_AGAIN_SECONDS (6 quiet seconds, then the memory card again) and MEMORY_CLOSED_BREATH (2 s, then her Notes
 *  opened by themselves) are retired: after Not now the card comes back the next time she returns to the board (A2 row 5b), and
 *  closing the memory page puts a Notes notification on her phone (row 6). 40a59042 holds them.) */
/* (⚑ S426, his 24 Nov on S425's Notes still: "you can clearly see that it is misaligned and on top of another layer. send the fix" —
 *  S425's slide of the Handset Window over the memory page's right half, MIRROR_SLIDE_STEPS / MIRROR_SLIDE_HZ, is retired: the
 *  window stays in its own column for her Notes. e3c5ce36 holds it.) */
/** ⚑ S227 — the Speedrun Version (src/state/cut.ts): Lambient sends her straight to Annette, and ONE finished job lights
 *  the phone (his 2026-10-10: "to speed up the narrative"). Read when asked, never at module load: the front door may
 *  choose the cut after this file is imported. */
function maltaAfter(): number { return isSpeedrun() && !extraOn('work') ? 1 : MALTA_AFTER_TASKS; }
/** ⚑ S332 — EVERY JOB MEETS THE PHONE (DESIGN_2016_CONNECTIONS, his second answers): the message each finished job
 *  earns (data/strings/e3_mirror.json `events`). The testimony's is earned when Renata's story is finished; the record's
 *  when her 2014 record closes. Each is held until the platform is at rest, then delivered one at a time. */
const JOB_EVENTS: [string, string][] = [['places', 'arrival'], ['family', 'decision'], ['group', 'job']];
/** the four jobs before her own record (the board's order) */
const FOUR_JOBS = ['testimony', 'places', 'family', 'group'];
/**
 * ⚑ S424 (UiB job 35 Part D, Act I; 16-11, his 20 Nov: the Grace Platform as a tutorial for Vera — "a language that is …
 * less fixated on her being already part of the system"; his 23 Nov call 1: "The lessons come in order, and the next one
 * lights up. — Yes!") — THE TRAINING. The board's three jobs are three lessons, in this order: the next one is lit, the
 * others wait and open when the one before is done (Lesson 2 also waits for Heartwood's offer after Lesson 1 to be
 * answered or let go: `heartwoodSettled`). A press on a waiting lesson points at the lit one (the guide's pointer), and
 * opens nothing. Storyboard: docs/reinterp/STORYBOARD_2016_SECOND_HALF_2026-11-23.md §3, ACT I.
 */
const LESSONS = ['testimony', 'places', 'family'];
/** ⚑ S424 — Lesson 1's first rule (Soften the term), the lesson's example. ⚑ S438 (UiB job 41 B4): Lambient rings its Apply and says
 *  the press; SHE presses it (Lambient no longer makes this cut itself) */
const LESSON_FIRST = 1;
/**
 * ⚑ S433 (UiB job 40; his 26 Nov: "It should welcome right from the start to the turtoral of the system. Like this needs that logic
 * of someone being introduced to the system") — THE WELCOME, the training's step 1, from Sign in: the welcome page (`hello`), then the
 * system shown one thing at a time, each ringed in place with the tour's card under the board's tiles: the board, a lesson, Lambient
 * (its question — the consent card — then its button, with its answer to her), her phone in the Handset Window, her record. Every step
 * moves on her press (Next, or her answer to Lambient); nothing here has a clock. After `record`, This week closes the welcome and its
 * Begin opens step 2 (Lesson 1). The lessons are steps 2–4 (e3_training.json). Nothing of Lambient's is said unasked while it runs.
 */
const WELCOME_STEPS = ['hello', 'board', 'lesson', 'consent', 'lambient', 'phone', 'record'] as const;
type WelcomeStep = typeof WELCOME_STEPS[number];
/** the tour's five things (e3_training.json `hello.parts`), by the step that shows each */
const WELCOME_PART: Partial<Record<WelcomeStep, number>> = { board: 1, lesson: 2, consent: 3, lambient: 3, phone: 4, record: 5 };
/* (⚑ S428 (UiB job 38 A2 row 3, A3) — Lesson 2 no longer waits for Heartwood's offer to be answered or let go: finishing a lesson
 *  opens the next. S424's HEARTWOOD_FAILSAFE (30 s, then Lesson 2 lit anyway) is retired with that wait; the offer is not made once
 *  she has opened Lesson 2 (app.ts). 40a59042 holds them.) */

type Outcome = 'applied' | 'skipped';
/** ⚑ S386 — the five cuts Renata's film takes: the subtitle's word, the other hand, the second cup, the photograph, the
 *  minute they laughed */
type CutKind = 'term' | 'hand' | 'mug' | 'photo' | 'minute';
/** ⚑ S386 — how long each cut takes in front of the visitor: the platform selects it (`mark`, its red box and name), makes
 *  it (`change`), and lets it be seen made (`hold`) before the next. Correction 3's four run one after another (~9 s). */
const CUT_STEP: Record<CutKind, { mark: number; change: number; hold: number }> = {
  term: { mark: 0.8, change: 1.0, hold: 1.2 },
  hand: { mark: 0.9, change: 1.6, hold: 0.6 },
  mug: { mark: 0.8, change: 0.8, hold: 0.5 },
  photo: { mark: 0.8, change: 0.9, hold: 0.5 },
  minute: { mark: 0.9, change: 2.8, hold: 0.8 }
};
/** ⚑ S386 — her subtitles' size on the workstation canvas: the largest type on the platform's screen, measured from the
 *  seat (tools/s386-film-probe.mjs): x-height 8 CSS px on the computer, 0.69° in a headset, 4.3 px on a phone (6.2 at
 *  the narrowest pinch) */
export const SUBTITLE_PX = 16;
/** the redraw quantum while a cut is being made (twice the film's, for the few seconds it runs) */
const CUT_TICK = 0.125;
/** m:ss */
const clockOf = (sec: number): string => { const s = Math.max(0, Math.floor(sec + 1e-6)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/**
 * ⚑ SESSION 61 — THE ARRIVAL (`dark` → `boot` → `install`), in front of the
 * modes that already existed.
 *
 * Two of Sérgio's u3 notes land here, and they are the same note twice:
 * *"GraceProgram should load on VERA's computer"* and *"we shouldn't start
 * without the boot up on the computer."* The era's ritual used to run its
 * entire install on Daniel's 2003 CRT — a screen reading "Installing
 * GracePlatform 2016" in a room that was about to stop existing — and then
 * you simply appeared at a workstation already sitting at a sign-in prompt. So the
 * install crossed the relocation with you: Daniel's machine now runs the
 * REMOVAL (data/strings/updates.json u3), and everything below runs HERE,
 * after the camera lands, on the machine being installed onto.
 *
 * DIRTY DISCIPLINE (era3Devices.ts's law, kept): these screens have a clock,
 * but they still redraw only when their CONTENT changes. `update()` quantises
 * its own time to TICK (0.25 s) and bumps a version only when that quantised
 * value moves, so the arrival costs 4 canvas uploads a second for ~16 s and
 * then goes back to redrawing on real state changes alone. The same quantum
 * governs the two clocked beats added this session (the lift ramp and the
 * reply field's caret), and each bumps only the version of the screen it is
 * actually on — the phone's blink never re-uploads the workstation.
 */
/**
 * ⚑ `board` ADDED 2026-08-24 (ERA3_BUILD_PLAN stage 3). The era used to run a
 * LINEAR QUEUE — sign in, work submission 1, then 2, then 3, then "you're
 * caught up" — and `ERA3_NARRATIVE.md` §3 retires that shape outright:
 *
 *   "you'll have a panel of tasks with thumbnails, they get greyed out — like
 *    a list of tasks for the day on Trello or Slack."
 *
 * ⚑ WHY THE ORDER MATTERS AND IS NOT A CONVENIENCE. A queue tells you what is
 * next; a board asks you to CHOOSE. The era's whole claim is that Vera has not
 * decided — so the interface has to be one that lets her pick, and the picking
 * has to cost nothing, because the point is that no choice on this board is a
 * good one. Nothing is scored, no progress bar is drawn, no count is shown:
 * completed tiles simply go grey, and the greying is the argument — the
 * software treats every item on it as the same kind of item.
 *
 * `done` is KEPT and still reachable: when every tile is grey the board itself
 * carries the caught-up line rather than replacing the screen, because §7.2 is
 * explicit that after the break "the tasks should still be THERE, still
 * working, still greyable". A screen that clears itself cannot do that.
 */
type Mode = 'dark' | 'boot' | 'install' | 'signin' | 'consent' | 'board' | 'list' | 'done';

const ARRIVAL = (updates as unknown as {
  e3_arrival: {
    bootTitle: string; bootLines: string[]; bootFound: string;
    installTitle: string; changelog: string[]; installedLine: string;
  };
}).e3_arrival;

const MALTA = d.phone.malta;
/** ⚑ S428 — 2016's chain, named (the Start map's Now, Lambient's asked line): e3_mirror.json `chain` */
const CHAIN = (mirrorCopy as unknown as { chain: Record<string, { label: string; hint: string }> & { lambientPhone: string; lambientNotes: string; lambientEnd: string } }).chain;
/** ⚑ S428 — whose messages the chain waits on (their threads are opened by "Take me there") */
const MAM_FROM = mirrorCopy.events.find((e) => e.id === 'decision')?.from ?? 'Mam';
const NUALA_FROM = mirrorCopy.events.find((e) => e.id === 'nuala')?.from ?? 'Nuala';
const LAMBIENT = q.lambient as unknown as Record<string, string>;
/** ⚑ "YOU CAN'T UNSEE IT" (§7.2) — the two lines Lambient says once the block
 *  has been outnumbered, and they are the worst lines in the era precisely
 *  because they are warm, true and helpful. The board is still there. */
// (⚑ S426 — Lambient's closing pair after Orla's last message, "Everything on your board is still there." / "Take the time you need
//   with it.", is retired with it (his call 5; s3_maiden.json `_retiredS426`): Lambient says nothing unasked in Act III. 17847974.)

const DARK_SECONDS = 1.6;      // a dead screen, long enough to read as dead
// ⚑ S369 / F14 (UiB job 16, the reading rule) — the arrival's lines type on 1.5 s apart (were 1.1 and 1.0), and "Installed. A file
//   was opened for you." holds its reading time (4.8 s) before the sign-in replaces it (it had 1.6 s)
const BOOT_LINE_SECONDS = 1.5; // each service line
const BOOT_TAIL_SECONDS = 3.6; // "1 update found — installing" (2 s + 0.4 s a word, and the line's own arrival)
const INSTALL_LINE_SECONDS = 1.5;
const INSTALLED_AFTER = 1.5;  // the installed line, a line's beat after the changelog's last (S369: was 1.0)
function installTail(): number { return INSTALLED_AFTER + Math.max(4, readHold(ARRIVAL.installedLine)) + 0.6; }
const TICK = 0.25;             // the quantum the redraw clock moves in
/** the beat holds before the light moves: you read the two lines first, and the
 *  room answers after. Felt before it is understood. */
const LIFT_DELAY_SECONDS = 1.4;
/** kept in step with cluster.ts's E3_LIFT_SECONDS so the screen and the room
 *  arrive lit at the same moment */
const LIFT_SECONDS = 5.0;
const CARET_SECONDS = 0.53;
// S307: finished work holds until Back to today; reading never expires.

/** ⚑ THE PLAYER (S69). `PLAYER_S` device pixels per frame unit → a 176×100
 *  picture on the workstation's 676×390 panel; the small "as sent" frame beside it
 *  is the same picture at half that. `TRANSPORT_H` is reserved whether or not
 *  the preset has been applied, so applying it never shoves her card down the
 *  screen — only the lane fills. */
/** S158 / R3-71 (Sérgio: 'impossible to understand the attached video; can't play it'): bigger */
const PLAYER_S = 1.3;
const PLAYER_W = NOA_FRAME.w * PLAYER_S;
const PLAYER_H = NOA_FRAME.h * PLAYER_S;
/** the ungraded frame that stays beside it — the same picture, half the size */
const THUMB_S = 0.5;
const THUMB_W = NOA_FRAME.w * THUMB_S;
const THUMB_H = NOA_FRAME.h * THUMB_S;
const TRANSPORT_H = 28;
const VIDEO_BLOCK_H = PLAYER_H + 4 + TRANSPORT_H;
/** S154 — the member's figure block: 1.1 units per px, a thumb at half */
const FIGURE_S = 1.1;
const FIGURE_THUMB_S = 0.55;
const FIGURE_W = Math.round(MEMBER_FIGURE.w * FIGURE_S) + 8;
const FIGURE_H = Math.round(MEMBER_FIGURE.h * FIGURE_S) + 8;
const FIGURE_BLOCK_H = FIGURE_H;
/** her voice, as any 2016 editor would draw it: bursts with gaps in them. She
 *  said the true parts first in case she ran out of nerve, and then stopped.
 *  Authored, not random — the pauses are the composition. */
const VOICE = [
  0, 0, 2, 3, 4, 3, 2, 0, 0, 0, 3, 4, 5, 4, 2, 1, 0, 0, 0, 0, 2, 3,
  3, 4, 3, 0, 0, 0, 1, 3, 4, 4, 3, 2, 0, 0, 0, 2, 3, 2, 1, 0, 0, 0
];

type Rect = { x: number; y: number; w: number; h: number; id: string };
function hit(r: Rect, x: number, y: number): boolean {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** one span of a submission, and what a correction did to it */
type TextRun = { text: string; state: 'kept' | 'cut' | 'added' | 'marked' };

/** everything the phone screen needs, read once per redraw by era3Devices */
export type PhoneView = {
  arrived: boolean;
  open: boolean;
  caret: boolean;
  contact: string;
  time: string;
  preview: string;
  lines: string[];
};

export class GraceQueueLite {
  lambyGuide: LambyGuide | null = null;
  private guideWait = new GuideWait();
  private guideReady(key: string): boolean { if (this.personalQuiet) return false; return this.guideWait.ready(key, !!this.lambyGuide?.active); }
  pressGuideTarget(id: string): void {
    if (!['signin', 'start-menu', 'account-activity'].includes(id) || this.guideSilent || this.guideVoice) return;   // S401: the file
    const r = this.rects.find(h => h.id === id);
    if (r) this.handleClick(r.x + r.w / 2, r.y + r.h / 2);
  }
  private guideFocus: { id: string; t: number } | null = null;
  /** ⚑ S453 (UiB job 43 Part B4) — where a press the guide names is on the workstation's glass (its logical pixels), for Lamby's
   *  line in a headset (app.ts `faceGuideSurface`) */
  guideTargetRect(id: string): { x: number; y: number; w: number; h: number } | null {
    const r = this.rects.find(h => h.id === id);
    return r ? { x: r.x, y: r.y, w: r.w, h: r.h } : null;
  }
  focusGuideTarget(id: string): boolean {
    if (this.guideSilent || this.guideVoice || !this.rects.some(r => r.id === id && !id.startsWith('mirror'))) return false;
    this.guideFocus = { id, t: 0 }; this.bump(); return true;
  }
  lambyGuidePaint: GuidePaint = { rings: [], balloon: false };

  // ⚑ S434 — and while her Notes' notification waits (`memoryStage` 'notice'): Lambient says nothing unasked beside her own Notes, and its
  //   button is answered (ask-only; the map's quiet beat had hidden it, so a press there did nothing)
  get guideSilent(): boolean { return this.kitPopin || this.personalQuiet || this.memoryStage === 'notice' || this.veraPage === 'record' || veraDay.quiet || this.startMap.active || this.phoneInHand || this.pauseOpen || !!this.saver
    || ['dark', 'boot', 'install'].includes(this.mode) || this.mode === 'list' || this.playing
    || this.welcome !== null; }   // ⚑ S433 — the welcome is the platform's own voice: nothing of Lambient's is said unasked over it
  /**
   * ⚑ S428 (UiB job 38 B3; HEADSET_RUN answer e: "I don't have Lamby here"; G2, his 15 Oct: help asked for is uncapped) — LAMBIENT'S
   * TASKBAR BUTTON STAYS ON EVERY OPERABLE SURFACE: the board, every job page, the bare desktop, and beside the Handset Window
   * whatever it shows (and, as before, the sign-in and Lambient's question). `guideSilent` above now silences only what Lambient says
   * UNASKED; this says where its button is drawn and answers a press (one short line: `chainState.lambient`, or the map's hint). Never
   * on the felt page the platform itself shows (her 2014 memory), never under the system's notice, the lock screen or the Start menu,
   * and never while the machine is dark or booting. Its balloon is drawn on the
   * platform's side of the monitor, never over the Handset Window: Lambient's voice never lands over a person's words.
   */
  get guideAskable(): boolean {
    return ['signin', 'consent', 'board', 'done', 'list'].includes(this.mode) && this.veraPage !== 'record'
      && !this._systemModal && !this.saver && !this.startMap.active;
  }
  /** ⚑ S428 — asked-for help only: the button answers, nothing is said unasked */
  get guideAskOnly(): boolean { return this.guideAskable && this.guideSilent; }
  private lambPriority = false;
  /** ⚑ S428 — the surface Lambient's asked line belongs to */
  private guideSurface = '';
  private lambHoldT = 0;
  private lambSequence = 0;
  get guideVoice(): boolean { return this.lambPriority; }
  /** ⚑ S390 (UiB job 25 Part B) — the board is at rest and nothing of the platform or the phone is speaking or waiting to:
   *  the teaching TV's conducted moment may take the floor (app.ts). The phone delivers anything it holds first. */
  get tvMomentFree(): boolean {
    // (⚑ S438 — the board after the training is mode 'done' (every tile grey): a rest too, where Heartwood's later offer comes)
    return (this.mode === 'board' || this.mode === 'done') && !this.veraPage && !this.openSurface && !this.lambPriority && !this.personalQuiet
      && !this.pauseOpen && !this.saver && !this.startMap.active && !this.minimised && !this._systemModal
      && !this.kitPopin && !this.phone.voiceBusy && this.phone.queued === 0 && !this.floppy.open && !this.lambyGuide?.active
      && this.welcome === null;   // ⚑ S433 — never during the welcome
  }
  /** ⚑ S431 (UiB job 39 C; his headset run: "if I continue it should just go back to their space") — the page she has open on the
   *  platform: '' on the board at rest; a lesson (the list's open job) or another page (the send, the record, the kit) otherwise. A new
   *  one opening is the story moving on: the Lamby set she brought goes back to its place (app.ts `page2016`, TeachingTvs.update). */
  get pageKey(): string {
    if (this.mode !== 'list' && !this.veraPage) return '';
    return `${this.mode}:${this.openSurface?.id ?? (this.mode === 'list' ? 'testimony' : '')}:${this.veraPage ?? ''}`;
  }
  /** ⚑ S424 — set each frame by app.ts: 2016's Heartwood offer (after Lesson 1) has been answered, let go, or will not be
   *  made. ⚑ S428: read by nothing in the chain now (Lesson 2 no longer waits for it); kept for the probes that print it. */
  heartwoodSettled = true;
  /** ⚑ S424 — review aids (?debug=1 jumps) open any lesson; the visit never sets this */
  private lessonsFree = false;
  /** ⚑ S424 — Lesson 1's example. ⚑ S438 (UiB job 41 B4): Lambient rings Apply and says the press, and waits for hers (`show`: no
   *  clock); her Apply's cut being made (`cut`); its teaching line held for its reading time (`teach`); null when not running.
   *  `watchDone` once the first cut is made and taught. */
  private watch: { phase: 'show' | 'cut' | 'teach'; teachT: number } | null = null;
  private watchDone = false;
  /** ⚑ S424 — the lesson's first cut was the example (the cut log carries its tag). ⚑ S438: hers, as Lambient showed */
  private lessonApplied = false;
  /** ⚑ S438 (UiB job 41 B4, B8b, B10) — what Lambient rings this frame (a lesson's press, a press on the Handset Window), as drawn: the
   *  probes read it */
  lambientRings: Rect[] = [];
  private _callPending = false;
  set callPending(value: boolean) { if (value !== this._callPending) { this._callPending = value; this.bump(); } }
  /** bumped on every state-changing action — era3Devices compares this to
   *  know when the workstation/tablet screens need a redraw + re-upload (dirty
   *  discipline: never re-dirtied by a ticking clock, only real state, or by
   *  a beat that is genuinely animating). */
  private personalNotice = false;
  private personalDesktop = false;
  private personalArmed = false;
  wickConducting = false;
  /** ⚑ S382 — Vera's notebook is in her hand (src/room/veraDesk.ts): a felt object is up, so the platform is quiet
   *  (personalQuiet), the phone holds its next message and the pop-ins wait. (⚑ S386: Nuala's mug no longer has a
   *  moment — his 14 Nov "it is just a mug" — so the kit no longer waits on it: `mugCue`/`mugDone` are gone.) */
  deskConducting = false;
  get wickCue(): boolean { return this.personalArmed; }
  private personalWasQuiet = false;
  /** ⚑ S327 — a press on the Handset Window keeps the platform quiet only while that window is showing a person's
   *  words (a thread, the inbox, the group). It used to stay quiet after ANY press there until the next press on the
   *  platform, which is most of why "where is our guide?" (T25) had no answer: the tray was simply not drawn. */
  get personalQuiet(): boolean { return this.wickConducting || this.deskConducting || this.phone.conductingNotes || this.memoryForward || (this.mirrorReading && this.phone.quietReading) || this.phone.personalOpen || this.phoneInHand || this.cascadeConduct; }
  /** ⚑ S428 — the group's news or its review is running on her phone (was S426's conducted flag; it is the phone's own state now). The
   *  platform's music keeps its stops on it (D, the music, is S429's) and Lambient says nothing unasked while it runs. */
  private get cascadeConduct(): boolean { return this.phone.groupRunning; }
  private armPersonalNotice(): void {
    if (this.personalArmed) return;
    // ⚑ S327 / T32 — the Wick card rises once at sign-in (era3Devices, four seconds). ⚑ S332: Orla's message no longer
    //   follows it here; it is the places list's answer (JOB_EVENTS)
    this.personalArmed = true; this.phone.armPersonal(); this.bump();
  }
  /** ⚑ S327 / T06 (his 8 Nov: "stories and the phone run by themselves… a Maiden-to-be message popped in while I pressed
   *  the testimony editor") — the evening's other messages, in the order she EARNS them: each finished thing (a story,
   *  the send, its receipt, her own record) earns the next, and the phone holds it until the platform is at rest. */
  private earnedJobs = new Set<string>();
  /** ⚑ S337 — GracePlatform's own music (tools/make_graceloop.py; his 9 Nov). The platform's voice.
   *  ⚑ S358 / H13, S362 / H44 — it played on while she read her phone and picked up where it stopped; it stopped for the Story Record,
   *  Bea's news, the game, the pause card (which "This week" reuses), the screensaver and the install, and her Notes (S425).
   *  ⚑ S429 (UiB job 38 D; his 26 Nov: "Why? What is the logic of stopping there? either the music is part of the scene or not") — THE
   *  MUSIC IS PART OF THE SCENE. From her sign-in to the update's install it plays: under This week, the memory page, her Notes, Bea's
   *  news, URGENT, the review, the lock screen. Under a sound of its own — a tape or a film on the bus, Renata's or Noa's video with its
   *  room tone, the teaching set's tape, the phone game, a song, a voice — it LOWERS to GRACE_DUCK and comes back where it was; it is
   *  never stopped and started over. It ends with 2016: when the update begins to install (the phone link goes), it fades out over
   *  1.5 s. The game menu's pause holds it where it is (the frame's pause, as for every sound); the one mute silences it without
   *  stopping it. It is a Web Audio loop with sample-accurate loop points (tapeAudio `GaplessLoop`): no gap at the wrap.
   *  (The <audio> element, `graceLoopAt` and S337–S425's stops: 282003e0.) */
  private readonly graceLoop = new GaplessLoop('grace_loop_2016.mp3', GRACE_LOOP_SPEC);
  /** ⚑ S429 — the loop's state, for the probes (its loop points in samples, where it is, its level and duck, how often it was started) */
  get graceLoopState(): LoopState { return this.graceLoop.state; }
  graceLoopJoin(): ReturnType<GaplessLoop['joinReport']> { return this.graceLoop.joinReport(); }
  private syncGraceLoop(): void {
    if (this.mode === 'boot') this.graceLoop.prepare();   // decoded while the machine boots, so it is ready at her sign-in
    if (this.mirrorDisconnected) { this.graceLoop.end(1.5); return; }   // the update installs: 2016 ends
    const signedIn = this.mode === 'board' || this.mode === 'list' || this.mode === 'done';
    if (!signedIn) return;
    this.graceLoop.rel = 0.35;
    this.graceLoop.start();
    this.graceLoop.duck = this.floppy.open || filmAudible() || otherSoundPlaying(this.graceLoop) ? GRACE_DUCK : 1;
  }
  private kitWaitT = 0;
  private kitWarned = false;
  /** ⚑ S428 — the kit has been asked for once (Bea's news read) */
  private kitAsked = false;
  /** ⚑ S428 (A2 row 4) — the memory card is due: the training done, Mam's message opened and read, nothing of Act II begun */
  private get memoryDue(): boolean {
    return this.fourJobsDone && !veraDay.recordOpened && !this.memoryCard && !this.memoryDeclined && this.phone.readDone('decision')
      && !this.wickBanPending && !this.wickConducting && !this.deskConducting;
  }
  /** ⚑ S428 — the board is in front of her with nothing over it: no job, page, card, pop-in, menu, lock screen; the window up */
  private get boardPlain(): boolean {
    return (this.mode === 'board' || this.mode === 'done') && !this.veraPage && !this.openSurface && !this.pauseOpen && !this.minimised
      && !this.saver && !this.startMap.active && !this.kitPopin && !this.memoryCard && !this._systemModal;
  }
  private lastDt = 0;
  private earn(id: string): void { this.phone.arrive(id); }
  /** ⚑ S332 — the four jobs, finished (a job finished for her by Lambient or an administrator counts: it is done) */
  private jobDone(id: string): boolean {
    if (id === 'testimony') return this.subComplete(SUBMISSIONS[0]) && veraDay.distributed;
    return this.surfaces.get(id)?.complete() ?? false;
  }
  /* (⚑ S428 — `jobOpen`, which paused Malta's conducted clock while a job was open (HEADSET_RUN answer a, the stall), is retired:
   *  nothing a visitor opens pauses the group. 40a59042.) */
  /** ⚑ S399 (job 29 B1) — the jobs ON the board, finished: the default visit's board holds the testimony and the places list
   *  (s3_queue.json `startersSpeedrun`); the family calls and the group join it only through "The other jobs" or ?cut=full
   *  ⚑ S403 (job 30 B1) — the family calls are back on the default board ("Answer the mothers"); only the group waits behind
   *  "The other jobs" now */
  private get fourJobsDone(): boolean { return FOUR_JOBS.filter(id => this.isUnlocked(id)).every(id => this.jobDone(id)); }
  /** ⚑ S332 — the Wick card is stamped BANNED once Orla's invitation has been read (era3Devices takes it) */
  wickBanPending = false;
  get wickBanReady(): boolean { return this.wickBanPending && this.phone.delivered('arrival') && !this.phone.voiceBusy && this.phone.atRest; }
  takeWickBan(): void { this.wickBanPending = false; }
  /** ⚑ S332 — the campaign kit is brought to her once Nuala's message has been read
   *  ⚑ S426 (his call 8: "The campaign kit comes before the removal. — Yes") — once Bea's news has all been read and the group is
   *  back in its column: keyed to the news, no longer to Nuala's message. (S332's Review page, `removalsShown`, is retired.) */
  private kitPending = false;
  /** ⚑ S332 — Lambient's answer to her last refusal on Renata's rules (lambientDesk.ts), drawn in the rule panel */
  private deskNote: DeskNote | null = null;
  /** ⚑ S327 / T07 — the cascade, conducted: the Handset Window is brought forward over the board while the group fills
   *  ⚑ S426 (Act III) — the group is conducted twice, in the Handset Window's own column (⚑ S426e: never wide): Bea's news (beat 11,
   *  `maltaConduct` 'news') and the review with the forwards and the last beat (beats 13–14, 'review'); the kit comes between */
  /* (⚑ S428 — `cascadeConduct` is a getter on the phone's state now (above); S426's `maltaConduct`, `tailT` and `afterT` are retired
   *  with the conducted Act III: 40a59042.) */
  /** ⚑ S327 / T07 — set each frame by era3Devices: the update notice is on this screen (nothing under it may glow or
   *  speak), and whether it has been deferred (Remind me later) */
  private _systemModal = false;
  set systemModal(v: boolean) { if (v !== this._systemModal) { this._systemModal = v; this.bump(); } }
  get systemModal(): boolean { return this._systemModal; }
  private deferredSaid = false;
  set updateDeferred(v: boolean) {
    if (v && !this.deferredSaid) { this.deferredSaid = true; this.lambSay([LAMBIENT.updateDeferred], 'update-deferred'); this.bump(); }
  }
  /** ⚑ S327 / T07 — the update arrives for a STORY reason: the group's messages have outnumbered review (the cascade,
   *  seen), Orla's last message has been delivered, and Lambient has said the board is still there. Then, and only
   *  then, with nothing open and no other voice speaking (era3Devices adds its six quiet seconds).
   *  ⚑ S426 (UiB job 35 Part D, Act III; storyboard: "The update · the review was outnumbered") — the update's cause is the
   *  review outnumbered: the forwards in, "Review could not keep up.", the thread held (TAIL_HOLD_SECONDS) and the window back in
   *  its column, TAIL_AFTER_SECONDS since. (Orla's last message and Lambient's closing pair are retired, his call 5.) */
  /** ⚑ S428 (UiB job 38 A2 row 15) — the update's cause is still the review outnumbered ("Review could not keep up."), and it comes
   *  on her act: she forwards the link once it has, or she closes the group after it has been on her glass (phoneE3 `endAnswered`).
   *  era3Devices arms the notice at once (FINAL_GAP is retired). */
  get updateReady(): boolean { return this.phone.endAnswered !== null; }
  private clearPersonalNotice(): void {
    this.personalNotice = false; this.personalDesktop = false;
    this.rects = this.rects.filter(r => !r.id.startsWith('personal-'));
    this.bump();
  }
  private ownVersion = 0;
  private highlightPreference = false;
  get version(): number {
    // ⚑ S430 (UiB job 39 D) — while the game is on its own plane (`gameOnOwnPlane`), the workstation does not follow its frames
    const phone = this.phoneV + this.phone.version + (this.gameOnOwnPlane ? this.gamePlaneStamp : this.floppy.version);
    return this.ownVersion + this.surfaceVersion() + phone + (this.lambyGuide?.version ?? 0);
  }
  /**
   * ⚑ S430 (UiB job 39 D; his headset, 26 Nov, 22:15:37–22:16:39: "the frames per second are about 58") — THE GAME ON ITS OWN
   * SMALL PLANE. The phone game is drawn in the Handset Window, which is part of the workstation's canvas: every frame of the game
   * (30 a second) redrew the whole platform and re-sent the whole screen — 2704 × 1560 at ×4 in a headset, 16.9 MB, with its mip
   * chain — and the Quest fell from 80 to 57–61 frames a second at only 54 draws. Now era3Devices lays the game's frames on a small
   * plane of its own exactly over the Handset Window's phone (360 × 720, no mip chain: the screens' `'film'` texture), and while it
   * does the workstation ignores the game's clock (`version` above). The workstation still draws the game under the plane (the
   * frame it last drew), and the presses still go through the workstation's own hits (`mirrorBox`): nothing about play changes.
   */
  gameOnOwnPlane = false;
  private gamePlaneStamp = 0;
  setGamePlane(on: boolean): void {
    if (on === this.gameOnOwnPlane) return;
    this.gameOnOwnPlane = on; this.gamePlaneStamp = this.floppy.version;
  }
  /** ⚑ S430 — where the workstation last drew the game (logical px of its canvas), or null: the game's plane lies exactly there */
  get gameRect(): { x: number; y: number; w: number; h: number } | null {
    const b = this.mirrorBox;
    if (!b || !this.mirrorDrewGame || !this.floppy.open) return null;
    return { x: b.x, y: b.y, w: Math.floor(180 * b.scale), h: Math.floor(360 * b.scale) };
  }
  private mirrorDrewGame = false;
  /** the phone's own counter — the caret blink must not re-upload the workstation */
  private phoneV = 0;

  /** ⚑ S70 — the tablet and the phone are no longer this screen's dependants.
   *  Each takes the version of everything that can change it and NOTHING else,
   *  so a comment arriving never re-uploads the workstation and a sheep in mid-air
   *  never re-uploads either of the other two. Summing two monotonic counters
   *  stays monotonic, which is all era3Devices' `versionOf` contract asks for. */
  get tabletVersion(): number { return this.version + this.comments.version; }
  get phoneVersion(): number { return this.phoneV + this.floppy.version + this.phone.version; }

  /** the comment thread (the tablet) and the mascot game (the phone) */
  readonly comments = new CommentsApp();
  readonly floppy = new FloppySheep();
  /** ⚑ ERA 3'S PHONE (2026-08-24) — the group, the backlog and the end of the
   *  era, in its own module. What used to live here was one notification, two
   *  lines and a reply field; the phone is now where the era finishes, and that
   *  is far too much to keep in this class. It gets the LIFT as a callback
   *  because the room's light is this class's wire, not the phone's. */
  readonly phone = new PhoneE3({
    onLift: () => { if (!this.liftFired) this.liftT = 0; },
    floppyOpen: () => this.floppy.open,
    clock: () => this.clockText()
  });
  /** S158 / R3-66 — ONE CLOCK for the phone and the workstation: 9:41 at sign-in, ticking a
   *  minute a minute, both faces reading it. (The stated day stays the phone's lock date.) */
  private clockText(): string {
    return this.phone.eveningClock;
  }

  /**
   * ⚑ S116 — the idle clock, and it is the ONLY thing in this class that runs
   * on a wall clock rather than on state. It exists for the twenty-eight
   * seconds review R1 measured between this screen turning on (mid-flight, at
   * the era shift) and the boot starting (at the landing), and it stops the
   * instant `mode` leaves 'dark'. Six steps a second on one small canvas, for
   * one bounded window, in exchange for the worst dead air in the piece.
   */
  private idleT = 0;
  private mode: Mode = 'dark';
  private veraPage: 'send' | 'record' | 'kit' | null = null;   // ⚑ S426: 'removals' (the Review page) retired
  /** ⚑ S425 — the memory page has turned to her own words (See what you wrote, or the piece's turn) */
  /* (⚑ S439 — `recordSent`, the page turned to her own words, is retired: both are on the one page) */
  /** ⚑ S425 (UiB job 35 Part D, Act II, storyboard beat 8; 16-13/16-14) — KINDREDRAFT'S MEMORY CARD over the board: 'offer'
   *  (Look back · Not now), 'again' (after Not now, Look back alone), or null. (Was `storyOffer`, the Install card with its typed
   *  DRAFT box: retired, 76d0671d holds it.) */
  private memoryCard: 'offer' | 'again' | null = null;
  /** she said Not now (it works once); ⚑ S428: whether she has left the board since (the card comes back on her return: row 5b) */
  private memoryDeclined = false;
  private memoryLeft = false;
  /** ⚑ S425 (beat 9) — seconds the memory page has been open (⚑ S439: one page, her story as published and her own words together) */
  private memoryT = 0;
  /** ⚑ S425 (beat 10, felt) — her Notes. ⚑ S428 (UiB job 38 A2 rows 6–9), each stage on her act: 'idle' (the memory page not yet
   *  closed), 'notice' (she closed it: the Notes notification is on her phone), 'notes' (she opened it: her Notes, her line typing
   *  and written), 'lock' (she closed them: the phone locked, Nuala's message lands there and is read), 'done' (Nuala's message
   *  read: the group's notification is on her phone). (S425's 'wait', the breath after which the Notes opened by themselves, is
   *  retired: 40a59042.) */
  private memoryStage: 'idle' | 'notice' | 'notes' | 'lock' | 'done' = 'idle';
  /** ⚑ S362 / H41 — the campaign kit's URGENT pop-in is up (it opens the kit; if left, the platform opens it after KIT_POPIN_AUTO) */
  private kitPopin = false;
  private kitPopinT = 0;
  /* (⚑ S428 — S368/S426's `maltaPending` (Bea's news or the review waiting for a clear board) and its two clocks are retired: each
   *  comes as a notification on her phone and runs when she opens the group. 40a59042.) */
  private kitApproved = false;
  private takenDown = false;
  private sendReceipt = false;
  /** Consumed by the room: the phone is brought to the eye, never gaze-triggered. */
  inboxLiftPending = false;

  /** ⚑ the window is PUT DOWN, not closed. Minimising reveals the desktop the
   *  maximise covers; the taskbar button always brings it back. Never a trap,
   *  never a state a player can be stuck in — the same law the Assistant's
   *  dismissal follows. */
  private minimised = false;
  /** ⚑ THE INITIATION (2026-08-24). Era 2 introduced Lamby with a two-line
   *  card and a Not-now; Era 3 asks the same question again with thirteen more
   *  years of appetite behind it, in the shape every assistant of the mid-2010s
   *  used: a friendly mark, a warm hello, a wall of small print, a wake word,
   *  decline and accept. ⚑ DECLINING WORKS AND IS LOGGED (CLAUDE.md's dismissal
   *  law) — and Lambient stays, because §4 of the narrative is that there is no
   *  compliant path. The whole era is in `declineReply`, said kindly, before
   *  anything has happened. */
  /** ⚑ the day's other jobs, each in its own module (see taskSurface.ts). The
   *  testimony job is NOT here: it predates the seam and is wired straight into
   *  this class's own list/draw path, which is where its state lives. Every job
   *  written after 2026-08-24 arrives through `mountTask` instead. */
  private readonly surfaces = new Map<string, TaskSurface>();
  private openSurface: TaskSurface | null = null;
  /** ⚑ S145 — where the record chip was pressed FROM, so Back returns there
   *  (the board, or the job she had open) instead of always to the board */
  private chipReturn: { mode: Mode; surface: TaskSurface | null; page: 'send' | 'record' | 'kit' | null } | null = null;
  /** the chip's lit step as last drawn — the redraw clock moves only when it changes */
  private consent: 'allowed' | 'declined' | null = null;
  /** ⚑ S433 — the welcome's step (an index of WELCOME_STEPS), or null when it is not running */
  private welcome: number | null = null;
  /** ⚑ S433 — Lambient's answer to her answer, said once on the welcome's Lambient card (it was its lane line under This week) */
  private welcomeReply: string | null = null;
  /** ⚑ S433 — This week as the welcome's last card (its lead closes the tour), not reopened from the board */
  private weekFromWelcome = false;
  /** ⚑ S433 — what the welcome's card is showing, ringed where it is (resolved at the end of `draw`, once every rect is known) */
  private welcomeRing: string | Rect | null = null;
  /** ⚑ S433 — the welcome's step she is on ('hello' … 'record'), or null (read by the probes, the harness and the walker) */
  get welcomeStep(): WelcomeStep | null { return this.welcome === null ? null : WELCOME_STEPS[this.welcome]; }
  private wakeWord = false;
  private seenBoard = false;
  private arrivalT = -1;   // < 0 = not running
  private lastTick = -1;
  private subIdx = 0;
  private submissionPage = 0;
  /** S158 / R3-74: the open story is finished and holding — Back to today / Next story */
  private storyDone = false;
  /** ⚑ S219 / W1-E3 — the open job's finishing, watched: which job, whether it was already finished when she opened it,
   *  and how long it has held since it finished (< 0 = not counting) */
  private doneKey: string | null = null;
  private doneAtOpen = false;
  private doneT = -1;
  private decisions = new Map<number, Outcome>();
  private rects: Rect[] = [];
  /**
   * ⚑ S406 / H2 (his headset run, 20 Nov: the board's cards "can be pressed" behind "This week", and their outlines were
   * drawn through it) — THE PANELS' BODIES. A panel over the board takes a press anywhere on it; only its own buttons answer
   * it. Each cover remembers the rects that were already drawn when it was laid (`under`): those are beneath it. A rect drawn
   * later (a pop-in, an alert's OK) is above it. Read by `xrResolve` (the press and the headset's aim ask the same question)
   * and lent to the headset's outline (frame/xrTargets.ts), so nothing under a panel is outlined through it.
   */
  private covers: (Rect & { under: Set<Rect> })[] = [];
  private cover(name: string, x: number, y: number, w: number, h: number): void {
    this.covers.push({ x, y, w, h, id: `cover:${name}`, under: new Set(this.rects) });
  }
  /** ⚑ S406 / H2 — what a press at (x, y) acts on, as handleClick decides it: the alerts' OK and the Handset Window, then Lamby's
   *  balloon (its buttons, then its body), then the panel lying over the point (its own buttons and anything drawn over it
   *  win; what it covers does not), then the first rect there. A cover's id means the panel takes the press. */
  xrResolve(x: number, y: number): string | null {
    const mh = this.rects.find(r => hit(r, x, y));
    if (mh && mh.id.startsWith('mirror')) return mh.id;   // (⚑ S426: the two alerts' OKs are retired with the alerts)
    const lg = this.rects.find(h => h.id.startsWith('lg-') && hit(h, x, y));
    if (lg) return lg.id;
    if (this.pauseOpen) { const pc = this.rects.find(r => r.id === 'pause-close' && hit(r, x, y)); if (pc) return pc.id; }
    for (let i = this.covers.length - 1; i >= 0; i--) {
      const c = this.covers[i];
      if (!hit(c, x, y)) continue;
      const above = this.rects.find(r => hit(r, x, y) && !c.under.has(r));
      return above ? above.id : c.id;
    }
    return mh?.id ?? null;
  }
  /** ⚑ S208 — GracePlatform's lock screen, after SAVER_SECONDS of quiet on the board with nothing open or playing */
  private saver: Screensaver | null = null;
  /** S208 / A2·A7 — the work count when the phone lit; one more finished job after that, link unopened, is "ignored" */
  private maltaWork = -1;
  /** ⚑ S227 — the jobs on the board, in the order they arrived (starters, then each installed update). Seeded on first
   *  use, which is after the front door has chosen the cut. */
  private unlocked: string[] | null = null;
  /** ⚑ S227 — the update the platform is offering now (one at a time, never expiring), and the work count it was last
   *  weighed against; `maltaAt` is the count at which the phone lit, so that return never brings an offer with it */
  private offer: ToolUpdate | null = null;
  private offerWork = 0;
  private maltaAt = -1;
  /** the two-line beat, when a beat has two (see drawLambientLane) */
  private lambLines: string[] | null = null;

  // the video (S69) — `playT` is seconds into it, `playing` whether it moves.
  // Nobody is asked to press this and nothing files when they do.
  private playT = 0;
  private playing = false;
  /** ⚑ S386 — Renata's film: the cuts still to be made in front of the visitor (the first is being made, `cutT` into it).
   *  (Whether Vera's own 2014 cut had been shown on its own screen, `ownCutShown`, went with that screen at S425.) */
  private cutQueue: { kind: CutKind; item: CorrectionDef }[] = [];
  private cutT = 0;
  /** ⚑ S403 (UiB job 30 B2; his 17 Nov: "the "one story, four places" … could go?", then "Yes let's build the changes for
   *  2016") — IN THE DEFAULT VISIT THE SEND IS IN THE EDITOR. The "Ready to share" page (drawVeraDistribution) leaves it:
   *  when Renata's last rule is applied, her editor's own way on is "Send to all four" (`vera-send`, Vera's press, the same
   *  id the page used, so Lamby's step and the glow point at it), and the receipt (s3_vera.json `send.sent`, "Sent to all
   *  four. Shared across the network: 38 ministries in 9 countries.") shows there, before "Back to today". The press files
   *  the ledger's `pipeline` and `veraDay.distributed` as the page did, so the testimony counts as done as before. The
   *  page stays in ?cut=full.
   *  ⚑ S403b (job 30 B4, his "Yes, change it") — the editor no longer says "all four" (nothing on it names the four): its
   *  button is `send.editorPress` ("Send to the network") and its receipt `send.editorSent` ("Sent. Shared with 38
   *  ministries in 9 countries."); the page keeps `send.press` / `send.sent`. */
  private get sendInEditor(): boolean { return isSpeedrun(); }
  /** Renata's story done, in her editor, not yet sent: the editor offers the send in place of its way back */
  private get editorSendPending(): boolean { return this.sendInEditor && this.mode === 'list' && !this.openSurface && this.renataOpen() && this.storyDone && !veraDay.distributed; }
  /** …and once sent, the receipt stands where the press was */
  private get editorReceipt(): boolean { return this.sendInEditor && this.renataOpen() && this.storyDone && veraDay.distributed; }
  /** ⚑ S403 — the receipt (or the provenance before it), drawn in `w` at (x, y): up to `max` lines */
  private drawSendLine(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, max: number): void {
    studioFont(ctx, 11); ctx.fillStyle = ERA3.ink;
    const lead = Math.round(textPx(11, 'e3')) + 3;
    const lines = wrapText(ctx, vera.send.editorSent, w).slice(0, max);
    lines.forEach((ln, i) => ctx.fillText(ln, x, y + i * lead));   // ⚑ S403b
    // ⚑ S485 (UiB job 44 Part F item 6; E3-09 change 2) — the receipt's "View report", a 2016 text link under it: the report takes the
    //   film's place (and "Back to the film" brings it back), drawn by drawRenataStudio. A link's press is the whole line's height.
    const label = this.reportOpen ? REPORT.back : REPORT.link, ly = y + lines.length * lead + 2;
    studioFont(ctx, 11, true); ctx.fillStyle = ERA3.accent;
    const lw = Math.ceil(ctx.measureText(label).width);
    ctx.fillText(label, x, ly); px(ctx, x, ly + Math.round(textPx(11, 'e3')) + 1, lw, 1, ERA3.accent);
    this.rects.push({ x: x - 3, y: ly - 4, w: lw + 6, h: Math.max(18, lead + 6), id: 'view-report' });
  }
  /** ⚑ S485 — the report is open in the film's place (Lesson 1's editor, after the send) */
  private reportOpen = false;
  /** ⚑ S485 — every part of the report was drawn whole (the probes read it) */
  private reportWhole = false;
  get reportState(): { open: boolean; whole: boolean } { return { open: this.reportOpen, whole: this.reportOpen && this.reportWhole }; }
  /** where her film was last drawn on the workstation canvas (for the probes and the measurements) */
  private filmRect: { x: number; y: number; w: number; h: number } | null = null;
  /** ⚑ S216 — the room the video was sent from, heard while it plays (his ear, 2026-10-04: 'the flat room tone works') */
  private roomTone: HTMLAudioElement | null = null;

  // the break
  private maltaArrived = false;
  private maltaOpen = false;
  private replyHeld = false;
  private caretOn = true;
  private caretT = 0;
  private liftT = -1;      // < 0 = not running
  private liftFired = false;
  private readonly onLight: (on: boolean) => void;

  constructor(opts: { onLight?: (on: boolean) => void } = {}) {
    resetVeraDay(); resetRefusals();
    this.onLight = opts.onLight ?? ((): void => { /* no room to light (flat mode) */ });
  }

  // ── the arrival (S61) ────────────────────────────────────────────────────
  private get bootSeconds(): number {
    return DARK_SECONDS + ARRIVAL.bootLines.length * BOOT_LINE_SECONDS + BOOT_TAIL_SECONDS;
  }
  private get installSeconds(): number {
    return ARRIVAL.changelog.length * INSTALL_LINE_SECONDS + installTail();
  }

  /** the relocation has landed: start the machine (app.ts → era3Devices) */
  beginArrival(): void {
    if (this.mode !== 'dark' || this.arrivalT >= 0) return;
    this.arrivalT = 0;
    this.lastTick = 0;
    this.bump();
  }

  /** review jumps skip the arrival narrative, exactly as `?era=` skips E2's */
  settleArrival(): void {
    if (this.mode === 'dark' || this.mode === 'boot' || this.mode === 'install') {
      this.mode = 'signin'; this.armPersonalNotice();
      this.arrivalT = -1;
      this.bump();
    }
  }

  /** Navigation never calls a job's completion or dismissal callback. */
  closeForEraJump(): void {
    this.clearPersonalNotice(); this.phone.closePersonalThread();
    this.startMap.close(); this.startPanel.close(); this.rects = [];
    this.playing = false; stopClip(this.roomTone); this.roomTone = null; this.snapCuts();
    this.openSurface = null; this.chipReturn = null; this.pauseOpen = false;
    this.saver = null; this.phoneInHand = false; this.minimised = false;
    this.veraPage = null; veraDay.quiet = false; this.inboxLiftPending = false; this.kitPopin = false; this.phone.newsPaused = false;
    if (this.mode === 'list' || this.mode === 'done') this.mode = 'board';
    this.bump();
  }

  /** called every frame by era3Devices.tick — see the class header on why this
   *  does not break the dirty-upload law */
  /** ⚑ S201 — seconds of quiet on the board (Lambient's "while you wait", once) */
  private boardQuietT = 0;
  /** ⚑ S226 (his, cadence study Q11: "yes", a breach of the felt law) — set each frame by era3Devices: Vera has the
   *  phone in her hand, Bea's thread may be on it, and no Lambient line may sit on the workstation beside a person's
   *  words. The board's quiet does not count while she holds it, and starts again when she puts it down. */
  phoneInHand = false;
  // ⚑ S424 — the Focus mode offer (cut in S324: born spent, never shown), the first job's two lines (`firstTask1/2`), the
  //   waiting lines and the board's word of the day are gone from here (s3_queue.json lambient `_retiredS424`; the word of
  //   the day, DEPENDENCY, is met in Lesson 1 now, where the rule teaches it). The last code that said them: 0b3d81ce.
  /** ⚑ S229 / W1-A6 — GracePlatform's "getting started" card: once, on the sign-in screen and then the board while it
   *  is still a short board; under the pause card, away on a job / the consent question / the phone in her hand */
  private readonly startPanel = new StartPanel('e3');
  private readonly startMap = new StartMenuMap();
  private get startMapSilent(): boolean { return this.personalQuiet || this.phoneInHand || this.playing; }
  /** ⚑ S428 (UiB job 38 B4) — 2016's Start model: the map's, with the chain's step as the Now (and its "Take me there") once the
   *  training is done (`chainState`) */
  private startModel(): StartModel {
    const model = buildStartModel(undefined, 'e3'), c = this.chainState;
    if (!c) return model;
    const base = model.now ?? { id: '', label: '', hint: '', state: 'current' as const, optional: false, place: '', where: '' };
    return { ...model, now: { ...base, id: 'chain:' + c.step, label: c.label, hint: c.hint }, take: c.take ? 'sm-take' : null };
  }
  /** ⚑ S428 (B2) — the Start menu (or its refusal) is open: the headset's ?debug=1 plate stands aside while it is (app.ts) */
  get startMenuOpen(): boolean { return this.startMap.menu || this.startMap.refused; }
  private startPanelCalm(): boolean {
    if (this.personalQuiet || this.veraPage || this.startMap.active || this.minimised || this.saver || this.pauseOpen || this.phoneInHand || this.openSurface || !this.guideReady('start-panel')) return false;
    if (this.mode === 'signin') return true;
    return this.mode === 'board' && this.tasks().length <= 3;   // one row of tiles: the strip fits under them
  }
  /** the board's third column — where the card sits, so it never lies over a tile that exists */
  private startPanelRect(c: aero.AeroContent): { x: number; y: number; w: number } {
    const GAP = 14;
    const tileW = Math.floor((c.w - GAP * 2) / 3);
    return { x: c.x + 2 * (tileW + GAP), y: c.y + 52, w: tileW };
  }
  private drawStartPanel(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    if (!this.startPanel.open || !this.startPanelCalm()) return;
    const r = this.startPanelRect(c);
    for (const b of this.startPanel.draw(ctx, r.x, r.y, r.w)) this.rects.push({ ...b, id: 'startpanel-close' });
  }
  /** ⚑ S207 — 2016's pause ("This week", pauses.json). ⚑ S424: it is the first thing after her answer to Lambient now
   *  (`openWeek`), and the board's This week button opens it again */
  private pauseOpen = false;

  update(dt: number): void {
    // ⚑ S401 (UiB job 29 D2) — her file on the taskbar changes when something is filed (count up, lit a moment): two redraws
    if (this.fileWatch.tick(dt, 'e3')) this.bump();
    // ⚑ S369 — "This device is no longer supported. Phone disconnected." holds its reading time (was 3 s for 8 words)
    if (this.disconnectT >= 0 && this.disconnectT <= DISCONNECT_SECONDS) { this.disconnectT += dt; if (this.disconnectT > DISCONNECT_SECONDS) this.bump(); }
    if (this.guideFocus) { this.guideFocus.t += dt; if (this.guideFocus.t >= 6) { this.guideFocus = null; this.bump(); } }
    const highlights = ledger.view.highlights === true;
    if (highlights !== this.highlightPreference) {
      this.highlightPreference = highlights; this.bump(); this.phoneV++;
    }
    if (this.lambPriority && !this.personalQuiet && this.mode === 'board' && !this.veraPage) {
      // ⚑ S368 — never shorter than the reading rule (2 s + 0.4 s a word); 10 s stays the floor
      this.lambHoldT += dt; if (this.lambHoldT >= Math.max(10, readHold(this.lambLines ?? []))) { this.lambPriority = false; this.lambLines = null; this.bump(); }
    }
    this.guideWait.tick(dt, !!this.lambyGuide?.active);
    // ⚑ S428 (B3) — a line she asked Lambient for belongs to the surface she asked on: a new page, job or board drops it
    const surface = `${this.mode}|${this.openSurface?.id ?? ''}|${this.veraPage ?? ''}|${this.minimised}`;
    if (surface !== this.guideSurface) { this.guideSurface = surface; this.lambyGuide?.dropAsked(); }
    // ⚑ S327 / T06 — ONE VOICE AT A TIME. The phone may deliver only while the platform is at rest: nothing open on it,
    //   no Lambient line, no card, no guide balloon, no conducted beat, no system notice.
    // ⚑ S332 — and not in the one frame between Renata's last rule and the send page the platform is about to open
    // ⚑ S425 — and her memory page, once it is still (her Notes have come): Nuala's message lands on it, the kit may come over it
    // ⚑ S428 — a minimised window is at rest too (her phone beside it still brings its news; nothing brings the window back)
    // ⚑ S433 — and not while GracePlatform's welcome is showing her the platform (one voice at a time)
    this.phone.atRest = (this.mode === 'signin' || ((this.mode === 'board' || this.mode === 'done') && !this.veraPage && !this.openSurface
      && !(this.subComplete(SUBMISSIONS[0]) && !veraDay.distributed) && this.welcome === null))
      && !this.lambPriority && !this.pauseOpen && !this.saver && !this.startMap.active
      && !this.wickConducting && !this.deskConducting && !this.cascadeConduct && !this._systemModal
      && !voiceHeld();   // ⚑ S390 — and not while the teaching TV's conducted tape holds the floor (the phone waits, then delivers)
    // ⚑ S336 — the guide no longer holds the phone back. The full entrance walk deadlocked here: the guide balloon came
    //   up because nothing was happening, and while it was up the phone was 'not at rest', so the message that would
    //   have moved the day on never came. One voice at a time still holds: the balloon now waits while the phone
    //   speaks (see the guide's draw gate below), instead of the phone waiting for the balloon forever.
    this.lastDt = dt; this.updateConnections(); this.syncGraceLoop();
    // ⚑ S382 (UiB job 22 A5) — A MINIMISED WINDOW CAN NEVER STRAND HER. The taskbar button now puts the window down as
    //   readily as it brings it back, and while it is down nothing on the platform can reach her (the phone waits for a
    //   platform at rest). So the window comes back by itself the moment the platform brings something forward — a page,
    //   a card, the send, Malta — or after MINIMISED_RETURN_SECONDS on the bare desktop: the shift's software keeps the
    //   room. The button and the title bar's minimise work exactly as before; this only ends a wait nobody chose.
    // (⚑ S428 — the window no longer comes back by itself: S382's return after 30 s, or when the platform brought something forward,
    //  is retired. The taskbar's button and the Start map's "Take me there" bring it back. 40a59042.)
    if (this.personalDesktop && !this.phone.personalOpen) { this.personalDesktop = false; this.bump(); }
    if (this.phoneInHand || this.phone.personalSeen) {
      if (this.personalNotice) { this.personalNotice = false; this.bump(); }
      if (this.phoneInHand && this.personalDesktop) { this.personalDesktop = false; this.bump(); }
    }
    if (this.personalWasQuiet !== this.personalQuiet) { this.personalWasQuiet = this.personalQuiet; this.bump(); }
    veraDay.quiet = this.personalQuiet || this.veraPage === 'record' || (this.phoneInHand && this.phone.quietReading);
    if (this.startMap.update(dt)) this.bump();
    this.updateSaver(dt);
    this.updateGate();
    this.updatePopins(dt);
    this.updateMaltaLift();
    this.updateJobReturn(dt);
    if (this.startPanel.tick(dt, this.startPanelCalm())) this.bump();
    if (this.personalQuiet || this.veraPage || this.phoneInHand || this.startMap.active) this.boardQuietT = 0;
    else if (this.mode === 'board' && !this.openSurface) {
      this.boardQuietT += dt;
      // ⚑ S424 — the board's own lines after the first job (the Focus offer, "Apply what fits…", the "This week" card after a
      //   first job and six quiet seconds, the word of the day, the waiting lines) are retired: This week opens with the
      //   training (`openWeek`), each lesson teaches in its own band, and the next lesson is lit on the board. Removed at
      //   S424; 0b3d81ce holds the last code that said them.
    }
    this.updateWatch(dt);
    this.updateMemory(dt);   // ⚑ S425 — Act II: the memory card, the page, her Notes · ⚑ S428: each on her act (A2 rows 4–9)
    if (this.mode === 'dark') {
      const before = this.idleT;
      this.idleT += dt;
      if (e3SpinnerStep(this.idleT) !== e3SpinnerStep(before)) this.bump();
    }
    // ⚑ S428 (UiB job 38 A2, rows 9–15; HEADSET_RUN answer a: "It felt stuck") — ACT III ON HER ACTS. S368/S426's conducted Act III
    //   (Bea's news and then the review opening the group by themselves after 1.5 s of clear board, the 40 s failsafe, the tail's
    //   held seconds) is retired; 40a59042 holds it. Each step now comes as a notification on her phone, and runs when she opens
    //   the group. The phone's own clock (the news landing, the review's steps, the forwards) runs whatever she opens or plays — a
    //   job, a finished lesson, the phone game, a minimised window (`visible` only says whether its glass is the phone's, not the
    //   game's: the last of Bea's news is read on it).
    this.phone.tick(dt, !this.floppy.open);
    // ⚑ S426 (beat 11 → 12) — the news read: the kit comes (updateConnections), once (⚑ S428: no conduct to end)
    if (this.phone.newsDone && !this.kitAsked) { this.kitAsked = true; this.kitPending = true; this.kitWaitT = 0; this.bump(); }
    if (this.arrivalT >= 0) {
      this.arrivalT += dt;
      const want: Mode = this.arrivalT < this.bootSeconds ? (this.arrivalT < DARK_SECONDS ? 'dark' : 'boot')
        : this.arrivalT < this.bootSeconds + this.installSeconds ? 'install'
        : 'signin';
      const tick = Math.floor(this.arrivalT / TICK);
      if (want !== this.mode) {
        this.mode = want;
        if (want === 'boot') playOnce('boot_2016.mp3');   // S155 / R3-64: the 2016 machine coming on — no beep, a soft rising pair
        if (want === 'signin') { this.arrivalT = -1; this.armPersonalNotice(); } // the clock's work is done
        this.lastTick = tick;
        this.bump();
      } else if (tick !== this.lastTick) {
        this.lastTick = tick;
        this.bump();
      }
    }

    // the video's clock — the third and last of this screen's clocks, and the
    // only one a player starts. Same TICK quantum as the others: her hands move
    // four times a second, which is what a 2016 webcam in a dim room looked
    // like anyway. It stops itself at the end and never loops.
    if (this.playing) {
      const before = Math.floor(this.playT / TICK);
      this.playT += dt;
      if (this.playT >= this.filmSeconds()) {
        this.playT = this.filmSeconds(); this.playing = false; stopClip(this.roomTone); this.roomTone = null;
        // (⚑ S386's own cut at the film's end is retired at S425: it is met on Kindredraft's memory page, Act II)
        this.bump();
      }
      else if (Math.floor(this.playT / TICK) !== before) this.bump();
    }
    // ⚑ S386 — a cut being made in Renata's film, in front of the visitor (only while her editor is up)
    if (this.cutQueue.length) { if (this.mode === 'list' && !this.openSurface && !this.veraPage) this.tickCuts(dt); else this.snapCuts(); }

    // ⚑ the break's two clocks. The caret is the phone's; the lift is the
    // room's and the workstation's. Both stop of their own accord.
    if (this.maltaOpen) {
      this.caretT += dt;
      const on = this.replyHeld || Math.floor(this.caretT / CARET_SECONDS) % 2 === 0;
      if (on !== this.caretOn) { this.caretOn = on; this.phoneV++; }
    }
    if (this.liftT >= 0) {
      const before = Math.floor(this.liftT / TICK);
      this.liftT += dt;
      if (!this.liftFired && this.liftT >= LIFT_DELAY_SECONDS) {
        this.liftFired = true;
        this.onLight(true); // the ROOM. Nothing on the screen has changed.
      }
      if (Math.floor(this.liftT / TICK) !== before) this.bump();
      if (this.liftT >= LIFT_DELAY_SECONDS + LIFT_SECONDS) this.liftT = -1;
    }

    // ⚑ S70 — the other two screens' clocks, each bumping only its own version.
    // The thread's is discrete (an arrival lands, and that is an event); the
    // game's is the one genuine animation in the room, and it stops itself the
    // moment the sheep does. Neither can ever re-upload the workstation.
    this.comments.update(dt);
    this.floppy.update(dt);
    // S157: the open job's own clock. ⚑ S424 — Lesson 3's (Lambient answering Maureen) waits while a message on her phone is
    //   still being read: one voice at a time (Orla's invite, landing on the way back from Lesson 2, is read first)
    if (this.openSurface?.tick && this.mode === 'list' && !(this.openSurface.id === 'family' && this.phone.voiceBusy)) this.openSurface.tick(dt);
  }

  /** 0 → 1: how far the workstation's grade has warmed. Never resets once lit. */
  private get liftK(): number {
    if (!this.liftFired) return 0;
    if (this.liftT < 0) return 1;
    return Math.min(1, (this.liftT - LIFT_DELAY_SECONDS) / LIFT_SECONDS);
  }

  // ── ⚑ S424: the training ─────────────────────────────────────────────────
  /** a lesson's place in the training: lit (the next one, open), waiting (locked until the one before is done), done;
   *  'free' for a job that is not a lesson (the group's check-in, behind "The other jobs") */
  private lessonState(id: string): 'lit' | 'locked' | 'done' | 'free' {
    const i = LESSONS.indexOf(id);
    if (i < 0) return 'free';
    if (this.jobDone(id)) return 'done';
    if (i === 0 || this.lessonsFree) return 'lit';
    if (!this.jobDone(LESSONS[i - 1])) return 'locked';
    // (⚑ S428 — Lesson 2 no longer also waits for Heartwood's offer: finishing a lesson opens the next, A2 row 3)
    return 'lit';
  }
  /** the board's index of the lesson that is lit now (-1: none) */
  private litLessonIndex(): number {
    return this.tasks().findIndex((t) => this.lessonState(t.id) === 'lit');
  }
  private get trainingDone(): boolean { return LESSONS.every((id) => this.jobDone(id)); }
  /** ⚑ S438 (UiB job 41 B7) — the training is done (app.ts: 2016's Heartwood offer, if it has not come, is due again) */
  get trainingOver(): boolean { return this.trainingDone; }
  /**
   * ⚑ S438 (UiB job 41 B7; his 28 Nov run: "Heartwood never came") — THE NEXT REST after the training, for the Heartwood offer that did
   * not come after step 2: the board in front of her with nothing over it (no card of the chain's, no page, no job), nothing of the
   * phone's speaking or being read (`tvMomentFree`), and the update not yet asked for. The memory card waits while the offer is up.
   */
  get heartwoodRest(): boolean {
    return this.trainingDone && this.tvMomentFree && !this.memoryCard && !this.memoryDue && !this.updateReady && !this.guideSilent
      && (this.memoryStage === 'idle' || this.memoryStage === 'done');   // never beside her Notes (S434: Lambient says nothing there)
  }
  /** THIS WEEK, opened: first after her answer to Lambient, or again from the board's button */
  private openWeek(): void { this.pauseOpen = true; this.weekFromWelcome = false; this.bump(); }
  /** This week's Begin: the card goes and the lit lesson opens (if none is lit, the card only closes) */
  private beginLesson(): void {
    this.pauseOpen = false; this.weekFromWelcome = false;
    const i = this.litLessonIndex();
    if (i >= 0) this.openTask(i); else this.bump();
  }
  /* (⚑ S428 — S424's `updateHeartwood`, the 30 s failsafe that lit Lesson 2 when Heartwood's offer had not settled, is retired with
   *  that wait: 40a59042.) */
  /** ⚑ S428 — Lesson 2 (the places list) has been opened: Lamby's Heartwood offer, which "goes with this lesson", is not made after
   *  it (app.ts, the 2016 set's `due`) */
  placesOpened = false;
  /**
   * ⚑ S424 (16-6, his 20 Nov: "instead of just us playing, the system is the Lambian teaching us how to correct the
   * content"; storyboard beat 2) — LESSON 1'S EXAMPLE. ⚑ S438 (UiB job 41 B4; his 28 Nov run, call 1: "I think we need to be the one
   * to press it. Either we're showcasing an example and we see an image of it, and then we replicate it") — Renata's editor opens on
   * the first rule, Soften the term; Lambient rings its Apply and says, on the rule's band, in its own voice, "Like this: press Apply."
   * (`show`), and waits for HER press: nothing here has a clock, and Lambient never presses for her (S424's own cut, `lambientFirstCut`,
   * is retired). Her Apply makes the cut in front of her — the word selected, struck, "same-sex attracted" typed in (S386's cut) — and
   * while the word changes the band says the rule's teaching line, held for its reading time; then the band moves to the next rule,
   * hers. The cut is tagged "applied by you · as shown" and filed as hers, Lambient showing how. Her Skip is a refusal like any of Renata's
   * (the shift's ladder); leaving the editor before her press puts the lesson back to its start.
   */
  private updateWatch(dt: number): void {
    const editorUp = this.mode === 'list' && !this.openSurface && !this.veraPage && this.renataOpen() && !this.storyDone;
    if (!this.watch) {
      if (editorUp && !this.watchDone && !this.decisions.has(LESSON_FIRST)) { this.watch = { phase: 'show', teachT: 0 }; this.bump(); }
      return;
    }
    if (!editorUp) {
      if (this.decisions.has(LESSON_FIRST)) this.watchDone = true;
      this.watch = null; this.bump(); return;
    }
    if (this.pauseOpen || this.minimised) return;
    const w = this.watch, first = CORRECTIONS.get(LESSON_FIRST)!;
    if (w.phase === 'show') return;   // her press moves it on (decide)
    if (w.phase === 'cut') {
      if (this.cutNow()?.phase !== 'mark') w.teachT += dt;   // the teaching line is up from the change on
      if (!this.cutQueue.length) { w.phase = 'teach'; this.bump(); }
      return;
    }
    w.teachT += dt;
    if (w.teachT >= Math.max(4, readHold(first.teach ?? ''))) { this.watch = null; this.watchDone = true; this.bump(); }
  }
  /* (⚑ S438 — S424's `lambientFirstCut`, Lambient applying the lesson's first rule itself, is retired: she presses it; 3a96a24b.) */
  /** review aids: the cut being made finished at once and the example over (the debug jumps that apply rules in a loop) */
  private finishWatch(): void {
    this.snapCuts(); this.watch = null; this.watchDone = this.decisions.has(LESSON_FIRST);
  }

  // ── the list ─────────────────────────────────────────────────────────────
  private bump(): void { this.ownVersion++; }
  /** ⚑ S401 (UiB job 29 D2) — Vera's file: its count and its light (src/witness/fileItem.ts) */
  private readonly fileWatch = new FileWatch();
  /**
   * ⚑ S401 (UiB job 29 D2; his 16 Nov, B8: "make the 'your file' on the computer more present of the system tracking
   * you") — MY ACCOUNT · ACTIVITY, OUT OF THE START MENU. Her record was a Start-menu row nobody had to see; it is the
   * account chip in GracePlatform's own title bar now (where a 2016 platform kept the signed-in user), right of the
   * window's title, always in view once she is signed in: her avatar, the words, and the number of things the platform
   * has filed on her, which goes up while she works and lights for a moment, silently. A press opens Your record
   * (S145/S149: hers only), over whatever is up; Back returns there. Reading it is optional. The taskbar had no room:
   * GracePlatform's button, Lambient's tray and the clock fill the platform's width beside the Handset Window.
   */
  private drawAccountChip(ctx: CanvasRenderingContext2D, title: string, minX: number): void {
    // ⚑ S410 (his 21 Nov "yes": the file items of 2003–2026 stop lighting too, as 97-6 did for 1997's tray) — it counts, quietly; it never lights
    const full = mirrorCopy.account, short = full.split(' · ')[0], n = String(this.fileWatch.count), lit = false;
    setFont(ctx, 12);
    const titleEnd = 9 + Math.ceil(ctx.measureText(title).width) + 14;
    setFont(ctx, 10);
    const nw = Math.ceil(ctx.measureText(n).width) + 10;
    const widthFor = (label: string): number => 6 + 12 + 6 + (label ? Math.ceil(ctx.measureText(label).width) + 6 : 0) + nw + 4;
    const room = minX - 10 - titleEnd;
    const label = widthFor(full) <= room ? full : widthFor(short) <= room ? short : '';
    const w = widthFor(label), x = minX - 10 - w, y = 3, h = 16;
    px(ctx, x, y, w, h, lit ? ERA3.white : ERA3.accentHi);
    // her avatar: a head and shoulders in two flat blocks, the platform's profile mark
    px(ctx, x + 6, y + 2, 12, 12, lit ? ERA3.accent : ERA3.white);
    px(ctx, x + 9, y + 3, 6, 5, lit ? ERA3.white : ERA3.accentHi);
    px(ctx, x + 8, y + 9, 8, 4, lit ? ERA3.white : ERA3.accentHi);
    setFont(ctx, 10); ctx.fillStyle = lit ? ERA3.accent : ERA3.white;
    if (label) ctx.fillText(label, x + 24, y + 3);
    const cx = x + w - 4 - nw;
    px(ctx, cx, y + 2, nw, 12, lit ? ERA3.accent : ERA3.white);
    ctx.fillStyle = lit ? ERA3.white : ERA3.accent;
    ctx.fillText(n, cx + 5, y + 3);
    this.rects.push({ x, y, w, h, id: 'account-activity' });
  }

  /** ⚑ S362 / H41 + H42b — the board's two pop-ins keep their own clocks: the kit's URGENT card (flashes twice a second; the
   *  platform opens the kit itself if it is left) and Kindredraft's draft (types itself in). Both redraw only when they change. */
  private updatePopins(dt: number): void {
    // ⚑ S425 — the kit's pop-in may also come over her memory page, once that page is still (beat 10 done: "the evening still comes")
    const onBoard = this.mode === 'board' && !this.openSurface && !this.veraPage && !this.minimised;
    if (this.kitPopin && onBoard) {
      // ⚑ S428 — it flashes until she opens it (still under reduced motion); it no longer opens the kit itself (KIT_POPIN_AUTO retired)
      const b = Math.floor(this.kitPopinT * 2); this.kitPopinT += dt;
      if (!reducedMotion() && b !== Math.floor(this.kitPopinT * 2)) this.bump();
    }
  }
  /** ⚑ S399 (job 29 B1: "Malta and the light lifting" is a kept beat) — THE LIFT, re-attached. Its only call on a visitor's path
   *  went with phoneE3's `showCard` on 7 Nov (fcc2bf5c), so since then the room lifted only by debug beat. It answers the law again
   *  as S64 had it, on the news link (Bea's second message), whichever way she reads it: the beat holds LIFT_DELAY_SECONDS, then
   *  the room's light lifts. ⚑ S426 (beat 11: "The room's light lifts once the card lands (as built)") — kept; S362/S368's
   *  PRIORITY ALERT that came after it ("We need to intervene immediately. Maiden-to-be is discussing the Malta vote.", with its
   *  chime, holding the news) is retired, storyboard beat 13: 17847974 holds `updateMaltaAlert`'s alert and `drawMaltaAlert`. */
  private updateMaltaLift(): void {
    if (!this.liftFired && this.liftT < 0 && this.phone.newsLanded >= MALTA_LIFT_AFTER) { this.liftT = 0; this.bump(); }
  }
  /**
   * ⚑ S368 / F01·F11 — the conducted thread itself (was inline in the kit's Close): the news begins on her phone, the Handset
   * Window shows the group, Lambient says nothing while it runs (the group is felt). Called once the board is clear.
   * ⚑ S426 (UiB job 35 Part D, Act III beat 11, ⟨felt⟩; his 20 Nov 16-16; his call 8, the kit after the news) — BEA'S NEWS COMES
   * FIRST, after Nuala's message: the group is put on the Handset Window, in its own column (⚑ S426e: never wide), and
   * the thread keeps every message while it speaks (phoneE3). If her memory page is still open, the evening closes it (it would
   * otherwise come back under the group's window). Once the news has been read the window goes back and the kit comes.
   */
  /* (⚑ S428 — `beginMaltaConduct`'s body — closing her memory page, closing the game, opening the group on the Handset Window by
   *  itself — is retired: 40a59042. Bea's news comes as the group's notification (phoneE3 `noticeNews`, updateMemory) and runs when
   *  she opens the group.) */
  /**
   * ⚑ S426 (Act III beat 13; his 20 Nov 16-17: "the removal should be seen happening") — THE REVIEW, once the kit is closed and the
   * board is clear: the group is put on the Handset Window again, and the platform reviews it in the chat (phoneE3 `startReview`: its bar, each Malta
   * message outlined, "removing…", greyed and folded; then the forwards, faster than it can follow — beat 14). Lambient says
   * nothing. (S332's PRIORITY ALERT, the takeover's alert and the Review page on the board are retired: 17847974.)
   */
  /* (⚑ S428 — `beginReview`'s body — closing the game and opening the group by itself once the board was clear — is retired:
   *  40a59042. Leaving the kit puts the group's notification on her phone (phoneE3 `noticeReview`); the review runs when she opens the
   *  group (phoneE3 `openGroup` → `startReview`), and nothing she opens or plays pauses it.) */
  private openKit(): void {
    // ⚑ S425 — opened over her still memory page: that page is closed by it (the evening came while she was there)
    if (this.veraPage === 'record') { veraDay.recordClosed = true; veraDay.quiet = false; this.phone.bannersHidden = false; }
    this.kitPopin = false; this.veraPage = 'kit'; this.bump();
  }

  /** ⚑ S332 — the connections, watched each frame (cheap: four booleans): a finished job earns its message; the places
   *  list also arms the Wick card's BANNED stamp; all four finished open the offer of her own record (once the phone
   *  is quiet); ⚑ S426: Bea's news read brings the campaign kit. */
  private updateConnections(): void {
    for (const id of FOUR_JOBS) {
      if (this.earnedJobs.has(id) || !this.jobDone(id)) continue;
      this.earnedJobs.add(id);
      if (!ledger.records.includes('e3-job:' + id)) ledger.records.push('e3-job:' + id);
      const ev = JOB_EVENTS.find(([j]) => j === id)?.[1];
      if (ev) this.earn(ev);
      if (id === 'places') this.wickBanPending = true;
      this.bump();
    }
    if (this.fourJobsDone && !ledger.records.includes('e3-jobs-done')) ledger.records.push('e3-jobs-done');
    // ⚑ S425 (storyboard beat 8) — Kindredraft's memory card, over the board. ⚑ S428 (UiB job 38 A2 row 4): it comes when she is on
    //   the board with the training done AND Mam's message opened and read (its reading time from when she opened it: phoneE3
    //   `readDone`), the phone quiet. Once; after Not now it comes back the next time she returns to the board (`updateMemory`).
    //   (S336's 12 s failsafe, `offerWaitT`, is retired: the card waits on her act, and every gate here is hers or a reading time.
    //   40a59042 holds it.)
    // ⚑ S438 (B7) — and not while Heartwood's offer is up (one voice at a time: it may come at the training's first rest; it lets go by itself)
    const offerUp = !!this.lambyGuide?.active && this.lambyGuide.view.rung === 'tvcall';
    if (this.memoryDue && this.boardPlain && this.phone.queued === 0 && !this.phone.voiceBusy && !offerUp) { this.memoryCard = 'offer'; this.bump(); }
    if (this.kitPending) { this.kitWaitT += this.lastDt; if (this.kitWaitT > 10 && !this.kitWarned && this.boardPlain) { this.kitWarned = true;
      console.warn('[e3] kit waiting ' + JSON.stringify({ wickConducting: this.wickConducting, phone: this.phone.debugState() })); } }
    // ⚑ S386 (job 24 A1) — S382's mug moment removed: her message read, the kit comes (the notebook in her hand still holds it)
    // ⚑ S426 (beat 12; his call 8) — the kit comes after Bea's news: the news read and the group back in its column, the board at rest
    // ⚑ S428 (row 11) — she has read the last of Bea's messages (phoneE3 'read'); it pops in when she is on the board
    if (this.kitPending && this.phone.newsDone && !this.phone.voiceBusy && this.phone.atRest && !this.minimised && !this.wickConducting && !this.deskConducting) {
      // ⚑ S362 / H41 (his headset, 10 Nov, 21:11: the campaign kit "should arrive as a pop-in marked urgent") — it pops in, in the
      //   platform's own voice, and opens from there; it no longer takes the whole screen by itself
      this.kitPending = false; this.mode = 'board'; this.kitPopin = true; this.kitPopinT = 0; playOnce('lambient_chime.mp3'); this.bump();
    }
    // (⚑ S426 — S332's Review page on the board while the platform removed the news, `removalsShown`, is retired: the removal is
    //  seen in the chat, phoneE3; 17847974)
  }

  /**
   * ⚑ S428 (UiB job 38 A2 + B4; his 26 Nov: "think of cadency of actions, ifttt - if this than that"; HEADSET_RUN finding 40) — 2016'S
   * CHAIN, NAMED. From the end of the training to the update, the step she is on, in plain words (e3_mirror.json `chain`): what the
   * Start map's Now says (never a beat she cannot see happening), what Lambient's taskbar button answers (`lambient`: on a step that is
   * on her phone, one line that never speaks about a person's words), and the one press "Take me there" makes for her (`take`): the
   * press her own would be — the notification, the thread, the board, the kit. Null before the training is done (the map's own beats
   * say where she is) and once the update has been asked for. Read only: deriving it changes nothing.
   */
  get chainState(): { step: string; label: string; hint: string; lambient: string; take: string | null; ring: string[] } | null {
    if (!this.fourJobsDone || !['board', 'done', 'list'].includes(this.mode) || this.phone.endAnswered) return null;
    const p = this.phone, glass = (screen: string): boolean => p.screenNow === screen && !this.floppy.open;
    const C = CHAIN as Record<string, { label: string; hint: string }>;
    // ⚑ S434 (UiB job 40 Part B item 2) — at her Notes (their notification, the Notes open) Lambient's asked line is `lambientNotes`:
    //   it says nothing of her phone or her Notes (they are hers; GracePlatform never sees them), where `lambientPhone` pointed her there
    // ⚑ S438 (UiB job 41 B8b) — at the end Lambient's answer is `lambientEnd`: close the group (its ‹, rung); never the forward
    const at = (key: string, take: string | null, onPhone: boolean): { step: string; label: string; hint: string; lambient: string; take: string | null; ring: string[] } =>
      ({ step: key, label: C[key].label, hint: C[key].hint, lambient: key === 'notesNotice' || key === 'notes' ? CHAIN.lambientNotes : key === 'end' ? CHAIN.lambientEnd : onPhone ? CHAIN.lambientPhone : C[key].hint,
        take, ring: this.chainRing(key, take) });
    const offBoard = !this.boardPlainBut();
    const stage = p.stageNow;
    if (stage === 'after') return at('end', glass('group') ? null : 'group', true);
    if (stage === 'takeover') return at('removal', glass('group') ? null : 'group', true);
    if (p.noticeId === 'review') return at('review', 'notice', true);
    if (this.veraPage === 'kit') return at('kitOpen', null, false);
    if (this.kitPopin) return offBoard ? at('kitBack', 'board', false) : at('kit', 'kit', false);
    if (this.kitPending) return at('kitBack', 'board', false);
    if (stage === 'news' || stage === 'read') return p.newsWaiting ? at('bea', 'notice', true) : at('news', glass('group') ? null : 'group', true);
    if (this.memoryStage === 'lock' || this.memoryStage === 'done') {
      if (!p.delivered('nuala') && p.queued > 0 && !p.atRest) return at('held', 'board', false);
      const reading = glass('evening') && p.readFor('nuala') >= 0;
      return at('nuala', p.delivered('nuala') && !reading ? 'evening:' + NUALA_FROM : null, true);
    }
    if (this.memoryStage === 'notes') return at('notes', glass('notes') ? null : 'notes', true);
    if (this.memoryStage === 'notice') return at('notesNotice', 'notice', true);
    if (this.veraPage === 'record') return at('page', null, false);   // ⚑ S439: one page (S434's `pageOwn`, the turned page, retired)
    if (this.memoryCard) return at('card', offBoard ? 'board' : null, false);
    if (this.memoryDeclined && !veraDay.recordOpened) return at('again', 'again', false);
    if (this.memoryDue) return at('card', 'board', false);
    if (!p.readDone('decision')) {
      if (!p.delivered('decision') && p.queued > 0 && !p.atRest) return at('held', 'board', false);
      const reading = glass('evening') && p.readFor('decision') >= 0;
      return at('mam', p.delivered('decision') && !reading ? 'evening:' + MAM_FROM : null, true);
    }
    return null;
  }
  /**
   * ⚑ S438 (UiB job 41 B8b, B10; his 28 Nov run: "it didn't show me what I need to press", and at the end "now it's stuck") — THE PRESS ON
   * HER PHONE THE CHAIN WAITS FOR, as the Handset Window shows it now: what Lambient's Show me (and its asked answer at the end) rings.
   * In order, the first one drawn is rung: for a message (Mam's, Nuala's) its banner if the banner on the glass is from her, its card on
   * the lock screen, its row in Messages, ‹ out of another thread, Messages on the home screen, Unlock; the group's notification; the
   * group; at the end, the group's ‹ (closing it is what the platform wants; the forward stays hers). Nothing while she is already
   * there (`take` null), and never her Notes.
   */
  private chainRing(key: string, take: string | null): string[] {
    const p = this.phone;
    const msg = (who: string): string[] => [...(p.bannerFrom === who ? ['mirror:evening-banner'] : []), `mirror:lock-card:${who}`, `mirror:evening:${who}`,
      ...(p.threadFrom && p.threadFrom !== who ? ['mirror:back'] : []), 'mirror:inbox', 'mirror:unlock'];
    if (key === 'end') return p.screenNow === 'group' ? ['mirror:back'] : ['mirror:group', 'mirror:back', 'mirror:inbox', 'mirror:unlock'];
    if (!take) return [];
    if (key === 'mam') return msg(MAM_FROM);
    if (key === 'nuala') return msg(NUALA_FROM);
    if (key === 'bea' || key === 'review') return ['mirror:evening-banner', 'mirror:lock-notice'];
    if (key === 'news' || key === 'removal') return ['mirror:group', 'mirror:back', 'mirror:inbox', 'mirror:unlock'];
    return [];
  }
  /** ⚑ S429 (UiB job 38 F2; the headset run's frame: on Lesson 2's page Lambient's button said "Lesson 2 opens once Lesson 1 is
   *  done…", the board's hint) — during the training, what Lambient's button answers on a lesson's own page: that page's line, or
   *  "done" on a finished lesson's page. Null on the board and once the chain names the step (its line is said everywhere). */
  get guidePageLine(): string | null {
    if (this.welcome !== null) return training.asked;   // ⚑ S433 — asked during the welcome: one line about the welcome
    if (this.mode !== 'list' || this.chainState) return null;
    const id = this.openSurface?.id ?? 'testimony';   // the list without a mounted job is Lesson 1's editor
    const G = (mirrorCopy as unknown as { guidePage: Record<string, string> }).guidePage;
    if (this.jobDone(id)) return G.done;
    return G[id] ?? null;
  }
  /** the board in front of her, ignoring the two cards the chain itself puts there (the memory card, the kit's pop-in) */
  private boardPlainBut(): boolean {
    return (this.mode === 'board' || this.mode === 'done') && !this.veraPage && !this.openSurface && !this.pauseOpen && !this.minimised && !this.saver;
  }
  /** ⚑ S428 (B4) — "Take me there": the press her own would be, for the step she is on (`chainState.take`). It never presses an answer
   *  for her (Look back, Approve, Forward): only the way to the thing that waits. */
  takeMeThere(): void {
    const t = this.chainState?.take;
    if (!t) return;
    if (t === 'board' || t === 'kit' || t === 'again') {
      this.minimised = false; this.pauseOpen = false; this.startPanel.close();
      if (this.mode === 'list') { this.storyDone = false; this.backToBoard(); }
      if (t === 'kit' && this.kitPopin) this.openKit();
      if (t === 'again' && this.memoryDeclined && !this.memoryCard && !veraDay.recordOpened) { this.memoryCard = 'again'; this.memoryLeft = false; }
    } else {
      if (this.floppy.open) this.floppy.closeGame();
      if (t === 'notice') this.phone.pressNotice(); else this.phone.pressControl(t);
      this.mirrorReading = true; this.phoneV++;
    }
    this.bump();
  }

  /** ⚑ S208 / A2 (REVIEW_ROUND_5, ERA16-01) — ANY finished job moves the day on, not only the testimony: the board
   *  says "Start anywhere", so the phone lights after whichever job she finishes first. And A7 (ERA16-04) — capture
   *  either way: if she finishes another job after the phone lit without opening Bea's link, the phone's own
   *  "ignored" card comes (phoneE3.onWorkDone). Her next action triggers it, never a clock. */
  private updateGate(): void {
    if (this.mode !== 'board' && this.mode !== 'done' || this.veraPage) return;
    const wd = this.workDone();
    // A completed piece of work opens the pipeline before Malta, in either cut.
    // ⚑ S403 — in the default visit the pipeline is the editor's own "Send to all four": if her story is done and unsent and
    //   she is on the board anyway, the platform takes her back to the editor's last screen, where the send is (the page is
    //   ?cut=full's only)
    if (this.subComplete(SUBMISSIONS[0]) && !veraDay.distributed) {
      if (this.sendInEditor) { this.reopenRenataDone(); return; }
      this.veraPage = 'send'; this.bump(); return;
    }
    if (veraDay.recordClosed && !veraDay.kitClosed) return;

    if (!this.maltaArrived) {
      if (wd >= 1 && !ledger.records.includes('e3-job-done')) ledger.records.push('e3-job-done');
      if (veraDay.kitClosed) {
        if (!ledger.records.includes('e3-two-jobs')) ledger.records.push('e3-two-jobs');
        this.armMalta();
      }
    } else if (this.maltaWork >= 0 && wd > this.maltaWork) { this.maltaWork = -1; this.phone.onWorkDone(); this.phoneV++; this.bump(); }
    this.updateOffer(wd);
    // ⚑ S227 — the day is done only when the whole roster is, not the tiles that happen to be on the board
    if (this.rosterComplete() && !ledger.records.includes('e3-day-done')) ledger.records.push('e3-day-done');
  }

  /** ⚑ S227 — THE PLATFORM OFFERS ITS NEXT TOOL (VERA_OPTIONS §2c; his: "the system asks for the update, and the player
   *  confirms"). A finished piece of work, seen on her return to the board, makes the next tool available — except on
   *  the return where the phone lit (the phone's turn is the era's), and never while the phone is in her hand or a
   *  card is on its glass (it waits for her to put it down). One offer at a time; it never expires. And a board with
   *  every tile grey offers the next tool rather than sitting grey (once the phone is past Bea's first card, if the
   *  last unit was the one that lit it). Nothing here files. */
  private updateOffer(wd: number): void {
    if (this.offer) return;
    const next = this.pendingTools()[0];
    if (!next) { this.offerWork = wd; return; }
    const blocked = this.phoneInHand || this.phone.cardOpen;
    if (wd > this.offerWork) {
      const phoneTurn = this.maltaAt >= 0 && this.offerWork < this.maltaAt && wd <= this.maltaAt;
      if (phoneTurn) { this.offerWork = wd; return; }
      if (blocked || !this.guideReady('tool-offer')) return;
      this.offerWork = wd;
      this.offer = next;
      this.bump();
      return;
    }
    const allGrey = this.tasks().every((t) => this.taskComplete(t));
    if (allGrey && !blocked && (wd !== this.maltaAt || this.phone.pastFirst) && this.guideReady('tool-offer')) { this.offer = next; this.bump(); }
  }

  /** she pressed Install: the tile is appended to the board (nothing already there moves) and that is all */
  private installOffer(): void {
    if (!this.offer) return;
    this.guideWait.cancel('tool-offer');
    this.unlockedIds().push(this.offer.id);
    this.offer = null;
    if (this.mode === 'done') this.mode = 'board';
    this.bump();
  }

  /** ⚑ S219 / W1-E3 (his walkthrough: "finishing a card should return you to the Today panel") — a job worked to its end
   *  returns to the board by itself, after a short hold so its last state can be read. Only a finishing that happens
   *  WHILE the job is open counts: a finished job she reopens to look at stays open, and so do the record (a reading
   *  surface, never "worked") and anything opened from the chip (Back owns that road). A story that is not the last
   *  keeps its Next story / Back pair — the job is not finished. */
  private updateJobReturn(dt: number): void {
    if (this.veraPage || this.mode !== 'list' || this.chipReturn || this.openSurface?.id === 'record') { this.doneKey = null; this.doneT = -1; return; }
    const key = this.openSurface ? this.openSurface.id : 'testimony';
    const done = this.openSurface
      ? this.openSurface.complete()
      : this.storyDone && SUBMISSIONS.every(sb => this.subComplete(sb));
    if (this.doneKey !== key) { this.doneKey = key; this.doneAtOpen = done; this.doneT = -1; return; }
    if (!done || this.doneAtOpen || this.minimised || this.pauseOpen) { if (!done) this.doneT = -1; return; }
    this.doneT = this.doneT < 0 ? 0 : this.doneT + dt;

  }

  /** ⚑ S208 — the lock screen (screensaver.ts 'lock'): only on the board, nothing open, no card up, nothing playing;
   *  anything that opens or plays wakes it. The corrections counter starts from the board's open jobs. */
  private updateSaver(dt: number): void {
    const quiet = this.mode === 'board' && !this.veraPage && !this.openSurface && !this.pauseOpen && !this.minimised && !anythingPlaying(this.graceLoop) && !this.lambyGuide?.active
      && this.welcome === null;   // ⚑ S433 — the welcome's card is up: the machine is not resting
    if (!this.saver) {
      if (quiet && this.boardQuietT > SAVER_SECONDS) {
        this.saver = new Screensaver('lock', 2016).rotate('e3');
        this.saver.waitingFrom = Math.max(1, this.tasks().filter((t) => !this.taskComplete(t)).length);   // S227: what is on the board
        this.saver.clock = this.clockText();
        this.bump();
      }
      return;
    }
    // ⚑ S369 / F21 (UiB job 16) — once asleep it stays asleep until something real happens on the board (a press wakes it, a
    //   page or job opens). It used to wake whenever any sound played or the guide stirred, so in 2026 — every one of 2026's
    //   sounds — Vera's old workstation flickered between "Today" and "Every heart can be restored." every 0.5–4.7 s.
    const settled = this.mode === 'board' && !this.veraPage && !this.openSurface && !this.pauseOpen && !this.minimised;
    if (!settled) { this.saver = null; this.bump(); return; }
    this.saver.clock = this.clockText();
    if (this.saver.update(dt)) this.bump();
  }

  private submission(): SubmissionDef | undefined { return SUBMISSIONS[this.subIdx]; }

  private items(sub: SubmissionDef): CorrectionDef[] {
    return sub.corrections.map(id => CORRECTIONS.get(id)).filter((c): c is CorrectionDef => !!c);
  }

  /** the first undecided correction on this submission — "the current item" */
  private current(): CorrectionDef | undefined {
    const sub = this.submission();
    if (!sub) return undefined;
    return this.items(sub).find(c => !this.decisions.has(c.id));
  }

  /**
   * ⚑ WHAT A CORRECTION ACTUALLY DOES — the thing the first build of this
   * screen was missing, and the reason the mechanic did not read: applying a
   * correction has to CHANGE HER WORDS, in front of you, or "apply" is just a
   * button that greys out a row.
   *
   * Her text becomes a list of runs. `kept` is what she wrote and still says;
   * `cut` is what a correction removed; `added` is what a correction put in
   * her mouth; `marked` is the forty seconds selected for the conference
   * audio. **Corrections with no `edit` do not touch her words at all** —
   * routing her for mentorship changes nothing on the page, which is exactly
   * why it is the one that matters.
   *
   * `tracked` decides which of the two truths is drawn:
   *   true  (the LAPTOP) — tracked changes: the cut sentence is still there,
   *         struck through and grey, so the player can always see what was
   *         taken and by which rule.
   *   false (the TABLET) — the published result: the cuts are simply gone, the
   *         replacement reads as if it were always the word she used, and the
   *         reader has no way of knowing. No single edit was a lie.
   */
  private runs(sub: SubmissionDef, tracked: boolean): TextRun[] {
    let runs: TextRun[] = [{ text: sub.text, state: 'kept' }];
    for (const c of this.items(sub)) {
      if (this.decisions.get(c.id) !== 'applied' || !c.edit) continue;
      const e = c.edit;
      if (e.kind === 'append' && e.text) { runs.push({ text: ' ' + e.text, state: 'added' }); continue; }
      if (!e.find) continue;
      const next: TextRun[] = [];
      for (const run of runs) {
        const at = run.state === 'kept' ? run.text.indexOf(e.find) : -1;
        if (at < 0) { next.push(run); continue; }
        const before = run.text.slice(0, at);
        const after = run.text.slice(at + e.find.length);
        if (before) next.push({ text: before, state: 'kept' });
        if (e.kind === 'mark') next.push({ text: e.find, state: 'marked' });
        else if (tracked) {
          next.push({ text: e.find, state: 'cut' });
          if (e.kind === 'replace' && e.with) next.push({ text: ' ' + e.with, state: 'added' });
        } else if (e.kind === 'replace' && e.with) {
          next.push({ text: e.with, state: 'kept' });
        }
        if (after) next.push({ text: after, state: 'kept' });
      }
      runs = next;
    }
    return runs;
  }

  /** word-wrap ACROSS runs, so a struck-through sentence can break over lines
   *  without losing which run each word belongs to */
  private wrapRuns(ctx: CanvasRenderingContext2D, runs: TextRun[], maxW: number): TextRun[][] {
    const lines: TextRun[][] = [];
    let line: TextRun[] = [];
    let w = 0;
    for (const run of runs) {
      for (const word of run.text.split(' ')) {
        if (!word) continue;
        // S208 / A20 (ERA16-13) — punctuation that begins a run ("," after a struck word) joins without a space
        const glue = /^[,.;:!?)]/.test(word) ? '' : ' ';
        const piece = line.length ? glue + word : word;
        const pw = ctx.measureText(piece).width;
        if (line.length && w + pw > maxW) { lines.push(line); line = []; w = 0; }
        const t = line.length ? glue + word : word;
        const last = line[line.length - 1];
        if (last && last.state === run.state) last.text += t;
        else line.push({ text: t, state: run.state });
        w += ctx.measureText(t).width;
      }
    }
    if (line.length) lines.push(line);
    return lines;
  }

  /** the marks the applied corrections have left ON the person */
  private chipsFor(sub: SubmissionDef): { chips: string[]; partner?: { name: string; note: string } } {
    const chips: string[] = [];
    let partner: { name: string; note: string } | undefined;
    for (const c of this.items(sub)) {
      if (this.decisions.get(c.id) !== 'applied') continue;
      if (c.chip) chips.push(c.chip);
      if (c.partner) partner = c.partner;
    }
    return partner ? { chips, partner } : { chips };
  }

  /** has the house look been applied to this submission's picture? */
  private graded(sub: SubmissionDef): boolean {
    return this.items(sub).some(c => c.grade && this.decisions.get(c.id) === 'applied');
  }
  /** S154 — has the design figure been applied over her diagram? */
  private figured(sub: SubmissionDef): boolean {
    return this.items(sub).some(c => c.figure && this.decisions.get(c.id) === 'applied');
  }

  /** press the picture. It plays, or it stops. That is the entire contract:
   *  nothing asks for it, nothing waits for it, nothing is unlocked by it, and
   *  ⚑ NOTHING IS FILED — the apparatus did not ask you to watch her. */
  private filmSeconds(): number {
    const [m, sec] = (this.submission()?.video?.duration ?? '0:24').split(':').map(Number);
    const whole = m * 60 + sec;
    // ⚑ S386 — Renata's film is shorter once the minute is cut from it (0:40 → 0:20)
    if (this.renataOpen() && this.cutValue('minute') >= 1) { const [a, b] = this.minuteSpan(); return whole - (b - a); }
    return whole;
  }

  // ── ⚑ S386: Renata's film, cut in front of the visitor ─────────────────────
  /** Renata's story, when it is the one open in the editor and carries the new film */
  private renataOpen(): boolean { const sub = this.submission(); return !!sub && sub.id === 1 && !!sub.video?.cues; }
  private renataVideo(): NonNullable<SubmissionDef['video']> { return SUBMISSIONS[0].video!; }
  /** has a correction that makes this cut been applied (by Vera, by Lambient or by an administrator)? */
  private cutApplied(kind: CutKind): boolean {
    return this.items(SUBMISSIONS[0]).some(c => c.film?.includes(kind) && this.decisions.get(c.id) === 'applied');
  }
  /** 0 (not made) → 1 (made): a cut waiting in the queue is 0, the one being made is its progress */
  private cutValue(kind: CutKind): number {
    if (!this.cutApplied(kind)) return 0;
    const i = this.cutQueue.findIndex(q => q.kind === kind);
    if (i < 0) return 1;
    if (i > 0) return 0;
    const S = CUT_STEP[kind];
    return Math.max(0, Math.min(1, (this.cutT - S.mark) / S.change));
  }
  /** the cut being made now, and where in it: 'mark' (selected, named), 'change' (being made), 'hold' (made, seen) */
  private cutNow(): { kind: CutKind; phase: 'mark' | 'change' | 'hold'; p: number; item: CorrectionDef } | null {
    const q = this.cutQueue[0];
    if (!q) return null;
    const S = CUT_STEP[q.kind];
    const phase = this.cutT < S.mark ? 'mark' : this.cutT < S.mark + S.change ? 'change' : 'hold';
    return { kind: q.kind, phase, p: this.cutValue(q.kind), item: q.item };
  }
  /** the minute they laughed, in film seconds as sent: the subtitles that make up the sentence the 'minute' cut takes */
  private minuteSpan(): [number, number] {
    const v = this.renataVideo(), find = this.items(SUBMISSIONS[0]).find(c => c.film?.includes('minute'))?.edit?.find ?? '';
    const cues = (v.cues ?? []).filter(c => find.includes(c.text));
    return cues.length ? [Math.min(...cues.map(c => c.from)), Math.max(...cues.map(c => c.to))] : [0, 0];
  }
  /** the current timeline (0:40, then 0:20 once the minute is gone) → film seconds as sent, and back */
  private curToSent(t: number): number { if (this.cutValue('minute') < 1) return t; const [a, b] = this.minuteSpan(); return t < a ? t : t + (b - a); }
  private sentToCur(t: number): number { if (this.cutValue('minute') < 1) return t; const [a, b] = this.minuteSpan(); return t < a ? t : t >= b ? t - (b - a) : a; }
  /** where the film is, in film seconds as sent — held on the moment each cut needs while it is being made */
  private filmSentT(): number {
    const now = this.cutNow();
    if (!now) return this.curToSent(this.playT);
    if (now.kind === 'term') { const cue = this.termCue(); return cue ? cue.from + 1.25 : 1.25; }
    if (now.kind === 'minute') {
      const [a, b] = this.minuteSpan();
      if (now.phase === 'mark') return a - 1;
      const k = this.minuteChange();
      return k < 0.35 ? a - 1 + k / 0.35 : b;   // it plays up to the cut, and jumps it
    }
    return 6;   // the other hand on hers, both mugs, the photograph: all in the picture
  }
  /** the minute's change, 0 → 1 (approach 0–.35, the jump at .35, the timeline closing .6–1) */
  private minuteChange(): number { const now = this.cutNow(); return now?.kind === 'minute' ? now.p : 1; }
  /** the subtitle that holds the word the 'term' cut softens */
  private termCue(): { from: number; to: number; text: string } | undefined {
    const find = this.items(SUBMISSIONS[0]).find(c => c.film?.includes('term'))?.edit?.find ?? '';
    return (this.renataVideo().cues ?? []).find(c => find && c.text.includes(find));
  }
  /** the frame the film shows now */
  private filmFrame(): FilmFrame {
    const hp = this.cutValue('hand');
    return { t: this.filmSentT(), hand: Math.min(1, hp / 0.6), crop: Math.max(0, (hp - 0.6) / 0.4), mug: this.cutValue('mug'), photo: this.cutValue('photo') };
  }
  /** the corrections an Apply has just made: their cuts are queued and made one by one; the film waits for them */
  private startCuts(item: CorrectionDef): void {
    if (!item.film?.length) return;
    for (const kind of item.film) this.cutQueue.push({ kind, item });
    this.cutT = 0; this.playing = false;
    this.bump();
  }
  /** finish every queued cut at once (Back pressed, another decision, a jump) */
  private snapCuts(): void {
    if (!this.cutQueue.length) return;
    const last = this.cutQueue[this.cutQueue.length - 1].kind;
    this.cutQueue = []; this.cutT = 0;
    this.playT = this.resumeAfter(last);
    this.bump();
  }
  /** where the film picks up after a cut: on from the softened line; on from the jump over the minute */
  private resumeAfter(kind: CutKind): number {
    if (this.storyDone) return 0;
    if (kind === 'term') { const cue = this.termCue(); return this.sentToCur(cue ? cue.from + 1.25 : 0); }
    if (kind === 'minute') return this.minuteSpan()[0];
    return this.sentToCur(6);
  }
  /** the clock of the cuts: each moves through its three phases; when the last is done the film plays on */
  private tickCuts(dt: number): void {
    if (!this.cutQueue.length) return;
    const before = Math.floor(this.cutT / CUT_TICK);
    this.cutT += dt;
    const S = CUT_STEP[this.cutQueue[0].kind];
    if (this.cutT >= S.mark + S.change + S.hold) {
      const done = this.cutQueue.shift()!;
      this.cutT = 0;
      if (!this.cutQueue.length) {
        // ⚑ S357fr / 16-5 (his headset, 20 Nov: "the video should play when I want to") — the film no longer plays on by
        //   itself after a cut: it waits where the cut left it, for her Play
        this.playT = this.resumeAfter(done.kind);
      }
      this.bump();
    } else if (Math.floor(this.cutT / CUT_TICK) !== before) this.bump();
  }
  /** ⚑ S386 — the film's state, for tools/s386-film-probe.mjs (read-only) */
  get filmState(): Record<string, unknown> | null {
    if (!this.renataOpen() || this.mode !== 'list' || this.openSurface || this.veraPage) return null;
    const now = this.cutNow(), sentT = this.filmSentT();
    const cue = (this.renataVideo().cues ?? []).find(c => sentT >= c.from && sentT < c.to) ?? null;
    const view = this.storyDone ? 'published' : now ? 'cutting' : (['term', 'hand', 'mug', 'photo', 'minute'] as CutKind[]).some(k => this.cutValue(k) > 0) ? 'edited' : 'sent';
    return {
      view, cutting: now ? { kind: now.kind, phase: now.phase, p: now.p } : null, queue: this.cutQueue.map(q => q.kind),
      cuts: Object.fromEntries((['term', 'hand', 'mug', 'photo', 'minute'] as CutKind[]).map(k => [k, this.cutValue(k)])),
      playT: this.playT, sentT, seconds: this.filmSeconds(), playing: this.playing, minute: this.minuteSpan(), cue: cue?.text ?? null,
      timeline: this.timelineNow(), subtitle: this.subtitleRuns().map(r => r.text).join(''), subtitleRuns: this.subtitleRuns(), frame: this.filmFrame(), rect: this.filmRect
    };
  }

  togglePlay(): void {
    if (!this.submission()?.video) return;
    if (this.cutQueue.length) return;   // ⚑ S386 — a cut is being made: the film waits for it
    if (this.playT >= this.filmSeconds()) this.playT = 0; // finished: pressing plays it again
    this.playing = !this.playing;
    // the room tone follows the picture: starts where it is, stops when she is paused
    stopClip(this.roomTone); this.roomTone = null;
    if (this.playing) {
      const v = (this.submission() as { video?: { audio?: string } } | null)?.video?.audio;
      this.roomTone = playOnce(v);
      if (this.roomTone) { this.roomTone.currentTime = Math.min(this.playT, 23); this.roomTone.volume = 0.6; }
    }
    this.bump();
  }

  /** signing in lands on the BOARD, not on a submission. (The name is kept
   *  because `handleClick` and `debugBeat` both call it and it is still "the
   *  press that starts the shift" — what changed is where the shift starts.) */
  beginList(): void {
    if (this.mode !== 'signin') return;
    this.clearPersonalNotice(); this.phone.closePersonalThread();
    playOnce('login_2016.mp3');   // S141: Vera signs in
    if (!ledger.records.includes('e3-signed-in')) ledger.records.push('e3-signed-in');   // S158: the map's beat
    // ⚑ S433 (UiB job 40) — signing in opens GracePlatform's welcome (the training's step 1), not Lambient's question: the question
    //   is the welcome's fourth card, after the board and a lesson have been shown (S424's Sign in → question → This week: 5ae6508a)
    if (!ledger.records.includes('e3-welcome-done')) { this.mode = 'board'; this.welcome = 0; this.welcomeRing = null; }
    else this.mode = this.consent ? 'board' : 'consent';
    if (this.mode === 'board') this.seenBoard = true;
    this.bump();
  }

  /** ⚑ S433 — the welcome's Next: the next thing shown, on her press. From `lesson` it asks Lambient's question (the consent card),
   *  which her answer moves on (`decideConsent`); after `record`, This week closes the welcome. Nothing else moves it. */
  private welcomeNext(): void {
    if (this.welcome === null) return;
    const step = WELCOME_STEPS[this.welcome];
    if (step === 'consent') return;   // her answer to Lambient is the press here
    if (step === 'record') { this.finishWelcome(); return; }
    this.welcome++;
    if (WELCOME_STEPS[this.welcome] === 'consent') {
      if (this.consent) this.welcome++;   // (a review aid that answered already: the question is not asked twice)
      else this.mode = 'consent';
    }
    this.welcomeRing = null;
    this.bump();
  }
  /** ⚑ S433 — the tour shown: the welcome is done (the map's beat), and This week, its last card, is up with Begin */
  private finishWelcome(): void {
    this.welcome = null; this.welcomeReply = null; this.welcomeRing = null;
    if (!ledger.records.includes('e3-welcome-done')) ledger.records.push('e3-welcome-done');
    this.mode = 'board'; this.seenBoard = true;
    this.openWeek(); this.weekFromWelcome = true;
    this.bump();
  }

  /** ⚑ BOTH ANSWERS LAND ON THE SAME SCREEN. That is not a shortcut, it is the
   *  era's thesis arriving in its first interaction: refusing is real, it is
   *  filed, Lambient's reply acknowledges it warmly — and the day opens anyway,
   *  with Lambient still in the lane at the bottom of it. */
  decideConsent(allow: boolean): void {
    if (this.mode !== 'consent') return;
    this.consent = allow ? 'allowed' : 'declined';
    ledger.lamby.push({
      id: 'e3_lambient_consent',
      outcome: allow ? 'begun' : 'dismissed',
      witness: allow ? LAMBIENT.witnessAllowed : LAMBIENT.witnessDeclined
    });
    // ⚑ THE ANSWER AND THE INSTRUCTION, in one two-line beat. The reply must not
    //   be swallowed by the board's own first-run line — "I'll keep the room
    //   tidy either way" IS the era, and it only works if she hears it while
    //   the refusal is still fresh. Both halves are Lambient, one beat, two
    //   lines, which is the cap.
    // ⚑ S227 — and the second line is the ORDER of the day's three (his: "the order of the three is Lambient's");
    //   in the Speedrun Version it sends her straight to Annette
    // ⚑ S399 (job 29 B1) — the line names the jobs ON the board, and "The other jobs" (`jobs`) is what decides the board
    // ⚑ S424 (UiB job 35 Part D, Act I beat 1; 16-8, his 20 Nov: "This week" should come first, right after accepting
    //   Lambient — it explains the jobs and the phone) — the reply is said ALONE ("Lovely. I'll show you as we go."; the order
    //   line after it is retired: the lessons teach the order), and THIS WEEK is the first thing over the board: the three
    //   lessons, Heartwood, the phone, and Begin. Lambient's line is in its lane under the card.
    // ⚑ S433 (UiB job 40) — inside the welcome the answer moves the tour on: Lambient's reply is said on the welcome's next card (its
    //   button, ringed on the taskbar), once, in its tag; This week comes at the welcome's end. (Outside it — a review aid — as before.)
    this.seenBoard = true;
    this.mode = 'board';
    if (this.welcome !== null) {
      this.welcomeReply = allow ? LAMBIENT.acceptReply : LAMBIENT.declineReply;
      this.welcome = WELCOME_STEPS.indexOf('lambient'); this.welcomeRing = null;
      this.bump(); return;
    }
    this.lambSay([allow ? LAMBIENT.acceptReply : LAMBIENT.declineReply]);
    this.openWeek();
    this.bump();
  }

  /** the opt-in on the consent card (it was a wake word; ⚑ S429, C8: "Let Lambient answer for you when you're busy", a piece without
   *  voice). It changes nothing and files nothing — which is the point of it, and is true of the real ones too: Lambient answers for
   *  her later whether it is ticked or not. */
  toggleWakeWord(): void {
    if (this.mode !== 'consent') return;
    this.wakeWord = !this.wakeWord;
    this.bump();
  }

  /** S155 / R3-68 — Lambient speaks: the lines, and the platform's chime with them */
  private lambSay(lines: string[], key = `lambient-${this.lambSequence++}`): void {
    this.guideWait.run(key, false, () => {
      this.lambyGuide?.activity(); this.lambLines = lines; this.lambPriority = true; this.lambHoldT = 0; this.bump();
    });
    // The programme guide is text-only, including its Lambient skin.
  }

  /** ⚑ THE TILES. One per submission today — the three women whose testimony
   *  is on her list — because those are the tasks whose surfaces exist. The
   *  pool in ERA3_NARRATIVE.md §3 has seven kinds, and the other four (clear
   *  the comments, return the family calls, cut the Story, order the podcast,
   *  build the course module, approve the house look as its own tile) arrive in
   *  stages 4 and 7 of the build plan. ⚑ THEY ARE NOT STUBBED HERE. A board of
   *  tiles that do nothing is the exact fault this project keeps hitting —
   *  authored content nobody can reach — and a greyed-out "coming soon" tile
   *  would be the frame playing. The board shows what is real, and grows. */
  /** ⚑ register a job. Called once at construction time by whoever owns the
   *  era; a job that is never mounted simply has no tile, which is how the
   *  board grows without ever showing a tile that does nothing. */
  mountTask(surface: TaskSurface): void {
    this.surfaces.set(surface.id, surface);
    this.bump();
  }

  /** a job's tile is drawn when its row says it has a surface AND that surface
   *  is actually mounted. Both halves matter: the row is the design's list, the
   *  map is what exists. */
  /** ⚑ S227 — the tiles are the jobs she has: the three starters, then each update she installed, in arrival order */
  private tasks(): BoardTask[] {
    return this.unlockedIds()
      .map((id) => BOARD.find((t) => t.id === id))
      .filter((t): t is BoardTask => !!t && (t.surface === 'testimony' || this.surfaces.has(t.id)));
  }

  private unlockedIds(): string[] {
    if (!this.unlocked) this.unlocked = [...(isSpeedrun() && !extraOn('jobs') ? TOOLS.startersSpeedrun : TOOLS.starters)];
    // Late opt-in widens the board without replacing installed tools or completed jobs.
    if (extraOn('jobs')) for (const id of TOOLS.starters) if (!this.unlocked.includes(id)) this.unlocked.push(id);
    return this.unlocked;
  }
  private isUnlocked(id: string): boolean { return this.unlockedIds().includes(id); }

  /** the tools the platform has not installed yet, in the order it offers them (mounted ones only) */
  private pendingTools(): ToolUpdate[] {
    return TOOLS.updates.filter((u) => !this.isUnlocked(u.id) && this.surfaces.has(u.id));
  }

  /** every job in the roster (the record is not a job — his Q8), installed or not, finished */
  private rosterComplete(): boolean {
    // ⚑ S399 (job 29 B1) — the roster is this visit's: what is on the board plus what the platform will still offer as an
    //   update (installed or not, as S227 had it); a job left off the default visit's board is not owed
    const roster = new Set([...this.unlockedIds(), ...TOOLS.updates.map((u) => u.id)]);
    return BOARD.filter((t) => t.id !== 'record' && roster.has(t.id) && (t.surface === 'testimony' || this.surfaces.has(t.id)))
      .every((t) => this.taskComplete(t));
  }

  /** "You're caught up" is true only when nothing is left to do AND nothing is left to install */
  private caughtUp(): boolean {
    return this.completedCount() >= this.tasks().length && this.pendingTools().length === 0;
  }

  /** every mounted job's version, so the board re-uploads when any tile's
   *  picture or grey state changes — and only then. */
  private surfaceVersion(): number {
    let v = 0;
    for (const s of this.surfaces.values()) v += s.version();
    return v;
  }

  /** one story worked to its end — every correction on it decided */
  private subComplete(sub: SubmissionDef): boolean {
    return this.items(sub).every(c => this.decisions.has(c.id));
  }

  /** the whole job finished — the tile goes grey */
  private taskComplete(t: BoardTask): boolean {
    if (t.surface === 'testimony') return this.jobDone('testimony');   // S332: today's job is Renata's story, sent; the others stay open behind Next story
    return this.surfaces.get(t.id)?.complete() ?? false;
  }

  /** ⚑ THE UNIT THE BREAK COUNTS, and it is not the tile. ERA3_NARRATIVE §5
   *  arms Bea's first message after "2–3 tasks, her choice"; with only the
   *  testimony job built, counting TILES would mean the era's hinge never
   *  fires at all — the exact "content that cannot be met" failure this
   *  project keeps hitting. So a unit is a piece of work finished: a story
   *  worked to its end, or any other job completed. As stages 4 and 7 land
   *  their surfaces, their tiles start counting here without this changing. */
  private workDone(): number {
    return SUBMISSIONS.filter(sb => this.subComplete(sb)).length
      + this.tasks().filter(t => t.surface !== 'testimony' && this.taskComplete(t)).length;
  }

  private completedCount(): number {
    return this.tasks().filter(t => this.taskComplete(t)).length;
  }

  /** open a tile. Order is the player's; nothing prefers one over another.
   *  Inside the testimony job the stories DO run in order — that is the job,
   *  and the freedom the board grants is over jobs, not over women. */
  openTask(index: number): void {
    if (this.mode !== 'board' && this.mode !== 'done') return;
    const t = this.tasks()[index];
    if (!t) return;
    // ⚑ S424 — a lesson still waiting opens nothing: the guide's pointer goes from it to the lesson that is lit (a press that
    //   visibly answers, without a word added to Lambient's)
    if (this.lessonState(t.id) === 'locked') {
      const lit = this.litLessonIndex();
      if (lit >= 0) { this.guideFocus = { id: 'task-' + lit, t: 0 }; this.bump(); }
      return;
    }
    this.pauseOpen = false;
    const mounted = this.surfaces.get(t.id);
    this.chipReturn = null;
    if (mounted) {
      if (t.id === 'recommend') meetWord('brokenness', 'e3-keywords');   // S209 / P7-47 — the house keywords
      if (t.id === 'places') this.placesOpened = true;   // ⚑ S428 — Heartwood's offer goes with this lesson: not made after it opens
      this.openSurface = mounted;
      this.mode = 'list';
      this.bump();
      return;
    }
    if (t.surface !== 'testimony') return;
    meetWord('ssa', 'e3-house');   // S209 / P7-47 — her house rules begin by taking the word away
    this.openSurface = null;
    const next = SUBMISSIONS.findIndex(sb => !this.subComplete(sb));
    this.subIdx = next < 0 ? 0 : next; this.submissionPage = 0;
    this.mode = 'list';
    // ⚑ S386 — her film is what the job is: it fills the window as her job opens. ⚑ S357fr / 16-5 (his headset, 20 Nov:
    //   "the video should play when I want to") — it no longer starts by itself: it waits on its first frame for her Play
    if (this.renataOpen()) { if (this.playT >= this.filmSeconds()) this.playT = 0; this.playing = false; }
    // (⚑ S424 — the first job's two lines, "Apply what fits. Skip what doesn't." / "Either way it's recorded, so you can't get
    //   it wrong.", are retired: Lesson 1 opens on Lambient's own first cut, `updateWatch`)
    this.bump();
  }

  /** ⚑ S403 — Renata's editor, reopened on its last screen (her own 2014 cut and the send): the default visit's way to the
   *  send if the board is reached with her story done and unsent (updateGate) */
  private reopenRenataDone(): void {
    this.openSurface = null; this.chipReturn = null;
    this.subIdx = 0; this.submissionPage = 0;   // SUBMISSIONS[0] is Renata's
    this.storyDone = true; this.playing = false;
    this.mode = 'list';
    this.bump();
  }

  /** put the open task down. Always available, always works — a task you can
   *  leave half-done is the only honest version of "any order". */
  backToBoard(): void {
    if (this.mode !== 'list') return;
    this.snapCuts(); this.playing = false;   // ⚑ S386 — a cut being made is finished; her film stops when the job is put down
    this.reportOpen = false;   // ⚑ S485 — the editor opens on her film again
    // ⚑ the job is told it was put down BEFORE it is dropped, so it can file a
    //   leaving the way it files a finishing. See TaskSurface.onLeave.
    this.openSurface?.onLeave?.();
    // ⚑ S145 — the record was opened from the chip: Back is to where she was
    if (this.chipReturn) {
      const r = this.chipReturn; this.chipReturn = null;
      this.openSurface = r.surface;
      this.mode = r.mode; this.veraPage = r.page;
      this.bump();
      return;
    }
    this.openSurface = null;
    this.mode = this.caughtUp() ? 'done' : 'board';

    this.bump();
  }

  private boardBackLabel(): string {
    return this.chipReturn
      ? (this.chipReturn.mode === 'list' ? pauseCopy.returnCues.job : pauseCopy.returnCues.board)
      : pauseCopy.returnCues.today;
  }

  /** the window goes to the taskbar, and comes back from it. */
  toggleMinimised(): void {
    this.clearPersonalNotice(); this.phone.closePersonalThread(); this.minimised = !this.minimised;
    this.bump();
  }
  /* (⚑ S428 — S382's `platformWants` and the minimised clock, `minimisedT` / `minimisedWant`, are retired with the window's return by
   *  itself: 40a59042.) */

  /** APPLY / SKIP — the only two verbs this era has. Both file; neither is
   *  weighted, tinted or answered. The counter only ever counts `applied`,
   *  and nothing else on the screen responds to either. */
  private decide(choice: Outcome): void {
    let outcome = choice;
    const sub = this.submission();
    if (this.mode !== 'list' || !sub || !this.current()) return;
    if (this.watch && this.watch.phase !== 'show') return;   // ⚑ S424 — the example's cut is being made and taught: nothing to press yet
    this.snapCuts();   // ⚑ S386 — a cut still being made is finished before another decision (the verbs are hidden meanwhile)
    const item = this.current();
    if (!item) return;
    playOnce('tick_task.mp3');   // S141: APPLY and SKIP share ONE tick — the record files both
    let forcedBy: string | null = null;
    // ⚑ S332 — REFUSING RENATA'S RULES (his second answers): Skip is a refusal, and the shift's one ladder answers it
    //   (lambientDesk.ts). Lambient asks again, then reprimands — the rule stays open — then does it itself, then an
    //   administrator does. Only on Renata (job 1): the other stories keep their plain Skip (Noa's two captions must
    //   stay unresolved, and nothing may force one of them).
    if (outcome === 'skipped' && sub.id === 1) {
      const ans = refuse(`list: renata (${item.rule.toLowerCase()})`, 'list');
      this.deskNote = { line: ans.line, voice: ans.voice };
      if (!ans.forced) { this.bump(); return; }
      outcome = 'applied'; forcedBy = ans.voice;
      // the line now stands under the NEXT rule, so it says which one was done for her
      this.deskNote = { line: `${item.rule}: ${ans.line}`, voice: ans.voice };
    } else this.deskNote = null;
    this.decisions.set(item.id, outcome);
    if (outcome === 'applied' && sub.id === 1) this.startCuts(item);   // ⚑ S386 — the film is cut in front of her
    // ⚑ S438 (UiB job 41 B4) — the lesson's example, pressed by HER as Lambient showed: its cut is made and taught (the band's teaching
    //   line held for its reading time), tagged and filed as hers, shown. Done for her by the shift's ladder, it is no example: over.
    const example = item.id === LESSON_FIRST && this.watch?.phase === 'show';
    if (example && !forcedBy) { this.lessonApplied = true; this.watch!.phase = 'cut'; this.watch!.teachT = 0; }
    else if (example) { this.watch = null; this.watchDone = true; }
    // ⚑ S424 (storyboard beat 3) — the rule's word enters her Lexicon as it is applied (DEPENDENCY was the board's word of the day)
    if (outcome === 'applied' && item.lexicon) meetWord(item.lexicon, 'e3-lesson');
    this.lambLines = null; // the beat is over the moment she uses either verb
    ledger.graceQueue.push({
      cardId: item.id,
      outcome,
      witness: outcome === 'applied' ? (example && !forcedBy ? item.lessonWitness ?? item.witnessApplied : item.witnessApplied + (forcedBy ? ` — ${forcedBy === 'admin' ? vera.forcedBy.admin : vera.forcedBy.lambient}` : '')) : item.witnessSkipped
    });
    if (!this.current()) {
      // S158 / R3-74 (Sérgio: "when I finish a section there should be a button at the bottom
      // to go back to the panel"): the story HOLDS, finished, with the way back and the way on
      // — nothing loads by itself. The break arms here, as before.
      if (sub.id === 1) this.earn('mentor');   // S332: the testimony's answer, held until the send is done and she is at rest
      this.storyDone = true;
      // ⚑ S386 — the story done, the published version is on the screen (after any cut still being made). ⚑ S357fr / 16-5:
      //   it waits for her Play like the film before it (her own 2014 cut still comes on its end, or on the first Back)
      if (this.renataOpen() && !this.cutQueue.length) { this.playT = 0; this.playing = false; }
      if (!ledger.records.includes('e3-job-done')) ledger.records.push('e3-job-done');
      if (this.workDone() >= maltaAfter()) this.armMalta();
      if (this.rosterComplete() && !ledger.records.includes('e3-day-done')) ledger.records.push('e3-day-done');
    }
    this.bump();
  }

  /** ⚑ S424 / S438 — the review aids' Apply (the debug jumps that apply Renata's rules in a row): during the lesson's example it is her
   *  press, the cut finished at once; while the example's cut is made it only finishes it. Her own press is `decide` (handleClick). */
  apply(): void {
    if (this.watch) { if (this.watch.phase === 'show') this.decide('applied'); this.finishWatch(); this.bump(); return; }
    this.decide('applied');
  }
  skip(): void { this.decide('skipped'); }

  /** ⚑ a task FINISHES — it no longer loads the next one. Under the board there
   *  is no "next": the tile goes grey and she is returned to the day, to pick
   *  again or to pick nothing.
   *
   *  ⚑ AND THE GATE MOVED WITH IT. The break used to arm after submission 2
   *  specifically (`MALTA_AFTER_SUBMISSION`), which is a linear queue's idea of
   *  "far enough in" and is meaningless once the order is the player's — a
   *  player who worked Deb and Renata would have reached the end of the day
   *  without the era's hinge ever firing. It now arms on the COUNT, which is
   *  what ERA3_NARRATIVE.md §5 actually specifies: "2–3 tasks, her choice, from
   *  the board", and then Bea's message. `src/narrative/spine.ts` already gates
   *  E3's sends on the same number (`correctionsDone() >= 2`), so the two agree
   *  by construction rather than by coincidence.
   *
   *  The work does not pause for it: the board returns in the same instant the
   *  phone lights up. She is still holding the day when it arrives. */
  private nextSubmission(): void {
    this.storyDone = false;
    if (this.workDone() >= maltaAfter()) this.armMalta();
    // still stories in this job → the next one loads, because that IS the job
    const next = SUBMISSIONS.findIndex(sb => !this.subComplete(sb));
    if (next >= 0) { this.subIdx = next; this.submissionPage = 0; return; }
    this.mode = this.caughtUp() ? 'done' : 'board';
  }

  // ── the break ────────────────────────────────────────────────────────────
  /** the phone lights on the desk. ⚑ S149: and Lambient says so, once — the era's
   *  voice for the beat (NARRATIVE_FLOW 2016 #6, R3-81): the phone is the way the
   *  era ends now, so the player must be told it exists and that it can be put down. */
  armMalta(quiet = false): void {
    if (!veraDay.recordClosed) return;
    markExtraPassed('work');
    if (this.maltaArrived) return;
    this.maltaArrived = true;
    this.maltaWork = this.workDone();
    this.maltaAt = this.maltaWork;   // S227: the return that brings the phone brings no update
    // the phone lights only after the two pieces of work (B15), whichever path armed it: the map's beat is ticked here
    if (!ledger.records.includes('e3-two-jobs')) ledger.records.push('e3-two-jobs');
    if (!quiet) playOnce('phone_ping_2016.mp3');   // S141: the phone lights on the desk · ⚑ S428: the group's notification makes its own sound
    this.phoneV++;
    this.bump();
  }

  /** The rest of the day uses both screens, even after the phone is put down. */
  get phoneStoryActive(): boolean { return this.maltaArrived; }

  /** ⚑ S149 — "nothing is open": a job on the workstation, or a card on the phone's
   *  glass. The era's exit (era3Devices.tick) waits on this. */
  get busy(): boolean {
    return !!this.veraPage || this.mode === 'list' || this.phone.cardOpen;
  }

  /** she picks it up. Two lines, and then — a beat later — the light. */
  openMalta(): void {
    this.armMalta();
    if (this.maltaOpen) return;
    this.maltaOpen = true;
    this.caretT = 0;
    this.caretOn = true;
    playOnce('ting_2016.mp3');   // S141: she picks it up — the era's polished ting, for once not the platform's
    if (!this.liftFired) this.liftT = 0;
    this.phoneV++;
  }

  /** the reply field. It is real, and it does exactly nothing: the caret stops
   *  blinking and sits in an empty field. There is no keyboard in this piece
   *  and there is no reply. Files NOTHING — see the class header. */
  pressReply(): void {
    if (!this.maltaOpen || this.replyHeld) return;
    this.replyHeld = true;
    this.caretOn = true;
    this.phoneV++;
  }

  phoneView(): PhoneView {
    return {
      arrived: this.maltaArrived,
      open: this.maltaOpen,
      caret: this.maltaOpen && this.caretOn,
      contact: MALTA.contact,
      time: MALTA.time,
      preview: MALTA.preview,
      lines: MALTA.lines
    };
  }

  /**
   * ⚑ THE PHONE — `felt`, and moved here from era3Devices.ts's static shell
   * this session because it stopped being dressing: it holds the era's break,
   * its own hit rects, and its own clock, exactly as the workstation does.
   *
   * BARE, and the omissions are the design. No Lambient badge (S37 put its
   * mark on all three screens; the mark comes off this one — the phone is the
   * one thing in the room she chose, and the apparatus does not get to sign
   * it). No app chrome beyond a name and a time. Nothing pressable except the
   * message and the reply field, and the reply field does nothing.
   */
  drawPhone(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    // ⚑ S70's law, unchanged: the game is the whole screen while it is open,
    //   nothing of the work is visible behind it and nothing of the work
    //   interrupts it. Everything else on this device now belongs to PhoneE3.
    if (this.floppy.open) { this.floppy.draw(ctx, W, H); return; }
    this.phone.draw(ctx, W, H);
  }

  /** the tablet's consequence surface: a submission appears in the feed once
   *  its corrections have all been decided, carrying exactly the channels that
   *  were actually applied to it. A story worked and left unattached is simply
   *  there, plain — the network never blessed it, it just published it. */
  tabletFeed(): TabletFeedItem[] {
    const out: TabletFeedItem[] = [];
    for (let i = 0; i < this.subIdx && i < SUBMISSIONS.length; i++) {
      const sub = SUBMISSIONS[i];
      const { chips, partner } = this.chipsFor(sub);
      // the PUBLISHED text: `tracked: false` — the cuts are gone, the
      // replacement reads as her own word, and the reader cannot tell.
      const text = this.runs(sub, false).map(r => r.text).join('').replace(/\s+([.,])/g, '$1').trim();
      const item: TabletFeedItem = { author: sub.author, text, chips };
      if (partner) item.partner = partner.name;
      if (sub.video) item.video = { graded: this.graded(sub) };
      out.push(item);
    }
    return out.reverse(); // newest at the top, like every feed of the era
  }

  /**
   * ⚑ THE TABLET (S70) — the feed, and the comment thread under one published
   * testimony. Everything about it lives in `src/desktop/apps/comments.ts`;
   * this is only the seam, and the seam is where the two halves of her job meet:
   * the same surface that publishes what the workstation corrected is the one where
   * the people underneath it are answered.
   */
  drawTablet(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    this.comments.draw(ctx, W, H, this.tabletFeed());
  }

  /**
   * ⚑ THE ONE THING THIS FILE FILES FOR THE THREAD, and it is the act itself.
   * Deploying a template is something the apparatus asked her to do, so it goes
   * on the record with the template's own witness line — including, for the two
   * that carry it, the follow-up. NOTHING ELSE from that surface files: not an
   * arrival, not the propagation, not a comment she read and left, and not one
   * second of FloppySheep. Same doctrine as Malta and Tape C — the record
   * answers for what the apparatus asked for, and it asked for none of those.
   */
  private fileReply(t: CommentTemplate, commentId: string): void {
    ledger.comments.push({
      commentId,
      templateId: t.id,
      follow: t.follow,
      witness: t.witness
    });
  }

  handleTabletClick(x: number, y: number): boolean {
    return this.comments.handleClick(x, y, (t, id) => this.fileReply(t, id));
  }

  // ── draw ─────────────────────────────────────────────────────────────────
  draw(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    const platformW = this.mirrorAvailable ? W - MIRROR_W - MIRROR_GAP : W;   // S368 / F02: the Handset Window's column is reserved
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, platformW, H); ctx.clip();
    // ⚑ S429 (UiB job 38 F2) — where the page's lines fall (logical px), so Lambient's balloon never cuts one with its edge: each line
    //   the page writes is noted as it is written (the real context's own fillText, for this draw only)
    const pageLines: PageLine[] = [];
    // ⚑ S429c (H1) — and the page's filled rectangles and pictures (cards, rows, panels, buttons, the film): the balloon covers only
    //   whole items (lambyGuideDraw `pageRects`)
    const pageRects: PageLine[] = [];
    {
      const base = ctx.getTransform?.().d || 1, realRect = ctx.fillRect, realImage = ctx.drawImage;
      const box = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void => {
        try {
          const m = c.getTransform(), X = (v: number, yy: number): number => (m.a * v + m.c * yy + m.e) / base, Y = (v: number, xx: number): number => (m.b * xx + m.d * v + m.f) / base;
          const x0 = X(x, y), x1 = X(x + w, y), y0 = Y(y, x), y1 = Y(y + h, x);
          pageRects.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1) });
        } catch { /* a context that cannot say where: nothing noted */ }
      };
      (ctx as unknown as { fillRect: CanvasRenderingContext2D['fillRect'] }).fillRect = function (this: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
        box(this, x, y, w, h); realRect.call(this, x, y, w, h);
      };
      (ctx as unknown as { drawImage: (...a: unknown[]) => void }).drawImage = function (this: CanvasRenderingContext2D, ...a: unknown[]): void {
        const img = a[0] as { width?: number; height?: number };
        const [dx, dy, dw, dh] = a.length >= 9 ? [a[5], a[6], a[7], a[8]] as number[] : a.length >= 5 ? [a[1], a[2], a[3], a[4]] as number[] : [a[1] as number, a[2] as number, img?.width ?? 0, img?.height ?? 0];
        box(this, dx, dy, dw, dh);
        (realImage as unknown as (...q: unknown[]) => void).apply(this, a);
      };
    }
    {
      const base = ctx.getTransform?.().d || 1, real = ctx.fillText;
      const note = function (this: CanvasRenderingContext2D, t: string, x: number, y: number, mw?: number): void {
        try {
          const m = this.getTransform(), size = Number(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? 11), wd = this.measureText(String(t)).width;
          const top = this.textBaseline === 'top' || this.textBaseline === 'hanging' ? y : this.textBaseline === 'middle' ? y - size * 0.6 : y - size;
          const x0 = this.textAlign === 'center' ? x - wd / 2 : this.textAlign === 'right' || this.textAlign === 'end' ? x - wd : x;
          const sy = (v: number): number => (m.b * x + m.d * v + m.f) / base, sx = (v: number): number => (m.a * v + m.c * y + m.e) / base;
          pageLines.push({ x0: sx(x0), x1: sx(x0 + wd), y0: Math.floor(sy(top)), y1: Math.ceil(sy(top + size * 1.15)) });   // lines 1.2 em apart only touch
        } catch { /* a context that cannot say where: nothing noted */ }
        if (mw === undefined) real.call(this, t, x, y); else real.call(this, t, x, y, mw);
      };
      (ctx as unknown as { fillText: typeof note }).fillText = note;
      try { this.drawSurfaceContent(ctx, platformW, H); } finally {
        delete (ctx as unknown as { fillText?: unknown }).fillText;
        delete (ctx as unknown as { fillRect?: unknown }).fillRect;
        delete (ctx as unknown as { drawImage?: unknown }).drawImage;
      }
    }
    // ⚑ S429 (F2) — the presses the step waits for: Lambient's balloon never lies over them (lambyGuideDraw `protect`)
    // ⚑ S438 — and Sign in (the arrival's one press: Lambient's stall tips there now stand low, beside it, and must never lie over it)
    const pathIds = new Set<string>(['consent-allow', 'consent-decline', 'week-begin', 'pause-close', 'memory-look', 'memory-notnow', 'kit-popin-open', 'welcome-next', 'signin']);
    // ⚑ S281 — the glow logic (src/witness/pathGlow.ts): the warm ring on what the story waits on at the workstation
    if (!this.personalQuiet && !this._systemModal && !['dark', 'boot', 'install'].includes(this.mode) && !this.saver && !this.startMap.active && this.veraPage !== 'record' && !veraDay.quiet) {
      const ids = stepTargets('e3', buildStartModel(undefined, 'e3').now?.id);
      if (this.doneT >= 0 || this.storyDone) ids.add('board-back');
      if (this.mode === 'list' && !this.openSurface && this.current()) ids.delete('board-back');
      if (this.veraPage === 'send') ids.add(this.sendReceipt ? 'vera-send-close' : 'vera-send');
      if (this.editorSendPending) ids.add('vera-send');   // ⚑ S403 — the editor's own send (default visit)
      if (this.memoryCard) ids.add('memory-look');   // ⚑ S425 — the memory's Look back (was Kindredraft's Install)
      if (this.kitPopin) ids.add('kit-popin-open');
      if (this.veraPage === 'kit') ids.add(this.kitApproved ? 'vera-kit-close' : 'vera-kit-approve');   // S283: a finished job's one way on
      // ⚑ S406 / H2 — and never through a panel: a ring on something a panel lies over is not drawn
      if (ids.size) for (const r of this.rects) if (ids.has(r.id) && !this.xrResolve(r.x + r.w / 2, r.y + r.h / 2)?.startsWith('cover:')) drawGlow(ctx, r, 'path', aero.ERA3.amber, aero.ERA3.glassEdge);
      for (const id of ids) pathIds.add(id);
    }
    if (!['dark', 'boot', 'install'].includes(this.mode) && !this.saver) {
      const S = startCopy.desktop.startMenu;
      aero.button(ctx, 3, H - 25, 51, 22, S.button, { size: 10 });
      this.rects.unshift({ x: 3, y: H - 25, w: 51, h: 22, id: 'start-menu' });
      const nav = this.startMap.draw(ctx, platformW, H, 'e3', this.startModel(), this.startMapSilent || this.pauseOpen);
      if (nav.length) { this.rects = [...nav, ...this.rects.filter(r => r.id === 'start-menu' || r.id === 'whattodo')]; this.covers = []; }
    }

    this.lambyGuide?.resolveFocusTargets(new Set(this.rects.map(r => r.id)));
    // ⚑ S327 / T25 (his 8 Nov: "where is our guide?") — the guide's tray is drawn whenever the platform is not in a felt
    //   scene, including while Lambient's lane is speaking (the guide's own state hides its balloon then: one voice);
    //   under the system's update notice nothing of the platform's may glow or point (T07: "the highlight boxes from
    //   the previous panel")
    this.lambyGuidePaint = { rings: [], balloon: false };
    // ⚑ S428 (UiB job 38 B3; HEADSET_RUN answer e) — its button is drawn on every operable surface (`guideAskable`): the board, every
    //   job page, the bare desktop, whatever the Handset Window shows beside it; while the scene is quiet only a press on it is
    //   answered (`guideAskOnly`). (It was hidden whenever a job was open, the phone was read or a felt beat ran: 40a59042.)
    if (this.lambyGuide && this.guideAskable) this.lambyGuidePaint = drawLambyGuide(ctx, 'e3', this.lambyGuide.view, this.rects, { w: platformW, h: H }, [], pageLines, [...pathIds], this.guideKeepOut, { rects: pageRects, content: this.guideContent });
    if (this.guideFocus && !this.guideSilent && !this.guideVoice && !this._systemModal) {
      const r = this.rects.find(r => r.id === this.guideFocus!.id);
      if (r) drawGuidePointer(ctx, r, { x: platformW - 172, y: H - 24 }, ERA3.accent, 0);
    }
    ctx.restore();
    this.drawMirror(ctx, W, H);
    this.drawGuideMirrorRing(ctx);
    // ⚑ S433 — the welcome's ring, last: what its card shows may be the Handset Window or Lambient's button, drawn after the board
    this.trayAt = this.rects.find((r) => r.id === 'lg-tray') ?? this.trayAt;
    this.drawWelcomeRing(ctx, W, H);
  }
  /**
   * ⚑ S438 (UiB job 41 B8b, B10) — what Lambient's balloon points at on her phone, rung on the Handset Window (drawn after it): only
   * while its asked answer or its Show me is up (the press is hers; the balloon itself stays on the platform's side), the first of its
   * targets the phone draws now. The ring goes round the control, 2 px clear of it: it covers none of a person's words.
   */
  private drawGuideMirrorRing(ctx: CanvasRenderingContext2D): void {
    const g = this.lambyGuide, v = g?.view;
    if (!g || !v || !g.active || v.hidden || (v.rung !== 'asked' && v.rung !== 'show') || !this.mirrorBox || this.mirrorMin || !this.guideAskable) return;
    for (const id of v.targets) {
      if (!id.startsWith('mirror:')) continue;
      const r = this.rects.find((h) => h.id === id);
      // ‹ is a tall strip at the bar's left (its press): the ring goes round the chevron itself (theme/phone.ts appBar: x 9–14, y +10…+20)
      const s = this.mirrorBox.scale;
      if (r && id === 'mirror:back') { this.lambientRing(ctx, { x: Math.round(r.x + 3 * s), y: Math.round(r.y + 5 * s), w: Math.round(17 * s), h: Math.round(20 * s), id }); return; }
      if (r) { this.lambientRing(ctx, r); return; }
    }
  }
  private mirrorMin = false;
  private mirrorReading = false;
  private mirrorDisconnected = false;
  private disconnectT = -1;
  private mirrorCanvas: HTMLCanvasElement | null = null;
  private mirrorBox: { x: number; y: number; scale: number } | null = null;
  get mirrorAvailable(): boolean { return !this.mirrorDisconnected && !['dark', 'boot', 'install'].includes(this.mode); }
  disconnectPhone(): void { if (this.mirrorDisconnected) return; this.disconnectT = 0; this.mirrorDisconnected = true; this.mirrorReading = false; this.phone.disconnect(); if (this.floppy.open) this.floppy.closeGame(); this.bump(); }
  drawDisconnected(ctx: CanvasRenderingContext2D, W: number): void {
    if (this.disconnectT < 0 || this.disconnectT > DISCONNECT_SECONDS) return;
    const x = W - MIRROR_W;
    px(ctx, x, 0, MIRROR_W, 150, ERA3.sysBand); px(ctx, x, 0, MIRROR_W, 25, ERA3.grey);
    setFont(ctx, 12); ctx.fillStyle = ERA3.white; ctx.fillText(mirrorCopy.title, x + 9, 7);
    setFont(ctx, 13); ctx.fillStyle = ERA3.ink;
    wrapText(ctx, mirrorCopy.disconnected, 164).forEach((line, i) => ctx.fillText(line, x + 12, 45 + i * 20));
  }
  /** ⚑ S429 (UiB job 38 C1) — the wheel at (x, y) on the workstation: over the Handset Window's phone, its open thread scrolls (the
   *  game on it has no scroll). True when the phone took it. */
  phoneWheelAt(x: number, y: number, dy: number): boolean {
    const b = this.mirrorBox;
    if (!b || this.floppy.open || this.mirrorMin) return false;
    if (x < b.x || y < b.y || x > b.x + 180 * b.scale || y > b.y + MIRROR_PHONE_H * b.scale) return false;
    return this.phone.wheel(dy);
  }
  /** ⚑ S429 (C1) — the headset's thumbstick: the thread on her phone's glass (the Handset Window's, or in her hand) */
  phoneStick(y: number): void { if (!this.floppy.open && this.mirrorAvailable) this.phone.stick(y); }
  /** ⚑ S467 — the stick would scroll her phone's thread now */
  get phoneStickRoom(): boolean { return !this.floppy.open && this.mirrorAvailable && this.phone.stickRoom; }
  private drawMirror(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    this.mirrorBox = null; this.mirrorDrewGame = false;
    if (!this.mirrorAvailable) return;
    // ⚑ S358 / H07 (his headset, 10 Nov: "Handset Window · 7" read as Windows 7, then as a countdown, and counted
    //   messages he could not see; and the name showed twice) — the taskbar keeps the program as a 2016 bar does: an
    //   icon (a handset), no name and no number. The name is on the window's own title bar, once.
    // ⚑ S429 (UiB job 38 C5; his 26 Nov: "what is the phone button there? I don't know what it means") — THAT BUTTON IS GONE. It
    //   restored a window that can no longer be minimised (S327/T31 took the minimise away), so a press on it changed nothing anyone
    //   could see; the window's name is on its own title bar. Every item on this taskbar works or is gone (S382). The taskbar's strip
    //   now runs on under the window's column, one bar across the monitor. (The icon button, `mirror-restore`: 282003e0.)
    px(ctx, W - MIRROR_W - MIRROR_GAP, H - 28, MIRROR_W + MIRROR_GAP, 28, ERA3.taskBot);
    px(ctx, W - MIRROR_W - MIRROR_GAP, H - 28, MIRROR_W + MIRROR_GAP, 1, ERA3.taskMid);
    if (this.mirrorMin) return;
    // S327: brought forward over the board (the cascade, or her own larger view), its usual place shows the desktop
    // ⚑ S358 / H12 (his headset, 10 Nov: the Maiden-to-be window "broke away from the screen") — the larger view used
    //   to jump to the middle of the board and leave its own strip as bare wallpaper. It now grows IN PLACE: docked to
    //   the right edge as always, wider to the left over the board, so it reads as the same window, larger.
    // ⚑ S368 / F01·F02 — and since job 16 it never grows at all: ONE fixed width in its own reserved column (MIRROR_W)
    // (⚑ S425's beat-10 slide over the memory page's right half is retired at S426, his 24 Nov: "misaligned and on top of another
    //  layer": her Notes open in this window, in its own column, where it always sits.)
    // (⚑ S426e — and for Malta too: the group stays in this column, beside GracePlatform, for the whole of Act III. 9974fe1f's maximised
    //  window and 8359591d's wide one over the board are retired, his 24 Nov: "And now the messenger covers all of the screen??")
    const w = MIRROR_W, x = W - MIRROR_W;
    const h = H - 30;
    // ⚑ S349 / T44 — her phone's window wears the PHONE's idiom, not her employer's: the light bar and hairline of a 2016
    //   phone (iOS 7's flat grammar), dark title, the grouped grey ground — a different maker's software on the same desk
    px(ctx, x, 0, w, h, PHONE.bg); px(ctx, x, 0, w, 25, PHONE.bar); px(ctx, x, 24, w, 1, PHONE.hairline);
    setFont(ctx, 12); ctx.fillStyle = PHONE.ink; ctx.fillText(mirrorCopy.title, x + 9, 7);
    // ⚑ S327 / T31 (his 8 Nov: "it should not have a minimise button") — her phone does not go away; the title bar
    //   still opens the larger reading view
    this.rects.unshift({ x, y: 0, w, h: 25, id: 'mirror-enlarge' });
    this.mirrorCanvas ??= document.createElement('canvas');
    // ⚑ S362 / H40 — 300 (was 240): at the larger type Bea's first Malta message is taller than a 240 px thread
    // ⚑ S368 — one height too (MIRROR_PHONE_H, 310): the phone fills the fixed column at ×1.07; the game keeps its 360
    const phoneH = this.floppy.open ? 360 : MIRROR_PHONE_H;
    const phoneW = 180;
    // ⚑ S362 / H40 (his headset, 10 Nov: the phone's text "a little out of focus… very hard to read; the monitor is much
    //   better") — the handset was drawn at 1× (180 px wide) and stretched ×1.3–1.5 with nearest-neighbour onto the
    //   desktop: every letter a smear. It is now drawn at 2× (the phone's own device screen is 3×) and brought down with
    //   smoothing, so the type is laid out for the size it is seen at. Hit rects are in the phone's logical pixels, as before.
    const SS = 2;
    this.mirrorCanvas.width = phoneW * SS; this.mirrorCanvas.height = phoneH * SS;
    const mctx = this.mirrorCanvas.getContext('2d')!;
    mctx.setTransform(SS, 0, 0, SS, 0, 0);
    let phoneRects: Rect[];
    if (this.floppy.open) { this.floppy.draw(mctx, 180, phoneH); phoneRects = this.floppy.rects; this.mirrorDrewGame = true; }
    else phoneRects = this.phone.drawMirrored(mctx, phoneW, phoneH);
    const scale = Math.min((w - 8) / phoneW, (h - 29) / phoneH);
    const px0 = Math.round(x + (w - phoneW * scale) / 2), py = 27;
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(this.mirrorCanvas, px0, py, Math.floor(phoneW * scale), Math.floor(phoneH * scale)); ctx.restore();
    this.mirrorBox = { x: px0, y: py, scale };
    // Phone-owned controls stay phone-owned. No guide/glow is drawn over this program.
    const hits = phoneRects.map(r => ({ ...r, x: px0 + r.x * scale, y: py + r.y * scale, w: r.w * scale, h: r.h * scale, id: `mirror:${r.id}` }));
    this.rects.unshift(...hits);
  }
  /** ⚑ S429c (H1) — the page's content rectangle (the window's body inside its 9 px gutter): the balloon's side lines up with its edge */
  guideContent: { x: number; y: number; w: number; h: number } | null = null;
  /** ⚑ S429b (G2) — the open job's drawn presses (pressable or not this moment): Lambient's balloon keeps off them */
  guideKeepOut: { x: number; y: number; w: number; h: number; id: string }[] = [];
  /**
   * ⚑ S438 (UiB job 41 B4, B8b, B10; his 28 Nov run: "it didn't show me what I need to press") — LAMBIENT RINGS A PRESS: a still 2 px
   * ring in Lambient's own blue round the control (2 px clear of it: nothing of the control is covered, and no word), drawn in the frame
   * it is up (no animation: nothing re-uploads for it). Lambient's own line says what to press; the press stays hers.
   */
  private lambientRing(ctx: CanvasRenderingContext2D, r: Rect): void {
    ctx.save(); ctx.strokeStyle = ERA3.accent; ctx.lineWidth = 2; ctx.globalAlpha = 1;
    ctx.strokeRect(Math.round(r.x) - 2, Math.round(r.y) - 2, Math.round(r.w) + 4, Math.round(r.h) + 4);
    ctx.restore();
    this.lambientRings.push({ ...r });
  }
  private drawSurfaceContent(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    this.rects = []; this.covers = []; this.guideKeepOut = []; this.lambientRings = [];
    // S61 — the arrival owns the WHOLE panel: no wallpaper, no taskbar, no
    // window chrome. A machine that is off or booting has no desktop yet, and
    // drawing one behind the boot text is the exact "already running" lie this
    // beat exists to remove.
    if (this.mode === 'dark') { drawE3Idle(ctx, W, H, this.idleT); return; }
    if (this.mode === 'boot') { this.drawBoot(ctx, W, H); return; }
    if (this.mode === 'install') { this.drawInstall(ctx, W, H); return; }
    // ⚑ S208 — asleep: the lock screen is the whole panel, and the whole glass only wakes it
    if (this.saver) { this.saver.draw(ctx, W, H); this.rects = [{ x: 0, y: 0, w: W, h: H, id: 'saver-wake' }]; return; }
    aero.wallpaper(ctx, W, H);
    aero.taskbar(ctx, W, H, this.clockText()); // S158: the room's one clock, the phone reads the same
    // ⚑ MAXIMISED, NOT WINDOWED — 2026-08-24, Sérgio: "It should be maximized."
    //   It used to float with a 14 px margin all round and the wallpaper showing
    //   through, which is how a machine looks when someone is BROWSING. This is
    //   a shift at a job: the work application owns the screen, edge to edge,
    //   with only the taskbar under it. Nothing else about the frame moved —
    //   `windowFrame` still draws its own caption row, so the minimise button
    //   is still where a person can reach it. The wallpaper is still painted
    //   underneath: it is what the cascade will eventually uncover, and drawing
    //   the window over it costs nothing.
    const TASKBAR_H = 28;
    const winW = W; const winH = H - TASKBAR_H;
    // the OS shell (SisterSignal) is what you sign INTO; the polish tool is
    // the app you land in — the window's own title reflects which. The title
    // is no longer "GraceQueue": that was the moderation app's name, and there
    // is no moderation any more. It is now the thing the install's own
    // changelog already promised — GracePlatform's "testimony polish queue"
    // (data/strings/updates.json, u3) — so the era names itself consistently
    // from the update that installed it. PLACEHOLDER, Sérgio's call.
    // ⚑ PUT DOWN, not closed. Minimised, the window is gone and the desktop the
    //   maximise covers is what is left — plus a taskbar button that always
    //   brings it back. This is the one place in Era 3 where the wallpaper is
    //   the whole picture, and it is worth the beat: the machine has a life
    //   that is not the shift, and she has put the shift down to look at it.
    if (this.minimised) { this.drawTaskButton(ctx, H, false); return; }
    const title = this.veraPage === 'record' ? vera.memory.card : this.veraPage === 'kit' ? vera.kit.title : this.veraPage === 'send' ? vera.send.title : this.welcome !== null && (this.mode === 'board' || this.mode === 'consent') ? training.title : this.mode === 'signin' || this.mode === 'consent' ? q.app.shellTitle
      : this.mode === 'board' || this.mode === 'done' ? q.app.boardTitle
        : this.openSurface ? this.openSurface.windowTitle
          : q.app.title;
    const c = aero.windowFrame(ctx, 0, 0, winW, winH, title);
    this.rects.push({ ...c.minBox, id: 'win-min' });
    // ⚑ S401 (job 29 D2) — her file in the title bar, once she is signed in (before that there is no account to open)
    if (this.mode === 'board' || this.mode === 'done' || this.mode === 'list') this.drawAccountChip(ctx, title, c.minBox.x);
    this.drawTaskButton(ctx, H, true);
    aero.px(ctx, c.x, c.y, c.w, c.h, ERA3.glass);
    // ⚑ The GUTTER the maximise took away. Windowed, the 14 px of wallpaper on
    //   either side was doing the work of page margin — with the window edge to
    //   edge, right-aligned text (the `n of m applied` counter) ended flush
    //   against the frame and read as clipped. The body still FILLS; only the
    //   layout is inset, which is what a maximised window does anyway.
    const GUTTER = 9;
    const body = { ...c, x: c.x + GUTTER, w: c.w - GUTTER * 2 };
    this.guideContent = { x: body.x, y: body.y, w: body.w, h: body.h };   // ⚑ S429c (H1) — the page's content edges, for the balloon

    if (this.veraPage) this.drawVeraPage(ctx, body);
    else if (this.mode === 'signin') this.drawSignIn(ctx, body);
    else if (this.mode === 'consent') this.drawConsent(ctx, body);
    else if (this.welcomeStep === 'hello') this.drawWelcome(ctx, body);   // ⚑ S433 — the welcome's page
    else if (this.mode === 'board' || this.mode === 'done') this.drawBoard(ctx, body);
    else if (this.openSurface) this.drawSurface(ctx, body, this.openSurface);
    else this.drawList(ctx, body);

    // ⚑ THE LIFT, last of all and over everything: the panel is GRADED, never
    // redrawn. Every pixel above is exactly where and what it was.
    warmGrade(ctx, W, H, this.liftK);
  }

  /** the 2016 machine starting: a wordmark, its services, then the update it
   *  is about to take. Dark panel, cool ink — the era's own palette, before
   *  any of the era's own chrome exists yet. */
  private drawBoot(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    px(ctx, 0, 0, W, H, ERA3.taskBot);
    const age = this.arrivalT - DARK_SECONDS;
    const cx = Math.round(W * 0.5);
    setFont(ctx, 26);
    ctx.fillStyle = ERA3.accentHi;
    const tw = ctx.measureText(ARRIVAL.bootTitle).width;
    ctx.fillText(ARRIVAL.bootTitle, cx - Math.round(tw / 2), Math.round(H * 0.30));
    drawLambMark(ctx, cx + Math.round(tw / 2) + 14, Math.round(H * 0.30) + 4, 1.4);

    const shown = Math.min(ARRIVAL.bootLines.length, Math.floor(age / BOOT_LINE_SECONDS) + 1);
    setFont(ctx, 13);
    ctx.fillStyle = ERA3.grey;
    for (let i = 0; i < shown; i++) {
      ctx.fillText(ARRIVAL.bootLines[i], Math.round(W * 0.30), Math.round(H * 0.46) + i * 22);
    }
    if (age >= ARRIVAL.bootLines.length * BOOT_LINE_SECONDS) {
      setFont(ctx, 13);
      ctx.fillStyle = ERA3.accentHi;
      ctx.fillText(ARRIVAL.bootFound, Math.round(W * 0.30),
        Math.round(H * 0.46) + ARRIVAL.bootLines.length * 22 + 8);
    }
    this.progressBar(ctx, W, H, Math.min(1, Math.max(0, age / (this.bootSeconds - DARK_SECONDS))));
    // the same ring that was turning while you were still in the air, brighter:
    // the machine did not start, it woke (Sérgio: "i like the spinner idea for E3")
    drawSpinner(ctx, cx, Math.round(H * 0.80) + 34, 12, this.arrivalT,
      ERA3.accentHi, ERA3.accent, ERA3.greyDk);
  }

  /** ⚑ GracePlatform installing ON VERA'S MACHINE — the changelog-as-thesis
   *  that used to type itself out on Daniel's CRT four seconds before his room
   *  stopped existing. Same six lines, same '+ / = / -' grammar the era ritual
   *  uses everywhere (src/desktop/apps/update.ts), in 2016's palette. */
  private drawInstall(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    px(ctx, 0, 0, W, H, ERA3.taskBot);
    const age = this.arrivalT - this.bootSeconds;
    setFont(ctx, 16);
    ctx.fillStyle = ERA3.white;
    ctx.fillText(ARRIVAL.installTitle, Math.round(W * 0.14), Math.round(H * 0.16));
    const shown = Math.min(ARRIVAL.changelog.length, Math.floor(age / INSTALL_LINE_SECONDS));
    setFont(ctx, 13);
    for (let i = 0; i < shown; i++) {
      const line = ARRIVAL.changelog[i];
      ctx.fillStyle = line.startsWith('-') ? ERA3.amber : line.startsWith('=') ? ERA3.grey : ERA3.accentHi;
      ctx.fillText(line, Math.round(W * 0.14), Math.round(H * 0.30) + i * 22);
    }
    if (age >= ARRIVAL.changelog.length * INSTALL_LINE_SECONDS + INSTALLED_AFTER) {
      setFont(ctx, 13);
      ctx.fillStyle = ERA3.grey;
      ctx.fillText(ARRIVAL.installedLine, Math.round(W * 0.14),
        Math.round(H * 0.30) + ARRIVAL.changelog.length * 22 + 10);
    }
    this.progressBar(ctx, W, H, Math.min(1, Math.max(0, age / this.installSeconds)));
  }

  /** one bar, both screens. No stutter and no glitch: the E2 install's bar
   *  stumbles because the program it is installing is failing; this one does
   *  not fail. It is the smooth one, and that is the point. */
  private progressBar(ctx: CanvasRenderingContext2D, W: number, H: number, k: number): void {
    const bw = Math.round(W * 0.5);
    const bx = Math.round((W - bw) / 2);
    const by = Math.round(H * 0.80);
    px(ctx, bx - 1, by - 1, bw + 2, 12, ERA3.greyDk);
    px(ctx, bx, by, bw, 10, ERA3.tray);
    px(ctx, bx, by + 1, Math.round(bw * k), 8, ERA3.accent);
  }

  private drawSignIn(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    // ⚑ S462 (UiB job 44 Part B, E3-01 change 3; Material Design's 2016 text fields and the 2016 web sign-in) — A CENTRED SIGN-IN
    //   CARD on the platform's soft ground: the platform's name, the greeting, her role, two fields the browser has already filled
    //   (the autofill yellow of the time; drawn, never typed in: R28's input law), and one full-width Sign in. The day's line sits
    //   quietly under the card. It was the greeting at 26 px, the line, the role and a button on the bare ground. Lambient's lane
    //   keeps its band at the foot; the card stays clear of the Start panel when that is open.
    const panel = this.startPanel.open && this.startPanelCalm() ? this.startPanelRect(c) : null;
    const areaW = panel ? panel.x - c.x - 14 : c.w;
    const CW = Math.min(300, areaW - 24), CH = 204;
    const cx = c.x + Math.round((areaW - CW) / 2);
    const laneTop = c.y + c.h - 82;
    setFont(ctx, 11);
    const sub = wrapText(ctx, q.app.signInSub, Math.min(areaW - 24, CW + 80));
    const subLead = Math.round(textPx(11, 'e3')) + 4;
    const cy = Math.max(c.y + 10, Math.min(c.y + 24, laneTop - 12 - CH - 10 - sub.length * subLead));
    px(ctx, cx + 1, cy + CH, CW, 2, ERA3.glassEdge);
    px(ctx, cx + CW, cy + 1, 1, CH, ERA3.glassEdge);
    px(ctx, cx, cy, CW, CH, ERA3.white);
    const ix = cx + 18, iw = CW - 36;
    let y = cy + 14;
    setFont(ctx, 11, 'bold'); ctx.fillStyle = ERA3.accent; ctx.fillText(q.app.signInMark, ix, y);
    y += Math.round(textPx(11, 'e3')) + 8;
    setFont(ctx, 18); ctx.fillStyle = ERA3.titleText; ctx.fillText(q.app.signInGreeting, ix, y);
    y += Math.round(textPx(18, 'e3')) + 3;
    setFont(ctx, 10); ctx.fillStyle = ERA3.grey; ctx.fillText(q.app.roleBadge, ix, y);
    y += Math.round(textPx(10, 'e3')) + 10;
    const field = (label: string, value: string): void => {
      setFont(ctx, 8); ctx.fillStyle = ERA3.accent; ctx.fillText(label, ix, y);
      const fy = y + Math.round(textPx(8, 'e3')) + 2;
      px(ctx, ix, fy, iw, 17, ERA3.autofill);
      setFont(ctx, 11); ctx.fillStyle = ERA3.titleText; ctx.fillText(value, ix + 4, fy + 3);
      px(ctx, ix, fy + 17, iw, 1, ERA3.accent);
      y = fy + 24;
    };
    field(q.app.signInUser, q.app.signInUserValue);
    field(q.app.signInPassword, '••••••••');
    const bh = 30, by = cy + CH - bh - 14;
    aero.button(ctx, ix, by, iw, bh, q.app.signInButton, { primary: true, tone: 'good', size: 14 });
    this.rects.push({ x: ix, y: by, w: iw, h: bh, id: 'signin' });
    setFont(ctx, 11); ctx.fillStyle = ERA3.greyDk;
    sub.forEach((ln, i) => { const lw = ctx.measureText(ln).width; ctx.fillText(ln, c.x + Math.round((areaW - lw) / 2), cy + CH + 12 + i * subLead); });
    this.drawStartPanel(ctx, c);
    if (!this.personalQuiet) { drawLambMark(ctx, c.x + c.w - 20, c.y + 10, 1.6); if (!this.lambyGuide?.active) this.drawLambientLane(ctx, c, LAMBIENT.greet); }
  }

  /**
   * ⚑ THE BOARD (stage 3) — the day, as tiles.
   *
   * Design rules taken from ERA3_NARRATIVE.md §3 and held to literally:
   *  · **any order** — no tile is first, none is recommended, none is dimmed
   *    for being "not yet";
   *  · **completed tiles grey out** — and that is the ONLY feedback. No count,
   *    no bar, no score, no congratulation. The frame never plays;
   *  · ⚑ **legible as a thumbnail before it is legible as text** (Sérgio: "the
   *    Grace software is so filled with text… we need something more dynamic"),
   *    so each tile leads with a PICTURE of the thing — a page of her writing,
   *    or, for Noa, the frame she actually sent.
   *
   * The satire is in the header and it is meant to collapse: "Start anywhere.
   * The order is yours" is a real freedom, offered sincerely, about the one
   * variable that does not matter. Everything the board can be arranged into
   * ends the same way.
   */
  /** ⚑ S425 (storyboard beat 9) — Look back: Kindredraft's page opens on her story as GracePlatform published it. The record is
   *  quiet while it is up (no guide, glow or music), and the phone holds its messages (her Notes come here, beat 10). */
  private openMemory(): void {
    this.memoryCard = null; this.veraPage = 'record'; this.memoryT = 0;
    this.phone.bannersHidden = true;
    veraDay.recordOpened = true; veraDay.quiet = true;
    this.lambyGuide?.press('lg-x'); this.startPanel.close(); this.pauseOpen = false;
    this.bump();
  }
  /* (⚑ S439 — S425's turn of the page to her own words, `turnMemory`, and S434's press for it, See what you wrote (`memory-see`), are
   *  retired: her story as published and her own words are on the one page (drawMemoryPage). 3a96a24b holds them.) */
  /** ⚑ S425 — Close on the memory page: back to the board. ⚑ S428 (UiB job 38 A2 row 6) — and a Notes notification on her phone (her
   *  Notes no longer open by themselves after a breath; she opens them, row 7). */
  private closeMemory(): void {
    if (this.veraPage !== 'record') return;
    this.veraPage = null; this.mode = 'board';
    veraDay.recordClosed = true; veraDay.quiet = false;
    this.phone.bannersHidden = false;
    if (this.memoryStage === 'idle') { this.memoryStage = 'notice'; this.phone.noticeNotes(); }
    this.bump();
  }
  /* (⚑ S428 — S425's `memoryPageStill` (the memory page left open while the evening came over it) is retired: her Notes come only
   *  once she has closed it. 40a59042.) */
  /** ⚑ S425 — her Notes are on her phone (or its lock screen, Nuala's message landing): a felt beat (nothing speaks, glows or plays)
   *  ⚑ S428: from her opening the Notes to Nuala's message read */
  private get memoryForward(): boolean { return this.memoryStage === 'notes' || this.memoryStage === 'lock'; }
  /** ⚑ S425 — the memory's clock (Act II, beats 8–10), each step on the one before it, nothing on a timer she must beat */
  private updateMemory(dt: number): void {
    // beat 8 — Not now works once. ⚑ S428 (A2 row 5b): the card comes back, Look back alone, the next time she RETURNS to the board
    //   (she has left it — a job, a card, the menu, the window put down — and is back on it), not after quiet seconds
    if (this.memoryDeclined && !this.memoryCard && !veraDay.recordOpened) {
      if (!this.boardPlain) this.memoryLeft = true;
      else if (this.memoryLeft && !this.phone.voiceBusy) { this.memoryCard = 'again'; this.memoryLeft = false; this.bump(); }
    }
    // beat 9 — ⚑ S434 (UiB job 40 Part B item 1; his call 1 on job 38, "didint see that", and his rule "The automatic is 2026 not
    //   2016"): the page waits for HER press, See what you wrote, to turn to her own words; it no longer turns by itself once the
    //   published story has had its reading time (S425's turn, kept by S428 as A2 row 5). `memoryT` still counts each face's seconds
    //   for the probes; nothing reads it to move the story.
    if (this.veraPage === 'record') this.memoryT += dt;
    // beats 10–11 — ⚑ S428 (A2 rows 6–9): each on her act. Closing the page put the Notes notification on her phone (`closeMemory`).
    if (this.memoryStage === 'notice') {
      // row 7 — she opened it (the notification, or the Notes app): her Notes, and her line typing there (phoneE3)
      if (this.phone.conductingNotes || this.phone.notesClosed || this.phone.noticeId !== 'notes') { this.memoryStage = 'notes'; this.bump(); }
    } else if (this.memoryStage === 'notes') {
      // row 8 — her line written, she closed the Notes: the phone locked; Nuala's message lands there, after a breath (phoneE3)
      if (this.phone.notesClosed) { this.memoryStage = 'lock'; this.earn('nuala'); this.bump(); }
    } else if (this.memoryStage === 'lock') {
      // row 9 — she opened Nuala's message and it has had its reading time: the group's notification, Bea's first line in it
      if (this.phone.readDone('nuala') && !this.phone.conductingNotes) {
        this.memoryStage = 'done'; this.armMalta(true); this.phone.noticeNews();
        this.bump();
      }
    }
  }
  /** ⚑ S425 — the probes' handle on Act II (read-only) */
  get memoryState(): Record<string, unknown> {
    return { card: this.memoryCard, declined: this.memoryDeclined, page: this.veraPage === 'record' ? 'both' : null,
      pageT: Math.round(this.memoryT * 10) / 10, stage: this.memoryStage, slide: 0, notes: this.phone.notesNow };
  }

  /** ⚑ S425 (UiB job 35 Part D, Act II, storyboard beat 8; his 20 Nov 16-13/16-14: "Kindredraft as a memory, like Facebook's") —
   *  Kindredraft's small card over the board, in the page's own colours: "Kindredraft · Memories", "You have a memory from 2014.",
   *  "Look back at your story?", Look back · Not now (Look back alone when it comes back). No text box, no typing, no Install.
   *  (S362's Install card with its DRAFT box, `drawStoryOffer`, is retired; 76d0671d holds it.) Its body takes a press and
   *  nothing under it is offered (S406 / H2). */
  private drawMemoryCard(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    const M = vera.memory, again = this.memoryCard === 'again';
    const w = Math.min(340, c.w - 32), h = 120, x = c.x + Math.floor((c.w - w) / 2), y = c.y + 62;
    this.cover('kindredraft', x, y, w + 3, h + 4);
    px(ctx, x + 3, y + 4, w, h, ERA3.glassEdge); px(ctx, x, y, w, h, ERA3.white);
    px(ctx, x, y, w, 28, ERA3.titleA); px(ctx, x, y + 27, w, 1, ERA3.glassEdge);
    studioFont(ctx, 13, true); ctx.fillStyle = ERA3.titleText; ctx.fillText(M.card, x + 12, y + 7);
    studioFont(ctx, 14); ctx.fillStyle = ERA3.ink; ctx.fillText(M.line, x + 12, y + 40);
    studioFont(ctx, 12); ctx.fillStyle = ERA3.greyDk; ctx.fillText(M.ask, x + 12, y + 62);
    const bh = 26, by = y + h - bh - 10;
    studioFont(ctx, 12);
    const lw = Math.ceil(ctx.measureText(M.look).width) + 30, nw = Math.ceil(ctx.measureText(M.notNow).width) + 26;
    const lx = x + w - 12 - lw;
    aero.button(ctx, lx, by, lw, bh, M.look, { primary: true, size: 12 });
    if (!again) aero.button(ctx, lx - 8 - nw, by, nw, bh, M.notNow, { size: 12 });
    // its own buttons first (above the cover), then nothing else under it
    if (!again) this.rects.unshift({ x: lx - 8 - nw, y: by, w: nw, h: bh, id: 'memory-notnow' });
    this.rects.unshift({ x: lx, y: by, w: lw, h: bh, id: 'memory-look' });
  }

  /** ⚑ S425 (storyboard beat 9; 16-14) — KINDREDRAFT'S MEMORY PAGE, "Vera · 2014". (S425: her story as GracePlatform published it,
   *  then, turned, her own words as she sent them, the cuts struck through in the same red as Renata's (S386's own cut, moved here from
   *  the end of Lesson 1); S426: on one paper in the middle; S434: turned only by her press, See what you wrote.) Felt reading: no
   *  guide, glow, audio or filing. (S307's record — As published / As sent, the filed tag, the mentor's note, the footer, Next, Close
   *  record — is retired: veraSurfaces `drawVeraArchive` at 76d0671d.)
   *  ⚑ S439 (UiB job 41 B5; his call on the 28 Nov run, C15: "Maybe this doesn't need to be a two button. It could just be one panel …
   *  so we can reduce the amount of clickings"; his "Yes to all three") — ONE PAGE: her story as published and her own words side by
   *  side, each on its paper under a small label (`publishedLabel`, `ownLabel`): the published story on the left with the rule it was
   *  edited with under it, her own words on the right with the platform's cuts struck through in red. See what you wrote is gone;
   *  Close alone, on the page's right (S429 C4). Both papers the same height, the type as large as the page lets both fit (14 down to
   *  11); a line is never cut. `memoryView` is the probes' handle on what was drawn. */
  memoryView: { size: number; page: { x: number; y: number; w: number; h: number }; papers: { x: number; y: number; w: number; h: number }[];
    lines: { t: string; paper: number; x0: number; x1: number; y0: number; y1: number }[]; labels: { t: string; x: number; y: number }[]; edited: { y0: number; y1: number }; close: { x: number; y: number; w: number; h: number } } | null = null;
  private drawMemoryPage(ctx: CanvasRenderingContext2D, a: aero.AeroContent): void {
    const M = vera.memory as typeof vera.memory & { publishedLabel: string; ownLabel: string }, x = a.x + 12, w = a.w - 24;
    px(ctx, a.x, a.y, a.w, a.h, ERA3.sysBand);
    px(ctx, a.x, a.y, a.w, 39, ERA3.titleA);
    studioFont(ctx, 18, true); ctx.fillStyle = ERA3.titleText; ctx.fillText(vera.visual.archiveBrand, x, a.y + 7);
    studioFont(ctx, 13); const tw = Math.ceil(ctx.measureText(vera.visual.archiveTitle).width);
    ctx.fillText(vera.visual.archiveTitle, a.x + a.w - 12 - tw, a.y + 11);
    const top = a.y + 50, bh = 28, by = a.y + a.h - bh - 4;
    const paper = (px0: number, py0: number, pw: number, ph: number): void => {
      px(ctx, px0 + 2, py0 + 2, pw, ph, ERA3.glassEdge); px(ctx, px0, py0, pw, ph, ERA3.white); px(ctx, px0, py0, pw, 1, ERA3.glassEdge);
    };
    // the two papers, side by side in the page's width: the published story left, her own words right
    const GAP = 14, LABEL = 19, EDIT_STEP = 14;
    const pw = Math.floor((Math.min(w, 600 + GAP) - GAP) / 2), px0 = a.x + Math.floor((a.w - (2 * pw + GAP)) / 2), px1 = px0 + pw + GAP;
    studioFont(ctx, 11); const edited = wrapText(ctx, M.editedWith, pw);
    const py = top + LABEL, room = by - 8 - (8 + edited.length * EDIT_STEP) - py;
    const runs: TextRun[] = vera.ownCut.runs.map(r => ({ text: r.t, state: r.cut ? 'cut' : 'kept' }));
    let size = 14, pub: string[] = [], own: TextRun[][] = [], ph = 0;
    const lay = (sz: number): void => {
      studioFont(ctx, sz); pub = wrapText(ctx, vera.record.publishedText, pw - 28); own = this.wrapRuns(ctx, runs, pw - 36);
      ph = 24 + Math.max(pub.length, own.length) * (sz + 6);
    };
    for (; size > 11; size--) { lay(size); if (ph <= room) break; }
    if (size === 11) lay(11);
    const step = size + 6;
    const lines: { t: string; paper: number; x0: number; x1: number; y0: number; y1: number }[] = [];
    // the labels over the papers, small, in the page's own grey
    studioFont(ctx, 11, true); ctx.fillStyle = ERA3.greyDk;
    ctx.fillText(M.publishedLabel, px0, top); ctx.fillText(M.ownLabel, px1, top);
    paper(px0, py, pw, ph); paper(px1, py, pw, ph);
    // her story as GracePlatform published it
    studioFont(ctx, size); ctx.fillStyle = ERA3.ink;
    pub.forEach((ln, i) => {
      const ly = py + 12 + i * step; ctx.fillText(ln, px0 + 14, ly);
      lines.push({ t: ln, paper: 0, x0: px0 + 14, x1: Math.round(px0 + 14 + ctx.measureText(ln).width), y0: ly, y1: ly + size + 3 });
    });
    // her own words as she sent them, the platform's cuts struck through in red
    px(ctx, px1 + 12, py + 12, 3, ph - 24, ERA3.memberSpine);
    own.forEach((line, i) => {
      let lx = px1 + 24; const ly = py + 12 + i * step;
      for (const part of line) {
        const tw2 = ctx.measureText(part.text).width;
        ctx.fillStyle = part.state === 'cut' ? ERA3.alarm : ERA3.ink;
        ctx.fillText(part.text, lx, ly);
        if (part.state === 'cut') {   // the strike starts at the word, not at the space before it
          const lead = ctx.measureText(part.text.match(/^\s*/)?.[0] ?? '').width;
          px(ctx, Math.round(lx + lead), ly + Math.round(size / 2), Math.round(tw2 - lead), 1, ERA3.alarm);
        }
        lx += tw2;
      }
      lines.push({ t: line.map((p) => p.text).join(''), paper: 1, x0: px1 + 24, x1: Math.round(lx), y0: ly, y1: ly + size + 3 });
    });
    // under the published story, small: the rule it was edited with (Lesson 1's)
    studioFont(ctx, 11); ctx.fillStyle = ERA3.greyDk;
    const ey = py + ph + 8;
    edited.forEach((ln, i) => ctx.fillText(ln, px0, ey + i * EDIT_STEP));
    // Close, alone, at the page's right (⚑ S429 C4; his 26 Nov: "the button should be on the right side and not on the left")
    studioFont(ctx, 12);
    const cw = Math.ceil(ctx.measureText(M.close).width) + 34, bx = x + w - cw;
    aero.button(ctx, bx, by, cw, bh, M.close, { primary: true, size: 12 });
    this.rects.push({ x: bx, y: by, w: cw, h: bh, id: 'memory-close' });
    this.memoryView = { size, page: { x: a.x, y: a.y, w: a.w, h: a.h }, papers: [{ x: px0, y: py, w: pw, h: ph }, { x: px1, y: py, w: pw, h: ph }], lines,
      labels: [{ t: M.publishedLabel, x: px0, y: top }, { t: M.ownLabel, x: px1, y: top }], edited: { y0: ey, y1: ey + edited.length * EDIT_STEP }, close: { x: bx, y: by, w: cw, h: bh } };
    // the evening still comes: the campaign kit's pop-in, over the still page (Act III's first beat, as built)
    if (this.kitPopin) this.drawKitPopin(ctx, a);
  }

  /** ⚑ S362 / H41 (his headset, 10 Nov, 21:11: the campaign kit "should arrive as a pop-in marked urgent") — the kit's arrival: a
   *  window that pops in over the board, in the platform's own voice (operable register: it may be loud), with a red URGENT band
   *  that flashes. Opening it is the press; if it is left the platform opens the kit itself (KIT_POPIN_AUTO). Never the frame. */
  private drawKitPopin(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    const k = vera.kit;
    // ⚑ S426 — sized to its one line now ("GracePlatform chose your story."; was 156 px for the three-line wait)
    studioFont(ctx, 13); const urgent = wrapText(ctx, k.urgentLine, Math.min(380, c.w - 32) - 28).slice(0, 4);
    const w = Math.min(380, c.w - 32), h = 30 + 14 + urgent.length * 18 + 14 + 28 + 10, x = c.x + Math.floor((c.w - w) / 2), y = c.y + 50;
    const flash = reducedMotion() || Math.floor(this.kitPopinT * 2) % 2 === 0;   // ⚑ S428: still under reduced motion
    this.cover('urgent', x - 2, y - 2, w + 6, h + 7);   // S406 / H2: the URGENT card's whole face is its press (below)
    px(ctx, x + 4, y + 5, w, h, ERA3.greyDk); px(ctx, x, y, w, h, ERA3.white);
    px(ctx, x - 2, y - 2, w + 4, 2, ERA3.alarm); px(ctx, x - 2, y + h, w + 4, 2, ERA3.alarm); px(ctx, x - 2, y - 2, 2, h + 4, ERA3.alarm); px(ctx, x + w, y - 2, 2, h + 4, ERA3.alarm);
    px(ctx, x, y, w, 30, flash ? ERA3.alarm : ERA3.amber);
    studioFont(ctx, 13, true);
    const tagW = Math.ceil(ctx.measureText(k.urgentTag).width) + 14;
    px(ctx, x + 8, y + 5, tagW, 20, ERA3.white); ctx.fillStyle = ERA3.alarm; ctx.fillText(k.urgentTag, x + 15, y + 8);
    ctx.fillStyle = ERA3.white; ctx.fillText(k.urgentTitle, x + 8 + tagW + 8, y + 8);
    studioFont(ctx, 13); ctx.fillStyle = ERA3.ink;
    urgent.forEach((ln, i) => ctx.fillText(ln, x + 14, y + 44 + i * 18));
    aero.button(ctx, x + w - 150, y + h - 36, 138, 28, k.urgentOpen, { primary: true, size: 13 });
    this.rects.unshift({ x, y, w, h, id: 'kit-popin-open' });
  }

  /** All copy is data. Reading her record is felt: no guide, glow, audio, or witness entry. */
  private drawVeraPage(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    const hit = (r: Rect): void => { this.rects.push(r); };
    if (this.veraPage === 'record') { this.drawMemoryPage(ctx, c); return; }   // ⚑ S425 — Kindredraft's memory page
    if (this.veraPage === 'send') {
      drawVeraDistribution(ctx, c, this.runs(SUBMISSIONS[0], false).map(r => r.text).join(''), this.sendReceipt, hit); return;
    }
    if (this.takenDown) { drawRetainedCopies(ctx, c, this.kitApproved, hit); return; }
    // ⚑ S327 / T23 + T24 (his 8 Nov: "impossible to understand what this is… different fonts"; "the Malta thing, what's
    //   happening?") — ONE family (the 2016 platform sans, as every other Vera page), a heading that says what it is,
    //   ONE plain line saying why it is here (Malta's parliament voted; the network's campaign answers), the three
    //   stories as three rows, the small print small, and one primary button.
    // ⚑ S426 (Act III beat 12; his 20 Nov 16-15: "the system chose this for her", "conversion practices" in the network's quote
    //   marks, the consent and terms cut, "perhaps only Original kept") — the heading "Your story is in the campaign.", the two lines
    //   (Malta has banned what it calls “conversion practices”. / We answer with three stories. We chose yours.), the three rows
    //   (Renata's is the edit she made in Lesson 1), the slogan, "Original kept."; the buttons as built. Approved, the two lines give
    //   way to "Approved. Scheduled for tonight." (as built). The retired lines: s3_vera.json kit `_retiredS426`.
    const k = vera.kit, x = c.x + 16, w = c.w - 32;
    px(ctx, c.x, c.y, c.w, c.h, ERA3.glass);
    studioFont(ctx, 20, true); ctx.fillStyle = ERA3.titleText; ctx.fillText(k.heading, x, c.y + 10);
    studioFont(ctx, 14); ctx.fillStyle = ERA3.ink;
    let yy = c.y + 42;
    for (const t of this.kitApproved ? [k.approved] : [k.intro, k.answer]) for (const line of wrapText(ctx, t, w)) { ctx.fillText(line, x, yy); yy += 19; }
    yy += 6;
    for (const story of k.stories) {
      const [who, ...what] = story.split(' · ');
      px(ctx, x + 2, yy + 2, w, 34, ERA3.glassEdge); px(ctx, x, yy, w, 34, ERA3.white);
      px(ctx, x, yy, 4, 34, ERA3.memberSpine);
      studioFont(ctx, 14, true); ctx.fillStyle = ERA3.ink; ctx.fillText(who, x + 14, yy + 10);
      studioFont(ctx, 13); ctx.fillStyle = ERA3.greyDk; ctx.fillText(what.join(' · '), x + 130, yy + 11);
      yy += 40;
    }
    yy += 4;
    studioFont(ctx, 11); ctx.fillStyle = ERA3.greyDk;
    for (const t of [k.footer, k.kept]) for (const line of wrapText(ctx, t, w)) { ctx.fillText(line, x, yy); yy += 14; }
    const by = c.y + c.h - 40, bh = 30;
    const button = (id: string, label: string, bx: number, bw: number, primary = false): void => {
      aero.button(ctx, bx, by, bw, bh, label, { primary, size: 12 });
      this.rects.push({ x: bx, y: by, w: bw, h: bh, id });
    };
    button('vera-take-down', k.takeDown, x, 136);
    if (!this.kitApproved) {
      button('vera-kit-close', k.back, x + w - 276, 118);
      button('vera-kit-approve', k.approve, x + w - 150, 150, true);
    } else button('vera-kit-close', k.back, x + w - 150, 150, true);
  }

  /* (⚑ S426 — S332's Review page on the board, `drawRemovals` — "Automatic review is on", its rows struck one by one, the
   *  takeover's "Intervening now." alert, "Review is still running." / "{n} items could not be reviewed", Back to today — is
   *  retired: storyboard beat 13. The removal is seen in the chat (phoneE3 drawGroup). 17847974 holds it.) */

  private drawBoard(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    // ⚑ S424 (16-8 + 16-11; storyboard beat 1) — TRAINING, and under it her role ("story caretender · in training"); "Choose
    //   any job." is retired (the lessons come in order). Right of it, a small This week button opens the card again.
    // ⚑ S433 (UiB job 40) — the header is the training's kicker: "TRAINING · STEP n OF 4" and its four pips (step 1 the welcome, 2–4
    //   the lessons), the same kicker each lesson's page wears; "TRAINING · DONE" once the three lessons are done
    const litI = this.litLessonIndex(), litId = litI >= 0 ? this.tasks()[litI]?.id : undefined;
    const step = this.welcome !== null ? 1 : this.trainingDone ? TRAINING_STEPS + 1 : litId ? lessonStep(litId) : 0;
    // ⚑ S462 (job 44 B, E3-01 change 1) — the training as a Material 2016 stepper while it runs; its kicker once it is done
    if (step > 0 && step <= TRAINING_STEPS) drawStepper(ctx, c.x, c.y + 2, c.w - 120, step);
    else if (step > 0) drawKicker(ctx, c.x, c.y + 2, c.w - 120, step);
    else { setFont(ctx, 10); ctx.fillStyle = ERA3.greyDk; ctx.fillText(q.app.boardHeading, c.x, c.y + 2); }
    setFont(ctx, 11); ctx.fillStyle = ERA3.grey;
    ctx.fillText(q.app.roleBadge, c.x, c.y + 18);
    px(ctx, c.x, c.y + 36, c.w, 1, ERA3.glassEdge);
    if (!this.memoryCard && this.offer) this.drawOffer(ctx, c, this.offer);
    else if (!this.pauseOpen && this.welcome === null) {
      setFont(ctx, 11); const wbw = Math.ceil(ctx.measureText(q.app.weekButton).width) + 24, wbx = c.x + c.w - wbw, wby = c.y + 4;
      aero.button(ctx, wbx, wby, wbw, 24, q.app.weekButton, { size: 11 });
      this.rects.push({ x: wbx, y: wby, w: wbw, h: 24, id: 'week-open' });
    }

    const tasks = this.tasks();
    const GAP = 14;
    // ⚑ a THREE-COLUMN grid, sized for the six the pool will hold, even while
    //   only one job's surface exists. The shape of the day is part of what the
    //   board says, and a single tile stretched across the window would say
    //   something false about how much of this there is.
    const COLS = 3;
    const rows = Math.max(1, Math.ceil(tasks.length / COLS));
    const tileW = Math.floor((c.w - GAP * (COLS - 1)) / COLS);
    // ⚑ S433 — the welcome's card and This week sit UNDER the tiles, in the band Lambient's lane uses (never over a tile): the tiles
    //   give it the room it needs. (S424's This week lay over the tiles, their edges showing at its sides: 5ae6508a.)
    const cardH = this.welcome !== null ? this.tourCard(ctx, c, null) : this.pauseOpen ? this.weekCard(ctx, c, null) : 0;
    // ⚑ the LANE's height is part of the budget. With six tiles on two rows the
    //   bottom row was running under Lambient's band — reserve it here rather
    //   than discovering the overlap in a screenshot for the fourth time.
    const avail = c.h - 52 - Math.max(82, cardH ? cardH + 18 : 0);
    // ⚑ S462 (job 44 B, E3-02 change 1; Material Design, Cards, 2016) — a card is its 16:9 media area and its label block, no taller
    const tileH = Math.min(196, Math.round(tileW * 9 / 16) + TILE_LABELS, Math.floor((avail - GAP * (rows - 1)) / rows));
    const top = c.y + 52;
    const tileAt: Rect[] = [];
    tasks.forEach((t, i) => {
      const x = c.x + (i % COLS) * (tileW + GAP);
      const y = top + Math.floor(i / COLS) * (tileH + GAP);
      this.drawTile(ctx, x, y, tileW, tileH, t, i);
      tileAt.push({ x, y, w: tileW, h: tileH, id: 'task-' + i });
    });
    // ⚑ S433 — during the welcome the tiles are shown, not opened: only the card's Next moves on (no tile is published to press)
    if (this.welcome !== null) this.rects = this.rects.filter((r) => !r.id.startsWith('task-'));

    // (⚑ S426 — the board's tile after the cascade, "Campaign kit · scheduled" / "2014 original · retained", is retired from the visit:
    //  it stood in a second row the training's one-row board does not have, half over the taskbar (S421's T33–T35), and the last
    //  beat is the group's thread, with nothing of the platform's said over it. s3_vera.json kit `waiting`, `original` kept; 17847974.)

    // ⚑ the caught-up line does NOT replace the board. §7.2: after the break the
    // tasks are "still there, still working, still greyable" — a screen that
    // clears itself cannot carry that, and the version of this that wiped the
    // work away also wiped away the only evidence of what she had done.
    // ⚑ S424 (storyboard beat 7) — the three lessons done: "Training done · 3 of 3" (was "You're caught up." / "No new stories
    //   waiting.", kept in s3_queue.json as the record)
    // ⚑ S433 — "Training done · 4 of 4": the welcome was its first step
    if (this.trainingDone && !cardH) {
      const by = top + rows * (tileH + GAP);
      setFont(ctx, 14); ctx.fillStyle = ERA3.titleText;
      ctx.fillText(q.app.trainingDone.replace('{n}', String(TRAINING_STEPS)).replace('{m}', String(TRAINING_STEPS)), c.x, by);
    }
    // ⚑ THE CONDUCTION, and it obeys the R28 cap: ≤2 lines per beat, and it is
    //   the SYSTEM's lane, never a character standing in the room. The first
    //   time she sees the day, Lambient explains the day; after that it says
    //   what it always says. "They're all the same size to me" is the greying
    //   spoken out loud by the surface that does the greying.
    if (!this.seenBoard) { this.seenBoard = true; this.lambLines = null; }
    // ⚑ and the beat closes when she acts: opening a job replaces it with the
    //   task beat, and by the time she is back here Lambient is down to its one
    //   standing line. Nothing repeats itself at her.
    //   ⚑ S208 / A3 (REVIEW_ROUND_5, ERA16-02) — ONLY the first-task beat closes this way. Every later beat (the
    //   phone, the wait line, the way back, the cascade's "Everything on your board is still there…") was being
    //   wiped here before it was ever drawn; they now stay until she acts.
    //   The first-task beat itself closes on her next press on the board (handleClick).
    // ⚑ S433 — one voice at a time: while the welcome's card or This week is in the band, Lambient's lane waits
    if (!cardH && this.lambLines && (this.lambPriority || !this.lambyGuide?.active)) this.drawLambientLane(ctx, c, this.lambLines);
    if (!this.personalQuiet && !cardH) drawLambMark(ctx, c.x + 8, c.y + c.h - 10, 1.2);
    // ⚑ S229 / W1-A6 — on the board the card becomes a strip UNDER the day's tiles (never over one), and only where
    //   it fits between them and Lambient's lane
    if (this.startPanel.open && this.startPanelCalm() && rows === 1 && !cardH) {
      const sy = top + tileH + 4;
      if (sy + StartPanel.STRIP_H <= c.y + c.h - 42 - 2) {
        for (const b of this.startPanel.drawStrip(ctx, c.x, sy, c.w)) this.rects.push({ ...b, id: 'startpanel-close' });
      }
    }
    // ⚑ S433 — the welcome's card (and the thing it shows, ringed at the end of `draw`), or This week
    const cardY = c.y + c.h - cardH - 2;
    // ⚑ S433 — one voice at a time: while Lambient's balloon (asked for) or the Start menu is up, the welcome's card waits — its place
    //   kept (nothing moves), the balloon in the band it always takes under the tiles; it is back when they close
    // ⚑ S433b — and This week the same (the balloon's place is the band the card stands in)
    const cardWaits = (this.welcome !== null || this.pauseOpen) && (!!this.lambyGuide?.active || this.startMap.active);
    if (cardWaits) this.welcomeRing = null;
    else if (this.welcome !== null) {
      const ws = WELCOME_STEPS[this.welcome];
      const union = tileAt.length ? { x: tileAt[0].x, y: tileAt[0].y, w: tileAt[tileAt.length - 1].x + tileAt[tileAt.length - 1].w - tileAt[0].x, h: tileH, id: 'tiles' } : null;
      this.welcomeRing = ws === 'board' ? union : ws === 'lesson' ? (tileAt[litI] ?? union) : ws === 'lambient' ? 'lg-tray' : ws === 'phone' ? 'mirror' : ws === 'record' ? 'account-activity' : null;
      this.tourCard(ctx, c, cardY);
    } else if (this.pauseOpen) {
      this.welcomeRing = this.weekFromWelcome && litI >= 0 ? (tileAt[litI] ?? null) : null;
      this.weekCard(ctx, c, cardY);
    } else this.welcomeRing = null;
    // ⚑ S362 / H41 + H42b — the two pop-ins sit over the board, last, so nothing is drawn across them
    if (this.memoryCard) this.drawMemoryCard(ctx, c);
    if (this.kitPopin) this.drawKitPopin(ctx, c);
  }

  /** ⚑ S433 — where the ring's target sits, for the card's notch: above the card (a tile), or to its right (the Handset Window) */
  private trayAt: Rect | null = null;
  private ringPoint(): { side: 'up' | 'down' | 'right'; x: number } | null {
    const t = this.welcomeRing;
    if (!t) return null;
    if (typeof t !== 'string') return { side: 'up', x: t.x + Math.round(t.w / 2) };
    if (t === 'mirror') return { side: 'right', x: 0 };
    // (Lambient's button sits right under the card, and her record far above the tiles: the ring alone points there, no notch)
    return null;
  }
  /** a card's notch toward what it shows: a small pixel triangle in the card's own white, on its edge */
  private drawNotch(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    const p = this.ringPoint();
    if (!p) return;
    const N = 6;
    if (p.side === 'right') {
      const cy = y + Math.round(h / 2);
      for (let i = 0; i < N; i++) { px(ctx, x + w + i, cy - (N - 1 - i), 1, 2 * (N - 1 - i) + 1, ERA3.white); }
      return;
    }
    const cx = Math.max(x + 12 + N, Math.min(x + w - 12 - N, p.x));
    for (let i = 0; i < N; i++) {
      if (p.side === 'up') px(ctx, cx - i, y - N + i, 2 * i + 1, 1, ERA3.white);
      else px(ctx, cx - i, y + h + N - 1 - i, 2 * i + 1, 1, ERA3.white);
    }
  }
  /** the card's own frame: white, a hairline, the platform's blue along its top */
  private cardFrame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    px(ctx, x - 1, y - 1, w + 2, h + 2, ERA3.glassEdge);
    px(ctx, x, y, w, h, ERA3.white);
    px(ctx, x, y, w, 3, ERA3.accent);
  }

  /**
   * ⚑ S433 (UiB job 40) — THE WELCOME'S CARD, under the board's tiles: its kicker ("WELCOME · n OF 5 · THE THING"), on Lambient's card
   * Lambient's answer to hers (once, in its tag), the platform's words about the thing ringed above it, and Next. Measured with
   * `y` null (its height), drawn with a `y`. As tall as its words; nothing cut.
   */
  private tourCard(ctx: CanvasRenderingContext2D, c: aero.AeroContent, y: number | null): number {
    if (this.welcome === null) return 0;
    const ws = WELCOME_STEPS[this.welcome], part = WELCOME_PART[ws] ?? 1;
    const T = training.tour as unknown as Record<string, string>;
    const name = training.hello.parts[part - 1].toUpperCase();
    const kicker = T.kicker.replace('{n}', String(part)).replace('{name}', name);
    const PAD = 12, BW = 84, BH = 28;
    const bodyW = c.w - PAD * 2 - BW - 14;
    const kH = kickerHeight();
    const reply = ws === 'lambient' && this.welcomeReply ? { line: this.welcomeReply, voice: 'lambient' as const } : null;
    studioFont(ctx, 11);
    const replyH = reply ? measureLambientNote(ctx, bodyW, reply) + 4 : 0;
    setFont(ctx, 12);
    const lead = Math.round(textPx(12, 'e3')) + 4;
    const lines = wrapText(ctx, T[ws] ?? '', bodyW);
    const h = 3 + 8 + kH + 5 + replyH + lines.length * lead + 8;
    if (y === null) return Math.max(h, BH + 22);
    const H = Math.max(h, BH + 22), x = c.x;
    this.tourCardAt = { x, y, w: c.w, h: H };   // ⚑ S462: the tour's dim leaves the card lit
    this.cardFrame(ctx, x, y, c.w, H);
    this.drawNotch(ctx, x, y, c.w, H);
    let ty = y + 3 + 8;
    setFont(ctx, 9); ctx.fillStyle = ERA3.greyDk; ctx.fillText(kicker, x + PAD, ty);
    ty += kH + 5;
    if (reply) { studioFont(ctx, 11); drawLambientNote(ctx, x + PAD, ty, bodyW, reply); ty += replyH; }
    setFont(ctx, 12); ctx.fillStyle = ERA3.titleText;
    lines.forEach((ln, i) => ctx.fillText(ln, x + PAD, ty + i * lead));
    const bx = x + c.w - PAD - BW, by = y + Math.round((H - BH) / 2) + 1;
    aero.button(ctx, bx, by, BW, BH, T.next, { primary: true, size: 12 });
    this.rects.push({ x: bx, y: by, w: BW, h: BH, id: 'welcome-next' });
    return H;
  }

  /**
   * ⚑ S207 — "This week": the platform's own card. ⚑ S424 — the first thing after her answer to Lambient, with Begin.
   * ⚑ S433 (UiB job 40) — THE WELCOME'S LAST CARD, under the tiles like the tour's (never over a tile): its lead closes the tour
   * ("That's the tour, Vera. Your lessons are next."), what else the week holds (Heartwood's set), and Begin, which opens the lit
   * lesson (step 2), ringed above it. The lessons are on the tiles and the phone was shown on its own card, so neither is listed
   * again. Reopened from the board's This week button it leads with the week (`weekLeadAgain`), and its button is Close once no
   * lesson is lit. Measured with `y` null, drawn with a `y`.
   */
  private weekCard(ctx: CanvasRenderingContext2D, c: aero.AeroContent, y: number | null): number {
    const P = pauseWords('e3') as unknown as { title: string; weekLead: string; weekLeadAgain: string; begin: string; beginStep?: string; close: string };
    const lines = (pauseCopy.pause.e3 as unknown as { week: string[] }).week;
    const PAD = 12, BW = 96, BH = 28;
    const bodyW = c.w - PAD * 2 - BW - 14;
    const kH = kickerHeight();
    const lead = this.weekFromWelcome ? P.weekLead : P.weekLeadAgain;
    studioFont(ctx, 13, true);
    const leadLead = Math.round(textPx(13, 'e3')) + 4;
    const leadLines = wrapText(ctx, lead, bodyW);
    setFont(ctx, 12);
    const rowLead = Math.round(textPx(12, 'e3')) + 4;
    const rows = lines.map((l) => wrapText(ctx, l, bodyW - 16));
    const h = 3 + 8 + kH + 5 + leadLines.length * leadLead + 2 + rows.reduce((n, r) => n + r.length, 0) * rowLead + 8;
    const H = Math.max(h, BH + 22);
    if (y === null) return H;
    const x = c.x;
    // ⚑ S406 / H2 — the card takes a press anywhere on it; its button is the one thing on it that answers
    this.cover('this-week', x - 1, y - 1, c.w + 2, H + 2);
    this.cardFrame(ctx, x, y, c.w, H);
    this.drawNotch(ctx, x, y, c.w, H);
    let ty = y + 3 + 8;
    setFont(ctx, 9); ctx.fillStyle = ERA3.greyDk; ctx.fillText(P.title.toUpperCase(), x + PAD, ty);
    ty += kH + 5;
    studioFont(ctx, 13, true); ctx.fillStyle = ERA3.titleText;
    leadLines.forEach((ln, i) => ctx.fillText(ln, x + PAD, ty + i * leadLead));
    ty += leadLines.length * leadLead + 2;
    setFont(ctx, 12);
    rows.forEach((rs) => {
      px(ctx, x + PAD + 2, ty + Math.round(rowLead / 2) - 4, 5, 5, ERA3.accent);
      rs.forEach((r) => { ctx.fillStyle = ERA3.titleText; ctx.fillText(r, x + PAD + 14, ty); ty += rowLead; });
    });
    const lit = this.litLessonIndex(), begin = lit >= 0;
    const bx = x + c.w - PAD - BW, by = y + Math.round((H - BH) / 2) + 1;
    // ⚑ S438 (UiB job 41 B11; his run: Begin "jump[s] to it") — Begin names where it goes: the lit lesson's step ("Begin step 2")
    const beginLabel = begin && P.beginStep ? P.beginStep.replace('{n}', String(lessonStep(this.tasks()[lit].id))) : P.begin;
    aero.button(ctx, bx, by, BW, BH, begin ? beginLabel : P.close, { primary: true });
    this.rects.push({ x: bx, y: by, w: BW, h: BH, id: begin ? 'week-begin' : 'pause-close' });
    return H;
  }

  /**
   * ⚑ S433 (UiB job 40) — THE WELCOME'S PAGE, the first thing after Sign in: the training's kicker (step 1 of 4, the welcome), the
   * platform greeting its new story caretender by name, what a caretender does and what the training is, the five things the tour will
   * show (numbered, in its order), and Show me around. Nothing on it moves by itself.
   */
  private drawWelcome(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    const W = training.hello;
    const CONTENT_W = Math.min(480, c.w - 48);
    const cx = c.x + Math.round((c.w - CONTENT_W) / 2);
    let y = c.y + 14;
    drawStepper(ctx, cx, y, CONTENT_W, 1);   // ⚑ S462 (E3-01 change 1): the training's stepper, its first step
    y += kickerHeight() + 8;
    setFont(ctx, 24); ctx.fillStyle = ERA3.titleText;
    ctx.fillText(W.heading, cx, y);
    y += Math.round(textPx(24, 'e3')) + 12;
    setFont(ctx, 13); ctx.fillStyle = ERA3.greyDk;
    const lead = Math.round(textPx(13, 'e3')) + 5;
    for (const para of W.body) {
      wrapText(ctx, para, CONTENT_W).forEach((ln) => { ctx.fillText(ln, cx, y); y += lead; });
      y += 6;
    }
    // the tour's five things, in its order (⚑ S438, UiB job 41 B11: no longer numbered — "four steps" and five numbers read as one
    //   count; a blue mark like This week's rows)
    y += 6;
    setFont(ctx, 9); ctx.fillStyle = ERA3.greyDk; ctx.fillText(W.tourLabel, cx, y);
    y += kickerHeight() + 4;
    const n = W.parts.length, GAP = 5, chipW = Math.floor((CONTENT_W - GAP * (n - 1)) / n);
    setFont(ctx, 11);
    const labLead = Math.round(textPx(11, 'e3')) + 3;
    const labs = W.parts.map((p) => wrapText(ctx, p, chipW - 17));
    const chipH = Math.max(32, Math.max(...labs.map((l) => l.length)) * labLead + 12);
    W.parts.forEach((_, i) => {
      const x = cx + i * (chipW + GAP);
      px(ctx, x + 1, y + chipH, chipW, 2, ERA3.glassEdge);
      px(ctx, x, y, chipW, chipH, ERA3.white);
      px(ctx, x + 5, y + Math.round(chipH / 2) - 2, 5, 5, ERA3.accent);
      setFont(ctx, 11); ctx.fillStyle = ERA3.titleText;
      const top = y + Math.round((chipH - labs[i].length * labLead) / 2) + 1;
      labs[i].forEach((ln, k) => ctx.fillText(ln, x + 14, top + k * labLead));
    });
    const bw = 220, bh = 40, bx = cx, by = c.y + c.h - bh - 16;
    aero.button(ctx, bx, by, bw, bh, W.button, { primary: true, size: 15 });
    this.rects.push({ x: bx, y: by, w: bw, h: bh, id: 'welcome-next' });
  }

  /** ⚑ S433 — the ring round what the welcome's card is showing, drawn last (the Handset Window and Lambient's button are drawn after
   *  the board): the board's tiles, the lit lesson, Lambient's taskbar button, the Handset Window, her record in the title bar. The
   *  warm ring of the path (pathGlow), always drawn here: it is the card's own pointer, not the frame's highlight. */
  /** ⚑ S462 — where the tour's card was last drawn (the dim leaves it lit) */
  private tourCardAt: { x: number; y: number; w: number; h: number } | null = null;
  private drawWelcomeRing(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    const t = this.welcomeRing;
    if (!t || this.mode !== 'board' || this.minimised || this.veraPage || this.startMap.active || this.saver || this.lambyGuide?.active) return;
    if (this.welcome === null && !(this.pauseOpen && this.weekFromWelcome)) return;
    let r: { x: number; y: number; w: number; h: number } | null = null, pad = 3;
    if (typeof t !== 'string') r = t;
    else if (t === 'mirror') { if (!this.mirrorAvailable || this.mirrorMin) return; r = { x: W - MIRROR_W, y: 0, w: MIRROR_W, h: H - 30 }; pad = -2; }
    else { r = this.rects.find((h) => h.id === t) ?? null; if (t === 'lg-tray' || t === 'account-activity') pad = 1; }   // tight: on the bars
    if (!r) return;
    // ⚑ S462 (UiB job 44 Part B, E3-01 change 2; Intro.js, captured 19 Nov 2016: http://web.archive.org/web/20161119021937/http://introjs.com:80/,
    //   and Appcues, captured 1 Dec 2016: http://web.archive.org/web/20161201213330/http://www.appcues.com/) — A 2016 PRODUCT TOUR:
    //   the rest of the screen sinks under a dark veil and only the thing the card is showing, and the card itself, stay lit. Only
    //   while the tour runs (not This week after it). The veil only draws: every press under it is as it was (the card's Next moves
    //   the tour on, S433; Start and Lambient's button stay live, R28's free exploration).
    if (this.welcome !== null && this.tourCardAt) {
      const k = this.tourCardAt, p2 = Math.max(pad, 0) + 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.rect(Math.round(r.x - p2), Math.round(r.y - p2), Math.round(r.w + p2 * 2), Math.round(r.h + p2 * 2));
      ctx.rect(k.x - 1, k.y - 1, k.w + 2, k.h + 4);
      ctx.globalAlpha = 0.5; ctx.fillStyle = ERA3.deskTop;
      ctx.fill('evenodd');
      ctx.restore();
    }
    ctx.save();
    ctx.strokeStyle = ERA3.amber; ctx.lineWidth = 2; ctx.globalAlpha = 0.95;
    ctx.strokeRect(Math.round(r.x - pad) + 0.5, Math.round(r.y - pad) + 0.5, Math.round(r.w + pad * 2) - 1, Math.round(r.h + pad * 2) - 1);
    if (pad > 1) {
      ctx.globalAlpha = 0.35;
      ctx.strokeRect(Math.round(r.x - pad - 2) + 0.5, Math.round(r.y - pad - 2) + 0.5, Math.round(r.w + pad * 2 + 4) - 1, Math.round(r.h + pad * 2 + 4) - 1);
    }
    ctx.restore();
  }

  /** ⚑ S227 — THE OFFER, in the board's header, right of TODAY: the platform's one line, its version in small type, and
   *  Install. Not modal (the board stays live under it), not "busy", no badge, no count. Ignoring it declines it. */
  private drawOffer(ctx: CanvasRenderingContext2D, c: aero.AeroContent, u: ToolUpdate): void {
    const line = q.app.updateLine.replace('{tool}', u.tool);
    const ver = q.app.updateVersion.replace('{v}', u.version);
    setFont(ctx, 9);
    const vw = ctx.measureText(ver).width;
    setFont(ctx, 11);
    const tw = Math.max(ctx.measureText(line).width, vw);
    const bw = 70, bh = 22, pad = 8;
    const w = Math.ceil(tw) + bw + pad * 3, h = 32;
    const x = c.x + c.w - w, y = c.y;
    px(ctx, x, y, w, h, ERA3.white);
    px(ctx, x, y, w, 1, ERA3.glassHi);
    px(ctx, x, y + h - 1, w, 1, ERA3.glassEdge);
    px(ctx, x, y, 3, h, ERA3.accent);
    setFont(ctx, 11); ctx.fillStyle = ERA3.titleText;
    ctx.fillText(line, x + pad + 2, y + 4);
    setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
    ctx.fillText(ver, x + pad + 2, y + 19);
    const bx = x + w - bw - pad, by = y + Math.round((h - bh) / 2);
    aero.button(ctx, bx, by, bw, bh, q.app.updateInstall, { primary: true, size: 11 });
    this.rects.push({ x: bx, y: by, w: bw, h: bh, id: 'update-accept' });
  }

  /* (⚑ S433 — S424's `drawPauseCard`, This week over the tiles with the three lessons and the phone listed, is retired: This week is
   *  the welcome's last card now, under the tiles (`weekCard`). 5ae6508a holds it.) */

  /**
   * ⚑ S433 (UiB job 40; his 26 Nov: "I don't fully remember what I had to do") — A LESSON'S HEAD, the same on all three: on its first
   * row the training's kicker (TRAINING · STEP n OF 4, the pips) and what the step teaches (e3_training.json `teaches`; under the
   * kicker if the row cannot hold both); under it the way back's place (`backW`, the caller's button) and the NOW row, tagged NOW: the
   * one thing to do now, the loudest line on the page. The NOW row is as tall as the tallest of the lesson's NOW lines, so the page
   * keeps one layout whatever the moment (Renata's film one size: S357fr). Returns the row's top and height and the content's top.
   */
  private lessonHead(ctx: CanvasRenderingContext2D, c: aero.AeroContent, id: LessonKey, backW: number, moment: string): { rowY: number; rowH: number; top: number } {
    const kx = drawKicker(ctx, c.x, c.y, c.w - 24, lessonStep(id));
    const teach = lessonTeaches(id), kH = kickerHeight();
    studioFont(ctx, 10, true); ctx.fillStyle = ERA3.titleText;
    const lead = Math.round(textPx(10, 'e3')) + 3;
    let rowY: number;
    if (kx + 14 + ctx.measureText(teach).width <= c.x + c.w - 24) {
      ctx.fillText(teach, kx + 14, c.y - 1);
      rowY = c.y + Math.max(kH, lead) + 3;
    } else {
      const lines = wrapText(ctx, teach, c.w - 24);
      lines.forEach((ln, i) => ctx.fillText(ln, c.x, c.y + kH + 1 + i * lead));
      rowY = c.y + kH + 1 + lines.length * lead + 3;
    }
    const nowX = c.x + backW + 10, nowW = c.x + c.w - nowX;
    const rowH = lessonNowMax(ctx, id, nowW);
    drawNowRow(ctx, nowX, rowY, nowW, lessonNow(id, moment), rowH);
    return { rowY, rowH, top: rowY + rowH + 4 };
  }
  /** ⚑ S433 — Lesson 1's moment, for its NOW line: Lambient showing the press (`show`, ⚑ S438: hers to make), a cut being made (and the
   *  example's teaching line read), her turn, the send, done */
  private lessonOneMoment(): string {
    if (this.watch?.phase === 'show' || (!this.watch && !this.watchDone && !this.decisions.has(LESSON_FIRST) && !this.storyDone)) return 'show';   // (its first frame too)
    if (this.cutQueue.length || this.watch) return 'cutting';
    if (this.storyDone) return this.editorSendPending ? 'send' : 'done';
    return 'turn';
  }

  /**
   * ⚑ A MOUNTED JOB, DRAWN. Everything the testimony path gets by hand, a job
   * gets by contract: the same back button (unconditional, nothing warns her),
   * the same Lambient lane when a beat is live, the same body rectangle. The
   * job never sees the window, the taskbar, the era, or the pointer — it draws
   * inside a rectangle and registers hit rects, and that is the whole of it.
   */
  private drawSurface(
    ctx: CanvasRenderingContext2D, c: aero.AeroContent, surface: TaskSurface
  ): void {
    const backW = 96; const backH = 18;
    // ⚑ S433 (UiB job 40) — a lesson's page is headed by the training: its kicker and what the step teaches, then its way back beside
    //   the NOW row (the one thing to do now). The job draws under it (its own heading line is retired: the head carries it).
    const lesson = LESSONS.includes(surface.id) ? surface.id as LessonKey : null;
    const head = lesson ? this.lessonHead(ctx, c, lesson, backW, surface.nowMoment?.() ?? 'turn') : null;
    const backY = head ? head.rowY + Math.round((head.rowH - backH) / 2) : c.y - 2;
    if (this.doneT < 0 && !this.storyDone) {
      aero.button(ctx, c.x, backY, backW, backH, this.boardBackLabel());
      this.rects.push({ x: c.x, y: backY, w: backW, h: backH, id: 'board-back' });
    }
    let area = head ? { x: c.x, y: head.top, w: c.w, h: c.y + c.h - head.top } : { x: c.x, y: c.y + backH + 8, w: c.w, h: c.h - backH - 8 };

    // ⚑ S208 / A18 (ERA16-03, ETHICS-02) — no Lambient lane on a job screen: jobs show people's own words, and
    //   the register law keeps the assistant off them. Its lines wait for the board.

    surface.draw(ctx, area, r => this.rects.push(r));
    this.guideKeepOut = surface.keepOut?.() ?? [];   // ⚑ S429b (G2) — its drawn presses, for Lambient's balloon to keep off
    // ⚑ S283 (headset B, 1 Nov: "you press from the waiting, you read it, and then it suggests a reply, and then it should
    //   be a button down there going says back to today") — a finished job ends in the way back, at the foot of the
    //   column, where the reading ends (the small one at the top stays: leaving half-way is always allowed)
    if (this.doneT >= 0) {
      // ⚑ S429 (UiB job 38 C2) — where the job keeps a clear place for it (`backSlot`: Lesson 2's own top row), it sits there
      // ⚑ S433 — on a lesson's page that slot is the head's own: where Back to Today stood while the lesson ran, beside the NOW row
      const s0 = surface.backSlot?.() ?? null, slot = s0 && head ? { x: c.x, y: backY, w: backW, h: backH } : s0;
      const bw = slot?.w ?? 160, bh = slot?.h ?? 26, bx = slot?.x ?? area.x + area.w - bw, by = slot?.y ?? area.y + area.h - bh - 4;
      // ⚑ S429b (G4) — a slot that gives its height takes the small button's type too (Lesson 2: the top row's 96 × 18, lit)
      aero.button(ctx, bx, by, bw, bh, this.boardBackLabel(), slot?.h ? { primary: true } : { primary: true, size: 11 });
      this.rects.push({ x: bx, y: by, w: bw, h: bh, id: 'board-back' });
    }
    // ⚑ S345 / T52 — the mark sits top right, on the back button's row: at the foot it touched the family job's
    //   "done" lines (familyCalls draws them at the column's bottom left)
    if (!this.personalQuiet) drawLambMark(ctx, c.x + c.w - 14, c.y + 7, 1.0);
  }

  /** one tile: a picture, the job, what is waiting in it, and — when it is
   *  finished — grey. */
  private drawTile(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number,
    t: BoardTask, index: number
  ): void {
    const done = this.taskComplete(t);
    // ⚑ S349 / T44 — a 2016 flat card: white, no outline, lifted by a shadow line along its bottom and right edge
    px(ctx, x + 1, y + h, w, 2, ERA3.glassEdge);
    px(ctx, x + w, y + 1, 1, h, ERA3.glassEdge);
    px(ctx, x, y, w, h, ERA3.white);

    // ⚑ S462 (job 44 B, E3-02 change 1; Material Design, Cards, captured 3 Jun 2016) — A MATERIAL 2016 CARD: the picture fills the
    //   card's top edge to edge (its media area, 16:9 when the board has the room), the title under it in Medium, the note in grey,
    //   and the status chip (NOW, done) at the media's top right. The picture used to sit inset on the white with the NOW tag in
    //   the label block.
    // ⚑ the LABEL BLOCK is a fixed 44 px and the picture takes the rest. It used
    //   to be the other way round, and at six tiles on two rows that left the
    //   picture 25 px tall and the names running off the side of the tile into
    //   the next one. The type also came down (14/11 → 12/10) and both lines are
    //   now CLIPPED TO THE TILE: a job's name may be long, and a name that
    //   overflows into its neighbour is worse than a name that ends in a stop.
    const padX = 10;
    const LABELS = TILE_LABELS;
    const thumbH = Math.max(24, h - LABELS);
    const mounted = this.surfaces.get(t.id);
    // ⚑ S145 — the picture is CLIPPED to its well. With seven tiles on three rows
    //   the well is 24 px tall and three jobs' thumbs (comments, family calls,
    //   the record) drew their second line straight through the job's name —
    //   tour-e3 frame 03. A picture that ends at its edge is the tile's law
    //   already ("clipped to the tile"); this applies it to the picture.
    if (mounted) {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, thumbH); ctx.clip();
      mounted.thumb(ctx, x, y, w, thumbH);
      ctx.restore();
    }
    else if (t.surface === 'testimony') { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, thumbH); ctx.clip(); this.drawStackThumb(ctx, x, y, w, thumbH); ctx.restore(); }

    ctx.save();
    ctx.beginPath(); ctx.rect(x + padX, y + thumbH, w - padX * 2, LABELS); ctx.clip();
    // ⚑ S368 / F02 (his screenshot: "Return the fa…") — a finished job's name wraps short of its "done" tag instead of running
    //   under it, so the name reads whole beside the tag
    setFont(ctx, 11, 'bold'); ctx.fillStyle = ERA3.titleText;   // S462: the title in Medium; the done chip is on the picture now
    wrapText(ctx, t.label, w - padX * 2).slice(0, 2).forEach((line, i) => ctx.fillText(line, x + padX, y + thumbH + 5 + i * 13));
    // ⚑ S424 (call 1) — a lesson's note says where it is in the training: the lit one "Start here", a waiting one "after
    //   Lesson n", a finished one nothing (its "done" tag); a job that is not a lesson keeps its own note
    const lesson = this.lessonState(t.id), li = LESSONS.indexOf(t.id);
    const note = lesson === 'lit' ? q.app.lessonLit : lesson === 'locked' ? q.app.lessonAfter.replace('{n}', String(li + 1))   // ⚑ S433: after step n (a lesson is step i + 2)
      : lesson === 'done' ? '' : t.id === 'testimony' ? polish.queueWaiting.replace('{n}', String(SUBMISSIONS.filter(sb => !this.subComplete(sb)).length)) : t.note;
    // ⚑ S438 (UiB job 41 B11; his run: "Where is it marked now? It says start here.") — the lit lesson is MARKED NOW, with the very tag
    //   the tour promises and the lesson's page carries (trainingPanel drawNowRow): one word for both
    if (lesson !== 'lit') { setFont(ctx, 10); ctx.fillStyle = ERA3.grey; ctx.fillText(note, x + padX, y + thumbH + 31); }
    ctx.restore();
    // ⚑ S462 — the status chip at the media's top right: NOW on the lit lesson (the tour's word), done on a finished job
    if (lesson === 'lit') { setFont(ctx, 8); const tw = Math.ceil(ctx.measureText(note).width) + 8; aero.tag(ctx, x + w - tw - 6, y + 6, note, ERA3.white, ERA3.accent); }
    // the lit lesson wears the platform's blue edge; a waiting one is veiled (its picture still shows what it holds)
    if (lesson === 'lit' && LESSONS.length) {
      px(ctx, x, y, w, 2, ERA3.accent); px(ctx, x, y + h - 2, w, 2, ERA3.accent); px(ctx, x, y, 2, h, ERA3.accent); px(ctx, x + w - 2, y, 2, h, ERA3.accent);
    } else if (lesson === 'locked') {
      ctx.save(); ctx.globalAlpha = 0.5; px(ctx, x + 1, y + 1, w - 2, thumbH - 2, ERA3.glass); ctx.restore();
    }

    if (done) {
      // ⚑ THE GREYING, and it is the whole visual argument of the era: the
      // interface has one gesture for "finished" and it does not distinguish
      // between the kinds of thing it was asked to finish.
      ctx.save();
      ctx.globalAlpha = 0.62;
      px(ctx, x + 1, y + 1, w - 2, h - 2, ERA3.glass);
      ctx.restore();
      setFont(ctx, 8); const dw = Math.ceil(ctx.measureText(q.app.boardDoneTag).width) + 8;
      aero.tag(ctx, x + w - dw - 6, y + 6, q.app.boardDoneTag, ERA3.white, ERA3.greyDk);
    }
    this.rects.push({ x, y, w, h, id: 'task-' + index });
  }

  /** the testimony job's picture: the stories as a STACK, the one she would
   *  open next on top. Noa's tile is the frame she actually sent — nothing is
   *  drawn over it, the same law `drawVideo()` holds to. */
  private drawStackThumb(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number
  ): void {
    const open = SUBMISSIONS.filter(sb => !this.subComplete(sb));
    const front = open[0] ?? SUBMISSIONS[SUBMISSIONS.length - 1];
    const behind = Math.min(2, Math.max(0, open.length - 1));
    for (let i = behind; i > 0; i--) {
      px(ctx, x + i * 5, y + i * 5, w - i * 5, h - i * 5, ERA3.sysBand);
      px(ctx, x + i * 5, y + i * 5, w - i * 5, 1, ERA3.glassEdge);
    }
    const fw = w - behind * 5; const fh = h - behind * 5;
    if (front.video) {
      const fs = Math.min(fw / NOA_FRAME.w, fh / NOA_FRAME.h);
      const vx = Math.round(x + (fw - NOA_FRAME.w * fs) / 2), vy = Math.round(y + (fh - NOA_FRAME.h * fs) / 2);
      // ⚑ S386 — Renata's tile shows the platform's current version of her film: as sent, then as it publishes it
      if (front.id === 1 && front.video.cues) drawRenataFilm(ctx, vx, vy, Math.round(NOA_FRAME.w * fs), Math.round(NOA_FRAME.h * fs), this.cutApplied('hand') ? PUBLISHED_FRAME : SENT_FRAME);
      else drawNoaFrame(ctx, vx, vy, fs, { graded: false });
      if (this.graded(front)) honestLight(ctx, vx, vy, Math.round(NOA_FRAME.w * fs), Math.round(NOA_FRAME.h * fs));
    } else {
      this.drawPageThumb(ctx, x, y, fw, fh, front);
    }
  }

  /**
   * ⚑ THE INITIATION — Lambient asks, and the day starts either way.
   *
   * The FORM is the assistant-onboarding card everyone met once in the middle
   * of the 2010s: the mark, the two friendly lines, the wall of small print,
   * the wake-word opt-in, decline and accept. ⚑ No real product's wording is
   * reused and no real assistant is named or depicted — CLAUDE.md's
   * invented-marks law — and the small print is written fresh, in a genuine
   * disclosure register, out of things this era actually goes on to use. That
   * is where the satire is, and it collapses the second a player recognises an
   * item on the list.
   *
   * ⚑ AND IT IS THE SEQUEL TO ERA 2's CARD. `s2_lamby.json` has
   * `introTitle / introLine1 / introLine2 / introAccept / introDismiss` — the
   * same card, thirteen years earlier, asking for almost nothing. Reading them
   * side by side is the whole argument about what happened in between.
   */
  private drawConsent(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    const cw = Math.min(560, c.w - 40);
    const cx = c.x + Math.round((c.w - cw) / 2);
    // ⚑ S433 (UiB job 40) — Lambient's question is the welcome's third thing shown: its kicker over it, the card moved down by it
    let k = 0;
    if (this.welcome !== null) {
      const T = training.tour as unknown as Record<string, string>;
      setFont(ctx, 9); ctx.fillStyle = ERA3.greyDk;
      ctx.fillText(T.kicker.replace('{n}', '3').replace('{name}', training.hello.parts[2].toUpperCase()), cx, c.y + 4);
      k = kickerHeight() + 6;
    }

    setFont(ctx, 22); ctx.fillStyle = ERA3.titleText;
    ctx.fillText(LAMBIENT.consentTitle, cx, c.y + 6 + k);
    setFont(ctx, 12); ctx.fillStyle = ERA3.grey;
    ctx.fillText(LAMBIENT.consentHello1, cx, c.y + 38 + k);
    ctx.fillText(LAMBIENT.consentHello2, cx, c.y + 56 + k);

    // ⚑ the mark at HERO size, where the friendly ring used to go — and left in
    //   the era's own grey rather than lit up. Lambient's mark is a scattered
    //   thing, not a glowing orb, and a bright bouncing circle here would be
    //   the piece playing along more eagerly than the piece should. The warmth
    //   on this card is in the words; the picture is allowed to be honest.
    if (!this.personalQuiet) drawLambMark(ctx, cx + Math.round(cw / 2), c.y + 120 + k, 9);

    // ⚑ the small print, at small-print size, unabridged. It is not decoration
    //   and it is not a joke: every clause is a thing the era uses later.
    setFont(ctx, 9); ctx.fillStyle = ERA3.greyDk;
    const body = wrapText(ctx, LAMBIENT.consentSmallPrint, cw);
    body.slice(0, 7).forEach((ln, i) => ctx.fillText(ln, cx, c.y + 186 + k + i * 11));

    const wy = c.y + 186 + k + Math.min(7, body.length) * 11 + 10;
    const bs = 12;
    px(ctx, cx, wy, bs, bs, ERA3.field);
    px(ctx, cx, wy, bs, 1, ERA3.fieldEdge);
    px(ctx, cx, wy, 1, bs, ERA3.fieldEdge);
    if (this.wakeWord) { setFont(ctx, 10); ctx.fillStyle = ERA3.accent; ctx.fillText('x', cx + 3, wy + 1); }
    setFont(ctx, 11); ctx.fillStyle = ERA3.greyDk;
    ctx.fillText(LAMBIENT.consentWakeWord, cx + bs + 8, wy + 1);
    this.rects.push({ x: cx, y: wy - 3, w: cw, h: bs + 6, id: 'consent-wake' });

    // ⚑ two answers, the same size, neither preferred. Decline is not smaller,
    //   not greyed, not slower: it is a real button that really works.
    const bw = 120; const bh = 26; const by = c.y + c.h - bh - 8;
    aero.button(ctx, cx + cw - bw * 2 - 12, by, bw, bh, LAMBIENT.consentDecline);
    // ⚑ S158 / R3-66 (Sérgio: 'Not now needs a sticker — "not yet available"'): the platform's
    //   own sticker on the option it would rather you did not take. The button still works
    //   — the dismissal law — and the sticker is the era telling on itself.
    // ⚑ S358 / H09 (his headset, 10 Nov: "lost in the middle… I don't understand why it is there") — it was anchored
    //   at the card's left edge, floating over nothing near Allow; it is now stuck ON "Not now", across its top edge,
    //   so it reads as what it is: the platform's label on the answer it would rather you did not give.
    aero.tag(ctx, cx + cw - bw * 2 - 12 + 6, by - 9, LAMBIENT.consentDeclineSticker, ERA3.ink, ERA3.amber);
    aero.button(ctx, cx + cw - bw, by, bw, bh, LAMBIENT.consentAllow, { primary: true });
    this.rects.push({ x: cx + cw - bw * 2 - 12, y: by, w: bw, h: bh, id: 'consent-decline' });
    this.rects.push({ x: cx + cw - bw, y: by, w: bw, h: bh, id: 'consent-allow' });
  }

  /** a page of her writing, small enough to read as a SHAPE — the first lines
   *  at tile scale, so the tile is a picture of a document and not a label. */
  private drawPageThumb(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, sub: SubmissionDef
  ): void {
    px(ctx, x, y, w, h, ERA3.memberBand);
    px(ctx, x, y, 3, h, ERA3.memberSpine); // the same spine drawSubmission gives her
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 9, y, w - 12, h - 4); ctx.clip();
    setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
    const lines = wrapText(ctx, sub.text, w - 18);
    for (let i = 0; i < lines.length && (i + 1) * 11 <= h - 8; i++) {
      ctx.fillText(lines[i], x + 9, y + 5 + i * 11);
    }
    ctx.restore();
  }

  /** the taskbar's GracePlatform button. Present whether the window is up or down.
   *  ⚑ S382 (UiB job 22 A5, his 13 Nov: "the grace platform button on the status bar" does not respond) — it works
   *  BOTH WAYS now, as a 2016 taskbar button does: pressed while the window is up it puts the window down, pressed
   *  while it is down it brings it back. Both states are drawn as a button (a running program's underline; the open
   *  one lighter) — minimised, it used to be bare white text on the bar. */
  private drawTaskButton(
    ctx: CanvasRenderingContext2D, H: number, active: boolean
  ): void {
    const bh = 28; const ty = H - bh;
    const bx = 88; const bw = 150;
    px(ctx, bx, ty + 4, bw, bh - 8, active ? ERA3.taskTop : ERA3.taskMid);
    px(ctx, bx, ty + bh - 6, bw, 2, active ? ERA3.accentHi : ERA3.accent);
    setFont(ctx, 11); ctx.fillStyle = ERA3.white;
    ctx.fillText(q.app.taskbarLabel, bx + 10, ty + 8);
    this.rects.push({ x: bx, y: ty + 4, w: bw, h: bh - 8, id: 'task-restore' });
  }

  /** ⚑ S145 — the chip pressed: the record opens over whatever is up, and
   *  remembers it. A no-op while the record itself is open. */
  private openRecordFromChip(): void {
    const rec = this.surfaces.get('record');
    if (!rec || this.openSurface === rec) return;
    if (this.mode !== 'board' && this.mode !== 'done' && this.mode !== 'list') return;
    this.chipReturn = { mode: this.mode, surface: this.openSurface, page: this.veraPage };
    this.veraPage = null;
    this.openSurface = rec;
    this.mode = 'list';
    this.bump();
  }

  /**
   * THE SCREEN. Two columns, and the whole argument is that they are side by
   * side: the person on the left, the style guide on the right, and nothing
   * between them but eighteen pixels.
   *
   * NO LAMBIENT LANE HERE — the software's voice is not allowed on a screen
   * showing a person's own words (the `felt` law). It keeps its badge in the
   * window corner, which is what Lambient is now: a mark, not a mouth.
   */
  /** A media workbench. The recording and complete testimony stay bare; the tool sits around them.
   * The current rule has one Apply / Skip pair. No dragging, extra grading controls or text input. */
  /** H08 — what the rule's band carries, measured before anything is drawn: its note, its references wrapped, and the
   *  height they need (the right-hand column, Apply/Skip and the provenance, needs ~80 and is the floor) */
  private studioBand(ctx: CanvasRenderingContext2D, c: aero.AeroContent): { need: number; copyW: number; note: DeskNote | null; refs: string[] } {
    const current = this.bandItem(), copyW = c.w - 190;
    if (!current) return { need: 80, copyW, note: null, refs: [] };
    const note: DeskNote | null = this.lessonNote(current) ?? this.deskNote ?? (current.teach ? { line: current.teach, voice: 'lambient' } : null);
    studioFont(ctx, 11);
    const noteH = note ? measureLambientNote(ctx, copyW, note) : wrapText(ctx, current.line ?? current.why, copyW).length * 14;
    // ⚑ S424 (his 23 Nov call 6: "The scripture and manual lines under each rule are cut. — yes") — no manual line and no
    //   verse under any rule: the lesson carries the platform's authority now (the lines stay in s3_queue.json)
    const refs: string[] = [];
    return { need: Math.max(80, 32 + noteH + refs.length * REFS_LEAD + 4), copyW, note, refs };
  }
  /** ⚑ S424 — Lambient's line on the lesson's example. ⚑ S438: "Like this: press Apply." while it rings Apply (`show`; her refusal's
   *  answer, from the shift's ladder, stands in its place), then, from her press, the rule's teaching line (null when the example is not
   *  running) */
  private lessonNote(item: CorrectionDef): DeskNote | null {
    if (!this.watch || item.id !== LESSON_FIRST) return null;
    if (this.watch.phase === 'show') return this.deskNote ? null : { line: item.show ?? item.why, voice: 'lambient' };
    return { line: item.teach ?? item.why, voice: 'lambient' };
  }
  /** ⚑ S357fr / 16-4 (his headset, 20 Nov: "the image changed sizes … the zooms don't work for me. This needs to be
   *  stable") — Renata's film was sized against the band of the rule on screen, so every Apply (a new rule, a longer
   *  note, the cut's own rule while it is made) gave her film a new size. The band is now as tall as the tallest it can
   *  ever be in this job — any rule's teaching line or rationale, any answer the refusal ladder can put in its place, with
   *  the longest references — so the film keeps one size from the job's first second to its last, and only words change. */
  private studioBandMax(ctx: CanvasRenderingContext2D, c: aero.AeroContent, sub: SubmissionDef): number {
    const copyW = c.w - 190, items = this.items(sub);
    if (!items.length) return 80;
    let noteH = 0;
    const refsN = 0;   // ⚑ S424 (call 6): no manual line, no verse
    for (const item of items) {
      studioFont(ctx, 11);
      for (const l of [item.teach, item.show]) if (l) noteH = Math.max(noteH, measureLambientNote(ctx, copyW, { line: l, voice: 'lambient' }));
      if (!item.teach) noteH = Math.max(noteH, wrapText(ctx, item.line ?? item.why, copyW).length * 14);
      REFUSAL.lines.forEach((line, i) => {
        const voice = i >= 3 ? 'admin' as const : 'lambient' as const;
        for (const l of [line, `${item.rule}: ${line}`]) noteH = Math.max(noteH, measureLambientNote(ctx, copyW, { line: l, voice }));
      });
    }
    return Math.max(80, 32 + noteH + refsN * REFS_LEAD + 4);
  }
  private drawTestimonyStudio(ctx: CanvasRenderingContext2D, c: aero.AeroContent, sub: SubmissionDef): void {
    if (sub.id === 1 && sub.video?.cues) { this.drawRenataStudio(ctx, c, sub); return; }   // ⚑ S386
    const V = vera.visual, video = sub.video!;
    const back = { x: c.x, y: c.y, w: 106, h: 23 };
    if (!this.storyDone) {
      aero.button(ctx, back.x, back.y, back.w, back.h, this.boardBackLabel(), { size: 10 });
      this.rects.push({ ...back, id: 'board-back' });
    }
    studioFont(ctx, 10, true); ctx.fillStyle = ERA3.titleText; ctx.fillText(V.studioLabel, c.x + 120, c.y + 5);
    studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
    const sourceMeta = `${sub.author} · ${video.duration}`;
    ctx.fillText(sourceMeta, c.x + c.w - ctx.measureText(sourceMeta).width, c.y + 5);
    const top = c.y + 32, leftW = Math.floor(c.w * 0.48), rightX = c.x + leftW + 18, rightW = c.w - leftW - 18;
    const filmW = leftW - 12, filmH = Math.round(filmW * 9 / 16);
    // ⚑ S358 / H08 (his headset, 10 Nov, "Soften the term": "a lot of text… a little bit on top of each other") — the
    //   rule's band was a fixed 216 px down and its last lines ran out under the taskbar, at 11 px leading. The band
    //   is now as tall as what it carries (the words untouched): it rises into the transcript's spare foot when needed.
    const band = this.studioBand(ctx, c);
    const by = Math.min(top + 216, c.y + c.h - 2 - band.need);
    px(ctx, c.x - 1, top - 1, filmW + 2, filmH + 2, ERA3.glassEdge);
    ctx.save(); ctx.beginPath(); ctx.rect(c.x, top, filmW, filmH); ctx.clip();
    // ⚑ S386 — the old shared footage is gone with S382's Renata; a recording other than hers draws Noa's own frame
    drawNoaFrame(ctx, c.x, top, filmW / NOA_FRAME.w, { t: this.playT, graded: this.graded(sub) });
    ctx.restore();
    if (this.graded(sub)) honestLight(ctx, c.x, top, filmW, filmH);
    this.rects.push({ x: c.x, y: top, w: filmW, h: filmH, id: 'video' });
    const ty = top + filmH + 5;
    aero.button(ctx, c.x, ty, 63, 22, this.playing ? (video.pause ?? 'Pause') : (video.play ?? 'Play'), { size: 10 });
    this.rects.push({ x: c.x, y: ty, w: 63, h: 22, id: 'video' });
    const trackX = c.x + 73, trackW = filmW - 73;
    px(ctx, trackX, ty + 9, trackW, 4, ERA3.glassEdge);
    px(ctx, trackX, ty + 9, Math.round(trackW * this.playT / this.filmSeconds()), 4, ERA3.accent);
    // Four actual frames of this recording. The house's cut makes a gap in the publication strip.
    const sy = ty + 27, tw = Math.floor((filmW - 24) / 4), th = Math.round(tw * 9 / 16);
    const cut = this.items(sub).some(i => i.edit?.kind === 'cut' && this.decisions.get(i.id) === 'applied');
    for (let i = 0; i < 4; i++) {
      const xx = c.x + i * (tw + 8);
      if (cut && i === 1) {
        // ⚑ S327 — the gap says what made it: an empty frame with no word read as a broken video ("an error")
        px(ctx, xx, sy, tw, th, ERA3.sysBand);
        studioFont(ctx, 9, true); ctx.fillStyle = ERA3.greyDk;
        const cw = ctx.measureText(V.cutFrame).width; ctx.fillText(V.cutFrame, xx + Math.max(1, Math.round((tw - cw) / 2)), sy + Math.round(th / 2) - 5);
      } else drawNoaFrame(ctx, xx, sy, tw / NOA_FRAME.w, { t: i * 8 });
    }
    // The whole testimony is readable in its own column. No fixed line slice or decoration over her words.
    const transcriptH = Math.min(204, by - top - 8);
    px(ctx, rightX, top, rightW, transcriptH, ERA3.white);
    px(ctx, rightX, top, 3, transcriptH, ERA3.memberSpine);
    studioFont(ctx, 17, true); ctx.fillStyle = ERA3.ink; ctx.fillText(sub.author, rightX + 13, top + 9);
    studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
    const edited = this.items(sub).some(i => i.edit && this.decisions.get(i.id) === 'applied');
    const version = edited ? V.trackedVersion : V.originalVersion;
    ctx.fillText(version, rightX + rightW - 12 - ctx.measureText(version).width, top + 12);
    const runs = this.runs(sub, true);
    let size = 14, lines: TextRun[][] = [];
    for (; size >= 11; size--) {
      studioFont(ctx, size); lines = this.wrapRuns(ctx, runs, rightW - 28);
      if (lines.length * (size + 4) <= transcriptH - (sub.id === 2 ? 82 : 48)) break;
    }
    lines.forEach((line, i) => {
      let xx = rightX + 13; const yy = top + 37 + i * (size + 4);
      for (const part of line) {
        const ww = ctx.measureText(part.text).width;
        ctx.fillStyle = part.state === 'cut' ? ERA3.alarm : ERA3.ink;   // S332: the cut in the house's red
        ctx.fillText(part.text, xx, yy);
        if (part.state === 'cut') px(ctx, xx, yy + Math.round(size / 2), ww, 1, ERA3.alarm);
        if (part.state === 'added') px(ctx, xx, yy + size + 1, ww, 1, ERA3.accent);
        xx += ww;
      }
    });
    if (sub.id === 2) {
      studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
      // Both institutional readings remain visible together, with identical treatment and no verdict.
      const captions = [8, 9].map(id => wrapText(ctx, CORRECTIONS.get(id)!.why, rightW - 26));
      let cy = top + transcriptH - captions.reduce((h, lines) => h + lines.length * 12 + 4, 0) - 2;
      for (const lines of captions) {
        lines.forEach((line, i) => ctx.fillText(line, rightX + 13, cy + i * 12));
        cy += lines.length * 12 + 4;
      }
    }
    this.drawStudioBand(ctx, c, by, band);
  }

  /** the rule's band under the editor: the rule, Lambient's teaching line (or its answer to a refusal), the manual and
   *  the verse in one treatment, Apply / Skip — or, the story finished, the way back. ⚑ S386: while a cut is being made
   *  in Renata's film the band keeps the rule that is making it, and says so where Apply / Skip were. */
  private drawStudioBand(ctx: CanvasRenderingContext2D, c: aero.AeroContent, by: number, band: ReturnType<GraceQueueLite['studioBand']>): void {
    const bh = c.y + c.h - by - 2;
    px(ctx, c.x, by, c.w, bh, ERA3.lambBand);
    px(ctx, c.x, by, c.w, 1, ERA3.glassEdge);
    const current = this.bandItem(), cutting = !!this.cutNow();
    if (current) {
      const copyW = band.copyW;
      studioFont(ctx, 13, true); ctx.fillStyle = ERA3.titleText; ctx.fillText(current.rule, c.x + 10, by + 7);
      // ⚑ S332 — Lambient teaches the rule (its own kind voice), or answers her refusal; on the tool's band, never on her
      const note = band.note;
      studioFont(ctx, 11);
      let noteH = 0;
      if (note) noteH = drawLambientNote(ctx, c.x + 10, by + 26, copyW, note);
      else {   // a rule Lambient does not teach keeps the platform's own line (⚑ S424: `line`), or its rationale, untagged
        ctx.fillStyle = ERA3.greyDk;
        const why = wrapText(ctx, current.line ?? current.why, copyW);
        why.forEach((ln, i) => ctx.fillText(ln, c.x + 10, by + 26 + i * 14)); noteH = why.length * 14;
      }
      const refsY = by + 32 + noteH;
      // Manual and scripture keep exactly the same type, ink and treatment.
      studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
      band.refs.forEach((ln, i) => ctx.fillText(ln, c.x + 10, refsY + i * REFS_LEAD));
      const bx = c.x + c.w - 170;
      if (cutting) {
        // the platform at work: no verb to press until the cut has been made and seen
        px(ctx, bx, by + 12, 160, 29, ERA3.sysBand); px(ctx, bx, by + 12, 3, 29, ERA3.alarm);
        studioFont(ctx, 12, true); ctx.fillStyle = ERA3.alarm; ctx.fillText(this.renataVideo().cutting ?? '', bx + 12, by + 19);
      } else if (this.watch && this.watch.phase !== 'show') {
        // ⚑ S424 — the example's teaching line is read (its cut made): nothing to press
      } else {
        aero.button(ctx, bx, by + 12, 76, 29, q.verbs.apply, { primary: true, size: 12 });
        aero.button(ctx, bx + 84, by + 12, 76, 29, q.verbs.skip, { size: 12 });
        this.rects.push({ x: bx, y: by + 12, w: 76, h: 29, id: 'apply' }, { x: bx + 84, y: by + 12, w: 76, h: 29, id: 'skip' });
        // ⚑ S438 (UiB job 41 B4) — the lesson's example: Lambient rings the press its line names (Apply); she presses it
        if (this.watch?.phase === 'show') this.lambientRing(ctx, { x: bx, y: by + 12, w: 76, h: 29, id: 'apply' });
      }
      studioFont(ctx, 9); ctx.fillStyle = ERA3.greyDk;
      wrapText(ctx, vera.provenance, 158).forEach((ln, i) => ctx.fillText(ln, bx, by + 52 + i * 11));
    } else {
      // ⚑ S424 (storyboard beat 4) — sent, the lesson is done: "Lesson 1 done." (up to the send: "This story is done.")
      studioFont(ctx, 15, true); ctx.fillStyle = ERA3.titleText; ctx.fillText(this.editorReceipt ? q.app.lessonDone : q.app.storyDone, c.x + 12, by + 12);
      const bw = 143, bx = c.x + c.w - bw - 10;
      // ⚑ S403 — the default visit: "Send to all four" is the editor's way on until it is pressed, then its receipt
      const send = this.editorSendPending;
      if (this.editorReceipt) this.drawSendLine(ctx, c.x + 12, by + 36, bx - c.x - 24, 2);
      else { studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk; ctx.fillText(vera.provenance, c.x + 12, by + 37); }
      aero.button(ctx, bx, by + 12, bw, 28, send ? vera.send.editorPress : this.boardBackLabel(), { primary: true, size: 11 });   // ⚑ S403b
      this.rects.push({ x: bx, y: by + 12, w: bw, h: 28, id: send ? 'vera-send' : 'board-back' });
      if (!send && SUBMISSIONS.some(sb => !this.subComplete(sb))) {
        aero.button(ctx, bx, by + 46, bw, 25, q.app.nextStory, { size: 11 });
        this.rects.push({ x: bx, y: by + 46, w: bw, h: 25, id: 'next-story' });
      }
    }
  }

  /** ⚑ S386 — the correction the band shows: the one whose cut is being made, else the next undecided */
  private bandItem(): CorrectionDef | undefined { return this.cutNow()?.item ?? (this.watch ? CORRECTIONS.get(LESSON_FIRST) : this.current()); }

  /** ⚑ S386 — the subtitle on screen now: her words, word for word, as the cue holds them — with the 'term' cut made
   *  in front of the visitor (the word selected, struck, the platform's word typed in), and clean once it is made */
  private subtitleRuns(): TextRun[] {
    const cues = this.renataVideo().cues ?? [];
    if (!cues.length) return [];
    const t = this.filmSentT();
    const cue = cues.find(c => t >= c.from && t < c.to) ?? (t >= cues[cues.length - 1].to ? cues[cues.length - 1] : undefined);
    if (!cue) return [];
    const term = this.items(SUBMISSIONS[0]).find(c => c.film?.includes('term'))?.edit;
    const now = this.cutNow(), v = this.cutValue('term');
    if (!term?.find || !cue.text.includes(term.find) || (v <= 0 && now?.kind !== 'term')) return [{ text: cue.text, state: 'kept' }];
    const at = cue.text.indexOf(term.find), before = cue.text.slice(0, at), after = cue.text.slice(at + term.find.length), w = term.with ?? '';
    if (now?.kind === 'term') {
      const typed = w.slice(0, Math.round(w.length * v));
      const runs: TextRun[] = [{ text: before, state: 'kept' }, { text: term.find, state: now.phase === 'mark' ? 'marked' : 'cut' }];
      if (typed) runs.push({ text: ' ' + typed, state: 'added' });
      runs.push({ text: after, state: 'kept' });
      return runs.filter(r => r.text);
    }
    return [{ text: before + w + after, state: 'kept' }];
  }

  /**
   * ⚑ S386 (UiB job 24 A2) — RENATA'S FILM IN THE EDITOR, MADE NEW. His 14 Nov: "still don't understand what the video is
   * about." So the screen now says it plainly and shows it large: the system's one line on top (what the platform wants:
   * her story in twenty seconds); her film filling the window and playing, her words burned into it as subtitles (felt:
   * the platform draws nothing on her film but its own red selections while it cuts); a timeline under it; beside it the
   * film's label and the platform's own list of what it took; the rule's band under all of it. Each Apply cuts the film
   * in front of the visitor (`startCuts`), one cut at a time. Story done, the published version plays — "As GracePlatform
   * publishes it · 0:20", one mug, one pair of hands, "Free from dependency" on it. (Until S425, when it ended Vera's own 2014
   * cut came on its own screen; it is met on Kindredraft's memory page now, Act II.) Every moment of it follows a press on
   * this same screen, so the visitor is already facing it: nothing here waits on, or is set off by, a look.
   */
  private drawRenataStudio(ctx: CanvasRenderingContext2D, c: aero.AeroContent, sub: SubmissionDef): void {
    const video = sub.video!;
    // (⚑ S386's own-cut screen after the published version — "Your story was edited with this rule too (2014)" and its Back — is
    //  retired at S425: her own cut is met on Kindredraft's memory page, Act II; 76d0671d holds it)
    // the way back, and the system's one line
    // ⚑ S433 (UiB job 40) — the lesson's head (the training's kicker, what the step teaches, the NOW row beside the way back) in place
    //   of the system's one line ("Lesson 1 · Cut Renata's story for the campaign.": s3_queue.json `systemLine`, no longer drawn)
    const head = this.lessonHead(ctx, c, 'testimony', 106, this.lessonOneMoment());
    if (!this.storyDone) {
      const by = head.rowY + Math.round((head.rowH - 23) / 2);
      aero.button(ctx, c.x, by, 106, 23, this.boardBackLabel(), { size: 10 });
      this.rects.push({ x: c.x, y: by, w: 106, h: 23, id: 'board-back' });
    }
    const top = head.top;
    const band = this.studioBand(ctx, c);
    const by = c.y + c.h - 2 - this.studioBandMax(ctx, c, sub);   // ⚑ S357fr / 16-4: one band height, one film size
    // ⚑ S485 (UiB job 44 Part F items 6 and 3) — the report, in the film's place and the column's beside it, until Back to the film
    if (this.reportOpen && this.editorReceipt) {
      this.filmRect = null;
      this.reportWhole = drawSendReport(ctx, c.x, top, c.w, by - 8 - top, REPORT);
      this.drawStudioBand(ctx, c, by, band);
      return;
    }
    const rowH = Math.max(16, Math.round(textPx(10, 'e3')) + 6), colW = 124;
    const fh = Math.max(60, Math.min(by - 8 - rowH - 4 - top, Math.floor((c.w - colW - 10) * 9 / 16))), fw = Math.round(fh * 16 / 9);
    const fx = c.x, fy = top, frame = this.filmFrame();
    this.filmRect = { x: fx, y: fy, w: fw, h: fh };
    px(ctx, fx - 1, fy - 1, fw + 2, fh + 2, this.storyDone ? ERA3.frame : ERA3.glassEdge);
    drawRenataFilm(ctx, fx, fy, fw, fh, frame);
    this.drawCutMark(ctx, fx, fy, fw, fh, frame.crop);
    // ⚑ S485 (UiB job 44 Part F item 1) — the published version's last seconds darken under her subtitle, and the platform's end
    //   screen lies over them (e3EndScreen.ts): "Does any of this sound familiar?", a video, Subscribe, a video. Her words stay bright.
    const endK = this.endK();
    drawEndShade(ctx, fx, fy, fw, fh, endK);
    const footH = this.drawSubtitle(ctx, fx, fy, fw, fh);
    if (endK > 0 && video.endScreen) this.endShown = drawEndScreen(ctx, fx, fy, fw, fh, footH, endK, video.endScreen);
    else this.endShown = false;
    if (this.storyDone && video.publishedCaption && !this.endShown) {
      // the platform's caption on its version (operable): the person renamed as the dependency
      studioFont(ctx, 11, true);
      const tw = Math.ceil(ctx.measureText(video.publishedCaption).width), th = Math.round(textPx(11, 'e3')) + 6;
      px(ctx, fx + 6, fy + 6, tw + 12, th, ERA3.accent);
      ctx.fillStyle = ERA3.white; ctx.fillText(video.publishedCaption, fx + 12, fy + 9);
    }
    if (!this.cutQueue.length) this.rects.push({ x: fx, y: fy, w: fw, h: fh, id: 'video' });
    this.drawFilmTimeline(ctx, fx, fy + fh + 4, fw, rowH, video);
    this.drawCutLog(ctx, fx + fw + 10, fy, c.x + c.w - (fx + fw + 10), by - 6 - fy, video);
    this.drawStudioBand(ctx, c, by, band);
  }

  /** ⚑ S386 — the platform's selection on the film while it cuts: a red box round what it takes, and its name */
  private drawCutMark(ctx: CanvasRenderingContext2D, fx: number, fy: number, fw: number, fh: number, crop: number): void {
    const now = this.cutNow();
    if (!now || now.kind === 'term' || now.kind === 'minute') return;
    const raw = filmToCanvas(FILM_TARGETS[now.kind], fx, fy, fw, fh, crop);
    const x0 = Math.max(fx + 1, raw.x), y0 = Math.max(fy + 1, raw.y), x1 = Math.min(fx + fw - 1, raw.x + raw.w), y1 = Math.min(fy + fh - 1, raw.y + raw.h);
    if (x1 - x0 < 4 || y1 - y0 < 4) return;
    px(ctx, x0, y0, x1 - x0, 2, ERA3.alarm); px(ctx, x0, y1 - 2, x1 - x0, 2, ERA3.alarm);
    px(ctx, x0, y0, 2, y1 - y0, ERA3.alarm); px(ctx, x1 - 2, y0, 2, y1 - y0, ERA3.alarm);
    const [what, how] = this.renataVideo().cutLog?.[now.kind] ?? ['', ''];
    const label = now.phase === 'hold' ? `${what} · ${how}` : what;
    studioFont(ctx, 10, true);
    const tw = Math.ceil(ctx.measureText(label).width), th = Math.round(textPx(10, 'e3')) + 5;
    const tx = Math.max(fx + 2, Math.min(fx + fw - tw - 10, x0)), ty = y0 - th >= fy + 2 ? y0 - th : y0 + 3;
    px(ctx, tx, ty, tw + 8, th, ERA3.alarm);
    ctx.fillStyle = ERA3.white; ctx.fillText(label, tx + 4, ty + 3);
  }

  /** ⚑ S485 — how far into the platform's end screen the published version is (0 until its last seconds; 1 held at its end) */
  private endK(): number {
    const E = this.renataVideo().endScreen;
    if (!E || !this.storyDone || !this.renataOpen() || this.cutQueue.length) return 0;
    return endScreenK(this.playT, this.filmSeconds(), E.seconds);
  }
  /** ⚑ S485 — the end screen was drawn whole on the last frame (the probes read it) */
  private endShown = false;
  get endScreenState(): { k: number; shown: boolean; playT: number; seconds: number } | null {
    if (!this.renataOpen() || this.mode !== 'list' || this.openSurface || this.veraPage) return null;
    return { k: this.endK(), shown: this.endShown, playT: this.playT, seconds: this.filmSeconds() };
  }

  /** ⚑ S386 — her words burned into her film, centred at its foot, a line at a time (white on the night-blue ink).
   *  ⚑ S485 — returns the height its band takes at the film's foot (0 with no subtitle), for the end screen to keep clear of */
  private drawSubtitle(ctx: CanvasRenderingContext2D, fx: number, fy: number, fw: number, fh: number): number {
    const runs = this.subtitleRuns();
    if (!runs.length) return 0;
    const size = SUBTITLE_PX;
    studioFont(ctx, size, true);
    const lines = this.wrapRuns(ctx, runs, fw - 24).slice(0, 3);
    const lh = Math.round(textPx(size, 'e3')) + 5;
    let ly = fy + fh - 6 - lines.length * lh;
    for (const line of lines) {
      const lw = Math.ceil(line.reduce((n, r) => n + ctx.measureText(r.text).width, 0));
      let lx = fx + Math.round((fw - lw) / 2);
      ctx.save(); ctx.globalAlpha = 0.84; px(ctx, lx - 5, ly - 2, lw + 10, lh, ERA3.ink); ctx.restore();
      for (const part of line) {
        const ww = Math.ceil(ctx.measureText(part.text).width);
        ctx.fillStyle = part.state === 'added' ? ERA3.accentHi : ERA3.white;
        ctx.fillText(part.text, lx, ly + 1);
        if (part.state === 'marked' || part.state === 'cut') {
          const lead = part.text.length - part.text.trimStart().length, wx = lx + Math.round(ctx.measureText(part.text.slice(0, lead)).width), wl = ww - (wx - lx);
          px(ctx, wx - 2, ly - 2, wl + 4, 2, ERA3.alarm); px(ctx, wx - 2, ly + lh - 4, wl + 4, 2, ERA3.alarm);
          px(ctx, wx - 2, ly - 2, 2, lh - 2, ERA3.alarm); px(ctx, wx + wl, ly - 2, 2, lh - 2, ERA3.alarm);
          if (part.state === 'cut') px(ctx, wx, ly + Math.round(lh / 2) - 2, wl, 2, ERA3.alarm);
        }
        if (part.state === 'added') px(ctx, lx, ly + lh - 4, ww, 1, ERA3.accentHi);
        lx += ww;
      }
      ly += lh;
    }
    return 6 + lines.length * lh + 2;
  }

  /** ⚑ S386 — the film's timeline: Play, the track and the playhead, the time. The minute's cut is made HERE: the platform
   *  selects 0:12–0:32 in red, the film plays up to it, the playhead jumps it, and the track closes to 0:20. */
  private drawFilmTimeline(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, video: NonNullable<SubmissionDef['video']>): void {
    const now = this.cutNow(), bw = 44;
    if (now) { px(ctx, x, y, bw, h, ERA3.sysBand); px(ctx, x, y + h - 1, bw, 1, ERA3.glassEdge); }
    else { aero.button(ctx, x, y, bw, h, this.playing ? (video.pause ?? 'Pause') : (video.play ?? 'Play'), { size: 9 }); this.rects.push({ x, y, w: bw, h, id: 'video' }); }
    const [a, b] = this.minuteSpan(), gap = b - a;
    const m = now?.kind === 'minute' ? now : null, k = this.minuteChange();
    const { shown: shownT, total, closing } = this.timelineNow();
    studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
    const time = `${clockOf(shownT)} / ${clockOf(total)}`, timeW = Math.ceil(ctx.measureText(time).width);
    ctx.fillText(time, x + w - timeW, y + Math.round((h - textPx(10, 'e3')) / 2));
    const tx = x + bw + 8, tw = w - bw - 8 - timeW - 10, ty = y + Math.round(h / 2) - 2;
    const at = (s: number): number => tx + Math.round(tw * s / total);
    px(ctx, tx, ty, tw, 4, ERA3.glassEdge);
    px(ctx, tx, ty, at(shownT) - tx, 4, ERA3.accent);
    if (m || closing < 1) {
      if (m) {
        // the minute, selected; once jumped, struck through in stripes; then it closes up
        const sx = at(a), ex = at(a + gap * (1 - closing));
        if (k >= 0.35 || m.phase === 'hold') { for (let xx = sx; xx < ex; xx += 4) px(ctx, xx, ty - 2, 2, 8, ERA3.alarm); }
        else px(ctx, sx, ty, ex - sx, 4, ERA3.alarm);
        px(ctx, sx - 1, y + 1, 2, h - 2, ERA3.alarm); px(ctx, ex - 1, y + 1, 2, h - 2, ERA3.alarm);
      }
    } else px(ctx, at(a) - 1, ty - 2, 2, 8, ERA3.alarm);   // the join, where the minute was
    px(ctx, at(shownT) - 1, y + 1, 3, h - 2, ERA3.titleText);   // the playhead
  }
  /** ⚑ S386 — the timeline as drawn: where the playhead is and how long the track is (0:40, closing to 0:20 as the
   *  minute's cut is made). Inside the minute only while it is still uncut. */
  private timelineNow(): { shown: number; total: number; closing: number } {
    const now = this.cutNow(), [, b] = this.minuteSpan(), gap = b - this.minuteSpan()[0];
    const closing = now?.kind === 'minute' && now.phase !== 'mark' ? Math.max(0, Math.min(1, (this.minuteChange() - 0.6) / 0.4)) : (this.cutValue('minute') >= 1 ? 1 : 0);
    const sentT = this.filmSentT();
    return { shown: sentT >= b ? sentT - gap * closing : sentT, total: this.minuteGoneSeconds() + gap * (1 - closing), closing };
  }
  /** the film's length once the minute is gone, in seconds (0:20) */
  private minuteGoneSeconds(): number { const [a, b] = this.minuteSpan(); const [mm, ss] = (this.renataVideo().duration ?? '0:40').split(':').map(Number); return mm * 60 + ss - (b - a); }

  /** ⚑ S386 — beside the film: its label (as she sent it; the campaign cut and its length; as the platform publishes it)
   *  and the platform's own list of what it took, a row named the moment it selects each thing, in the house's red */
  private drawCutLog(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, video: NonNullable<SubmissionDef['video']>): void {
    const kinds: CutKind[] = [];
    for (const c of this.items(SUBMISSIONS[0])) for (const k of c.film ?? []) if (this.cutValue(k) > 0 || this.cutNow()?.kind === k) kinds.push(k);
    const label = this.storyDone ? video.publishedLabel ?? '' : kinds.length ? (video.editLabel ?? '').replace('{d}', clockOf(this.filmSeconds())) : video.sentLabel ?? '';
    studioFont(ctx, 11, true); ctx.fillStyle = !this.storyDone && !kinds.length ? ERA3.memberSpine : ERA3.titleText;
    const lead = Math.round(textPx(11, 'e3')) + 3;
    let yy = y;
    for (const ln of wrapText(ctx, label, w)) { ctx.fillText(ln, x, yy); yy += lead; }
    yy += 6;
    const small = Math.round(textPx(10, 'e3')) + 2, now = this.cutNow();
    for (const k of kinds) {
      const [what0, how] = video.cutLog?.[k] ?? ['', ''];
      const what = what0.replace('{from}', clockOf(this.minuteSpan()[0])).replace('{to}', clockOf(this.minuteSpan()[1]));
      const live = now?.kind === k, made = !live || now.phase === 'hold';
      if (yy + small * 2 > y + h) break;
      if (live) px(ctx, x - 4, yy - 2, w + 4, small * 2 + 3, ERA3.alarmBand);
      studioFont(ctx, 10, true); ctx.fillStyle = ERA3.alarm; ctx.fillText(what, x, yy); yy += small;
      studioFont(ctx, 10); ctx.fillStyle = ERA3.greyDk; if (made) ctx.fillText(how, x, yy); yy += small;
      // ⚑ S424 (storyboard beat 2) — the first cut was Lambient's, the lesson's example: its tag, in Lambient's own colour
      const tag = k === 'term' && this.lessonApplied && made ? CORRECTIONS.get(LESSON_FIRST)?.lessonTag : undefined;
      if (tag) {
        studioFont(ctx, 9); ctx.fillStyle = ERA3.lambTag;
        const tl = Math.round(textPx(9, 'e3')) + 2;
        for (const ln of wrapText(ctx, tag, w)) { if (yy + tl > y + h) break; ctx.fillText(ln, x, yy); yy += tl; }
      }
      yy += 4;
    }
  }

  // (⚑ S332's drawOwnCut — her own 2014 sentence with the rule's cut, on the editor — is retired at S425; drawMemoryPage draws
  //  ownCut.runs on Kindredraft's page. 76d0671d holds it.)

  private drawList(ctx: CanvasRenderingContext2D, c: aero.AeroContent): void {
    /* eslint-disable-next-line no-param-reassign */
    const sub = this.submission();
    if (!sub) return;
    if (sub.video) { this.drawTestimonyStudio(ctx, c, sub); return; }
    // ⚑ THE WAY BACK, and it is unconditional. Under a board, a task you cannot
    //   put down is not a task you chose — "any order" is only true if leaving
    //   one half-finished is allowed. Nothing is lost by pressing it: every
    //   decision already filed to the ledger stays filed, and the tile keeps
    //   whatever progress it has. Nothing warns her. Nothing asks if she is sure.
    const backW = 96; const backH = 18;
    if (this.doneT < 0 && !this.storyDone) {
      aero.button(ctx, c.x, c.y - 2, backW, backH, this.boardBackLabel());
      this.rects.push({ x: c.x, y: c.y - 2, w: backW, h: backH, id: 'board-back' });
    }
    c = { ...c, y: c.y + backH + 8, h: c.h - backH - 8 };

    // ⚑ THE LANE ONLY APPEARS WHEN LAMBIENT IS ACTUALLY SAYING SOMETHING. The
    //   task screen has never carried it, and it should not carry it always —
    //   a permanent assistant strip under a woman's testimony is the assistant
    //   commenting on her, which the register laws forbid. It opens for the
    //   one-off conduction beat and closes again, and the columns shorten for
    //   it rather than being drawn over.
    //   ⚑ S208 / A18 (REVIEW_ROUND_5, ERA16-03, ETHICS-02) — and now not even for the one-off beat: the law has no
    //   one-off exception. Lambient's lines wait for the board, where they are drawn whole.

    const GAP = 18;
    const leftW = Math.floor(c.w * 0.52);
    const rightX = c.x + leftW + GAP;
    const rightW = c.x + c.w - rightX;
    // ⚑ the picture sits ABOVE her words, because that is the order she sent
    // them in: she recorded it, and then apologised for it in writing.
    const videoH = sub.video ? VIDEO_BLOCK_H + 10 : sub.diagram ? FIGURE_BLOCK_H + 10 : 0;
    if (sub.video) this.drawVideo(ctx, c.x, c.y, leftW, sub, sub.video);
    if (sub.diagram) this.drawDiagram(ctx, c.x, c.y, leftW, sub, sub.diagram);
    this.drawSubmission(ctx, c.x, c.y + videoH, leftW, c.h - videoH, sub);
    this.drawCorrections(ctx, rightX, c.y, rightW, c.h, sub);
    // Lambient's badge sits at the BOTTOM-LEFT of the window body. It was in
    // the title bar for one build and landed on top of the close box — a mark
    // scribbled over the window's own controls, which is not a trust signal,
    // it is a rendering bug (Sérgio caught it: "there's a symbol on top of the
    // x button"). The caption buttons own the top-right; nothing goes there.
    if (!this.personalQuiet) drawLambMark(ctx, c.x + 8, c.y + c.h - 10, 1.2);
  }

  /**
   * ⚑ THE VIDEO — `felt`, and the whole of this method's discipline is what it
   * does NOT draw. Nothing goes over the picture: no badge, no Lambient mark,
   * no tag, no caption, no verdict, no play glyph laid across her hands. The
   * only chrome is BELOW the frame, and it belongs to the tool.
   *
   * What is beside it, once the preset has been applied, is the ungraded
   * frame — small, labelled `as sent`, exactly the way the cut sentence stays
   * struck through in her text. That is the tracked change, for an image.
   *
   * The two audio lanes say the rest without a word. Her voice is drawn with
   * the gaps in it, because she said the true parts first in case she ran out
   * of nerve. The pad the preset lays underneath does not have gaps.
   */
  /**
   * ⚑ S154 — THE DIAGRAM (I-01). The same discipline as the video: nothing
   * over her picture; the tool's chrome only beside it. Before the correction,
   * her figure — four lines, her words. After it, the house's — one line, one
   * word — with hers small beside it, labelled `as sent`: the tracked change,
   * for a picture. Both stay on screen; nothing here says which is right.
   */
  private drawDiagram(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number,
    sub: SubmissionDef, diagram: { label: string; beforeLabel: string; lines: string[]; houseLine: string }
  ): void {
    const figured = this.figured(sub);
    px(ctx, x - 1, y - 1, FIGURE_W + 2, FIGURE_H + 2, ERA3.glassEdge);
    px(ctx, x, y, FIGURE_W, FIGURE_H, ERA3.white);
    drawMemberFigure(ctx, x + 4, y + 4, FIGURE_S, { lines: diagram.lines, house: figured, houseLine: diagram.houseLine });
    const x2 = x + FIGURE_W + 12;
    setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
    wrapText(ctx, diagram.label, x + w - x2).slice(0, 1).forEach(ln => ctx.fillText(ln, x2, y));
    if (figured) {
      const tw = MEMBER_FIGURE.w * FIGURE_THUMB_S + 8; const th = MEMBER_FIGURE.h * FIGURE_THUMB_S + 8;
      px(ctx, x2 - 1, y + 15, tw + 2, th + 2, ERA3.glassEdge);
      px(ctx, x2, y + 16, tw, th, ERA3.white);
      drawMemberFigure(ctx, x2 + 4, y + 20, FIGURE_THUMB_S, { lines: diagram.lines, house: false, houseLine: diagram.houseLine });
      setFont(ctx, 8); ctx.fillStyle = ERA3.grey;
      ctx.fillText(diagram.beforeLabel, x2, y + 16 + th + 4);
    }
  }

  private drawVideo(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number,
    sub: SubmissionDef, video: { label: string; duration: string; beforeLabel: string; play?: string; pause?: string }
  ): void {
    const graded = this.graded(sub);
    px(ctx, x - 1, y - 1, PLAYER_W + 2, PLAYER_H + 2, ERA3.greyDk);
    drawNoaFrame(ctx, x, y, PLAYER_S, { t: this.playT, graded });
    if (graded) honestLight(ctx, x, y, PLAYER_W, PLAYER_H);
    this.rects.push({ x, y, w: PLAYER_W, h: PLAYER_H, id: 'video' });

    // the column beside the player: what the file is, and — once it has been
    // graded — what it was. ⚑ S158 / R3-71: and a PLAY button that reads as one — the
    // transport's glyph was the only control and nobody found it.
    const x2 = x + PLAYER_W + 12;
    setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
    wrapText(ctx, video.label, x + w - x2).slice(0, 1).forEach(ln => ctx.fillText(ln, x2, y));
    const pbw = 64; const pby = y + PLAYER_H - 22;
    aero.button(ctx, x2, pby, pbw, 20, this.playing ? (video.pause ?? 'Pause') : (video.play ?? 'Play'), { primary: !this.playing, size: 10 });
    this.rects.push({ x: x2, y: pby, w: pbw, h: 20, id: 'video' });
    if (graded) {
      px(ctx, x2 - 1, y + 15, THUMB_W + 2, THUMB_H + 2, ERA3.glassEdge);
      drawNoaFrame(ctx, x2, y + 16, THUMB_S);
      setFont(ctx, 8); ctx.fillStyle = ERA3.grey;
      ctx.fillText(video.beforeLabel, x2, y + 16 + THUMB_H + 4);
    }

    // the transport. A bar, a duration, and two lanes.
    const ty = y + PLAYER_H + 4;
    const k = this.playT / NOA_SECONDS;
    setFont(ctx, 8);
    const dw = ctx.measureText(video.duration).width;
    ctx.fillStyle = ERA3.grey;
    ctx.fillText(video.duration, x + PLAYER_W - dw, ty);
    if (this.playing) {                              // pause: two bars
      px(ctx, x, ty, 2, 8, ERA3.greyDk);
      px(ctx, x + 4, ty, 2, 8, ERA3.greyDk);
    } else {                                         // play: a stepped triangle
      for (let i = 0; i < 4; i++) px(ctx, x + i, ty + i, 1, 8 - i * 2, ERA3.greyDk);
    }
    const trackX = x + 11; const trackW = PLAYER_W - 11 - dw - 6;
    px(ctx, trackX, ty + 3, trackW, 3, ERA3.glassEdge);
    px(ctx, trackX, ty + 3, Math.round(trackW * k), 3, ERA3.accent);

    // her voice, with its silences
    const step = PLAYER_W / VOICE.length;
    VOICE.forEach((a, i) => {
      if (a <= 0) return;
      px(ctx, x + i * step, ty + 17 - a, Math.max(1, step - 1), a * 2, ERA3.greyDk);
    });
    // and, underneath it, the bed — unbroken, from end to end
    if (graded) px(ctx, x, ty + 21, PLAYER_W, 3, ERA3.accent);
  }

  /** ⚑ `felt`. A cream card with a rose spine — this era's own grammar for "a
   *  real person is speaking" — and then nothing. No tag, no flag, no verdict,
   *  no system band. Her words are not annotated; they are only worked on. */
  private drawSubmission(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, sub: SubmissionDef
  ): void {
    // The card is sized to her words, never her words to the card. Corrections
    // ADD text as well as strike it (the appended invitation is longer than
    // anything she wrote), so the type steps down until the whole thing fits
    // rather than truncating: whatever was done to her is on screen entire, or
    // the tracked changes are pointless.
    const { chips, partner } = this.chipsFor(sub);
    const chipRoom = (chips.length ? 24 : 0) + (chips.length > 3 ? 18 : 0) + (partner ? 32 : 0) + 10;
    const runs = this.runs(sub, true);
    let size = 12; let lead = 17; let lines: TextRun[][] = [];
    for (const trySize of [12, 11]) {
      size = trySize; lead = trySize + 5;
      setFont(ctx, size);
      lines = this.wrapRuns(ctx, runs, w - 36);
      if (40 + lines.length * lead + 14 <= h - chipRoom) break;
    }
    let maxLines = Math.max(1, Math.floor((h - chipRoom - 54) / lead));
    const needsPages = lines.length > maxLines;
    if (needsPages) maxLines = Math.max(1, Math.floor((h - chipRoom - 92) / lead));
    const pages = Math.ceil(lines.length / maxLines);
    this.submissionPage = Math.min(this.submissionPage, Math.max(0, pages - 1));
    lines = lines.slice(this.submissionPage * maxLines, (this.submissionPage + 1) * maxLines);
    if (needsPages) {
      const by = y + h - 24, bw = Math.floor((w - 10) / 2);
      if (this.submissionPage > 0) { aero.button(ctx, x, by, bw, 22, mirrorCopy.previous, { size: 10 }); this.rects.push({ x, y: by, w: bw, h: 22, id: 'testimony-prev' }); }
      if (this.submissionPage < pages - 1) { aero.button(ctx, x + bw + 10, by, bw, 22, mirrorCopy.next, { size: 10 }); this.rects.push({ x: x + bw + 10, y: by, w: bw, h: 22, id: 'testimony-next' }); }
    }
    const cardH = 40 + lines.length * lead + 14;
    px(ctx, x, y, w, cardH, ERA3.memberBand);
    px(ctx, x, y, w, 1, ERA3.glassEdge);
    px(ctx, x, y + cardH - 1, w, 1, ERA3.glassEdge);
    px(ctx, x, y, 4, cardH, ERA3.memberSpine);
    setFont(ctx, 18); ctx.fillStyle = ERA3.ink;
    ctx.fillText(sub.author, x + 18, y + 12);
    // ⚑ HER WORDS, AS THE CORRECTIONS HAVE LEFT THEM — tracked, so what was
    // taken is still visible. Nothing here comments; the page just changes.
    setFont(ctx, size);
    lines.forEach((run, i) => {
      const ly = y + 40 + i * lead;
      let lx = x + 18;
      for (const seg of run) {
        const segW = ctx.measureText(seg.text).width;
        // the forty seconds selected for the conference audio: an editor's
        // in/out selection over a person's sentence, drawn as a band with a
        // rule under it — the same gesture any 2016 audio tool would make.
        if (seg.state === 'marked') {
          px(ctx, lx, ly - 3, segW, lead, ERA3.lambBand);
          px(ctx, lx, ly - 3 + lead - 1, segW, 1, ERA3.lambTag);
        }
        ctx.fillStyle = seg.state === 'cut' ? ERA3.alarm : seg.state === 'added' ? ERA3.greyDk : ERA3.ink;
        ctx.fillText(seg.text, lx, ly);
        if (seg.state === 'cut') px(ctx, lx, ly + Math.round(size / 2), segW, 1, ERA3.alarm);
        lx += segW;
      }
    });

    // ⚑ THE CHANNELS, attaching. Outside her card, in the tool's own colours —
    // the marks are the apparatus's, not hers.
    setFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
    ctx.fillText(vera.provenance, x, y + cardH + 8);
    let cx = x; let cy = y + cardH + 26;
    setFont(ctx, 10);
    for (const chip of chips) {
      const cw = ctx.measureText(chip).width + 14;
      if (cx > x && cx + cw > x + w) { cx = x; cy += 18; }
      px(ctx, cx, cy, cw, 15, ERA3.lambBand);
      px(ctx, cx, cy, cw, 1, ERA3.glassHi);
      ctx.fillStyle = ERA3.lambTag;
      ctx.fillText(chip, cx + 7, cy + 3);
      cx += cw + 6;
    }
    if (partner) {
      const py = chips.length ? cy + 22 : cy;
      px(ctx, x, py, w, 26, ERA3.sysBand);
      px(ctx, x, py, w, 1, ERA3.glassHi);
      px(ctx, x, py, 3, 26, ERA3.accent);
      setFont(ctx, 11); ctx.fillStyle = ERA3.ink;
      ctx.fillText(partner.name, x + 12, py + 3);
      setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
      ctx.fillText(partner.note, x + 12, py + 15);
    }
  }

  /** ⚑ `operable`. The checklist, the counter, and — under every rule — the
   *  two reference lines in the same grey, at the same size, in the same
   *  citation shape. The player's eye cannot tell which authority is which,
   *  because the interface does not distinguish them either. */
  private drawCorrections(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, sub: SubmissionDef
  ): void {
    const items = this.items(sub);
    const applied = items.filter(i => this.decisions.get(i.id) === 'applied').length;
    setFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
    ctx.fillText(q.app.listHeading, x, y + 2);
    // "3 of 7 applied" — the whole of the era's coercion, and it never moves
    // on a skip. Nothing else on this screen responds to anything.
    const counter = q.app.counter.replace('{n}', String(applied)).replace('{m}', String(items.length));
    setFont(ctx, 11); ctx.fillStyle = ERA3.grey;
    ctx.fillText(counter, x + w - ctx.measureText(counter).width, y);
    px(ctx, x, y + 18, w, 1, ERA3.glassEdge);

    const current = this.current();
    let ry = y + 26;
    for (const item of items) {
      const decided = this.decisions.get(item.id);
      // +8: the open item's panel sits BELOW the row above it, never over it
      if (item === current) { ry = this.drawCurrent(ctx, x, ry + 8, w, item); continue; }
      setFont(ctx, 11);
      ctx.fillStyle = decided ? ERA3.grey : ERA3.greyDk;
      ctx.fillText(decided === 'applied' ? '✓' : '·', x, ry);
      ctx.fillText(item.rule, x + 14, ry);
      if (decided) {
        const tag = decided === 'applied' ? q.verbs.appliedTag : q.verbs.skippedTag;
        setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
        ctx.fillText(tag, x + w - ctx.measureText(tag).width, ry + 2);
      }
      ry += 16;
      if (ry > y + h - 12) break;
    }
    // S158 / R3-74 — the story is finished: it holds, and the two ways out sit at the
    // bottom of the column: back to the day, or the next story (if there is one)
    if (this.storyDone && !current) {
      const by = y + h - 36; const bh = 26;
      const next = SUBMISSIONS.some(sb => !this.subComplete(sb));
      setFont(ctx, 10); ctx.fillStyle = ERA3.greyDk;
      ctx.fillText(q.app.storyDone, x, by - 18);
      if (next) {
        const bw = Math.round((w - 10) / 2);
        aero.button(ctx, x, by, bw, bh, this.boardBackLabel(), { size: 11 });
        this.rects.push({ x, y: by, w: bw, h: bh, id: 'board-back' });
        aero.button(ctx, x + bw + 10, by, bw, bh, q.app.nextStory, { primary: true, size: 11 });
        this.rects.push({ x: x + bw + 10, y: by, w: bw, h: bh, id: 'next-story' });
      } else {
        aero.button(ctx, x, by, w, bh, this.boardBackLabel(), { primary: true, size: 11 });
        this.rects.push({ x, y: by, w, h: bh, id: 'board-back' });
      }
    }
  }

  /** the one open item: the rule, one line of rationale, the two references,
   *  and the two verbs. Item 7 is drawn by exactly this code path and gets no
   *  extra mark of any kind — its quiet is that it is not marked. */
  private drawCurrent(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number, item: CorrectionDef
  ): number {
    // measured, not guessed: a verse that wraps to two lines must not be
    // clipped by the buttons, because the small print IS the argument.
    const announce = item.chip && !item.quiet ? item.chip
      : item.partner ? item.partner.note
        : item.grade ? item.grade.note : item.figure ? item.figure.note : '';
    // ⚑ MEASURE IN THE FONT YOU DRAW IN. This block wrapped and sized the card
    // at 10px/11px line-height while the text below is drawn at 11px/12px —
    // which I introduced when I raised the type, and it is two bugs, not one:
    // the wrap fits more characters per line than will actually render (so the
    // verse runs past the card's width), and the height is short by a pixel per
    // line (so the last line lands under the Apply/Skip row, which is pinned to
    // `y + h - 36`).
    //
    // ⚑ The constants are now named and shared by the measure and the draw, so
    // the two cannot drift apart again. Changing BODY_PX here changes both.
    const BODY_PX = 11, LINE_H = 12;
    setFont(ctx, BODY_PX);
    const why = wrapText(ctx, item.why, w);
    // ⚑ 3 lines, not 2. The manual reference always fits in one; the VERSE is
    // the long one, and at 2 lines Household 2:11 rendered as "…so the young
    // could" and stopped. A scripture that trails off mid-phrase reads as a
    // broken string, not as a design — and the verse is the whole point of the
    // doubling: a style guide and a holy book, set identically, doing the same
    // job. Half a verse cannot do that job. The height formula above counts
    // `refs[i].length`, so the card grows to fit rather than clipping.
    const refs = [item.manual, item.verse].map(r => wrapText(ctx, r, w));
    setFont(ctx, 13); const ruleLines = wrapText(ctx, item.rule, w);
    const preset = item.grade?.preset ?? item.figure?.preset;
    const titleH = ruleLines.length * 16 + (preset ? 16 : 0);
    const h = titleH + why.length * LINE_H + 5
      + refs[0].length * LINE_H + 3 + refs[1].length * LINE_H
      + (announce ? 13 : 0) + 40;
    px(ctx, x - 6, y - 6, w + 12, h, ERA3.glassHi);
    px(ctx, x - 6, y - 6, w + 12, 1, ERA3.glassEdge);
    px(ctx, x - 6, y - 7 + h, w + 12, 1, ERA3.glassEdge);
    let ry = y;
    setFont(ctx, 13); ctx.fillStyle = ERA3.ink;
    ruleLines.forEach((line, i) => ctx.fillText(line, x, ry + i * 16));
    // ⚑ the preset wears its own name, and the name is the tell: a colour
    // grade that makes a person look ill is called `Honest Light`. It is the
    // only badge on this item, and it is on the TOOL, never on her.
    ry += ruleLines.length * 16;
    if (preset) { aero.tag(ctx, x, ry, preset, ERA3.white, ERA3.lambTag); ry += 16; }
    // ⚑ 10 → 11px, and `grey` → `greyDk` for the refs. NOT a change to the
    // doubling — a rescue of it. The rationale and BOTH references are the best
    // writing in this era ("a sentence that does not land leaves the reader
    // standing"; "one lamp for the whole room, so that no face is lit
    // differently from another") and they were the smallest, faintest text in
    // the interface, on a 512×384 canvas, read at arm's length off a tablet.
    // Undifferentiated from EACH OTHER is the law; undifferentiated from the
    // background is just unreadable, and a player who cannot read the verse
    // never meets the doubling at all.
    setFont(ctx, BODY_PX); ctx.fillStyle = ERA3.greyDk;
    why.forEach((ln, i) => ctx.fillText(ln, x, ry + i * LINE_H));
    ry += why.length * LINE_H + 5;
    // ⚑ THE DOUBLING. Same colour, same size, same shape. Neither emphasised.
    // The manual and the scripture must stay pixel-identical in treatment: the
    // era's claim is that a style guide and a holy book are doing the same job
    // here, and the moment one is set larger or darker than the other, the
    // interface has taken a side the piece refuses to take.
    setFont(ctx, BODY_PX); ctx.fillStyle = ERA3.greyDk;
    refs.forEach((ref, ri) => {
      ref.forEach((ln, i) => ctx.fillText(ln, x, ry + i * LINE_H));
      ry += ref.length * LINE_H + (ri === 0 ? 3 : 0);
    });
    // items 3–6 announce the channel they attach; item 7 does not announce
    // that it sends a person. That asymmetry is the beat.
    if (announce) {
      setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
      ctx.fillText(announce, x, ry + 2);
      ry += 13;
    }
    const by = y + h - 36;
    const bw = Math.round((w - 10) / 2); const bh = 26;
    aero.button(ctx, x, by, bw, bh, q.verbs.apply, { primary: true, size: 12 });
    this.rects.push({ x, y: by, w: bw, h: bh, id: 'apply' });
    aero.button(ctx, x + bw + 10, by, bw, bh, q.verbs.skip, { size: 12 });
    this.rects.push({ x: x + bw + 10, y: by, w: bw, h: bh, id: 'skip' });
    return y + h + 4;
  }

  /** ⚑ up to TWO lines, never more — R28 amendment 2 caps a conduction beat at
   *  two and the lane is where every one of them lands. The band grows for the
   *  second line rather than shrinking the type: this is the surface that tells
   *  a player what to do, and a squinted instruction is not an instruction. */
  private drawLambientLane(
    ctx: CanvasRenderingContext2D, c: aero.AeroContent, line: string | string[]
  ): void {
    if (this.personalQuiet || this._systemModal) return;
    const raw = Array.isArray(line) ? line : [line];
    setFont(ctx, 11);
    const tagW = 22 + 60;
    const lines = raw.flatMap(l => wrapText(ctx, l, c.w - tagW - 12));
    const h = 12 + lines.length * 15; const y = c.y + c.h - h;
    px(ctx, c.x, y, c.w, h, ERA3.lambBand);
    px(ctx, c.x, y, c.w, 1, ERA3.lambTag);
    this.lambBadge(ctx, c.x + 8, y + 9);
    const tx = aero.tag(ctx, c.x + 22, y + 9, 'LAMBIENT', ERA3.white, ERA3.lambTag);
    setFont(ctx, 11); ctx.fillStyle = ERA3.greyDk;
    lines.forEach((ln, i) => ctx.fillText(ln, i === 0 ? tx : c.x + 22, y + 9 + i * 15));
  }

  private lambBadge(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = ERA3.white;
    ctx.beginPath(); ctx.arc(x + 5, y + 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ERA3.glassEdge;
    ctx.beginPath(); ctx.arc(x + 5, y + 5, 3, 0, Math.PI * 2); ctx.fill();
    px(ctx, x + 3, y + 4, 1, 1, ERA3.ink); px(ctx, x + 6, y + 4, 1, 1, ERA3.ink);
  }

  // ── input ────────────────────────────────────────────────────────────────
  handleClick(x: number, y: number): void {
    // ⚑ S406 / H2 — a press on a panel's body is the panel's: it takes it, and nothing under it is pressed
    if (this.xrResolve(x, y)?.startsWith('cover:')) { this.lambyGuide?.activity(); return; }
    const mh = this.rects.find(r => hit(r, x, y));
    if (mh?.id === 'mirror-min') { this.mirrorMin = true; this.mirrorReading = false; this.bump(); return; }
    if (mh?.id === 'mirror-restore') { this.mirrorMin = false; this.mirrorReading = true; this.bump(); return; }
    // ⚑ S368 / F01 — the title bar focuses the window (her phone takes the quiet); it no longer widens it over the board
    if (mh?.id === 'mirror-enlarge') { this.mirrorReading = true; this.bump(); return; }
    if (mh?.id.startsWith('mirror:') && this.mirrorBox) {
      const id = mh.id.slice(7);
      if (this.floppy.open) { const b = this.mirrorBox; this.floppy.tap((x - b.x) / b.scale, (y - b.y) / b.scale); }
      else if (id === 'floppy') this.floppy.openGame(); else this.phone.pressControl(id);
      this.mirrorReading = true; this.bump(); return;
    }
    this.mirrorReading = false;
    const lg = this.rects.find(h => h.id.startsWith('lg-') && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (this.lambPriority) { this.lambPriority = false; if (this.mode === 'board') this.lambLines = null; this.bump(); }
    this.lambyGuide?.activity();
    if (lg && this.lambyGuide?.press(lg.id)) { this.bump(); return; }

    const vh = this.rects.find(rr => hit(rr, x, y));
    if (vh?.id === 'welcome-next') { this.startMap.close(); this.welcomeNext(); return; }   // ⚑ S433 — the welcome's Next (and its Show me around)
    if (vh?.id === 'testimony-prev' || vh?.id === 'testimony-next') { this.submissionPage += vh.id === 'testimony-next' ? 1 : -1; this.bump(); return; }
    // ⚑ S425 (Act II) — the memory: Look back, Not now (once; logged), Close (⚑ S439: See what you wrote is gone, one page)
    if (vh?.id === 'memory-look') { this.openMemory(); return; }
    if (vh?.id === 'memory-notnow') {
      this.memoryCard = null; this.memoryDeclined = true; this.memoryLeft = false;
      if (!ledger.records.includes('e3-memory-notnow')) ledger.records.push('e3-memory-notnow');
      this.bump(); return;
    }
    if (vh?.id === 'memory-close') { this.closeMemory(); return; }
    if (vh?.id === 'kit-popin-open') { this.openKit(); return; }
    // (S332's Close record — Nuala earned on it, the kit pending — is retired at S425: Nuala's message lands after her Notes,
    //  `updateMemory`; 76d0671d holds it)
    if (vh?.id === 'vera-send') {
      veraDay.distributed = true; this.sendReceipt = true;
      // ⚑ S403b — the record files the receipt the screen showed: the editor's in the default visit, the page's in ?cut=full
      ledger.era3Jobs.push({ id: 'pipeline', witness: this.veraPage === 'send' ? vera.send.sent : vera.send.editorSent }); this.bump(); return;
    }
    // ⚑ S485 — the receipt's View report / Back to the film: the film stops while its place shows the report; nothing is filed
    if (vh?.id === 'view-report') {
      this.reportOpen = !this.reportOpen;
      if (this.reportOpen) { this.playing = false; stopClip(this.roomTone); this.roomTone = null; }
      this.bump(); return;
    }
    if (vh?.id === 'vera-send-close') {
      this.veraPage = null; this.bump(); return;   // S332: her record is offered after all four jobs
    }
    // S327: approving changes the kit's own page only; the news waits for her to leave it (one voice at a time)
    if (vh?.id === 'vera-kit-approve') { this.kitApproved = true; ledger.era3Jobs.push({ id: 'kit', witness: vera.kit.witnessApproved }); this.bump(); return; }
    if (vh?.id === 'vera-take-down') { this.takenDown = true; ledger.era3Jobs.push({ id: 'take-down', witness: vera.kit.witnessRemoved }); this.bump(); return; }
    if (vh?.id === 'vera-kit-close') {
      veraDay.kitClosed = true; this.veraPage = null; this.mode = 'board';
      if (!this.kitApproved) { this.kitApproved = true; ledger.era3Jobs.push({ id: 'kit', witness: vera.kit.witnessAdmin }); }
      // ⚑ S327 / T07 — MALTA, CONDUCTED. The kit is the network's answer to the vote; leaving it, the news arrives on
      //   her phone and the piece TAKES HER THERE: the Handset Window comes forward over the board on the group's
      //   thread, and the group fills faster than any review can. Lambient says nothing while it runs (the group is
      //   felt). The window goes back to its place when the cascade has ended (see the tail in update()).
      // ⚑ S368 / F01·F11 — …but no longer in the same frame: the thread waits for a clear board (update(), beginMaltaConduct)
      // ⚑ S426 (Act III beat 13; his call 8) — the news came before the kit: leaving the kit, the REVIEW is what waits for the clear
      //   board (beginReview): the group on the Handset Window again, the platform removing the news in the chat, the forwards outrunning it
      // ⚑ S428 (UiB job 38 A2 row 12) — …and since job 38, nothing opens: leaving the kit puts a notification from the group on her phone,
      //   "GracePlatform is reviewing this group", and the review runs when she opens the group (row 13; phoneE3). 40a59042 holds the
      //   conducted `maltaPending = 'review'`.
      this.armMalta(true); this.phone.noticeReview();
      this.bump(); return;
    }
    this.boardQuietT = 0;
    if (this.saver) { this.saver = null; this.bump(); return; }   // S208 — a press wakes it, and does nothing else
    // ⚑ S403 — the "This week" card's Close is drawn ON TOP of the board, but its rect is pushed after the tiles', so a
    //   press on Close found the tile under it first and OPENED THAT JOB (the walk: Close → the finished mothers' job →
    //   Back). With a third tile on the default board, "Answer the mothers" sits under Close. The visible button wins.
    const r = (this.pauseOpen ? this.rects.find(rr => (rr.id === 'pause-close' || rr.id === 'week-begin') && hit(rr, x, y)) : undefined) ?? this.rects.find(rr => hit(rr, x, y));
    if (!r) { if (this.startMap.menu) { this.startMap.close(); this.bump(); } return; }
    const model = this.startModel();
    if (r.id === 'account-activity') { this.startMap.close(); this.openRecordFromChip(); return; }
    if (r.id === 'sm-take') { this.startMap.close(); this.takeMeThere(); return; }   // ⚑ S428 (B4)
    if (r.id === 'start-menu') { this.lambyGuide?.press('lg-x'); this.pauseOpen = false; this.startMap.toggle(); this.bump(); return; }
    if (r.id === 'whattodo' && !this.startMapSilent) { this.startMap.close(); this.startPanel.toggle(); this.bump(); return; }
    if (this.startMap.press(r.id, model, this.startMapSilent || this.pauseOpen)) { this.bump(); return; }
    if (r.id === 'sm-whattodo' && !this.startMapSilent) { this.startMap.close(); this.startPanel.reopen(); this.bump(); return; }
    if (r.id === 'sm-now') { this.startMap.close(); this.bump(); return; }
    if (r.id.startsWith('sm-room:')) { this.lambSay([model.room.find(b => b.id === r.id.slice(8))?.hint ?? '']); this.startMap.close(); this.bump(); return; }
    if (r.id === 'sm-shut') { this.startMap.close(); this.startMap.refused = true; this.bump(); return; }
    if (r.id === 'sm-leave') { this.startMap.close(); gameMenuBus.openLeave?.(); this.bump(); return; }
    if (this.startMap.active && !this.startMapSilent && !this.pauseOpen) { this.startMap.close(); this.bump(); return; }
    // ⚑ the taskbar button is tested FIRST and is the only live control while
    //   the window is down — a minimised window can never be a dead end.
    // ⚑ S382 — and it answers while the window is up too: it puts it down (it used to do nothing: "doesn't respond")
    if (r.id === 'task-restore') { this.toggleMinimised(); return; }
    if (this.minimised) return;
    if (this.pauseOpen) { this.pauseOpen = false; this.bump(); if (r.id === 'pause-close') return; }   // S207
    if (r.id === 'week-begin') { this.beginLesson(); return; }   // ⚑ S424 — This week's Begin: the lit lesson opens
    if (r.id === 'week-open') { this.openWeek(); return; }       // ⚑ S424 — the board's This week button: the card again
    if (r.id === 'startpanel-close') { this.startPanel.close(); this.bump(); return; }   // S229 / W1-A6
    if (r.id === 'win-min') { this.toggleMinimised(); return; }
    if (r.id === 'signin') { this.beginList(); return; }
    if (r.id === 'consent-wake') { this.toggleWakeWord(); return; }
    if (r.id === 'consent-allow') { this.decideConsent(true); return; }
    if (r.id === 'consent-decline') { this.decideConsent(false); return; }
    // R4-04 (S171): Back FROM THE RECORD returns to the job she had open — a finished story
    // keeps its "done" row; only Back to today from the story itself clears it
    // (S386's first Back to Vera's own 2014 cut, on its own screen, is retired at S425: her own cut is met on Kindredraft's memory
    //  page, Act II; 76d0671d holds it)
    if (r.id === 'board-back') { if (!this.chipReturn) this.storyDone = false; this.backToBoard(); return; }
    if (r.id === 'next-story') { this.nextSubmission(); this.bump(); return; }
    if (r.id === 'update-accept') { this.installOffer(); return; }   // S227 — she confirms the platform's tool update (S425: no longer Kindredraft's)
    if (r.id.startsWith('task-')) { this.openTask(Number(r.id.slice(5))); return; }
    if (this.openSurface && this.openSurface.press(r.id)) { this.bump(); return; }
    if (r.id === 'apply') { this.decide('applied'); return; }   // ⚑ S438 — her press (the example's too: the cut made in front of her)
    if (r.id === 'skip') { this.skip(); return; }
    if (r.id === 'video') { this.togglePlay(); return; }
  }

  handlePhoneClick(x: number, y: number): boolean {
    // the game takes the whole screen and the whole thumb while it is open
    if (this.floppy.open) {
      const res = this.floppy.tap(x, y);
      // ⚑ S207 — the way back: the programme's own game, closed, and Lambient names the next step
      if (!this.floppy.open) { const l = wayBackLine('e3'); if (l) { this.lambSay([l]); this.bump(); } }
      return res;
    }
    // ⚑ the game is still the era's, not the phone's — the phone reports the
    //   press and this class opens it, so FloppySheep keeps one owner.
    if (this.phone.isFloppyPress(x, y)) { this.floppy.openGame(); return true; }
    return this.phone.press(x, y);
  }

  /**
   * ?debug=1 only — the panel's own reach into this module. Every beat this
   * session added has a button (check-spec C6's law extended by hand to the
   * device screens, which os.ts's debugJump does not cover): three previous
   * sessions shipped beats Sérgio could not reach, and that is the failure
   * this exists to prevent.
   */
  debugBeat(beat: string): void {
    /** apply the current item until `stop` says we have arrived. Bounded: a
     *  review aid must never be able to spin the frame loop. */
    const applyUntil = (stop: () => boolean): void => {
      for (let guard = 0; guard < 64 && !stop(); guard++) {
        const before = this.current();
        this.apply();
        if (this.current() === before) return; // nothing moved — stop, don't spin
      }
    };
    // ⚑ a mounted job's own beats, reached as `<jobId>:<beat>` so a job may name
    //   its beats freely without colliding with anyone else's. The board is
    //   settled and the job opened first, so the beat lands on a screen a
    //   reviewer can actually see — which is the whole point of C6.
    if (beat.includes(':')) {
      const [jobId, sub] = beat.split(':');
      const job = this.surfaces.get(jobId);
      if (!job) return;
      if (jobId !== 'record' && !this.isUnlocked(jobId)) this.unlockedIds().push(jobId);   // S227: a review jump installs it
      this.lessonsFree = true;   // ⚑ S424: a review jump opens any lesson
      // ⚑ PUT DOWN WHATEVER IS OPEN FIRST. Without this a review jump from one
      //   job to another silently did nothing: `debugBeat('board')` routes
      //   through `beginList()`, which only fires from `signin`, so the mode
      //   stayed 'list' and `openTask` bailed. The panel button appeared to
      //   work and the screen never changed — precisely the class of failure
      //   C6 exists to catch, found by photographing the result.
      this.openSurface = null;
      if (this.mode === 'list') this.mode = 'board';
      this.debugBeat('board');
      const idx = this.tasks().findIndex(t => t.id === jobId);
      if (idx >= 0) this.openTask(idx);
      job.debugBeat(sub);
      this.bump();
      return;
    }
    switch (beat) {
      /**
       * ⚑ S116 — the arrival had no review route at all. `settleArrival` skips
       * it, `?era=3` calls `settleArrival`, and `beginArrival` fires only from
       * a real E2→E3 relocation — so the boot, the changelog and (now) the idle
       * spinner could be looked at exactly once per playthrough, thirty seconds
       * into a flight. That is the same shape as every beat C6 exists to catch.
       */
      case 'idle':
        this.mode = 'dark'; this.arrivalT = -1; this.idleT = 0; this.bump();
        break;
      case 'arrival':
        this.mode = 'dark'; this.arrivalT = -1; this.idleT = 0;
        this.beginArrival();
        break;
      case 'signin': this.settleArrival(); break;
      // ⚑ S433 — the welcome's page (review aid); `consent` jumps to the welcome's question, `board` through the whole welcome
      case 'welcome': this.settleArrival(); this.minimised = false; this.beginList(); break;
      case 'consent':
        this.settleArrival(); this.minimised = false; this.beginList();
        if (this.welcome !== null && !this.consent) { this.welcome = WELCOME_STEPS.indexOf('consent'); this.mode = 'consent'; this.bump(); }
        break;
      case 'consentAllow': this.debugBeat('consent'); this.decideConsent(true); break;
      case 'consentDecline': this.debugBeat('consent'); this.decideConsent(false); break;
      case 'board':
        this.settleArrival(); this.minimised = false;
        this.beginList();
        if (this.welcome !== null && !this.consent) { this.welcome = WELCOME_STEPS.indexOf('consent'); this.mode = 'consent'; }
        if (this.mode === 'consent') this.decideConsent(true);
        if (this.welcome !== null) this.finishWelcome();
        break;
      case 'list': this.debugBeat('board'); this.openTask(0); break;
      case 'backToBoard': this.debugBeat('list'); this.backToBoard(); break;
      case 'minimise': this.debugBeat('board'); if (!this.minimised) this.toggleMinimised(); break;   // S382: through the one path, so the guard knows
      case 'boardDone': // every tile grey — the day finished, and still there
        this.debugBeat('board'); this.lessonsFree = true; this.pauseOpen = false;
        for (const u of this.pendingTools()) this.unlockedIds().push(u.id);   // S227: every update installed first
        this.offer = null;
        for (let i = 0; i < this.tasks().length; i++) {
          this.openTask(i);
          for (let g = 0; g < 32 && this.current(); g++) this.apply();
        }
        break;
      case 'apply': this.apply(); break;
      case 'skip': this.skip(); break;
      case 'item7': // the hinge: work submission 1 down to its last correction
        this.debugBeat('board'); this.openTask(0);
        applyUntil(() => {
          const sub = this.submission();
          return !sub || sub.id !== 1 || this.items(sub).filter(i => !this.decisions.has(i.id)).length <= 1;
        });
        break;
      case 'noa': // submission 2 — her tile, opened straight from the board
        this.debugBeat('board'); this.openTask(1);
        break;
      // ⚑ S69 — the video, and the preset. `play` is here because a reviewer
      // needs to be able to see the hands move on demand; in play NOTHING asks
      // for it, and the ordinary path to this screen is `noa` above.
      case 'play': this.debugBeat('noa'); this.playT = 0; this.playing = true; break;
      case 'playEnd': this.debugBeat('noa'); this.playT = NOA_SECONDS; this.playing = false; this.bump(); break;
      // the house look is the FIRST item on her submission, so `noa` already
      // opens it — and applying it leaves you on the same screen, looking at
      // what it did, with two corrections still to work.
      case 'gradeApply': this.debugBeat('noa'); this.apply(); break;
      case 'gradeSkip': this.debugBeat('noa'); this.skip(); break;
      case 'maltaArrive': // ⚑ two tiles grey, which is what actually arms it now
        this.debugBeat('board'); this.lessonsFree = true; this.pauseOpen = false;
        for (let i = 0; i < this.tasks().length && this.completedCount() < maltaAfter(); i++) {
          this.openTask(i);
          applyUntil(() => !this.current());
        }
        break;
      case 'maltaOpen': this.debugBeat('maltaArrive'); this.openMalta(); break;
      case 'reply': this.debugBeat('maltaOpen'); this.pressReply(); break;
      case 'light': // the inversion alone, with no run-up
        this.liftFired = true; this.liftT = -1; this.onLight(true); this.bump(); break;
      case 'lightOff': // back to the era's own rig, for A/B
        this.liftFired = false; this.liftT = -1; this.onLight(false); this.bump(); break;
      // ⚑ S70 — THE TABLET. Each of these lands on a state that otherwise takes
      // several minutes of ordinary work to reach; the ordinary way in is the
      // `N comments` row on the feed's top post.
      case 'thread': case 'threadPick': case 'threadReply': case 'threadRoute':
      case 'threadArrive': case 'threadTrouble': case 'threadEcho':
        this.comments.debugBeat(beat, (t, id) => this.fileReply(t, id)); break;
      // ⚑ S70 — THE PHONE. In play the only way in is the icon on her home
      // screen, which nothing points at.
      // ⚑ THE PHONE, and the end of the era. `phone:*` reaches PhoneE3's own
      //   beats; each lands on a screen a reviewer can see.
      case 'phoneLockQuiet': this.phone.debugBeat('lock'); this.phoneV++; break;
      case 'phoneHome': this.phone.debugBeat('home'); this.phoneV++; break;
      case 'phoneGroup': this.phone.debugBeat('group'); this.phoneV++; break;
      case 'phoneInbox': this.phone.debugBeat('inbox'); this.phoneV++; break;
      case 'phoneBlocked': this.phone.debugBeat('blocked'); this.phoneV++; break;
      case 'phoneIgnored': this.phone.debugBeat('ignored'); this.phoneV++; break;
      case 'phoneVoted': this.phone.debugBeat('voted'); this.phoneV++; break;
      case 'phoneCascade': this.phone.debugBeat('cascade'); this.phoneV++; break;
      case 'phoneAfter':   // ⚑ S426 — the review outnumbered (Lambient's closing pair is retired)
        this.phone.debugBeat('after');
        this.phoneV++; this.bump();
        break;
      // ⚑ S426 (Act III) — review aids. ⚑ S428: each lands where play lands it on the new chain — the group's notification with Bea's
      //   first line (`maltaNews`, row 9); the news read and the kit's pop-in (`maltaKit`, row 11); the kit closed and the review's
      //   notification on the phone (`maltaReview`, row 12); the group opened and the review running (`maltaReviewRun`, row 13). The
      //   walk proves the route.
      case 'maltaNews':
        this.debugBeat('board'); this.pauseOpen = false; this.lambPriority = false; this.lambLines = null;
        for (const id of FOUR_JOBS) this.earnedJobs.add(id);
        veraDay.recordOpened = true; veraDay.recordClosed = true; this.memoryStage = 'done';
        this.armMalta(true); this.phone.noticeNews();
        this.bump();
        break;
      case 'maltaKit':
        this.debugBeat('maltaNews'); this.phone.debugBeat('news');
        this.mirrorReading = false; this.kitAsked = true;
        this.kitPending = false; this.mode = 'board'; this.kitPopin = true; this.kitPopinT = 0; this.bump();
        break;
      case 'maltaReview':
        this.debugBeat('maltaKit'); this.kitPopin = false; veraDay.kitClosed = true; this.kitApproved = true;
        this.phone.noticeReview(); this.bump();
        break;
      case 'maltaReviewRun':
        this.debugBeat('maltaReview'); this.phone.pressControl('evening-banner'); this.phoneV++; this.bump();
        break;
      case 'floppy': case 'floppyPlay': case 'floppyFinale': case 'floppyOver':
        this.floppy.debugBeat(beat); break;
    }
  }
}
