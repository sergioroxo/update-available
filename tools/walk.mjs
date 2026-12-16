#!/usr/bin/env node
/**
 * WALK — the ordinary path, clicked, and written down.
 *
 *     node tools/walk.mjs --port 3000            # walk, log, report
 *     node tools/walk.mjs --port 3000 --max 400  # bound the step count
 *
 * ⚑ WHY THIS EXISTS. `check-spec`'s C6 proves every beat has a DEBUG BUTTON.
 * Nothing in this repo has ever proved a beat is reachable WITHOUT one, and the
 * gap has cost this project an era with no exit, a conductor switched off for
 * half the piece, and an ending on a device that projected off-screen. Every one
 * was green under every check. `tools/shots.mjs`'s assertion 6 was specified for
 * exactly this and never built. This is that assertion, built.
 *
 * ⚑ AND IT IS ALSO THE SOURCE FOR THE MAP. Sérgio: *"use the audit to keep track
 * of all the actions so they can be used to build the Narrative/interaction map
 * to add into the Intake record."* So this does not print and forget: every press
 * is recorded with the control it hit, where that control sits on its surface,
 * where that landed on screen, and what moved in the ledger. The run writes a
 * machine-readable log and a readable report into `docs/reinterp/`. The
 * interaction map has been hand-written from the code twice and was wrong both
 * times; a map generated from a real playthrough cannot be.
 *
 * ⚑ THE RULES IT PLAYS BY, and they are the point:
 *  · **No `?era=`, no debug jumps, no `debugBeat`, no `__requestMove`.** The only
 *    review parameter used is `&debug=1`, and only to READ probes — never to
 *    press a panel button, never to teleport. If a beat cannot be reached by
 *    clicking, that is the finding, and the walk stops and says so.
 *  · **Clicks are real.** `mouse.move` -> `down` -> ~70 ms -> `up`, which is what
 *    the piece's own press law resolves (S80: a press that travels is a look, a
 *    press that stays is a tap). An `el.click()` on the canvas proves nothing.
 *  · **It aims at real controls.** The UI is drawn to offscreen canvases and
 *    textured onto meshes, so page pixels are not canvas pixels. The walker
 *    reads the live hit rects each surface registered for itself, and projects
 *    a rect's centre through that surface's own world transform — the exact
 *    inverse of `era3Devices.ts`'s `hitPlane()`, including its empirically
 *    calibrated `v = 0.5 + lz/h` sign. Guessing page pixels is how earlier
 *    attempts "pressed" invisible dialogs for six steps and reported nothing.
 *  · **It turns its head.** The only bodily ask in this piece is the turn, and
 *    until 2026-09-11 this tool could not make it: it stared at the authored
 *    bearing and called everything off-axis unreachable. It now looks round with
 *    the arrow keys — the same 6°-per-press look-in-place a player has, never
 *    `__camFree` — before it writes anything off, and undoes a turn that found
 *    nothing. See the TURN block below for what the old rigid neck cost.
 *  · **It is autonomous, not scripted.** A scripted path only finds the faults
 *    you already expected. This one reads the live state each step and chooses,
 *    so it walks into content nobody remembered was there.
 *
 * ⚑ THE SWEEP, and what it found. Two surfaces used to publish no hit rects at
 * all — `KitApp` (Era 1's booklet) and `UpdateApp` (every era transition in the
 * piece) — computing their button geometry a second time inside `handleClick`.
 * Rather than copy that geometry here, which would be a third copy rotting
 * quietly, the walker SWEEPS: it presses a coarse grid until the state moves,
 * and records the point that worked. That is also how a person finds a button.
 *
 * ⚑ Both were fixed on 2026-08-28 (they now register their rects while drawing,
 * like every other surface), and the kit's two copies HAD already drifted: NEXT
 * was drawn 60 px wide but click-tested at 100, so 40 px of blank paper turned
 * the page. The sweep stays, because it is what tells "no control here" apart
 * from "a control nothing can see", and the next such surface will not announce
 * itself either. Beware the softer case it also has to handle: a surface can be
 * momentarily EMPTY and perfectly healthy — Caleb between beats, L while she is
 * speaking — and an early version of this tool wrongly reported four of those
 * as broken.
 */

import { writeFileSync, readFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readVisitorState } from './harness/visitor-state.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const flag = (name, dflt) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
};
const PORT = Number(flag('port', 3000));
/**
 * ⚑ `--jump <beat>` IS FOR DIAGNOSING THIS TOOL, NEVER FOR PROVING REACHABILITY.
 * A full walk takes ~25 minutes, which is far too slow a loop when the question
 * is "why did the walker not see Era 4's chips". So this jumps once, with
 * `debugJump`, and then walks forward from there by ordinary clicking.
 *
 * A jumped run PROVES NOTHING about whether a player can get to that beat — the
 * jump is exactly the crutch this whole tool exists to do without. So a jumped
 * run stamps itself, in the log, in the JSON and at the top of the report, and
 * writes to a different filename so it can never be mistaken for the real thing.
 */
const ERA3_ALIAS = flag('jump', '') === 'e3';
const JUMP = ERA3_ALIAS ? '' : flag('jump', '');
/**
 * ⚑ `--min-tabs N` — THE MINIMUM PATH, defined narrowly enough to mean something
 * (2026-09-11). Sérgio has said three times that Era 4 takes too long, and every
 * number this tool gave him measured an EXHAUSTIVE traversal: the walker reads
 * every tab, presses every card, and its step count for the era therefore says
 * nothing about the optional path that was built. His answer to "what does the
 * minimum player do with the six tabs" was: **opens two, then wears.**
 *
 * So this mode does exactly that and nothing else: in Era 4's browser stage the
 * walker opens the first N tabs the row offers after the live one — `chat`, then
 * `record`, in ladder order — and then treats the browser as finished, which
 * sends it to the headset. Every other era is walked as before, so the numbers
 * stay comparable era to era. It is NOT a "skip everything optional" mode; the
 * tool cannot know structurally what is optional, and pretending it could would
 * be a policy measuring itself. The report is written to a `_MIN<N>` filename so
 * it can never be mistaken for the exhaustive walk.
 */
const MIN_TABS = flag('min-tabs', '') === '' ? null : Number(flag('min-tabs', ''));
/**
 * ⚑ A REVIEW ROUTE THAT LIES IS WORSE THAN NO REVIEW ROUTE (A-5.2).
 * `--jump update3` arms the u3 ritual through `__os.debugJump`, and the OS half
 * works: the notice, the terms and the install all play on Room 1's monitor and
 * the desktop duly becomes `e3`. The ROOM's half does not. `debugJump` never
 * moves the space — its own comment says so ("the ROOM does not follow these") —
 * so the ritual finishes with `cluster.era` still at `e1`, and app.ts's
 * `driveMorphSpace` finds no `relocationFor('e1','e3')` plan, takes neither the
 * relocation branch nor the `seatCut` fallback, and leaves the camera sitting in
 * Room 1. Era 3's devices are switched on correctly — in a room the player is
 * not in. Every rect the workstation publishes then projects behind the camera,
 * the walk stalls in front of an era it appears to have reached, and the report
 * reads as a fault in the piece. It is a fault in the way in.
 *
 * The honest options were to seed the room the way the real transition does, or
 * to refuse. Seeding means this tool keeping its own copy of which era each
 * ritual belongs to and driving `onEraShift` by hand — a second copy of the
 * architecture, which is the exact habit this file's other notes were written to
 * break. So it refuses, by name and with the reason, and `--allow-broken-jump`
 * is there so the day somebody fixes the route they can prove it in one command
 * rather than deleting this list on faith.
 */
const BROKEN_JUMPS = {
  update3:
    'it arms the u3 ritual but never moves the room. The ritual completes, the desktop\n' +
    '  becomes e3, and the camera is still in Room 1 — so Era 3\'s workstation is enabled\n' +
    '  two rooms away and everything on it projects behind the camera. A walk from here\n' +
    '  reports an inert Era 3 that is not inert.',
  u3Dispersal:
    'it goes through update3 (see above) and inherits the same unmoved room.'
};
const ALLOW_BROKEN_JUMP = process.argv.includes('--allow-broken-jump');
/**
 * ⚑ `--from-era N` (S223, his 2026-10-09: "be sure that the walk can be done after big changes and not just small
 * ones"). A full walk is about an hour; after a big change the first question is "which era broke", and four
 * eras walked side by side answer it in a quarter of that (tools/walk-eras.mjs runs them together). It boots the
 * way the stills do — `?era=N` sets the room, the seat and the desktop up as the piece itself does on arrival,
 * unlike `--jump`, which moves the OS and leaves the room behind — and then walks forward by pressing, to the
 * Close. It is NOT a reachability proof (the ledger has none of the earlier eras' choices in it), so it stamps
 * itself and writes to out/walks/, never over the real report. The full walk from the front door stays the gate.
 */
const FROM_ERA = Number(flag('from-era', ERA3_ALIAS ? '3' : '0')) || 0;
/** ⚑ `--one-era` (S223): stop, successfully, the moment the walk arrives in the NEXT era (or at the Close, from
 *  Era 4). With `--from-era` that makes each of tools/walk-eras.mjs's four walks one era long. */
const ONE_ERA = process.argv.includes('--one-era');
const SETUP = process.argv.includes('--setup');
/** One guided visitor version (the visit; the full route is frozen since S401); --explore audits optional doors. */
/** ⚑ S240 — the restore entrance (stars → setup → Daniel's room) is the DEFAULT front door; `--entrance home` walks
 *  the older LambyOS Home door instead (`?entrance=home`). */
const HOME_DOOR = flag('entrance', '') === 'home';
/** ⚑ S357kt — `--pad`: the walk with the phone's look pad on screen (`&pad=1`). The walker presses like a mouse, so
 *  anything pressable that the pad covers is pressed ON THE PAD instead, and the walk says so by not finishing.
 *  The pad itself shows only on touch screens; this is how a desktop walk measures what it would cover. */
const PAD = process.argv.includes('--pad');
const ENTRANCE = HOME_DOOR ? '' : 'restore';
// ⚑ S401 (job 29 D5) — ONE VERSION: the full route is frozen as a research state; --cut full stops here.
if (flag('cut', '') === 'full') { console.log('walk: the full route (?cut=full) is frozen at the tag research/full-cut-2026-11-17 (S401, his "Yes, freeze it", 17 Nov): there is one visit.'); process.exit(2); }
const CUT = 'speedrun';
const GUIDED_WALK = CUT === 'speedrun' && !process.argv.includes('--explore');
/** ⚑ S414 (UiB job 33 Part C) — `--door vr|here`: which of Act III's two doors the walk takes (2026 beat 9, "Your session with
 *  Shepherd is ready"). `vr` (the default, the first answer): Join in VR, then the lit headset on the desk in front of the seat
 *  (its plane, at its centre, as a visitor presses it — or the frame's call), then the session on the glass and its Yes there.
 *  `here`: Join here, the session over the whole monitor and its Yes there. The other door is refused, never both. The door
 *  not walked is proved by tools/s414-act3-probe.mjs. */
const DOOR = flag('door', 'vr') === 'here' ? 'here' : 'vr';
/** ⚑ S424 (UiB job 35 Part D, Act I beat 5; his 23 Nov call 7: "The Heartwood disc is offered after Lesson 1. — Yes, but not
 *  mandatory") — `--heartwood bring|notnow`: Lambient's one offer of Heartwood in 2016 ("Shall I bring the set?"). `bring` (the
 *  default): Bring it, then ▶ on the set once it stands beside the monitor (it arrives stopped: nothing plays until ▶), the
 *  tape watched to its end, then its body to set it back by the door. `notnow`: Not now, and the set is never touched (it
 *  stays lit by the door; the walk proves 2016 runs whole without it). */
const HEARTWOOD = flag('heartwood', 'bring') === 'notnow' ? 'notnow' : 'bring';
/** ⚑ S445 (UiB job 42 Part E item 3) — `--hedge bring|notnow` (default: as --heartwood): L's one offer of Mum's course in 2026 (HEDGE™ on
 *  LambyVision), made at the catch-up's end card unless she has reached the set herself. `bring`: Bring it, ▶ once the set stands
 *  beside the screen (it arrives stopped), the tape watched to its end, then its body to set it back on her shelf (it stays beside
 *  the screen until she closes it). `notnow`: Not now; the set stays lit on her shelf. */
const HEDGE = flag('hedge', HEARTWOOD) === 'notnow' ? 'notnow' : 'bring';
/** ⚑ S428 — when the walk began holding Lesson 2 back for Lamby's Heartwood offer (--heartwood bring) */
const heartwoodHold = { since: null };
/** ⚑ S438 — when the walk began letting the board rest after the training for the offer that had not come */
const heartwoodLate = { since: null };
/* ⚑ S438 (UiB job 41 B7) — the offer can come in two places now: after step 2 (the Mentor's message read, the board at rest: the bring
 *  walk holds Lesson 2 back up to 45 s for it, as before) and, if it has not come by then, at the first rest after the training (a walk
 *  that goes straight on: the Not now walk). Either way the walk answers it (bring: Bring it; notnow: Not now) and its notes say WHERE
 *  it met it (`heartwood.where`). */
/** ⚑ S426 (UiB job 35 Part D, Act III beat 14; his 23 Nov call 4: "Vera can press \"Forward the link\" herself. — yes") —
 *  `--forward yes|no` (default no): "↪ Forward the link", her one act in the group while the forwards run. `yes`: pressed once
 *  (on the Handset Window, as a visitor presses it); `no`: never — the walk proves the update comes either way (storyboard §6).
 *  `--kit down|approve`: the one kit choice (beat 12) — Take my story down, or Approve kit — then Back to today; by default
 *  `down` with `--forward yes` and `approve` with `--forward no`, so the two doors' walks take both. (The PRIORITY ALERT's OK,
 *  the takeover's OK, her reply to Bea and the Review page's Back are retired with what they answered.) */
const FORWARD = flag('forward', 'no') === 'yes' ? 'yes' : 'no';
const KIT = (() => { const k = flag('kit', ''); return k === 'approve' || k === 'down' ? k : FORWARD === 'yes' ? 'down' : 'approve'; })();
const MAX_STEPS = Number(flag('max', 320));
/** ⚑ S332 — `--refuse`: in 2016 the walker refuses every job (Skip, Leave it off, Don't send a script, Not this week,
 *  the kit left unapproved) and never presses a comply control, to prove the system carries the day without her. */
const REFUSE = process.argv.includes('--refuse');
/** ⚑ S369 — `--flow <dir>`: a PASSIVE flow sampler beside the walk (tools/harness/flow-sampler.mjs, read by tools/flow-audit.mjs):
 *  every 250 ms each canvas's text with its bounding boxes and what was drawn over it, the guide/phone hooks, and every
 *  press this walker makes. It changes nothing the piece or the walker reads or chooses. `--flow-shots <s>` adds a JPEG
 *  every <s> seconds into <dir>/shots. */
const FLOW_DIR = flag('flow', '') ? join(ROOT, flag('flow', '')) : '';
const FLOW_SHOTS = Number(flag('flow-shots', '0')) || 0;
let FLOW = null;
const VIEW = { width: 1280, height: 900 };
const OUT_DIR = flag('out') ? join(ROOT, flag('out')) : join(ROOT, SETUP || FROM_ERA > 1 || HOME_DOOR || ONE_ERA ? 'out/walks' : 'docs/reinterp');
// S223: inside the project (a cloud machine has no /private/tmp of ours), one folder per era so side-by-side walks do not overwrite
const SHOT_DIR = flag('shots', join(ROOT, 'out/walk-shots' + (FROM_ERA > 1 ? '-e' + FROM_ERA : '') + (HOME_DOOR ? '-entrance-home' : '')));

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * ⚑ THE POLICY. Faced with several live controls, which one does a player press?
 * This walker presses the one that CONTINUES, and never the one that leaves.
 * First pattern to match a control's id wins.
 *
 * ⚑ TWO KINDS OF "NOT THIS ONE", and every distinction here cost a failed run.
 * `FORBIDDEN` is never pressed: `r-leave` ends the piece, Restart loops it, and
 * `pause` is a care affordance that toggles rather than advances (run 5 spent
 * half its budget flipping it on and off). All are legitimate for a player and
 * none belongs in a pass whose job is to reach the end.
 *
 * ⚑ `LAST_RESORT` is merely deprioritised, and a plain `leave` belongs here
 * rather than above BECAUSE THE SAME WORD MEANS TWO THINGS. `r-leave` on the
 * OS ends the whole piece; `leave` inside a provotype only closes that app and
 * files it to the ledger as abandoned. The walker needs the second one — it is
 * how a person gets out of a modal they are finished with — so it is pressed,
 * but only once nothing else on the screen is left to try. Several beats also
 * genuinely end on a "Dismiss" or an "Okay".
 *
 * ⚑ AND A SCREEN OFFERING ONLY FORBIDDEN CONTROLS MEANS WAIT, NOT PRESS. The
 * piece opens on exactly that: the descent and the wake are unpressable by
 * design ("the machine boots ITSELF — unconditional, unpressable, the only path
 * in"), and the sole registered control during it is the standing Leave rail.
 * A walker that treats "nothing preferred" as "press whatever is there" quits
 * the piece in its first ten seconds, which is what the first run did.
 */
const PREFER = [
  // ⚑ S428 (UiB job 38) — 2016's chain on her phone: the press it waits for (only ever a candidate when `e3Wait` names it: guidedAllows)
  /^mirror:(?:evening-banner|lock-notice|lock-card:.+|evening:.+|notes|group|inbox|unlock|back)$/i,
  // ⚑ S425 (UiB job 35 Part D, Act II) — 2016's memory: Look back (never its Not now), See what you wrote, then Close (Kindredraft's
  //   Install, As sent and Close record are retired; her Notes come with her own words on the page, or over the board after Close)
  // ⚑ S426 — and her forward in the group (only ever a candidate with --forward yes: guidedAllows)
  // ⚑ S433 (UiB job 40) — and GracePlatform's welcome after Sign in: Show me around / Next on each card (`welcome-next`), the one
  //   press each of its steps waits for (Lambient's question inside it is answered by the /allow/ tier below)
  // ⚑ S439 (UiB job 41 B5) — See what you wrote (`memory-see`) is gone: the memory page is one page; Look back, then Close
  /^vera-send$|^memory-look$|^vera-kit-approve$|^vera-take-down$|^mirror:forward-link$|^welcome-next$/i,
  /^vera-send-close$|^memory-close$|^vera-kit-close$/i,
  // ⚑ S245 — the opening film (96 s) is MANDATORY and has no Skip: Show me is the only way on, and the walker sits
  //   the whole film out (stallCap below; the scripted entrance waits for the step after it).
  /^setup-choice-0$|^setup-advert-play-0$|^setup-sound-on$|^setup-close$/i,
  /understand|continue|^ok$|^okay$|next|read.?on|agree|proceed|begin|start$|enter|hello|open|insert|play|^notification$/i,   // S178: the news outranks a bare Unlock
  /apply|send|confirm|done|finish|accept|update.?now|sign.?in|signin|allow|unlock/i,
  // ⚑ S209 / A25 (REVIEW_ROUND_5, ERA16-16) — 2016's other jobs, worked to their end: the tier below ranked
  //   `board-back` (via /^board/) as high as a job's own controls, so every job but the testimony was opened and
  //   left. Now a job's controls outrank leaving it.
  /^family-sel-|^family-reply-|^family-handle|^group-post$|^places-add$|^story-seg-|^story-publish$|^podcast-publish$|^publish$|^mod:|^price:|^tag:|^preview$|^next:|^c:|^t:|^icon-netvision$/i,
  /^task-|^tile-|^consent|^board|^group$|^inbox$|^link\d*$/i   // S149: `link2`, the vote's card (a fresh id ranked under a spent `task-` for 270 presses)
];
/**
 * ⚑ ANCHORED, AND THE TWO WORDS THAT WERE NOT COST THE WHOLE TAIL (S103).
 *
 * This read `…|restart|…|pause|…` — bare substrings — and the piece names two
 * of its own controls with those words:
 *
 *   · `pause_yes` / `pause_notnow` — THE CAREFUL PAUSE, Era 4's
 *     last real choice. The walker refused all three for an entire run, so it
 *     could never take the pause, never reach the ball behind it, and never see
 *     the glitch, the device returning, the Restart card or the Close. Review
 *     round 1 noticed the refusal; the run this file just made stopped in
 *     exactly that place, 80 rounds of "every control pressed to its cap".
 *   · `close-restart` — THE LAST PRESS IN THE PIECE. The intent behind the word
 *     was "Restart loops it", which is true of the era rituals' own restart and
 *     the exact opposite of this one: the Close's restart is where the work
 *     ENDS. A walker that refuses it can never finish.
 *
 * ⚑ The frame's controls are still refused, by exact id. `^pause$` is the game
 * menu's; `pause_yes` is the era's, and the difference between them is the
 * difference between quitting the piece and playing it.
 */
// Guide controls are optional assistance. Never spend a narrative press on them.
const FORBIDDEN = /^irc-(?:dm|request|dcc)-close$|^caleb-close$|^netvision-close$|^profile-back$|^sm-extra:|^(sm-jump.*|jump-.*|go-here.*|steps-close|sm-allsteps|sm-whattodo|sm-programs|taskbar-whattodo|whattodo)$|^lg-|^setup-vol-(down|up|thumb|track)$|^setup-dismiss$|^setup-device$|^setup-test$|^setup-choice-[12]$|^library-(bell|door|era-.*)$|^r-leave$|^pleave$|quit|^exit$|^restart$|decline|^pause$|^mute$|^close-again$|^close-era-|^close-dossier$|^sm-leave$|^close-home$|^home-again$|^m:again$|^m:era:|^setup-lexicon$/i;   // Library bell/door/era controls restart, leave, or travel back. S378: m:again / m:era:* are the machine page's Start again and room returns. S379: setup-lexicon is the setup's optional Lexicon (a detour into a window; published for the map, never pressed). Legacy close-home is the Restart card's way back to LambyOS Home (the piece's end) and home-again is Home's Start again (data-home-again on its DOM button) — never pressed. S167: close-dossier opens the FRAME's menu, which holds the piece; S219/S220: so does the Start menu's Leave… (with the menu up the look keys are gated, the walk read that as 'turning is broken' and never turned again). Shut Down… is only refused now, so the walk presses it

/** ⚑ see the launch below — order: --chrome, the environment, the platform */
function resolveChrome() {
  const explicit = flag('chrome') ?? process.env.CHROME ?? process.env.CHROME_PATH
    ?? process.env.PUPPETEER_EXECUTABLE_PATH;
  if (typeof explicit === 'string' && explicit) {
    return existsSync(explicit) ? explicit : null;
  }
  const candidates = process.platform === 'darwin' ? [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
  ] : process.platform === 'win32' ? [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
  ] : [
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
    // S223: the cloud sessions (claude.ai/code) ship a Playwright Chromium here and nothing on PATH
    ...(() => { try { return readdirSync('/opt/pw-browsers').filter((d) => /^chromium-\d+$/.test(d)).sort().reverse().map((d) => `/opt/pw-browsers/${d}/chrome-linux/chrome`); } catch { return []; } })()
  ];
  return candidates.find((c) => existsSync(c)) ?? null;
}
// ⚑ S165: the minimise boxes and the taskbar's window buttons are CHROME — every
//   press of them changes the picture, so a novelty-ranked walker toggled them for
//   a hundred steps (walk of 2026-09-21: 115 presses, three laps of the same three
//   windows, the budget gone in Era 1). They are proved once and otherwise last.
const REFUSE_RX = /^skip$|-refuse$|^vera-kit-close$/i;
const LAST_RESORT = /^leave$|not.?now|remind|skip|cancel|^back|^dismiss$|^close$|^min-|^taskbar-|^close-src-/i;   // S174: the Close's dossier window pages; never lap it

async function main() {
  if (JUMP && BROKEN_JUMPS[JUMP] && !ALLOW_BROKEN_JUMP) {
    console.error(
      '\nREFUSED: --jump ' + JUMP + ' is a review route that lies.\n\n  ' +
      BROKEN_JUMPS[JUMP] + '\n\n' +
      'Nothing is run, because a run from here would produce a report about the piece that\n' +
      'is really a report about this flag. To watch Era 3 for real, walk to it:\n' +
      '  node tools/walk.mjs --port <port>\n' +
      'To prove the route has been repaired, re-run with --allow-broken-jump and check the\n' +
      'walk does not stop with "THE ROOM DID NOT FOLLOW".\n');
    process.exit(2);
  }
  let puppeteer;
  try {
    puppeteer = (await import(join(ROOT, 'node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'))).default;
  } catch {
    console.log('puppeteer-core is not installed (optional devDependency) — skipping.');
    process.exit(0);
  }
  mkdirSync(SHOT_DIR, { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });

  /**
   * ⚑ PORTABLE CHROME (S103d). This was a hardcoded macOS path, so the tool that
   * proves the piece is reachable could itself only be run on one machine — the
   * same defect class it exists to find, one level up. `shots.mjs` already had
   * the answer; this is its `resolveChrome`, verbatim in spirit: an explicit
   * flag, then the environment, then the platform's usual places. Nothing is
   * downloaded and nothing installed; if none is found, say so and skip.
   */
  const chrome = resolveChrome();
  if (!chrome) {
    console.log('no Chrome found — pass --chrome <path> or set $CHROME. Skipping.');
    process.exit(0);
  }
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    // S275: the film wait is one browser call of up to 200 s; Puppeteer's own default (180 s) cut it short on a busy
    //   machine (three walks in a row failed at "the opening film" on 31 Oct, the film itself being fine)
    protocolTimeout: 420000,
    // S223: and none of Chromium's own background traffic (update checks, field trials, safe browsing). A cloud
    //   sandbox rejects it, the browser keeps retrying, and the page never reached "network idle" (the first cloud
    //   run timed out on www.google.com, which is the browser calling home, never the piece: src/ names no host)
    // S275: and a fake audio sink — with the Mac's own output stalled (31 Oct) a headless video's clock never moved,
    //   so the opening film "played" at 0:00 for ever and every walk stopped there; a null sink keeps its own clock
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--no-sandbox', '--disable-audio-output',
      '--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--no-first-run',
      '--disable-sync', '--disable-domain-reliability', '--disable-features=OptimizationHints,MediaRouter,Translate',
      '--metrics-recording-only'],
    defaultViewport: { ...VIEW, deviceScaleFactor: 1 }
  });
  const page = await browser.newPage();
  if (FLOW_DIR) FLOW = await (await import('./harness/flow-sampler.mjs')).installFlowSampler(page, { dir: FLOW_DIR, shotEvery: FLOW_SHOTS });

  /**
   * ⚑ SOUND IS ACTIVITY, AND THE WALKER WAS DEAF (review round 1, A-5).
   * The walker's whole notion of "is anything still happening" was a canvas
   * diff. Era 4's tail is 7½ minutes in which the change is very often neither
   * on a canvas nor in the DOM but IN THE AIR: a caption's clip playing out,
   * L's voice running longer than the hold written for it. A deaf walker reads
   * that as a frozen screen, runs out its fourteen stalls in under a minute and
   * files STUCK against a piece that is talking to it. Two walk reports said
   * "stuck at Era 4" partly because of this.
   *
   * So: wrap `Audio` before any of the piece's own script runs, and count both
   * the clips STARTED (a monotonic pulse — a new clip is unambiguous news) and
   * the clips PLAYING RIGHT NOW (so a single long clip still reads as activity
   * for its whole duration). Read-only: the wrapper constructs the real element
   * and hands it back untouched, so the piece cannot tell it is being listened
   * to. Lane A of the review used exactly this to watch the tail.
   */
  /**
   * ⚑ S221 — THE TEXT CENSUS (W1-B1/B2: "too much text"; "an analysis of the quantity of text per surface").
   * Every 2D canvas's fillText is listened to (read-only: the call goes through untouched). A fill or clear
   * that covers the whole canvas starts a new frame for it, so each canvas holds the words of the picture it
   * shows NOW. The walk reads that at every step; the report ranks the screens by words. Canvas text only:
   * the pixel games draw their letters with rects, and DOM chrome (captions, the menu) is not counted.
   */
  await page.evaluateOnNewDocument(() => {
    const per = new Map();
    const wrap = (P) => {
      if (!P) return;
      const ft = P.fillText, fr = P.fillRect, cr = P.clearRect, di = P.drawImage;
      const full = (ctx, x, y, w, h) => {   // in device pixels: the surfaces draw in logical units under a DPR scale
        const c = ctx.canvas, m = ctx.getTransform ? ctx.getTransform() : { a: 1, d: 1, e: 0, f: 0 };
        return x * m.a + m.e <= 0.5 && y * m.d + m.f <= 0.5 && (x + w) * m.a + m.e >= c.width - 0.5 && (y + h) * m.d + m.f >= c.height - 0.5;
      };
      // ⚑ S357fs — a frame resets only a canvas that already holds words. The piece makes throwaway canvases all the time
      //   (a picture scaled or composited into a fresh canvas); with S357fq's drawImage frame start every one of them got
      //   an entry, and this Map kept them all alive: a full walk hung at the end of 2016 (twice, same step), a one-era
      //   walk did not. Text still creates an entry (fillText, below), exactly as before S357fq.
      const frame = (ctx) => { if (per.has(ctx.canvas)) per.set(ctx.canvas, []); };
      P.fillText = function (t, ...rest) { const c = this.canvas; let a = per.get(c); if (!a) { a = []; per.set(c, a); } const v = String(t).trim(); if (v && a.length < 600) a.push(v); return ft.call(this, t, ...rest); };
      P.fillRect = function (x, y, w, h) { if (full(this, x, y, w, h)) frame(this); return fr.call(this, x, y, w, h); };
      P.clearRect = function (x, y, w, h) { if (full(this, x, y, w, h)) frame(this); return cr.call(this, x, y, w, h); };
      // ⚑ S357fp — a picture blitted over the whole canvas starts a frame too. 2003's desktop begins with its wallpaper
      //   (restorifyWallpaper.ts → blitGrid → one drawImage), never a full fillRect, so its census list filled to the cap
      //   in the first seconds and froze: 28,400 draws later it still held the opening's words, and S404 reported
      //   Daniel's and Caleb's lines "NOT MET" on every walk although both stand whole on the monitor.
      P.drawImage = function (img, ...a) {
        const d = a.length >= 8 ? a.slice(4, 8) : a.length >= 4 ? a.slice(0, 4) : [a[0], a[1], img?.width ?? 0, img?.height ?? 0];
        if (full(this, d[0], d[1], d[2], d[3])) frame(this);
        return di.call(this, img, ...a);
      };
    };
    wrap(window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype);
    wrap(window.OffscreenCanvasRenderingContext2D && OffscreenCanvasRenderingContext2D.prototype);
    window.__textCanvases = () => per.size;   // S357fs: how many canvases the census is holding (a leak shows here)
    window.__textNow = () => [...per.entries()].filter(([, a]) => a.length)
      .map(([c, a]) => ({ size: c.width + 'x' + c.height, text: [...new Set(a)].join(' | ') }));
  });

  await page.evaluateOnNewDocument(() => {
    const w = window;
    const Native = w.Audio;
    if (!Native) return;
    const state = { started: 0, live: [], names: [] };
    const Wrapped = function (...args) {
      const el = new Native(...args);
      // bounded: finished elements are dropped, so a long run cannot grow this
      if (state.live.length > 240) state.live = state.live.filter((a) => !a.paused && !a.ended);
      state.live.push(el);
      const play = el.play.bind(el);
      // ⚑ S141: and WHICH clip, in order — the sound ledger the report prints,
      //   so "is X wired?" is answered by the walk and not by grep
      el.play = function (...a) {
        state.started += 1;
        const name = String(el.src || el.currentSrc || '').split('/').pop();
        if (name && (state.names.length === 0 || state.names[state.names.length - 1] !== name || state.started % 8 === 0)) state.names.push(name);
        return play(...a);
      };
      return el;
    };
    Wrapped.prototype = Native.prototype;
    w.Audio = Wrapped;
    w.__walkAudio = () => {
      const live = state.live.filter((a) => !a.paused && !a.ended && a.currentTime > 0);
      return {
        started: state.started,
        playing: live.length,
        now: live.map((a) => String(a.currentSrc || '').split('/').pop()).join(','),
        names: state.names.slice()
      };
    };
  });

  const noise = [];
  // ⚑ S209 — two runs on 2026-10-02 lost their frame mid-wait (once at the Close, once in 2003) with no navigation
  //   and no crash logged: headless Chrome swapping the page's frame under a pending evaluate. Retry, and say so;
  //   a real reload still shows as PAGE NAVIGATED and a crash as PAGE CRASH.
  {
    const evalOnce = page.evaluate.bind(page);
    page.evaluate = async (...args) => {
      for (let attempt = 0; ; attempt++) {
        try { return await evalOnce(...args); }
        catch (e) {
          if (!/detached Frame/i.test(String(e)) || attempt >= 4) throw e;
          process.stdout.write(`FRAME DETACHED — retry ${attempt + 1}\n`);
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
    };
  }
  if (process.argv.includes('--lambient-log')) await page.evaluateOnNewDocument(() => {
    window.__lambientAudit = [];
    const seen = new Set();
    const log = (voice, screen, lines) => {
      const key = `${voice}:${screen}:${JSON.stringify(lines)}`;
      if (seen.has(key)) return; seen.add(key);
      window.__lambientAudit.push({ seconds: +(performance.now() / 1000).toFixed(2), voice, screen, lines });
    };
    setInterval(() => {
      const q = window.__graceQueue?.();
      if (!q || q.__voiceAudit) return; q.__voiceAudit = true;
      const lane = q.drawLambientLane.bind(q), draw = q.draw.bind(q);
      q.drawLambientLane = (ctx, c, lines) => { if (!q.personalQuiet) log('lane', q.veraPage || q.mode, lines); return lane(ctx, c, lines); };
      q.draw = (...args) => { const result = draw(...args), g = q.lambyGuide;
        if (g?.active && !q.guideSilent && !q.guideVoice && !q.startMap.active) log('guide', q.veraPage || q.mode, g.view.text);
        return result;
      };
    }, 100);
  });
  page.on('pageerror', (e) => noise.push(`PAGEERROR ${String(e).slice(0, 180)}`));
  // S209 — a page that goes away under the walk says why: a crash or a navigation (the 2026-10-02 run lost its frame at the Close)
  page.on('error', (e) => process.stdout.write(`PAGE CRASH ${String(e).slice(0, 200)}\n`));
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) process.stdout.write(`PAGE NAVIGATED ${f.url()}\n`); });
  page.on('console', (m) => {
    const t = m.text();
    if (/ASSERT|Invalid batch|Uncaught|TypeError/i.test(t)) noise.push(t.slice(0, 180));
    if (t.startsWith('[e3]')) process.stdout.write(`PAGE NOTE ${t.slice(0, 900)}\n`);   // S336: the 2016 stall diagnostics
  });

  const log = [];
  const note = (kind, detail) => {
    log.push({ step: log.length, kind, t: Date.now(), ...detail });
    if (FLOW) FLOW.note(kind, detail);
    const d = detail.target ?? detail.what ?? '';
    console.log(
      `${String(log.length).padStart(3)} ${kind.padEnd(10)} ${String(d).slice(0, 40).padEnd(40)} ` +
      `${(detail.era ?? '').padEnd(3)} ${(detail.phase ?? '').padEnd(9)} ${detail.qMode ?? ''} ${detail.spine?.step ?? detail.spine ?? ''} ${detail.busy ?? ''}`
    );
  };

  if (flag('motion', '') === 'reduced') await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const formOfferProbe = process.argv.includes('--form-offer-probe');
  const startQuery = (formOfferProbe ? '?reinterp=1&kiosk=0&era=1&debug=1&descent=0&home=0' : SETUP ? '?reinterp=1&setup=1&home=0&kiosk=0&debug=1&descent=0' : FROM_ERA > 1 ? `?reinterp=1&kiosk=0&era=${FROM_ERA}&debug=1&descent=0` : '?reinterp=1&kiosk=0&debug=1') + (CUT ? '&cut=' + CUT : '') + (HOME_DOOR && !SETUP ? '&entrance=home' : '') + (PAD ? '&pad=1' : '');
  // S223: wait for the page's own load, not for "network idle", and give a COLD dev server time: on a fresh machine
  //   Vite transforms every module on first request (the cloud's first run spent its whole minute there)
  await page.goto(`http://localhost:${PORT}/${startQuery}`, { waitUntil: 'load', timeout: 240000 });
  note('open', { what: startQuery + (formOfferProbe ? ' — 1997 review boot; focused form offer, not a reachability proof' : FROM_ERA > 1 ? ' — ⚑ FROM ERA ' + FROM_ERA + ': not a reachability proof' : ' — debug is READ-ONLY here; no panel button, no jump, no __requestMove') });

  // ── the front door is real DOM, not canvas (4 s ethics delay honoured) ──
  if (FROM_ERA <= 1 && ENTRANCE && !formOfferProbe) {
    await page.waitForSelector('#restore-entrance[data-phase="wake"]', { timeout: 180000 });
    await page.mouse.click(VIEW.width / 2, VIEW.height / 2);
    note('dom', { target: 'wake', what: 'restore entrance: real press; no reload' });
    // The entrance publishes projections of its world-space quad. These are
    // actual mouse taps, through the same ray test as touch and XR select.
    const pressSetup = async (id) => {
      await page.waitForFunction(id => JSON.parse(document.getElementById('restore-entrance')?.dataset.setupHits || '[]').some(h => h.id === id), { timeout: 30000 }, id);
      const h = await page.evaluate(id => JSON.parse(document.getElementById('restore-entrance').dataset.setupHits).find(h => h.id === id), id);
      await page.mouse.click(h.x + h.w / 2, h.y + h.h / 2);
      note('press', { target: id, what: 'floating setup: projected quad / real mouse ray' });
      await wait(350);
    };
    await pressSetup('setup-choice-0'); // greet → WIP
    await pressSetup('setup-choice-0'); // Got it → whose
    await pressSetup('setup-choice-0'); // Whose session?
    await pressSetup('setup-close');
    await pressSetup('setup-test'); // chime in the same balloon
    await pressSetup('setup-sound-on');
    await pressSetup('setup-choice-0'); // How to look
    await pressSetup('setup-close');
    await pressSetup('setup-choice-0'); // Start lesson: Show me
    await pressSetup('setup-start');
    await pressSetup('setup-choice-0'); // Got it → note
    await page.waitForFunction(() => document.getElementById('restore-entrance')?.dataset.setupStage === 'note', { timeout: 30000 });
    await pressSetup('setup-close'); // the only gate, including its existing arm
    // ⚑ S245 — the opening film: mandatory, no Skip. Press Show me, then SIT THE WHOLE FILM OUT (~96 s; no seeking, ever)
    //   until the setup moves on by itself to "All set". This is a wait on a film that is playing, not a stall.
    await pressSetup('setup-advert-play-0');
    note('wait', { what: 'the opening film (LambyOS — Welcome Home, ~96 s) is playing; no Skip exists; waiting for it to end' });
    await page.waitForFunction(() => document.getElementById('restore-entrance')?.dataset.setupStage === 'balloon-9', { timeout: 200000, polling: 1000 });
    note('dom', { target: 'balloon-9', what: 'the film ended by itself; the setup moved on to All set' });
    await pressSetup('setup-choice-0'); // Start → restore → seat → Enter
    await page.waitForFunction(() => !document.getElementById('restore-entrance') && !!window.__os, { timeout: 120000 });
  } else if (FROM_ERA <= 1 && !SETUP) {
    // ⚑ S227 — the front door is LAMBYOS HOME (src/desktop/home/): the notice first (its Close starts the 4 s arm),
    //   then the computer's card, whose "Log in" is the old door's. Real DOM buttons, pressed in the player's order.
    //   Without Home (`?home=0`, the short door) the old panel's Log in is on screen at once and this is skipped.
    if (await page.$('#lambyos-home')) {
      const pressHome = async (sel, what) => {
        await page.waitForSelector(sel, { timeout: 30000 });
        await page.$eval(sel, (b) => b.click());
        note('dom', { target: sel, what });
        await wait(400);
      };
      await pressHome('[data-home="notice"]', 'LambyOS Home: the notice (the content note)');
      await pressHome('[data-home-close]', 'the notice closed — the 4 s arm starts');
      await pressHome('[data-home="computer"]', 'LambyOS Home: the mouse — On this computer');
    }
    await page.waitForFunction(
      () => [...document.querySelectorAll('button')].some((b) => /Log in/i.test(b.textContent || '') && !b.disabled),
      { timeout: 180000 });
    await page.$$eval('button', (bs) => {
      const b = bs.find((x) => /Log in/i.test(x.textContent || ''));
      if (b) b.click();
    });
    note('dom', { target: 'Log in', what: 'the content-warning panel (real DOM button)' });
  }
  await page.waitForFunction(() => !!window.__os && !!window.__app, { timeout: 180000 });
  await wait(7000);

  if (JUMP) {
    await page.evaluate((b) => window.__os.debugJump(b), JUMP);
    await wait(5000);
    note('JUMPED', {
      what: 'debugJump("' + JUMP + '") — DIAGNOSTIC ONLY. This run proves nothing about ' +
        'whether a player can reach this beat; everything after this point is still ' +
        'ordinary clicking, but the way in was a crutch.'
    });
  }

  /**
   * ⚑ ONE READ PER STEP, and it does the projection in-page.
   * Every pressable thing in the piece comes back with a page point already
   * computed, so the walker never has to know which mesh a surface is on.
   */
  /**
   * ⚑ S415 (UiB job 33 Part D) — STILL STRETCHES IN 2026 AND THE CLOSE: any run of more than 20 s in which nothing on the
   * screens changed and the camera did not move (the walk's own probes, so it errs short by a probe's interval). Each is
   * reported with whether anything was pressable through it — the job's "name any stretch over 20 s where nothing moves and
   * nothing is pressable".
   */
  const still = [];
  let stillFrom = null, stillKey = '', stillPress = false, stillBeat = '';
  const trackStill = (st) => {
    if (!st || (st.era !== 'e4' && st.era !== 'close')) { stillFrom = null; return; }
    const p = st.pose;
    const key = st.screenHash + '|' + (p ? [p.x, p.y, p.z, p.yaw, p.pitch].map((v) => Number(v || 0).toFixed(2)).join(',') : '');
    const now = Date.now();
    if (key !== stillKey || stillFrom === null) {
      if (stillFrom !== null && now - stillFrom > 20000) still.push({ from: stillFrom, to: now, seconds: +((now - stillFrom) / 1000).toFixed(1), beat: stillBeat, pressable: stillPress });
      stillKey = key; stillFrom = now; stillPress = false; stillBeat = st.bstate?.beat || st.phase || '';
    }
    if ((st.targets || []).length) stillPress = true;
  };
  const probe = () => readVisitorState(page, VIEW).then((st) => { trackStill(st); return st; });

  /** ⚑ a real press: down, hold, up — the piece resolves the tap on RELEASE */
  const doPress = async (pt, settle = 1200) => {
    // ⚑ S450 — a point given as {x, y} (the site viewer's and the Lexicon's targets) is pressed as one; a point that did not resolve
    //   (NaN: a surface projected while it is switched off) is no press at all
    const P = Array.isArray(pt) ? pt : pt && typeof pt === 'object' ? [pt.x, pt.y] : null;
    if (!P || !Number.isFinite(P[0]) || !Number.isFinite(P[1])) { note('press-skip', { what: 'a press point that did not resolve: ' + JSON.stringify(pt) }); return; }
    pt = P;
    await page.mouse.move(pt[0], pt[1]);
    await page.mouse.down();
    await wait(70);
    await page.mouse.up();
    await wait(settle);
  };

  const moved = (a, b) =>
    a.phase !== b.phase || a.era !== b.era || a.qMode !== b.qMode ||
    a.spine !== b.spine || a.ledCount !== b.ledCount ||
    a.targets.length !== b.targets.length ||
    a.targets.map((t) => t.id).join() !== b.targets.map((t) => t.id).join();

  /**
   * ⚑ THE PULSE — "is the piece doing anything at all", on all three of its
   * channels. Until review round 1 this was one channel, the drawn pixels, and
   * the two it was missing are exactly the two Era 4's tail runs on: a DOM
   * caption (the ball's 46 lines) and a clip playing (L, and every voiced hold
   * that outlasts its written one). A walker with one ear and one eye called a
   * talking piece frozen.
   *
   * ⚑ Deliberately NOT used by `moved()`, and the distinction matters. `moved`
   * decides whether a PRESS did something, and the sweep leans on it to decide
   * that a blind point on the canvas was a button; if ambient sound counted
   * there, the sweep would "find" a control wherever a clip happened to start.
   * The pulse answers a different and softer question — whether to keep
   * waiting — and being generous is the right failure direction for that one.
   */
  const pulseOf = (st) =>
    st.screenHash + ' \u241F ' + st.domText + ' \u241F ' +
    st.audio.started + ' \u241F ' + (st.audio.playing > 0 ? 'A' : '-');

  /**
   * ⚑ S369 (UiB job 16 Part B) — A BLINK IS NOT THE PIECE SPEAKING. The hold below waited out its full 40 × 0.9 s after nearly
   * every 2026 press because a canvas kept changing: a caret going on and off, a corner window cycling. Each canvas keeps its
   * last few hashes; a change that only returns a canvas to a picture it showed a moment ago (an A/B/A blink, a short loop) is
   * not activity. New words, a new sound, the DOM captions, or any canvas reaching a picture it has not just shown still are.
   */
  const recentParts = new Map();
  const partsOf = (st) => String(st.screenHash || '').split('/').map((p, i) => { const c = p.indexOf(':'); return [c > 0 ? p.slice(0, c) : '#' + i, p]; });
  const rememberParts = (st) => {
    for (const [k, v] of partsOf(st)) { const h = recentParts.get(k) || []; if (h[h.length - 1] !== v) h.push(v); if (h.length > 4) h.shift(); recentParts.set(k, h); }
  };
  const onlyBlinked = (was, now) => {
    if (was.domText !== now.domText || was.audio.started !== now.audio.started || (was.audio.playing > 0) !== (now.audio.playing > 0)) return false;
    const old = new Map(partsOf(was));
    for (const [k, v] of partsOf(now)) { if (old.get(k) === v) continue; if (!(recentParts.get(k) || []).includes(v)) return false; }
    return true;
  };

  /** what arrived in the ledger between two probes, by name */
  const ledgerNew = (before, after) => {
    const had = new Map();
    for (const e of before.ledList) had.set(e, (had.get(e) || 0) + 1);
    const out = [];
    for (const e of after.ledList) {
      const n = had.get(e) || 0;
      if (n > 0) had.set(e, n - 1); else out.push(e);
    }
    return out;
  };

  const press = async (t, before) => {
    await doPress(t.pt);
    const after = await probe();
    note('press', {
      target: t.id, surface: t.surface, logical: t.logical,
      page: Array.isArray(t.pt) ? [Math.round(t.pt[0]), Math.round(t.pt[1])] : t.pt && typeof t.pt === "object" ? [Math.round(t.pt.x), Math.round(t.pt.y)] : null,
      era: after.era, phase: after.phase, spine: after.spine, qMode: after.qMode, busy: after.busy,
      ledgerDelta: after.ledCount - before.ledCount,
      ledgerNew: ledgerNew(before, after),
      changed: moved(before, after),
      // S149 — what the walker could aim at AFTER this press (the JSON log only): the
      //   question "why was X never pressed" was unanswerable without it
      live: (after.targets || []).map((t) => t.surface + ':' + t.id).slice(0, 40),
      unreachable: (after.dropped || []).map((d) => d.surface + ':' + d.id + ' — ' + d.why).slice(0, 12)
    });
    return after;
  };

  /**
   * ⚑ TURN YOUR HEAD (2026-09-11) — and it is embarrassing that this took until
   * now, because the turn is THE BODILY ASK OF THIS PIECE. "No locomotion ever
   * — the only bodily ask is the turn", says CLAUDE.md; R28 says "rotation IS
   * the exploration". Every version of this walker until this one sat rigidly
   * facing the authored bearing and reported anything off-axis as unreachable.
   *
   * ⚑ WHAT THAT COST, and it is not hypothetical. Era 4's headset was supposed
   * to sit in the periphery — Sérgio, twice: "push the headset more to the side
   * so the person can see in their peripheral view without being centered on
   * stage". It sits at 20.6° off the seat bearing instead, because that is as
   * far out as this tool could still see it, and the field-of-view audit in
   * `edebea7` had ALREADY proved a player reaches everything by turning (36
   * bearings x 6 pitches, all four eras, nothing blocked). So the piece was bent
   * to fit the instrument. His standing instruction covers exactly this: "if you
   * hard setting forcing you that just remove it".
   *
   * ⚑ IT TURNS THE WAY A PLAYER TURNS. `app.ts`'s reinterp key block moves the
   * view 6° of yaw per ArrowLeft/Right and 5° of pitch per ArrowUp/Down —
   * look-in-place only, never a seat change ("the ONLY way to change seats is
   * requestMove (markers) or a scripted beat"). A drag would do the same job
   * through `lookOffYaw`, at 0.16°/px, and was rejected for one reason: the
   * press law resolves a tap on RELEASE behind a 10 px threshold, so a drag
   * that ends short is a CLICK, and a look-around that occasionally presses
   * whatever it lands on is not an instrument. Keys cannot be mistaken for a
   * tap. Both are real player input; neither is a debug write. `__camFree`
   * exists and would have been one line — it is the same crutch as `debugJump`
   * and is not used here for the same reason.
   *
   * ⚑ AND IT ONLY TURNS TO THINGS THAT ARE PLAUSIBLY IN THIS ROOM. The three
   * rooms are one space that ages, so a machine two eras back is still in the
   * scene, still publishing rects, and still perfectly "turnable to" at 150°.
   * Facing it would spin the walk out of the era it is in. The cap is what
   * separates a glance at your own desk from turning your back on the piece.
   */
  const TURN_YAW_MAX = 80;      // beyond this you are facing another room
  const TURN_PITCH_MAX = 45;    // app.ts clamps the view itself at 55
  const YAW_STEP = 6;           // app.ts: ArrowLeft/Right move camYaw by 6°
  const PITCH_STEP = 5;         // app.ts: ArrowUp/Down move camPitch by 5°
  /** set false the first time the keys demonstrably do not move the view */
  let headWorks = true;
  /** one turn per (coarse state, control) — cleared by any genuine advance */
  const turnedFor = new Set();
  /** every turn taken, for the report */
  const turns = [];
  /**
   * ⚑ LOOK, THEN TOUCH. A turn that found its target must be followed by a
   * PRESS, not by another turn — and the first version of this was not, because
   * the trigger it uses ("twelve presses that changed nothing") is still true on
   * the very next step. Measured: the walker turned 41.6° to face the headset,
   * reported it in frame, and swung 42° straight back to the monitor without
   * ever touching it, then read the same tabs until the run died. One step of
   * grace is all it needs: having turned, try what is now in front of you.
   */
  let justTurned = false;
  /** ⚑ S243 — after waking a screensaver, choose at once: a held listen on a page whose caret blinks outlasts the
   *  2026 laptop's own sleep (SAVER_SECONDS), so the walker woke it, listened, watched it fall asleep, and woke it
   *  again until the step limit (2026-10-13, twice, on two builds). A person who wakes a screen uses it. */
  let justWoke = false;

  const tapKey = async (k, n) => {
    for (let i = 0; i < n; i++) { await page.keyboard.press(k); await wait(45); }
  };
  const turnBy = async (yawSteps, pitchSteps) => {
    if (yawSteps) await tapKey(yawSteps > 0 ? 'ArrowLeft' : 'ArrowRight', Math.abs(yawSteps));
    if (pitchSteps) await tapKey(pitchSteps > 0 ? 'ArrowUp' : 'ArrowDown', Math.abs(pitchSteps));
    await wait(420);
  };

  /**
   * ⚑ WHICH WAY DO YOU LOOK FIRST? The smallest turn. A person facing a screen
   * and finding nothing on it glances to the nearest thing, not to the most
   * interesting one — and in Era 4 that ordering is exactly right: the headset
   * on this desk beats the workstation behind you by fifty degrees.
   */
  // ⚑ S150 — with NOTHING aimable at all, the cap is the whole circle: a summons
  //   accepted (`send-go`) dollies the view to another room's bearing and leaves
  //   the monitor 90°+ behind, which is exactly when a person turns right round.
  //   The 80° cap still holds whenever something is in front of the walker.
  const turnable = (st, sig) => (st.dropped || [])
    // S382: an optional room prop (Vera's notebook, the mug) is on the map but never pressed, so never turned to either
    .filter((d) => d.turn && d.surface !== 'prop' && d.surface !== 'tv' && d.surface !== 'tvset' && d.surface !== 'tvcall' && !FORBIDDEN.test(d.id) && guidedAllows(d, st, seen) &&
      Math.abs(d.turn.yaw) <= ((st.targets || []).length ? TURN_YAW_MAX : 180) &&
      Math.abs(d.turn.pitch) <= TURN_PITCH_MAX &&
      (pressed.get(keyOf(sig, d)) || 0) < PRESS_CAP &&
      /**
       * ⚑ A CANDIDATE ALREADY TURNED TO IN THIS STATE IS NOT A CANDIDATE. This returned the single NEAREST
       * off-screen control and the caller then refused it for having been tried — so once the laptop and the
       * monitor (the two nearest) had each had their one glance, nothing further out was ever considered. Booted with
       * `--from-era 4` the seat leaves both off-screen, and the headset, the only way on, was third in line: the walk
       * read the six tabs until GOING NOWHERE. (A full walk arrives with the laptop and monitor in frame.)
       */
      !turnedFor.has(keyOf(sig, d)))
    .sort((a, b) =>
      (Math.abs(a.turn.yaw) + Math.abs(a.turn.pitch)) -
      (Math.abs(b.turn.yaw) + Math.abs(b.turn.pitch)))[0] || null;

  const facing = (st) => (st.pose ? st.pose.yaw + (st.pose.lookYaw || 0) : null);
  const elevation = (st) => (st.pose ? st.pose.pitch + (st.pose.lookPitch || 0) : null);
  const wrap = (d) => ((d + 540) % 360) - 180;

  /**
   * ⚑ UNDO BY MEASURING, NOT BY COUNTING BACK. The obvious undo — press the
   * opposite arrow the same number of times — is wrong, and one probe run
   * proved it: a press landing while a camera curve is in flight spends itself
   * cancelling the curve (`nudgeCamera`) instead of turning, so three lefts can
   * be two lefts, and three rights then leave the view 6° short of where it
   * started. The walk guards on `driven` so this should not arise, but a neck
   * that drifts a little on every glance is exactly the kind of slow lie this
   * file exists to refuse. Read the pose, work out the difference, close it.
   */
  const restoreLook = async (yawWas, pitchWas) => {
    for (let round = 0; round < 3; round++) {
      const st = await page.evaluate(() => window.__camPose ? window.__camPose() : null);
      if (!st) return;
      const dy = Math.round(wrap(yawWas - (st.yaw + (st.lookYaw || 0))) / YAW_STEP);
      const dp = Math.round((pitchWas - (st.pitch + (st.lookPitch || 0))) / PITCH_STEP);
      if (!dy && !dp) return;
      await turnBy(dy, dp);
    }
  };

  /**
   * ⚑ A TURN THAT FINDS NOTHING IS UNDONE. Otherwise the walk drifts: each
   * fruitless glance leaves the view a little further round, and forty steps
   * later the walker is reading a wall and the report blames the piece. Turn,
   * look, and if it was not there, turn back — which is also what a person does.
   */
  const turnHead = async (want, before) => {
    let yawSteps = Math.round(want.turn.yaw / YAW_STEP);
    let pitchSteps = Math.round(want.turn.pitch / PITCH_STEP);
    // already facing it — so the rejection was frame chrome sitting on top, and
    // the answer is to move the projection out from under it, not to stand still
    if (!yawSteps && !pitchSteps) yawSteps = want.turn.yaw >= 0 ? 1 : -1;

    const was = facing(before);
    const wasPitch = elevation(before);
    await turnBy(yawSteps, pitchSteps);
    let after = await probe();
    const now = facing(after);

    if (was !== null && now !== null &&
        Math.abs(wrap(now - was)) < 0.5) {
      /**
       * ⚑ S223 — FIRST, IS THE FRAME'S MENU UP? It gates the look keys by design, and something the walk pressed
       * (Leave…, a dossier's sources, the Close's sources) can open it. Then the answer is to press the menu's
       * own Resume, as a person would, and look again — not to give up on turning for the rest of the run
       * (S219's walk lost its head in 2003 and could not reach 2026's headset because of exactly this).
       */
      const menuUp = await page.evaluate(() => { const m = document.getElementById('reinterp-game-menu'); return !!m && getComputedStyle(m).display !== 'none'; }).catch(() => false);
      if (menuUp) {
        await page.evaluate(() => { const b = [...document.querySelectorAll('#reinterp-game-menu button')].find((x) => /^\s*Resume\s*$/i.test(x.textContent || '')); if (b) b.click(); });
        await wait(600);
        note('menu-closed', { target: want.id, era: after.era, phase: after.phase, what: 'the frame\'s menu was up and held the look keys; pressed its Resume and turned again' });
        await turnBy(yawSteps, pitchSteps);
        after = await probe();
        const again = facing(after);
        if (again !== null && Math.abs(wrap(again - was)) >= 0.5) {
          const got2 = after.targets.some((t) => t.surface === want.surface && t.id === want.id);
          if (!got2) { await restoreLook(was, wasPitch); after = await probe(); }
          return after;
        }
      }
      /**
       * ⚑ THE KEYS DID NOT REACH THE PIECE, and that is a finding about this
       * tool, reported as one rather than quietly producing a walk that looks
       * like a walk. app.ts gates the arrow block on `options.reinterp`, on the
       * game menu being shut and on the OS not being paused; a curve in flight
       * also owns the pose. Say so once and stop trying.
       */
      headWorks = false;
      note('turn-refused', {
        target: want.id, surface: want.surface, era: after.era, phase: after.phase,
        what: 'pressed ' + Math.abs(yawSteps) + ' arrow key(s) and the view did not move — ' +
          'the look keys are not reaching the piece (paused? game menu open? a camera ' +
          'curve in flight?). No further turns will be attempted this run.'
      });
      return after;
    }

    const got = after.targets.some((t) => t.surface === want.surface && t.id === want.id);
    turns.push({
      id: want.id, surface: want.surface, era: before.era, phase: before.phase,
      yaw: want.turn.yaw, pitch: want.turn.pitch, dist: want.turn.dist,
      was: want.why, got
    });
    note(got ? 'turn' : 'turn-miss', {
      target: want.id, surface: want.surface, era: after.era, phase: after.phase,
      spine: after.spine,
      what: (got ? 'turned ' : 'turned ') + want.turn.yaw + '° yaw / ' + want.turn.pitch +
        '° pitch toward `' + want.id + '` (' + want.turn.dist + ' m, was "' + want.why + '")' +
        (got ? ' — it is in frame now' : ' — still not in frame; turning back')
    });
    if (!got) { await restoreLook(was, wasPitch); after = await probe(); }
    return after;
  };

  /**
   * ⚑ THE SWEEP — for the update ritual, which publishes no rects.
   * A coarse grid over the OS canvas, pressed until something moves. The point
   * that works is recorded, because that point IS the finding.
   */
  /** where a swept surface's button turned out to be, so it is found once */
  const known = new Map();
  const sweep = async (before, why) => {
    /**
     * ⚑ NEVER SWEEP DANIEL'S GLASS IN THE CLOSE (2026-09-13). The sweep is
     * blind — a grid of presses on the OS canvas's plane — and in the Close
     * that plane carries the Restart card, whose buttons are FORBIDDEN by id
     * for exactly the reason a blind grid cannot honour: `Start again`
     * reloads the page. One walk died that way at step 385, seconds from its
     * own green. The card publishes every control it has, so there is nothing
     * hidden there to find.
     */
    // ⚑ S378 — the glass takes no press now and the Restart page is in the site viewer, but the rule stands: never sweep
    //   in the Close (its panels and the machine's page publish every control they have)
    // ⚑ S451 — nor while a screen's Close rests on the sky (its arrow, the panels and the machine's page publish what they have)
    const closeOn = await page.evaluate(() => !!(window.__closeMachine && (window.__closeMachine.ended || window.__closeMachine.atSky)) || !!(window.__closeMonitor && window.__closeMonitor.on));
    if (closeOn) { note('sweep-skip', { what: 'the Close: the computer\'s panel and its page publish every control, nothing to sweep' }); return before; }
    const pts = await page.evaluate(({ VW, VH }) => {
      const root = window.__app.root;
      let cam = null; root.forEach((e) => { if (e.camera && e.enabled) cam = e; });
      const Vec3 = root.getPosition().constructor;
      const SCREEN = { w: 0.4, h: 0.3, x: 0, y: 1.08, z: 0 };
      const WS = { w: 676, h: 390 }, OS = { w: 512, h: 384 };
      const RITUAL = { x: Math.round((WS.w - OS.w) / 2), y: Math.round((WS.h - OS.h) / 2) };
      const toPage = (x, y, z) => {
        const p = cam.camera.worldToScreen(new Vec3(x, y, z));
        return p.z > 0 && p.x > 4 && p.y > 4 && p.x < VW - 4 && p.y < VH - 4 ? [p.x, p.y] : null;
      };
      const onPlane = (n, lx, ly, LW, LH) => {
        const e = root.findByName(n);
        if (!e || !e.enabled) return null;
        const m = e.getWorldTransform().data;
        const u = lx / LW - 0.5, v = ly / LH - 0.5;
        return toPage(m[12] + u * m[0] + v * m[8], m[13] + u * m[1] + v * m[9], m[14] + u * m[2] + v * m[10]);
      };
      const osPoint = (lx, ly) =>
        toPage(SCREEN.x + (lx / OS.w - 0.5) * SCREEN.w, SCREEN.y - (ly / OS.h - 0.5) * SCREEN.h, SCREEN.z) ||
        onPlane('era4-visor', lx, ly, OS.w, OS.h) ||
        onPlane('era3-device-workstation', lx + RITUAL.x, ly + RITUAL.y, WS.w, WS.h);
      // ⚑ AIM WHERE THIS PIECE PUTS ITS BUTTONS. Every dialog in the build is a
      // centred `windowFrame` with its controls on the last row of the content
      // rect, which for the two silent surfaces lands around y = 316 (the kit's
      // NEXT) and y = 300 (the update's). So sweep the whole canvas, but visit
      // it in order of distance from that band: the button is normally found in
      // the first dozen presses instead of the four hundredth.
      const out = [];
      for (let y = 24; y <= 372; y += 14)
        for (let x = 36; x <= 486; x += 22) {
          const p = osPoint(x, y);
          if (p) out.push({ l: [x, y], p, d: Math.abs(y - 312) });
        }
      out.sort((a, b) => a.d - b.d);
      return out;
    }, { VW: VIEW.width, VH: VIEW.height });

    for (const c of pts) {
      await doPress(c.p, 280);
      const after = await probe();
      if (moved(before, after)) {
        if (why) known.set(why, c.l);
        note('sweep-hit', {
          target: '(swept) ' + (why || 'ritual'), surface: 'os', logical: c.l,
          page: [Math.round(c.p[0]), Math.round(c.p[1])],
          era: after.era, phase: after.phase, spine: after.spine,
          ledgerDelta: after.ledCount - before.ledCount, changed: true,
          what: 'found by sweep — this surface publishes no hit rects'
        });
        return after;
      }
    }
    note('sweep-miss', { what: 'swept ' + pts.length + ' points on the OS canvas for ' +
      (why || 'the ritual') + ' and nothing moved' });
    return await probe();
  };

  /**
   * ⚑ THE WALKER REMEMBERS WHAT IT HAS PRESSED, PER SCREEN, FOR THE WHOLE RUN,
   * and each half of that sentence was bought with a failed run.
   *
   * PER SCREEN, because the profile screen's Continue only REGISTERS AS A HIT
   * once an icon, three chips and a goal are all chosen — so a walker that
   * re-presses its first choice can never arm the control that would let it
   * out. Run 2 pressed one profile icon seventy-four times.
   *
   * FOR THE WHOLE RUN, because the provotypes are BUILT to loop: a vignette's
   * choices include one that returns to an earlier state, and the app's own
   * note says the choice "only decides how much longer the same content
   * repeats". Memory that resets whenever the screen changes learns nothing
   * from a cycle — run 4 alternated between two screens seventy times, taking
   * the repeat branch every single time. Remembering per SIGNATURE instead
   * means the second visit to a screen tries the option the first visit did
   * not, which is what a person does and what eventually reaches the end of the exercise (S283: the About this window is gone).
   *
   * ⚑ Returns null when everything left is refused or already tried — and the
   * caller must then WAIT, because that is what a player does while a scripted,
   * unpressable beat runs.
   */
  /** The default visit follows the guided spine. --explore retains the old exhaustive audit policy.
   * These are navigation decisions only: no time seeking, synthetic answers, debug steps or ledger writes.
   * Optional doors remain available to visitors and are exercised separately by the extras probes.
   */
  const guidedAllows = (t, st, seen) => {
    // Completed family rows remain readable. Revisiting selectors cannot advance the full-cut audit.
    if (st?.qFamilyComplete && /^family-sel-/.test(t.id)) return false;
    if (!GUIDED_WALK) return true;
    const id = t.id, led = st?.ledger, has = key => led?.records?.includes(key);
    // ⚑ S293 — the agent's conversation is over (the original confirmed, "Put the headset on."). The headset is
    // now the door onward; reopening tabs adds no story and can hide that door from an audit. Inside the stream the
    // glass publishes her two chips (stream-dance / stream-stay); either is the way on.
    if (st?.era === 'e4' && st?.bstate?.done && t.surface === 'e4.browser') return false;
    if (/^start-menu$|^sm-|^icon-(?:provotype|lambyrig|rootcause|forum|your-file|found-file|era-1)$|^irc-close$|^record-chip$/.test(id)) return false;
    if (/^min-|^taskbar-|^mirror-(?:enlarge|min|restore)$|^account-activity$/.test(id)) return false;
    // ⚑ S328 — 2026's one screen: enlarging a window and scrolling BACK are a reader's choices, never the way on
    if (/^win-(?:browser|kettle)$|^scroll-up$/.test(id)) return false;
    // ⚑ S412 (UiB job 33 Part A) — 2026's one screen: the voice switch is a reader's choice; the stories, the page's back
    //   arrow and Mum's course (the Lamby set beside the screen, 123 s) are optional doors, proved by tools/s412-act1-probe.mjs.
    //   The walk follows L: either answer, the ✦ and its turning back, ✚ Add to L.
    // ⚑ S445 (UiB job 42 Part E) — Mum's link is on L's mail card now (her email page is retired); still an optional door, proved by
    //   tools/s445-probe.mjs (`--run offer`: the link and L's offer, both by her press). The walk meets the set through L's offer.
    if (st?.era === 'e4' && /^l-voice$|^story-\d$|^page-back$|^hedge-link$/.test(id)) return false;
    //   …and no bare press on the monitor's centre while the acts run: the screen publishes every control it has, so a
    //   last-resort press there only lands on whatever is under the centre (Mum's link, a story) — a choice, not the way on
    //   ⚑ S413 — while they run: once the acts have handed over (bstate.done) the headset's plane is the way on again
    //   ⚑ S414 — except the headset's own plane while Act III's Join in VR has lit it (`bstate.headset`): that is the way on
    if (st?.era === 'e4' && st?.bstate?.step === 'acts' && !st?.bstate?.done && t.surface === 'plane'
      && !(t.id === '(press) era4-visor' && st?.bstate?.headset)) return false;
    // ⚑ S414 (UiB job 33 Part C) — Act III's two doors: the walk takes the one `--door` names and refuses the other
    if (st?.era === 'e4' && /^a3-(?:vr|here)$/.test(id) && id !== 'a3-' + DOOR) return false;
    // ⚑ S443 (UiB job 42 Part C) — the session asks now and waits for her answer: its answers (`a3-ans:<n>`, on the monitor in
    //   Join here and on the headset's glass in Join in VR, published like the Yes) are each the way on — every answer, her refusals
    //   too, is filed and moves it on (tools/s443-probe.mjs --run chips proves every one). None is refused here; Shepherd's cursor
    //   turning her photographs (`photo-next`) is the session's own, never a press of hers.
    // ⚑ S444 (UiB job 42 Part D) — Junie and Rae: what she presses changes. The way on is now three presses of hers, each the one
    //   control published at its moment: Junie's link (`a3-link`, on the monitor in Join here and on the glass in Join in VR, like the
    //   answers), the Yes of the request that reaches her glass from Junie's laptop (`a3-yes`: on the first request the walk takes the
    //   shortcut a quick visitor takes; the fight's turns are proved by tools/s444-probe.mjs --run presses), and Join as maya on the
    //   live card in Junie's thread (`a4-join`, on the monitor). Nothing presses them for her any more (the friends' cursors, and
    //   Junie's on the stream's link, are retired), so the walk must, and does: none of the three is refused here.
    // ⚑ S413 (UiB job 33 Part B) — Act II's optional doors and reader's choices, proved by tools/s413-act2-probe.mjs: Undo
    //   (it works once), the console's Open it (it comes to the eye), a Memory note opened in place, the conversation's
    //   Newest pill, Memory on the taskbar. The walk follows Second Thoughts: Review each or Do it for me, the video's play,
    //   her one answer.
    if (st?.era === 'e4' && /^a2-undo$|^a2-open$|^mem-note:|^chat-newest$|^mem-(?:open|close)$/.test(id)) return false;
    // ⚑ S417 (UiB job 34 Part A) — 2026's desktop: the dock's six apps are a reader's presses (an open app is already in front;
    //   another says why it cannot open, in one line), never the way on. The Menu is opened once, by its own step (menuCheck).
    if (st?.era === 'e4' && /^dock:/.test(id)) return false;
    // ⚑ S440 (UiB job 42 Part A) — 2026's opening on Next, with L at the side: Next is the way on, and so is any answer of L's
    //   permission but Not now (it works once, then asks smaller: an optional door); Back (it shows the card before), L's own
    //   close and its status item (they fold and open L's window), Help (the guide's answer, asked for), a card's lines that open
    //   their source, and the video's Pause are a reader's presses, proved by tools/s440-probe.mjs (`--run opening`)
    if (st?.era === 'e4' && /^l-back$|^l-fold$|^l-status$|^l-help$|^src:|^video-pause$|^perm-not$/.test(id)) return false;
    // ⚑ S441 (UiB job 42 Part B) — Act II, the second step: Add to L on Second Thoughts' consent card is the way on; its switches
    //   are a reader's presses (Add to L adds it whatever they say); on each step's card Hold on and Carry on are a reader's
    //   presses, and Next is left to Second Thoughts' own cursor, which presses it after the step's reading pause — so the walk
    //   proves the act plays itself to the end (tools/s441-probe.mjs proves her own Next, Hold on, Carry on and the switches)
    if (st?.era === 'e4' && /^st-(?:next|hold|carry|tog:\d+)$/.test(id)) return false;
    if (has('channel-joined') && /^web-/.test(id) && id !== 'web-close') return false;
    if (id === 'cancel' && t.surface === 'kit' && !has('went-online')) return false;
    if (/^dm-(?:up|down)$/.test(id) && (seen?.get(id) || 0) >= 1) return false;
    if (id === 'icon-a' && has('went-online')) return false;
    if (id === 'icon-restorify' && led?.checkins?.some(c => !c.id.startsWith('e3'))) return false;
    if (id === 'icon-story' && has('testimony-online')) return false;
    // ⚑ S339 — the "1997" folder is a reader's place; the guided path enters it from Your Story's "Open the folder"
    //   and, inside, only the story and its Upload are the way on (the X on a file now returns to the list, so a
    //   walker browsing the pictures never left)
    if (id === 'icon-folder1997') return false;
    if (/^f97-(?:open:(?!story$)|turn$|27$|back$)/.test(id)) return false;
    if (id === 'icon-provotype-intake' && (st?.era !== 'e1' || led?.provotypes?.some(p => p.id === 'origin_intake_e1'))) return false;
    // The phone is private optional reading now. The minimum visitor never needs to press it.
    if (st?.era === 'e3') {
      // ⚑ S426 — "↪ Forward the link" is a press on the phone the walk makes only with --forward yes (it is optional: the update comes
      //   without it). Her reply to Bea (S332) is retired; ▲ ▼ on the group are a reader's presses.
      // ⚑ S428 (UiB job 38: "The automatic is 2026 not 2016") — and since job 38 the phone is where 2016 waits for her: the walk
      //   presses what the chain waits for there, as a visitor reaches it from what the phone shows (`e3Wait`, visitor-state.mjs):
      //   Mam's message, the Notes notification, her Notes' Back, Nuala's message, the group's notifications, the group, and at the
      //   end the group's Back (or, with --forward yes, the forward first). Nothing else on the phone (the physical phone in the room
      //   included: the Handset Window is the one in view).
      const chainPress = id.startsWith('mirror:') && Array.isArray(st.e3Wait) && st.e3Wait.includes(id)
        && !(id === 'mirror:back' && st.e3Step === 'end' && FORWARD === 'yes' && st.e3ForwardOffered);
      if ((t.surface === 'phone' || id.startsWith('mirror:')) && !chainPress && !(id === 'mirror:forward-link' && FORWARD === 'yes')) return false;
      // ⚑ S428 — Lesson 2 no longer waits for Lamby's Heartwood offer, and the offer is not made once Lesson 2 is open: with
      //   --heartwood bring the walk reads the Mentor's message first, as a visitor does, so the offer comes (at most 45 s)
      if (HEARTWOOD === 'bring' && id === 'task-1' && !has('e3-job:places') && st.tv2016 === 'idle') {
        heartwoodHold.since ??= Date.now();
        if (Date.now() - heartwoodHold.since < 45000) return false;
      }
      // ⚑ S438 (UiB job 41 B7) — and if it has not come by the end of the training, it comes at the board's next rest: the walk lets the
      //   board rest before opening the phone's next message, as a visitor who looks up does (at most 45 s), so both walks meet it
      //   (bring: after step 2, as before; notnow: here, after the training)
      if (chainPress && has('e3-job:family') && st.tv2016 === 'idle') {
        heartwoodLate.since ??= Date.now();
        if (Date.now() - heartwoodLate.since < 45000) return false;
      }
      // ⚑ S426 — the kit: one choice (--kit), then Back to today
      if (id === 'vera-take-down' && KIT !== 'down') return false;
      if (id === 'vera-kit-approve' && KIT !== 'approve') return false;
      if (/^win-min$|^task-restore$/.test(id)) return false;
      // ⚑ S424 — the board's This week button reopens the card she has read: a reader's press, never the way on (Begin is)
      if (id === 'week-open') return false;
      // ⚑ S424 — while a lesson's Watch runs (Lambient's own first cut; Lambient answering Maureen) a visitor watches: the walker
      //   does not leave the lesson, play the film or pick a mother then (leaving Lesson 1 before Lambient's cut starts it over:
      //   the first walk of S424 pressed Back to Today and Lesson 1 again ~1,600 times)
      if (st.lessonWatch && /^board-back$|^video$|^family-sel-|^account-activity$|^start-menu$/.test(id)) return false;
      // ⚑ S438 (UiB job 41 B4; his call: "I think we need to be the one to press it") — the lessons' examples: Lambient rings the press
      //   (Lesson 1's Apply, the reply for Maureen) and the press is hers. The walk makes the one Lambient rings, as a visitor following it
      //   does (never leaving the lesson, skipping, or another reply then; --refuse refuses it: Skip, Don't send a script)
      if (st.lessonRing && !REFUSE && id !== st.lessonRing && /^apply$|^skip$|^family-reply-|^family-refuse$|^board-back$|^video$|^family-sel-|^account-activity$|^start-menu$/.test(id)) return false;
      // ⚑ S332 — the four jobs, in the board's order, each once (each finished job files `e3-job:<id>`)
      const JOBS = ['testimony', 'places', 'family', 'group'];
      const tm = /^task-(\d+)$/.exec(id);
      if (tm) { const next = JOBS.find(j => !has('e3-job:' + j)); if (!next || JOBS[Number(tm[1])] !== next) return false; }
      if (REFUSE && /^apply$|^places-add$|^family-reply-|^group-post$|^vera-kit-approve$/.test(id)) return false;
      if (id === 'next-story') return false;
    }
    // ⚑ S425 — the memory card's Not now is a reader's refusal, never the way on (Look back is)
    if (st?.era === 'e3' && id === 'memory-notnow') return false;
    if (st?.era === 'e3' && has('e3-two-jobs') && (/^task-\d+$/.test(id) || id === 'update-accept')) return false;
    return true;
  };
  const pick = (targets, sig, seen, dismissFirst) => {
    let live = targets.filter((t) =>
      t.surface !== 'prop' && t.surface !== 'tv' && t.surface !== 'tvset' && t.surface !== 'tvcall' && !FORBIDDEN.test(t.id) && guidedAllows(t, lastState, seen) && !capped(sig, t));
    /**
     * ⚑ THE TAB BUDGET (see MIN_TABS). Counted from the LEDGER, not from this
     * tool's own memory of what it pressed — `e4Space:tab:*` is filed once per
     * tab opened, which is the piece's own definition of "read". Once the budget
     * is met the browser's controls stop being candidates, the screen reads as
     * finished, and the ordinary machinery (nothing here → look round → the
     * headset) does the rest. A player who has read two tabs does not keep
     * pressing the browser; they put the device on.
     */
    // ⚑ 2026-09-12: the tabs are steps on rails now (ERA4_OVERHAUL §2); the
    //   budget only ever applied to the optional browser, so it stands down
    //   once the program has begun
    if (MIN_TABS !== null && lastState && lastState.era === 'e4' && !lastState.program) {
      const read = lastState.ledList.filter((e) => e.indexOf('e4Space:tab:') === 0).length;
      if (read >= MIN_TABS) live = live.filter((t) => t.surface !== 'e4.browser');
    }
    // a bare plane is a last-resort press: prefer any real control that exists
    if (!live.length) return null;
    if (GUIDED_WALK) {
      const call = live.find(t => t.id === 'reinterp-call');
      if (call) return call;
    }
    /**
     * ⚑ IF SOMETHING IS IN THE WAY, CLOSE IT — the one move a person makes
     * without thinking and the walker had no way to reach. When a press lands
     * on a control that is registered but swallowed, the cause is a modal above
     * it, and the answer is not to try the other controls on that modal: it is
     * to shut the modal. Without this the walk sat in Era 1 opening provotypes
     * over a booklet it could see and could not touch, because `leave` is a
     * last resort everywhere else and never came up.
     */
    if (dismissFirst) {
      // ⚑ searched over ALL targets, ignoring the press cap. Getting out of the
      //   way is always legitimate and must never be rationed: once `leave` had
      //   been spent on its cap the walker could no longer dismiss anything, so
      //   a provotype opened mid-conversation swallowed the rest of IRC's
      //   escalation and the walk stranded there with every other control dead.
      const out = targets.find((t) =>
        t.surface !== 'prop' && t.surface !== 'tv' && t.surface !== 'tvset' && t.surface !== 'tvcall' && !FORBIDDEN.test(t.id) &&
        /^leave$|^close$|^dismiss$|^okay?$/i.test(t.id));
      if (out) return out;
    }
    /**
     * ⚑ A CONTROL THAT NEVER LEADS SOMEWHERE NEW GOES TO THE BACK.
     * Era 2's desktop carries three icons that reopen apps you have already
     * read — send, Restorify, the era badge — while what actually moves the era
     * is Lamby's conduction, which ARRIVES ON ITS OWN. A walker ranking only by
     * novelty presses those three forever: run 16 spent 427 presses, forty-five
     * consecutively with nothing moving.
     *
     * ⚑ BUT "LEADS SOMEWHERE NEW" HAD TO BE MEASURED PROPERLY. Judging it by
     * the coarse state — era, phase, spine, queue mode, ledger — was run 17, and
     * it was worse: turning a page of Era 1's booklet moves none of those, so
     * the kit's NEXT was written off as dead after two presses and the era could
     * not be finished at all. The honest test is whether the press produced a
     * SCREEN THE WALK HAS NEVER SEEN. A booklet page is new every time; an icon
     * reopening a window you have already read is not.
     */
    /**
     * ⚑ FINISH WHAT IS IN FRONT OF YOU BEFORE OPENING ANYTHING ELSE.
     * Era 1's desktop keeps two OPTIONAL provotype icons registered underneath
     * whatever is running — the booklet, Rob's DM, the escalation — and opening
     * one puts a modal on top that swallows every click meant for the thing it
     * covers. The walker did that repeatedly, mid-conversation, and stranded
     * itself: the replies it still owed IRC became unreachable, and the icons
     * it had used to get there were spent. A person does not open a second
     * window in the middle of being talked to. So while any sub-app surface is
     * offering controls, the desktop's own icons are not candidates.
     */
    const withRects = live.filter((t) => t.surface !== 'plane');
    const pool = withRects.length ? withRects : live;
    const inApp = pool.some((t) => t.surface !== 'os');
    let scoped = inApp ? pool.filter((t) => t.surface !== 'os') : pool;
    /**
     * ⚑ S178 — A PHONE IN THE HAND IS USED. A press on the resting phone only lifts it
     * (the piece's design: lying on its stand it is not for reading), and any press past
     * it puts it down. So a walker that lifted the phone and then reached for the monitor
     * had lifted it for nothing — and did that for 800 steps once the phone sat lower on
     * the desk (S178), because a lift reads as "inert". A person holding their phone uses
     * it: while it is in the hand, only its own controls are candidates (its Back
     * included, which is otherwise a last resort).
     */
    //   …for a few presses, then it goes back on its stand: a person looks, and puts it
    //   down to get on with the work (which is also what brings the next news to it).
    if (lastState && lastState.phoneHeld && heldRun <= 4) {
      const onPhone = scoped.filter((t) => t.surface === 'phone');
      if (onPhone.length) scoped = onPhone;
    }
    const tier = (t) => {
      if (REFUSE && lastState?.era === 'e3' && REFUSE_RX.test(t.id)) return -1;
      if (LAST_RESORT.test(t.id)) return 90;
      const i = PREFER.findIndex((rx) => rx.test(t.id));
      return i >= 0 ? i : 50;
    };
    // ⚑ least-pressed first WITHIN a tier, so a control already spent on this
    //   screen yields to one that has not been tried yet
    const here = (t) => pressed.get(keyOf(sig, t)) || 0;
    // ⚑ BREADTH FIRST, and it is what finally got the walk out of Era 1's
    // desktop. Two optional provotypes sit there beside the narrative's own
    // icons, and a walker choosing by preference alone re-entered the same two
    // apps a hundred times while the spine never moved once. Ranking by how
    // often a control has been pressed ACROSS THE WHOLE RUN means anything
    // untouched outranks anything already explored — so the walk spreads out
    // through the room's content instead of wearing a groove in one corner.
    return scoped.slice().sort((a, b) =>
      tier(a) - tier(b) ||
      here(a) - here(b) ||
      (seen.get(a.id) || 0) - (seen.get(b.id) || 0))[0] || null;
  };
  /** the screen's identity including what is DRAWN — used for loop detection and
   *  for deciding whether the piece is still moving while the walker waits */
  const screenOf = (st) =>
    st.era + '|' + st.phase + '|' + st.qMode + '|' + st.screenHash + '|' +
    st.targets.map((t) => t.surface + ':' + t.id).join();
  /**
   * ⚑ THE STABLE SIGNATURE — the same screen regardless of what is animating on
   * it. Everything the walker REMEMBERS is keyed on this rather than on the
   * pixels, and that distinction is the whole fix for Era 2.
   *
   * Keying memory on the pixel hash meant a blinking caret or a moving Lamby
   * counted as a new screen, so the walker's memory reset constantly, every
   * press looked like a discovery, and nothing could ever be judged useless. It
   * pressed the same three optional desktop icons 45 times in a row while the
   * era waited for a conduction beat that arrives on its own.
   */
  const stableOf = (st) =>
    st.era + '|' + st.phase + '|' + st.qMode + '|' +
    st.targets.map((t) => t.surface + ':' + t.id).sort().join();
  /** ⚑ real forward motion, as opposed to merely a different picture. The
   *  pixel hash makes signatures plentiful, so loop detection cannot rely on
   *  them alone — this is the coarse thing that must eventually move, and a
   *  long run of presses without it moving is the walk going nowhere. */
  const progressOf = (st) =>
    st.era + '|' + st.phase + '|' + st.spine + '|' + st.qMode + '|' + st.ledCount;
  /**
   * ⚑ ADVANCE, AS DISTINCT FROM ACTIVITY — and the difference is the ledger.
   * `progressOf` counts ledger entries, which is right for "is anything
   * happening at all". It is wrong for "did that press get me anywhere",
   * because the provotypes are BUILT to repeat and file a tag every time round:
   * run 21 pressed `primary` 72 times and `icon-irc` 69, and every one of them
   * looked like progress because the ledger kept growing. This is the one-way
   * measure — the era, the phase, the spine step, the queue mode. None of them
   * cycles, so nothing can farm it.
   */
  const advanceOf = (st) =>
    st.era + '|' + st.phase + '|' + st.spine + '|' + st.qMode;

  /** S221 — the text census: every distinct screen of words the walk saw, keyed by era, canvas and text */
  const census = new Map();
  /**
   * ⚑ S404 (UiB job 30 C2) — LINES THAT MUST BE MET, not only exist (content-that-cannot-be-met): each watched line, the
   * first step it stood whole on each canvas it reached (its era, its phase, the canvas's size), and a still of that
   * moment (met_<key>_<n>.png). A line typed in counts once it is all there; rows a surface wraps are read as one text.
   */
  const WATCH = (() => {
    try {
      const rd = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
      const out = [];
      const vera = (rd('data/dialog/s3_maiden.json').notes?.entries ?? []).find((e) => e.id === 'refusal');
      if (vera) out.push(['vera-2016', vera.text]);
      const maya = rd('data/dialog/s4_v3.json').bot?.unsent;
      if (maya) out.push(['maya-2026', maya.text]);
      const res = rd('data/dialog/s2_caleb.json').residue;
      out.push(['daniel-2003', res.line], ['caleb-2003', res.answer]);
      return out;
    } catch { return []; }
  })();
  const watched = {};
  const watchLines = async (st, step, now) => {
    now ??= await page.evaluate(() => (window.__textNow ? window.__textNow() : [])).catch(() => []);
    for (const c of now) {
      const flat = c.text.replace(/ \| /g, ' ');
      for (const [key, line] of WATCH) {
        if (!flat.includes(line)) continue;
        const seen = (watched[key] ??= []);
        if (seen.some((x) => x.size === c.size)) continue;
        seen.push({ step, era: st.era, phase: st.phase, size: c.size, at: new Date().toISOString() });
        console.log(`  met (S404): ${key} on canvas ${c.size} at step ${step} (${st.era} · ${st.phase})`);
        try { mkdirSync(SHOT_DIR, { recursive: true }); await page.screenshot({ path: join(SHOT_DIR, `met_${key}_${seen.length}.png`) }); } catch { /* a still is a bonus */ }
      }
    }
  };
  const takeCensus = async (st, step) => {
    const now = await page.evaluate(() => (window.__textNow ? window.__textNow() : [])).catch(() => []);
    await watchLines(st, step, now);
    for (const c of now) {
      const words = c.text.split(/[\s|]+/).filter((w) => /[A-Za-z]/.test(w)).length;
      if (words < 1) continue;
      const key = st.era + '|' + c.size + '|' + c.text;
      const had = census.get(key);
      if (had) { had.seen++; continue; }
      census.set(key, { era: st.era, phase: st.phase, size: c.size, words, step, seen: 1, text: c.text });
    }
  };

  // ── the walk ──
  let s = await probe();
  /** the probe `pick` is being asked about — for the tab budget only */
  let lastState = s;
  let heldRun = 0;
  note('seated', { era: s.era, phase: s.phase, spine: s.spine, what: s.targets.length + ' live controls' });
  let stalls = 0;
  /** S398: how long the update ritual has been between its asks (installing, restarting) while the walker waited */
  let ritualWaits = 0;
  /** the last state in which the piece was seen to MOVE — see the loop detector */
  let lastMoving = '';
  const visits = new Map();
  let progress = progressOf(s);
  let sinceProgress = 0;
  /** how many times each control has been pressed in the whole run */
  const seen = new Map();
  /**
   * ⚑ ONE CONTROL, ONE SCREEN, AT MOST `PRESS_CAP` TIMES — and this replaces
   * three earlier attempts at the same problem, each of which broke something.
   *
   * A flat "press each control once per screen" cannot turn Era 1's booklet:
   * five pages share one stable signature and one control, so NEXT must be
   * pressable repeatedly. Judging a control by whether it moved the coarse
   * state wrote NEXT off as dead, because a page turn moves none of it.
   * Judging it by whether it reached a never-seen screen let Era 2's icons pass
   * forever, because animation made every screen look new.
   *
   * A cap needs none of that judgement — but a FLAT cap is still wrong, because
   * the piece legitimately asks for the same control many times over: IRC's
   * escalation answers turn after turn on the same two reply ids, and Era 3's
   * correction list takes thirteen APPLYs. Capping those at six stranded the
   * walk in Era 1.
   *
   * ⚑ So the cap counts INEFFECTIVE presses only, and any genuine advance —
   * the era, phase, spine step, queue mode or ledger moving — forgives every
   * counter at once. A control keeps working for as long as it keeps working.
   * What it cannot do is be pressed twelve times in a row while nothing happens,
   * which is precisely Era 2's three optional icons and nothing else in the
   * piece. Screens are finite and each allows only twelve fruitless presses, so
   * the walk still cannot loop forever by construction. Twelve clears the
   * longest real repetition in the piece by a wide margin: Era 1's booklet is
   * five pages and IRC's escalation is five turns.
   */
  const PRESS_CAP = 12;
  /** controls that were published as live but whose press did literally nothing */
  const inert = [];
  /** set when a press was swallowed: next choice should shut whatever is on top */
  let dismissWanted = false;
  /** consecutive holds spent watching the screen draw itself */
  const TALK_WAIT_MAX = 40;
  let talkWaits = 0;
  /** ⚑ S417 (UiB job 34 Part A) — 2026's Menu, opened once and closed (his "It is missing the Menu button btw") */
  const menuCheck = { done: false, opened: false, items: [], beatHeld: null, closed: false, answersBack: false, at: null };
  /**
   * ⚑ HOW LONG TO SIT STILL BEFORE CALLING IT STUCK — AND IT CANNOT BE ONE
   * NUMBER (A-5.3). Fourteen stalls at four seconds is fifty-six seconds, which
   * is a generous pause anywhere in Eras 1–3 and nowhere near enough for Era 4.
   * That era ends in a stretch that is SUPPOSED to be sat through: the offers'
   * own clock, then the ball — 46 lines over about three and a half minutes,
   * with nothing to press by design and long silences between them. Fifty-six
   * seconds into that, the old walker filed STUCK against a piece that was
   * midway through its one respite, and the report said Era 4 had no exit.
   *
   * ⚑ THIS IS PATIENCE, NOT BLINDNESS. The pulse still resets the counter the
   * instant anything moves on any channel, so a run that is genuinely frozen
   * still stops — it just takes eleven minutes to give up on Era 4 instead of
   * one. And a slow STUCK late in Era 4 is a real finding (A-8's dead hand-back
   * is exactly that); what was worthless was a fast one during the ball.
   */
  const stallCap = (st) => (st.era === 'e4' ? 160 : st.phase === 'setup:advert' ? 60 : 14);   // S245: the opening film is ~96 s (60 × 4 s)
  /** ⚑ S396 — each Lamby tape's furthest second while held, its length, whether it played to its end (the notes' `tape`) */
  const tvWatch = {};
  let heartwoodNoted = false;
  let hedgeNoted = false;   // ⚑ S445 — 2026's offer of HEDGE™, noted once
  /** ⚑ S426e — the scroll check during Bea's news (see the loop) */
  const scrollCheck = { phase: 0, ups: 0, sawBeaFirst: false, newMessages: 0, keptPlace: false, back: false };
  const pressed = new Map();
  /**
   * ⚑ KEYED ON THE COARSE STATE, NOT ON THE FULL CONTROL SET, and run 22 is why.
   * A provotype sitting modally on top of the booklet changes its own chip ids
   * from state to state, so the SCREEN signature changed constantly — and with
   * the cap keyed on that, the booklet's NEXT got a fresh allowance every time
   * the thing covering it changed a caption. It was pressed forty-five times
   * into a modal that was swallowing every click. Keying on era/phase/queue-mode
   * plus the control's own id means a control accumulates its fruitless presses
   * no matter what else happens to be on screen beside it.
   */
  const keyOf = (sig, t) =>
    sig.split('|').slice(0, 3).join('|') + '\u0000' + t.surface + ':' + t.id;
  /**
   * ⚑ AN INERT MARK IS SCOPED TO THE SCREEN IT HAPPENED ON, and that scoping is
   * the whole point. The kit's NEXT is inert only WHILE a provotype covers it;
   * once that closes, the set of live controls changes, the stable signature
   * changes with it, and NEXT is pressable again. Marking it against the coarse
   * state instead made the booklet permanently unreachable for the rest of the
   * era — the walk got stuck one press into Era 1 having correctly diagnosed
   * the problem and then over-applied its own finding.
   */
  /**
   * ⚑ AND AN INERT JUDGEMENT MUST NOT OUTLIVE THE PICTURE IT WAS MADE ABOUT
   * (S103c). `inertKey` is built from the STABLE signature, which is constant
   * for a whole era — so one fruitless press early in Era 4 blacklisted a
   * surface for the rest of it. Measured: the laptop was pressed at step 325
   * while L had finished with it, judged inert, and was therefore still
   * blacklisted ninety steps later when the SAME lid became the Close's card
   * with the last press in the work on it.
   *
   * A surface that starts drawing something new is not the surface that was
   * inert. When the drawn screen changes, the marks go. `PRESS_CAP` still
   * bounds anything genuinely dead, so this cannot become a loop.
   */
  const inertMarks = new Set();
  let inertHash = '';
  /**
   * ⚑ WHAT IT COULD NOT AIM AT, AND WHY (S103c). `probe()` has always computed a
   * reason for every target it drops — "off-screen at 527,880", "behind the
   * camera", "…is disabled" — and thrown it away at the end of the step. So a
   * control that exists, is published, and simply cannot be reached from the
   * seat looked identical, in every report, to a control that does not exist.
   * That is the project's oldest defect class showing up in the instrument built
   * to find it. Now it is aggregated and printed.
   */
  const unaimed = new Map();
  const inertKey = (sig, t) => sig + '\u0000' + t.surface + ':' + t.id;
  /**
   * ⚑ AN EXIT IS NEVER CAPPED (S142). `leave` closes a provotype; it is the way
   * OUT of a window, not a way forward, and capping it trapped the walk inside
   * the pillow while Rob typed his third line under it — the channel had just
   * grown nine lines (the room talks to Daniel now) and the walker spent that
   * minute opening and leaving the two provotypes until `leave` hit PRESS_CAP,
   * then opened one more and could not close it. Stuck, with the escalation's
   * reply tray live under the window.
   */
  const EXIT = /^leave$|^back$|^close$/i;
  const capped = (sig, t) =>
    !EXIT.test(t.id) && ((pressed.get(keyOf(sig, t)) || 0) >= PRESS_CAP || inertMarks.has(inertKey(sig, t)));
  /** every live control here has been pressed to its cap: the screen is spent */
  const spent = (st, sig) => {
    const live = st.targets.filter((t) => t.surface !== 'prop' && t.surface !== 'tv' && t.surface !== 'tvset' && t.surface !== 'tvcall' && !FORBIDDEN.test(t.id));
    return live.length > 0 && live.every((t) => capped(sig, t));
  };

  /**
   * ⚑ consecutive probes in which the room has not followed the desktop. A
   * transition is allowed to be mid-flight — the morph and the seat cut do not
   * land on the same frame — so this must persist before it means anything.
   */
  let desyncRuns = 0;

  const blockerName = flag('blocker-probe', process.env.PLAYTEST_BLOCKER_AUDIT === '1' ? 'audit' : '');
  const blockerProbe = blockerName
    ? (await import('./playtest-blockers-probe.mjs')).createBlockerProbe(blockerName, join(ROOT, process.env.PLAYTEST_BLOCKER_DIR || 'out/playtest-blockers')) : null;
  const polishProbe = process.argv.includes('--polish-probe') ? (await import('./playtest-polish-walk-probe.mjs')).createPolishProbe(join(ROOT, flag('polish-probe-out', 'out/playtest-polish')), formOfferProbe) : null;
  const startEraSeen = s.era;
  for (let i = 0; i < MAX_STEPS; i++) {
    if (formOfferProbe && !await page.evaluate(()=>window.__ledger().records.includes('enrollment-acknowledged'))) s.targets=s.targets.filter(t=>t.id!=='icon-provotype-intake');
    if (polishProbe) { const result = await polishProbe({page, s, press, probe}); if (result.stop) break; if (result.handled) { s = await probe(); continue; } }
    if (blockerProbe) {
      const result = await blockerProbe({page, s, press, probe});
      if (result.stop) break;
      if (result.handled) { s = await probe(); continue; }
    }
    if (await page.evaluate(() => { const t = window.__os?.testimony; return t?.open && t.stage === 'prep' && !t.hits.some(h => h.id === 'ts-next' || h.id === 'ts-prep-done'); })) {
      await wait(1600); s = await probe(); continue;
    }
    if (s.driven) { await watchLines(s, i); await wait(1600); s = await probe(); continue; }   // a travelling is playing (S404: the lines are watched through it)
    // ⚑ S226 — the Close's cards wait for a press now (his, 2026-10-10): a press anywhere turns one, as the card says
    {
      const card = await page.evaluate(() => window.__closeCard && window.__closeCard.on ? window.__closeCard.i : -1).catch(() => -1);
      if (card >= 0) {
        await page.mouse.move(VIEW.width / 2, VIEW.height * 0.7); await page.mouse.down(); await wait(70); await page.mouse.up();
        note('press', { target: 'close-card:' + card, era: s.era, phase: s.phase, what: 'the Close\'s card ' + (card + 1) + ' — a press anywhere turns it' });
        await wait(900); s = await probe(); continue;
      }
    }
    // ⚑ S451 (his "Yes, with an arrow", 2 Dec) — on a screen the Close rests on the sky: its arrow at the bottom takes the eye down to
    //   Daniel's CRT, where the Restart page is pressed. The walk presses the arrow as a visitor does (a real press at its own rect)
    {
      const arrow = await page.evaluate(() => (window.__closeArrow && window.__closeArrow.shown ? window.__closeArrow.rect : null)).catch(() => null);
      if (arrow) {
        const ax = arrow.x + arrow.w / 2, ay = arrow.y + arrow.h / 2;
        await page.mouse.move(ax, ay); await page.mouse.down(); await wait(70); await page.mouse.up();
        note('press', { target: 'close-arrow', era: s.era, phase: s.phase, page: [Math.round(ax), Math.round(ay)], what: 'the Close\'s arrow down to the machine (the sky\'s rest → Daniel\'s CRT)' });
        for (let k = 0; k < 40; k++) { if (await page.evaluate(() => !!window.__closeMachine?.ended).catch(() => false)) break; await wait(500); }
        s = await probe(); continue;
      }
    }
    if (ONE_ERA && s.era !== startEraSeen) { note('era-done', { era: s.era, phase: s.phase, what: 'arrived in ' + s.era + ' from ' + startEraSeen + ' — one era walked' }); break; }
    // S227 — from 2026 there is no next era: the Close's own end (spine done) is the finish line, not the step cap
    // ⚑ S378 (UiB job 20 Part A) — the Close ends on the computer's panel's page: the piece takes the eye to the panel,
    // the walk presses it (`close-machine`), and the machine's page opens in the site viewer — the Restart page. Its
    // room returns and Start again (`m:era:*`, `m:again`) are forbidden above, so the walk never restarts or leaves.
    if (s.endingShowing) {
      note('era-done', { era: s.era, phase: s.phase, what: 'the Close reached the Restart page (the computer panel’s page in the site viewer); the walk stops here' }); break;
    }
    if (ONE_ERA && s.spine === 'done') { note('era-done', { era: s.era, phase: s.phase, what: 'the Close reached (spine done) — one era walked' }); break; }
    await takeCensus(s, i);

    /**
     * ⚑ ONLY A JUMPED RUN CAN GET HERE, and the walk stops rather than
     * describing the room it was dropped into. See BROKEN_JUMPS: everything
     * after this point would be a report about the flag, not the piece.
     */
    if (JUMP && s.roomDesync) {
      desyncRuns += 1;
      // ⚑ ~40 s. A real arrival is dark for a few seconds while the machine
      //   comes up, so this must outlast that and still fire long before the
      //   stall counter turns the same situation into a misleading STUCK.
      if (desyncRuns >= 25) {
        note('stop', {
          what: 'THE ROOM DID NOT FOLLOW: ' + s.roomDesync + '. `debugJump` moves the desktop ' +
            'and never the space, so this run is sitting in one room reading an era that is ' +
            'staged in another. Nothing measured past here would be about the piece. Walk to ' +
            'this era instead of jumping to it.',
          era: s.era, phase: s.phase, spine: s.spine
        });
        await page.screenshot({ path: join(SHOT_DIR, 'walk_room_desync.png') });
        break;
      }
      await wait(1500);
      s = await probe();
      continue;
    }
    desyncRuns = 0;

    const sig = stableOf(s);
    lastState = s;
    heldRun = s.phoneHeld ? heldRun + 1 : 0;   // S178: how many steps the phone has been in hand
    /**
     * ⚑ A BEAT THAT IS DELIBERATELY DOING NOTHING IS NOT A DEAD END (S103b).
     *
     * `stableOf` is the same screen regardless of what animates on it — exactly
     * right for remembering presses, and exactly wrong as the sole input to a
     * loop detector, because this piece HAS a beat with no controls that lasts
     * three and a half minutes. The ball is the one place the work asks nothing
     * of you: no rects, no canvas change the hash can see, and its captions on
     * the DOM. To this counter that was indistinguishable from a wall, and it
     * called the walk looping at 80 visits — about a minute short of the press
     * that ends the piece.
     *
     * So the count resets whenever the piece VISIBLY MOVES: the drawn screen or
     * the DOM caption strip differs from the step before. Audio is deliberately
     * NOT counted here — a looping bed plays forever and would disable the
     * backstop entirely. The stall cap still bounds the waiting either way; this
     * only stops the walker concluding "no way onward" about a beat that is
     * mid-sentence.
     */
    for (const d of (s.dropped || [])) {
      const k = d.surface + ':' + d.id + ' \u2014 ' + d.why;
      unaimed.set(k, (unaimed.get(k) || 0) + 1);
    }
    if (s.screenHash !== inertHash) { inertHash = s.screenHash; inertMarks.clear(); }
    const moving = screenOf(s) + '\u241F' + (s.domText || '');
    if (moving !== lastMoving) { lastMoving = moving; visits.set(sig, 0); }
    visits.set(sig, (visits.get(sig) || 0) + 1);
    // a pure backstop: the press cap already bounds this, so reaching it means
    // something is returning here without any press of ours being responsible
    if (visits.get(sig) > 80) {
      note('stop', {
        what: 'THE WALK IS LOOPING: this same screen has come round 80 times with every ' +
          'control on it pressed to its cap — there is no way onward from here',
        era: s.era, phase: s.phase, spine: s.spine
      });
      await page.screenshot({ path: join(SHOT_DIR, 'walk_looping.png') });
      break;
    }
    /**
     * ⚑ A SILENT SURFACE IS ANSWERED FIRST, and it has to be. The kit — Era 1's
     * booklet, and the whole spine of the era — is modal, fills the screen and
     * publishes nothing, while two OPTIONAL provotype icons stay drawn and
     * registered underneath it. A walker that simply takes the aimable control
     * reads the room as "two provotypes", presses them for a hundred steps and
     * never turns a page of the thing actually in front of it. Which is what
     * runs 4 through 8 did, and it is a fair description of how a person would
     * misread that screen too.
     */
    for (const name of s.silent) {
      const at = known.get(name);
      if (at) {
        const pt = await page.evaluate(({ lx, ly, VW, VH }) => {
          const root = window.__app.root;
          let cam = null; root.forEach((e) => { if (e.camera && e.enabled) cam = e; });
          const V = root.getPosition().constructor;
          const S = { w: 0.4, h: 0.3, x: 0, y: 1.08, z: 0 };
          const p = cam.camera.worldToScreen(
            new V(S.x + (lx / 512 - 0.5) * S.w, S.y - (ly / 384 - 0.5) * S.h, S.z));
          return p.z > 0 && p.x > 4 && p.y > 4 && p.x < VW - 4 && p.y < VH - 4 ? [p.x, p.y] : null;
        }, { lx: at[0], ly: at[1], VW: VIEW.width, VH: VIEW.height });
        if (pt) {
          const before = s;
          await doPress(pt);
          s = await probe();
          note('press', {
            target: name + ' (known control)', surface: name, logical: at,
            page: [Math.round(pt[0]), Math.round(pt[1])],
            era: s.era, phase: s.phase, spine: s.spine,
            ledgerDelta: s.ledCount - before.ledCount, changed: moved(before, s)
          });
          if (moved(before, s)) break;
          known.delete(name);   // it moved before and does not now: find it again
        }
      }
      note('silent-surface', {
        what: name + ' is live and owns no rect field at all — its button geometry lives ' +
          'inline in handleClick, so it must be found by sweeping',
        era: s.era, phase: s.phase, spine: s.spine
      });
      s = await sweep(s, name);
      break;
    }
    if (s.silent.length) continue;

    /**
     * ⚑ S426e (his 24 Nov: "there was no way to scroll through the messages") — THE SCROLL CHECK, once, while Bea's news lands in
     * the group (the Handset Window's column): the walker presses "▲ Earlier messages" (as a visitor does, on the window) until Bea's
     * first line is in the drawn list again (at most three presses), waits for a message to land under her (the bottom pill then
     * reads "▼ New messages", her place kept), and presses it back to the bottom. What it saw is noted (`scroll-check`) and goes in
     * the walk's JSON (`scrollCheck`).
     */
    if (s.era === 'e3' && scrollCheck.phase < 3) {
      const g = await page.evaluate(() => { const q = window.__graceQueue?.(); const p = q?.phone; return p ? { stage: p.stage, newsN: p.newsN, view: p.groupView, screen: p.screen } : null; }).catch(() => null);
      const up = s.targets.find((t) => t.id === 'mirror:scroll-up'), down = s.targets.find((t) => t.id === 'mirror:scroll-down');
      if (g && g.screen === 'group' && (g.stage === 'news' || g.stage === 'read' || g.stage === 'takeover')) {
        // as soon as Bea's first line has scrolled out of view (the card under it), so that more of the news lands while she looks back
        if (scrollCheck.phase === 0 && g.newsN >= 2 && g.newsN < 5 && up && !g.view.keys.includes('n0')) {
          scrollCheck.phase = 1;
          scrollCheck.before = g.view.keys;
        }
        if (scrollCheck.phase === 1) {
          if (g.view.keys.includes('n0') && g.view.userScrolled) { scrollCheck.phase = 2; scrollCheck.sawBeaFirst = true; scrollCheck.scrolled = g.view; scrollCheck.since = Date.now(); note('scroll-check', { what: `▲ pressed ${scrollCheck.ups}×: Bea's first line is in the drawn list (${g.view.keys.join(',')})`, era: s.era }); s = await probe(); continue; }
          // one ▲ at a time, the thread redrawn before it is read again (a second press on a stale view overshoots her first line)
          if (up && scrollCheck.ups < 6) { scrollCheck.ups++; stalls = 0; s = await press(up, s); await wait(900); s = await probe(); continue; }
          scrollCheck.phase = 3; scrollCheck.failed = 'Bea\'s first line not reached'; note('scroll-check', { what: 'FAILED: ' + scrollCheck.failed, era: s.era });
        }
        if (scrollCheck.phase === 2) {
          const waited = (Date.now() - scrollCheck.since) / 1000;
          if (down && (g.view.unseen > 0 || waited > 20)) {
            scrollCheck.newMessages = g.view.unseen; scrollCheck.keptPlace = g.view.keys.includes('n0');
            stalls = 0; s = await press(down, s); await wait(900);
            const a = await page.evaluate(() => window.__graceQueue?.()?.phone?.groupView ?? null).catch(() => null);
            scrollCheck.back = !!a && a.scrollBack === 0; scrollCheck.after = a?.keys ?? []; scrollCheck.phase = 3;
            note('scroll-check', { what: `"${g.view.unseen > 0 ? 'New messages' : 'Latest'}" pressed with ${g.view.unseen} new below (her place kept: ${scrollCheck.keptPlace}); back at the bottom: ${scrollCheck.back}`, era: s.era });
            continue;
          }
          await wait(1000); s = await probe(); continue;
        }
      }
    }

    /**
     * ⚑ S394 — THE LAMBY SET (UiB job 27 B3). The piece brings the set to the visitor: Lamby's line appears in view, then the
     * set comes before the eye and plays the tape, and waits there, held. A visitor who is not watching anything
     * else answers it, and so does the walker, before anything behind it (the set and the card are in front of everything):
     * Lamby's yes on the card; while the set is on its way or playing, it watches; once it has stopped, it presses the set's
     * body, which puts it back where it stands, paused where it was.
     * ⚑ S396 (UiB job 28 B6) — "Play it all": the tape now plays TO ITS END (about two minutes; v5's 1997 five and a half),
     * longer than any stall budget. While the held set plays and its own clock moves, the walker keeps watching without
     * spending its patience (a clock that stops counts as a stall as before); when it has ended it puts the set down. Each
     * tape's furthest second and whether it reached its end go in the notes (`tape`), so the walk proves the whole tape plays;
     * the probe (tools/s394-lamby-tv-probe.mjs) covers putting it down mid-tape and ▶ resuming.
     */
    if (s.tvSet && (s.tvSet.card || s.tvSet.held || s.tvSet.lifting)) {
      if (s.tvSet.held && s.tvSet.tape && s.tvSet.t !== null) {
        const w = tvWatch[s.tvSet.tape] ??= { furthest: 0, duration: s.tvSet.duration, ended: false, noted: false };
        if (s.tvSet.playing && s.tvSet.t > w.furthest + 0.05) { w.furthest = s.tvSet.t; stalls = 0; }   // the clock moves: patience kept
        if (s.tvSet.state === 'ended') { w.furthest = Math.max(w.furthest, s.tvSet.t); w.ended = true; }
        if (!s.tvSet.playing && !w.noted && (w.ended || w.furthest > 0)) {
          w.noted = true;
          note('tape', { tape: s.tvSet.tape, furthest: +w.furthest.toFixed(1), duration: w.duration, ended: w.ended, state: s.tvSet.state, era: s.era });
        }
      }
      // ⚑ S424 — 2016's offer has two answers (Bring it · Not now): `--heartwood` picks; a call (one answer) is answered yes
      const offer = s.tvSet.card && s.targets.some((t) => t.surface === 'tvcall' && t.id === 'lg-later@call');
      const mine = s.era === 'e4' ? HEDGE : HEARTWOOD;   // ⚑ S445 — 2026's offer (HEDGE™) has its own answer
      const answer = offer && mine === 'notnow' ? 'lg-later@call' : 'lg-take@call';
      const yes = s.tvSet.card ? s.targets.find((t) => t.surface === 'tvcall' && t.id === answer) : null;
      if (yes && offer && s.era === 'e4' && !hedgeNoted) {
        hedgeNoted = true;
        note('hedge', { what: `L's offer of Mum's course (HEDGE™ on LambyVision) answered: ${HEDGE === 'notnow' ? 'Not now' : 'Bring it'} — met at the catch-up's end`, words: s.tvSet.words ?? null, era: s.era, beat: s.bstate?.beat ?? null });
      }
      if (yes && offer && s.era !== 'e4' && !heartwoodNoted) {
        heartwoodNoted = true;
        // ⚑ S438 — where it came: after step 2, or at the first rest after the training (it had not come)
        const where = (s.ledList || []).includes('records:e3-job:family') ? 'after the training, at the board\'s rest (it had not come after step 2)' : 'after step 2 (the Mentor\'s message read, the board at rest)';
        note('heartwood', { what: `Lambient's offer of Heartwood answered: ${HEARTWOOD === 'notnow' ? 'Not now' : 'Bring it'} — met ${where}`, where, words: s.tvSet.words ?? null, era: s.era });
      }
      // ⚑ S424 — 2016's set arrives beside the monitor STOPPED on its label (▶ lit): the walker presses ▶ once (bring)
      const play = !s.tvSet.card && s.tvSet.held && !s.tvSet.playing && !s.tvSet.lifting && s.tvSet.state === 'leader' && (s.era === 'e4' ? HEDGE : HEARTWOOD) === 'bring'
        ? s.targets.find((t) => t.surface === 'tvset' && t.id.startsWith('tv-play@')) : null;
      const body = !play && !s.tvSet.card && s.tvSet.held && !s.tvSet.playing && !s.tvSet.lifting
        ? s.targets.find((t) => t.surface === 'tvset' && t.id.startsWith('tv-body@')) : null;
      const t = yes || play || body;
      if (t && (pressed.get(keyOf(sig, t)) || 0) < PRESS_CAP) {
        pressed.set(keyOf(sig, t), (pressed.get(keyOf(sig, t)) || 0) + 1);
        stalls = 0;
        s = await press(t, s);
        continue;
      }
      // ⚑ S396 — a tape playing in the hand is watched in ONE step: the walker waits on its clock until it stops (its end,
      //   or a stall of 20 s), noting at most once every 10 s, so two minutes of tape no longer spend ~60 steps of the walk
      if (s.tvSet.held && s.tvSet.playing && !s.tvSet.lifting && !s.tvSet.card && s.tvSet.t !== null) {
        const tape = s.tvSet.tape, w = tvWatch[tape];
        note('watching', { what: `the Lamby set is playing its ${tape} tape in the hand — watched to its end`, era: s.era, phase: s.phase, spine: s.spine });
        let lastT = s.tvSet.t, still = 0, lastNote = Date.now();
        const until = Date.now() + ((s.tvSet.duration ?? 180) + 60) * 1000;
        while (Date.now() < until) {
          await wait(2000);
          s = await probe();
          if (!s.tvSet || !s.tvSet.held || !s.tvSet.playing || s.tvSet.tape !== tape) break;
          if (s.tvSet.t > lastT + 0.05) { lastT = s.tvSet.t; still = 0; if (w) w.furthest = Math.max(w.furthest, lastT); }
          else if (++still >= 10) break;   // its clock has stood still for 20 s: a stall, handled as before
          if (Date.now() - lastNote >= 10000) { lastNote = Date.now(); note('watching', { what: `the ${tape} tape at ${lastT.toFixed(0)} s`, era: s.era, phase: s.phase, spine: s.spine }); }
        }
        stalls = 0;
        continue;
      }
      if (stalls < stallCap(s) + 40) {
        stalls += 1;
        if (stalls === 1 || stalls % 10 === 0) note('watching', { what: 'the Lamby set ' + (s.tvSet.card ? 'is being called (Lamby\'s line in view)' : s.tvSet.playing ? 'is playing its tape in the hand' : 'is coming close or going back') + ' — watching, not pressing past it', era: s.era, phase: s.phase, spine: s.spine });
        await wait(2000);
        s = await probe();
        continue;
      }
    }

    /**
     * ⚑ BEFORE CONCLUDING THERE IS NOTHING HERE, LOOK ROUND. This sits ahead of
     * the waiting-out branch on purpose: a screen whose every control has been
     * pressed to its cap is exactly the moment a person lifts their eyes off it,
     * and the old walker instead sat through its whole stall budget staring at a
     * spent screen — 160 of them in Era 4 — and then filed STUCK with the thing
     * it needed listed under "published but unreachable". The turn is tried
     * ONCE per control per coarse state, so a room with nothing in it cannot
     * become a merry-go-round; any real advance forgives that, like the press
     * caps, because the situation has genuinely changed.
     */
    if (!justTurned && headWorks && !s.driven) {
      /**
       * ⚑ "NOTHING HERE" INCLUDES "NOTHING NEW HERE", and Era 4 is why (the same
       * afternoon the monitor became pressable). A spent screen is the obvious
       * case; the one that actually stranded the walk is a screen that stays
       * pressable for ever. The browser has six tabs and an endless supply of
       * presses, so `pick` always returned something, the turn was never
       * considered, and the walker read the same five tabs round and round until
       * `GOING NOWHERE` fired at 45 presses — with the headset, and the whole
       * rest of the era, 37° to its left the entire time.
       *
       * A person who has read what is in front of them looks up. `sinceProgress`
       * is exactly that reading: presses that moved neither the era, the phase,
       * the spine, the queue nor the ledger. Twelve of them is well inside the
       * 45-press backstop, so the glance happens while there is still a walk left
       * to save — and `turnedFor` still allows only one turn per control per
       * coarse state, so this cannot become a swivel.
       */
      const nothingHere = spent(s, sig) || sinceProgress >= 12 ||
        !pick(s.targets, sig, seen, false);
      const want = nothingHere ? turnable(s, sig) : null;
      if (want && !turnedFor.has(keyOf(sig, want))) {
        turnedFor.add(keyOf(sig, want));
        s = await turnHead(want, s);
        // only a turn that FOUND something earns the grace step; a miss has
        // already been undone, so the walk should carry straight on
        justTurned = s.targets.some((t) => t.surface === want.surface && t.id === want.id);
        continue;
      }
    }

    /**
     * ⚑ WHEN THE SCREEN IS SPENT, WAIT — DO NOT KEEP PRESSING.
     * Era 2's desktop offers three optional icons and nothing else, while what
     * actually moves the era is Lamby's conduction, WHICH ARRIVES ON ITS OWN.
     * Once every control here has had its six presses there is nothing useful
     * left to do but let the machine finish talking, which is also exactly what
     * a person does. The wait ends the moment anything on screen changes.
     */
    if (spent(s, sig) && stalls < stallCap(s)) {
      stalls += 1;
      note('waiting-out', {
        what: 'every control on this screen has been pressed to its cap — waiting for the ' +
          'piece to speak rather than pressing spent controls',
        era: s.era, phase: s.phase, spine: s.spine
      });
      const was = pulseOf(s);
      await wait(5000);
      s = await probe();
      if (pulseOf(s) !== was) stalls = 0;
      continue;
    }
    /**
     * ⚑ DO NOT INTERRUPT THE MACHINE MID-SENTENCE. IRC's escalation is TIMED —
     * Rob types at thirteen characters a second with a three-and-a-half second
     * hold after each line — so it can be a full minute before the reply tray
     * appears. The walker had optional provotypes available the whole time and
     * so never once sat still to watch: it opened and closed them for seventy
     * presses while the conversation it was supposed to be having played out
     * unattended. Two probes a second apart tell a screen that is drawing
     * itself from a screen that is merely waiting, and a person watching text
     * type does not go and click something else.
     *
     * Bounded, because some screens animate forever (a caret, Lamby idling):
     * after `TALK_WAIT_MAX` consecutive holds the walker presses anyway.
     */
    // ⚑ S415 — transjesus.str's picture moves for as long as it is on (a stream): when its two presses are up, a person
    //   presses one; holding for the picture to stop would wait out the chat's own cap
    if (s.era === 'e4' && s.bstate?.stream && s.targets.some((t) => /^a4-(?:dance|stay)$/.test(t.id))) talkWaits = TALK_WAIT_MAX;
    if (!justWoke && talkWaits < TALK_WAIT_MAX) {
      const before = pulseOf(s);
      rememberParts(s);
      await wait(900);
      const now = await probe();
      const blinkOnly = onlyBlinked(s, now);
      rememberParts(now);
      if (pulseOf(now) !== before && !blinkOnly) {
        s = now;
        talkWaits += 1;
        if (talkWaits === 1 || talkWaits % 6 === 0) {
          note('listening', {
            what: 'the screen is still drawing itself — holding rather than clicking over it',
            era: s.era, phase: s.phase, spine: s.spine
          });
        }
        continue;
      }
      s = now;
    }
    talkWaits = 0;

    /**
     * ⚑ S417 (UiB job 34 Part A) — THE MENU, ONCE IN 2026. 2026's desktop has the Menu button every era's desktop has
     * (`start-menu`); the walk refuses it everywhere (the guided policy: a menu is not the way on), so this step opens it ONCE,
     * at the era's calmest moment — beat 1's two answers, where the story waits on her and nothing is timed — and closes it
     * with the same button. While it is open the director holds (browser.ts storyClock), so the answers must still be there,
     * live, when it closes. Recorded in the report (`menuCheck`).
     */
    if (!menuCheck.done && s.era === 'e4' && s.bstate?.step === 'acts' && s.bstate?.beat === 'week'
      && s.targets.some((x) => x.id === 'l-catchup') && s.targets.some((x) => x.id === 'start-menu')) {
      menuCheck.done = true;
      menuCheck.at = Date.now();
      let after = await press(s.targets.find((x) => x.id === 'start-menu'), s);
      await wait(900); after = await probe();
      menuCheck.items = after.targets.filter((x) => /^sm-/.test(x.id)).map((x) => x.id);
      menuCheck.opened = menuCheck.items.includes('sm-shut') && menuCheck.items.includes('sm-leave');
      menuCheck.beatHeld = after.bstate?.beat ?? null;
      await wait(1500);
      const again = after.targets.find((x) => x.id === 'start-menu');
      if (again) { after = await press(again, after); await wait(800); after = await probe(); }
      menuCheck.closed = !after.targets.some((x) => /^sm-/.test(x.id));
      menuCheck.answersBack = after.targets.some((x) => x.id === 'l-catchup');
      note('menu-check', { what: `2026's Menu: opened ${menuCheck.opened} (${menuCheck.items.length} items), closed ${menuCheck.closed}, answers back ${menuCheck.answersBack}`,
        era: after.era, phase: after.phase, spine: after.spine });
      s = after;
      continue;
    }

    let t = pick(s.targets, sig, seen, dismissWanted);
    /**
     * ⚑ THE GRACE LASTS UNTIL A CHOICE IS MADE, NOT UNTIL THE NEXT ITERATION —
     * and the difference is a whole failed run. Cleared at the top of the loop,
     * it was spent by the `listening` hold that fires whenever the screen is
     * still drawing itself, which in this era is every time the address bar's
     * cursor blinks. So the walker turned to the headset, held for 900 ms to
     * watch a caret, and turned away again without ever touching it. The grace
     * ends here, where the walker actually gets to choose something.
     */
    justTurned = false;
    dismissWanted = false;
    if (t) {
      stalls = 0;
      const wasAdvance = advanceOf(s);
      pressed.set(keyOf(sig, t), (pressed.get(keyOf(sig, t)) || 0) + 1);
      seen.set(t.id, (seen.get(t.id) || 0) + 1);
      justWoke = t.id === 'saver-wake';
      const after = await press(t, s);
      /**
       * ⚑ A PRESS THAT CHANGES NOTHING AT ALL — not one pixel, not one field —
       * did not reach anything, and the control is spent here immediately
       * rather than after twelve tries.
       *
       * This is not a nicety; it is the walker's only defence against a control
       * that the piece ADVERTISES AS LIVE BUT SWALLOWS. While a provotype is
       * modally open, `os.handleClick` delegates every click to it and returns —
       * yet the kit underneath goes on registering its NEXT rect, and IRC its
       * replies. Run 22 pressed that unreachable NEXT forty-five times. Note
       * the distinction from a quiet-looking but real press: selecting a chip
       * or turning a page moves the drawn pixels, so only a press that moves
       * literally nothing is judged inert.
       *
       * ⚑ AND "NOTHING AT ALL" MEANS ON EVERY CHANNEL — the pulse, not the OS
       * canvas alone (A-5.1). Era 4's opening is three presses on Maya's
       * laptop, whose entire visible effect is one line arriving on a screen
       * this hash did not cover; the first press was therefore judged inert on
       * the spot, marked never-again, and the era's own door went unopened for
       * two whole review rounds. The failure direction here is asymmetric and
       * worth naming: judging a live control inert STOPS the walk dead, while
       * judging an inert one live costs at most `PRESS_CAP` wasted presses on
       * one screen. Be generous, and let the cap do the bounding.
       */
      if (pulseOf(after) === pulseOf(s) && advanceOf(after) === advanceOf(s)) {
        inertMarks.add(inertKey(sig, t));
        dismissWanted = true;
        inert.push({ id: t.id, surface: t.surface, era: s.era, phase: s.phase });
        note('inert', {
          target: t.id, surface: t.surface, era: s.era, phase: s.phase, spine: s.spine,
          what: 'registered as live but the press changed nothing at all — most likely ' +
            'swallowed by a modal above it; not pressed again here'
        });
      }
      // a press that moved nothing is a finding, not a retry cue — but it may
      // still have moved something this probe cannot see (a chip selected, an
      // icon chosen), so the memory above is what keeps the walk moving on.
      // ⚑ S398 (job 29 A2/A3) — only a ritual that is asking for nothing is swept for: one that has published its
      //   buttons (the EULA's Read on, a page turned that this probe cannot see) is pressed through them, and the
      //   sweep's blind presses there were dead presses of the walker's own making
      s = (!moved(s, after) && s.ritualOpen && !after.targets.some((x) => /updateApp/.test(x.surface))) ? await sweep(after, null) : after;
      ritualWaits = 0;
      // ⚑ a real advance forgives every fruitless-press counter: the situation
      //   has genuinely changed, so nothing learned before it still applies.
      //   Deliberately NOT the ledger — see advanceOf.
      if (advanceOf(s) !== wasAdvance) { pressed.clear(); turnedFor.clear(); }
      const p = progressOf(s);
      /**
       * ⚑ A TURN IS FORGIVEN BY THE LEDGER, WHERE A PRESS IS NOT, and the
       * asymmetry is deliberate. `advanceOf` deliberately excludes the ledger
       * because the provotypes file a tag every time round and a press-cap that
       * trusted it could be farmed forever. Nothing can farm a TURN — it presses
       * nothing and files nothing — so the de-duplicator may safely use the
       * coarser "has anything at all happened" test.
       *
       * It has to. Era 4 sits at `e4|desktop|e4|board` from the update to the
       * Close, so under `advanceOf` alone the walker got ONE turn toward the
       * headset for the whole era — and the ball's hand-back is a second press
       * on that same headset, 41.6° away, with nothing else on screen. Measured:
       * `(press) era4-visor` published and off-screen for 155 consecutive steps
       * while the walk waited out a spent screen and then declared itself
       * looping, one turn short of the ending.
       */
      if (p !== progress) { progress = p; sinceProgress = 0; turnedFor.clear(); }
      else sinceProgress += 1;
      if (sinceProgress >= 45) {
        note('stop', {
          what: 'GOING NOWHERE: 45 presses without the era, phase, spine, queue mode or ' +
            'ledger changing once — the piece is responding, but nothing here leads onward',
          era: s.era, phase: s.phase, spine: s.spine, bstate: s.bstate
        });
        await page.screenshot({ path: join(SHOT_DIR, 'walk_nowhere.png') });
        break;
      }
    } else if (s.ritualOpen && !s.silent.length && ritualWaits < 10) {
      /**
       * ⚑ S398 (job 29 A2/A3) — THE UPDATE RITUAL BETWEEN ITS ASKS IS NOT A SURFACE WITHOUT RECTS. Since 2026-08-28 it
       * registers each button where it draws it (update.ts `hits`), and the harness collects them; while it installs
       * and restarts it asks nothing and registers nothing, on purpose ("they are not asks"), and goes on by itself.
       * The walk used to call that "publishing no hit rects" and sweep a grid of presses over it — every one of them
       * dead, and the report then listed the ritual among the surfaces that own no rects. Now it waits, as a visitor
       * watching an install does; only a ritual still silent after ten waits (30 s) is swept, as before.
       */
      ritualWaits += 1;
      note('ritual-quiet', {
        what: 'the update ritual is installing or restarting: it asks nothing until it asks again — waiting (' + ritualWaits + '/10)',
        era: s.era, phase: s.phase, spine: s.spine
      });
      await wait(3000);
      s = await probe();
    } else if (s.ritualOpen || s.silent.length) {
      // something owns the screen and registered nothing to press: find it
      note('silent-surface', {
        what: 'live and publishing no hit rects: ' +
          (s.silent.join(', ') || 'the update ritual') + ' — sweeping for its controls',
        era: s.era, phase: s.phase, spine: s.spine
      });
      s = await sweep(s, null);
    } else if (s.moves.length) {
      const m = s.moves[0];
      const before = s;
      await doPress(m.pt);
      s = await probe();
      note('move', {
        target: m.id, surface: 'marker', page: [Math.round(m.pt[0]), Math.round(m.pt[1])],
        era: s.era, phase: s.phase, spine: s.spine, changed: moved(before, s)
      });
    } else if (stalls === 2) {
      /**
       * ⚑ SOMETIMES THE WHOLE SCREEN IS THE BUTTON, and no rect will ever say
       * so. Era 2 opens in a stage the code calls `silence` — "nothing speaks,
       * not even the era-status toast; the monitor holds only the waiting line
       * until pressed" — and ANY press on the dark glass advances it, so it
       * deliberately registers nothing. Run 9 sat in front of it for fifty-six
       * seconds reporting "nothing to press" at a screen that was pressable
       * everywhere. A sweep is the only honest way to tell that apart from a
       * genuine dead end, so after a couple of patient waits, sweep.
       */
      note('silent-screen', {
        what: 'nothing registered anywhere and nothing has moved — sweeping the canvas ' +
          'in case the screen itself is the control',
        era: s.era, phase: s.phase, spine: s.spine
      });
      stalls += 1;
      s = await sweep(s, null);
    } else {
      stalls += 1;
      note('idle', {
        what: 'waiting — ' + s.rawOsHits + ' hit rect' + (s.rawOsHits === 1 ? '' : 's') +
          ' registered, ' + s.targets.length + ' aimable, ' + s.dropped.length + ' unaimable, ' +
          s.moves.length + ' markers',
        era: s.era, phase: s.phase, spine: s.spine, qMode: s.qMode,
        dropped: s.dropped,
        offered: s.targets.map((t) => t.surface + ':' + t.id),
        surfaces: s.surfaces,
        waited: stalls + '/' + stallCap(s),
        audio: s.audio.playing ? s.audio.now : ''
      });
      if (stalls >= stallCap(s)) {
        note('stop', {
          what: s.dropped.length
            ? 'STUCK. ' + s.dropped.length + ' hit rect' + (s.dropped.length === 1 ? ' is' : 's are') +
              ' registered and none can be aimed at' +
              (s.dropped.every((d) => d.why === 'behind the camera')
                ? ' — but every one of them is BEHIND THE CAMERA, i.e. on a surface in a room ' +
                  'the player has already left, which is expected rather than wrong. The real ' +
                  'finding is that this era offers nothing in front of you: '
                : ' — ') +
              s.dropped.map((d) => d.id + ' (' + d.surface + ', ' + d.why + ')').join('; ')
            : 'STUCK, AND THERE IS NOTHING TO PRESS: ' + s.rawOsHits +
              ' hit rects registered, ' + s.moves.length + ' markers, nothing else offered',
          era: s.era, phase: s.phase, spine: s.spine, dropped: s.dropped
        });
        await page.screenshot({ path: join(SHOT_DIR, 'walk_stuck.png') });
        break;
      }
      await wait(4000);
      const before = pulseOf(s);
      s = await probe();
      /**
       * ⚑ A SCREEN THAT IS STILL CHANGING IS NOT A STALL, and Era 4 is why.
       * L speaks, and her chips exist ONLY while the voice is `waiting` — so the
       * era legitimately offers nothing to press for ten or fifteen seconds at a
       * time, several times over. Run 11 called that a dead end and reported an
       * era with no way onward, when what it had actually found was somebody
       * talking. Comparing the drawn pixels rather than the whole signature
       * means any movement at all — a caption arriving, a picture easing —
       * resets the patience, and only a genuinely FROZEN screen runs it out.
       *
       * ⚑ AND "MOVEMENT" NOW INCLUDES THE TWO CHANNELS THIS TEST COULD NOT SEE
       * (A-5.3): the ball's DOM captions and any clip in the air. The pixels
       * alone were not enough — the ball's three and a half minutes move no
       * canvas at all, so the old test read the piece's one respite as a frozen
       * screen and abandoned the run in the middle of it.
       */
      if (pulseOf(s) !== before) stalls = 0;
    }
  }

  const final = await probe();
  if (process.argv.includes('--lambient-log')) writeFileSync(join(OUT_DIR, 'LAMBIENT_LOG.json'), JSON.stringify(await page.evaluate(() => window.__lambientAudit ?? []), null, 2));
  note('end', { what: 'walk finished', era: final.era, phase: final.phase, spine: final.spine });
  await page.screenshot({ path: join(SHOT_DIR, 'walk_end.png') });
  // `--your-file <dir>`: at the Close, open Esc → Your file and photograph every scroll of it (article evidence, F-EXH-2)
  const YOUR_FILE = flag('your-file', '');
  if (YOUR_FILE && final.spine === 'done') {
    const dir = join(ROOT, YOUR_FILE); mkdirSync(dir, { recursive: true });
    const label = JSON.parse(readFileSync(join(ROOT, 'data/strings/gameMenu.json'), 'utf8')).yourFile;
    await page.keyboard.press('Escape'); await wait(600);
    for (const b of await page.$$('#reinterp-game-menu button')) if ((await b.evaluate((e) => e.textContent)) === label) { await b.click(); break; }
    await wait(800);
    // the review readouts (debug panel, its era pill, the motion diagnostic) are not part of what a visitor sees
    await page.evaluate(() => { for (const e of document.querySelectorAll('body > *')) if (e.id === 'motion-diagnostic' || getComputedStyle(e).zIndex === '9999') e.style.display = 'none'; });
    writeFileSync(join(dir, 'your_file.txt'), await page.$eval('#reinterp-game-menu', (e) => e.innerText));
    for (let i = 0; i < 12; i++) {
      await page.screenshot({ path: join(dir, `your_file_${String(i + 1).padStart(2, '0')}.png`) });
      const moved = await page.$eval('#reinterp-game-menu', (m) => {
        const box = [m, ...m.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 4 && getComputedStyle(e).overflowY !== 'visible');
        if (!box) return false; const was = box.scrollTop; box.scrollTop += box.clientHeight * 0.85; return box.scrollTop > was;
      });
      if (!moved) break; await wait(400);
    }
    console.log('your file: photographed into ' + YOUR_FILE);
  }

  // ── the deliverable ──
  /**
   * ⚑ LOCAL DATE, NOT UTC (2026-09-05). `toISOString()` is UTC, and for the two
   * hours a day when the author's clock is a day ahead of it, this stamped
   * YESTERDAY — which meant a run made on the 5th wrote itself over the report
   * from the 4th instead of beside it. That has now happened to the same file
   * twice: once to a `--max 12` gate test, and once to a full traversal. Both
   * times the file that was overwritten was the ONLY evidence that this piece
   * can be played to its end.
   *
   * A report is named for the day the person ran it, because that is the day
   * they will look for it under.
   */
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
    + (JUMP ? '_JUMPED_' + JUMP : '') + (MIN_TABS !== null ? '_MIN' + MIN_TABS : '') + (FROM_ERA > 1 ? '_FROM_e' + FROM_ERA : '') + (CUT ? '_' + CUT.toUpperCase() : '') + (GUIDED_WALK ? '_GUIDED' : '') + (HOME_DOOR ? '_ENTRANCE_HOME' : '') + (false ? '_ENTRANCE_RESTORE' : '') + (ONE_ERA ? '_ONE_ERA' : '');
  const presses = log.filter((l) => l.kind === 'press' || l.kind === 'sweep-hit' || l.kind === 'move');
  const dead = presses.filter((p) => p.changed === false);
  const silentFound = [...new Set(log.filter((l) => l.kind === 'silent-surface')
    .map((l) => String(l.what).split(' is live')[0]))];
  const sweptAt = {};
  for (const l of log)
    if (l.kind === 'sweep-hit' && l.target) {
      const n = String(l.target).replace('(swept) ', '');
      if (!sweptAt[n]) sweptAt[n] = l.logical;
    }

  {
    // ⚑ S221 — the text census report (docs/reinterp/TEXT_CENSUS_<stamp>.md)
    const rows = [...census.values()];
    // a screen that grows (a chat filling, a page typing out) is many entries; keep the largest of each prefix family
    //   … and a screen that changes in place (a record filling, a choice lit) is one screen: grouped by era, canvas and its
    //   opening words (its title, in practice), the fullest version kept, with how many variants it had
    const fam = new Map();
    for (const r of rows) {
      const k = r.era + '|' + r.size + '|' + r.text.slice(0, 48);
      const f = fam.get(k);
      if (!f) fam.set(k, { ...r, variants: 1 });
      else { f.variants++; if (r.words > f.words) Object.assign(f, { ...r, variants: f.variants }); }
    }
    const keep = [...fam.values()];
    const byEra = {};
    for (const r of keep) { const e = (byEra[r.era] ??= { screens: 0, words: 0, max: 0 }); e.screens++; e.words += r.words; e.max = Math.max(e.max, r.words); }
    const top = [...keep].sort((a, b) => b.words - a.words).slice(0, 40);
    let cm = 'STATUS: live\n\n# Text census — ' + stamp + '\n\n';
    cm += '*Made by tools/walk.mjs (S221, W1-B1/B2). Every distinct screen of canvas text the walk saw, counted in words. ';
    cm += 'Canvas text only (the pixel games and the DOM chrome are not counted). A screen that fills up over time is counted at its fullest.*\n\n';
    cm += '## Per era\n\n| era | distinct screens | words in all | heaviest screen |\n|---|---|---|---|\n';
    for (const [e, v] of Object.entries(byEra)) cm += `| ${e} | ${v.screens} | ${v.words} | ${v.max} |\n`;
    cm += '\n## The 40 heaviest screens\n\n';
    for (const r of top) { const [cw, ch] = r.size.split('x').map(Number); cm += `### ${r.words} words · ${r.era} · ${r.phase} · canvas ${r.size} · step ${r.step}${r.variants > 1 ? ' · ' + r.variants + ' variants' : ''}${ch >= 2 * cw ? ' · ⚑ ATLAS: several panels on one canvas, one shown at a time' : ''}\n\n> ${r.text.slice(0, 900).replace(/\n/g, ' ')}${r.text.length > 900 ? ' …' : ''}\n\n`; }
    writeFileSync(join(OUT_DIR, 'TEXT_CENSUS_' + stamp + '.md'), cm);
    writeFileSync(join(OUT_DIR, 'TEXT_CENSUS_' + stamp + '.json'), JSON.stringify(keep, null, 1));
  }

  // ⚑ S401 (job 29 D2) — the person's file on each era's screen: every change the faces showed (count, lit), from the page
  const fileItems = await page.evaluate(() => window.__fileItems?.() ?? null).catch(() => null);
  if (fileItems) {
    const per = {};
    for (const f of fileItems) { const e = (per[f.era] ??= { changes: 0, lit: 0, from: f.count, to: f.count }); e.changes++; if (f.lit) e.lit++; e.to = f.count; }
    console.log('  file on the screen (S401): ' + (Object.entries(per).map(([e, v]) => `${e} ${v.from}→${v.to} (${v.changes} changes, ${v.lit} lit)`).join(' · ') || 'no change seen'));
  }
  // ⚑ S404 — the watched lines: where each was met (or that it never was)
  for (const [key] of WATCH) console.log(`  line met (S404): ${key} — ` + (watched[key]?.map((x) => `step ${x.step} ${x.era}/${x.phase} canvas ${x.size}`).join(' · ') || 'NOT MET'));
  // ⚑ S415 — 2026, beat by beat: the acts' own beat log and the Close's stages (page clock), mapped to the walk's wall clock
  const beatClock = await page.evaluate(() => ({ now: performance.now(), wall: Date.now(), beats: window.__os?.e4?.browser?.acts?.beatLog ?? [],
    close: window.__closeLog ?? [] })).catch(() => null);
  if (stillFrom !== null && Date.now() - stillFrom > 20000) still.push({ from: stillFrom, to: Date.now(), seconds: +((Date.now() - stillFrom) / 1000).toFixed(1), beat: stillBeat, pressable: stillPress });
  const wakeStep = log.find((e) => e.kind === 'press' && e.target === 'e4-touch');
  const beatRows = [];
  if (beatClock && wakeStep) {
    const off = beatClock.wall - beatClock.now;   // page ms → wall ms
    const rows = [{ beat: 'wake (Press to wake the screen)', at: wakeStep.t }];
    for (const b of beatClock.beats) if (b.beat) rows.push({ beat: b.beat, at: b.at * 1000 + off });
    for (const c of beatClock.close) rows.push({ beat: 'close:' + c.stage, at: c.at * 1000 + off });
    rows.sort((a, b) => a.at - b.at);
    const firstCard = rows.find((r) => r.beat === 'close:message');
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i], next = rows[i + 1];
      beatRows.push({ beat: r.beat, fromWake: +((r.at - wakeStep.t) / 1000).toFixed(1), lasts: next ? +((next.at - r.at) / 1000).toFixed(1) : null });
      if (r === firstCard) break;
    }
  }
  writeFileSync(join(OUT_DIR, 'WALK_' + stamp + '.json'), JSON.stringify({
    beats2026: beatRows, still2026: still.map((x) => ({ ...x, fromWake: wakeStep ? +((x.from - wakeStep.t) / 1000).toFixed(1) : null })),
    fileItems,
    watched,
    when: new Date().toISOString(), port: PORT, viewport: VIEW,
    jumpedTo: JUMP || null,
    setupEntrance: SETUP,
    isReachabilityProof: !SETUP && !JUMP && FROM_ERA <= 1 && !formOfferProbe,
    reviewBoot: formOfferProbe ? 1 : null,
    walkPolicy: GUIDED_WALK ? 'guided' : 'explore',
    door: DOOR,   // ⚑ S414 — Act III's door this walk took (--door vr|here)
    heartwood: HEARTWOOD,
    hedge: HEDGE,   // ⚑ S445 — 2026's offer of Mum's course, as this walk answered it (--hedge bring|notnow)   // ⚑ S424 — 2016's offer of Heartwood, as this walk answered it (--heartwood bring|notnow)
    forward: FORWARD, kit: KIT,   // ⚑ S426 — her forward in the group (--forward yes|no) and the one kit choice (--kit down|approve)
    scrollCheck,   // ⚑ S426e — ▲ during Bea's news until her first line is drawn, then "▼ New messages" back to the bottom
    menuCheck,   // ⚑ S417 — 2026's Menu, opened once at beat 1's answers and closed
    steps: log.length, presses: presses.length, turns,
    reachedEra: final.era, spine: final.spine,
    ledger: final.ledger, console: noise, log
  }, null, 1));

  /**
   * ⚑ MINUTES PER ERA, because that is the complaint. "Era 4 takes too long" is
   * about TIME, and until now this report led with presses — a count of
   * interaction, which the ball (three and a half minutes, no presses) does not
   * even appear in. Wall-clock is read off the log's own timestamps, per era.
   *
   * ⚑ AND THE TOOL'S OWN TIME IS SHOWN, NOT HIDDEN. Every press settles for
   * 1.2 s, every listening hold is 0.9 s, a turn ~0.5 s per arrow — none of
   * which a player pays. The overhead column is that sum; the piece column is
   * wall minus overhead. It is an estimate: the settle also covers time the
   * piece genuinely spends animating, so the piece column errs LOW. The ranking
   * between eras is robust to that; the absolute minutes are not, and nobody
   * should quote them to a second.
   *
   * ⚑ WAITING IS NOT OVERHEAD. The first version of this counted `waiting-out`
   * and `idle` as tool time and subtracted them — which subtracted THE BALL,
   * because the walker waits precisely when the piece is running a clock of
   * its own. Era 4 came out at 2.9 minutes, shorter than Era 2. It is 5.3. The
   * walker waits because a player would be waiting; that time is the piece's.
   *
   * ⚑ AND AN ERA'S CLOCK STOPS AT `spine: done`. After the Close the walker
   * sits through eighty rounds of a spent screen before it declares itself
   * looping — nearly seven minutes that belong to the tool's stopping rule,
   * not to the work. Nothing after the last spine step is counted.
   */
  const OVERHEAD = { press: 1.2, 'sweep-hit': 0.28, move: 1.2, listening: 0.9,
    turn: 0.5, 'turn-miss': 1.0 };
  const eras = [];
  let ended = false;
  for (const l of log) {
    if (!l.era || ended) continue;
    if (l.spine === 'done') ended = true;   // this line counts; nothing after it
    let e = eras[eras.length - 1];
    if (!e || e.era !== l.era) { e = { era: l.era, from: l.t, to: l.t, presses: 0, steps: 0, overhead: 0 }; eras.push(e); }
    e.to = l.t; e.steps += 1;
    if (l.kind === 'press' || l.kind === 'sweep-hit' || l.kind === 'move') e.presses += 1;
    e.overhead += OVERHEAD[l.kind] || 0;
  }
  const mm = (sec) => (sec / 60).toFixed(1);
  const eraTable = eras.length ? [
    '| era | wall | tool overhead | ≈ piece | presses | steps |',
    '|---|---|---|---|---|---|',
    ...eras.map((e) => {
      const wall = (e.to - e.from) / 1000;
      return '| `' + e.era + '` | ' + mm(wall) + ' min | ' + mm(e.overhead) + ' min | **' +
        mm(Math.max(0, wall - e.overhead)) + ' min** | ' + e.presses + ' | ' + e.steps + ' |';
    })
  ] : ['- no era boundaries recorded'];

  const md = [
    'STATUS: live', '',
    '# THE WALK — ' + stamp, '',
    ...(MIN_TABS !== null ? [
      '> ⚑ **MINIMUM-PATH RUN (`--min-tabs ' + MIN_TABS + '`).** In Era 4\'s browser stage the walker opened',
      '> the first ' + MIN_TABS + ' tab' + (MIN_TABS === 1 ? '' : 's') + ' the row offered and then left for the headset — Sérgio\'s definition of the',
      '> minimum player, 2026-09-11: *"opens two, then wears."* Every other era is walked exhaustively,',
      '> as always, so the eras stay comparable. Read beside the same day\'s exhaustive walk.', ''
    ] : []),
    ...(GUIDED_WALK ? ['*Walk policy: guided. Optional doors are verified separately; use --explore for an exhaustive audit. This differs from older exploratory press counts.*', ''] : []),
    ...(menuCheck.done ? [`*2026's Menu (S417): opened ${menuCheck.opened} with ${menuCheck.items.length} items, held at beat "${menuCheck.beatHeld}", closed ${menuCheck.closed}, answers back ${menuCheck.answersBack}.*`, ''] : []),
    ...(beatRows.length ? ['## 2026, BEAT BY BEAT (S415)', '',
      '*From "Press to wake the screen" to the Close\'s first card, on the page\'s own clock (the acts\' beat log and the Close\'s',
      'stages). `lasts` runs to the next row.*', '',
      '| beat | s from wake | lasts (s) |', '|---|---|---|',
      ...beatRows.map((r) => '| `' + r.beat + '` | ' + r.fromWake + ' | ' + (r.lasts ?? '—') + ' |'), '',
      '**Still stretches over 20 s** (nothing on the screens changed and the camera did not move):', '',
      ...(still.length ? still.map((x) => '- ' + x.seconds + ' s at `' + x.beat + '` (from ' + (wakeStep ? ((x.from - wakeStep.t) / 1000).toFixed(0) : '?') + ' s after the wake) — ' + (x.pressable ? 'something was pressable' : '**nothing pressable**')) : ['- none']), ''] : []),
    '## MINUTES PER ERA', '',
    '*Wall-clock from the log\'s own timestamps, each era counted to its last step and the piece',
    'counted to `spine: done`. The tool\'s press settles and holds are summed and shown; the piece',
    'column is wall minus that, and it errs low. Time the walker spent WAITING is the piece\'s — it',
    'waits when a player would. Trust the ranking, not the seconds.*', '',
    ...eraTable, '',
    JUMP
      ? '> ⚑ **DIAGNOSTIC RUN, NOT A REACHABILITY PROOF.** This walk began with\n' +
        '> `debugJump("' + JUMP + '")` and therefore says NOTHING about whether a player can\n' +
        '> reach that beat by playing. Everything after the jump is ordinary clicking, but\n' +
        '> the way in was the very crutch this tool exists to do without. Only an unjumped\n' +
        '> run is evidence.\n'
      : '*Generated by `tools/walk.mjs`: click-only from the entrance. No `?era=`, no debug jump,\n' +
        'no `debugBeat`, no `__requestMove`. `&debug=1` is used to READ probes and never to press.*',
    '',
    '**Reached** `' + (final.era || '—') + '` · spine `' + (final.spine || '—') + '` · ' +
    '**' + presses.length + ' presses** over ' + log.length + ' steps · ' +
    dead.length + ' press' + (dead.length === 1 ? '' : 'es') + ' changed nothing', '',
    '## THE PATH', '',
    // ⚑ the ledger column names what was FILED, not just how many. A count can
    //   say a press mattered; only the name can say WHICH beat completed, and
    //   `laptop:read` is how Era 4's opening proves itself.
    '| # | control | surface | on surface | on screen | era | phase | filed |',
    '|---|---|---|---|---|---|---|---|',
    ...presses.map((p) => '| ' + p.step + ' | `' + p.target + '` | ' + (p.surface || '') + ' | ' +
      (Array.isArray(p.logical) ? p.logical.join(', ') : p.logical ? JSON.stringify(p.logical) : '—') + ' | ' + (Array.isArray(p.page) ? p.page.join(', ') : '—') + ' | ' +
      (p.era || '') + ' | ' + (p.phase || '') + ' | ' +
      ((p.ledgerNew && p.ledgerNew.length)
        ? '`' + p.ledgerNew.join('` `') + '`'
        : (p.ledgerDelta > 0 ? '+' + p.ledgerDelta : '')) + ' |'),
    '',
    '## WHAT THE LEDGER HOLDS AT THE END', '',
    '*Every entry filed over the run, in the order the ledger keeps them. This is the record the',
    'piece itself would show, and it is the honest answer to "did that beat actually happen".*', '',
    final.ledList.length
      ? final.ledList.map((e) => '- `' + e + '`').join('\n')
      : '- empty',
    '',
    '## THE LAMBY TAPES (S396: played to their end in the hand)', '',
    (log.filter((n) => n.kind === 'tape').length
      ? log.filter((n) => n.kind === 'tape').map((n) => `- ${n.tape} (${n.era}): played to ${n.furthest} s of ${n.duration} s — ${n.ended ? 'TO ITS END' : '⚑ NOT to its end (' + n.state + ')'}`).join('\n')
      : '- no tape was held'), '',
    '## WHAT WAS HEARD, IN ORDER', '',
    '⚑ S141 — every clip `play()`ed during the walk, in order (repeats collapsed). A cue that is on',
    'disk and registered but absent here is not wired; a beat with no cue near it is silent.', '',
    (final.audio && final.audio.names && final.audio.names.length
      ? final.audio.names.map((n, i) => `${i + 1}. \`${n}\``).join('\n')
      : '_nothing was played_'), '',
    '## THE HEAD TURNS', '',
    '*This walker turns, with the arrow keys — the same 6°-of-yaw look-in-place a player has, never',
    '`__camFree`. So a control off the seat bearing is no longer reported as unreachable without',
    'the walker first doing the one thing this piece asks of a body. A turn that found nothing is',
    'undone, so the view never drifts.*', '',
    turns.length
      ? ['| toward | surface | turn | distance | was rejected as | found it |',
         '|---|---|---|---|---|---|',
         ...turns.map((t) => '| `' + t.id + '` | ' + t.surface + ' | ' +
           t.yaw + '° yaw, ' + t.pitch + '° pitch | ' + t.dist + ' m | ' + t.was + ' | ' +
           (t.got ? '**yes**' : 'no') + ' |')].join('\n')
      : '- none were needed: nothing was ever rejected for being off-axis',
    '',
    '## ⚑ PUBLISHED BUT UNREACHABLE — what could not be aimed at, and why', '',
    '*A control the piece registers and the walker cannot reach from the seat. This is not the',
    'tool failing to find it: the rect was found, projected, and landed outside the frame or',
    'behind the camera. ⚑ Since 2026-09-11 it is also not the tool failing to LOOK at it: anything',
    'within ' + TURN_YAW_MAX + '° of the facing is turned toward before it is written off, so a line here means a',
    'player could not press it either by staring OR by turning. A control beyond that cap is in',
    'another room, and appearing here is expected rather than wrong.*', '',
    ...(unaimed.size === 0 ? ['- none.'] :
      [...unaimed.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30)
        .map(([k, n]) => '- `' + k + '` — ' + n + ' step(s)')),
    '',
    '## PRESSES WITH NO OBSERVABLE EFFECT', '',
    '*Not the same as a dead control.* This walk can see the era, the phase, the spine step, the',
    'queue mode, the ledger size and the set of live controls — so a press that only changes',
    'something DRAWN (a profile chip selected, a page turned inside a modal) reads as "nothing"',
    'here even though it worked. Read this list as a place to look, not as a defect list.', '',
    dead.length
      ? dead.map((p) => '- step ' + p.step + ': `' + p.target + '` on ' + p.surface).join('\n')
      : '- none: every press moved something this walk can see',
    '',
    '## CONTROLS PUBLISHED AS LIVE THAT DID NOTHING', '',
    '*Pressed, and not one pixel or field changed.* The usual cause is a modal above them: while',
    'a provotype is open `os.handleClick` delegates every click to it and returns, yet the kit',
    'underneath goes on registering its NEXT rect and IRC its replies. Those controls are',
    'advertised as reachable while being physically unreachable — the same class as a button',
    'drawn where nothing can press it.', '',
    inert.length
      ? [...new Map(inert.map((d) => [d.surface + ':' + d.id, d])).values()]
        .map((d) => '- `' + d.id + '` on ' + d.surface + ' (' + d.era + '/' + d.phase + ')').join('\n')
      : '- none: every published control did something',
    '',
    '## SURFACES THAT OWN NO HIT RECTS AT ALL', '',
    '*Structural, not a snapshot.* These own the screen while open and hold no rect field of any',
    'kind — their button geometry is computed a second time inside `handleClick`, so the numbers',
    'exist twice and nothing can check the copies agree. `kit`\'s two copies had already drifted by',
    '40 px. A surface that is merely EMPTY right now (Caleb between beats, L while she speaks) is',
    'not listed here — that is the piece working, and an earlier version of this report wrongly',
    'conflated the two. The walker finds these by sweeping; the coordinate it found is below.', '',
    silentFound.length
      ? silentFound.map((n) => '- `' + n + '`' +
        (sweptAt[n] ? ' — its control was at ' + sweptAt[n].join(', ') + ' on the OS canvas' : '')).join('\n')
      : '- none encountered',
    '',
    '## CONSOLE', '',
    noise.length ? noise.map((c) => '- `' + c + '`').join('\n') : '- clean',
    '',
    '## STOPPED BECAUSE', '',
    log.filter((l) => l.kind === 'stop' || l.kind === 'era-done')
      .map((l) => '- ' + l.what + ' (at `' + l.era + '` / `' + l.phase + '`' + (l.spine ? ' / `' + l.spine + '`' : '') + ')').join('\n')
      || '- ran to the step limit without stopping'
  ].join('\n');
  writeFileSync(join(OUT_DIR, 'WALK_' + stamp + '.md'), md + '\n');

  if (FLOW) { await FLOW.flush(); await FLOW.close(); console.log('flow samples written to ' + FLOW_DIR); }
  console.log('\nwrote ' + (SETUP || FROM_ERA > 1 || HOME_DOOR || ONE_ERA ? 'out/walks' : 'docs/reinterp') + '/WALK_' + stamp + '.{json,md} — ' +
    presses.length + ' presses, reached ' + final.era);
  await browser.close();

  /**
   * ⚑ `--require-close` — THE REGRESSION GATE (S103d), and it deliberately
   * asserts ONE thing.
   *
   * A scheduled run on a shared cloud machine cannot honestly assert timing:
   * this piece has beats measured in minutes, rendered through swiftshader on
   * contended hardware, and a check that failed on drift would cry wolf until
   * somebody disabled it. What such a machine CAN answer is the question this
   * project keeps getting wrong and cannot see: **is the ending still
   * reachable by pressing things?**
   *
   * `spine: done` is the honest signal — it is set only through the conductor's
   * `onClose()`, which only the Close's own restart can reach. Nothing else in
   * the piece can fake it.
   */
  if (ONE_ERA) {
    const startE = log.find((l) => l.era)?.era;
    if (final.spine === 'done' || (startE && final.era !== startE)) {
      console.log('✓ one era: walked from ' + startE + ' to ' + (final.spine === 'done' ? 'the Close' : final.era) + '.');
    } else {
      console.error('\n⚑ ONE-ERA REGRESSION: the walk did not leave ' + startE + ' after ' + presses.length + ' presses. Read STOPPED BECAUSE.\n');
      process.exit(1);
    }
  } else if (flag('require-close') !== undefined || process.argv.includes('--require-close')) {
    if (final.spine === 'done' && final.endingShowing) {
      console.log('✓ reachability: the walk reached the Close (spine: done), the Restart page showing (the computer panel’s page in the site viewer).');
    } else {
      console.error(
        '\n⚑ REACHABILITY REGRESSION: the walk did NOT reach the Close.\n' +
        '  final era ' + final.era + ' / spine ' + final.spine + ' after ' +
        presses.length + ' presses.\n' +
        '  Read the report\'s "PUBLISHED BUT UNREACHABLE" section first — it names\n' +
        '  every control the piece registered that could not be aimed at, and why.\n');
      process.exit(1);
    }
  }
}

main().catch((e) => { console.error('walk failed:', e); process.exit(1); });
