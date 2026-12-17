import { attachPrintToBox } from '../room/calendarPage';
import { buildE4Room } from '../room/e4Room';
import { xrAccessAllowed } from '../frame/xrAccess';
import { runtimeQuery, festivalEdition } from '../edition';
import { tapePlayerBus } from '../desktop/apps/tapePlayer';
import { requestFullscreenSoft, reenterFullscreenIfMarked } from '../frame/fullscreen';
import { restartVisit } from '../frame/restart';
import { buildRoomSpecks } from '../room/specks';
import { reducedMotion } from '../state/motion';
import { startSetup } from '../desktop/setup/setup';
/**
 * Engine — one room, two facings (PRODUCTION_SCRIPT v0.3 Part I; room per
 * ERA1_LOGIC v1 §4). The monitor at the desk carries the desktop OS; behind
 * the player, the back-of-house carries the witness repository wall.
 * Browser: drag anywhere off the monitor to look around — fully free, 360°;
 * the ⟲ control / F2 is an assist that swings you around. Crossing to the
 * witness hemisphere does the filing bookkeeping however you got there.
 * On the witness side every control is dead (cursor: not-allowed).
 * Units are meters; the monitor screen is centered at the origin.
 */
import { PRAYER_AT, PRAYER_LEN } from '../desktop/apps/kit';
import type { GameKey } from '../games/types';
import lexStrings from '../../data/strings/lexicon.json';
import closeMessage from '../../data/strings/close_message.json';
import closeSkyStrings from '../../data/strings/close_sky.json';
import * as pc from 'playcanvas';
import { DesktopOS } from '../desktop/os';
import { WitnessCanvas } from '../witness/intake';
import { ledger, ledgerGeneration } from '../state/ledger';
import { gameMenuBus } from '../state/gameMenuBus';
import { ERA1_CANVAS } from '../desktop/theme/era1';
import { setLargeTextProbe } from '../desktop/theme/fonts';
import { mountXrGlass, deskTop } from '../room/xrGlass';
import { buildEra1Room } from '../room/era1room';
import { preloadModels } from '../room/assets';
import { buildFluidNiche, type FacetState, type FluidNiche } from '../room/fluidNiche';
import { buildCeilingWitness, type CeilingWitness } from '../room/ceilingWitness';
import { onCommonsRoom, setCommonsWorld, setE4Dusk } from '../room/cluster';
import { studioLightWant, STUDIO_LIGHT_COLOR } from '../room/studioLight';
import { setStreamLight } from '../room/streamLight';
import { e4Has, type E4Beat } from '../narrative/e4Beats';
import { WORLD as COMMONS_WORLD, onTurnTo } from '../room/commonsWorld';
const WORLD_SKY = COMMONS_WORLD.sky;
import { buildClusterShell, relocationFor, RELOCATIONS, type ClusterShell, type EraKey,
  type RelocationPlan } from '../room/cluster';
import { buildPointCloud, closeBackdropColor, type PointCloud } from '../room/pointCloud';
import { buildDanielLine, lineReadPose } from '../room/danielLine';
import { foldedPos } from '../room/clusterMorph';
import { fileHistory } from '../witness/fileItem';
import { entriesByEra } from '../witness/record';
import { createSendRuntime, type SendRuntime } from '../room/sends';
import { buildMovementNodes, type MovementNodes } from '../room/movementNodes';
import { createSpine, type Spine } from '../narrative/spine';
import { TapeSystem, type TapeId } from '../narrative/tapes';
import { noteHumanInput, registerXrSession } from '../frame/attract';
import { mountViewMorph } from './viewMorph';
import { BUILD_STAMP } from '../state/buildStamp';
import { TapeAudioBus, roomBed, setOneShotsMuted, setOneShotsPaused, playOnce, playLoop, stopClip, setCueListener, setLoopDecoder, playingNow } from '../audio/tapeAudio';
import captionsData from '../../data/strings/captions.json';
import aimStrings from '../../data/strings/aim.json';
import { mountDebugPanel } from '../debug/panel';
import { makeScreenTexture, makeScreenEntity, screenUploads } from './screenTexture';
import { mountRisingInstaller } from '../room/risingInstaller';
import { buildEra3Devices, type Era3Devices } from '../room/era3Devices';
import clusterData from '../../data/room/cluster.json';
import strings from '../../data/strings/slice.json';
import reinterpStrings from '../../data/strings/reinterp.json';
/** ⚑ S80: the frame's own words for look-mode 3's button. It lives in the game
 *  menu's string file because the recentre row beside it does too — one file
 *  for the frame voice, none of it on the monitor texture. */
import menuStrings from '../../data/strings/gameMenu.json';
import { controlsHint as mapControlsHint, controlsHintTouch as mapControlsHintTouch } from '../../data/strings/map.json';
import { mapState, nextHint } from '../witness/map';
import { pulse as witnessPulse } from '../witness/pulse';
import { buildDevices, DEVICE_PROP_IDS } from '../room/handheld';
import { consoleSession, consoleSessionInternal } from '../room/consoleSession';
import { mountHelper, type Helper } from '../frame/helper';
import { mountCall } from '../frame/call';
import { createTimePassing, type TimePassing } from '../room/timePassing';
import { drawPrint, PRINT_SIZE } from '../room/printArt';
import callStrings from '../../data/strings/calls.json';
import { mountXrFrame, type XrFrame } from '../frame/xrFrame';
import { siteViewerBus, ERA_TARGET, mountSiteViewerDom, mountSiteViewerXr, type XrViewer } from '../frame/siteViewer';
import { mountXrComfort } from '../frame/xrComfort';
import { mountLeavePage } from '../frame/leavePage';
import { mountXrEyeCull } from '../frame/xrEyeCull';
import { setTextMerge } from '../room/font57';
import { mountXrDebug, sceneDrawCalls } from '../frame/xrDebug';
import { mountTextSizeCard } from '../frame/xrTextCard';
import { mountXrMonitorQuad, quadSessionOptions } from '../frame/xrMonitorQuad';
import { mountXrTextures } from '../frame/xrTextures';
import { guideBody } from '../desktop/apps/lambyGuideDraw';
import { mountXrLayer, type XrLayer } from '../frame/xrLayer';
import { e4Bridge } from '../desktop/apps/space';
import { mountXrInput, type XrInput } from '../frame/xrInput';
import { buildRestoreEntrance, type RestoreEntrance } from '../room/restoreEntrance';
import { mountHeldLayer } from '../room/heldLayer';
import { FRAME } from '../desktop/theme/chrome';
import { TeachingTv, TeachingTvs } from '../room/teachingTv';
import { mountHeldClearance, type HeldClearance, type ScreenRect } from '../frame/heldClearance';
import { mountSeatCull } from '../room/seatCull';
import { setVertexColourMerge, vertexColourMergeOn } from '../room/batching';
import { TAPES } from '../narrative/teachingTapes';
import { viewerFilm, viewerAudio } from '../frame/siteViewer/audio';
import { voiceHeld, voiceWanted, setFilmAudible, setGameAudible } from '../state/voiceHold';
// ⚑ S438 (UiB job 41 B7) — 2016's Heartwood offer made after the training has its own words
import TV_WORDS from '../../data/strings/teaching_tv.json';

/** ⚑ S381 (UiB job 21 Part B; his headset: "To close the website…" with the Lexicon open) — the headset's note for the
 *  window that is open: the Lexicon, the machine's page (or its Receipt), or a website (gameMenu.json xr*Close / xr*Minimised) */
function xrWindowNote(view: string, kind: 'Close' | 'Minimised'): string {
  const M = menuStrings as unknown as Record<string, string>;
  const which = view === 'lexicon' ? 'Lexicon' : view === 'machine' || view === 'receipt' ? 'Window' : 'Sites';
  return M[`xr${which}${kind}`] ?? M[`xrSites${kind}`];
}


// ⚑ S227 / W1-C8 (walkthrough 1: "the flip should zoom out, and more slowly") — 0.9 s was a 200 °/s whip
const FLIP_SECONDS = 1.8;
/** the CRT's visible screen (meters, 4:3) — bezels in era1.json sit flush */
const SCREEN = { w: 0.4, h: 0.3, x: 0, y: 1.08, z: 0 };
/** the witness repository wall (sharp, oversized — surveillance scale) */
const WITNESS = { w: 1.6, h: 1.2, x: 0, y: 1.5, z: 3.4 };
/** seated eye position at the desk */
const EYE = { x: 0, y: 1.16, z: 0.7 };
/** ⚑ S414 (26-21) — the studio's pale light, as a fog: where it starts and ends from the eye (m) at its full, its colour (the
 *  studio's own pale, shepherd.ts STUDIO.sky), where it is parked when off, and how fast it comes in and drains */
const STUDIO_FOG = { park: 10000, start0: 6, end0: 9, start1: 0.78, end1: 1.22, color: STUDIO_LIGHT_COLOR, inSeconds: 3.5, outSeconds: 2.5 } as const;
/** the rooms' own sky — what the Close lerps away from, and what leaving it restores */
const ROOM_SKY = new pc.Color(0.05, 0.04, 0.03);
/** the power button on the CRT (S1.0 power-on beat — the SHIPPED build's own
 *  gesture, `os.isOff`; reinterp never enters that phase, and its own optional
 *  early power-press is retired, decision doc §3) */
const POWER_BTN = { x: 0.19, y: 0.895, z: 0.03 };
/** the Starter Kit floppy on the desk (S1.2 insert beat) — in the leaflet pocket */
const KIT_FLOPPY = { x: -0.34, y: 0.762, z: 0.12 };
/** ⚑ S275 — the pocket pet's keychain on the 2003 desk (reinterp_deltas r2 `companionKeychain`) */
const KEYCHAIN_HIT = { x: 0.57, y: 0.765, z: 0.06 };
const DRAG_PITCH_MAX = 55;
/** O1 establishing framing (reinterp): pulled back, room-wide, window-lit */
const ESTABLISH = { x: 0, y: 1.62, z: 2.55, pitch: -7 };
// ── THE WAKE (docs/REINTERP_OPENING_DECISION_2026-07-24.md §3, Sérgio) ──
// Logging in at the interim panel IS the entry gesture: you arrive to a room
// lit only by the window, the main light comes up as if someone had flipped
// the switch on the way in, and the machine boots by itself. Nothing is asked
// of the player — this REPLACES S40's optional early power-press outright
// (D22's auto-boot was always the closed decision; E2's "Daniel turns it on
// himself" contrast, D38, gets its passivity back, undiluted).
/** the room as you find it, before the switch — moonlight only */
const WAKE_DARK_SECONDS = 1.2;
/** the switch itself: lamp + fill come up, moon recedes */
const WAKE_RAMP_SECONDS = 1.8;
// ── THE OPENING DESCENT (S48, rebuilt in S53 from Sérgio's second playthrough)
// Entry begins INSIDE the room, up near the door corner in the dark, and drifts
// in along ONE curve until it is sitting at the desk. HISTORICAL TIMING:
// "arrive → the light comes up → the machine boots." S84 keeps the same wake
// and boot hand-off but centres the light swell in flight: light → arrive → boot.
//
// S53 (his words): "the zoom in to place should be more in a curve, it can start
// a bit down in the room, not centered with the chair, that way we 'enter' the
// room and the camera also rotates to be in front of the screen, not so
// mechanical of going down to the seat and up to the screen, that way it can
// slowly flow." So the S48 shape — fall straight down from y 5.6 above the roof
// at a pinned −78°, THEN rotate level on the spot — is gone. It is now a single
// eased bezier that resolves POSITION AND AIM TOGETHER: it starts off-centre
// (the door side, not over the chair), under the ceiling rather than above it,
// and it arcs in while the view swings off the moonlit window and settles on the
// monitor. One `s`, one curve, one arrival — see startCamMove/DOLLY_CTRL, which
// is the same primitive the room-to-room dolly already flies; the front door is
// now literally one use of the piece's own arc, not a bespoke two-phase crane.
// Starting under the roof also means the ceiling slab is never hidden and never
// restored (S48 had to, and logged the batcher churn it cost at boot).
//
// COMFORT LAW (CLAUDE.md's turn-only body; §0-REV-4's accessibility rule).
// ⚑ Translation and rotation NOW OVERLAP, which is exactly the combination that
// provokes VR sickness, so the whole budget went into keeping the rates low
// instead of into separating the phases: the envelope is 0.43 m/s and 9.1°/s
// (S48's separated version peaked at 1.1 m/s and 41°/s — this moves the body
// slower AND turns the head four times slower, while never stopping).
// ⚑ CORRECTED 2026-08-06: this comment used to assert the leg MET those peaks.
// It did not. S72's L4 assertion measured 0.497 m/s here — the envelope was
// named from this leg and the leg overran it by 1.2× from the day it shipped.
// Fixed by DESCENT_SECONDS 10 → 11.6 (see below). `npm run audit` now fails if
// any driven leg exceeds the envelope, so this class of drift cannot recur
// silently — but every figure here is DESKTOP-measured and A11 has never run.
// Smootherstep throughout: zero velocity AND zero acceleration at both ends, no
// start jolt, no mid-move speed change, no arrival bump. Yaw takes the shortest
// signed path, so it cannot wind the long way round. No roll, ever, and no
// field-of-view games. HISTORICAL WRONG CLAIM: "Any input (click, drag, key)
// lands you in the seat at once." S84 routes pointers through S80's tap test:
// a deliberate tap or key skips; a travelling press is a look and keeps flying.
// ⚑ VR IS STILL THE RISK CASE: in a headset this remains the one piece of
// artificial locomotion in a work whose entire bodily law is "you never walk".
// It MUST be judged in the A11 in-headset pass; `?descent=0` turns it off for
// that A/B (and for anyone who does not want it).
/** where the entrance begins: inside the room, high on the DOOR side (the door
 *  is at x 2.1, z 2.2), off-centre from the chair, aimed down and across at the
 *  moonlit window — the room's only light before the wake */
const DESCENT_FROM = { x: 1.52, y: 2.18, z: 2.62, pitch: -30, yaw: 44 };
/** the bezier CONTROL point (same role as DOLLY_CTRL): it holds the path high
 *  and out over the floor through the middle of the move, so the camera curls
 *  in over its own right shoulder and settles, rather than sliding down the
 *  diagonal between two marks.
 *  ⚑ The offset that matters is the one PERPENDICULAR to the straight line from
 *  DESCENT_FROM to the seat. A control point placed "between" the two ends bows
 *  nothing however far along it sits — it only re-times the move. (First pass
 *  here did exactly that and the frame trace caught it: 0.028 m of bow across a
 *  2.65 m chord, i.e. a straight line.) This one is offset 0.52 m perpendicular
 *  — up, and out toward the door side — measured as 0.50 m of real sagitta. */
const DESCENT_VIA = { x: 1.03, y: 2.45, z: 1.03 };
/** one continuous move, slow enough to read as drifting in and sitting down.
 *  ⚑ 11.6, not 10 — and this is the comfort law, not a taste call. S72's L4
 *  assertion measured this leg at **0.497 m/s against the 0.43 m/s envelope**:
 *  1.875 × 2.653 m of chord / 10 s. The comment above these constants used to
 *  claim "measured peaks are 0.43 m/s and 9.1°/s", but the envelope was NAMED
 *  from this leg and the leg had never met it — for every player, every run, as
 *  the first thing that happens. Applied 2026-08-06 on Sérgio's decision, since
 *  the 2 s is pacing and pacing is his. ⚑ 11.6 was applied first and measured
 *  0.429 — inside, but by 0.001 m/s, which is a hairline any later tweak to
 *  DESCENT_FROM/VIA or the seat would erase. Sérgio took 12.0 for real margin.
 *  Re-measure with `node tools/shots.mjs comfort` after touching any of those. */
const DESCENT_SECONDS = 12.0;
/** Centre the existing 1.8 s light swell on the 12 s entrance's midpoint.
 *  Negative wake time is only a scheduled hold: no camera timing changes. */
const WAKE_DURING_DESCENT_DELAY =
  DESCENT_SECONDS / 2 - (WAKE_DARK_SECONDS + WAKE_RAMP_SECONDS / 2);
// ── ⚑ THE RELOCATION (S61; every era change from S67) — the piece lifts you ──
// Sérgio, after playing it: *"the transition needs explaining… the fly over
// needs to be slower and let you see the room being built so you understand
// the new space and the passage of time."* What he saw was a 2.4 s dolly
// (`dollyTo(homeYaw, 2.4)`) fired at the same instant as a 6.5 s cascade: the
// camera arrived at Vera's desk, facing a wall, four seconds before the space
// behind it finished opening. Six years, and it was over before it read.
//
// It is THREE LEGS, timed by `RELOCATIONS` in src/room/cluster.ts (which is
// also what re-times the cascade, so the two halves cannot drift):
//   1 RISE     — you come up out of the chair while the room is unchanged.
//                Nothing has happened yet; you are just no longer sitting.
//   2 THE BUILD — the space changes while you are up there, in front of you,
//                and the camera crosses slowly over it. This is the leg the
//                note asked for: the room is built in front of you, not behind.
//   3 DESCEND  — down into a seat, the facing resolving with the position
//                (S53's lesson: one curve, aim and place together).
//
// ⚑ S67 MADE THIS THE PIECE'S MOVEMENT GRAMMAR RATHER THAN ONE HANDOFF, and
// the argument is in docs/REINTERP_THE_BUILDING_2026-08-02.md: the one bodily
// law is that you turn but never walk, and its meaning is that a screen fixes
// your facing while what is behind you is other people. So the lift happens at
// EVERY era change and *what you see when you come up* is the story — one
// closed room at E1→E2, three at E2→E3, three again and routinely at E3→E4.
// The legs are deliberately the same; only the view differs. `RELOC_POSES`
// below is the camera half, keyed identically to cluster.ts's table.
//
// ⚑ COMFORT LAW (CLAUDE.md; §0-REV-4). This is artificial locomotion — the
// longest in the piece — so every leg is held to the envelope S53 measured for
// the opening descent: peak 0.43 m/s linear, 9.1°/s angular, smootherstep
// (arcs) / smoothstep (straight tweens) easing so velocity is zero at both
// ends of every leg, no roll, no FOV games, yaw always the shortest signed
// path. Those two easings put the peak at exactly 1.875 × chord / duration for
// an arc and 1.5 × chord / duration for a tween, which is why every duration
// here is a quotient rather than a preference: E2→E3's descent is 11.5 s and
// not 10 because 1.875 × 2.5445 / 10 = 0.477, over the envelope. E3→E4's
// crossing is 25 s: the actual 7.152 m chord peaks at 0.4291 m/s. Its
// 180° facing change happens in the existing blink, before the crossing.
// Measured peaks from real runs are in the session log; ALL are desktop
// figures, because A11 (the in-headset pass) has still never run. Any input
// lands you in the seat at once (endRelocation) and settles the room — the
// same escape the descent has, for the same reason — and `?descent=0` opts
// out of the whole grammar, exactly as it opts out of the entrance.
/** end of leg 1: standing over Daniel's desk, still inside his closed room.
 *  Kept UNDER the ceiling (2.68) and the lintels (2.43) throughout, so no
 *  slab ever has to be hidden and restored (the churn S48 logged). */
/** ⚑ S156 / R3-46 (Sérgio: "we should fly to the top of the room and see the space morph"):
 *  the overlook is HIGHER and looks DOWN — pitch −40, the most the comfort law allows in a
 *  8.3 s arc (1.875 × 40 / 8.3 = 9.04 °/s under 9.1) — so the whole desk end of the room is in
 *  view when the space starts to change. The 8.3 s rise measures 0.344 m/s peak from the home seat. */
const RELOC_OVERLOOK_A = { x: 0.25, y: 2.35, z: 1.60, pitch: -40, yaw: 0 };
/** leg 1's bezier control — offset PERPENDICULAR to the chord (S53's finding:
 *  a control point placed "between" the ends bows nothing, it only re-times).
 *  ~0.23 m of real sagitta: you rise first and lean back after, rather than
 *  sliding up the diagonal. */
const RELOC_RISE_VIA = { x: 0.15, y: 2.00, z: 0.95 };
/** W1-B11 / travel-walls: the live box meshes put w1doorLintel's UNDERSIDE
 * at y=2.14 (2.42 − 0.56/2), w_lintel at 2.18, not the old comment's 2.43.
 * B at y=2.00 crosses their x=−2.13 / −2.05 openings at y≈2.02 / 2.03,
 * leaving >0.10 m below the lower lintel. R2 and C stay at y=2.00 for the
 * whole E3→E4 crossing. All remain below the y=2.70 ceiling slab. No look
 * triggers any of this: the scripted move takes the viewer through the opening.
 * Comfort: ≤0.43 m/s, ≤9.1°/s; durations in RELOCATIONS use the actual
 * smootherstep (1.875 peak) for arcs, smoothstep (1.5 peak) for straight legs.
 */
/** end of leg 2: out over the middle of the opened space, already turning
 *  toward Room 2. A straight eased tween, not an arc — during the build the
 *  camera should be the steadiest thing on screen. */
const RELOC_OVERLOOK_B = { x: -2.30, y: 2.00, z: 1.60, pitch: -13, yaw: 52 };
/** leg 3's control point: out over Room 2's floor, so the descent curls in
 *  over the bed and settles at the desk instead of dropping on a diagonal */
const RELOC_DESCEND_VIA = { x: -3.70, y: 2.10, z: 1.45 };
/**
 * ⚑ E1→E2's leg 2 (S67): THE HOLD THAT GOES NOWHERE.
 *
 * The walls stay on, so there is no second room for the camera to cross
 * toward, and the honest thing is to not pretend there is. It drifts 0.57 m —
 * a little further west, a little further down, toward the wall the building
 * happens to be behind — and stops. Slowest leg in the piece by a factor of
 * three (0.12 m/s peak), which reads as WAITING rather than as travel.
 *
 * ⚑ S71: it must not read as a missing asset, and what S67 relied on to stop
 * that — Room 1's doorplate lighting alone in the dark — IS GONE (Sérgio cut
 * the plates). The hold is now 7 seconds over a closed room with nothing added
 * to it. That is deliberate and it is untested in the seat: flagged in the
 * Session 71 log as the one thing the cut leaves open.
 */
const RELOC_E1_HOLD = { x: -0.10, y: 2.38, z: 3.25, pitch: -30, yaw: 0 };   // ⚑ Phase 7 (his: "the flying when we move from daniel era 1 to era 2… supposed to see more of the overall room"): the hold pulls back 1.75 m to the room's far end, under the ceiling, so the whole room — bed, shelf, desk, walls — ages in front of you (1.5 × 1.66 / 7 = 0.36 m/s). S156's was over the desk at −45°.
/** E1→E2's leg 3 control: 0.23 m of sagitta (the rise's own figure), out over
 *  the room so you settle back into the chair rather than drop into it */
const RELOC_E1_DESCEND_VIA = { x: -0.20, y: 2.25, z: 1.70 };   // Phase 7: from the far end, forward over the room, then down into the chair
/** E3→E4's leg 1 — Room 2's overlook, lowered to y=2.00 for the next
 *  doorway crossing. Its 7 s home-seat rise measures 0.368 m/s; an alternate
 *  starting seat gets the same curve with a duration fitted to the comfort law. */
const RELOC_OVERLOOK_R2 = { x: -4.15, y: 2.00, z: 1.75, pitch: -17, yaw: 90 };
const RELOC_R2_RISE_VIA = { x: -4.25, y: 2.00, z: 0.95 };
/** E3→E4's leg 2 — the mirror of RELOC_OVERLOOK_B, over the Room 1 / Room 3
 *  threshold, and the crossing that gets there is the longest move in the
 *  piece: 7.152 m at 0.429 m/s over 25 s. The facing changes in the
 *  existing blink before the crossing. See the durations in cluster.ts. */
const RELOC_OVERLOOK_C = { x: 3.00, y: 2.00, z: 1.60, pitch: -13, yaw: 270 };   // ⚑ Phase 7: facing Room 3 the whole way (the blink turned you at the top), ending inside it
/** E3→E4's leg 3 control — RELOC_DESCEND_VIA mirrored in x, so the descent
 *  into Maya's seat is geometrically identical to the one into Vera's */
const RELOC_R3_DESCEND_VIA = { x: 3.70, y: 2.10, z: 1.45 };

/** the camera half of a relocation, keyed exactly as cluster.ts's RELOCATIONS
 *  (`${from}-${to}`); the space half — durations, walls, the seat — lives
 *  there so the two cannot drift. Leg 1 and leg 3 are ARCS (a `via` control
 *  point); leg 2 is a straight eased tween, because while the space is
 *  changing the camera should be the steadiest thing on screen. */
interface RelocPoses {
  rise: { x: number; y: number; z: number; pitch: number; yaw: number };
  riseVia: { x: number; y: number; z: number };
  hold: { x: number; y: number; z: number; pitch: number; yaw: number };
  descendVia: { x: number; y: number; z: number };
}
const RELOC_POSES: Record<string, RelocPoses | undefined> = {
  'e1-e2': { rise: RELOC_OVERLOOK_A, riseVia: RELOC_RISE_VIA,
    hold: RELOC_E1_HOLD, descendVia: RELOC_E1_DESCEND_VIA },
  'e2-e3': { rise: RELOC_OVERLOOK_A, riseVia: RELOC_RISE_VIA,
    hold: RELOC_OVERLOOK_B, descendVia: RELOC_DESCEND_VIA },
  'e3-e4': { rise: RELOC_OVERLOOK_R2, riseVia: RELOC_R2_RISE_VIA,
    hold: RELOC_OVERLOOK_C, descendVia: RELOC_R3_DESCEND_VIA }
};

/** the DOLLY's pull-back CONTROL point (Sérgio, Round 23): raised and slightly
 *  back from the hub, so travel between rooms bows up-and-back (you rise over
 *  the space and see the three rooms) before pushing into the next desk. Used
 *  directly as the bezier control, not as a pass-through — clean arcs now that
 *  the rooms sit on the x-axis. Module scope since S72 (see CAMERA_POSES). */
const DOLLY_CTRL = { x: 0, y: 1.98, z: 1.15 };

export interface CameraPose { x: number; y: number; z: number; pitch: number; yaw: number }

/** each room's SEAT — the desk framed at E1 intimacy (eye ~0.8 m from the
 *  screen, level), identical to the E1 view the player already trusts. Room 1
 *  faces the north desk (yaw 0); Room 2 sits at its west desk (yaw 90); Room 3
 *  at its east desk (yaw 270). All three desks read the same closeness.
 *  ⚑ Module scope since S72 so the audit tool can be handed THIS function's own
 *  output rather than a transcription of it (see CAMERA_POSES below). */
export function seatPose(yaw: number): CameraPose {
  switch (((yaw % 360) + 360) % 360) {
    /**
     * ⚑ S178 — ROOM 2 SITS EIGHT DEGREES DOWN AND THREE LEFT. Sérgio, 2026-09-27: the
     * phone off its books, onto the desk beside the monitor, then toward her ("just make
     * its position on the same line to the screen, and people will be able to see it").
     * On the desk it fell below a level frame (the walk: "off-screen at 63,914") — and
     * the era's ending is on that phone. Eight degrees down is how a person sits at a
     * desk; three left brings the phone 5° inside the frame's edge; the monitor stays
     * whole. Room 3's own precedent, above.
     */
    case 90:  return { x: -4.4, y: EYE.y, z: 0.7, pitch: -8, yaw: 93 };  // Room 2 (west)
    /**
     * ⚑ ROOM 3 SITS THREE DEGREES DOWN — Sérgio, 2026-09-04, off the seat
     * renders. Every other seat is level because every other seat's subject is
     * a screen at eye height on a desk you are pulled up to. Room 3's is not:
     * Maya's laptop lid tops out at y≈0.98 and her desk surface carries the
     * era's whole vocabulary (the headset, the controller, the sketchbook), all
     * of it below the horizon. At pitch 0 the laptop's bottom edge fell 1.7°
     * outside the frame and 42% of the view was bare wall above her window.
     * Three degrees is the smallest correction that brings the desk whole into
     * frame; it is a FRAMING fix, and the wall behind it is a separate one
     * (S115, the dressing).
     */
    // ⚑ S321 moved this seat to (4.4, 0.84) to frame a laptop beside the monitor. ⚑ S328 (T02, his 8 Nov headset
    //   test: "I'm outside of the chair", "very far away from the screen") — the laptop is gone, so the seat goes
    //   back IN the chair and up to the desk: the chair's own centre line (z 0.70, `e_chair` at r4 spans x 4.44–4.93,
    //   z 0.45–0.95), the eye over the back of its seat, 0.80 m from the monitor's glass, which then fills about
    //   two thirds of a browser frame. In a headset xrComfort leans the eye 0.15 m further in (4.75: over the
    //   front of the seat, 0.23 m from the desk's edge — elbows on the table). Recentre lands here in both.
    case 270: return { x: 4.6, y: EYE.y, z: 0.70, pitch: -8, yaw: 270 };  // Room 3 (east)
    case 180: return { x: EYE.x, y: EYE.y, z: 0.7, pitch: 0, yaw: 180 }; // spine (door + record) — review only
    default:  return { x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: 0 }; // Room 1 (front)
  }
}

/**
 * ⚑ THE POSE TABLES, PUBLISHED (S72 — the audit system, L3).
 *
 * `tools/harness/sweep.mjs` carried its own COPY of the seats and the five S67
 * overlooks. It was correct on the day it was written and had no way of staying
 * correct: move an overlook here and the sweep goes on photographing the old
 * one, silently, which is the precise failure mode the tool exists to catch.
 * So the tool no longer holds camera numbers at all — `tools/shots.mjs` reads
 * this object off `window.__poses` (published by the debug panel under
 * `?debug=1`, alongside `__camProbe`) and photographs whatever the build
 * actually flies. Nothing here is new geometry: every field REFERENCES the
 * constant above it. Adding a seat or an overlook means adding it here too, and
 * that is the only maintenance this arrangement asks for.
 *
 * The leg durations come from `cluster.ts`'s RELOCATIONS — the same table the
 * space half reads — so the comfort assertion divides the chord this file
 * authored by the seconds that file authored, exactly as the engine does.
 */
export const CAMERA_POSES = {
  /** the seated eye, and the camera's vertical FOV in degrees (createAppShell) */
  eye: EYE,
  fov: 42,
  /** every seat the piece can put you in, keyed by the yaw that names it */
  seats: {
    r1: seatPose(0),
    'r1-turned': seatPose(180),
    r2: seatPose(90),
    r3: seatPose(270)
  } as Record<string, CameraPose>,
  /** the S67 overlooks — leg 1's and leg 2's ends, which is what a review
   *  actually wants to look at (the room as the lift shows it to you) */
  overlooks: {
    'look-A-room1': RELOC_OVERLOOK_A,
    'look-e1hold': RELOC_E1_HOLD,
    'look-B-open': RELOC_OVERLOOK_B,
    'look-R2': RELOC_OVERLOOK_R2,
    'look-C-cross': RELOC_OVERLOOK_C
  } as Record<string, CameraPose>,
  /** THE OPENING DESCENT as a driven leg: one arc, from → via → the seat */
  descent: {
    from: DESCENT_FROM,
    via: DESCENT_VIA,
    to: { x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: 0 } as CameraPose,
    seconds: DESCENT_SECONDS,
    arc: true
  },
  /** the three relocations, each as its three driven legs with the durations
   *  cluster.ts times them at. `arc` = a bezier through `via` (smootherstep,
   *  peak 1.875 × chord / dur); `arc: false` = a straight eased tween
   *  (smoothstep, peak 1.5 × chord / dur). See the comfort block above. */
  relocations: Object.fromEntries(Object.entries(RELOC_POSES).map(([key, p]) => {
    const plan = RELOCATIONS[key];
    const from = key.slice(0, 2);
    return [key, {
      /** where that era is actually seated — the panel's own onRelocate start */
      start: seatPose(from === 'e3' ? 90 : 0),
      legs: [
        { leg: 'rise', to: p!.rise, via: p!.riseVia, seconds: plan?.riseSeconds ?? 0, arc: true },
        { leg: 'build', to: p!.hold, via: null, seconds: plan?.buildSeconds ?? 0, arc: false },
        { leg: 'descend', to: seatPose(plan?.seat ?? 0), via: p!.descendVia,
          seconds: plan?.descendSeconds ?? 0, arc: true }
      ]
    }];
  })),
  /** the DOLLY's bezier control point — the send's own arc (dollyTo) */
  dollyCtrl: DOLLY_CTRL,
  /**
   * How long a scripted send's dolly takes (app.ts's onSendResolve).
   *
   * ⚑ 2.4 → 38, SÉRGIO'S CALL 2026-08-17 (checklist D-B, `08 §17`). S82 measured
   * the s2 leg at **6.874 m/s against a 0.43 m/s comfort envelope — sixteen
   * times over** — and s2 is on E2's ORDINARY path, not a side branch, so every
   * player took it. The two options were lengthening the dolly or replacing it
   * with R28 §1's blink cut; he chose the dolly, for now. Both are legitimate:
   * the blink is the movement law's default for cross-room travel, but a send
   * is the system MOVING you and watching that happen is part of the point —
   * a cut would hide the thing the beat is about.
   *
   * ⚑ 39, not a round number and not a guess — it is the envelope, MEASURED.
   * At 38 s the audit put s2's longest leg (8.87 m) at **0.434 m/s against the
   * 0.43 m/s envelope — over by 0.9%**, with s3/s4 already clear at 0.279. He
   * chose to close that last 0.9% rather than round it away. At 39 s all three
   * legs sit inside on both the linear and the rotational axis.
   *
   * ⚑ So this constant is DERIVED FROM THE LONGEST LEG. If the send geometry
   * ever moves, re-derive it — do not nudge it. `npm run audit`'s comfort
   * table is what proves it, and it is only trustworthy because the sampling
   * window in `tools/shots.mjs` is now longer than this number. **If you raise
   * this, raise that too**, or the audit will sample a fraction of the move and
   * report a comfortable-looking pass it did not measure. That exact trap fired
   * once already, on 2026-08-17, at 38 s against a 4 s window.
   */
  dollySeconds: 39
};
// R28-1 movement prototype (docs/REINTERP_RESTRUCTURE_R28_2026-07-10.md §2):
// the blink is a CUT, never a tween: cover, THEN move the camera, THEN
// uncover — no smooth travel. ⚑ S346 / T08: the cover is the VIEW MORPH now
// (viewMorph.ts), the destination's own picture arriving through particles,
// never black (his 8 Nov: "I don't want fade to blacks in any of it") (Sérgio's explicit law: gaze must stay
// free, and a blink can never look like a dolly).
// R28-0c (item 4) fix: this used to be 0.32 — bigger than the visual disc's
// own 0.22m radius (movementNodes.ts's MARKER_DIAMETER/2) — so a click aimed
// at scenery near/above a marker's floor point (e.g. shelf items on the
// bookcase) could register as a marker hit and steal the click, teleporting
// the player instead of interacting with the prop. The hit radius now MATCHES
// the visible disc exactly: a click only arms a marker if it actually lands
// on the disc you can see.
const MARKER_HIT_RADIUS = 0.22;
/** S346: a seat jump's morph — long enough to SEE the room become the other room, short enough to stay a blink */
const BLINK_OUT_SECONDS = 0.45;
const BLINK_IN_SECONDS = 0.35;
/** ⚑ S348 / UiB job 7 — the 2016 → 2026 turn at the top of the flight is a smooth turn in place now. It was a black
 *  blink (pre-S346), then the particle cover (S346); his 9 Nov final word wants the flyover back with no black and no
 *  squares, so the camera simply turns, and on the computer this many seconds is it (smoothstep, ~44°/s at its peak).
 *  In a headset (and under reduced motion) the facing turns slowly across the whole flight instead (flightYaw), so
 *  this leg only holds the position for the same time: one timeline on every platform. The plan carries the number
 *  (cluster.ts RELOCATIONS 'e3-e4'.turnSeconds) so the room's light and the rendered music keep step with it. */
/** ⚑ S348 — the headset's and reduced motion's flight profile: constant speed with this fraction of each leg spent
 *  easing in and out (a trapezoid, not a smootherstep: peak ≈ 1.2 × the average speed instead of 1.875 ×) */
const FLY_RAMP = 0.18;
const flyEase = (k: number): number => {
  const r = FLY_RAMP, v = 1 / (1 - r);
  if (k <= 0) return 0;
  if (k >= 1) return 1;
  if (k < r) return (v / (2 * r)) * k * k;
  if (k > 1 - r) return 1 - (v / (2 * r)) * (1 - k) * (1 - k);
  return v * (k - r / 2);
};
/** R28-2b: the three cassette shelf spots (tapeA/tapeB are new props; tapeC
 *  is the existing `mixtape` prop, repositioned in reinterp_deltas.json's r1
 *  override to sit beside them) and the boombox's own click zone — the
 *  physical geometry lives here in code (CLAUDE.md: layout in .ts, display
 *  text in data/); the state machine + captions live in data/dialog/
 *  s1_tapes.json + src/narrative/tapes.ts. */
// Session 49 (finding 2): re-sited to match the props' new home in
// data/room/reinterp_deltas.json r1 — the three tapes now sit at the cassette
// player's own base height (0.766) in the open shelf run BESIDE it, because the
// real cassettePlayer.glb is deep enough (z[0.529,0.711]) that two of them used
// to be hidden underneath it. These points ARE the click geometry: they must
// stay identical to the prop positions in that file.
// Session 55: re-sited AGAIN, x1.74→1.86 and z spacing 0.15→0.10. The boombox's
// own re-rotation (models.json's cassettePlayer `tilt`) turned it from a thin
// vertical tower into a wide landscape box (measured live AABB x[1.785,1.936]
// z[0.417,0.824]) — at the old x1.74 the tapes sat shallower than that new
// footprint, reading as "in front of" the player rather than beside it
// (Sérgio's live screenshot review). x1.86 matches the boombox's own depth;
// z0.87/0.97/1.07 starts clear of its new z-max (0.824) instead of overlapping.
// Session 56: y0.766→0.709 for every point below. The bookcaseOpen.glb shelf
// board this whole run rests on was never actually measured directly before —
// `mesh.getPositions()` transformed by the entity's world matrix, bucketed by
// Y, puts its top at 0.703, not the 0.76 every session since 32 inherited.
// Cross-checked against book1 (undisputed correct for 17+ sessions): its own
// base (1.10) matches a DIFFERENT board in the same mesh (top at 1.102)
// almost exactly, confirming the method. Every prop on this shelf had been
// floating 5.7cm above its real surface the whole time.
const TAPE_SHELF: Record<TapeId, { x: number; y: number; z: number }> = {
  tapeA: { x: 1.86, y: 0.709, z: 0.87 },
  tapeB: { x: 1.86, y: 0.709, z: 0.97 },
  tapeC: { x: 1.86, y: 0.709, z: 1.07 }
};
const TAPE_HIT_RADIUS = 0.045; // stays under half the 0.10m shelf spacing (Session 55) — no ambiguity between tapes
/** the boombox's measured AABB (Session 56, post-rotation + shelf-height fix):
 *  x[1.785,1.936] y[0.703,0.885] z[0.417,0.824]; this sits at its centre so
 *  the whole object is clickable */
/** the tennis racket on the Room-1 floor (data/room/reinterp_deltas.json r1);
 *  a generous radius because it lies flat and low, and a floor object read at
 *  a seated angle is a small target. */
/** ⚑ S204 — how fast a held look key turns the view (°/s): the player's own turn, not a scripted one */
const LOOK_YAW_RATE = 70;
const LOOK_PITCH_RATE = 45;
const RACKET_HIT = { x: -2.06, y: 1.0, z: 0.86 };   // ⚑ Phase 7: on the wall by the bed (was the floor behind the seat)
/** ⚑ Phase 7 — the Release Work sheet beside it (reinterp_deltas.json r1 `releasePoster`): a press opens the exercise too */
const RELEASE_POSTER_HIT = { x: -2.1, y: 1.3, z: 1.36 };
const BOOMBOX_HIT = { x: 1.86, y: 0.793, z: 0.62 };
const BOOMBOX_HIT_RADIUS = 0.21;
/** the visual "docked" spot, just in front of the boombox's own deck plate */
const TAPE_SLOT_PROP: Record<TapeId, string> = {
  tapeA: 'tapeAInSlot', tapeB: 'tapeBInSlot', tapeC: 'tapeCInSlot'
};
const TAPE_SHELF_PROP: Record<TapeId, string> = { tapeA: 'tapeA', tapeB: 'tapeB', tapeC: 'mixtape' };
/** R28-2c: the belongings beat's click geometry (data/room/belongings.json
 *  names WHICH ids are eligible + their labels; this stays in .ts per the
 *  layout-in-code rail). The three tapes reuse TAPE_SHELF's own points
 *  exactly (mixtape = Tape C's shelf spot) rather than duplicating them;
 *  the plant/books/poster are fixed room props with no other click zone. */
const BELONGINGS_HIT: Record<string, { p: { x: number; y: number; z: number }; r: number }> = {
  mixtape: { p: TAPE_SHELF.tapeC, r: TAPE_HIT_RADIUS },
  tapeA: { p: TAPE_SHELF.tapeA, r: TAPE_HIT_RADIUS },
  tapeB: { p: TAPE_SHELF.tapeB, r: TAPE_HIT_RADIUS },
  plantModel: { p: { x: -1.75, y: 0.15, z: -0.35 }, r: 0.18 },
  book1: { p: { x: 1.98, y: 1.21, z: 0.55 }, r: 0.12 },
  book2: { p: { x: 1.98, y: 1.2, z: 0.65 }, r: 0.12 },
  // ⚑ S407 (97-2) — the poster's r1 place (reinterp_deltas.json r1 props poster1): it was still era1.json's 0.95 / 1.62 (S398 moved
  //   the poster to 0.77 / 1.44 and not this), now 1.32 / 1.44 with the poster
  poster1: { p: { x: 1.32, y: 1.44, z: -0.695 }, r: 0.22 },
  // D33 (Session 34): two small new shelf props, added to the eligible set —
  // positions match their era1.json prop entries exactly.
  // ⚑ S86: both of these were stale against reinterp_deltas.json's r1 — teddyBox
  // by 5 cm (Session 56's shelf correction never reached this table) and
  // rainbowDuck by 12 cm in z, so its 0.12 m radius was centred on empty shelf.
  // They are now the props' actual r1 points, and BOTH props moved this session
  // because neither could be SEEN from the seat (see their _doc entries).
  teddyBox: { p: { x: 1.98, y: 1.16, z: 0.85 }, r: 0.14 },
  rainbowDuck: { p: { x: 1.98, y: 1.712, z: 0.5 }, r: 0.12 }
};

interface AppOptions {
  reinterp?: boolean;
  /** ?facet= debug override for the fluid trans niche (reinterp only) */
  facet?: FacetState;
  /** ?era=2|3|4 — jump cluster + rig to an era's open state (review tool) */
  era?: EraKey;
  /** ?morph=2|3|4 — play the E1→EN morph live, 4s after load (review tool) */
  morphDemo?: EraKey;
  /** ?close=1 — the point-cloud Close, room dark (review tool) */
  close?: boolean;
  /** ?reveal=1 — the O7 first-filing reveal state (review tool) */
  reveal?: boolean;
  /** ?nobatch=1 — disable static batching (A/B perf comparison, review tool) */
  nobatch?: boolean;
  /** Opt-in E1 frame entrance; Home and the short door keep their existing paths. */
  restoreEntrance?: boolean;
  /** Legacy DOM Home return hook, retained for callers. The Close now ends on its monitor's Restart card. */
  onReturnHome?: () => void;
}

/**
 * The application shell is prepared while the orienting card is still up on
 * XR-capable devices. WebXR requires requestSession() to happen in the same
 * user-gesture stack as ENTER VR, while the room's model preload is async.
 * Preparing only the PlayCanvas device + camera here lets startApp() make that
 * request synchronously, before its first await, without starting or revealing
 * any of the fiction behind the content note.
 *
 * The authored camera pose lives on a parent rig. In desktop mode the child is
 * identity, so this is exactly the old camera transform. In XR, PlayCanvas owns
 * the child's tracked head pose. XR choreography changes a separate authored
 * seat; xrComfort re-forms the world under pixels without moving this rig.
 */
export interface AppShell {
  canvasEl: HTMLCanvasElement;
  app: pc.Application;
  cameraRig: pc.Entity;
  camera: pc.Entity;
  started: boolean;
}

let preparedXrShell: AppShell | null = null;
let preparedXrReady: Promise<boolean> | null = null;
let immersiveVrRequested = false;

/** PlayCanvas otherwise probes immersive sessions even when the host forbids them. */
class AudienceApplication extends pc.Application {
  override init(options: pc.AppOptions): void {
    if (festivalEdition && !xrAccessAllowed()) Reflect.deleteProperty(options, 'xr');
    super.init(options);
  }
}

function createAppShell(canvasEl: HTMLCanvasElement): AppShell {
  /**
   * ⚑ S357fp (his, 22 Nov: "we need to try and find solutions of the serrated lines") — MSAA ON IN THE BROWSER. The
   * canvas was created with `antialias: false` in the first scaffold (cf257bee) and never revisited, so on a computer,
   * a phone or a tablet every polygon edge in the room — the monitor's bezel, the desk, the bed, the lamp — was drawn
   * as hard stair-steps; worst on a 1× display, where nothing else hides them. The headset already asks for MSAA on its
   * own layer (S292, below). This asks the browser for the same: the GPU's own multisampling of geometry edges. It
   * touches no texture (the pixel law is about textures and positions), and nothing renders through an intermediate
   * target except the era change's one-frame capture. `?aa=0` turns it off again to compare.
   */
  const app = new AudienceApplication(canvasEl, {
    graphicsDeviceOptions: { antialias: runtimeQuery().get('aa') !== '0', alpha: false }
  });
  app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(pc.RESOLUTION_AUTO);
  /**
   * ⚑ RENDER AT THE DEVICE'S PIXELS (2026-09-13). Sérgio, on the tablet: "the
   * text throughout the experience is pixelated." The engine caps its pixel
   * ratio at 1 by default, so a 2× or 3× screen — every phone and tablet, and
   * most laptops — was drawing at CSS pixels and stretching the result: every
   * screen texture's crisp `FILTER_NEAREST` pixels became smeared ones. Capped
   * at 2 (a 3× phone at 2× is already sharp, and 3× is nine times the fill of
   * 1×); immersive XR renders into its own framebuffer and ignores this.
   */
  app.graphicsDevice.maxPixelRatio = Math.min(2, window.devicePixelRatio || 1);
  app.resizeCanvas();
  window.addEventListener('resize', () => app.resizeCanvas());

  const cameraRig = new pc.Entity('camera-rig');
  cameraRig.setLocalPosition(EYE.x, EYE.y, EYE.z);
  app.root.addChild(cameraRig);

  const camera = new pc.Entity('camera');
  camera.addComponent('camera', {
    clearColor: ROOM_SKY.clone(),
    fov: 42,
    nearClip: 0.05
  });
  cameraRig.addChild(camera);
  // ⚑ S374 / J18-B1 — each era's large-text setting is on exactly while a headset is (fonts.ts `largeText`)
  setLargeTextProbe(() => !!app.xr?.active);
  /**
   * ⚑ S357fp — THE BROWSER'S MSAA STEPS ASIDE IN A HEADSET. With `antialias` on, PlayCanvas 2.19 draws into its own 4×
   * multisampled back buffer and resolves it into whatever the default framebuffer is — in a headset, the XR layer's.
   * That would put an extra full-size MSAA target and a resolve blit into every Quest frame, on top of the layer's own
   * MSAA (S292, below), and it is exactly the intermediate target S292 relies on not having. So for the session the
   * device's sample count is 1 (the engine rebuilds its back buffer on the first XR frame, when the default framebuffer
   * changes to the layer's, and reads the count then); on exit it is put back before the engine drops the layer's
   * framebuffer, so the browser's back buffer is rebuilt multisampled. 'start' fires before the first XR frame.
   */
  const device = app.graphicsDevice as unknown as { samples: number };
  const browserSamples = device.samples;
  app.xr?.on('start', () => { device.samples = 1; });
  app.xr?.on('end', () => { device.samples = browserSamples; });
  app.xr?.on('start', () => {
    const xr = app.xr;
    if (!xr?.session || !(app.graphicsDevice instanceof pc.WebglGraphicsDevice)) return;
    // ⚑ S270c (his Quest 3, 28 Oct: "the text… kind of blurry, almost out of focus", the debug plate at the left edge
    //   worst) — 30 % more pixels than the headset's default, capped at its native resolution, and fixed foveation off
    //   (it softens the edge of the view on purpose). He read 90 fps with room to spare.
    const native = (XRWebGLLayer as unknown as { getNativeFramebufferScaleFactor?: (s: XRSession) => number }).getNativeFramebufferScaleFactor?.(xr.session) ?? 1;
    const layer = new XRWebGLLayer(xr.session, app.graphicsDevice.gl, {
      // ⚑ S292 (his, 2 Nov, on the "serrated knife" edges: 1.4–1.5 is the Quest 3 sweet spot) — 1.4× the default eye
      //   buffer, never below 1 and never past 1.6, whatever the native factor reports; MSAA stays on (nothing renders
      //   through an intermediate target, so the layer's MSAA reaches every pixel). `?xrscale=1.6` tries other values
      //   in the headset without a build.
      antialias: true, alpha: true, depth: true, stencil: true,
      framebufferScaleFactor: Math.max(1, Math.min(1.6, Number(runtimeQuery().get('xrscale')) || Math.max(1.4, Math.min(1.5, native))))
    });
    if ('fixedFoveation' in layer) (layer as unknown as { fixedFoveation: number }).fixedFoveation = 0;
    xr.session.updateRenderState({ baseLayer: layer });
  });
  // Home can end XR before the story starts; clear its last tracked child pose too.
  app.xr?.on('end', () => {
    camera.setLocalPosition(0, 0, 0); camera.setLocalEulerAngles(0, 0, 0); app.resizeCanvas();
  });

  return { canvasEl, app, cameraRig, camera, started: false };
}

/**
 * Called only after navigator.xr has directly confirmed immersive-vr support.
 * Wait for PlayCanvas's own async availability probe too; its start() rejects
 * an otherwise valid user gesture until this internal flag has become true.
 */
export function prepareImmersiveVrEntry(canvasEl: HTMLCanvasElement): Promise<boolean> {
  if (preparedXrShell?.canvasEl === canvasEl && preparedXrReady) return preparedXrReady;
  if (preparedXrShell && preparedXrShell.canvasEl !== canvasEl) return Promise.resolve(false);

  const shell = preparedXrShell ?? createAppShell(canvasEl);
  preparedXrShell = shell;
  const xr = shell.app.xr;
  if (!xr) {
    preparedXrReady = Promise.resolve(false);
    return preparedXrReady;
  }
  if (xr.isAvailable(pc.XRTYPE_VR)) {
    preparedXrReady = Promise.resolve(true);
    return preparedXrReady;
  }

  preparedXrReady = new Promise<boolean>((resolve) => {
    const event = `available:${pc.XRTYPE_VR}`;
    const finish = (available: boolean): void => {
      if (!available) return;
      xr.off(event, finish);
      xr.off('error', fail);
      resolve(true);
    };
    const fail = (): void => {
      xr.off(event, finish);
      xr.off('error', fail);
      resolve(false);
    };
    xr.on(event, finish);
    xr.on('error', fail);
  });
  return preparedXrReady;
}

/** Asset preparation only: Home stays in front; no room, fiction, or input starts.
 * Reuse the same shell and model promise at entry, including the XR path. */
export async function prepareRoomAssets(canvasEl: HTMLCanvasElement): Promise<void> {
  const shell = preparedXrShell ?? createAppShell(canvasEl);
  preparedXrShell = shell;
  await preloadModels(shell.app);
}

/** Home uses this same shell, then hands it to startApp after its one gate. */
export function preparedHomeShell(): AppShell | null { return preparedXrShell; }

/** Start immersive Home in the original button gesture; no story entry yet. */
export function enterImmersiveHome(): void {
  const shell = preparedXrShell;
  if (!shell?.camera.camera || !shell.app.xr || shell.app.xr.active) return;
  shell.app.xr.start(shell.camera.camera, pc.XRTYPE_VR, pc.XRSPACE_LOCAL, {
    ...quadSessionOptions(),
    callback: () => { /* Home stays available on desktop if entry is declined. */ }
  });
}

/** Mark the next synchronous startApp() call as the ENTER VR path. */
export function requestImmersiveVrEntry(): void {
  immersiveVrRequested = true;
}

export async function startApp(canvasEl: HTMLCanvasElement, options: AppOptions = {}): Promise<pc.Application> {
  const shell = preparedXrShell?.canvasEl === canvasEl
    ? preparedXrShell
    : createAppShell(canvasEl);
  preparedXrShell = null;
  preparedXrReady = null;
  const startInVr = immersiveVrRequested;
  immersiveVrRequested = false;
  const { app, cameraRig, camera } = shell;
  const xr = app.xr;
  /**
   * ⚑ S429 (UiB job 38 D; his 26 Nov, "a stop before every time it loops the song") — a programme's loop that must not gap is decoded
   * into a buffer and played through Web Audio (tapeAudio `GaplessLoop`). It is loaded the way the room's models are: a PlayCanvas
   * asset from the build's own folder, decoded by the engine's sound manager into its one AudioContext. The context is made at the
   * visit's first press (inside a gesture, so it runs; in a headset no page press follows the Enter VR one), and a loop asks it to
   * resume when it starts.
   */
  //   It is decoded at the FILE'S OWN RATE (an OfflineAudioContext at 22 050 Hz): decoded at the context's 48 000 the resampler bends the
  //   buffer's first and last few samples (measured: a step of 0.167 at the join, nine times the music's own 99th-percentile step), a
  //   click at every wrap; at its own rate the join is the music's (0.034); the source node resamples it as one continuous stream.
  window.addEventListener('pointerdown', () => { void app.soundManager?.context; }, { once: true, capture: true });
  setLoopDecoder((url, rate) => new Promise((resolve) => {
    const ctx = app.soundManager?.context ?? null;
    if (!ctx) { resolve(null); return; }
    const asset = new pc.Asset(`loop-${url}`, 'binary', { url });
    asset.once('load', () => {
      const bytes = asset.resource as ArrayBuffer | undefined;
      if (!bytes) { resolve(null); return; }
      const W = window as unknown as { OfflineAudioContext?: typeof OfflineAudioContext; webkitOfflineAudioContext?: typeof OfflineAudioContext };
      const Off = W.OfflineAudioContext ?? W.webkitOfflineAudioContext;
      let dec: BaseAudioContext = ctx;
      try { if (Off && rate) dec = new Off(1, 1, rate); } catch { dec = ctx; }
      dec.decodeAudioData(bytes.slice(0)).then((buffer) => resolve({ ctx, buffer }), () => resolve(null));
    });
    asset.once('error', () => resolve(null));
    app.assets.add(asset); app.assets.load(asset);
  }));
  // ⚑ S346 / T08 — the view morph: every cut arrives as the destination's own picture, never black (viewMorph.ts)
  const viewMorph = mountViewMorph(app, camera);
  // ⚑ S407 (UiB job 32, 97-7 / 97-9) — the held layer, mounted before the frame's (src/room/heldLayer.ts)
  mountHeldLayer(app, camera);
  /** ⚑ S359 / H20 (his D1, 10 Nov: "The fade is horrible", "please don't move around") — in 2026 every re-form of the
   *  room in a headset, and every blink on the computer, is a PLAIN INSTANT CUT: no particles, no fade. Set each frame
   *  from the era (the frame loop, beside the cloud's update). */
  let plainCutEra = false;
  const xrComfort = mountXrComfort(app, cameraRig, camera, () => reducedMotion() || plainCutEra, viewMorph);
  // ⚑ S437 (UiB job 41 B13) — the headset culls against a frustum that holds BOTH eyes (src/frame/xrEyeCull.ts: the engine's two-eye
  //   union kept the inner plane on both sides away from the origin, so the side of each eye's view popped). ?eyecull=0 = the A/B.
  const xrEyeCull = mountXrEyeCull(app);
  if (runtimeQuery().get('debug') === '1') (window as { __xrEyeCull?: unknown }).__xrEyeCull = xrEyeCull;
  mountXrTextures(app);
  const authoredRig = xrComfort.authored;
  xrComfort.setWorldReady(!options.restoreEntrance);
  let xrFrame: XrFrame | null = null;
  /** ⚑ S467 — the first-need plates' frame step (set where the headset's input is mounted; the update loop calls it) */
  let xrLessonTick: ((dt: number, aimShown: string | null | false | undefined) => void) | null = null;
  let xrInput: XrInput | null = null;
  let siteViewerXr: XrViewer | null = null;   // S291: the four era websites as a window, in the headset
  let grabbingSource: pc.XrInputSource | null = null;
  let grabbingEra: string | null = null;
  let carryingVisor = false;         // S270g / VR-08 — the visor in a hand, on its way to the face
  let carryingPhone = false, phoneBuzzSeen = 0;   // S270h / VR-03 — Vera's phone in a hand
  let xrLayer: XrLayer | null = null;
  /**
   * ⚑ S432 / UiB job 36 (T96; his 26 Nov: "Yes on the controllers as the intended means of interaction, with hands as backup",
   * and: "it is only when the controller is put down and or the battery dies, if not than it will just keep poping up every
   * minute due to a person just laying their conrtroller while a video is playing") — ONE LINE WHEN A HAND PRESSES WITHOUT A
   * CONTROLLER. The headset's own switch to hands shows nothing (a film watched with the controllers down stays bare); the first
   * press made with a hand while no controller is present (xrInput `onPressBy` 'hand-alone') makes `xrHandsOnly` due, and it goes
   * up on the frame's plate for 8 s as soon as the plate is free (the menu, the site window, another notice: one voice at a time;
   * held before the eyes, the notice keeps its time: xrFrame.setHeld). The press itself works as before. Once a visit, in memory
   * only (a Restart is a reload: a new visit). A controller's trigger or grip takes it down at once (or, still due, unasks it).
   */
  let handsLine: 'unsaid' | 'due' | 'said' = 'unsaid';
  // ⚑ S269 — the frame helper's desktop line ("Esc opens the menu.") has no Esc in a headset; it says the headset's way
  // ⚑ S270b (his: "the menu tab low on your right, it's still like appearing, it doesn't leave") — said for 12 s, once
  let xrMenuHintLeft = 12;
  const xrHelperText = (t: string | null, dt: number): string | null => {
    if (t !== mapControlsHint && t !== mapControlsHintTouch) return t;
    if (xrMenuHintLeft <= 0) return null;
    if (!xr?.input.inputSources.some(source => !!source.hand)) return null;
    xrMenuHintLeft -= dt; return menuStrings.xrMenuHint;
  };
  const sceneHead = new pc.Entity('logical-head');
  function logicalHead(): pc.Entity {
    const p = camera.getPosition(); const ray = xrComfort.logicalRay({ p0: p, p1: p.clone().add(camera.forward) });
    const upRay = xrComfort.logicalRay({ p0: p, p1: p.clone().add(camera.up) });
    sceneHead.setPosition(ray.p0); sceneHead.lookAt(ray.p1, upRay.p1.sub(upRay.p0).normalize()); return sceneHead;
  }
  /** ⚑ S394 fix — something is held before the eyes: a game (the Game Boy, the flip phone, the console), a Lamby set, Vera's
   *  phone, the visor on its way to the face. The frame's plate and notices stay down while it is (called only from frame
   *  ticks, after every one of these exists) */
  function anythingHeld(): boolean {
    return !!(devices && cluster && devices.held(cluster.era)) || !!teachingTvs?.holding || !!era3Devices?.phoneInHand || carryingPhone || carryingVisor;
  }
  /** ⚑ S396 — the held device's face on the screen (CSS px): its glass and its keys — a Lamby set (glass, key row, deck's
   *  display), a game (glass, a square round each button), Vera's phone (its glass). Flat screens only (the headset keeps
   *  everything down while anything is held: xrFrame.setHeld) */
  function heldFaceScreen(): ScreenRect[] | null {
    if (!anythingHeld() || !camera.camera) return null;
    const worlds: pc.Vec3[][] = [];
    const tv = teachingTvs?.heldFace(); if (tv) worlds.push(...tv);
    const dv = devices && cluster ? devices.faceWorld(cluster.era) : null; if (dv) worlds.push(...dv);
    const ph = era3Devices?.phoneInHand ? era3Devices.phoneScreen : null;
    if (ph) { const m = ph.getWorldTransform(); worlds.push([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, z]) => m.transformPoint(new pc.Vec3(x, 0, z)))); }
    const out: ScreenRect[] = [];
    // (in front of the eye by the view direction: worldToScreen's z is clip-space depth, negative for a near point in view)
    const eye = camera.getPosition(), fwd = camera.forward;
    for (const quad of worlds) {
      if (quad.some((p) => new pc.Vec3().sub2(p, eye).dot(fwd) <= 0)) continue;
      const ps = quad.map((p) => camera.camera!.worldToScreen(p, new pc.Vec3()));
      out.push({ x0: Math.min(...ps.map((p) => p.x)), y0: Math.min(...ps.map((p) => p.y)), x1: Math.max(...ps.map((p) => p.x)), y1: Math.max(...ps.map((p) => p.y)) });
    }
    return out.length ? out : null;
  }
  /** ⚑ S396 — while anything is held, nothing of the page layer covers it (src/frame/heldClearance.ts) */
  let heldClearance: HeldClearance | null = null;
  /** ⚑ S436 (B15) — a carried thing is taken by a hand that reaches it (the controller's grip within TAKE_REACH of it) or points at it
   *  from arm's length (its ray passing within TAKE_AIM of it, the thing within TAKE_ARM); a hand merely near it never takes it */
  const TAKE_REACH = 0.12, TAKE_AIM = 0.07, TAKE_ARM = 0.9;
  function takes(ray: { p0: pc.Vec3; p1: pc.Vec3 }, at: pc.Vec3): boolean {
    if (ray.p0.distance(at) < TAKE_REACH) return true;
    const d = ray.p1.clone().sub(ray.p0).normalize(), t = at.clone().sub(ray.p0).dot(d);
    return t > 0 && t < TAKE_ARM && ray.p0.clone().add(d.mulScalar(t)).distance(at) < TAKE_AIM;
  }
  const grabHand = new pc.Entity('logical-grip');
  function poseGrabHand(ray: { p0: pc.Vec3; p1: pc.Vec3 }): void {
    grabHand.setPosition(ray.p0); grabHand.lookAt(ray.p1);
  }

  /** PlayCanvas leaves its last tracked local pose on the camera when a
   * session ends. Restore the identity child so the authored rig is once again
   * the complete desktop pose, then restore the ordinary canvas resolution. */
  const restoreDesktopCamera = (): void => {
    camera.setLocalPosition(0, 0, 0);
    camera.setLocalEulerAngles(0, 0, 0);
    app.resizeCanvas();
  };
  xr?.on('end', () => { xrFrame?.setHint(null); xrFrame?.close(); siteViewerXr?.close(); });

  // This must remain before the first await in this async function: WebXR
  // accepts requestSession only inside ENTER VR's original click stack.
  if (startInVr && xr && !xr.active && camera.camera) {
    xr.start(camera.camera, pc.XRTYPE_VR, pc.XRSPACE_LOCAL, {
    ...quadSessionOptions(),
      callback: (error) => {
        if (!error) return;
        restoreDesktopCamera();
        console.warn('Unable to enter immersive VR; continuing on desktop.', error);
      }
    });
  }

  app.scene.ambientLight = new pc.Color(0.16, 0.15, 0.15);
  // reinterp E1 style pass (§2-E1): warm the ambient a touch so the floor/shell
  // read cozy under the lamp's dominance — baseline ambient is untouched.
  if (options.reinterp === true) app.scene.ambientLight = new pc.Color(0.17, 0.14, 0.11);
  // ⚑ S414 (job 33 Part C; 26-21) — the studio's pale light (src/room/studioLight.ts) is a linear fog. Switching a scene's fog on
  //   recompiles every lit material on the next frame (614 ms measured headless), so it is compiled in here, at load, and parked
  //   10 km away: nothing shows it until Shepherd's session asks for it, and no beat ever pays for the switch.
  if (options.reinterp === true) { app.scene.fog.type = pc.FOG_LINEAR; app.scene.fog.start = STUDIO_FOG.park; app.scene.fog.end = STUDIO_FOG.park + 1; }

  if (runtimeQuery().get('debug') === '1') {
    (window as { __app?: pc.Application }).__app = app;
    (window as unknown as { __xrComfort: unknown }).__xrComfort = xrComfort; // ?debug=1 scene-graph probe
    (window as unknown as { __viewMorph: unknown }).__viewMorph = viewMorph; // S346 ?debug=1: the morph, for probes
    // ?debug=1 ledger probe (read-only review aid): prior sessions could only
    // verify filings via the witness surface as a proxy — this closes that gap.
    // Debug-gated; the in-memory-only invariant is about persistence, and this
    // neither persists nor transmits anything.
    (window as { __ledger?: () => unknown }).__ledger = () => JSON.parse(JSON.stringify(ledger));
  }
  // asset pipeline: preload real low-poly models BEFORE building the room, so
  // props with a `model` key spawn meshes. Only for reinterp — the shipped
  // baseline uses boxes, so loading models there is wasted work (and avoids the
  // vite dev-server public-file race on the pages that don't need them).
  if (options.reinterp === true) await preloadModels(app);

  let restoreEntrance: RestoreEntrance | null = null;
  let restoreSeatDone: (() => void) | null = null;
  const room = buildEra1Room(app, options.reinterp === true);
  /** ⚑ S374 / J18-B2 — Daniel's glass in a headset is ×1.2 about its centre (src/room/xrGlass.ts); every desk-monitor hit
   *  test and pointer reads its size through this, so a press lands where the bigger picture shows it */
  let deskGlassK = (): number => 1;
  /** the room is in front of the eye (not under the entrance's stars): the headset's glass may grow (xrGlass.ts) */
  const roomUp = (): boolean => !restoreEntrance?.blocking || !!restoreEntrance.flying;

  // ── the fluid trans niche + the cluster shell (reinterp only) ──
  // The niche is one lateral-arc alcove of facet-states (?facet= forces one
  // for review). Around it, the CLUSTER SHELL: the mirrored west alcove, the
  // aperture scrims (sealed → dim → open), the per-era light rigs, and the
  // dormant ceiling-witness shell — plus the point-cloud Close, built once.
  // ?layout=x — the disposition of the 360° space (Sérgio, Round 24). T (default)
  // keeps the back as a WALL (door + record spine). X opens that back into a 4th
  // ARM toward the ending. Same three room interiors; only the back changes.
  const layout: 'x' | 't' = runtimeQuery().get('layout') === 'x' ? 'x' : 't';
  let niche: FluidNiche | null = null;
  let ceiling: CeilingWitness | null = null;
  let cluster: ClusterShell | null = null;
  let e4Room: ReturnType<typeof buildE4Room> | null = null;
  /** S398 (A6): how far 2026's lamp has faded (0 lit … 1 only the screen), and the beats that move it */
  let e4Dusk = 0;
  /** ⚑ S414 — how far the studio's pale light has come in (0 her room … 1 the studio) */
  let studioK = 0;
  // ⚑ S412 (job 33 A5) — the room does not change in Act I: the fade no longer begins at her search (Act I's last beat), only once
  //   Second Thoughts has arrived ('bot', the seam); Parts B–C own what the room does after that
  const E4_DUSK_STEPS: readonly [E4Beat, number][] = [['bot', 0.4], ['map', 0.6], ['junie', 0.75], ['original', 0.9], ['tryon', 1]];
  const E4_DUSK_RATE = 0.04;   // per second: a fifth of the fade in five seconds
  let e4RoomTurnSeq = -1;
  let cloud: PointCloud | null = null;
  let sendRt: SendRuntime | null = null;
  let movementNodes: MovementNodes | null = null;
  // R28-2b: the tape system's pure logic (src/narrative/tapes.ts, mirrors
  // guide.ts's split) + its audio bus (src/audio/tapeAudio.ts). Both are
  // Era-1-only in effect (the boombox itself leaves the room at E2), but the
  // objects live for the app's lifetime — driveMorph() resets them on every
  // era shift rather than tearing them down.
  let tapes: TapeSystem | null = null;
  let tapeAudio: TapeAudioBus | null = null;
  let era3Devices: Era3Devices | null = null;
  /** ⚑ S390 (UiB job 25 Part B) — the three teaching TVs (src/room/teachingTv.ts): built below with the room, driven per frame */
  let teachingTvs: TeachingTvs | null = null;
  /** the clocks its triggers read: when kit-read and Dad's message were first seen, and the frame clock (seconds) */
  const tvClock = { kitReadAt: -1, dadReadAt: -1, now: 0 };
  /** ⚑ S445 — 2026's stream (respite) was up, or the headset on her face, last frame: the frame either begins, a set left beside her
   *  screen goes back to its shelf */
  let tvRespite = false, tvWorn = false;
  /** ⚑ S445 — seconds the catch-up's end card ("That's your week.") stands before the 2026 set's offer is made: a breath (S412's
   *  TV_AFTER_DAD went with Dad's link, unreachable since S412) */
  const TV_OFFER_BREATH = 1.2;
  /** seconds a due moment waits for a Lamby balloon to be read before it takes the floor (the balloon hides, then returns) */
  const TV_GUIDE_PATIENCE = 8;
  let tvGeneration = -1;
  /** ?debug=1 review aid: a probe arms an era's moment without walking to its beat (the walk proves the beat; this proves the TV) */
  const tvArmed = new Set<string>();
  /** ⚑ S392 — the words of Lamby's call while the TV's moment is taking the visitor there (undefined otherwise) */
  let tvCallText: string | undefined;
  if (options.reinterp === true) {
    niche = buildFluidNiche(app);
    niche.setFacet(options.facet ?? 'none');
    ceiling = buildCeilingWitness(app);
    // ⚑ S396 (UiB job 28 B4) — plain boxes batch as ONE draw, their colour in their vertices (batching.ts); ?novcbatch=1 = the A/B
    setVertexColourMerge(runtimeQuery().get('novcbatch') !== '1');
    cluster = buildClusterShell(app, room, niche, ceiling, layout, options.nobatch !== true);
    // ⚑ S396 (UiB job 28 B4) — what the seat cannot see is not drawn: a mesh wholly inside another room, behind a closed
    //   wall or outside a doorway's opening as seen from the eye (src/room/seatCull.ts). ?noseatcull=1 = the A/B escape.
    const seatCull = mountSeatCull(app, room, runtimeQuery().get('noseatcull') !== '1');
    if (runtimeQuery().get('debug') === '1') {
      (window as { __seatCull?: unknown }).__seatCull = seatCull;
      // the probe's A/B for the merge: rebake with it off or on (tools/s396-drawcalls-probe.mjs)
      const shell = cluster;
      (window as { __vcBatch?: unknown }).__vcBatch = { get on() { return vertexColourMergeOn(); }, set(on: boolean) { setVertexColourMerge(on); shell.rebake(); } };
    }
    cluster.onSpaceChange = () => { if (relocLeg) startMorphLayer(relocKey); };   // S347: the place's own sounds, as it changes
    e4Room = buildE4Room(app, room);
    // Completion belongs to the scripted leg, never to the visitor's subsequent look direction.
    e4Room.setConduct(() => {
      if (scriptedBusy() || os.e4?.stage !== 'closed' || voiceHeld() || voiceWanted()) return false;   // S390: after Dad's link has played
      // The walls, stripped belongings and grey bedding are ahead at the end of this turn.
      // 52 degrees in 9.2 s: smoothstep peak 8.5 degrees/s, inside the existing comfort envelope.
      commitLookOffset();
      startCamMove({ ...camPos, pitch: 0, yaw: 215 }, 9.2, true);
      e4RoomTurnSeq = camMoveSeq;
      return true;
    }, () => !camMove || camMoveSeq !== e4RoomTurnSeq);
    // ⚑ S108: see ClusterShell.setNeverBatch — handed over below, once
    //   EMPHASIS_PROPS is in scope (`applyNeverBatch()`).

    cloud = buildPointCloud(app, () => xr?.active ? logicalHead() : camera);
    // ⚑ S380 (UiB job 21 Part A) — Daniel's machine no longer stands back in the sky (closeMonitor.ts, retired): his
    //   CRT itself is the fifth place in the Close's row (src/room/closeCrt.ts, mounted by the point cloud)
    // the SEND seam (master script §4). HISTORICAL WRONG CLAIM: "no beat fires
    // it". S82 corrected that by inspection: the spine offers s1/s2 on E2's
    // ordinary path; s3/s4 remain inaccessible on Daniel's black E3 CRT. The
    // debug panel also carries review buttons for the filing/carry-back path.
    sendRt = createSendRuntime(room, niche);
    // R28-1: the movement node graph (floor markers at the existing camera
    // seats). Geometry/gating only — the camera cut lives in requestMove().
    movementNodes = buildMovementNodes(app);
    tapes = new TapeSystem();
    tapeAudio = new TapeAudioBus();
    // Session 37 (E3-i): THE THREE-SCREEN ROOM foundation — Room 2's workstation/
    // tablet/phone screens. Era-gated (setEra() below, alongside the room's
    // own era toggles); the movement nodes above (r2-tablet/r2-phone,
    // data/room/nodes.json) share this module's DEVICE_SEAT_POSES as their
    // authored source.
    era3Devices = buildEra3Devices(app);
    era3Devices.setHeadProvider(() => xr?.active ? logicalHead() : null);   // S270h: place things at the eyes in room coordinates
    // S149 — the held phone comes to where she is looking (R3-76): the seat's pose plus the drag
    era3Devices.setLookProvider(() => ({ pitch: camPitch + lookOffPitch, yaw: camYaw + lookOffYaw }));
    // ⚑ S374 / J18-B2 — in a headset 2016's flat panel and 2026's monitor grow ×1.2 about their glass (src/room/xrGlass.ts);
    //   the planes' hit tests read their own world size (era3Devices `hitPlane`)
    //   ⚑ S357az: about the foot of their stand on the desk, not the glass centre (his: "it lost the stand for the screen")
    //   ⚑ S357fr / 16-1 (his headset, 20 Nov: "Oh, it's a huge-ass screen … Quite unrealistic … the screen is still outside
    //   of the table") — 2016's panel no longer grows: it keeps its size (k 1) and comes nearer by XR_NEARER_2016 along +x
    //   (toward the chair). Derived, not eyeballed: the headset's eye is the seat's (−4.4, 1.16, 0.7) moved LEAN 0.15 m in
    //   (xrComfort.ts) → (−4.55, 1.16, 0.7). Grown ×1.2 the glass was 0.774 m (1.145 mm a pixel, 676 px) with its centre at
    //   (−5.327, 1.104), 0.779 m away: 0.0842° a pixel. At k 1 a pixel is 0.954 mm, so the same angle needs 0.649 m; with the
    //   centre at its own height (1.045, 0.115 m under the eye) that is x −4.55 − √(0.649² − 0.115²) = −5.189, 0.108 m in
    //   front of the glass's room place (−5.297). 2026's monitor is untouched (×1.2 about its foot, as S357az left it).
    const XR_NEARER_2016 = 0.108;
    for (const [screen, prop, desk] of [['era3-device-workstation', 'w_flatPanelBody', 'w_desk'], ['era3-device-monitor', 'e_monitor', 'e_desk']] as const) {
      const glass = app.root.findByName(screen) as pc.Entity | null;
      if (!glass) continue;
      const sc = glass.getLocalScale();
      const near2016 = prop === 'w_flatPanelBody' ? { k: 1, nearer: { x: XR_NEARER_2016, y: 0, z: 0 } } : {};
      mountXrGlass(app, glass, { w: sc.x, h: sc.z }, () => [room.props.get(prop)?.entity], roomUp, { footY: deskTop(desk), ...near2016 });
    }
    /**
     * ⚑ S394 (UiB job 27 Part B; S392, S390 before it) — THE LAMBY SET. The engine's half: when each era's moment is due and the
     * floor is free (`due` / `quiet`), and the eye a brought set faces (`eye`: the logical head in a headset, the camera
     * otherwise). NOTHING HERE MOVES THE CAMERA: job 26's conducted turn to the TV and back (and the headset's cut under the
     * dissolve) are gone — the set comes to the visitor (his 15 Nov: "on the headset there are no FADES"). The set's own half is
     * src/room/teachingTv.ts.
     *  · 1997: the fellowship's tape comes with the Un-Walk programme — due once Daniel has read its first step (kit-read),
     *    when no tape, prayer, chat, form, letter or journal is up and no voice is speaking (the programme's wizard may be
     *    open: it waits for him);
     *  · 2016: the course is assigned to Vera — due once Renata's testimony job is sent and she is back at a board at rest
     *    (the phone first delivers anything it holds: one voice at a time);
     *  · 2026: her father's link — due once Dad's message has been read and had its reading time (Dad's thread goes back to
     *    the list as the system takes the screen, as it does for every system beat), before the room's own turn.
     */
    teachingTvs = new TeachingTvs(app, {
      era: () => (closeStage ? 'close' : os.era),
      due: (tape) => {
        if (tvArmed.has(tape)) return os.era === (tape === '1997' ? 'e1' : tape === '2016' ? 'e3' : 'e4');
        // ⚑ S407 (UiB job 32, 97-7 / 97-8) — 1997's set has no moment of its own any more: it moved before he pressed, came
        //   before the fellowship path and went behind the CRT. 1997's "Did you know" names it and brings it (os.onPauseTv →
        //   TeachingTvs.bring); `arm` (?debug=1) still runs the old moment for the probes.
        if (tape === '1997') return false;
        // ⚑ S424 (UiB job 35 Part D, Act I beat 5) — 2016's OFFER is due once Lesson 1 is done and the Mentor's message (its
        //   answer) has landed; `quiet` then waits for that message's reading time and a board at rest
        // ⚑ S428 (UiB job 38 A2 row 3) — and not once Lesson 2 has been opened: Lesson 2 no longer waits for the offer, and the offer's
        //   words ("goes with this lesson") are not said after it
        // ⚑ S438 (UiB job 41 B7; his 28 Nov run: Heartwood never came — he opened Step 3 before the Mentor's message, while This week
        //   names the set) — if it has not come by then, it is due again once the training is done: offered at the next rest (`quiet`),
        //   with its own words (`callLine`). Still once (the moment runs once), in Lambient's balloon, inside the eight.
        if (tape === '2016') {
          const q3 = era3Devices?.debugQueue();
          if (os.era !== 'e3' || !q3) return false;
          return (ledger.records.includes('e3-job:testimony') && q3.phone.delivered('mentor') && !q3.placesOpened) || q3.trainingOver;
        }
        // ⚑ S412 (UiB job 33 Part A; 26-4, 26-5) — 2026's set has no moment of its own any more: the parents' course comes
        //   through Mum's email, and only if Maya presses its link (os.e4.browser.onHedge → TeachingTvs.bringBeside). Dad's read
        //   no longer sends it (his: "a course for parents, so it doesn't make sense that the father would send it").
        // ⚑ S445 (UiB job 42 Part E item 3; his 28 Nov: LambyVision "didn't appear at all as a suggestion") — and now an OFFER
        //   (teaching_tvs.json 2026 `offer`), as 2016's Heartwood is (job 41 B7): due only while the act rests for it, at the catch-up's
        //   end card (E4Acts.tvRest), and only if she has not reached the set herself (Mum's link lights it)
        if (tape === '2026') return os.era === 'e4' && !!os.e4?.browser.acts.tvRest && teachingTvs?.tvs['2026'].state === 'off';
        return false;
      },
      quiet: (tape, dueFor) => {
        // (not os.sendOfferPending: in 2026 it reads true for the whole era — e4HoldsTheSpine — and there is no send in 1997 or 2016)
        if (scriptedBusy() || os.paused || gameMenuBus.isOpen || os.updateArmed || voiceHeld() || camMove) return false;
        if (devices && cluster && devices.held(cluster.era)) return false;   // a game in the hand is played out first
        if (os.lambyGuide.active && dueFor < TV_GUIDE_PATIENCE) return false;   // a balloon is read first; then it waits for the TV
        if (tape === '1997') {
          return os.inDesktop && !os.toastUp && !(tapes?.isPlaying) && !(pcPrayer && !pcPrayer.paused && !pcPrayer.ended)
            && !os.irc?.open && !os.packet?.open && !os.diary?.open && !os.provotype && !os.kit?.onPrayerPage && !os.kit?.dialing;
        }
        // ⚑ S438 (B7) — after the training, the board at rest: nothing over it (the memory card, a page), nothing on the phone being read
        if (tape === '2016') { const q3 = era3Devices?.debugQueue(); return !!q3?.tvMomentFree && !era3Devices?.phoneInHand && (!q3.trainingOver || q3.heartwoodRest); }
        // ⚑ S445 — 2026's offer: at the rest, when nothing else speaks (L silent, no notification, no film), no person's words are
        //   open (never in a felt beat), never in the stream (respite), and L's window is open (its balloon is drawn there)
        if (tape === '2026') {
          const a = os.e4?.browser.acts, s = a?.screen;
          return !!a && !!s && a.tvRest && !a.feltNow && !s.originalShown && !s.speaking && !s.typing && !s.desk.speaking && !a.floor && !a.respite
            && !a.stream.on && !s.lFolded && !os.e4!.browser.guideSilent && dueFor >= TV_OFFER_BREATH;
        }
        return false;
      },
      held: () => os.paused || gameMenuBus.isOpen,
      eye: () => (xr?.active ? logicalHead() : camera),
      camera: () => (xr?.active ? null : camera.camera ?? null),
      xr: () => !!xr?.active,
      // (⚑ S445 — 2026's moment is her offer now: Dad's old link, S390's announce, is never shared by it)
      announce: (tape) => { if (tape === '2026' && os.e4?.browser.storyStep !== 'acts') os.e4?.browser.dadSharesTape(); },
      // ⚑ S392 — Lamby's call: os.tvCall feeds the guide's input; the balloon is up while its rung is the call's. ⚑ S394: the
      //   guide's balloon for the call (and the later offer) is drawn IN VIEW by the set's card, not on the glass
      call: (_tape, text) => { tvCallText = text ?? undefined; os.dirty = true; },
      callOpen: () => os.lambyGuide.view.rung === 'tvcall' && os.lambyGuide.active,
      guidePress: (id) => { os.lambyGuide.press(id); os.dirty = true; },
      letGo: () => { os.lambyGuide.letGo(); os.dirty = true; },   // ⚑ S431: 2016's offer left unanswered closes itself, logged as a let-go
      // ⚑ S438 (B7) — 2016's offer made after the training says so ("Your training is done. Heartwood, Session Two, is on the TV by the door…")
      callLine: (tape) => (tape === '2016' && era3Devices?.debugQueue().trainingOver ? TV_WORDS.lamby.call.e3Later : undefined),
      // ⚑ S425 — on a computer, 2016's set brought beside the monitor turns the look (as little as it takes) so the set can stand
      //   large enough to read at the monitor's left, the monitor whole; it gives the look back when she puts the set back. A free
      //   move (her drag takes it at any time); never under the gyro. In a headset none: the set comes to the eye (the "no
      //   conducted turns there" reason was withdrawn by his 2 Dec: "I didn't say that as rule"). ⚑ S453 — and it stays none at his
      //   answer of 2 Dec on the headset's other moves: Lamby "only shows you with the line. and if done outside the screen than the
      //   line is the guide" (the set is brought before the eye, so nothing is out of view to show)
      // ⚑ S435 (UiB job 40 Part C, item 3) — on a phone or a tablet (`how`): the VIEW is taken to this facing by the browser's own
      //   conducted turn (smoothstep, `how.seconds` at the comfort law's pace; under reduced motion startCamMove's covered cut), drag
      //   riding on top as for every conducted move; under the gyro the rig turns by the yaw between the view and this facing, so the
      //   device's own look composes on top of it (the rig's pitch is the seat's: the device's pitch is its own). Never in a headset.
      look: (yaw, pitch, how) => {
        if (xr?.active) return;
        if (!how) { if (motionState === 'live') return; startCamMove({ x: camPos.x, y: camPos.y, z: camPos.z, pitch, yaw }, 1.0, false); return; }
        if (motionState === 'live') {
          const f = camera.forward, d = ((yaw - Math.atan2(-f.x, -f.z) * 180 / Math.PI + 540) % 360) - 180;
          startCamMove({ x: camPos.x, y: camPos.y, z: camPos.z, pitch: camPitch, yaw: camYaw + d }, how.seconds, true);
        } else startCamMove({ x: camPos.x, y: camPos.y, z: camPos.z, pitch, yaw }, how.seconds, true);
        tvTurnSeq = camMoveSeq;   // the set's own turn is not the story speaking (the `conduct` voice would send the set back)
      },
      // (⚑ S435 — under the gyro, the view's own facing: the device's look included)
      facing: () => {
        if (xr?.active) return null;
        if (motionState === 'live') { const f = camera.forward; return { yaw: Math.atan2(-f.x, -f.z) * 180 / Math.PI, pitch: Math.asin(Math.max(-1, Math.min(1, f.y))) * 180 / Math.PI }; }
        return { yaw: camYaw + lookOffYaw, pitch: camPitch + lookOffPitch };
      }
    });
  }
  // (the in-room cork board that used to be built here is RETIRED — decision
  // doc §1, Sérgio: "I would've liked the cork board to actually work, but
  // there've been so many issues with the design of it that I don't think
  // it's worth it." The wall keeps one surface, the record's own plane.)

  // ── the two surfaces ──
  const os = new DesktopOS({ reinterp: options.reinterp === true });
  // R28-4: hand the game menu's Leave button the real leave flow once it
  // exists — before this (e.g. during the pre-fiction orienting card),
  // gameMenuBus.leaveEngine is null and the menu falls back to a reload
  // (src/desktop/gameMenu.ts).
  if (options.reinterp === true) gameMenuBus.leaveEngine = () => os.leaveNow();
  if (runtimeQuery().get('debug') === '1') {
    // ?debug=1 OS probe (review aid, like __ledger): drive monitor clicks in
    // logical canvas coords without the world→screen projection dance
    (window as { __os?: DesktopOS }).__os = os;
    // ?debug=1 guide probe (R28-2a, read-only): the active side-message + the
    // retired set, so reviews can watch the thread without screenshot-chasing.
    (window as { __guide?: () => unknown }).__guide = () =>
      os.guide ? os.guide.snapshot() : null;
    // R28-2b tape probe (read-only, like __guide/__ledger)
    (window as { __tapes?: () => unknown }).__tapes = () =>
      tapes ? tapes.snapshot() : null;
    // Session 37 (E3-i) device-screen probe (read-only, like __os/__tapes):
    // the raw offscreen canvases, for pixel-probing shell content/lamb-marks
    (window as { __era3Devices?: () => unknown }).__era3Devices = () =>
      era3Devices ? era3Devices.debugCanvases() : null;
    // Session 38 (E3-ii) GraceQueue probe (review aid, like __os): the live
    // instance, so a review can drive its handleClick(x,y) in logical
    // workstation-canvas coordinates directly, without the world→screen
    // projection dance — mirrors __os's own established convention exactly.
    (window as { __graceQueue?: () => unknown }).__graceQueue = () =>
      era3Devices ? era3Devices.debugQueue() : null;
    // ⚑ S429 (?debug=1 only) — the sound the app itself is playing, and its mute and the menu's hold, for the music probe (a module
    //   imported again from the page can be a second copy after a hot reload: these are the app's own)
    (window as { __sound?: unknown }).__sound = { playingNow, setOneShotsMuted, setOneShotsPaused };
    // ⚑ S364 (job 14 B7) the console session, for review (?debug=1 only): light(), draw(), tap(u,v), stats
    (window as { __consoleSession?: unknown }).__consoleSession = consoleSession;
    // ⚑ S437 — the 5×7 type's merged dots, off and on (?debug=1 only): the probe draws one picture both ways and compares them
    (window as { __f57Merge?: unknown }).__f57Merge = setTextMerge;
    // ⚑ S390 — the teaching TVs (?debug=1 only): their state, hits and places for the walker and the probes; `play`/`press` are
    //   review aids for photographs and probes (a probe that proves a control presses it in the room, not through these)
    (window as { __teachingTv?: unknown }).__teachingTv = Object.assign(() => teachingTvs?.debug() ?? null, {
      play: (tape: '1997' | '2016' | '2026', t = 0) => teachingTvs?.tvs[tape].play(t),
      press: (tape: '1997' | '2016' | '2026', id: string) => teachingTvs?.tvs[tape].pressId(id),
      // ⚑ S394 — bring the set close / put it back (review aids for photographs; a probe that proves the press presses it)
      take: (tape: '1997' | '2016' | '2026') => { const tv = teachingTvs?.tvs[tape]; if (!tv) return; tv.wake(); tv.take(xr?.active ? logicalHead() : camera, !!xr?.active, xr?.active ? null : camera.camera); },
      putBack: (tape: '1997' | '2016' | '2026') => teachingTvs?.tvs[tape].putBack(null, 'visitor'),
      // ⚑ S412 — review aid: Mum's link's own bring (beside the monitor), without the press (a probe that proves the link presses it)
      beside: () => teachingTvs?.bringBeside(app.root.findByName('era3-device-monitor') as pc.Entity | null) ?? false,
      bringTo: (tape: '1997' | '2016' | '2026') => teachingTvs?.bringTo(tape) ?? false,   // ⚑ S425: as Bring it brings it (tools/s425-set-measure.mjs)
      fitAll: () => teachingTvs?.fitAll() ?? null,   // S394 fix: every caption and margin line drawn into the bar, measured
      inst: (tape: '1997' | '2016' | '2026') => teachingTvs?.tvs[tape] ?? null,   // S394 fix: the set itself (review aid)
      canvases: () => teachingTvs?.canvases() ?? {},
      uploads: () => (window as { __uploads?: number }).__uploads ?? 0,
      arm: (tape: string) => { tvArmed.add(tape); },
      heldClear: () => ({ clearance: heldClearance?.debug() ?? null, face: heldFaceScreen() }),   // S396: the probe
      noPrime: (on: boolean) => { TeachingTv.noPrime = on; }   // S396: the probe's control run (the MUTE fix off)
    });
    (window as { __consoleProbe?: unknown }).__consoleProbe = () => consoleSessionInternal.probe();
    (window as { __deviceDraws?: () => unknown }).__deviceDraws = () => era3Devices ? era3Devices.debugDraws() : null;
    // ⚑ S382 — Vera's notebook and Nuala's mug: what can be pressed now (the walker's map) and their state (a probe)
    (window as { __veraDesk?: () => unknown }).__veraDesk = () => era3Devices ? era3Devices.deskTargets() : [];
    (window as { __veraDeskDebug?: () => unknown }).__veraDeskDebug = () => era3Devices ? era3Devices.deskDebug() : null;
    Object.defineProperty(window, '__specks', { configurable: true, get: () => specks });   // .debug(), .glitch(s)
    // S61 FREE-CAMERA probe (?debug=1 only, write-only review aid — the
    // companion to __camProbe, which can only land on the three SEAT poses).
    // Room 2's seat sits 0.57 m from the workstation, so every prop-dressing review
    // in that room was being done through a screen that fills the frame, or by
    // dragging the view a few degrees at a time. This puts the camera anywhere
    // (and reads it back), which is how S61 surveyed Room 2's dressing and how
    // the relocation arc's own poses were checked frame by frame. It never
    // runs in play: `debugOn` is `?debug=1`.
    (window as { __camFree?: (x: number, y: number, z: number, pitch: number, yaw: number) => unknown }).__camFree =
      (x, y, z, pitch, yaw) => {
        camPos.set(x, y, z);
        camPitch = pitch;
        camYaw = yaw;
        camMove = null;
        return { pos: [camPos.x, camPos.y, camPos.z], pitch: camPitch, yaw: camYaw };
      };
    /**
     * ⚑ S72 THE COMFORT PROBE (`?debug=1`, read-only — the companion to
     * `__camFree`, which writes). The comfort law (0.43 m/s, 9.1 °/s) is the
     * only law in this piece that can hurt a person, and until now it was a
     * number a session happened to measure by hand: E3→E4 shipped at 3.667 m/s,
     * 8.5× the envelope, under a comment describing a rise the code never
     * performed, and nothing noticed for weeks.
     *
     * `tools/shots.mjs --comfort` samples this every frame through every driven
     * leg and differentiates it. `seq` is what makes that honest: it changes at
     * every leg boundary and at every CUT, so a pair of samples that do not
     * share a seq is discarded rather than reported as an infinite velocity.
     * `driven` distinguishes a curve in flight from the player simply sitting.
     */
    (window as { __camPose?: () => unknown }).__camPose = () => ({
      x: camPos.x, y: camPos.y, z: camPos.z, pitch: camPitch, yaw: camYaw,
      driven: !!camMove, seq: camMoveSeq,
      conducted: camMove?.conducted ?? false,
      arc: camMove?.arc ?? false,
      dur: camMove?.dur ?? 0,
      // ⚑ the MOVE's own clock, and it is the one the comfort check must
      // differentiate against. Wall-clock frame deltas measure the renderer:
      // headless swiftshader stutters, and dividing a normal step by a 100 ms
      // frame reported 2.8 m/s on a leg the curve runs at 0.44. `t` advances by
      // the app's own dt, so d(position)/d(t) is the velocity the curve
      // PRESCRIBES — what a player at a steady frame rate actually receives.
      t: camMove?.t ?? 0,
      leg: relocLeg, reloc: relocKey, descent: descentActive,
      // S346: the view morph (no fade to black) and the bed under it — read by tools/era-morph-probe.mjs
      blink: blinkPhase, morph: viewMorph.visible, morphCaptured: viewMorph.captured, bed: roomBed.current, layer: morphLayerName, xrBusy: xrComfort.busy, xrFollow: xrComfort.following,
      // ⚑ S85: the player's own look, reported SEPARATELY and deliberately so.
      // pitch/yaw above stay the curve's PRESCRIBED pose, which is the thing
      // the comfort law is about — folding a hand-drag into them would make
      // the audit report the player's wrist as leg velocity.
      lookYaw: lookOffYaw, lookPitch: lookOffPitch
    });
    // THE WAKE probe (read-only, like __guide; replaces S40's __preBoot):
    // the wake has no desktop-canvas surface to eyeball (the monitor is dark
    // until it ends), so this closes the same review gap __ledger did —
    // `k` is the light ramp, 0 = as-you-found-it, 1 = lit.
    (window as { __wake?: () => unknown }).__wake = () =>
      ({ active: wakeActive, t: wakeT, k: wakeLightK(wakeT) });
  }

  // ── the NARRATIVE SPINE (reinterp; real playthroughs only, not review
  // params): the script's beat conductor — era updates on documented
  // failures, send summonses, the bare final restart → the Close. The OS
  // performs; the engine moves the space; the spine decides when. ──
  let spine: Spine | null = null;
  let helper: Helper | null = null;
  let call: ReturnType<typeof mountCall> | null = null;
  // ⚑ S229 / W1-C13 — the years the 1997→2003 morph turns through (room/timePassing.ts)
  let timePassing: TimePassing | null = null;
  if (options.reinterp === true) {
    // S58: review params (?era=/?close=/?reveal=/?morphDemo=) used to skip
    // spine creation entirely via a `reviewMode` gate — the conductor stayed
    // null for the WHOLE session (nothing later re-creates it), so no send
    // ever armed and no update ever fired, and nothing on screen said why
    // (docs/REINTERP_PLAYTHROUGH_E2_2026-07-26.md ROOT CAUSE #1). The spine
    // is cheap and side-effect-free to seed — onEra() only sets a step and
    // resets a timer — so it is created unconditionally here, and the `?era=`
    // branch below seeds it to match the requested era. A review session now
    // drives the same conductor a linear playthrough does, instead of
    // silently lacking one.
    spine = createSpine(os, { onClose: () => enterClose() });
    // ⚑ S145 — THE MAP and THE HELPER (docs/reinterp/THE_WITNESS_SYSTEM_PLAN_2026-09-16.md
    //   §3B–C). The menu reads the map through the bus once an OS exists; the
    //   helper is frame chrome that shows the map's current hint when the
    //   player has stalled. Neither files. The helper is off while the machine
    //   waits dark (the off-hint owns that beat), while the OS is paused, and
    //   while the menu is open.
    gameMenuBus.mapSource = () => mapState(os);
    const guideIdleScale = (): number => {
      const review = Number(runtimeQuery().get('idlescale'));
      return (review > 0 ? review / 60 : 1) * (xr?.active ? 1 : window.matchMedia('(pointer: coarse)').matches ? 1 : 1.8);
    };
    os.guideIdleScale = guideIdleScale;
    const queueGuide = era3Devices?.debugQueue();
    let guideAtLaptop = false;
    /**
     * Lamby's take-me-there, after its press: on a screen the view turns to the surface (1.8 s, the screens' short turn).
     * ⚑ S453 (UiB job 43 Part B4; his 2 Dec, of the headset: "well this doesnt requeire the camera to move...", then "yes, so it
     * only shows you with the line. and if done outside the screen than the line is the guide") — IN A HEADSET NOTHING MOVES: no
     * turn, no re-formed room (it was one cut of the seat's facing under the comfort layer's dissolve whenever that facing was 20°
     * or more off the surface). Lamby shows the thing (`at`: the press on the surface's glass, in its logical pixels; without it the
     * glass's middle) with his line: the pointer on the glass when it is in view, and when it is out of view a line from him, in
     * view, to it (xrLayer `pointTo`).
     */
    const faceGuideSurface = (name: 'monitor' | 'laptop' | 'workstation', at?: { x: number; y: number; w: number; h: number } | null): void => {
      const surface = app.root.findByName(`era3-device-${name}`) as pc.Entity | null;
      if (!surface || scriptedBusy()) return;
      if (xr?.active) {
        xrLayer?.pointTo(era3Devices?.surfacePoint(name, at ? { x: at.x + at.w / 2, y: at.y + at.h / 2 } : null) ?? null);
        return;
      }
      const p = surface.getPosition(), dx = p.x - camPos.x, dy = p.y - camPos.y, dz = p.z - camPos.z;
      startCamMove({ ...camPos, pitch: Math.atan2(dy, Math.hypot(dx, dz)) * pc.math.RAD_TO_DEG, yaw: Math.atan2(-dx, -dz) * pc.math.RAD_TO_DEG }, 1.8, true);
    };
    // ⚑ S390 — Lamby's one offer per era to take a stalled visitor back to the teaching TV (src/narrative/lambyGuide.ts 'tv')
    os.tvOffer = () => (teachingTvs?.offerDue(os.era) ? teachingTvs.lambyLine(os.era) : undefined);
    os.onGuideTv = () => teachingTvs?.takeTo();
    // ⚑ S407 (97-8) — 1997's "Did you know" names the set (it is lit at rest from then) and its button brings it
    os.onPauseTv = () => teachingTvs?.bring() ?? false;
    os.pauseTvShown = () => teachingTvs?.introduce();
    os.tvLit = () => !!teachingTvs?.lit;
    os.tvCall = () => tvCallText;   // S392: Lamby's call while the moment takes the visitor to the TV
    os.guideExternal = () => {
      if (queueGuide) {
        queueGuide.lambyGuide = os.lambyGuide;
        queueGuide.callPending = os.era === 'e3' && !queueGuide.mirrorAvailable && ['phone', 'vote', 'cascade'].includes(mapState(os).current?.beat.id ?? '');
      }
      if (os.e4) {
        const b = os.e4.browser;
        b.lambyGuide = os.lambyGuide;
        b.onGuideLook = () => faceGuideSurface(b.guideSurface(), b.guideTargetRect());   // S453: in a headset, the line to what it shows
        // ⚑ S412 (job 33 Part A, beat 3) — Mum's link brings the Lamby set off its shelf to the side of the monitor (never in
        //   front of it); the director waits while it comes and while it plays (one voice at a time)
        b.onHedge = () => teachingTvs?.bringBeside(app.root.findByName('era3-device-monitor') as pc.Entity | null) ?? false;
        b.tvNow = () => ({ holding: !!teachingTvs?.holding, watching: !!teachingTvs?.watching, arriving: !!teachingTvs?.arriving, inFront: !!teachingTvs?.inFront });
        // ⚑ S445 (UiB job 42 Part E item 3) — the set's one 2026 offer is still to come or up: its moment not over, and the set not yet
        //   reached (her Watch on Mum's link lights it; so does the offer). The catch-up's end rests while this holds (e4ActOne.ts)
        b.tvOffer = () => { const m = teachingTvs?.moment('2026'); return !!m && m.stage !== 'done' && (m.running || teachingTvs?.tvs['2026'].state === 'off'); };
        b.tvOfferBrought = () => teachingTvs?.offerAnswer('2026') === 'brought';
        // ⚑ S413 (job 33 Part B, beat 6) — "I put something calming on your console": Open it brings the console off the bed to
        //   her, before the eye (heldDevice's grammar: the same take as 1997's FIT IN); the director waits while it is in her hands
        b.onConsole = () => { if (!devices || os.era !== 'e4') return false; devices.take('e4', xr?.active ? logicalHead() : camera); return devices.held('e4'); };
        b.consoleHeld = () => !!devices && devices.held('e4');
        // ⚑ S441 (UiB job 42 Part B item 4; his caution, 28 Nov: "be careful with this generous pause, what does it entail") —
        //   Second Thoughts' story clock counts only while its step is IN VIEW: this point of the monitor (u, v: 0…1 across and
        //   down) is in the headset within 32° across and 26° up or down of where the head looks, and on a computer or a phone
        //   inside the camera's view; never while something is held before the eyes, the game menu is open or the OS is paused
        b.inView = (u, v) => {
          if (gameMenuBus.isOpen || os.paused || anythingHeld()) return false;
          const mon = app.root.findByName('era3-device-monitor') as pc.Entity | null;
          if (!mon || !mon.enabled) return false;
          const p = new pc.Vec3();
          mon.getWorldTransform().transformPoint(new pc.Vec3(u - 0.5, 0, v - 0.5), p);
          const eye = xr?.active ? logicalHead() : camera;
          const d = p.clone().sub(eye.getPosition()), z = d.dot(eye.forward);
          if (z <= 0.05) return false;
          if (xr?.active) {
            return Math.abs(Math.atan2(d.dot(eye.right), z)) < 32 * pc.math.DEG_TO_RAD && Math.abs(Math.atan2(d.dot(eye.up), z)) < 26 * pc.math.DEG_TO_RAD;
          }
          const cam = camera.camera; if (!cam) return true;
          const sp = cam.worldToScreen(p, new pc.Vec3()), r = app.graphicsDevice.clientRect;
          return sp.x >= 0 && sp.x <= r.width && sp.y >= 0 && sp.y <= r.height;
        };
        // ⚑ S415 (job 33 Part D, beat 12) — the stream is cut: LambyVision, if it is playing, stops with its picture (26-22)
        b.onStopTv = () => teachingTvs?.freezeAll();
        // ⚑ S321 — 2026 v3: the screens turn her to the screen the story has moved to (no beat waits on a look)
        b.onFace = (s) => {
          if (scriptedBusy() || os.e4?.stage !== 'closed') return false;
          if (s === 'headset') {
            // ⚑ S413 (job 33) — in a headset nothing turns the head here: the device glows on the desk in front of the seat and the
            //   guide offers to put it on (its `headset` step); on a screen the camera still turns. (S413 cited a "no conducted turn
            //   in the headset" rule; his 2 Dec: "I didn't say that as rule".) ⚑ S453 — and so it stays, at his answer of 2 Dec on
            //   Lamby's take-me-there in the headset: "yes, so it only shows you with the line. and if done outside the screen than
            //   the line is the guide" (the visor is on the desk before the seat: nothing to point at off the view)
            if (xr?.active) return true;
            const v = app.root.findByName('era4-visor') as pc.Entity | null;
            if (!v) return true;
            const p = v.getPosition(), dx = p.x - camPos.x, dy = p.y - camPos.y, dz = p.z - camPos.z;
            startCamMove({ ...camPos, pitch: Math.atan2(dy, Math.hypot(dx, dz)) * pc.math.RAD_TO_DEG, yaw: Math.atan2(-dx, -dz) * pc.math.RAD_TO_DEG }, 1.8, true);
            return true;
          }
          // ⚑ S328 — ONE SCREEN: Kettle is a window on the monitor, so a turn "to" either window is a return to the
          //   seat's view — and none at all if she is already looking at the monitor (no needless conducted moves)
          const seat = seatPose(270);
          // ⚑ S453 (his 2 Dec: "yes, so it only shows you with the line. and if done outside the screen than the line is the guide")
          //   — in a headset the return to the monitor no longer moves the view (it was one cut of the seat's facing under the
          //   comfort layer's dissolve, when that facing had been moved off the monitor): when the monitor is out of view, Lamby's
          //   line leads to it (to the guide's balloon on it, when one is up); when it is in view, nothing
          if (xr?.active) { xrLayer?.pointTo(era3Devices?.surfacePoint('monitor', (() => { const r = b.guideTargetRect(); return r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null; })()) ?? null); return true; }
          if (angDist(camYaw + lookOffYaw, seat.yaw) < 18 && Math.abs(camPitch + lookOffPitch - seat.pitch) < 18
            && Math.hypot(camPos.x - seat.x, camPos.z - seat.z) < 0.05) return true;
          startCamMove(seat, 1.2, true);
          return true;
        };
      }
      if (scriptedBusy()) return { silent: true, voice: false };
      // ⚑ S390 — the teaching TV's conducted tape holds the floor: Lamby (and 1997's side-line) wait for it
      if (voiceHeld()) return { silent: false, voice: true };
      // ⚑ S428 (UiB job 38 B3/B4) — 2016: silent for what Lambient says unasked as before, but its button answers wherever it is drawn
      //   (`askOnly`); from the end of the training the chain names the step (its id keys the tips: the memory card and the kit keep
      //   theirs; an asked answer says the step's Lambient line)
      if (os.era === 'e3') {
        const c = queueGuide?.chainState;
        const page = queueGuide?.guidePageLine ?? null, cur = mapState(os).current?.beat;
        const beat = c ? { id: c.step === 'card' ? 'vera-install' : c.step.startsWith('kit') ? 'vera-kit' : 'chain-' + c.step, label: c.label, hint: c.lambient }
          // ⚑ S429 (UiB job 38 F2) — on a lesson's own page the asked line speaks to that page (the map's beat keeps its id: its tips)
          : page ? { id: cur?.id ?? 'page', label: cur?.label ?? '', hint: page } : undefined;
        // one voice at a time: Lambient's own lane, and her phone while a message is being read or her line types
        // ⚑ S438 (UiB job 41 B8b, B10) — and the press on her phone the step waits for, which Lambient's answer (or its Show me) rings
        return { silent: (queueGuide?.guideSilent ?? true) || !queueGuide?.guideAskable, voice: (queueGuide?.guideVoice ?? false) || !!queueGuide?.phone.voiceBusy, askOnly: !!queueGuide?.guideAskOnly, beat,
          ring: c?.ring.length ? c.ring : undefined, ringHere: c ? (c.step === 'end' ? c.lambient : c.hint) : undefined };
      }
      if (os.era === 'e4') {
        const active = os.lambyGuide.active;
        if (active && !guideAtLaptop && os.e4?.stage === 'closed') os.e4.browser.onFace?.('monitor');   // S328: L lives in the monitor's taskbar (no move if she is already facing it)
        guideAtLaptop = active;
        return { silent: os.e4?.browser.guideSilent ?? true, voice: os.e4?.browser.guideVoice ?? false };
      }
      guideAtLaptop = false;
      return { silent: false, voice: false };
    };
    os.onGuideFocus = id => { if (os.era === 'e3' && queueGuide?.focusGuideTarget(id)) faceGuideSurface('workstation', queueGuide.guideTargetRect(id)); };
    os.onGuidePress = (id) => {
      if (os.era === 'e3') queueGuide?.pressGuideTarget(id);
      // (⚑ S453 — the press's place on the glass is read before it is pressed: in a headset Lamby's line leads there)
      if (os.era === 'e4') { const r = os.e4?.browser.guideTargetRect(id) ?? null; const at = os.e4?.browser.pressGuideTarget(id); faceGuideSurface(at ?? 'monitor', r); }
    };
    os.onGuideMove = (target) => {
      if (scriptedBusy()) return;
      if (target === 'phone' && os.era === 'e3' && era3Devices && !era3Devices.phoneInHand) {
        era3Devices.noteSeat({ x: camPos.x, y: camPos.y, z: camPos.z, pitch: camPitch, yaw: camYaw });
        era3Devices.holdDevice('phone', { x: camPos.x, y: camPos.y, z: camPos.z, pitch: camPitch, yaw: camYaw });
      } else if (target === 'headset' && os.era === 'e4') os.e4?.wear();
      else requestMove(target);
    };
    const guideActivity = (): void => { os.idleSeconds = 0; os.lambyGuide.activity(); };
    window.addEventListener('pointerdown', guideActivity, true);
    window.addEventListener('pointermove', (e) => { if (e.buttons) guideActivity(); }, true);
    window.addEventListener('keydown', guideActivity, true);
    window.addEventListener('wheel', guideActivity, { capture: true, passive: true });
    helper = mountHelper({
      hint: () => nextHint(os),
      // ⚑ S223 cloud / W1-D7 (walkthrough 1: "The helper keeps showing lines while your story's videos play") — the
      //   helper's clock only counts stillness, and a player watching a video is still. While the fiction is playing
      //   by its own clock (os.fictionPlaying: his story's clips and page, Caleb's song, Lamby's video, the alert's
      //   timed holds) the line stays down and the idle wait restarts when it stops.
      enabled: () => !os.isOff && !os.paused && !os.hasLeft && !scriptedBusy() && !os.fictionPlaying
        && !os.guideSilence.silent && !os.guideSilence.voice && !mapState(os).quiet && !os.lambyGuide.active,
      // ⚑ S219 / W1-B6 — a mouse and a big screen: 1.8× the wait; a touch device or a headset: as written
      idleScale: guideIdleScale
    });
    // ⚑ S227 — THE CALL (src/frame/call.ts; his rule "take the viewer there"): the story's next thing, if it is away
    //   from the screen in front of her, is one press away. The phone comes to the eye; the headset goes on.
    timePassing = createTimePassing(app, () => !!app.xr?.active);
    const phoneCallsPicked = new Set<string>();
    call = mountCall({
      enabled: () => !os.isOff && !os.paused && !os.hasLeft && !scriptedBusy() && !gameMenuBus.isOpen && !os.testimony?.playbackActive && !os.lambyGuide.active && !os.guideSilence.voice && !mapState(os).quiet,   // W1-D7: the call waits while his story plays
      current: () => {
        const cur = mapState(os).current;
        if (!cur) return null;
        const id = cur.beat.id;
        if (cur.era === 'e3' && era3Devices?.phoneInHand) phoneCallsPicked.add(id);
        if (cur.era === 'e3' && !queueGuide?.mirrorAvailable && (id === 'phone' || id === 'vote' || id === 'cascade') && era3Devices && !era3Devices.phoneInHand && !phoneCallsPicked.has(id)) {
          return {
            id: 'phone', text: id === 'phone' ? callStrings.phone : callStrings.phoneLink,
            act: () => {
              phoneCallsPicked.add(id);
              const sp = { x: camPos.x, y: camPos.y, z: camPos.z, pitch: camPitch, yaw: camYaw };
              era3Devices?.noteSeat(sp);
              era3Devices?.holdDevice('phone', sp);
            }
          };
        }
        const shell = os.e4;
        if (cur.era === 'e4' && id === 'headset' && shell && !shell.worn) {
          return { id: 'headset', text: callStrings.headset, act: () => shell.wear() };
        }
        return null;
      }
    });
    // ⚑ S147 — THE HEADSET'S INPUT AND THE FRAME'S XR FACE (frame/xrInput.ts,
    //   frame/xrFrame.ts). The trigger is the tap and goes through the same
    //   `resolveTapRay` a mouse tap does; the grip is Esc, through the same
    //   bus; the menu, the map and the helper's line hang on planes in front
    //   of the head while the session is immersive. Driven moves swallow the
    //   trigger exactly as they swallow a pointer (S86).
    /** ⚑ S209 / A24 (REVIEW_ROUND_5, ERA26-04) — Start again is a reload: the only restart that truly wipes the
     *  session (no storage, ever). In a headset the reload ends the immersive session, so it says so first, on the
     *  frame's own plate, and gives the visitor a moment to read it. Outside a headset it is immediate, as before. */
    function restartPiece(): void {
      if (!xr?.active) { restartVisit({ armed: true }); return; }
      xrFrame?.close();
      xrFrame?.setHint(menuStrings.xrRestartNote);
      window.setTimeout(() => restartVisit({ armed: true }), 3200);
    }
    xrFrame = mountXrFrame(app, camera, {
      // ⚑ S436 (UiB job 41 B20; his 28 Nov: "shouldn't it also go to the fake Wikipedia page?") — the headset's Leave is the browser's
      //   Leave: the session ends and the Leave page (the plain article, with its ways back) is what the Quest Browser's window shows,
      //   once the session has ended. It was the old Leave for good (the ledger wiped, the "You left." screen): that is the page's own
      //   last link, as in the browser (src/desktop/gameMenu.ts `doLeave` / `leaveForGood`).
      onLeave: () => {
        const show = (): void => mountLeavePage().show(() => { os.leaveNow(); gameMenuBus.close(); });
        if (xr?.active) { xr.once('end', show); xr.end(); } else show();
      },
      onRestart: () => restartPiece(),
      onRecentre: () => xrComfort.calibrate(),
      onDesk: () => xrLayer?.matchTable(),
      onSources: () => siteViewerBus.open('hub'),
      onLexicon: () => siteViewerBus.open('lexicon'),   // S379
      deskLift: () => xrComfort.deskLift   // S432: the helper's plate goes with Match my table's lift
    });
    // ⚑ S291 — the era websites, in the headset: a window that comes to the visitor (frame/siteViewer/xrMount.ts)
    siteViewerXr = mountSiteViewerXr(app, camera, {
      layerId: xrFrame.layerId, suspendMenu: (on) => xrFrame?.suspend(on), note: (t, sec, above) => xrFrame?.notice(t, sec, above), minimisedNote: (v) => xrWindowNote(v, 'Minimised'),
      closeNote: (v) => xrWindowNote(v, 'Close')
    });
    siteViewerBus.xrActive = () => !!xr?.active;
    siteViewerBus.atClose = () => !!cloud?.visible;   // ⚑ S448: the Lexicon at the Close carries the machine's toolbar
    let teamSkipPresses: number[] = [];   // S339: the team skip (debug builds only)
    /**
     * ⚑ S467 (UiB job 44 Part C item 1; his "okay" to the research's pulse, 28 Nov; the orchestrator's ruling, 6 Dec) — THE PRESS'S PULSE
     * COMES ONLY ON A LIT THING (frame/xrInput.ts asks this just before a press acts): the menu's row under the ray, the site window's
     * control, the setup's button in the stars, S406's ring on a screen (1997–2003's desktop, 2016's workstation and phone, 2026's
     * monitor), or a thing in the room the name tag names (the press resolver takes the same things). Never on a miss. IN A FELT OR
     * RESPITE BEAT, ONLY THAT BEAT'S OWN PRESSES: 1997's diary or packet and 2003's thread with Caleb (their own window's rects), 2016's
     * personal moments (her phone: the phone in the hand, the Handset Window's `mirror:` rects), 2026's felt beats and the stream (the
     * presses the act waits on, `acts.path`, and Kettle's own thread while it is open) — never Lamby's tray, the taskbar or a thing in
     * the room.
     */
    /** ⚑ S471 — a felt or respite beat is up now (the same reading as the pulse's, xrPressLit), and whether the lit control under the ray
     *  is that beat's own: 1997's diary or packet and 2003's thread with Caleb (os), 2016's personal moments (her phone), 2026's felt beats
     *  and the stream (acts.path, Kettle's own thread) */
    function xrQuietNow(): { quiet: boolean; own: boolean; lit: boolean } {
      const desk = os.xrLit(), dev = era3Devices?.xrLit() ?? null, room = !!aimName;
      const era = cluster?.era ?? os.era;
      let quiet = false, own = false;
      if (era === 'e1' || era === 'e2') { quiet = desk.quiet; own = desk.own; }
      else if (era === 'e3') { quiet = !!era3Devices?.debugQueue()?.personalQuiet; own = !!dev && (dev.screen === 'phone' || dev.id.startsWith('mirror:')); }
      else if (era === 'e4') {
        const b4 = os.e4?.browser;
        quiet = !!b4 && (b4.acts.feltNow || b4.acts.respite || b4.messenger.felt);
        own = !!b4 && !!dev && (b4.acts.path.includes(dev.id) || (b4.messenger.felt && b4.messenger.targets.some((t) => t.id === dev.id)));
      }
      return { quiet, own, lit: desk.id !== null || !!dev || room };
    }
    function xrPressLit(): boolean {
      if (gameMenuBus.isOpen) return !!xrFrame?.hovered();
      if (siteViewerXr?.isOpen) return siteViewerXr.hovered();
      if (restoreEntrance?.blocking) return restoreEntrance.lit();
      const q = xrQuietNow();
      if (!q.lit) return false;
      return !q.quiet || q.own;
    }
    /**
     * ⚑ S467 (UiB job 44 Part C item 2; research RESEARCH_XR_CONTROLLER_ONBOARDING_2026-11-28.md §3.2) — THE FIRST NEED OF EACH CONTROL,
     * ONCE A VISIT (memory only). The frame's small tooltip plate (xrFrame `setLesson`): the controller in the hand that points, the
     * button the moment needs lit, beside where the ray already is. Never hung on a look, never over the menu, never while something is
     * held before the eyes. One at a time, in this order:
     *   · the trigger: from the first moment in the headset until the first press (that press sets the seat: "Sit comfortably…");
     *   · Lamby's Show me (the balloon pointing at the step's press): the trigger, until the press, the balloon's end, or B / Y. It is the
     *     balloon's own picture, not another balloon: inside the eight, silent in felt and respite beats as the guide is;
     *   · the grip: on a thing that can be picked up, in place of the S359 grip icon, until the first time something is carried;
     *   · the thumbstick: on a surface whose words go on past its window, until the stick scrolls, or for 8 s in all (a hint about a
     *     choice, not a press anything waits on).
     * Hands only (no controller held): the pinch for the trigger, the pinch held for the grip; the stick has no hand form.
     * ⚑ S471 (UiB job 44 Part D, carry (c): THE ORCHESTRATOR'S CALL, 7 Dec, applying the felt law — CLAUDE.md: `felt` is "bare: no
     *   Assistant, no satire, no mechanics") — THE GRIP'S AND THE THUMBSTICK'S CARDS WAIT OUT A FELT OR RESPITE BEAT (xrQuietNow: Daniel's
     *   diary or packet, Caleb's thread, Vera's personal moments, 2026's felt beats and the stream): nothing is shown, nothing counted
     *   (the stick's 8 s do not run), and the card comes when the beat ends, as Lamby's picture already waits (the guide is silent there).
     *   Caleb's thread is longer than its window: before this, the stick's card could hang over it. The S359 icon is as it always was.
     */
    const xrLessons = { trigger: false, grip: false, stick: false, stickShown: 0, lambyOff: '' };
    const STICK_LESSON_S = 8;
    const lambyLessonKey = (): string => { const v = os.lambyGuide.view; return os.lambyGuide.active && (v.rung === 'show' || v.rung === 'start' || v.rung === 'file') ? `${v.era}|${v.beat}|${v.rung}|${v.targets.join(',')}` : ''; };
    const xrLessonPressed = (): void => { if (!xr?.active) return; xrLessons.trigger = true; const k = lambyLessonKey(); if (k) xrLessons.lambyOff = k; };
    function xrStickRoom(): boolean {
      if (siteViewerXr?.isOpen) return siteViewerXr.stickRoom();
      if (os.era === 'e3') return !!era3Devices?.phoneStickRoom();
      if (os.era === 'e4') return !!os.e4?.browser.stickRoom;
      return os.stickRoom();
    }
    function tickXrLessons(dt: number, aimShown: string | null | false | undefined): void {
      if (!xrFrame) return;
      if (grabbingSource) xrLessons.grip = true;   // carried once (marked while it is held, before the plate stands down for it)
      if (!xr?.active || gameMenuBus.isOpen || anythingHeld()) { xrFrame.setLesson(null, null); return; }
      const hand = xrInput?.primaryHand() ?? 'right', ctl = !!xrInput?.controllerIn();
      const end = xrInput?.end() ?? null, at = end ? end.point : null;
      if (!xrLessons.trigger) { xrFrame.setLesson({ kind: ctl ? 'trigger' : 'pinch', hand }, at); return; }
      const lk = lambyLessonKey();
      if (lk && lk !== xrLessons.lambyOff) { xrFrame.setLesson({ kind: ctl ? 'trigger' : 'pinch', hand }, at); return; }
      if (!lk) xrLessons.lambyOff = '';
      if (xrQuietNow().quiet) { xrFrame.setLesson(null, null); return; }   // S471 (c): a felt or respite beat stays bare
      if (!xrLessons.grip && aimShown && aimPick && aimAt) {
        xrFrame.setGrip(null);
        xrFrame.setLesson({ kind: ctl ? 'grip' : 'pinchHold', hand }, xrComfort.physicalPoint(new pc.Vec3(aimAt.x, aimAt.y, aimAt.z)), 0.12);
        return;
      }
      if (!xrLessons.stick && ctl && end?.landed && xrStickRoom()) {
        xrLessons.stickShown += dt; if (xrLessons.stickShown >= STICK_LESSON_S) xrLessons.stick = true;
        xrFrame.setLesson({ kind: 'stick', hand }, at); return;
      }
      xrFrame.setLesson(null, null);
    }
    xrLessonTick = tickXrLessons;
    let stickAt = 0; const STICK_PX_2026 = 288;   // S436: the stick's last scroll (ms), and 2026's speed at full tilt (px a second)
    xrInput = mountXrInput(app, {
      // ⚑ S343 / T11 — a ray that lands on the monitor presses where it lands, even with a hand on the desk mouse
      onSelect: (physicalRay) => { xrLessonPressed(); roomBed.retry(); if (!xrComfort.calibrated) { xrComfort.calibrate(); xrFrame?.setHint(null); return; } if (xrComfort.busy) return; if (siteViewerXr?.pressRay(physicalRay)) return; const ray = xrComfort.logicalRay(physicalRay); if (xrFrame?.pressTab(physicalRay)) return; if (restoreEntrance?.blocking) { noteHumanInput(); startFirstBed(); restoreEntrance.press(physicalRay); return; } if (document.getElementById('lambyos-home')) return; noteHumanInput(); teachingTvs?.prime(); os.lambyGuide.activity(); if (descentActive || scriptedBusy() || os.paused) return; if (teachingTvs?.pressCard(ray) || (teachingTvs?.holding && teachingTvs.pressHeld(ray))) return; if (!toDesktopR(ray) && xrLayer?.mouseClick()) return; if (xrLayer?.pressLamby(physicalRay, (r) => xrComfort.logicalRay(r))) return; resolveTapRay(ray); },   // A22: the tab first
      // ⚑ S271 (his 31 Oct: "I entered the menu, but I cannot get out") — a press that misses the menu closes it, as
      //   Resume does; the menu is never a room you have to find the door of
      onMenuSelect: (ray) => { xrLessonPressed(); if (document.getElementById('lambyos-home')) return; if (siteViewerXr?.pressRay(ray)) return; noteHumanInput(); if (xrFrame && !xrFrame.press(ray)) gameMenuBus.close(); },
      onSqueeze: () => { if (document.getElementById('lambyos-home')) return; noteHumanInput(); roomBed.retry(); if (siteViewerXr?.isOpen) { siteViewerXr.close(); return; } gameMenuBus.toggle(); },
      menuOpen: () => gameMenuBus.isOpen,
      layers: [xrFrame.pointerLayerId],   // S406 / H1: drawn after the frame's planes (the site window, the menu)
      toSceneRay: ray => xrComfort.logicalRay(ray),
      fromScenePoint: point => xrComfort.physicalPoint(point),
      onGrab: (source, physical) => {
        if (xrComfort.busy || !xrComfort.calibrated || !cluster || !os.inDesktop || grabbingSource) return false;
        const ray = xrComfort.logicalRay(physical); poseGrabHand(ray);
        // ⚑ S270g / VR-08 — 2026's visor is taken by hand (a grip or a held pinch within reach of it), carried, and
        //   put on by bringing it to the face. The press near it still works as before.
        // ⚑ S270h / VR-03 — 2016: Vera's phone is taken in the hand the same way, and is the era's main surface there
        // ⚑ S436 (UiB job 41 B15; his 2026, 28 Nov: "when I press the side button on the right controller the headset pops in and
        //   out … why is the headset now in front of me") — the visor and Vera's phone are taken only by a hand that REACHES them or
        //   points AT them (`takes`). Any grip within 0.35 m of the visor took it (0.3 m of the phone): his right hand resting on the
        //   desk by the headset took it on every squeeze (into his hand, in front of him) and put it back on release, and the grip never
        //   opened the menu there. Now that squeeze opens the menu, as the grip does everywhere away from a device.
        const phone = cluster.era === 'e3' ? era3Devices?.phoneScreen : null;
        if (phone?.enabled && takes(ray, phone.getPosition()) && era3Devices?.carryPhone(ray.p0.clone().add(ray.p1.clone().sub(ray.p0).normalize().mulScalar(0.07)))) {
          grabbingSource = source; carryingPhone = true; phoneBuzzSeen = era3Devices.phoneBuzz; return true;
        }
        const rest = cluster.era === 'e4' ? era3Devices?.visorRest : null;
        if (rest && takes(ray, rest) && era3Devices?.carryVisor(ray.p0.clone().add(ray.p1.clone().sub(ray.p0).normalize().mulScalar(0.08)))) {
          grabbingSource = source; carryingVisor = true; return true;
        }
        if (!devices?.grab(ray, cluster.era, grabHand, logicalHead().getPosition().clone())) return false;
        grabbingSource = source; grabbingEra = cluster.era; return true;
      },
      onHold: (source, physical) => {
        if (carryingPhone && source === grabbingSource) {
          const r = xrComfort.logicalRay(physical);
          era3Devices?.carryPhone(r.p0.clone().add(r.p1.clone().sub(r.p0).normalize().mulScalar(0.07)));
          // the group writes: the hand holding it feels it
          if (era3Devices && era3Devices.phoneBuzz !== phoneBuzzSeen) {
            phoneBuzzSeen = era3Devices.phoneBuzz;
            const pad = source.gamepad as (Gamepad & { hapticActuators?: { pulse?(v: number, ms: number): void }[] }) | null;
            try { pad?.hapticActuators?.[0]?.pulse?.(0.6, 90); } catch { /* no actuator */ }
          }
          return;
        }
        if (carryingVisor && source === grabbingSource) {
          const r = xrComfort.logicalRay(physical), at = r.p0.clone().add(r.p1.clone().sub(r.p0).normalize().mulScalar(0.08));
          const eye = xrComfort.logicalPoint(camera.getPosition());
          if (at.distance(eye) < 0.24) { era3Devices?.carryVisor(null); carryingVisor = false; grabbingSource = null; e4Bridge()?.shell()?.wear(); return; }
          era3Devices?.carryVisor(at); return;
        }
        if (source !== grabbingSource || !grabbingEra) return;
        if (xrComfort.busy || cluster?.era !== grabbingEra || gameMenuBus.isOpen) { devices?.release(grabbingEra); grabbingSource = null; return; }
        poseGrabHand(xrComfort.logicalRay(physical)); devices?.follow(grabbingEra, grabHand, logicalHead().getPosition().clone());
      },
      onRelease: source => { if (carryingPhone && source === grabbingSource) { era3Devices?.carryPhone(null); carryingPhone = false; grabbingSource = null; return; } if (carryingVisor && source === grabbingSource) { era3Devices?.carryVisor(null); carryingVisor = false; grabbingSource = null; return; } if (source === grabbingSource && grabbingEra) { devices?.release(grabbingEra); grabbingSource = null; grabbingEra = null; } },
      onTouch: (source, physical) => {
        if (!devices || !cluster) return null;
        const ready = os.inDesktop && xrComfort.calibrated && !xrComfort.busy && !gameMenuBus.isOpen
          && !siteViewerXr?.isOpen && !restoreEntrance?.blocking && !descentActive && !scriptedBusy() && !os.paused
          && !document.getElementById('lambyos-home');
        const contact = devices.touch(source, ready && physical ? xrComfort.logicalPoint(physical) : null, cluster.era);
        if (contact) { noteHumanInput(); os.lambyGuide.activity(); }
        return ready && devices.held(cluster.era) ? contact : null;
      },
      canPoke: physical => {
        if (siteViewerXr?.touches(physical)) return true;   // S291: the site window and its tab take a fingertip too
        if (xrFrame?.touches(physical)) return true;   // S270f: the wrist tab and the open menu take a fingertip too
        if (!cluster || !os.inDesktop || xrComfort.busy || gameMenuBus.isOpen) return false;
        if (devices?.held(cluster.era)) return false; // S306: direct touch owns the held game, never an earlier ray poke
        const target = devices?.aim(xrComfort.logicalRay(physical), cluster.era);
        return !!target && !target.endsWith(':pick') && !target.endsWith(':drop');
      },
      onKey: key => {
        if (key === 'b') { const k = lambyLessonKey(); if (k) xrLessons.lambyOff = k; }   // S467: B / Y puts Lamby's picture away
        // ⚑ S376 (his ruling on Part A, 12 Nov: the website a Close panel opens "easy to close") — B / Y is the headset's
        //   back: it closes the website window first, before anything else hears it
        if (key === 'b' && siteViewerXr?.isOpen) { siteViewerXr.close(); return; }
        // ⚑ S340 — THE TEAM'S SKIP (his 8 Nov headset note, T48): in the test build only (`?debug=1`), pressing the
        //   controller's upper face button (B/Y) ten times within five seconds jumps to the start of the NEXT era
        //   (1997 → 2003 → 2016 → 2026), seated. A visitor's build never has it.
        if (key === 'b' && cluster && runtimeQuery().get('debug') === '1') {
          const now = performance.now();
          teamSkipPresses = teamSkipPresses.filter(t => now - t < 5000); teamSkipPresses.push(now);
          if (teamSkipPresses.length >= 10) {
            teamSkipPresses = [];
            const order: EraKey[] = ['e1', 'e2', 'e3', 'e4'];
            const i = order.indexOf(cluster.era);
            if (i >= 0 && i < order.length - 1) { xrFrame?.notice(`Team skip → ${['1997', '2003', '2016', '2026'][i + 1]}`, 2); gameMenuBus.jumpToEra?.(order[i + 1]); }
            return;
          }
        }
        if (cluster && !gameMenuBus.isOpen && !siteViewerXr?.isOpen) devices?.key(key, cluster.era);
      },
      // ⚑ S383 (his: "grabbing the scroll marker and pull it up and down to scroll") — the site window's scroll thumb, taken by
      //   the ray with the trigger held (or a pinch) and carried; the thumbstick and ▲ ▼ stay as they were
      onDragStart: (_source, ray) => !!siteViewerXr?.isOpen && siteViewerXr.grabStart(ray),
      onDragMove: (_source, ray) => { if (siteViewerXr?.grabbing) siteViewerXr.grabMove(ray); },
      onDragEnd: () => { siteViewerXr?.grabEnd(); },
      // ⚑ S328 — and in 2026 the stick scrolls Kettle's open thread (time by scroll, his ruling) when the sites are shut
      // ⚑ S429 (UiB job 38 C1) — and in 2016 it scrolls the thread open on her phone, line by line (≤ 7 a second)
      // ⚑ S436 (UiB job 41 B18; his 28 Nov: "make sure that all of the scrolling actions can be used [with] the joystick") — and in 1997
      //   Rob's DM, in 2003 Caleb's thread (os.stickScroll); 2026's speed is by the second now (STICK_PX_2026), not by the frame (4 px a
      //   frame was 288 px a second at 72 fps and 360 at 90): `stickDt` is the time since the stick last scrolled (≤ 50 ms), so a second
      //   controller's stick in the same frame adds nothing
      onStick: (_x, y) => {
        if (Math.abs(y) > 0.35 && xrStickRoom()) xrLessons.stick = true;   // S467: the stick used where it scrolls: its lesson is done
        if (siteViewerXr?.isOpen) { siteViewerXr.stick(y); return; }
        if (os.era === 'e3') { if (!gameMenuBus.isOpen) era3Devices?.phoneStick(y); return; }
        if (Math.abs(y) <= 0.2 || gameMenuBus.isOpen || anythingHeld()) return;   // a handheld before the eyes takes the stick as its own
        const now = performance.now(), dt = Math.min(0.05, Math.max(0, (now - stickAt) / 1000)); stickAt = now;
        if (os.era === 'e4') os.e4?.browser.scrollAt(null, null, y * STICK_PX_2026 * dt);
        else os.stickScroll(y, dt);
      },
      // ⚑ S432 — the hands' line (`handsLine`, above): a hand alone makes it due (never from Home's window: that press is Home's); a
      //   controller takes it down, only when it is the notice showing
      onPressBy: (by) => {
        if (by === 'controller') { if (handsLine === 'due') handsLine = 'unsaid'; else if (xrFrame?.noticeNow() === menuStrings.xrHandsOnly) xrFrame.notice(null); return; }
        if (by === 'hand-alone' && handsLine === 'unsaid' && !document.getElementById('lambyos-home')) handsLine = 'due';
      },
      // S271 (his 31 Oct: the hands are "a bit too white… a little bit too garish for your headset") — the frame's
      //   mid grey, not its near-white ink
      wandColor: new pc.Color().fromString(FRAME.faint),
      lit: () => xrPressLit()   // S467: the pulse only on a lit thing
    });
    // ⚑ S270g — the headset's own layer: the table, Lamby in the room, the visor's lens (the dollhouse went in S346)
    xrLayer = mountXrLayer(app, {
      head: camera, comfort: xrComfort, input: xrInput, frame: xrFrame,
      strings: { ask: menuStrings.xrDeskAsk, done: menuStrings.xrDeskDone, none: menuStrings.xrDeskNone, offer: menuStrings.xrDeskOffer,
        held: menuStrings.xrDeskHeld, settling: menuStrings.xrDeskSettling, count: menuStrings.xrDeskCount },   // S436: what it reads while it waits
      era: () => cluster?.era ?? os.era,
      guideShowing: () => os.lambyGuidePaint.balloon,
      bodyOut: (out) => { if (guideBody.inRoom !== out) { guideBody.inRoom = out; os.dirty = true; } },
      guideYes: () => { os.lambyGuide.press(os.lambyGuide.view.act ? 'lg-take' : 'lg-show'); os.dirty = true; },
      visorWorn: () => (cluster?.era ?? os.era) === 'e4' && !!e4Bridge()?.shell()?.pinned,
      inRoom: () => !restoreEntrance?.blocking && !os.setup?.open && !document.getElementById('lambyos-home'),
      held: () => anythingHeld(),   // S394 fix: the table offer waits while something is held before the eyes
      mouse: {
        active: () => !!cluster && (cluster.era === 'e1' || cluster.era === 'e2') && os.inDesktop && !gameMenuBus.isOpen && !scriptedBusy(),
        prop: () => room.props.get('mouse')?.entity ?? null,
        move: (x, y) => { const t = os.xrPoint(x, y); os.handleMove(t.x, t.y); },
        click: (x, y) => { noteHumanInput(); os.lambyGuide.activity(); os.handleClick(x, y); },
        screenPoint: (x, y) => new pc.Vec3(SCREEN.x + (x / ERA1_CANVAS.width - 0.5) * SCREEN.w * deskGlassK(), SCREEN.y + (0.5 - y / ERA1_CANVAS.height) * SCREEN.h * deskGlassK(), SCREEN.z + 0.012)
      }
    });
    // ⚑ S232 — the exhibition's idle clock (frame/attract.ts): a headset has no DOM events, so the select/squeeze above
    //   feed it, and at 30 min untouched it ends the session here before the fresh-visit reload
    registerXrSession({ active: () => !!xr?.active, end: () => { if (xr?.active) xr.end(); } });
    gameMenuBus.onChange((isOpen) => {
      if (!xr?.active) return;
      if (isOpen) xrFrame?.open(); else { xrFrame?.close(); siteViewerXr?.onMenuClosed(); }
    });
    if (runtimeQuery().get('debug') === '1') {
      // ⚑ S398 (job 29 A8) — the text-size card for his Quest session: one line at 0.6°, 0.8°, 1.0° and 1.2°, one metre ahead
      if (runtimeQuery().get('textcard') === '1') mountTextSizeCard(app, camera);
      // ⚑ S270 — the debug panel's read-only half, in the headset (his: "I cannot see the debug panel inside of the VR")
      // ⚑ S428 (UiB job 38 B2; HEADSET_RUN answer b: "the debug plate covers the Start corner") — the plate stands aside while a Start
      //   menu is open, so Shut Down… and Leave… are never under it
      mountXrDebug(app, camera, { hide: () => (os.era === 'e3' && !!queueGuide?.startMenuOpen) || os.startMenuOpen, hintUp: () => !!xrFrame?.hintShown(), lines: () => {
        const c = xrComfort.status(), f = (n: number) => n.toFixed(2), h = camera.getLocalPosition();
        return [`build ${BUILD_STAMP}`,   // S349 / T12: which build the headset loaded
          `${os.era} · ${os.inDesktop ? "desktop" : "screen"} · ${spine?.step ?? "-"}`,
          `seat: ${c.calibrated ? 'set' : 'NOT SET'} · cuts ${c.cuts}${c.elapsed >= 0 ? ' · dissolving' : ''}${c.worldReady ? '' : ' · entrance'}`,
          `head ${f(h.x)} ${f(h.y)} ${f(h.z)} · yaw ${Math.round(camera.getLocalEulerAngles().y)}`,
          `room shift ${c.shift.map(f).join(' ')} · ${Math.round(c.shiftYaw)}°`,
          `batches ${c.batchesOnStage}/${c.batches} follow · menu ${gameMenuBus.isOpen ? 'open' : 'shut'}`,
          (() => { const d = sceneDrawCalls(app);   // S373: per scene, not per eye (the raw count is both eyes' draws)
            return `${Math.round(app.stats.frame.fps)} fps · ${d.scene} draws${d.views > 1 ? ` [${d.views} eyes, raw ${d.raw}]` : ''} · ${(window as { __uploads?: number }).__uploads ?? '-'} up`; })()];
      } });
      // ⚑ S291 review hooks: open the site viewer (browser or mocked headset), read its state, press at a logical px
      (window as { __siteViewer?: unknown }).__siteViewer = { open: (t: string) => siteViewerBus.open(t as 'hub'), close: () => siteViewerBus.close(), dom: mountSiteViewerDom(), xr: siteViewerXr, bus: siteViewerBus };
      (window as { __xrLayer?: unknown }).__xrLayer = xrLayer;   // S270g review: review({ lamby, worn }), matchTable()
      // the desktop review of the headset's frame: hang the plane in front of the
      // desktop camera and press it with a world ray (no headset in the sandbox)
      (window as { __xrFrame?: unknown }).__xrFrame = {
        open: () => { gameMenuBus.open(); xrFrame?.open(); },
        close: () => { xrFrame?.close(); gameMenuBus.close(); },
        press: (p0: number[], p1: number[]) => xrFrame?.press({ p0: new pc.Vec3(p0[0], p0[1], p0[2]), p1: new pc.Vec3(p1[0], p1[1], p1[2]) }),
        point: (p0: number[], p1: number[]) => xrFrame?.tick({ p0: new pc.Vec3(p0[0], p0[1], p0[2]), p1: new pc.Vec3(p1[0], p1[1], p1[2]) }),
        hint: (t: string | null) => xrFrame?.setHint(t),
        hintText: () => xrFrame?.hintNow() ?? null,   // S381: read-only, for the probes
        hintNow: () => xrFrame?.hintNow() ?? null,   // S432: the same, by the frame's own name (tools/trial-watch.mjs reads it)
        noticeNow: () => xrFrame?.noticeNow() ?? null,   // S432: read-only, the notice holding the plate
        hintShown: () => xrFrame?.hintShown() ?? null,   // S394 fix: the plate's corners while it is up
        cardShown: () => xrFrame?.cardShown() ?? null,   // S450d: the Close card's corners while it is up, for the probes
        notice: (t: string, sec = 9) => xrFrame?.notice(t, sec),   // S394 fix: a notice, for the probes
        hit: (p0: number[], p1: number[]) => xrFrame?.debugHit({ p0: new pc.Vec3(p0[0], p0[1], p0[2]), p1: new pc.Vec3(p1[0], p1[1], p1[2]) }),
        // ⚑ S467 — read-only, for tools/s467-probe.mjs: the first-need plate (its kind and corners), the lessons' state, the press's lit test
        lesson: () => xrFrame?.lessonShown() ?? null,
        lessons: () => ({ ...xrLessons }),
        pressLit: () => xrPressLit(),
        rayEnd: () => { const e = xrInput?.end(); return e ? [e.point.x, e.point.y, e.point.z] : null; }   // S471: where the card hangs from
      };
    }
    os.onEraShift = (era) => {
      // ⚑ the spine's onClose still owns the constellation — it is TOLD now
      //   (S101), rather than left to notice on its own clock 22 s later that a
      //   ritual it did not arm has finished. See `Spine.onEra`.
      if (era === 'close') { spine?.onEra('close'); return; }
      /**
       * ⚑ S109 — the destination's bed is REMEMBERED here and arrives when the
       * flight lands (`endRelocation`), not now.
       *
       * The era's restart completes MID-FLIGHT — S86 moved the ascent to the
       * "I Agree" press deliberately, so the update and the aging are one
       * movement — which means this fires while the camera is still travelling.
       * Setting the bed here made the destination's room arrive before the
       * player did, and (measured) left the building's drone as the thing still
       * playing once they got there: both halves backwards. The passage plays
       * the building; the room arrives with the room.
       */
      pendingBed = BED_FOR[era] ?? null;
      if (!relocPlan) { roomBed.set(pendingBed, 3.0); pendingBed = undefined; }
      driveMorph(era as EraKey);
      spine?.onEra(era);
    };
    // ⚑ S86: I Agree / Install pressed — the ascent starts here, not at the
    // restart. `close` has no room to age into; it takes the constellation.
    os.onEraRelocate = (era) => {
      if (era === 'close') return;
      beginEraRelocation(era);
    };
    os.onMessageReady = () => { messageSeatPending = true; };
    os.onSendResolve = (id, outcome) => {
      sendRt?.fire(id, outcome);
      if (outcome === 'visited') {
        const yaw = sendRt?.targetYaw(id);
        // the summons resolves as a TURN — the dolly carries you to the
        // named room. Looking stays free; the position must finish at its seat.
        // ⚑ 2026-08-17: this literal was 2.4 and CAMERA_POSES.dollySeconds — the
        // constant whose own comment says "how long a scripted send's dolly
        // takes (app.ts's onSendResolve)" — was DEAD CONFIG, appearing exactly
        // once in all of src/: its own definition. Sérgio's D-B decision was
        // applied to that constant first and changed nothing a player would
        // feel, which is the whole reason this line now READS it. A tuning knob
        // wired to nothing is worse than no knob: it invites a fix that lands
        // nowhere and reports success.
        // In 2003 the referral is read at Daniel's live desk. The neighbouring
        // rooms have no active screen yet; sending the reader there strands them.
        if (os.era === 'e2') { /* Next task is read here; it never moves the view. */ }
        else if (yaw !== null && yaw !== undefined) dollyTo(yaw, CAMERA_POSES.dollySeconds, true);
      }
    };
    if (runtimeQuery().get('debug') === '1') {
      // S58 spine probe (read-only, like __os/__wake): the conductor's own
      // step, so a review can confirm the era buttons and `?era=` jumps
      // actually advance the narrative and not just the room/desktop era.
      (window as { __spine?: () => unknown }).__spine = () =>
        spine ? { step: spine.step } : null;
    }
  }
  /** ⚑ S401 (UiB job 29 D1, his "Yes it should go", 16 Nov) — the record on the back wall is gone from the visit: the
   *  record plane, its frame and the institution's corner (data/room/reinterp_deltas.json `_retiredS401`). The file is
   *  on each era's screen instead (os.ts `drawFileItem`). The old build (no ?reinterp=1) keeps its wall. */
  const witness = options.reinterp === true ? null : new WitnessCanvas();
  if (options.reinterp === true && witness) {
    // The rear wall is ONE surface for the whole of Era 1 (its opening-board
    // footprint and the witness terminal's are the same rectangle — see
    // data/room/cluster.json's witnessTerminal note), so nothing has to be
    // re-placed per stage any more now the cork frame is gone: the plane sits
    // where restoreWitnessSurface() puts it and simply changes what it shows
    // (dormant through O3 → hardening on the first filing → the cold record).
    os.onOpeningProfileChange = (profile) => {
      witness.setOpeningProfile(profile);
      setTerminalFrameVisible(false);
    };
    witness.setOpeningProfile(os.openingProfileSnapshot());
  }

  const frontTex = makeScreenTexture(app, os.canvas, 'screen');   // S346: straight lines at any angle (screens only)
  const front = makeScreenEntity('desktop-screen', frontTex, SCREEN.w, SCREEN.h);
  front.setLocalPosition(SCREEN.x, SCREEN.y, SCREEN.z);
  front.setLocalEulerAngles(90, 0, 0); // faces +Z (the chair)
  app.root.addChild(front);
  // ⚑ S374 / J18-B2 — in a headset the tube (1997) and the LCD (2003) grow ×1.2 about the glass centre, on their own stands
  if (options.reinterp === true) {
    const deskGlass = mountXrGlass(app, front, SCREEN, () => ['crtBody', 'crtBezelTop', 'crtBezelBottom', 'crtBezelLeft', 'crtBezelRight',
      'crtPowerButton', 'crtPowerLed', 'crtLcdPanel', 'crtLcdBezel', 'crtLcdLed'].map((id) => room.props.get(id)?.entity), roomUp);
    deskGlassK = () => deskGlass.k;
  }
  const monitorQuad = mountXrMonitorQuad(app, front, os.canvas, () => os.era, xrComfort.physicalPoint);
  // ⚑ S408 / 97-17 + 97-20 — while the 1997 → 2003 installer types during the rise, the monitor's own picture comes up with
  //   the visitor (src/room/risingInstaller.ts): readable from the flight, gone with the restart's black
  const risingInstaller = options.reinterp === true ? mountRisingInstaller(app, frontTex, os.canvas.width / os.canvas.height) : null;
  app.on('update', () => { risingInstaller?.update(!!relocPlan && !!os.updateApp?.installShowing, camera, !!xr?.active); });
  if (runtimeQuery().get('debug') === '1') (window as unknown as { __risingInstaller: unknown }).__risingInstaller = risingInstaller;
  if (runtimeQuery().get('debug') === '1') (window as unknown as { __monitorQuad: unknown }).__monitorQuad = monitorQuad;
  // ⚑ P8 F1 (headset B, 1 Nov: "I can still see the screen from Daniel. They're just in the air") — Daniel's monitor
  //   leaves the room at r4 and its screen stayed lit where the glass had been. In 2026 the screen goes with it; it
  //   comes back only if this switched it off (the Close and the Restart keep their own say over it).
  let frontHeldOff = false;
  /** ⚑ S414 — the OS canvas changed while Daniel's screen was out of the room (2026): send it when he is back */
  let frontStale = false;
  /** ⚑ S437 — the dark CRT's key as last sent (os.ts `paintKey`); null: the last send was anything else */
  let frontSentKey: string | null = null;
  app.on('update', () => {
    if (os.era === 'e4' && front.enabled) { front.enabled = false; frontHeldOff = true; }
    else if (frontHeldOff && os.era !== 'e4') { front.enabled = true; frontHeldOff = false; }
  });

  const backTex = witness ? makeScreenTexture(app, witness.canvas, 'screen') : null;
  const back = witness && backTex ? makeScreenEntity('witness-screen', backTex, WITNESS.w, WITNESS.h, options.reinterp === true) : null;
  if (back) {
    back.setLocalPosition(WITNESS.x, WITNESS.y, WITNESS.z);
    back.setLocalEulerAngles(90, 180, 0); // faces -Z (the chair, once turned)
    app.root.addChild(back);
  }
  const terminalFrame = room.props.get('terminalFrame')?.entity;
  const setTerminalFrameVisible = (visible: boolean): void => {
    if (terminalFrame) terminalFrame.enabled = visible;
  };
  const restoreWitnessSurface = (): void => {
    if (options.reinterp !== true || !back) return;
    const wt = clusterData.witnessTerminal;
    back.setLocalPosition(wt.pos[0], wt.pos[1], wt.pos[2]);
    back.setLocalScale(wt.w, 1, wt.h);
  };
  if (options.reinterp === true) {
    // R26 B4: the legible record stays on the wall TERMINAL on the south
    // spine. The overhead ceiling witness remains dormant; witness role and
    // lineage live on this one wall surface — which, since the cork board's
    // retirement (decision doc §1/§5), begins DORMANT rather than warm: the
    // lineage's warm first note is now the lit room + "complete your profile,
    // Daniel" (Sérgio confirmed 2026-07-24), and this plane's job is the cold
    // half of the arc — it wakes by hardening, on the first filing.
    restoreWitnessSurface();
  }

  // vignette: definition falls off toward the edges (taste call: no particles)
  const vignette = document.createElement('div');
  Object.assign(vignette.style, {
    position: 'fixed', inset: '0', zIndex: '5', pointerEvents: 'none',
    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(26,16,8,0.55) 100%)'
  } as CSSStyleDeclaration);
  document.body.appendChild(vignette);

  // the cold creep: when the system has filed something unseen, the witness
  // side bleeds into peripheral vision — a reason to turn around (Sérgio)
  // NOTE: no CSS transition here — opacity is driven every frame (a transition
  // would fight the per-frame pulse and the layer would never reach its target)
  // ⚑ S401 (job 29 D1) — not in the visit: there is no wall behind the seat to send anyone to
  const coldCreep = options.reinterp === true ? null : document.createElement('div');
  if (coldCreep) {
    Object.assign(coldCreep.style, {
      position: 'fixed', inset: '0', zIndex: '6', pointerEvents: 'none', opacity: '0',
      background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 38%, rgba(70,110,160,0.0) 56%, rgba(80,130,190,0.82) 100%)'
    } as CSSStyleDeclaration);
    document.body.appendChild(coldCreep);
  }
  let coldPhase = 0;
  /** S144: the record's size last frame — the pulse fires on growth */

  // DIARY.TXT breakout: a soft, warm full-frame wash when the system fails to
  // delete the person's words. No strobe; it decays over the diary hold, then
  // the spine arms the update ritual.
  const glitch = document.createElement('div');
  Object.assign(glitch.style, {
    position: 'fixed', inset: '0', zIndex: '7', pointerEvents: 'none', opacity: '0',
    background: 'radial-gradient(ellipse at center, rgba(255,220,140,0.18) 0%, rgba(180,80,60,0.24) 58%, rgba(70,120,180,0.35) 100%)'
  } as CSSStyleDeclaration);
  document.body.appendChild(glitch);
  let glitchT = 0;
  let glitchDur = 0;
  os.onGlitch = (kind) => {
    if (options.reinterp && reducedMotion()) return;
    specks?.glitch(kind === 'person' ? 2.8 : 2.0);   // ⚑ S382 — the room's motes jump with the wash
    glitch.style.background = kind === 'person'
      ? 'radial-gradient(ellipse at center, rgba(255,220,140,0.18) 0%, rgba(180,80,60,0.24) 58%, rgba(70,120,180,0.35) 100%)'
      : 'radial-gradient(ellipse at center, rgba(130,180,255,0.18) 0%, rgba(60,90,150,0.34) 68%, rgba(0,0,0,0.48) 100%)';
    glitchDur = kind === 'person' ? 2.8 : 2.0;
    glitchT = glitchDur;
  };

  // R28-1 movement prototype (reinterp only — baseline/`?flat=1` must stay
  // byte-identical, so neither element is even CREATED outside the flag):
  // the blink-cut overlay (opaque black, above the glitch wash), driven
  // manually every frame like the other overlays here (no CSS transition, so
  // it can never race the per-frame camera cut it straddles); and the
  // one-time, dismissable, non-diegetic movement hint (frame voice, plain —
  // "the frame never plays" still holds: this is chrome, not the fiction).
  let moveHint: HTMLDivElement | null = null;
  let tapeCaption: HTMLDivElement | null = null;
  let tapeMuteBtn: HTMLButtonElement | null = null;
  /** ⚑ S80 — look-mode 3's entry: see THE GYRO block further down. Created
   *  here with the rest of the frame chrome so the styling stays in one place
   *  (and so the non-reinterp baseline never even builds the element). */
  let motionBtn: HTMLButtonElement | null = null;
  function dismissMoveHint(): void {
    if (moveHintDismissed || !moveHint) return;
    moveHintDismissed = true;
    moveHint.style.opacity = '0';
    moveHint.style.pointerEvents = 'none';
  }
  if (options.reinterp === true) {
    // (S346: the black blink overlay that lived here is gone — every cover is the view morph)

    // moveHint's own chrome, kept as one shared literal (spec-law C4 palette
    // ratchet) — the tape caption below reuses the pattern, not the object.
    const HINT_CHROME = {
      position: 'fixed', left: '50%', bottom: '9%', transform: 'translateX(-50%)',
      zIndex: '9', background: 'rgba(10,10,14,0.78)', color: '#cdd3df',
      font: '12px monospace', padding: '6px 12px', borderRadius: '4px',
      opacity: '0', pointerEvents: 'none', transition: 'opacity 0.4s'
    };

    moveHint = document.createElement('div');
    moveHint.textContent = (reinterpStrings as { movementHint?: string }).movementHint ?? 'Click a marker to move.';
    Object.assign(moveHint.style, { ...HINT_CHROME, cursor: 'pointer' } as CSSStyleDeclaration);
    document.body.appendChild(moveHint);
    moveHint.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      dismissMoveHint();
    });

    // (S40's `preBootHint` caption is gone with the LOOK/INTERACT window —
    // the interim panel's controls display teaches both verbs now, for both
    // platforms, before anything starts. Session 44's log has the reasoning.)
    // R28-2a: the old floppyHint DOM one-off (R28-0c item 10) is gone — Era-1
    // guidance now lives in the DIEGETIC side-message thread (the OS taskbar
    // status well, data/dialog/s1_guide.json). moveHint was the first piece
    // of non-diegetic frame chrome; R28-2b adds two more, same law (the frame
    // never PLAYS — this is captioning/accessibility chrome around a diegetic
    // object, not a system voice): the tape system's HARD RAIL forbids new
    // desktop-canvas UI this session, so segment captions (subtitle-style,
    // for the tapes playing in the room) and a small global mute toggle live
    // here as fixed DOM, exactly like moveHint, never on the monitor texture.
    // ⚑ S86 — THE BOTTOM-CENTRE STRIP IS RESERVED. This element owns it, and
    // nothing else in the build may be positioned into it (see motionBtn
    // below, which was and is no longer). zIndex 11 puts it over any chrome
    // that ends up near it anyway: when two surfaces collide the caption is the
    // one that must remain readable.
    tapeCaption = document.createElement('div');
    Object.assign(tapeCaption.style, {
      position: 'fixed', left: '50%', bottom: '4%', transform: 'translateX(-50%)',
      zIndex: '11', background: 'rgba(10,10,14,0.78)', color: '#e8dcc0',
      font: 'italic 12px monospace', padding: '5px 12px', borderRadius: '4px',
      maxWidth: '70%', textAlign: 'center',
      opacity: '0', pointerEvents: 'none', transition: 'opacity 0.3s'
    } as CSSStyleDeclaration);
    document.body.appendChild(tapeCaption);

    tapeMuteBtn = document.createElement('button');
    tapeMuteBtn.textContent = 'mute';
    Object.assign(tapeMuteBtn.style, {
      position: 'fixed', right: '3%', top: '3%', zIndex: '9',
      background: 'rgba(10,10,14,0.78)', color: '#cdd3df', border: '1px solid #444',
      font: '11px monospace', padding: '4px 10px', borderRadius: '4px',
      opacity: '0', pointerEvents: 'none', transition: 'opacity 0.3s', cursor: 'pointer'
    } as CSSStyleDeclaration);
    document.body.appendChild(tapeMuteBtn);
    // ⚑ S209 / A21 — one mute for every source, shared by the room's button and the menu's row
    function toggleAllSound(): void {
      if (!tapeAudio) return;
      tapeAudio.setMuted(!tapeAudio.isMuted);
      roomBed.setMuted(tapeAudio.isMuted);   // ⚑ S109 — one mute, every source
      setOneShotsMuted(tapeAudio.isMuted);   // ⚑ S116 — …and it now actually is
      if (tapeMuteBtn) tapeMuteBtn.textContent = tapeAudio.isMuted ? 'unmute' : 'mute';
    }
    gameMenuBus.toggleSound = toggleAllSound;
    gameMenuBus.soundMuted = () => !!tapeAudio?.isMuted;
    tapeMuteBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (!tapeAudio || !tapeMuteBtn) return;
      toggleAllSound();
    });

    // ⚑ S80 — THE MOTION BUTTON. Frame chrome, exactly like the three above:
    // plain, undecorated, never on the monitor texture, never in the fiction's
    // voice. It has to be a DELIBERATE OBJECT rather than a technicality
    // because `DeviceOrientationEvent.requestPermission()` cannot be called on
    // page load at all — iOS requires a real user gesture, so the gesture has
    // to be something a person chooses to make. Reuses HINT_CHROME so no new
    // colour enters the build (check-spec C4's palette ratchet).
    // ⚑ S86 — AND IT DOES NOT LIVE IN THE BOTTOM-CENTRE STRIP ANY MORE.
    // Sérgio's iPad screenshot: *"Welcome. You are not alone tonight."* — Tape
    // A's first caption — printed BEHIND this button. Two systems owned the
    // same strip and neither knew about the other: `tapeCaption` sits at
    // bottom 4 %, this sat at bottom 3 %, both centred on left 50 %.
    //
    // ⚑ THE STRIP IS THE CAPTION'S AND NOTHING ELSE MAY BE PUT THERE. It is
    // the accessibility surface — the only way the tapes' and the ball's words
    // reach a player who cannot hear them (S79 recorded captions as
    // load-bearing for the ball) — so the chrome moves and the caption does
    // not. This button joins the frame-chrome column in the bottom-LEFT, above
    // the pause button (gameMenu's own corner, 14 px in, 34 px tall), which is
    // also where a thumb already expects frame controls on a phone.
    // `translateX` is dropped with the centring, or the button would sit half
    // off the left edge — and `paintMotionBtn` no longer puts it back.
    //
    // ⚑ AND THE HEIGHT IS `calc(4% + 72px)`, NOT A FIXED 60 px, BECAUSE A
    // LEFT-HAND COLUMN IS NOT BY ITSELF OUT OF THE WAY. Measured live at
    // Sérgio's own viewport ROTATED (806×1408 portrait), the button at 60 px
    // and the longest real tape caption — s1_tapes.json's *"Fold my hands the
    // way you showed me, keep my eyes upon the floor;"*, which wraps to two
    // lines there — cleared each other by TEN PIXELS. A ten-pixel miss is the
    // same bug waiting for a longer line, and the caption is the surface that
    // may never be gambled with. The offset tracks the caption's own `bottom:
    // 4%` and then clears the wrapped strip above it, so the two cannot share a
    // band at either orientation. Measured live with that same longest caption:
    // 34 px of vertical air at 806×1408 portrait (where it wraps to two lines)
    // and 48 px at 1408×806 landscape (where it does not).
    /**
     * ⚑ S117 — AND IT DOES NOT LIVE IN THE BOTTOM-LEFT EITHER. This is S86's
     * fault, one corner over, and it cost the piece its ending.
     *
     * Era 4's ONE TOUCH is the headset, deliberately placed ~24° off the seat
     * bearing so it is inside the frame — which puts it in the bottom-left of
     * the view. This button was 14 px in from the left, 28 px tall, at
     * `bottom: calc(4% + 72px)`: at 1280 × 860 that is [14, 726]–[192, 754].
     * The visor's own plane projected to (138, 811) — **57 px below the
     * button's lower edge.** Sérgio's ruling that Room 3's seat sits at pitch
     * −3 moved that projection to (146, 747), i.e. INSIDE the button, and
     * `document.elementFromPoint` then returns the BUTTON: the DOM eats the
     * press, the canvas never sees it, `wear()` never runs, L never speaks and
     * the walk stops in Era 4 with 197 presses and no ending.
     *
     * ⚑ The 3° did not cause this — it revealed it. Two systems owned the same
     * corner and neither knew about the other, and they cleared each other by
     * 57 px, which is the same ten-pixel miss S86's own comment above warns
     * about, waiting for a different reason.
     *
     * THE TOP BAND IS THE ONE STRIP NO ERA PUTS ANYTHING INTERACTIVE IN: every
     * era's surfaces sit on a desk, at or below eye level (E1/E2's monitor
     * centres near y 480, E3's workstation likewise, E4's laptop at y 780 and
     * its headset at y 750; L's chips, worn, run y 530–710). So the button
     * joins the MUTE button's line instead of the pause button's column — same
     * 3 % inset, one row down so it clears the review build's era pill — and
     * the caption strip it was moved here to protect in the first place is
     * untouched, because it is nowhere near it any more.
     *
     * ⚑ `tools/walk.mjs` now refuses to press any control whose projected point
     * is covered by frame chrome, and names the element in its report. A
     * measurement, not a memory: the next time something is put in a corner the
     * era already owns, the walk says so instead of quietly not finishing.
     */
    motionBtn = document.createElement('button');
    Object.assign(motionBtn.style, {
      ...HINT_CHROME, left: '3%', top: 'calc(3% + 30px)', bottom: 'auto', transform: 'none',
      border: '1px solid #444', cursor: 'pointer', display: 'none'
    } as CSSStyleDeclaration);
    motionBtn.style.opacity = '1';
    motionBtn.style.pointerEvents = 'auto';
    document.body.appendChild(motionBtn);
  }

  // S1.0 hint: shown while the machine waits dark
  const offHint = document.createElement('div');
  offHint.textContent = strings.off.hint;
  Object.assign(offHint.style, {
    position: 'fixed', left: '0', right: '0', bottom: '16%', zIndex: '6',
    textAlign: 'center', color: '#d8cdb4', font: '13px monospace',
    pointerEvents: 'none', opacity: '0', transition: 'opacity 1.2s'
  } as CSSStyleDeclaration);
  document.body.appendChild(offHint);
  let offShown = false;

  // ── camera state: one free yaw; the flip is a tween on it ──
  let camYaw = 0;
  let camPitch = 0;
  /**
   * ⚑ S85 — THE LOOK DURING A DRIVEN MOVE, and why it is an OFFSET.
   *
   * S85a measured it: a drag while the entrance arc flies moved the view one
   * frame and snapped back — yaw 42.44° → 26.44°, and the next tick put it at
   * 42.40°. Not inert: a 16° jerk that returns, which is worse. The cause is
   * that a curve WRITES `camPitch`/`camYaw` every frame from its own
   * interpolation, so anything `pointermove` puts there is overwritten before
   * it is ever drawn.
   *
   * So the drag stops writing those two while a curve owns them, and layers on
   * top instead — exactly how the gyro already composes (`applyMotionLook()`
   * poses the CHILD camera after the rig is posed, which is why turning a
   * tablet DOES look during the descent and dragging did not). The curve's own
   * path is untouched: it still starts where it started and arrives where it
   * arrived, and the offset rides it.
   *
   * The offset is never allowed to survive a landing. `endDescent()`,
   * `seatCut()` and `performSeatCut()` all commit an AUTHORED pose, and a
   * leftover offset would tilt the seat the room was composed for; each clears
   * it. When a leg simply ends with nothing taking over, the offset is folded
   * into `camYaw`/`camPitch` instead — the look the player did during the move
   * is the look they keep.
   */
  let lookOffYaw = 0;
  let lookOffPitch = 0;
  /** an authored pose is being committed: the drag that rode the leg ends here */
  function clearLookOffset(): void { lookOffYaw = 0; lookOffPitch = 0; }
  /** the leg ended free: fold the ride into the free camera and carry on */
  function commitLookOffset(): void {
    if (lookOffYaw === 0 && lookOffPitch === 0) return;
    camYaw += lookOffYaw;
    camPitch = Math.max(-DRAG_PITCH_MAX, Math.min(DRAG_PITCH_MAX, camPitch + lookOffPitch));
    clearLookOffset();
  }
  let tween: number | null = null; // yaw target while the ⟲ swing runs
  let facingBack = false;
  /** ⚑ S475 — 1997's band poster has turned into the programme's pledge card (once a visit) */
  let posterTurned = false;
  function turnPoster(): void {
    const e = room.props.get('poster2')?.entity;
    if (!e) return;
    posterTurned = true;
    e.findByName(`${e.name}-print`)?.destroy();
    attachPrintToBox(e, 'pledge1997', 0.02);   // the band poster's own depth (data/room/era1.json poster2: 0.02 m)
  }
  /**
   * ⚑ S70 — WHICH DEVICE IS IN HER HANDS (null = none). Set by the seat cut
   * below, and read by `isBackYaw()`.
   *
   * THE BUG THIS CLOSES, found by building a clickable surface on the tablet
   * and discovering it could not be clicked: the witness hemisphere is defined
   * by a GLOBAL camera yaw (`n > 90 && n < 270`), which assumes the player is
   * in Room 1's seat looking at Room 1's monitor. Room 2's TABLET seat authors
   * a camera yaw of 180 (`data/room/nodes.json`, `r2-tablet`) because the
   * tablet lies on the far side of the bed and she has to look that way to read
   * it — so simply SITTING DOWN WITH THE TABLET counted as turning to the
   * record: `os.markWitnessSeen()` fired, the cold-creep stopped, and — the
   * part that actually bites — `pointerdown`'s whole prop/screen block is
   * guarded by `if (!facingBack)`, so every press on that screen was discarded
   * before it reached `era3Devices.handleWorkstationPointer`. Harmless while the
   * tablet was a read-only feed; fatal the moment it grew verbs.
   *
   * THE FIX, and why it is this one: a device in your hands is not a direction.
   * While one is held the player is looking at an object 40 cm from their face,
   * not across the room at the record, so the hemisphere simply does not apply
   * — the turn is still the signature bodily ask, it is just made from a seat
   * that has a room in front of it. Leaving the phone seat or the tablet seat
   * restores the hemisphere exactly as it was.
   *
   * ⚑ NOT the whole defect. The general fault — a yaw-based hemisphere in a
   * piece that now has three rooms and five seats — is S71's to measure and is
   * the same root cause as its listed "`CURRENT:` readout is wrong at both
   * device seats". This closes the case that blocks S70 and no more.
   */
  let heldDevice: 'tablet' | 'phone' | null = null;
  let flipCount = 0;
  let drag: { x: number; y: number } | null = null;
  /** ⚑ S328 — this drag began on Kettle's open thread in 2026: it scrolls the thread instead of turning the view */
  let scrollGrab = false;

  // ?debug=1: publish "where am I" (era + which room the view is in) so the
  // debug panel can show a live readout — the answer to "which version/room?".
  const debugOn = runtimeQuery().get('debug') === '1';
  const ROOM_LABEL: Record<number, string> = {
    0: 'Room 1 · front (gay)', 90: 'Room 2 · west (lesbian)',
    270: 'Room 3 · east (trans)'
  };
  /** the two side rooms begin where the base room's own walls stood (era1.json
   *  wallWest/wallEast at x ∓2.13, and the side floors start at ∓2.03) */
  const ROOM_EDGE_X = 2.03;
  let lastNow = '';
  function publishNow(): void {
    if (!debugOn) return;
    const eraU = (cluster ? cluster.era : 'e1').toUpperCase();
    let room = ROOM_LABEL[0];
    let facing = '';
    if (cluster && cluster.state !== 'sealed') {
      /**
       * ⚑ S71 — WHERE YOU ARE IS A POSITION, NOT A FACING.
       *
       * This used to pick whichever of the four seat yaws was nearest `camYaw`,
       * which is right in a room seat and wrong at every device seat: Room 2's
       * tablet seat authors yaw 180 (the tablet lies on the far side of the
       * bed), so sitting down with it reported `spine · door + record` while
       * the player was in Room 2 — measured this session at both device seats,
       * in both E3 and E4. It is the same root cause S70 patched in the witness
       * hemisphere: a global camera yaw standing in for a place. The three
       * rooms are separated in x and nothing else is, so x is the answer, and
       * the facing is reported as what it is — a facing.
       */
      room = camPos.x < -ROOM_EDGE_X ? ROOM_LABEL[90]
        : camPos.x > ROOM_EDGE_X ? ROOM_LABEL[270]
          : ROOM_LABEL[0];
      // …and a device in the hands is not a direction either (S70's rule, same
      // seat, same reason): the tablet seat authors yaw 180 because the tablet
      // lies across the bed, not because the player turned around.
      if (!heldDevice && angDist(camYaw, 180) < 45) facing = ' · turned to the record';
    }
    const s = `${eraU} · ${room}${facing}`;
    if (s !== lastNow) { lastNow = s; (window as { __reinterpNow?: string }).__reinterpNow = s; }
    // the Quest budget, live (WEBXR_PERFORMANCE_NOTES: ~50–100): last frame's
    // draw-call total, for the panel readout + batching A/B (?nobatch=1)
    (window as { __drawCalls?: number; __drawCallsRaw?: number }).__drawCalls = sceneDrawCalls(app).scene;   // S373: per scene (both eyes' draws counted once)
    (window as { __drawCallsRaw?: number }).__drawCallsRaw = app.stats.drawCalls.total;
    // ⚑ S105 — the companion number, and the one CLAUDE.md's law is actually
    //   about: how often a screen is re-sent to the GPU. See screenTexture.ts.
    (window as { __uploads?: number }).__uploads = screenUploads;
  }

  // reinterp only: camera POSITION + a smoothstep move for the O2 desk pan and
  // the R (reset-view) shortcut. `conducted` = auto-cam ON: the move ignores
  // drag/keys (accessibility, §0-REV-4); OFF = it's just the default framing
  // the player can grab away from at any time.
  const camPos = new pc.Vec3(EYE.x, EYE.y, EYE.z);
  // A move is a linear tween by default; a dolly passes a `via` waypoint and the
  // path becomes a single quadratic-bezier ARC bowing through it — one eased
  // curve, continuous velocity end-to-end (no mid-swing stop; VR-comfortable).
  interface CamMove { fx: number; fy: number; fz: number; fp: number; fyaw: number;
    tx: number; ty: number; tz: number; tp: number; tyaw: number;
    vx: number; vy: number; vz: number; arc: boolean;
    t: number; dur: number; conducted: boolean;
    /** ⚑ S348 — an era change's leg flown in a headset or under reduced motion: the flight's constant-speed profile,
     *  and the facing from the whole flight's slow turn (flightYaw), never the leg's own */
    fly?: boolean;
    /** ⚑ S452 — the way into the Close: one curve owns the pose (`closeWayPose`), the same in every look */
    way?: CloseWay; }
  /** ⚑ S452 — the way into the Close's plan (see `closeWayPose`): from her seat to the landing, the turn from her desk and the landing's
   *  turn (degrees, signed), the pitch at each end, the crossing's seconds and the whole move's */
  interface CloseWay { from: { x: number; y: number; z: number }; to: { x: number; y: number; z: number };
    yaw0: number; turn: number; land: number; pitch0: number; pitch1: number; cross: number; seconds: number;
    /** ⚑ S452c — the turn from her desk's seconds: CLOSE_WAY_TURN_SECONDS for 180°, longer for a turn of more (a screen's landing can
     *  put the way's bearing a degree or two past 180° turning right), so its crest stays 8.8 °/s */
    turnS: number;
    /** ⚑ S453 — a seat's way (a floor marker's move, `startSeatWay`, `seat` true) gives its own: the landing's seconds, when the
     *  crossing starts, how far she rises first and how high the crossing bows; and what is done on landing. The Close's way gives
     *  none of these: it is S452d's curve exactly (CLOSE_WAY_*, the right turn over her bed, its dip and its delayed rise), and a
     *  seat's way has no dip and no bed (`closeWayPose`). */
    seat?: boolean; landS?: number; crossFrom?: number; riseS?: number; downS?: number; rise?: number; arc?: number; onLand?: () => void;
    /** ⚑ S453b — a headset's seat way: the head's turn within the seat at the press (degrees). The seat's own yaw turns by it in the
     *  middle of the crossing and the seated head's anchor with it (xrComfort `setTwist`), so the eye sees no turn there, and the
     *  EYE lands on the seat's facing, as the blink leaves it */
    twist?: number }
  let camMove: CamMove | null = null;
  /** S72: monotonic id of the driven leg currently owning the camera — see
   *  startCamMove and the `__camPose` probe. Never resets; only ever compared. */
  let camMoveSeq = 0;
  /** ⚑ S435 — the leg id of the conducted turn a brought Lamby set made (a phone or a tablet): the set's own turn, never a voice */
  let tvTurnSeq = -1;
  /** ⚑ THE ONE OPT-OUT (`?descent=0`). It has always turned off the entrance
   *  descent; S67 makes it turn off the RELOCATIONS too, because they are the
   *  same thing at a larger scale and the brief is explicit that whatever opts
   *  out of one must opt out of the other. With it off, an era shift ages the
   *  room and cuts you to the destination seat — no driven motion anywhere in
   *  the piece. Read once: the URL cannot change mid-session. */
  const drivenMoves = runtimeQuery().get('descent') !== '0';
  // THE WAKE (decision doc §3): true from the moment the player logs in at
  // the interim panel until the light has finished coming up and the machine
  // has booted itself. It replaces S40's LOOK/INTERACT pre-boot window and
  // its optional power-press outright — nothing here is a gate, and there is
  // nothing for the player to find or press.
  let wakeActive = false;
  let wakeT = 0;
  // THE OPENING DESCENT (see the constants above). S53: no phases left to
  // track — the move IS a single camMove arc, so this is just "is the front
  // door still playing", read by the skip handlers and by the landing check.
  let descentActive = false;
  // S61 THE RELOCATION: which leg owns the camera, or null when it is not
  // running. See the RELOC_* constants above for the shape and the comfort
  // arithmetic; beginRelocation/advanceRelocation/endRelocation drive it.
  // S67: plus WHICH relocation — the key into RELOC_POSES / cluster.ts's
  // RELOCATIONS, and the plan itself, so a leg never has to ask what era it is.
  let relocLeg: 'rise' | 'turn' | 'watch' | 'build' | 'descend' | null = null;
  /** ⚑ S347/S348 — the morph's own sound layer (see MORPH_LAYER) */
  let morphLayer: HTMLAudioElement | null = null;
  let morphLayerName: string | null = null;
  let morphLayerFade = -1, morphLayerFadeTotal = 1, morphLayerFadeFrom = 1;
  let relocKey: string | null = null;
  let relocPlan: RelocationPlan | null = null;
  // O7 reveal choreography: seconds until the tilt returns to level; whether
  // the tilt ran conducted — a free tilt cedes to the player's drag
  let revealReturn = -1;
  let revealConducted = false;
  let morphDemoIn = -1; // ?morph= review: seconds until the live morph plays

  // R28-1 movement prototype: the blink transition state. `blinkPhase` null =
  // idle; 'out' = fading to black (the cut itself lands at the END of 'out',
  // never mid-fade — a blink shows nothing moving); 'in' = fading back from
  // the new seat. `blinkT` counts seconds within the current phase.
  let blinkPhase: 'out' | 'in' | null = null;
  let blinkT = 0;
  let blinkTargetNode: string | null = null;
  /** ⚑ Phase 7 — something to do at the bottom of a blink other than a seat cut (the E3→E4 turn) */
  let blinkAction: (() => void) | null = null;
  /** S346: this blink's two halves (a seat jump's, or the era turn's longer ones) */
  let blinkOutSeconds = BLINK_OUT_SECONDS, blinkInSeconds = BLINK_IN_SECONDS;
  /** a camera pose as the world transform the morph photographs it from */
  const poseMat = (p: { x: number; y: number; z: number; pitch: number; yaw: number }): pc.Mat4 =>
    new pc.Mat4().setTRS(new pc.Vec3(p.x, p.y, p.z), new pc.Quat().setFromEulerAngles(p.pitch, p.yaw, 0), pc.Vec3.ONE);
  /** S346 — start a blink whose cover is the destination's picture. In a headset the comfort layer morphs the
   *  re-form itself (xrComfort), so the blink only keeps its clock there. */
  function startBlink(to: { x: number; y: number; z: number; pitch: number; yaw: number }, outS: number, inS: number): void {
    // ⚑ S359 / H20 — 2026's blinks are plain cuts: the cut lands on the next frame, nothing covers it
    blinkPlain = plainCutEra;
    blinkOutSeconds = blinkPlain ? 1e-4 : outS; blinkInSeconds = blinkPlain ? 1e-4 : inS;
    if (!xr?.active && !blinkPlain) viewMorph.capture(poseMat(to), null, { xr: false });
    blinkPhase = 'out';
    blinkT = 0;
  }
  let blinkPlain = false;
  let moveHintShown = false;
  let moveHintDismissed = false;
  /** Session 65 (Sérgio: *"there's a 'click a marker to move' always on, we
   *  need to think about this logistics"*). It was: shown the first time any
   *  marker is offered, and hidden ONLY by actually using one — so a player
   *  who looked around, or who moved with the review panel, kept a permanent
   *  instruction pinned over the room. A caption that never leaves stops being
   *  a caption and becomes furniture, and the frame does not get to nag. It
   *  now teaches once and goes: it holds for HINT_SECONDS and then fades,
   *  whether or not it was obeyed. Using a marker still dismisses it early. */
  let moveHintT = -1;
  const HINT_SECONDS = 7;

  /**
   * ⚑⚑ THE DEMONSTRATION — the room performs the instruction the screen gives.
   *
   * Sérgio's, from a walk: *"when we have the moment of the racket, it should
   * move in front of us like a visualizer, as if exemplifying IRL, not like in
   * first person, but as if it was a tutorial in the screen but also in the
   * space. We should apply this language of making more moments happen."*
   *
   * The screen half already existed — `provotype.ts`'s drawFigure has drawn
   * lift / exhale / strike since the beat was built. The real racket lay on the
   * floor doing nothing while a diagram of it performed on the monitor. This is
   * the other half, and it is the CONDUCTING LAYER'S NEXT RUNG: emphasis says
   * "this object"; a demonstration says "like this".
   *
   * ⚑ IT OBEYS drawFigure'S OWN LAW, and that law is the whole ethics of the
   * beat: "a few blocky positions, no rhythm, no impact lines, no screen shake…
   * administrative, not kinaesthetic. It must NOT feel like a satisfying swing."
   * A racket that swung WELL would make the practice feel good, and the practice
   * is the subject. So: three positions, no follow-through, no sound. It moves
   * the way an instruction manual moves — and the apparatus rehearsing a bodily
   * violence in a calm diagram, using your own object, is more frightening than
   * any animation of it.
   *
   * ⚑ 8 NOV 2026 — THE HARD CUTS ARE RETIRED (his ruling, from the headset: "we
   * still didn't fix yet the animations… it's still flipped"; answer 9: "the
   * racket in the room turns round (handle to the wall) and MOVES between
   * positions instead of jumping"). A cut read as a glitch, not as a manual. The
   * racket now TWEENS between poses: one plain ease-in-out of position and
   * rotation (quaternion slerp) over RACKET_TWEEN_SECONDS — no arc flourish, no
   * overshoot, no follow-through, no sound, and Reduce motion still cuts. It is
   * also no longer sent back to the wall between steps: it holds the last step
   * the player pressed (provotype.ts roomPose) and goes home when the session ends.
   *
   * ⚑ AND IT NEVER TOUCHES THE PLAYER'S BODY. R28 §1: the only bodily ask is
   * the turn. The object demonstrates; the person is not asked to swing, mime,
   * or aim. Watching the system show you the gesture is the beat.
   */
  const RACKET_REST = { yaw: 25, pitch: 0, y: 0 };
  const RACKET_POSES: Record<string, { yaw: number; pitch: number; y: number }> = {
    // raised and held, tilted back — the diagram's arm at its top position
    lift:   { yaw: 10, pitch: -68, y: 0.62 },
    // held there. the exhale is the person's, not the object's: it does NOT
    // move, because a prop that moved on a breath would be acting
    exhale: { yaw: 10, pitch: -62, y: 0.60 },
    // down. one position, not a swing — no arc is drawn between these
    strike: { yaw: 14, pitch: -8,  y: 0.16 }
  };
  /** ⚑ Phase 7 (his: the racket on the wall by the bed, "for the movement would be similar because the
   *  pillow is there") — it hangs on the wall, head up; the demonstration takes it off the wall to the
   *  pillow under it: raised over the pillow, held, down on it. Positions are the prop root, in the room's
   *  frame.
   *
   *  ⚑ 8 Nov (T36) — TURNED ROUND, measured off the mesh, not a screenshot. The GLB (tennisRacket.glb,
   *  models.json `tennisRacket`) has its long axis on native Z: the HANDLE is the narrow −Z end (x-width
   *  15–18 units from z −264 to −150, where the grip material sits) and the strung HEAD is +Z (x-width up to
   *  130 units, strings z −100…+63); native Y is the 0.037 m thickness. The wrapper's origin is the mid-length
   *  point (cz −98.6) on the frame's underside plane, so the head's centre is +0.16 m along local Z and the
   *  butt −0.33 m. Every pose below is the wall frame turned about the world Z axis (the line along the west
   *  wall), so `pitch` alone is the head's angle in the vertical plane running out from the wall: −90 = head
   *  straight up (on the wall, handle down), −60 = head up and back toward the room, −188 = head toward the wall
   *  and lying just past flat. The old over-the-pillow poses (yaw 100–104, pitch −8 at the strike) laid the
   *  head toward the PLAYER with the handle against the wall — the striker stood inside the wall. His ruling
   *  (headset B5, "as if I was the one at the pillow") puts the striker on HIS side: raised, the butt points
   *  down to the wall and the head back toward the room; down, the head lies on the pillow (bed GLB's own
   *  `pillow` node → world x −1.76…−1.29, top y 0.38, z 0.34…0.69) and the handle comes back to the room side.
   *  The width stays along the wall in every pose, so the tween is one turn about one axis — it never spins on
   *  its own length. */
  const RACKET_WALL = { x: -2.07, y: 1.0, z: 0.86, pitch: -90, yaw: 90, roll: 0 };
  const RACKET_OVER: Record<string, { x: number; y: number; z: number; pitch: number; yaw: number; roll: number }> = {
    // ⚑ S362 / H35 (his headset, 10 Nov: 'the "Lift" figure should be turned from the other side… the handle should be
    //   turned to me') — the lift had the head back toward the room and the butt to the wall, the opposite way round to
    //   the strike. Now the handle is on the room side (toward the seat) in every pose: raised over the bed's near edge,
    //   the grip ~(−1.08, 1.17) facing him, the head up and tilted toward the wall (pitch −120 = head up-and-toward-wall),
    //   and the strike only lowers that head onto the pillow. Measured with the mesh axes above: butt = root − 0.33·d,
    //   head centre = root + 0.16·d, d = (cos −pitch, sin −pitch) in (room-x, y).
    lift:   { x: -1.24, y: 1.46, z: 0.52, pitch: -120, yaw: 90, roll: 0 },
    // held there. the exhale is the person's, not the object's: it barely moves
    exhale: { x: -1.25, y: 1.44, z: 0.52, pitch: -116, yaw: 90, roll: 0 },
    // down: the head's centre on the pillow (−1.53, 0.42), the butt back at the bed's edge (−1.04, 0.49)
    strike: { x: -1.37, y: 0.44, z: 0.52, pitch: -188, yaw: 90, roll: 0 }
  };
  void RACKET_REST; void RACKET_POSES;   // the floor-era poses, kept as the record of the S90 demonstration
  /** one plain ease-in-out between poses (his 8 Nov ruling); Reduce motion cuts instead */
  const RACKET_TWEEN_SECONDS = 0.8;
  let racketPose: string | null = 'init';
  /** <0: at rest (nothing is written to the entity); 0…1: the tween's progress */
  let racketT = -1;
  const racketFromPos = new pc.Vec3(), racketToPos = new pc.Vec3();
  const racketFromRot = new pc.Quat(), racketToRot = new pc.Quat();
  const racketPos = new pc.Vec3(), racketRot = new pc.Quat();
  function syncRacketDemo(dt = 0): void {
    const want = (os.provotype?.roomPose ?? null) as string | null;
    if (want === racketPose && racketT < 0) return;
    const h = room.props.get('tennisRacketModel');
    if (!h) return;
    if (want !== racketPose) {
      // the first placement (before the entrance's snapshot) and Reduce motion are cuts
      const cut = racketPose === 'init' || reducedMotion();
      racketPose = want;
      const p = (want && RACKET_OVER[want]) || RACKET_WALL;
      racketToPos.set(p.x, p.y, p.z);
      racketToRot.setFromEulerAngles(p.pitch, p.yaw, p.roll);
      if (cut) {
        h.entity.setLocalPosition(racketToPos);
        h.entity.setLocalRotation(racketToRot);
        racketT = -1;
        return;
      }
      // from wherever it is now — a tween redirected mid-way starts from its current pose, never jumps
      racketFromPos.copy(h.entity.getLocalPosition());
      racketFromRot.copy(h.entity.getLocalRotation());
      racketT = 0;
    }
    racketT = Math.min(1, racketT + dt / RACKET_TWEEN_SECONDS);
    const k = racketT * racketT * (3 - 2 * racketT);   // ease in-out: no overshoot, no follow-through
    h.entity.setLocalPosition(racketPos.lerp(racketFromPos, racketToPos, k));
    h.entity.setLocalRotation(racketRot.slerp(racketFromRot, racketToRot, k));
    if (racketT >= 1) racketT = -1;
  }

  // R28-2a: prop emphasis follows the ACTIVE side-message (data key
  // `emphasis`, resolved to prop ids here — geometry stays in .ts). This
  // generalizes R28-0c item 10's floppy lift: a STATIC brightness lift (no
  // pulse, no glow halo — Soft Lo-Fi) on the props the current guidance
  // points at, restored to their exact prior emissive when it retires.
  // Session 49 (finding 2): `boombox` now names ONE id — `boomboxModel`, the
  // real cassettePlayer.glb (data/room/reinterp_deltas.json r1). The four box
  // props it replaces (boombox + the three zeroed speaker/deck details) are
  // gone from the room, so pointing at them lifted nothing that existed.
  const EMPHASIS_PROPS: Record<string, string[]> = {
    floppy: ['kitFloppy', 'kitFloppyLabel', 'kitFloppyShutter'],
    // ⚑ THE TAPES LIFT WITH THE PLAYER — 2026-08-21. The guidance for this beat
    // reads "a companion tape is included. the player is on the shelf", and only
    // the PLAYER was lifted, so the sentence pointed at two things and the room
    // answered for one. Sérgio, walking it: *"On the shelf we should be able to
    // see which tape you'd want to be played, because the user doesn't know —
    // also it would help with the glow, because then the person knows what to
    // click."* Both halves of the sentence now light.
    //
    // ⚑ All three tapes lift, not one. The piece does not tell you which tape to
    // choose — choosing is the beat — it only tells you that these objects are
    // the ones you may touch. Singling one out would conduct the player past a
    // decision instead of into it.
    boombox: ['boomboxModel', 'tapeA', 'tapeB', 'mixtape'],
    // ⚑ THE RACKET IS THE PILLOW PROVOTYPE'S INSTRUMENT, not set dressing.
    // Sérgio: *"Isn't the Racket a provotype of the pillow?"* — and he is
    // right; `data/provotypes/pillow.json`'s own states read "Raise the
    // racket." / "Use a full exhale. Address the person linked to the injury."
    // It is the object of a documented practice (a racket struck against a
    // pillow while addressing a parent), and it had no hit, no emphasis and no
    // link to the beat it belongs to — the room held the instrument and the
    // screen held the session, and nothing joined them.
    pillow: ['tennisRacketModel'],
    // ⚑ THE GATHERING WINDOW — the hint that most needed a room and had none.
    // Sérgio: *"the plant, the two books, the poster, the duck, and the monkey
    // (they aren't clickable at all), no glow around like a pressable area
    // feedback."* He was right in the way that matters: those props are
    // clickable ONLY while the belongings window is open, and outside it they
    // are inert with no feedback — so "clickable" was true of a beat a player
    // may never open, which is indistinguishable from untrue.
    //
    // ⚑ The window is also the one beat in the piece where the room IS the
    // interface: the guidance says keep what you can carry, and the answer is
    // not on the screen. Every eligible object lifting for exactly as long as
    // the window is open is the conducting layer doing its whole job — it says
    // THESE, and it says NOW, and it stops saying it when the moment passes.
    belongings: ['mixtape', 'tapeA', 'tapeB', 'plantModel', 'book1', 'book2',
      'poster1', 'teddyBox', 'rainbowDuck', 'tennisRacketModel']
  };
  // of the prop's own diffuse — never a new light. Session 49 raised this from
  // 0.32: measured on the shelf, 0.32 of a ~0.27 diffuse added ~0.09 emissive
  // to a dark object 1.9m away in a lamp-lit room, and before/after screenshots
  // were indistinguishable. The guidance said "the player is on the shelf" and
  // nothing on the shelf changed. (S49's static 0.55 is the MIDPOINT of the
  // breath below; S151 made it move.)
  /** a floor, so a very dark prop still reads as lifted at all */
  const EMPHASIS_FLOOR = 0.06;
  /**
   * ⚑ S151 — THE LIFT BREATHES (R3-38, W-E1). Sérgio, three times over two
   * months: the racket "again forgotten", the disk and the tapes "so they can be
   * found", "no glow around like a pressable area feedback". A static lift of
   * 0.55 was chosen by eye once and never read from the seat — the shelf is
   * 1.9 m away in a lamp-lit room. So the lift now swings between 0.35 and 1.0
   * of the diffuse on a 2.6 s breath: still no halo and no new light (Soft
   * Lo-Fi), but a thing that changes is a thing the eye finds.
   */
  const EMPHASIS_BREATH_SECONDS = 2.6;
  let emphasisPhase = 0;
  let appliedEmphasis: string | null = null;
  /** id → the exact prior emissive of EVERY material that prop renders with */
  const emphasisRestore = new Map<string, pc.Color[]>();
  /** S406 / H4 — the breath's last applied step, and each lifted material's own colour (read once) */
  let emphasisLevel = -1;
  const emphasisDiffuse = new Map<string, pc.Color[]>();
  function setPropEmphasis(key: string | null): void {
    if (key === appliedEmphasis) return;
    if (appliedEmphasis) {
      for (const id of EMPHASIS_PROPS[appliedEmphasis] ?? []) {
        const h = room.props.get(id);
        const orig = emphasisRestore.get(id);
        if (!h || h.emissive || !orig) continue;
        h.materials.forEach((m, i) => {
          if (!orig[i]) return;
          m.emissive = orig[i];
          m.update();
        });
      }
      emphasisRestore.clear();
    }
    cluster?.setEmphasisBatch(key ? EMPHASIS_PROPS[key] ?? [] : []);
    appliedEmphasis = key;
    emphasisPhase = 0;
    emphasisLevel = -1; emphasisDiffuse.clear();
    if (key) {
      for (const id of EMPHASIS_PROPS[key] ?? []) {
        const h = room.props.get(id);
        if (!h || h.emissive) continue; // never touch true emissives (LEDs etc.)
        // `materials`, never `material`: a MODEL prop's `material` is an orphan
        // nothing renders, which is exactly why this lift used to be invisible
        // on the boombox (src/room/era1room.ts's PropHandle doc).
        emphasisRestore.set(id, h.materials.map(m => m.emissive.clone()));
        emphasisDiffuse.set(id, h.materials.map(m => m.diffuse.clone()));   // S406: read once (see breatheEmphasis)
      }
      breatheEmphasis(0);
    }
  }
  /**
   * the lifted props, re-lit on the breath (see EMPHASIS_BREATH_SECONDS).
   * ⚑ S406 / H4 (his headset run, 20 Nov: 1997 at 65–90 fps) — a StandardMaterial's colour, read or set, makes the engine
   * rebuild that material's shader variants on its next update (PlayCanvas 2.19's colour getter marks the shader dirty),
   * so re-lighting three materials on EVERY frame meant three variant rebuilds a frame for as long as a prop breathed
   * (measured in the emulated headset: 3 a frame). The breath is now applied in steps of 1/50 of its swing (about 20 a
   * second at its steepest, never seen as steps on a 2.6 s breath), and each material's own colour is read once.
   */
  function breatheEmphasis(dt: number): void {
    if (!appliedEmphasis) return;
    if (!reducedMotion()) emphasisPhase += dt;
    const k = 0.5 + 0.5 * Math.sin((emphasisPhase / EMPHASIS_BREATH_SECONDS) * Math.PI * 2);
    const level = Math.round((0.35 + (1.0 - 0.35) * k) * 50);
    if (level === emphasisLevel) return;
    emphasisLevel = level;
    const frac = level / 50;
    for (const id of EMPHASIS_PROPS[appliedEmphasis] ?? []) {
      const h = room.props.get(id);
      if (!h || h.emissive || !emphasisRestore.has(id)) continue;
      const diffuse = emphasisDiffuse.get(id);
      for (const [i, m] of h.materials.entries()) {
        const d = diffuse?.[i] ?? m.diffuse;
        m.emissive = new pc.Color(
          Math.min(1, d.r * frac + EMPHASIS_FLOOR),
          Math.min(1, d.g * frac + EMPHASIS_FLOOR),
          Math.min(1, d.b * frac + EMPHASIS_FLOOR)
        );
        m.update();
      }
    }
  }

  /**
   * ⚑ S108 — the props the lift above can reach must not share a material with
   * anything, or lifting one lights every prop of the same colour in the batch.
   * setPropEmphasis restores the retiring lift, then gives the cluster only the
   * current ids before capturing their new private paints. Inactive props can
   * share again; the moving racket stays private throughout.
   */
  // Apply the authored tilt before the entrance takes its snapshot; rebuild below.
  syncRacketDemo();
  cluster?.setNeverBatch(['tennisRacketModel', 'mouse', 'companionKeychain']);   // S275: the keychain carries the pet's LCD // the demonstration moves it; S270h / VR-01: the hand moves the mouse
  // ⚑ S401 (UiB job 29 D1) — the institution's corner (S181–S183, src/room/institution.ts) is gone with the back wall;
  //   the devices still move, so they still never batch
  // ⚑ S414b (UiB job 33) — and 2026's headset: its model is hidden while its glass is off the desk (era3Devices `driveVisor`),
  //   and a batched entity's enable/disable re-bakes the room's whole batch on the next frame
  if (options.reinterp === true) cluster?.setNeverBatch([...DEVICE_PROP_IDS, 'e_headset']);
  // ⚑ S402 (UiB job 30 A) — no entrance holds the room (a review route): compile the era change's palette shaders now.
  //   With the entrance, it is done when the story begins (beginStory, and the two ways of cancelling the entrance).
  if (!options.restoreEntrance) cluster?.warmPalette();

  // R28-2c: the belongings beat's visual mark — a PERSISTENT warm lift on a
  // kept prop, distinct from setPropEmphasis above in both mechanism-detail
  // and meaning: that one is the SYSTEM's transient ask (one active guide
  // message, restores on retire); this is the PLAYER's own mark (one per
  // kept item, holds until un-kept, never restores on its own). Kept props
  // are excluded from BOTH batch groups in cluster.ts specifically so this
  // is always safe to mutate in place — no shared-material cross-talk with
  // an unrelated same-colour prop (book2/tapeB share a hex, for instance).
  // Model props (the plant) get the SAME lift on each of their own already-
  // per-instance-cloned mesh materials (src/room/assets.ts's tintModel).
  const KEPT_LIFT = 0.16;
  const keptMarked = new Set<string>();
  const keptMarkOrigins = new Map<string, pc.Color[]>();
  function forEachMeshInstance(entity: pc.Entity, fn: (mi: pc.MeshInstance) => void): void {
    entity.forEach((node) => {
      const ent = node as pc.Entity;
      if (ent.render) for (const mi of ent.render.meshInstances) fn(mi);
    });
  }
  function liftColor(c: pc.Color): pc.Color {
    return new pc.Color(
      Math.min(1, c.r + KEPT_LIFT),
      Math.min(1, c.g + KEPT_LIFT * 0.6),
      Math.min(1, c.b + KEPT_LIFT * 0.2)
    );
  }
  // R28-2c fix: REASSERT the lift every frame while kept, rather than
  // apply-once — the cluster morph's own applyTarget()/snapTo() legitimately
  // zeroes a non-emissive prop's emissive on every fold (that is how EVERY
  // other prop's transient tints are cleared between states), which would
  // otherwise silently wipe the player's kept-mark the moment any morph
  // (even a frozen/exempted one's own settle-snap) next touches the prop.
  // Reapplying from the ONE captured origin each frame is idempotent and
  // self-healing against that, at negligible cost (≤7 props, once/frame).
  function applyKeptMark(id: string, on: boolean): void {
    const h = room.props.get(id);
    if (!h) return;
    if (h.model) {
      if (on) {
        if (!keptMarkOrigins.has(id)) {
          const saved: pc.Color[] = [];
          forEachMeshInstance(h.entity, (mi) => saved.push((mi.material as pc.StandardMaterial).emissive.clone()));
          keptMarkOrigins.set(id, saved);
        }
        const origins = keptMarkOrigins.get(id)!;
        let i = 0;
        forEachMeshInstance(h.entity, (mi) => {
          const mat = mi.material as pc.StandardMaterial;
          mat.emissive = liftColor(origins[i] ?? mat.emissive);
          i++;
          mat.update();
        });
        keptMarked.add(id);
      } else if (keptMarked.has(id)) {
        const saved = keptMarkOrigins.get(id);
        let i = 0;
        forEachMeshInstance(h.entity, (mi) => {
          const mat = mi.material as pc.StandardMaterial;
          if (saved && saved[i]) mat.emissive = saved[i].clone();
          i++;
          mat.update();
        });
        keptMarkOrigins.delete(id);
        keptMarked.delete(id);
      }
      return;
    }
    if (h.emissive) return; // never touch true emissives (none of the eligible set are)
    if (on) {
      if (!keptMarkOrigins.has(id)) keptMarkOrigins.set(id, [h.material.emissive.clone()]);
      const origin = keptMarkOrigins.get(id)![0];
      h.material.emissive = liftColor(origin);
      h.material.update();
      keptMarked.add(id);
    } else if (keptMarked.has(id)) {
      const saved = keptMarkOrigins.get(id);
      if (saved && saved[0]) h.material.emissive = saved[0].clone();
      h.material.update();
      keptMarkOrigins.delete(id);
      keptMarked.delete(id);
    }
  }
  function syncBelongingsMarks(): void {
    const b = os.belongings;
    if (!b) return;
    for (const id of b.eligible) applyKeptMark(id, b.isKept(id));
  }

  // R28-2b: the tape system's PHYSICAL side — never move a prop's position at
  // runtime (that would silently desync from the settled static batch, see
  // cluster.ts's own note); insert/eject is expressed the SAME way the kit
  // floppy already hides itself — toggling `.enabled` on a pre-placed pair
  // (the shelf box vs. its own "docked" marker at the boombox).
  /** last `tapes.inserted` the props were synced to — the loop watches this so
   *  a tape that ends by itself still returns to the shelf visually (S86). */
  let tapesLastInserted: TapeId | null = null;
  /** ⚑ S89 — the shelf tape currently under the pointer (hover or an in-
   *  progress press), or null. Read by the per-frame loop to show its label
   *  in the tapeCaption strip before anything plays — see testTapeHover(). */
  let hoveredTapeId: TapeId | null = null;
  function syncTapeProps(): void {
    if (!tapes) return;
    tapesLastInserted = tapes.inserted;
    const cur = tapes.inserted;
    (Object.keys(TAPE_SHELF) as TapeId[]).forEach((id) => {
      const shelfH = room.props.get(TAPE_SHELF_PROP[id]);
      const slotH = room.props.get(TAPE_SLOT_PROP[id]);
      if (shelfH) shelfH.entity.enabled = id !== cur;
      if (slotH) slotH.entity.enabled = id === cur;
    });
  }

  // the audio bus only reacts to STATE CHANGES (play started/stopped, the
  // active segment's own named clip changed) — never polled blindly, so a
  // missing per-segment audio name never even attempts a request.
  //
  // R28-2b-ii (Session 32) BUG FIX: this used to key the "did the clip
  // change" check off the SEGMENT id, not the audio FILENAME. That was
  // harmless while every segment's `audio` was null (Session 30's build),
  // but once a single real recording spans many caption segments (e.g. Tape
  // C's ~30 lyric-timed captions all naming the same
  // family_design_solutions_tape97.mp3), comparing by segment id called
  // setClip() — which tears down and recreates the <audio> element — on
  // EVERY caption change, restarting the same song from 0:00 every few
  // seconds. Comparing by the resolved audio name instead means the clip
  // is only (re)started when the actual file changes; a null-audio tape
  // (Tape B's ad-copy-era captions, still true for any segment without a
  // recording) behaves exactly as before.
  let tapesWasPlaying = false;
  let tapesLastAudioName: string | null = null;
  function syncTapeAudio(): void {
    if (!tapes || !tapeAudio) return;
    if (tapes.isPlaying && !tapesWasPlaying) {
      const name = tapes.activeSegment?.audio ?? null;
      tapeAudio.start(name);
      tapesLastAudioName = name;
    } else if (!tapes.isPlaying && tapesWasPlaying) {
      tapeAudio.stop();
      tapesLastAudioName = null;
    } else if (tapes.isPlaying) {
      const seg = tapes.activeSegment;
      const name = seg?.audio ?? null;
      if (name !== tapesLastAudioName) {
        tapeAudio.setClip(name);
        tapesLastAudioName = name;
      }
    }
    tapesWasPlaying = tapes.isPlaying;
  }

  // R28-2d-iv (Session 35): the NetVision Player reuses the SAME tapeAudio
  // bus (there is only ever one boombox-shaped audio bus in the room, and by
  // the time the E2 desktop's video can be open, the Era-1 boombox has
  // already been torn down by the era shift — see tapes.ts's
  // handleEraShift() — so the two never contend for it). Its track name
  // (`audioTrack` in data/dialog/s2_media.json) is deliberately NOT in
  // tapeAudio.ts's REGISTRY yet — the missing-file-safe pattern means the
  // ambient hiss bed plays alone, with zero console errors, until Sérgio's
  // song lands and one REGISTRY line is added.
  let netvisionWasPlaying = false;
  function syncNetvisionAudio(): void {
    if (!os.netvision || !tapeAudio) return;
    const playing = os.netvision.isPlaying;
    if (playing && !netvisionWasPlaying) {
      tapeAudio.start(os.netvision.trackName);
    } else if (!playing && netvisionWasPlaying) {
      tapeAudio.stop();
    }
    netvisionWasPlaying = playing;
  }

  // the gaze-dwell facet pull (geometry doc §2.2 #3) — ambient and reversible:
  // a facet resolves WHILE you look and recedes when you don't; nothing accrues,
  // nothing displays, nothing completes (never latched — the frame never plays)
  const gazeDir = new pc.Vec3();
  const COS_GAZE = Math.cos((12 * Math.PI) / 180); // one-station gaze cone
  let dwellFacet: FacetState | null = null;
  let dwellMs = 0;
  let gazeFg: FacetState | null = null;

  /** ⚑ S211 / PLATFORM-13 — REDUCED MOTION. When the visitor's device asks for less motion (or a review
   *  passes ?motion=reduced), every conducted flight keeps its clock — the story's beats that ride on it
   *  still land on time — but the camera does not travel: it fades, cuts to where the flight ends, and
   *  fades back. (S211 called a blink "this piece's grammar for moving you", R28 §1.)
   *  ⚑ S453 (UiB job 43 Part B4) — that grammar is gone at the normal setting: his 2 Dec, "I still dont want any fades, not jump
   *  cuts", and asked whether that covers the other moves, "should be everywhere. does it appear elsewhere?". This cut is one of
   *  the two kinds of jump his rule keeps: reduced motion ("We can keep the jumps for the Less-motion setting, because there it makes
   *  sense."), and the menu's technical actions — Recentre ("this makes sense, as it is a function of the recenter, not the
   *  narrative") and the map's "Go here" ("oh that, yes that can be a jump, because it is a specif action, not a narrative
   *  element"; the team skip with it). */

  const RM_FADE = 0.25;
  function startCamMove(to: { x: number; y: number; z: number; pitch: number; yaw: number },
                        dur: number, conducted: boolean,
                        via?: { x: number; y: number; z: number },
                        yawTurn?: number): void {
    // shortest signed rotation — unless the leg says which way round (S163 / C-01:
    // the Close's sweep turns LEFT the long way so the building is seen; ⚑ S452c: that sweep is reduced motion's alone now, and the
    // way out of her room at the normal setting turns RIGHT, his 2 Dec "Yes, turn right" — `startCloseWay`)
    // ⚑ S268 — in a headset a move not flown (below) is ONE cut of the seat, under the comfort layer's pixel dissolve when it is
    //   20° or 0.35 m or more (xrComfort), never a 2 s glide: a glide's mid-path pose was what the dissolve committed, and the
    //   remainder re-formed the room a second time. ⚑ S453 — his 2 Dec rule ("I still dont want any fades, not jump cuts";
    //   "should be everywhere") leaves no story move on that cut at the normal motion setting, in any look: the era changes and
    //   the Close fly (below; `startCloseWay`), a floor marker's move flies (`startSeatWay`), and Lamby's take-me-there never moves
    //   a headset's view (`faceGuideSurface`: his line instead). What still reaches the cut is what his rule keeps — reduced
    //   motion ("We can keep the jumps for the Less-motion setting, because there it makes sense.") — and moves play does not
    //   reach (an era jump with no flight plan: ?descent=0's `seatCut` or a non-adjacent driveMorph's `dollyTo`; 2016's retired
    //   sends s3/s4; e4Room's retired turn), listed in BUILD_LOG S453. The menu's jumps (Recentre, "Go here", the team skip) do
    //   not pass through here.
    // ⚑ S348 / UiB job 7 (his 9 Nov final word: "the version of the desktop where you fly over and you see the objects
    //   appear and disappear with a glob effect on them. That is what I want for the VR as well") — an era change
    //   FLIES in a headset too, on the same legs as the computer: constant speed, no arc of the head (the world is
    //   only ever turned, never tilted — xrComfort's follow), the facing turning slowly across the whole flight. Under
    //   reduced motion the computer flies the same way (his: "the flight becomes a slow drift"). (S348: "Every other scripted
    //   move in a headset stays ONE cut under the dissolve" — superseded by his 2 Dec rule, S453 above.)
    // ⚑ S359 / H23 (his headset, 10 Nov: "no flyover into the Close — it should have") — the way in (the sweep from
    //   Maya's desk up over the partition to Daniel's seat) flies too, on its own arc, the facing held (yawTurn 0)
    // ⚑ S415 — and the turn to the room from 2026's acts: in a headset it is one snap of the facing under the world's follow
    //   (the turn's own leg, ~0 s), so the room is never re-formed under a captured view (that capture drew 90 calls at once)
    // ⚑ S452 — since his 2 Dec decision these legs are the Close's way in UNDER REDUCED MOTION only (his: "We can keep the jumps
    //   for the Less-motion setting, because there it makes sense."); at the normal setting the way in is one curve that does
    //   not pass through here (`startCloseWay`). The `line` leg is also a review route's turn to the desk (a flight, never a cut,
    //   at the normal setting: its seconds are given). The arcs of the flight above stay as they were.
    const closeIn = closeStage === 'travel' || closeStage === 'lookUp' || closeStage === 'descend' || closeStage === 'open' || ((closeStage === 'turn' || closeStage === 'line') && !!xr?.active);   // S446b: and the headset's landing cut   // …and the eyes rising to the stars (45° over 20 s); S361: and the seat coming back down as the panels open
    const fly = (!!relocLeg || closeIn) && (!!xr?.active || reducedMotion());
    if (fly) { if (!closeIn) via = undefined; }   // era legs fly straight; the Close's way in keeps its arc
    else if (xr?.active) { dur = 0.001; via = undefined; }
    const dyaw = yawTurn ?? ((to.yaw - camYaw + 540) % 360) - 180;
    const fx = camPos.x, fy = camPos.y, fz = camPos.z;
    // `via` is the bezier CONTROL point (raised, back from center): the path bows
    // up-and-over toward it, so mid-travel you rise above the space and see the
    // three rooms, then settle at the desk — the pull-back/push-in in one stroke
    const vx = via ? via.x : 0;
    const vy = via ? via.y : 0;
    const vz = via ? via.z : 0;
    camMove = { fx, fy, fz, fp: camPitch, fyaw: camYaw,
      tx: to.x, ty: to.y, tz: to.z, tp: to.pitch, tyaw: camYaw + dyaw,
      vx, vy, vz, arc: !!via, t: 0, dur, conducted, fly };
    // ⚑ S72: every start bumps the leg counter. The comfort assertion samples
    // the live rig and differentiates it, and a CUT is not locomotion — a blink
    // jump and endRelocation's own seat snap both move the camera metres in one
    // frame, legitimately. Differencing across those would report thousands of
    // m/s and the check would be switched off on its first run. So the sampler
    // only measures a pair of frames that share a leg id, which is exactly the
    // set of frames a driven curve owns.
    camMoveSeq++;
    tween = null;
    // ⚑ S346 — reduced motion's cut is covered by the flight's end, photographed (the view morph), not by black
    if (options.reinterp && !xr?.active && reducedMotion() && blinkPhase === null && !fly) viewMorph.capture(poseMat(to), null, { xr: false });
  }

  /** the light ramp, as a 0..1 curve over the wake's own clock: a beat of the
   *  room as you found it, then the switch, smoothstepped so the lamp swells
   *  rather than snaps (a snap would read as a bug; this reads as a hand). */
  function wakeLightK(t: number): number {
    const k = Math.max(0, Math.min(1, (t - WAKE_DARK_SECONDS) / WAKE_RAMP_SECONDS));
    return k * k * (3 - 2 * k);
  }

  /** Land in the seat. The lights already own their independent clock during
   *  the flight; an early deliberate skip continues the same ramp from at
   *  least its old post-arrival start, while a natural landing boots only after
   *  both the light and camera have finished. */
  function endDescent(): void {
    if (!descentActive) return;
    descentActive = false;
    camMove = null; // drop the arc wherever it had got to
    clearLookOffset(); // …and any look that rode it: the seat is authored
    camPos.set(EYE.x, EYE.y, EYE.z);
    camPitch = 0;
    camYaw = 0;
    authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
    authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
    wakeActive = true;
    wakeT = Math.max(0, wakeT);
    if (wakeT >= WAKE_DARK_SECONDS + WAKE_RAMP_SECONDS) finishWake();
  }

  /** the end of the wake: the room is lit and the machine boots ITSELF —
   *  unconditional, unpressable, the only path in (decision doc §3). */
  function finishWake(): void {
    if (!wakeActive) return;
    wakeActive = false;
    applyLightsOn();            // the lit state, exactly (no drift from the ramp)
    os.beginReinterpOpening();  // boot on the monitor → O3 profile
  }

  // ── THE RELOCATION's three legs (see RELOC_POSES + cluster.ts RELOCATIONS) ──
  /** start the whole move. Called from driveMorph on an era shift that has a
   *  plan — never on a snap/settled jump, and never under ?descent=0. */
  /**
   * ⚑ S109 — ONE BED PER ERA, and `passage_building` between them.
   *
   * The beds are Lane D's argument made concrete: a room that sounds like a
   * year. The PASSAGE is the better half of the idea — the same drone in every
   * transition, because the building has stood since 1997 and only the tenants
   * changed. Review round 1 measured 21 s, 29.5 s and 42.5 s of camera travel
   * with nothing to hear; that is the longest dead air in the work and this is
   * what goes in it.
   */
  const BED_FOR: Record<string, string> = {
    e1: 'bed_1997.mp3', e2: 'bed_2003.mp3', e3: 'bed_2016.mp3', e4: 'bed_2026.mp3'
  };
  // S155 / R3-43/63 (Sérgio: "the flying sound is terrible"): low wind, no whoosh — the
  // building's rumble stays on disk, unasked for.
  // ⚑ S346 / T08 (his 8 Nov: "it needs a little bit more of sound… an emotional experience… flowing through time"):
  //   the install's own music now, from the I Agree press to the landing (tools/make_passage_install.py)
  const PASSAGE_BED = 'passage_install.mp3';
  /**
   * ⚑ S347 (UiB job 6, his 9 Nov: "the music is too sweet and soft for the era change… more dynamic: fluid, liquid
   * sounds") and S348 (job 7: "Oh my, I love these morph sounds! so beautiful!" — kept, re-timed to the flight). Each
   * change plays its own piece, rendered to the flight's own seconds (tools/make_era_change_audio.py): the pulse
   * quickens while the room globs into its next year and slows as you come down into the seat.
   */
  const PASSAGE_MUSIC: Record<string, string> = {
    'e1-e2': 'passage_1997_2003.mp3', 'e2-e3': 'passage_2003_2016.mp3', 'e3-e4': 'passage_2016_2026.mp3'
  };
  /** …and the place's own shapeshifting, started the moment the room starts to change (cluster.onSpaceChange): its
   *  creaks and whooshes sit on the moments objects vanish and appear, its bloom on the landing */
  const MORPH_LAYER: Record<string, string> = {
    'e1-e2': 'morph_1997_2003.mp3', 'e2-e3': 'morph_2003_2016.mp3', 'e3-e4': 'morph_2016_2026.mp3'
  };
  const MORPH_LAYER_LEVEL = 1.0;
  /** ⚑ S348 — the whole flight's slow turn (headset, reduced motion): from the facing you left with to the seat's */
  let flightT = 0, flightTotal = 1, flightYaw0 = 0, flightYaw1 = 0;
  /** ⚑ S359 / H22 (his headset, 10 Nov: "the camera needs to turn around by itself… on the first rise it should also
   *  turn so he can see the room change") — 2016 → 2026 turns over its first 24 s, from the rise on, instead of across
   *  the whole 49.5 s flight (12° by the top of the rise): 177° × 1.22 / 24 s ≈ 9.0 °/s at the trapezoid's peak, inside
   *  the comfort law's 9.1. The other era changes keep the whole-flight turn. */
  let flightTurnTotal = 1;
  /** S359 / H22: how long 2016 → 2026's slow facing turn takes (a headset, reduced motion) */
  const E3E4_FACING_TURN_SECONDS = 24;
  /**
   * ⚑ S357bf (his, 12 Nov: "is the fly from 2016 to 2026 fixed, that it rotates the camera before the rooms start
   * morphing so we can see it happen?" → "Yes, make it wait"). On the computer the turn leg (7–13 s) already ends
   * before Maya's room builds (13 s on). Where the facing turns slowly instead (a headset, reduced motion: `fly` in
   * the camera update), that turn ran to 24 s while the room started building at 13 s, so the first ~10 s of the
   * build happened while you were still turning. There the turn leg now holds at the top until the facing has
   * turned, and only then does the room build: the space reads the same plan (cluster.morphToEra), so its build,
   * its light change (rigDelaySeconds counts from the end of the turn) and its morph sounds (cluster.onSpaceChange)
   * all move with it. About 11 s longer, in those modes only; the turn is no faster.
   */
  function withSlowFacing(key: string, plan: RelocationPlan): RelocationPlan {
    if (key !== 'e3-e4' || !(xr?.active || reducedMotion())) return plan;
    const turnSeconds = Math.max(plan.turnSeconds ?? 0, E3E4_FACING_TURN_SECONDS - plan.riseSeconds);
    // the space starts changing as the (longer) turn ends, as it does on the computer (cluster.ts 'e3-e4')
    return { ...plan, turnSeconds, morphDelaySeconds: plan.morphDelaySeconds !== undefined ? turnSeconds : undefined };
  }
  /**
   * ⚑ S423 / 16-21 (his headset, 20 Nov: "Why are we turning face to the wall when we could face to the room? … as the
   * camera is going up, it should already be able to do the turn slowly") — 2016 → 2026's FACING CURVE, in every look:
   *   · it turns THROUGH THE ROOM (cluster.ts 'e3-e4' `turnDirection` −1: Vera's desk → her bed and posters → the doorway
   *     into Daniel's room → Maya's), never the shorter way past the bare south wall the headset used to take;
   *   · it STARTS WITH THE RISE. In a headset (and reduced motion) that was already so, but it turned the wall's way; on
   *     the computer and the phone the facing held still for the 7 s rise and then swung 180° in the 6 s turn leg
   *     (smoothstep, ~45 °/s at its peak). Now on the computer and the phone one smoothstep runs from the rise's first
   *     frame to the turn leg's end (13 s: ~21 °/s at its peak, ~100° turned by the top of the rise), the legs' places
   *     and seconds unchanged (`facingLead`, read by the camera update while the leg is the rise or the turn).
   *   · in a headset the same 24 s as before (the music is rendered to it), on a trapezoid with a 15 % ramp: the way
   *     through the room is 183°, not 177°, and 183° × 1/0.85 / 24 s = 8.97 °/s at its peak, inside the comfort law's 9.1
   *     (the flight's 18 % ramp would be 9.3). The world turns under the head, as before; the head is never written.
   */
  const TURN_RAMP = 0.15;
  const turnEase = (k: number): number => {
    const r = TURN_RAMP, v = 1 / (1 - r);
    if (k <= 0) return 0;
    if (k >= 1) return 1;
    if (k < r) return (v / (2 * r)) * k * k;
    if (k > 1 - r) return 1 - (v / (2 * r)) * (1 - k) * (1 - k);
    return v * (k - r / 2);
  };
  /** S423: the facing curve's shape: 'fly' (the flight's trapezoid: other changes in a headset), 'turn' (2016 → 2026 in a
   *  headset: the 15 % trapezoid), 'smooth' (2016 → 2026 on the computer and the phone: one smoothstep) */
  let flightEase: 'fly' | 'turn' | 'smooth' = 'fly';
  /** S423: on the computer and the phone, 2016 → 2026's facing follows the curve while the leg is the rise or the turn */
  let facingLead = false;
  function flightYaw(): number {
    const k = Math.min(1, flightT / flightTurnTotal);
    const e = flightEase === 'smooth' ? k * k * (3 - 2 * k) : flightEase === 'turn' ? turnEase(k) : flyEase(k);
    return flightYaw0 + (flightYaw1 - flightYaw0) * e;
  }
  /** S423: the signed turn from one facing to another, the shorter way unless the plan names a direction */
  function turnDelta(from: number, to: number, dir?: 1 | -1): number {
    const short = ((((to - from) % 360) + 540) % 360) - 180;
    return dir && short !== 0 && Math.sign(short) !== dir ? short + dir * 360 : short;
  }
  /** set when an era lands mid-flight; consumed by `endRelocation` */
  let pendingBed: string | null | undefined;

  /** W1-B11: a send or a seat cut can leave the viewer away from the era's
   * home seat. Fit the rise to its ACTUAL start, never silently reset them.
   * The quadratic's derivative is evaluated in normalized smootherstep time;
   * 1024 intervals plus a small numerical margin bound its peak translation.
   * Rotation uses its exact 1.875 peak and the same shortest yaw as startCamMove.
   * Both camera and space receive this ONE plan, so walls age only after the
   * real rise lands. Comfort remains ≤0.43 m/s and ≤9.1°/s, with no roll. */
  function relocationPlanFromHere(key: string, base: RelocationPlan): RelocationPlan {
    const p = RELOC_POSES[key];
    if (!p) return base;
    let linearPeak = 0;
    for (let i = 0; i <= 1024; i++) {
      const k = i / 1024;
      const s = k * k * k * (k * (k * 6 - 15) + 10);
      const ds = 30 * k * k * (1 - k) * (1 - k);
      const dx = 2 * ((1 - s) * (p.riseVia.x - camPos.x) + s * (p.rise.x - p.riseVia.x));
      const dy = 2 * ((1 - s) * (p.riseVia.y - camPos.y) + s * (p.rise.y - p.riseVia.y));
      const dz = 2 * ((1 - s) * (p.riseVia.z - camPos.z) + s * (p.rise.z - p.riseVia.z));
      linearPeak = Math.max(linearPeak, Math.hypot(dx, dy, dz) * ds);
    }
    const yaw = ((p.rise.yaw - camYaw + 540) % 360) - 180;
    const angularPeak = 1.875 * Math.hypot(p.rise.pitch - camPitch, yaw);
    const seconds = Math.max(base.riseSeconds, linearPeak * 1.0001 / 0.43, angularPeak / 9.1);
    return { ...base, riseSeconds: Math.ceil(seconds * 10 - 1e-8) / 10 };
  }

  function beginRelocation(key: string, plan: RelocationPlan): void {
    // ⚑ the building, for the length of the flight. `onEraShift` brings the
    //   destination's own bed up when the era actually lands.
    // ⚑ S357bg (his: "try and remake the music for the headset") — where the facing turns slowly the flight is 11 s longer
    //   (withSlowFacing), so it gets its own rendering of the same piece, its landing on the landing
    const passage = key === 'e3-e4' && (xr?.active || reducedMotion()) ? 'passage_2016_2026_xr.mp3' : PASSAGE_MUSIC[key];
    roomBed.set(passage ?? PASSAGE_BED, 2.0);
    stopMorphLayer(0);
    flightT = 0;
    flightTotal = Math.max(1, plan.riseSeconds + (plan.turnSeconds ?? 0) + (plan.watchSeconds ?? 0) + plan.buildSeconds + plan.descendSeconds);
    // ⚑ S423 — 2016 → 2026: through the room, from the rise (see `flightYaw`). Where the flight flies (a headset,
    //   reduced motion) the facing turns over its first 24 s, as S359 had it; on the computer and the phone over the
    //   rise and the turn leg together. Every other change keeps the whole flight's turn, the shorter way.
    const slowFacing = !!xr?.active || reducedMotion();
    flightTurnTotal = key === 'e3-e4'
      ? (slowFacing ? Math.min(flightTotal, E3E4_FACING_TURN_SECONDS) : Math.max(1, plan.riseSeconds + (plan.turnSeconds ?? 0)))
      : flightTotal;   // S359 / H22
    flightEase = key === 'e3-e4' ? (slowFacing ? 'turn' : 'smooth') : 'fly';
    facingLead = key === 'e3-e4' && !slowFacing;
    flightYaw0 = camYaw;
    flightYaw1 = camYaw + turnDelta(camYaw, seatPose(plan.seat).yaw, plan.turnDirection);
    const poses = RELOC_POSES[key];
    if (!poses) return;
    // ⚑ A relocation owns the camera outright, so the front door cannot still
    // be running under it. In play they never overlap (the descent lands ~10 s
    // after load, eras shift minutes later) — but the debug panel can start a
    // relocation mid-descent, and the update loop's `descentActive && !camMove
    // → endDescent()` would then fire the instant leg 1's arc resolved and
    // teleport the camera into the seat mid-flight. Measured live before this
    // guard: an 88 m/s, 1020 °/s single-frame spike between legs 1 and 2.
    descentActive = false;
    wakeActive = false;
    relocKey = key;
    relocPlan = plan;
    relocLeg = 'rise';
    startCamMove(poses.rise, plan.riseSeconds, true, poses.riseVia);
  }
  /** each leg hands over the frame its arc resolves — no gap, no still beat */
  function advanceRelocation(): void {
    const poses = relocKey ? RELOC_POSES[relocKey] : undefined;
    if (!poses || !relocPlan) { endRelocation(); return; }
    if (relocLeg === 'rise' && relocKey === 'e3-e4') {
      /**
       * ⚑ Phase 7 — THE TURN, REDONE (his: "the turn inside of the flight from Vera to Maya is still to
       * be redone"; 08-21: "the fly over the camera should turn… pointing to the Era 4 room, makes no
       * sense to be looking at the wall"). The crossing used to swing 142° over 24 s while Room 3's walls
       * rebuilt around the path — most of it spent facing a wall from inside the partition. Now: up over
       * Vera's room, looking at it; one BLINK at the top turns you to face Maya's (R28's own grammar — a
       * blink is how this piece turns you, and a snap is the comfortable way to turn anyone); then the
       * crossing goes straight, over the building as r4's fold opens it, facing where it goes.
       * ⚑ S348: the blink is now a smooth turn (below) — no black, no squares.
       */
      relocLeg = 'turn';
      // ⚑ S348 — a smooth turn in place (no blink: it was black, then squares); in a headset / reduced motion the
      //   facing is already turning across the whole flight, so this leg only holds the place for the same time
      startCamMove({ x: camPos.x, y: camPos.y, z: camPos.z, pitch: camPitch, yaw: RELOC_OVERLOOK_C.yaw }, relocPlan.turnSeconds ?? 6.0, true);
      return;
    }
    if (relocLeg === 'turn' && relocPlan.watchSeconds) {
      // ⚑ S357bf — turned, now hold and watch Maya's room take shape before crossing to it
      relocLeg = 'watch';
      startCamMove({ x: camPos.x, y: camPos.y, z: camPos.z, pitch: camPitch, yaw: camYaw }, relocPlan.watchSeconds, true);
      return;
    }
    if (relocLeg === 'turn' || relocLeg === 'watch') {
      relocLeg = 'build';
      startCamMove(poses.hold, relocPlan.buildSeconds, true);
      return;
    }
    if (relocLeg === 'rise') {
      relocLeg = 'build';
      // a straight eased tween: while the space changes, the camera is the
      // one thing on screen that is not changing shape
      startCamMove(poses.hold, relocPlan.buildSeconds, true);
    } else if (relocLeg === 'build') {
      relocLeg = 'descend';
      startCamMove(seatPose(relocPlan.seat), relocPlan.descendSeconds, true, poses.descendVia);
    } else if (relocLeg === 'descend') {
      endRelocation(true);
    }
  }
  /** land it: in the seat, room settled, the era's machine free to start.
   *  Called both when leg 3 resolves on its own and as the SKIP — any input at
   *  all calls this, exactly as endDescent works, so a scripted move of this
   *  length can never trap anyone or make them sit through motion they don't
   *  want. It is also the whole ?descent=0 path (seatCut below). */
  /** ⚑ S347/S348 — the morph's own sound layer: started with the space's change, faded out if the change is cut short */
  function startMorphLayer(key: string | null): void {
    const name = key ? MORPH_LAYER[key] : undefined;
    if (!name) return;
    stopMorphLayer(0);
    morphLayer = playOnce(name);
    morphLayerName = morphLayer ? name : null;
    if (morphLayer) morphLayer.volume = MORPH_LAYER_LEVEL;
    morphLayerFade = -1;
  }
  function stopMorphLayer(seconds: number): void {
    if (!morphLayer) return;
    if (seconds <= 0) { stopClip(morphLayer); morphLayer = null; morphLayerName = null; morphLayerFade = -1; return; }
    morphLayerFade = seconds; morphLayerFadeTotal = seconds; morphLayerFadeFrom = morphLayer.volume;
  }
  function endRelocation(natural = false): void {
    // a natural landing lets the morph's sound ring out (it has its own tail); a skip fades it
    if (!natural) stopMorphLayer(1.2);
    /**
     * ⚑ S109 — YOU ARRIVE, AND THE ROOM IS THERE. The building's drone has been
     * under the whole flight; this is where it gives way to the year you landed
     * in. 3.5 s, so it settles rather than cuts.
     *
     * ⚑ READ OFF `os.era` RATHER THAN A REMEMBERED VALUE, and that is the whole
     * lesson of the hour. The restart lands mid-flight, so the order of
     * `onEraRelocate` / `onEraShift` / this depends on which beat fired when —
     * and a probe that drives one of them by hand produces a fourth order that
     * never happens in play. Rather than encode an order, ask the only question
     * that is always answerable HERE: what era am I standing in now? The bed
     * follows the room, whatever route the piece took to it.
     */
    pendingBed = undefined;
    roomBed.set(BED_FOR[os.era] ?? null, 3.5);
    if (!relocLeg) return;
    const key = relocKey;
    const seat = relocPlan?.seat ?? 0;
    relocLeg = null;
    relocKey = null;
    relocPlan = null;
    camMove = null;
    cluster?.settleNow(); // the space finishes wherever the cascade had got to
    timePassing?.settle(); // ⚑ S229: …and the calendar lands on 2003, the counter away
    // ⚑ S150 — THE LANDING KEEPS YOUR LOOK (OPEN_ITEMS R3-47). The cut used to
    //   commit the seat's authored pose and clear the drag that rode the flight,
    //   so a player looking to the side was snapped to the screen on arrival —
    //   Sérgio, 08-21 ("it shouldn't force me to be — it jumps very awkwardly")
    //   and 09-17 ("if the person is looking to the side it should not force the
    //   person to look ahead… in VR it would create cybersickness"). The seat's
    //   POSITION is committed; the look is folded in and kept. The screen waits.
    seatCut(seat, true);
    // ⚑ and only NOW does Vera's workstation start: the era's machine boots in
    // front of you, in the seat, the way E1's did (Sérgio: "we shouldn't
    // start without the boot up on the computer"). E3's arrival only — E1→E2
    // and E3→E4 have no device boot of their own to hold back.
    if (key === 'e2-e3') era3Devices?.beginArrival();
    // ⚑ 2026-09-12 — and E4's does now: the monitor boots once the camera is in
    //   the seat, after a few seconds to settle (Sérgio's review). The shell was
    //   built mid-flight; its clock starts here.
    if (key === 'e3-e4') os.e4?.beginSession(3.0);
  }
  /** put the camera in a room's seat, now. The landing half of a relocation,
   *  and the whole of it under ?descent=0. */
  function seatCut(yaw: number, keepLook = false): void {
    seatYaw = yaw;
    seatNodeId = null; // a base room seat: seatPose(yaw) IS its authored pose
    os.e4?.setSeat(null);
    // S85: an authored pose, so nothing rides in on top of it — except at a
    // landing (S150, `keepLook`), where the look the player did during the
    // flight is folded into the seat's pose instead of being thrown away
    const rideYaw = keepLook ? lookOffYaw : 0;
    const ridePitch = keepLook ? lookOffPitch : 0;
    clearLookOffset();
    const sp = seatPose(yaw);
    camPos.set(sp.x, sp.y, sp.z);
    camPitch = Math.max(-DRAG_PITCH_MAX, Math.min(DRAG_PITCH_MAX, sp.pitch + ridePitch));
    camYaw = sp.yaw + rideYaw;
    authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
    authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
  }

  /** grabbing/keying the view cancels a non-conducted move (the player left it) */
  function nudgeCamera(): void {
    if (camMove && !camMove.conducted) { camMove = null; }
    if (revealReturn > 0 && !revealConducted) revealReturn = -1; // the player took over
  }

  // ── the DOLLY (Sérgio, Round 23): the browser camera lives in SEATS, one per
  // room, each a fixed composed framing (the desk centered, like the E1 view).
  // Moving between rooms is a two-phase dolly: pull back to the hub — you SEE
  // you're surrounded by the rooms — swing, then push in to the next seat.
  // Head-drag past a room boundary re-seats on release; arrow keys step rooms;
  // R homes. Sealed E1 keeps the shipped single-seat behavior. Browser only —
  // in VR the head is the camera and the rooms simply surround you. ──
  let messageSeatPending = false;
  let seatYaw = 0;                        // current seat (0 = R1 | 90 = R2 west | 270 = R3 east)
  /** ⚑ S80: the movement node the player is actually sitting in, or null for a
   *  base room seat. Device seats author their own pose (nodes.json), which
   *  `seatPose(seatYaw)` cannot reproduce — Recentre needs the real one. */
  let seatNodeId: string | null = null;

  const angDist = (a: number, b: number): number =>
    Math.abs((((a - b) % 360) + 540) % 360 - 180);

  /** the three rooms the dolly seats in — Room 1 (0), Room 2 west (90), Room 3
   *  east (270). The spine (180: door + record terminal) is a channel you can
   *  turn to look at, never a room. E4 uses the same three; its home is Room 3
   *  (Maya = the trans room evolved), set by cluster.homeYaw = 270. */
  function seatYaws(): number[] {
    if (!cluster || cluster.state === 'sealed') return [0];
    // X-layout opens the back into a 4th arm (180) — a real seat toward the
    // ending. T keeps the back a wall, so 180 stays a channel, not a seat.
    return layout === 'x' ? [0, 90, 180, 270] : [0, 90, 270];
  }
  function dollyTo(toYaw: number, totalDur: number, conducted: boolean): void {
    seatYaw = toYaw;
    if (Math.hypot(camPos.x - seatPose(toYaw).x, camPos.z - seatPose(toYaw).z) < 0.01
      && angDist(camYaw, seatPose(toYaw).yaw) < 1 && !camMove) return; // already there
    // one continuous arc: seat → up-and-back over the space (you SEE all three
    // rooms) → the next desk. Single eased curve = no stop-and-go at the center.
    startCamMove(seatPose(toYaw), totalDur, conducted, DOLLY_CTRL);
  }

  /** true while a SCRIPTED move owns the camera/space: any camera tween/dolly
   *  in flight, a cluster morph cascade running, or the pre-fiction opening
   *  wall. R28-1's "scripted moves always win" law: markers hide and clicks
   *  are ignored for the whole superset (a stricter guard than the minimum
   *  the brief lists — simpler than telling apart every dolly's cause, and it
   *  can never let a marker click land mid-transition). */
  function scriptedBusy(): boolean {
    return !!camMove || (cluster?.busy ?? false) || wakeActive;
  }

  /** the actual seat CUT — no tween, no arc, just the target pose, called at
   *  the bottom of the blink's fade-to-black. */
  function performSeatCut(nodeId: string): void {
    const node = movementNodes?.find(nodeId);
    if (!node) return;
    const sp = node.pose ?? seatPose(node.seatYaw);
    camPos.set(sp.x, sp.y, sp.z);
    camPitch = sp.pitch;
    camYaw = sp.yaw;
    authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
    authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
    camMove = null;
    tween = null;
    clearLookOffset(); // S85: same law as seatCut — an authored pose lands clean
    takeSeat(nodeId);
  }
  /** ⚑ S453 — a seat taken (the blink's cut above, or a seat's way landing: `startSeatWay`): which seat, and the devices that go
   *  with it. The camera is not touched here. */
  function takeSeat(nodeId: string): void {
    const node = movementNodes?.find(nodeId);
    if (!node) return;
    seatYaw = node.seatYaw;
    // ⚑ S80: remember WHICH seat, not just its yaw. A device seat carries its
    // own authored pose, so `seatPose(seatYaw)` is the wrong answer there —
    // measured this session when Recentre at the tablet seat swung the view to
    // Room 1's facing. Same root cause S70/S71 kept finding: a global yaw
    // standing in for a place.
    seatNodeId = nodeId;
    os.e4?.setSeat(nodeId);   // 2026-09-13: the ball's second refusal is hers if she is in the crowd
    // Session 37 (E3-i): an intra-room device seat (the tablet/phone) carries
    // its own exact camera pose — seatPose(seatYaw) is only a fallback for
    // the three base room seats, which have no `pose` of their own.
    const sp = node.pose ?? seatPose(node.seatYaw);

    // ⚑ THE HELD READ (Session 66) — see era3Devices.ts's note. Taking the
    // tablet or phone seat lifts that screen off the furniture into the hand;
    // any other seat puts everything back. The resting BOX prop hides while
    // its screen is held, so the object is never in two places at once.
    const held: 'tablet' | 'phone' | null =
      nodeId === 'r2-tablet' ? 'tablet' : nodeId === 'r2-phone' ? 'phone' : null;
    heldDevice = held;
    // ⚑ the seat is noted on EVERY cut, because from 2026-08-24 the phone is
    //   picked up by pressing it rather than by taking a seat, and the held
    //   pose is still derived from wherever she is actually sitting.
    era3Devices?.noteSeat(sp);
    era3Devices?.holdDevice(held, sp);
    for (const [prop, name] of [['w_tabletDevice', 'tablet'], ['w_phoneDevice', 'phone']] as const) {
      const h = room?.props.get(prop);
      if (h) h.entity.enabled = held !== name;
    }
  }

  /**
   * R28-1's ONE input seam (docs/REINTERP_RESTRUCTURE_R28_2026-07-10.md §2):
   * every way of choosing a destination — today's mouse click, tomorrow's
   * Quest thumbstick-highlight + trigger/A confirm (xr-standard mapping) —
   * routes through here. NEVER called from a gaze/hover path (that is the
   * explicit Sérgio law this session is built around): only a discrete
   * "confirm" input may call this. A pending call is dropped, not queued, if
   * a scripted move starts first — scripted moves always win.
   */
  function requestMove(nodeId: string): void {
    if (!options.reinterp || !cluster || !movementNodes) return;
    if (blinkPhase !== null) return; // a blink is already running
    if (scriptedBusy()) return; // scripted moves always win
    const node = movementNodes.find(nodeId);
    if (!node) return;
    if (!movementNodes.available(cluster.era, seatYaw).some(n => n.id === nodeId)) return; // not offered
    dismissMoveHint();
    // ⚑ S453 — at the normal motion setting the move FLIES, in every look (`startSeatWay`); under reduced motion the blink, as it was
    //   (his 2 Dec: "We can keep the jumps for the Less-motion setting, because there it makes sense.")
    if (!reducedMotion() && startSeatWay(nodeId)) return;
    blinkTargetNode = nodeId;
    startBlink(node.pose ?? seatPose(node.seatYaw), BLINK_OUT_SECONDS, BLINK_IN_SECONDS);
  }
  /**
   * ⚑ S453 (UiB job 43 Part B4; his 2 Dec: "I still dont want any fades, not jump cuts", asked whether that covers the other moves:
   * "should be everywhere. does it appear elsewhere?", and "We can keep the jumps for the Less-motion setting, because there it makes
   * sense.") — A FLOOR MARKER'S MOVE FLIES. The markers (2016: Room 1's; 2026: Rooms 1 and 2) are offered in play, in every look,
   * whenever nothing scripted owns the camera; a press on one was a BLINK (R28's "blink cut": on a screen the view morph, the
   * destination's own picture dissolving in, the cut at its bottom; in a headset the comfort layer's re-form under its pixel
   * dissolve). At the normal motion setting it is now the way into the Close's one move (`closeWayPose`, S452), from this seat to
   * that one, in every look: she turns from where she is LOOKING (the drag, the gyro, the head: she has turned to the marker) to
   * face where she goes, rising first; she crosses (from rest, once the facing is half way round, so the room never flows
   * backwards); she comes round to the seat's own facing as she lands. Each turn at the Close's pace (SEAT_WAY.rate at the crest of
   * S423's trapezoid, under the 9.1 °/s law), the crossing at the 0.43 m/s law (0.42 at smootherstep's crest), bowed over the
   * doorway as the Close's is. In a headset the comfort layer follows it, the eye's lean blended between the seats
   * (`xrComfort.setFollow(on, true)`): no dissolve, no cut. A drag rides on top; on landing the look is kept (S150). Reduced
   * motion keeps the blink.
   */
  const SEAT_WAY = { rate: 8.8, minTurn: 2, speed: 0.42, settle: 3, riseS: 6, side: 80 };
  /** the share of a turn's seconds by which S423's trapezoid (`turnEase`) has turned `e` of it */
  const turnEaseAt = (e: number): number => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (turnEase(m) < e) lo = m; else hi = m; } return hi; };
  let seatWayInfo: { node: string; seconds: number; turn: number; land: number; landEye: number; headTurn: number; cross: number; dist: number } | null = null;
  function startSeatWay(nodeId: string): boolean {
    const node = movementNodes?.find(nodeId);
    if (!node) return false;
    const to = node.pose ?? seatPose(node.seatYaw);
    const dist = Math.hypot(to.x - camPos.x, to.z - camPos.z);
    if (dist < 0.05) return false;
    const f = xr?.active ? logicalHead().forward : camera.forward;
    const look = Math.atan2(-f.x, -f.z) * pc.math.RAD_TO_DEG;
    const bearing = Math.atan2(camPos.x - to.x, camPos.z - to.z) * 180 / Math.PI;   // the facing that looks from here to there
    const wrap = (a: number): number => ((a % 360) + 540) % 360 - 180;
    const turn = wrap(bearing - look);
    // ⚑ S453b (the coordinator's review of S453: in a headset the flight landed the RIG on the seat's facing, so a head turned back
    //   to the marker landed facing away from the desk; the blink lands the EYE there) — every turn is the EYE's: `landEye` is the
    //   turn from the way's bearing to the seat's facing. On a screen the eye is the camera (`headTurn` 0). In a headset the seat's
    //   pose still lands exactly on the seat (its lean, its facing for Recentre): in the middle of the crossing, a metre from either
    //   seat, where the eye leans nothing, the seat's yaw turns by the head's turn within the seat and the head's anchor with it
    //   (`twist`, `wayTwistK`, xrComfort `setTwist`), so the eye sees no turn there; the eye's own landing turn is `landEye`, and the
    //   eye lands where the blink leaves it.
    //   (Under the gyro the rig still lands on the seat's facing with the device's look on top, as the blink leaves it: there
    //   `land` is the rig's turn, as on any screen; with no gyro the camera's facing is the eye's.)
    const headTurn = xr?.active ? wrap(look - camYaw) : 0;
    const landEye = xr?.active ? wrap(to.yaw - (look + turn)) : wrap(to.yaw - (camYaw + turn));
    const land = landEye;   // the seat's yaw: + `twist` (headTurn) mid-crossing, so it lands on to.yaw
    const turnS = Math.max(SEAT_WAY.minTurn, Math.abs(turn) / (1 - TURN_RAMP) / SEAT_WAY.rate);
    const landS = Math.max(SEAT_WAY.minTurn, Math.abs(landEye) / (1 - TURN_RAMP) / SEAT_WAY.rate);
    const crossFrom = turnS / 2;
    const cross = Math.ceil(1.875 * dist / SEAT_WAY.speed * 10) / 10;
    // the landing's turn begins only once the crossing is past its crest, and the crossing ends `settle` s before the landing; and a
    //   landing turn of more than SEAT_WAY.side° (a head turned back to the marker in a headset: the seat's facing comes round
    //   ~180° under it) passes SEAT_WAY.side° off the way only once the crossing has stopped, so the room never flows backwards
    const sideAt = Math.abs(landEye) > SEAT_WAY.side ? turnEaseAt(SEAT_WAY.side / Math.abs(landEye)) : 1;
    const seconds = Math.ceil(Math.max(turnS + landS, crossFrom + cross + SEAT_WAY.settle, crossFrom + cross / 2 + landS,
      crossFrom + cross + landS * (1 - sideAt)) * 10) / 10;
    const riseS = Math.max(crossFrom, SEAT_WAY.riseS);
    const way: CloseWay = { from: { x: camPos.x, y: camPos.y, z: camPos.z }, to: { x: to.x, y: to.y, z: to.z },
      yaw0: camYaw, turn, land, pitch0: camPitch, pitch1: to.pitch, cross, seconds,
      seat: true, turnS, landS, crossFrom, riseS, downS: Math.max(landS, SEAT_WAY.riseS), onLand: () => { takeSeat(nodeId); commitLookOffset(); },
      twist: Math.abs(headTurn) > 0.5 ? headTurn : undefined };
    const end = closeWayPose(way, seconds);
    camMove = { fx: camPos.x, fy: camPos.y, fz: camPos.z, fp: camPitch, fyaw: camYaw, tx: end.x, ty: end.y, tz: end.z, tp: end.pitch, tyaw: end.yaw,
      vx: 0, vy: 0, vz: 0, arc: false, t: 0, dur: seconds, conducted: true, way };
    camMoveSeq++;
    tween = null;
    seatWayInfo = { node: nodeId, seconds, turn: +turn.toFixed(2), land: +land.toFixed(2), landEye: +landEye.toFixed(2), headTurn: +headTurn.toFixed(2), cross, dist: +dist.toFixed(3) };
    return true;
  }
  if (debugOn) {
    // ?debug=1 review aid (like __camProbe): drive a marker move from the
    // console/tests without needing a real click-and-ray-hit.
    (window as { __requestMove?: (id: string) => void }).__requestMove = requestMove;
    // ⚑ S453 — ?debug=1 only (read-only): the last floor marker's way (tools/s453-probe.mjs)
    Object.defineProperty(window, '__seatWay', { configurable: true, get: () => seatWayInfo });
    (window as { __movementNodes?: () => string[] }).__movementNodes =
      () => (cluster && movementNodes ? movementNodes.available(cluster.era, seatYaw).map(n => n.id) : []);
    // S347 ?debug=1: sit in a room's seat now (tools/era-change-probe.mjs starts 2016 → 2026 in Vera's chair, as play does)
    (window as { __seatCut?: (yaw: number) => void }).__seatCut = (yaw: number) => seatCut(yaw);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // ⚑ S80 — LOOK-MODE 3: THE GYRO. The third of the three look-modes
  // (CLAUDE.md, corrected by Sérgio 2026-08-06), and for every Apple device
  // except Vision Pro it IS the experience: Safari implements WebXR only on
  // visionOS, so `navigator.xr` will never fire on iPhone or iPad and the
  // browser 3D room is what those audiences get. You turn the device and the
  // room turns, as in a 360 video.
  //
  // ⚑ SAME CAMERA, SAME SEAT, SAME SCENE. This adds no camera and no mode of
  // its own. The RIG keeps the authored pose — the seat, the scripted moves,
  // the drag — and the gyro rotates the CHILD camera entity, which is exactly
  // where PlayCanvas puts a tracked head in XR. So the composition falls out
  // for free: drag and gyro COMPOSE rather than fight (the research spec's
  // `q_final = q_touch × q_gyro`, with the rig standing in for `q_touch`), and
  // every scripted relocation still owns the camera while it flies.
  //
  // ⚑ IT IS A LOOK, NEVER AN INPUT. Nothing here selects, arms, hovers or
  // triggers anything, and there is no dwell, no gaze target and no timer
  // (R28: no gaze-triggered anything, ever). Turning the device changes what
  // you can see and nothing else; a tap is still the only way to act.
  //
  // ⚑ AND IT MUST NEVER BLOCK DRAG-TO-LOOK. Permission denied, sensor absent,
  // insecure origin, desktop browser — in every one of those cases the button
  // says so plainly and the drag path continues untouched.
  //
  // The maths is the research spec's, verbatim except where PlayCanvas differs
  // (noted at the line): q_gyro = q₀ × q₁ × q₂, with q₂ from the SCREEN
  // ORIENTATION. HISTORICAL INCOMPLETE CLAIM: "recomputed on
  // `orientationchange`" — it always was recomputed each frame, and S83 now
  // derives/polls the cardinal too because the event/API may be absent. That
  // is why the piece does not have to demand landscape. The horizon stays
  // level relative to gravity with no axis flipping, in either posture.
  // ═══════════════════════════════════════════════════════════════════════
  type MotionState = 'unsupported' | 'idle' | 'asking' | 'live' | 'denied' | 'silent';
  type ScreenAngleSource = 'screen.orientation' | 'legacy' | 'derived' | 'unknown';
  type ScreenAngleReading = {
    angle: number | null;
    source: ScreenAngleSource;
    /** the API value before sensor reconciliation; diagnostic only */
    reported: number | null;
  };
  let motionState: MotionState = 'unsupported';
  const motionAngles: { alpha: number | null; beta: number | null; gamma: number | null } = {
    alpha: null, beta: null, gamma: null
  };
  let motionSeen = false;
  let motionSilentTimer = 0;
  /** the device heading (deg) that currently means "the way the seat faces" */
  let motionYawZero = 0;
  /** true for one frame after a recentre is asked for, before a reading lands */
  let motionWantZero = true;

  // pre-allocated, per the spec's own note: nothing here allocates per frame
  const qDevice = new pc.Quat();
  /** q₁ — the fixed −90° about X that aims the camera out through the back of
   *  the device instead of over its top edge */
  const qAxis = new pc.Quat(-Math.SQRT1_2, 0, 0, Math.SQRT1_2);
  const qScreen = new pc.Quat();
  const qAbsolute = new pc.Quat();
  const qZeroFix = new pc.Quat();
  const qHead = new pc.Quat();
  const qAngleProbe = new pc.Quat();
  const qResolvedProbe = new pc.Quat();
  const vHeading = new pc.Vec3();
  const vRoll = new pc.Vec3();
  const vProbeForward = new pc.Vec3();
  const vProbeUp = new pc.Vec3();
  const vProbeRight = new pc.Vec3();
  const vProbeLevelUp = new pc.Vec3();
  const vResolved = new pc.Vec3();
  const V_FWD = new pc.Vec3(0, 0, -1);
  const V_UP = new pc.Vec3(0, 1, 0);
  const CARDINAL_SCREEN_ANGLES = [0, 90, -90, 180] as const;
  let motionScreen: ScreenAngleReading = { angle: null, source: 'unknown', reported: null };
  let motionOrientationKey = '';
  let legacyOrientationEvents = 0;
  let screenOrientationEvents = 0;

  function normalAngle(deg: number): number {
    const n = ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
    return n === 270 ? -90 : n;
  }

  function viewportOrientation(): {
    media: 'portrait' | 'landscape';
    aspect: 'portrait' | 'landscape' | 'square';
    agrees: boolean;
    width: number;
    height: number;
  } {
    const media = window.matchMedia('(orientation: landscape)').matches ? 'landscape' : 'portrait';
    const aspect = window.innerWidth === window.innerHeight ? 'square'
      : window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
    return {
      media, aspect, agrees: aspect === 'square' || media === aspect,
      width: window.innerWidth, height: window.innerHeight
    };
  }

  /** Absolute roll after applying one q₂ candidate. The correct cardinal
   *  screen correction is the one whose gravity-referenced horizon is upright;
   *  the opposite landscape sign is 180° away, not an equally plausible fit. */
  function screenCandidateRoll(angle: number): number {
    qAngleProbe.setFromAxisAngle(pc.Vec3.FORWARD, angle);
    qResolvedProbe.copy(qDevice).mul(qAxis).mul(qAngleProbe);
    qResolvedProbe.transformVector(V_FWD, vProbeForward);
    qResolvedProbe.transformVector(V_UP, vProbeUp);
    // Measure the camera's up against a gravity-level up at the same yaw and
    // pitch. Unlike Euler.z, this does not turn yaw 180° into a fake roll 180°.
    if (Math.abs(vProbeForward.dot(V_UP)) > 0.99) {
      // Looking exactly along gravity has no defined horizon. Rotation changes
      // pass through this briefly; retain the current cardinal if possible.
      return motionScreen.angle === angle ? 0 : 180;
    }
    vProbeRight.cross(vProbeForward, V_UP).normalize();
    vProbeLevelUp.cross(vProbeRight, vProbeForward).normalize();
    return Math.abs(Math.atan2(
      vProbeUp.dot(vProbeRight),
      vProbeUp.dot(vProbeLevelUp)
    ) * pc.math.RAD_TO_DEG);
  }

  function derivedScreenAngle(): number | null {
    // Aspect says portrait/landscape but cannot say landscape-left/right (and
    // some tablets have a natural landscape orientation). The live gravity-
    // referenced sensor quaternion supplies that missing sign without forcing
    // either posture. Until beta + gamma exist, the honest answer is unknown.
    if (motionAngles.beta === null || motionAngles.gamma === null) return null;
    let best: number = CARDINAL_SCREEN_ANGLES[0];
    let bestRoll = Number.POSITIVE_INFINITY;
    for (const angle of CARDINAL_SCREEN_ANGLES) {
      const roll = screenCandidateRoll(angle);
      // Keep the previous derived answer on a genuine tie; this is discrete
      // orientation bookkeeping, not smoothing or filtering the gyro look.
      if (roll < bestRoll - 0.01 ||
          (Math.abs(roll - bestRoll) <= 0.01 && motionScreen.angle === angle)) {
        best = angle;
        bestRoll = roll;
      }
    }
    return best;
  }

  /** The screen-orientation correction and the evidence behind it. A numeric
   *  zero is returned only when a source actually says zero; absence is null.
   *  API values are reconciled against gravity so a present-but-stale 0 cannot
   *  silently masquerade as portrait on a landscape viewport. */
  function screenAngle(): ScreenAngleReading {
    const so = window.screen?.orientation?.angle;
    const legacy = (window as { orientation?: number }).orientation;
    const reported = Number.isFinite(so) ? normalAngle(so as number)
      : Number.isFinite(legacy) ? normalAngle(legacy as number) : null;
    const source: ScreenAngleSource = Number.isFinite(so) ? 'screen.orientation'
      : Number.isFinite(legacy) ? 'legacy' : 'unknown';
    const derived = derivedScreenAngle();

    if (reported !== null) {
      // A wrong cardinal is at least 90° worse. Leave 45° of margin for a
      // person holding the device at an angle during the physical rotation.
      if (derived !== null && screenCandidateRoll(derived) + 45 < screenCandidateRoll(reported)) {
        return { angle: derived, source: 'derived', reported };
      }
      return { angle: reported, source, reported };
    }
    if (derived !== null) return { angle: derived, source: 'derived', reported: null };
    return { angle: null, source: 'unknown', reported: null };
  }

  /** the heading of a rotation about world-up, in degrees (0 = along −Z) */
  function yawOf(q: pc.Quat): number {
    q.transformVector(V_FWD, vHeading);
    if (Math.abs(vHeading.y) > 0.99) {
      // pointed at the ceiling or the floor: forward carries no heading, so
      // take it from the device's own up vector instead (the standard
      // magic-window degeneracy, and it is reachable — people look up)
      q.transformVector(V_UP, vRoll);
      const s = vHeading.y > 0 ? -1 : 1;
      vHeading.set(s * vRoll.x, 0, s * vRoll.z);
    }
    return Math.atan2(-vHeading.x, -vHeading.z) * pc.math.RAD_TO_DEG;
  }

  /** q_gyro = q₀ × q₁ × q₂, into `qAbsolute`. False means q₂ is honestly
   *  unknown, so no camera rotation is applied with a fabricated zero. */
  function composeMotion(): boolean {
    const x = (motionAngles.beta ?? 0) * pc.math.DEG_TO_RAD;
    const y = (motionAngles.alpha ?? 0) * pc.math.DEG_TO_RAD;
    const z = -(motionAngles.gamma ?? 0) * pc.math.DEG_TO_RAD;
    const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2);
    const s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
    qDevice.set(
      s1 * c2 * c3 + c1 * s2 * s3,
      c1 * s2 * c3 - s1 * c2 * s3,
      c1 * c2 * s3 - s1 * s2 * c3,
      c1 * c2 * c3 + s1 * s2 * s3
    );
    motionScreen = screenAngle();
    ledger.view.screenAngle = motionScreen.angle;
    ledger.view.screenAngleSource = motionScreen.source;
    const viewport = viewportOrientation();
    const orientationKey = `${viewport.media}/${viewport.aspect}/${motionScreen.angle ?? 'unknown'}`;
    if (motionOrientationKey && orientationKey !== motionOrientationKey) {
      // Polling is intentional: deprecated `orientationchange` and
      // ScreenOrientation.change are not both dependable on the iPadOS
      // versions this mode must support. This catches the same change even if
      // neither event arrives. It changes only the zero, never sensor data.
      motionWantZero = true;
    }
    motionOrientationKey = orientationKey;
    if (motionScreen.angle === null) return false;
    // ⚑ DEGREES, not the radians the research spec passes here: PlayCanvas's
    // Quat.setFromAxisAngle takes degrees. The spec/three.js q₂ is axis +Z,
    // angle −screenAngle. PlayCanvas FORWARD is −Z, so axis −Z with angle
    // +screenAngle is the SAME quaternion. The old "absorbs the sign flip"
    // claim is therefore correct; this spells out the equivalence.
    qScreen.setFromAxisAngle(pc.Vec3.FORWARD, motionScreen.angle);
    qAbsolute.copy(qDevice).mul(qAxis).mul(qScreen);
    return true;
  }

  /** ⚑ THE PER-FRAME APPLICATION. Called after the rig is posed, so the rig is
   *  the seat and this is the head. 1:1 with the device — deliberately NO
   *  smoothing: a lag between turning your head and the picture turning is its
   *  own nausea, and worse than the jitter it would hide. */
  function applyMotionLook(): void {
    if (motionState !== 'live' || xr?.active) return;
    if (!composeMotion()) return;
    if (motionWantZero) {
      motionWantZero = false;
      motionYawZero = yawOf(qAbsolute);
      ledger.view.yawZero = motionYawZero;
    }
    // re-zero the HEADING only. Pitch and roll are gravity-referenced and
    // absolute on every platform, so they are left exactly as measured —
    // cancelling them would tilt the horizon by however the phone happened to
    // be held at the moment the player pressed recentre.
    qZeroFix.setFromEulerAngles(0, -motionYawZero, 0);
    qHead.copy(qZeroFix).mul(qAbsolute);
    camera.setLocalRotation(qHead);
    // Diagnostic means the resolved CAMERA, not merely the child/head offset:
    // include the authored seat/drag rig in yaw and pitch as the player sees it.
    camera.getRotation().getEulerAngles(vResolved);
  }

  function onDeviceOrientation(e: DeviceOrientationEvent): void {
    if (e.alpha === null && e.beta === null && e.gamma === null) return;
    if (e.alpha !== null) motionAngles.alpha = e.alpha;
    if (e.beta !== null) motionAngles.beta = e.beta;
    if (e.gamma !== null) motionAngles.gamma = e.gamma;
    if (!motionSeen) {
      motionSeen = true;
      motionState = 'live';
      motionWantZero = true; // arriving never swings the room: here is forward
      paintMotionBtn();
    }
  }

  function stopMotion(remember: 'off' | 'denied' | 'unavailable'): void {
    window.removeEventListener('deviceorientation', onDeviceOrientation, true);
    window.clearTimeout(motionSilentTimer);
    motionSeen = false;
    motionOrientationKey = '';
    motionState = remember === 'off' ? 'idle' : remember === 'denied' ? 'denied' : 'silent';
    ledger.view.motion = remember;
    if (!xr?.active) camera.setLocalEulerAngles(0, 0, 0); // hand the view back to the rig
    paintMotionBtn();
  }

  function attachMotion(): void {
    window.addEventListener('deviceorientation', onDeviceOrientation, true);
    // ⚑ the silent failure the spec warns about: on an insecure origin, and on
    // hardware with no IMU, the listener attaches and simply never fires — no
    // error, no console warning. So it is given a moment to prove itself and
    // then told the truth about itself.
    motionSilentTimer = window.setTimeout(() => {
      if (!motionSeen) stopMotion('unavailable');
    }, 1500);
  }

  /** ⚑ THE ENTRY FLOWS ARE DIFFERENT ON THE TWO PLATFORMS, and neither may
   *  block the other: iOS 13+ must ask (a native modal, inside this very
   *  gesture stack, over HTTPS); Android grants orientation with no prompt at
   *  all. One button, one press, two paths behind it. */
  function requestMotion(): void {
    type Requestable = { requestPermission?: () => Promise<PermissionState | string> };
    const req = (window.DeviceOrientationEvent as unknown as Requestable | undefined)?.requestPermission;
    if (typeof req !== 'function') { // Android, and every non-iOS browser
      motionState = 'asking';
      paintMotionBtn();
      attachMotion();
      return;
    }
    motionState = 'asking';
    paintMotionBtn();
    req.call(window.DeviceOrientationEvent)
      .then((res: string) => {
        if (res === 'granted') {
          ledger.view.motion = 'granted';
          attachMotion();
        } else {
          stopMotion('denied');
        }
      })
      .catch(() => stopMotion('denied'));
  }

  function paintMotionBtn(): void {
    if (!motionBtn) return;
    const copy = menuStrings;
    const label: Record<MotionState, string> = {
      unsupported: '',
      idle: copy.motionEnable,
      asking: copy.motionAsking,
      live: copy.motionDisable,
      denied: copy.motionDenied,
      silent: copy.motionUnavailable
    };
    motionBtn.textContent = label[motionState];
    motionBtn.title = motionState === 'idle' ? copy.motionEnableHint : label[motionState];
    /**
     * ⚑ 2026-09-11 — ONCE LIVE, THE BUTTON LEAVES THE CANVAS. It exists for
     * the one press iOS demands before it will grant orientation; after that it
     * was staying on screen as a toggle for the whole piece, the only persistent
     * chrome over the room, and the walk found Era 4's first tab underneath it.
     * "Stop device look" is a menu row now (gameMenuBus.stopMotion), beside
     * Recentre. Sérgio's ruling, same day.
     */
    motionBtn.style.display = (os.setup?.open || motionState === 'unsupported' || motionState === 'live') ? 'none' : 'block';
    os.setup?.setDeviceStatus(motionState);
    gameMenuBus.stopMotion = motionState === 'live' ? () => stopMotion('off') : null;
    // ⚑ S86: NO `translateX(-50%)` HERE ANY MORE. This line used to re-centre
    // the button on every repaint, which is how it kept landing back on top of
    // the caption strip; with the button now anchored at left:14px it would
    // also have pulled it half off the left edge. The button's position is set
    // once at creation and this function only ever changes its words.
  }

  /**
   * ⚑ RECENTRE — reachable from the game menu, and load-bearing rather than
   * plumbing. iOS gives no reliable absolute heading, so the yaw above is
   * RELATIVE to a zero and it drifts; and this piece's one bodily ask is the
   * turn, which makes *where forward is* part of the work rather than a
   * setting. It is frame voice: it sits beside Restart, not in the fiction.
   *
   * It also puts the frame back to its authored width, because the pinch zoom
   * is the other way the view can end up somewhere the player did not mean.
   */
  function recentreView(): void {
    ledger.view.recentres++;
    if (camera.camera) camera.camera.fov = homeFov();   // A23: the orientation's own home
    fovTouched = false;
    if (motionState === 'live') {
      motionWantZero = true; // the next reading decides where forward is
      return;
    }
    // drag-to-look has no sensor to re-zero: put the facing back on the seat
    // the player is actually in — a device seat's own authored pose if that is
    // where they are, not the room seat's (see `seatNodeId`).
    const node = seatNodeId ? movementNodes?.find(seatNodeId) : null;
    const sp = node?.pose ?? seatPose(seatYaw);
    camYaw = sp.yaw;
    camPitch = sp.pitch;
    tween = null;
  }

  if (options.reinterp === true && motionBtn) {
    // ⚑ WHO SEES THE BUTTON. `DeviceOrientationEvent` exists on desktop Chrome
    // too and never fires there, so its mere presence proves nothing: the
    // affordance is offered where a sensor is PLAUSIBLE — iOS (which announces
    // itself by needing permission) or a coarse/touch pointer — plus `?motion=1`,
    // a review switch so this path can be exercised on a desktop browser.
    const forced = runtimeQuery().get('motion') === '1';
    const hasEvent = typeof window.DeviceOrientationEvent !== 'undefined';
    const touchy = navigator.maxTouchPoints > 0 ||
      window.matchMedia?.('(pointer: coarse)')?.matches === true;
    if (hasEvent && (forced || touchy)) motionState = 'idle';
    // ⚑ S162 / F-01 — CHOSEN AT THE DOOR. The front door's phone card asked the
    //   device inside its own gesture (orientingCard.ts) and left the answer in
    //   the ledger: granted → attach now, no second press; denied → say so.
    if (hasEvent && (forced || touchy) && ledger.view.motion === 'granted') {
      motionState = 'asking';
      attachMotion();
    } else if (hasEvent && (forced || touchy) && ledger.view.motion === 'denied') {
      motionState = 'denied';
    }
    paintMotionBtn();
    motionBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (motionState === 'live') stopMotion('off');
      else if (motionState !== 'asking') requestMotion();
    });
    // portrait ⇄ landscape: q₂ is recomputed from this every frame, so the
    // only thing the change needs is a re-zero, or the room appears to have
    // swung 90° while the player merely turned the phone in their hand.
    window.addEventListener('orientationchange', () => {
      legacyOrientationEvents++;
      motionWantZero = true;
    });
    window.screen?.orientation?.addEventListener?.('change', () => {
      screenOrientationEvents++;
      motionWantZero = true;
    });
    // the menu's Recentre row (see src/desktop/gameMenu.ts)
    gameMenuBus.recentreView = recentreView;
    (window as { __motion?: () => unknown }).__motion = () => ({
      state: motionState, yawZero: motionYawZero, angles: { ...motionAngles },
      screenAngle: motionScreen, viewport: viewportOrientation(),
      resolved: { yaw: vResolved.y, pitch: vResolved.x, roll: vResolved.z },
      events: { orientationchange: legacyOrientationEvents, screenChange: screenOrientationEvents },
      fov: camera.camera?.fov
    });
    (window as { __recentre?: () => void }).__recentre = recentreView;
    (window as { __motionSim?: (on: boolean) => boolean }).__motionSim = motionSimulate;
  }

  /**
   * ⚑ S80 — THE REVIEW ROUTE FOR A MODE NOBODY CAN PRESS AT A DESK (?debug=1
   * and the panel's own button). A desktop browser cannot make the gesture iOS
   * demands and has no IMU to answer it, so look-mode 3 would otherwise be
   * unreviewable anywhere but a phone — which is exactly how a mode ships
   * broken. This attaches the REAL listener and feeds it REAL
   * `deviceorientation` events with synthetic angles, so everything downstream
   * (the quaternion chain, the screen-orientation term, the zeroing, the
   * picking through a rotated camera) is the shipping path and only the sensor
   * is fake. ⚑ It is NOT a substitute for a device: it cannot show sensor
   * noise, permission behaviour, or how the turn feels in the hand.
   */
  let motionSimTimer = 0;
  function motionSimulate(on: boolean): boolean {
    window.clearInterval(motionSimTimer);
    motionSimTimer = 0;
    if (!on) { stopMotion('off'); return false; }
    if (typeof window.DeviceOrientationEvent !== 'function') return false;
    attachMotion();
    let a = 0;
    motionSimTimer = window.setInterval(() => {
      a = (a + 2) % 360; // a slow, steady turn on the spot — ~14°/s at 50 ms
      window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',
        { alpha: a, beta: 90, gamma: 0 })); // beta 90 = held upright, level
    }, 50);
    return true;
  }

  const isBackYaw = (): boolean => {
    // In XR the authored rig yaw is only half the view: the child's tracked
    // head turn must be what crosses the witness hemisphere.
    // S70: a device in the hands is not a direction — see `heldDevice`.
    // ⚑ S80: and gyro-look is the same situation as XR — the rig's yaw is the
    // seat, not the facing — so it is answered the same way, by the camera's
    // own world forward.
    // ⚑ S88 — this `camera.forward.z > 0` test is the SAME hardcoded global
    // hemisphere §16 CLASS 4 named (assumes the seat's own forward is world
    // -Z, true only at seatYaw 0). The desktop branch below is now fixed
    // relative to `seatYaw`; this one is left exactly as found because
    // neither XR nor gyro-look can be driven or verified in this sandboxed
    // browser (no headset, no real device motion) — S88 will not guess a
    // rotation sign it cannot test. Flagging for whoever next has hardware:
    // at Maya's (270°) or Vera's (90°) seat this most likely reports the
    // wrong hemisphere in-headset too, the same way the flip button did here.
    if (heldDevice) return false;
    if (xr?.active) { const p = camera.getPosition(); const r = xrComfort.logicalRay({ p0: p, p1: p.clone().add(camera.forward) }); return r.p1.z > r.p0.z; }
    if (motionState === 'live') return camera.forward.z > 0;
    // ⚑ S88 fix — was `((camYaw % 360) + 360) % 360` (i.e. hardcoded to a
    // seatYaw-0 forward), so at Maya's (270°) or Vera's (90°) seat "back" was
    // measured from the wrong zero point. Made seat-relative: back is now
    // >90°/<270° AWAY FROM THIS SEAT'S OWN authored forward, not from world
    // yaw 0. At seatYaw 0 this is byte-identical to the old test.
    const n = ((((camYaw - seatYaw) % 360) + 360) % 360);
    return n > 90 && n < 270;
  };

  const flipBtn = document.createElement('button');
  flipBtn.id = 'flip';
  flipBtn.textContent = '⟲';
  flipBtn.title = 'turn around (F2 — or just drag)';
  flipBtn.setAttribute('aria-label', 'turn around (F2, or drag the view)');
  Object.assign(flipBtn.style, {
    position: 'fixed', right: '14px', bottom: '14px', zIndex: '10',
    width: '36px', height: '36px', borderRadius: '18px',
    background: 'rgba(20,20,28,0.85)', color: '#667', border: '1px solid #334',
    font: '16px monospace', cursor: 'pointer', display: 'none',
    transition: 'color 0.3s, border-color 0.3s'
  } as CSSStyleDeclaration);
  document.body.appendChild(flipBtn);

  const pulse = (): void => {
    flipBtn.style.color = '#ffd';
    flipBtn.style.borderColor = '#ffd';
  };
  if (options.reinterp !== true) os.onFlipReady = pulse;   // S401: the visit's turn control never calls to the wall
  os.onLeave = () => {
    if (restoreEntrance?.blocking) {
      restoreEntrance.cancel(); camMove = null; clearLookOffset();
      const resolve = restoreSeatDone; restoreSeatDone = null; resolve?.();
      camPos.set(EYE.x, EYE.y, EYE.z); camPitch = 0; camYaw = 0;
      authoredRig.setLocalPosition(camPos); authoredRig.setLocalEulerAngles(0, 0, 0);
      cluster?.setNeverBatch(['tennisRacketModel']);
      cluster?.warmPalette();   // S402: the entrance has let go of the room
    }
    flipBtn.style.display = 'none';
    if (xr?.active) xr.end();
  };

  /** the ⟲ assist: tween to the other facing (drag can do it manually too) */
  function doFlip(): void {
    if (!os.inDesktop || os.paused) return;
    const n = ((camYaw % 360) + 360) % 360;
    // ⚑ S88 fix — was `facingBack ? 0 : 180`, always targeting the WORLD
    // hemisphere. Confirmed live at Maya's E4 seat (authored forward 270°):
    // the button turned the camera only to yaw 180 — a 90° swing, not the
    // ~180° "turn around" the ball's respite is built on. Made seat-relative:
    // the assist now targets this seat's own forward/back (seatYaw /
    // seatYaw+180). At seatYaw 0 (E1/E2) this is byte-identical to before.
    const target = facingBack ? seatYaw : (seatYaw + 180) % 360;
    const delta = ((target - n + 540) % 360) - 180;
    tween = camYaw + delta;
    flipBtn.style.color = '#667';
    flipBtn.style.borderColor = '#334';
  }
  flipBtn.addEventListener('click', doFlip);

  /** crossing to the witness hemisphere files you — however you turned */
  function onCrossed(back2: boolean): void {
    // ⚑ S80: the cursor no longer says `not-allowed` when you turn. It said so
    // because the press really WAS discarded on this side (the yaw hemisphere);
    // now that picking is what the ray hits, the room behind you answers
    // normally and a "no" cursor would be a lie about the build.
    canvasEl.style.cursor = 'default';
    if (back2) {
      if (!os.inDesktop) return; // nothing on record before the desktop
      flipCount++;
      ledger.flips = flipCount;
      // the data thread: the name is filed the first time you witness
      // ⚑ S401 (job 29 D1) — not in the visit: the wall that was witnessed is gone, and no look files anything
      if (witness && !ledger.records.includes('ministry-index-card')) {
        ledger.records.push('ministry-index-card');
      }
      if (witness) witness.messagesOnFile = os.irc ? os.irc.userMessageCount : 0;
    } else if (flipCount > 0) {
      os.unlockDossier(); // returned: card #1
    }
  }

  // ── input routing ──
  /** a press, as the segment it travels: from the eye (or the controller) into the room */
  type Ray = { p0: pc.Vec3; p1: pc.Vec3 };
  function screenRay(e: MouseEvent): Ray | null {
    if (!camera.camera) return null;
    const rect = canvasEl.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * canvasEl.clientWidth;
    const sy = ((e.clientY - rect.top) / rect.height) * canvasEl.clientHeight;
    return {
      p0: camera.camera.screenToWorld(sx, sy, camera.camera.nearClip),
      p1: camera.camera.screenToWorld(sx, sy, camera.camera.farClip)
    };
  }

  /** screen px → desktop canvas logical px (the monitor plane at z=0) */
  function toDesktop(e: MouseEvent): { x: number; y: number } | null {
    const ray = screenRay(e);
    return ray ? toDesktopR(ray) : null;
  }
  /** ⚑ S147 — the same test on a RAY, so a controller's select (xrInput) and a
   *  mouse tap resolve through one path. Every hit test below has this shape. */
  function toDesktopR(ray: Ray): { x: number; y: number } | null {
    const dz = ray.p1.z - ray.p0.z;
    if (Math.abs(dz) < 1e-6) return null;
    const t = (SCREEN.z - ray.p0.z) / dz;
    if (t < 0 || t > 1) return null;
    const wx = ray.p0.x + (ray.p1.x - ray.p0.x) * t;
    const wy = ray.p0.y + (ray.p1.y - ray.p0.y) * t;
    const u = (wx - SCREEN.x) / (SCREEN.w * deskGlassK()) + 0.5;   // S374: the glass's headset size
    const v = 0.5 - (wy - SCREEN.y) / (SCREEN.h * deskGlassK());
    if (u < 0 || u > 1 || v < 0 || v > 1) return null;
    // hit-testing speaks logical pixels; the backing store is ×RENDER_SCALE
    return { x: u * ERA1_CANVAS.width, y: v * ERA1_CANVAS.height };
  }

  function rayHitsPoint(e: MouseEvent, p: { x: number; y: number; z: number }, radius: number): boolean {
    const ray = screenRay(e);
    return ray ? rayHitsPointR(ray, p, radius) : false;
  }
  function rayHitsPointR(ray: Ray, p: { x: number; y: number; z: number }, radius: number): boolean {
    const dx = ray.p1.x - ray.p0.x;
    const dy = ray.p1.y - ray.p0.y;
    const dz = ray.p1.z - ray.p0.z;
    const len2 = dx * dx + dy * dy + dz * dz;
    if (len2 < 1e-9) return false;
    let t = ((p.x - ray.p0.x) * dx + (p.y - ray.p0.y) * dy + (p.z - ray.p0.z) * dz) / len2;
    t = Math.max(0, Math.min(1, t));
    const cx = ray.p0.x + t * dx - p.x;
    const cy = ray.p0.y + t * dy - p.y;
    const cz = ray.p0.z + t * dz - p.z;
    return Math.sqrt(cx * cx + cy * cy + cz * cz) < radius;
  }

  // the disk leaves the desk when it enters the drive. In reinterp the insertion
  // is the FIRST FILING (O7) — it flips cluster state so the witness record wakes
  // — but the old radial-era flourishes (an upward camera glance at the ceiling
  // presence + wall light-leak seams) are REMOVED (Sérgio R26: "the camera goes
  // up to nothing"). The reveal is now a quiet state change; the three-room O7
  // reconception is a Codex design lane (the doorways ARE the widening).
  os.onKitInserted = () => {
    for (const id of ['kitFloppy', 'kitFloppyLabel', 'kitFloppyShutter']) {
      const ent = app.root.findByName(id);
      if (ent instanceof pc.Entity) ent.enabled = false;
    }
    if (cluster && cluster.state === 'sealed') cluster.reveal();
  };
  // S151 — the Un-Walk's pray step reaches the boombox: pressing "Play the tape"
  // on the wizard is the same act as pressing Tape A on the shelf (R3-22), and
  // the wizard reads the deck each frame to highlight the words as they are sung.
  /**
   * ⚑ S219 / W1-C4 (walkthrough 1: "the prayer makes the people look at the radio rather than the computer";
   * his ruling, 2026-10-08: "play the prayer from the computer"). The Un-Walk's pray step plays the prayer
   * through the machine itself, where its words are lit — the boombox stays a thing on the shelf, and Tape A
   * still plays there if the player puts it in by hand. The kit's word clock reads this as before: the
   * elapsed time is the recording's, offset by where the prayer sits on the tape (PRAYER_AT).
   */
  let pcPrayer: HTMLAudioElement | null = null;
  // ⚑ the prayer keeps its own time: the element's clock while it actually moves, a wall clock when it does not.
  //   A browser with no audio output (the walk's headless Chrome; a machine with no sound device) leaves
  //   `currentTime` almost still, and the prayer never ended — the walk circled 1997 for half an hour. A
  //   paused element (the game menu holds the sound) pauses this clock too.
  let pcOn = false;
  let pcT = 0;
  let pcLast = 0;
  let pcLastCT = 0;
  os.onPlayTape = () => {
    if (pcOn && pcT < PRAYER_LEN) {
      if (pcPrayer?.paused && !pcPrayer.ended) void pcPrayer.play().catch(() => { /* autoplay */ });
      return;
    }
    pcPrayer = playOnce('fold_my_hands_tape97.mp3');
    pcOn = true; pcT = 0; pcLastCT = 0; pcLast = performance.now();
    // the record keeps the line the tape used to file when the prayer played
    if (!ledger.records.includes('tape-played')) ledger.records.push('tape-played');
  };
  os.onStopTape = () => {
    stopClip(pcPrayer);
    pcPrayer = null;
    pcOn = false;
  };
  os.tapeProbe = () => {
    if (pcOn) {
      const now = performance.now();
      const held = !!pcPrayer && pcPrayer.paused && !pcPrayer.ended;
      const ct = pcPrayer ? pcPrayer.currentTime : 0;
      const dt = (now - pcLast) / 1000;
      // the recording is the clock only while it KEEPS PACE: headless Chrome creeps it a few ms a second, and
      // taking every creep as the time reset the prayer to nearly zero on each probe (the S220 walk hung on it)
      if (ct - pcLastCT >= 0.5 * dt && ct > 0) pcT = Math.max(pcT, ct);
      else if (!held) pcT += dt;                         // it is not: the wall keeps the prayer's time
      pcLast = now; pcLastCT = ct;
      if (pcT >= PRAYER_LEN) return { inserted: 'tapeA', playing: false, elapsed: PRAYER_AT + PRAYER_LEN };
      return { inserted: 'tapeA', playing: !held, elapsed: PRAYER_AT + pcT };
    }
    const snap = tapes ? tapes.snapshot() : null;
    return snap ? { inserted: snap.inserted, playing: snap.playing, elapsed: snap.elapsed }
      : { inserted: null, playing: false, elapsed: 0 };
  };
  // R3-17 — the programme's own music: a soundcard hymn loop while the wizard is
  // up, yielding to the tape (one voice at a time) and to the menu (Esc/pause).
  let kitLoop: HTMLAudioElement | null = null;
  /** S208 / A1 — the game menu has paused the sound, and will give it back on close */
  let menuHeldAudio = false;
  function syncKitLoop(): void {
    const want = os.inDesktop && os.era === 'e1' && os.kit?.open === true && !os.paused && !(tapes?.isPlaying)
      && !(pcPrayer && !pcPrayer.paused && !pcPrayer.ended)   // S219: and yields to the prayer the computer plays
      && !os.e1LoopName   // S343: and to the game's, the form's or the fellowship's own music
      && !teachingTvs?.audible;   // S390: and to the fellowship's video on the TV (one music at a time)
    if (want && !kitLoop) { kitLoop = playLoop('unwalk_loop_1997.mp3'); if (kitLoop) kitLoop.volume = 0.45; }
    else if (!want && kitLoop) { stopClip(kitLoop); kitLoop = null; }
  }

  /**
   * ⚑ S80 — TAP vs DRAG, and it is the whole reason this session exists.
   *
   * WHAT IT WAS: every interaction in the piece resolved on `pointerdown` —
   * the power button, the kit, the belongings, the tapes, the monitor plane,
   * Room 2's device screens, the floor markers — while `pointermove` dragged
   * the camera. There was no discrimination of any kind. On a mouse that
   * survives (you click precisely, and you start drags on empty space by
   * habit). ⚑ On a touch screen it is a defect on first contact: EVERY attempt
   * to look around that begins on a prop also activates that prop, and
   * look-mode 3's whole navigation is touch, on a screen where a thumb covers
   * several props at once.
   *
   * WHAT IT IS NOW, and it is the ordinary fix (Sérgio's own research spec
   * arrives at the same one — `onTouchEnd`, "only if single tap"): the press
   * ALWAYS begins a look, and the release resolves an interaction only if the
   * press neither travelled nor lingered. A press that travels is a look. A
   * press that stays is a tap.
   *
   * The two thresholds, and why these numbers:
   *  · TAP_SLOP_PX 10 — measured as PATH LENGTH, not displacement, so a wiggle
   *    that returns to where it started still reads as a look. 10 CSS px is
   *    ~1.6° of yaw at the drag rate below: far under the smallest thing in the
   *    room, far over the jitter of a finger lifting off glass.
   *  · TAP_MS 1200 — generous on purpose. A long press is not a gesture
   *    anywhere in this piece, so nothing competes for it; the limit exists
   *    only so a thumb RESTING on the glass does not fire something when it
   *    eventually lifts. Erring long costs nothing; erring short would swallow
   *    a deliberate slow press, which is worse than the fault being fixed.
   *
   * ⚑ AND THE SECOND FIX IS THAT THIS BLOCK NO LONGER ASKS WHICH WAY YOU FACE.
   * It used to sit entirely inside `if (!facingBack)` — a yaw-based witness
   * hemisphere (`camYaw` in 90…270), so turning past a threshold discarded
   * every press in the room. That was a reasonable shortcut in a one-room
   * build; in a three-room building it is wrong, and on a device you PHYSICALLY
   * ROTATE it is systemic — a whole hemisphere would simply stop responding.
   * S70 patched only the held-device case; S76 warned it would silently eat
   * S77's chips. The replacement is what the ray actually hits, which every
   * test below already computes: `toDesktop()` clamps to t ∈ [0,1] along
   * near→far and to u,v ∈ [0,1] on the plane, and `rayHitsPoint()` is a
   * distance test against a forward segment — so a surface behind you cannot
   * be hit, by geometry, without anything having to know your yaw.
   * `facingBack` itself is untouched and still means what it always meant:
   * the crossing that files you (onCrossed / markWitnessSeen / the cold creep).
   */
  const TAP_SLOP_PX = 10;
  const TAP_MS = 1200;
  /** the live press, or null. `moved` is accumulated path length in CSS px. */
  let press: { id: number; t: number; moved: number; opening: boolean } | null = null;
  /** every pointer currently down, for the two-finger pinch below */
  const pointers = new Map<number, { x: number; y: number }>();

  /**
   * ⚑ S80 — PINCH-TO-ZOOM ON THE CAMERA FOV (mode-3 scope item, and the
   * CORRECTED answer to "the canvas is small on a phone").
   *
   * Sérgio, 2026-08-06: *"I wouldn't make touching the screen turn it into flat
   * inside the mobile. We can have zooms, that is different, but I don't want
   * the 'fill up'."* A canvas that takes the viewport IS flat-by-tapping: the
   * room disappears and the spatial frame goes with it, and the spatial frame
   * is the piece. So this narrows the FRAME instead — you see LESS of the room,
   * LARGER, and you never leave it. It is the native 360-video gesture, it is
   * the camera rather than the fiction, and it adds no UI surface.
   *
   * `FOV = clamp(FOV − Δd · sensitivity, 30°, 80°)`, straight from the research
   * spec. The zoom PERSISTS after the fingers lift (a panorama does not spring
   * back); the game menu's Recentre puts it back to the authored 42°.
   */
  const FOV_MIN = 30;
  const FOV_MAX = 80;
  const FOV_HOME = 42; // createAppShell's authored value, and CAMERA_POSES.fov
  // Browser FOV stays authored until the visitor zooms or recentres.
  /** ⚑ S209 / A23 (REVIEW_ROUND_5, PLATFORM-04) — a portrait phone held the landscape's vertical 42°, which left
   *  ~20° across: the monitor was cropped at the seat. The home view now keeps at least the landscape's width of the
   *  desk (22° either side of centre), within the pinch's own 80° ceiling. A pinch or a wheel wins until Recentre. */
  function homeFov(): number {
    const aspect = canvasEl.clientWidth / Math.max(1, canvasEl.clientHeight);
    const base = FOV_HOME;
    if (aspect >= 1) return base;
    const v = 2 * Math.atan(Math.tan((22 * Math.PI) / 180) / aspect) * 180 / Math.PI;
    return Math.max(base, Math.min(FOV_MAX, v));
  }
  let fovTouched = false;
  window.addEventListener('resize', () => {
    if (!fovTouched && camera.camera && !xr?.active) camera.camera.fov = homeFov();
  });
  if (camera.camera && !xr?.active) camera.camera.fov = homeFov();
  const PINCH_SENSITIVITY = 0.10; // °/px, by feel — never tested on hardware
  let pinch: number | null = null; // last two-finger distance, or null

  function pointerSpread(): number {
    const [a, b] = [...pointers.values()];
    if (!a || !b) return 0;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  /**
   * ⚑ S89 — TAPE IDENTITY. Sérgio, 2026-08-15: "how does it label each of the
   * tapes so we know which one to play?" Before this there was no answer —
   * the three cassettes on the shelf differ only by a raw hex tint
   * (data/room/reinterp_deltas.json), which says nothing about WHAT is on
   * them. This is the read: a shelf tape (not yet inserted) under the
   * pointer, tested the same way the click itself is (rayHitsPoint against
   * TAPE_SHELF), so the label always names the exact tape a press would
   * insert next. Read on both a genuine mouse hover (pointermove, no button
   * down) AND on pointerdown itself — the label appears the instant a finger
   * lands, and `resolveTap` (the actual insert) still only fires on RELEASE,
   * so a touch press always shows the name before the tape plays, never after.
   */
  function testTapeHover(e: MouseEvent): TapeId | null {
    if (!tapes || !os.inDesktop || os.era !== 'e1') return null;
    for (const id of Object.keys(TAPE_SHELF) as TapeId[]) {
      if (tapes.inserted === id) continue;
      if (rayHitsPoint(e, TAPE_SHELF[id], TAPE_HIT_RADIUS)) return id;
    }
    return null;
  }

  /** ⚑ S227 / W1-C11 — the printout, up close: the same print large, one plain line, Close */
  function showReferral(): void {
    if (document.getElementById('reinterp-closer')) return;
    const [w, h] = PRINT_SIZE.referral1997;
    const veil = document.createElement('div');
    veil.id = 'reinterp-closer';
    Object.assign(veil.style, { position: 'fixed', inset: '0', zIndex: '13', background: 'rgba(8,8,10,0.82)', display: 'flex',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px', padding: '16px' } as CSSStyleDeclaration);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d'); if (cx) drawPrint(cx as unknown as Parameters<typeof drawPrint>[0], 'referral1997');
    Object.assign(cv.style, { height: 'min(70vh, 640px)', imageRendering: 'pixelated', boxShadow: '0 6px 30px #0009' } as CSSStyleDeclaration);
    const cap = document.createElement('div'); cap.textContent = callStrings.referralCaption;
    Object.assign(cap.style, { color: FRAME.bright, font: '15px/1.5 monospace', maxWidth: 'min(560px, 90vw)', textAlign: 'center' } as CSSStyleDeclaration);
    const btn = document.createElement('button'); btn.textContent = callStrings.close;
    Object.assign(btn.style, { font: '14px monospace', padding: '8px 18px', minHeight: '44px', background: FRAME.glass, color: FRAME.bright,
      border: `1px solid ${FRAME.edge}`, borderRadius: '4px', cursor: 'pointer' } as CSSStyleDeclaration);
    const close = (e?: Event): void => { e?.stopPropagation(); veil.remove(); };
    btn.addEventListener('click', close);
    veil.addEventListener('click', close);
    veil.append(cv, cap, btn);
    document.body.appendChild(veil);
  }

  /** the interaction resolution — everything that used to run on pointerdown */
  function resolveTap(e: PointerEvent): void {
    const ray = screenRay(e);
    tapFromTouch = e.pointerType === 'touch';   // S451: a phone's tap points in the Close's sky
    try { if (ray) resolveTapRay(ray); } finally { tapFromTouch = false; }
  }
  /** ⚑ S147 — one resolution for every press: the mouse's tap (above) and the
   *  controller's select (xrInput.ts) both arrive here as a ray. */
  function resolveTapRay(ray: Ray): void {
    // ⚑ S396 — the MUTE fix: the era's tape is primed inside this press (WebKit gives sound only to a play() from a press)
    teachingTvs?.prime();
    if (closeStage === 'message') { nextCloseCard(); return; }   // S209 / P7-48 — a press turns the card
    if (cloud?.visible && !cloud.panelsShown) return;   // S422: the stars are coming down; nothing in the sky takes a press yet
    // ⚑ S394 — Lamby's line in view (its card is over everything), then a Lamby set in the hand (in front of everything; a
    //   press that misses it passes on to the room)
    if (teachingTvs?.pressCard(ray)) return;
    if (teachingTvs?.holding && teachingTvs.pressHeld(ray)) return;
    // Foreground games own the press before every room prop and monitor behind them.
    if (devices && cluster && devices.held(cluster.era)) {
      devices.press(ray, cluster.era, xr?.active ? logicalHead() : camera);
      return;
    }
    // ⚑ S227 / W1-C11 — the referral printout on the record wall comes up close when pressed (no zooming to read it)
    {
      const sheet = room?.props.get('inst_referral')?.entity;
      if (sheet?.enabled && os.inDesktop && rayHitsPointR(ray, sheet.getPosition(), 0.17)) { showReferral(); return; }
    }
    {
      if (os.isOff && rayHitsPointR(ray, POWER_BTN, 0.08)) { // the era's first gesture
        os.powerOn();
        return;
      }
      // ⚑ THE RACKET → THE SESSION. The only room prop that opens a screen
      //   beat, and it is the right one: the provotype IS this object being
      //   used. Guarded on `inDesktop` so it never fires over a window or a
      //   felt scene, and on `reinterp` because the provotypes are ours.
      if (options.reinterp && os.inDesktop && os.desktopIdleForProps?.() &&
          (rayHitsPointR(ray, RACKET_HIT, 0.3) || rayHitsPointR(ray, RELEASE_POSTER_HIT, 0.24))) {
        os.openPillowFromRoom?.();
        return;
      }
      // ⚑ S271 (his 31 Oct: "Unwalk is still present here, and I don't know why") — 2003 retires the kit, and the disk
      //   on the desk put it back: a press aimed at the 2003 keyboard re-ran 1997's programme. The disk is 1997's.
      // ⚑ S275 — the keychain opens the pocket pet on the monitor (a second door to the Companion window)
      if (os.inDesktop && os.era === 'e2' && os.desktopIdleForProps?.() && rayHitsPointR(ray, KEYCHAIN_HIT, 0.07)) {
        os.openCompanion();
        return;
      }
      if (os.inDesktop && os.era === 'e1' && !os.kit && rayHitsPointR(ray, KIT_FLOPPY, 0.13)) {
        os.insertKit(); // S1.2 — you put the disk in yourself
        return;
      }
      // R28-2c: the belongings beat — ONLY while the gathering window is
      // open (T1's "Remind me later"). Checked BEFORE the tape/boombox block
      // below so a click on a tape's shelf spot KEEPS it during the window,
      // rather than inserting it into the boombox (the departure moment, not
      // a listening one); the boombox's own play/pause zone is untouched.
      // Un-eligible clicks fall through untouched (return only on a real hit).
      // S2R.7: the same geometry serves BOTH gathering passes (u2's departure
      // and u3's migration) — r2 moves none of the second pass's props, so no
      // per-era hit table is needed. Only what the CURRENT pass offers is
      // clickable: an object already kept in pass 1 is frozen, and its click
      // falls through untouched rather than being silently swallowed.
      const belongings = os.belongings;
      if (belongings?.windowOpen) {
        let kept = false;
        const offered = belongings.offered; // one set per click, not per prop
        for (const [id, hit] of Object.entries(BELONGINGS_HIT)) {
          if (!offered.has(id)) continue;
          if (rayHitsPointR(ray, hit.p, hit.r)) {
            belongings.toggle(id);
            kept = true;
            break;
          }
        }
        if (kept) return;
      }
      // R28-2b: the three tapes + the boombox — Era-1 only (the boombox
      // itself leaves the room at E2; driveMorph() resets tape state on every
      // era shift, see below). A tape already inserted has no shelf entity
      // left to click (syncTapeProps disabled it), so this can never re-fire
      // on the same tape; checked BEFORE the boombox so an overlapping radius
      // never steals a shelf click (same precedence law as item 4 below).
      if (tapes && os.inDesktop && os.era === 'e1') {
        let tapeHandled = false;
        for (const id of Object.keys(TAPE_SHELF) as TapeId[]) {
          if (tapes.inserted === id) continue;
          if (rayHitsPointR(ray, TAPE_SHELF[id], TAPE_HIT_RADIUS)) {
            tapes.insert(id);
            syncTapeProps();
            syncTapeAudio();
            tapeHandled = true;
            break;
          }
        }
        if (tapeHandled) return;
        if (rayHitsPointR(ray, BOOMBOX_HIT, BOOMBOX_HIT_RADIUS)) {
          if (os.openTapePlayer()) recentreView();
          // ⚑ S86: STOP IS NOW AN EJECT (tapes.ts), so this press changes which
          // props exist and must re-sync them HERE. The loop watcher below is
          // for the tape that ends by ITSELF; leaving this press to the watcher
          // too would put the cassette back on the shelf one frame late — a
          // hand's gesture answered on the next tick instead of on the press.
          syncTapeProps();
          syncTapeAudio();
          return;
        }
      }
      // R28-0c (item 4): the monitor/OS click is checked BEFORE markers — prop
      // and OS interactions must win over a marker when both could match a
      // click (Sérgio: a shelf-item click teleported him instead of doing
      // nothing/interacting). toDesktop() only matches the narrow monitor
      // plane, so this reorder costs nothing on the far more common case
      // (clicking a marker on the floor, nowhere near the screen).
      // ⚑ W1-G2 (walkthrough 1: "clicking the panels activates the computer") — A PRESS ON A PANEL ANSWERS ONLY THE
      //   PANEL. The machine stands back in the sky and its glass was asked first, as a bare plane through the whole
      //   ray: any panel hanging in front of it along the line of sight, and any label, gave the press to the glass
      //   behind (and brought the eye to it). The sky's own things are asked first now; the glass is the answer only
      //   when nothing nearer took the press. (A panel folded off the machine's sight-line is not hittable — see
      //   `panelAt` — so the machine stays pressable through the gap the corridor opens.)
      // ⚑ S378 (UiB job 20 Part A, his "phantom clicks") — THE FAR GLASS TAKES NO PRESS. Daniel's machine still stands
      //   in the sky as an image, but its glass is no longer asked anything: no hit plane, no fly-to. The computer is the
      //   fifth panel now, and a press on it opens the machine's page in the site viewer (below), like the rooms' panels.
      if (cloud?.panelsShown) {
        cloud.holdDrift(3);
        // ⚑ S175 — a label, then a panel: each turns ITS ROOM's panel to the room's
        //   dossier, in that room's own OS, right where it hangs (Sérgio: "the sources open need to be on the 4 panels
        //   … it is nuisance to go back and forth. Instead of the computer."). A panel's press turns its pages and,
        //   after the last, turns it back to the room.
        const lb = cloud.labelAt(ray.p0, ray.p1);
        const pi = cloud.panelAt(ray.p0, ray.p1);
        // ⚑ S378 — the computer's panel: the machine's page (its restart, the rooms, the receipt, the dossier, the Lexicon)
        if (pi !== null && pi === cloud.machinePanel) { siteViewerBus.open('machine'); return; }
        // ⚑ S451 (UiB job 43 B2 point 9) — ON A PHONE A TAP POINTS (its gyro is a look, and pointing never selects): the first tap on a
        //   thing in the sky reveals it; a second tap on the same revealed thing is the press it always was (a year's site, the
        //   Lexicon); a second tap on a star or the title, or a tap on the empty sky, brings the calm sky back. A panel's tap is a press
        if (tapFromTouch && pi === null && cloud.panelSourcesAt(ray.p0, ray.p1) === null) {
          const t = cloud.pick(ray.p0, ray.p1, pickDegAt(PICK_TAP_PX));
          const was = cloud.pointed;
          if (!t) { cloud.point(null); return; }
          if (!was || t.kind !== was.kind || t.year !== was.year || t.node !== was.node) { cloud.point(t); return; }
          if (t.kind === 'lex') { siteViewerBus.open('lexicon'); return; }
          if (t.kind === 'year') { siteViewerBus.open(ERA_TARGET[t.year + 1] ?? 'hub'); return; }
          cloud.point(null);
          return;
        }
        // ⚑ S209 / P7-47 — the Lexicon's star opens the encyclopedia. ⚑ W1-G2 — but a star hung over a panel's face
        //   must not take the press meant for the panel; the star answers only in the open sky.
        //   ⚑ S378 — it opens in the site viewer now (the one Lexicon, as from the machine's page and the menu), where
        //   it is; the eye is no longer flown to Daniel's machine.
        if (lb && lb.text === lexStrings.star && pi === null) { siteViewerBus.open('lexicon'); return; }
        // ⚑ S283/S291 — a press on a panel's SOURCES BUTTON opens that era's website. S291: IN THE PIECE — the site viewer
        //   (frame/siteViewer/): a window over the 3D view in the browser, a plane that comes to the visitor in the headset.
        //   (S283 opened a new tab, which a headset cannot do; the window has its own "Open as a web page" for that.)
        //   (S365: a press elsewhere on the panel opens the same website — see below.)
        const si = cloud.panelSourcesAt(ray.p0, ray.p1);
        if (si !== null) { siteViewerBus.open(ERA_TARGET[cloud.panelEraOf(si)] ?? '1997'); return; }
        // ⚑ S365 / job 14 C2 (his headset, 10 Nov: "at the close it didn't open the websites with all the information like the
        //   desktop version… the sources become a button that open a browser window of the Era and you can scroll and touch
        //   the website") — the in-room dossier cards RETIRE in the Close: a press ANYWHERE on a panel, or on a label, opens
        //   that year's website in the site viewer (a plane over the room in the headset: thumbstick and touch scroll it;
        //   the window in the browser). Same in every look-mode; the Sources button stays the labelled target. A label of
        //   no room (the process labels) opens the hub. (The Lexicon star and the glass keep their precedence above.)
        if (lb && lb.text !== lexStrings.star) { siteViewerBus.open(ERA_TARGET[lb.era] ?? 'hub'); return; }
        if (pi !== null) { siteViewerBus.open(ERA_TARGET[cloud.panelEraOf(pi)] ?? '1997'); return; }
      }
      // ⚑ S422 (C-10) — in the Close the room is gone: a press that missed the sky's own things stops here (the room's
      //   monitor, props and devices are tested as geometry, switched off or not, and a press in the dark took them)
      if (cloud?.visible) return;
      const p = toDesktopR(ray);
      if (p) { // the monitor is the UI; everywhere else is the room
        const target = xr?.active ? os.xrPoint(p.x, p.y) : p;
        os.handleClick(target.x, target.y);
        return;
      }
      // Session 38 (E3-ii): the workstation's own screen (Room 2's era3Devices
      // plane, a DIFFERENT plane from the shared Room-1 monitor above) —
      // same precedence rule as the monitor check just above it: a screen
      // click must win over a marker click before markers are even tested.
      // handleWorkstationPointer does its own generalized plane-ray hit test
      // (the workstation's vertical euler isn't the fixed axis toDesktop()
      // assumes) and returns false (never consumed) when the ray misses the
      // plane or the screen isn't visible this era, so this never steals a
      // click meant for a movement marker on the floor.
      if (era3Devices && era3Devices.handleWorkstationPointer(ray)) return;
      // ⚑ S394 — a lit Lamby set at rest comes close at a press (src/room/teachingTv.ts), before the markers
      if ((os.era !== 'e2' || os.e2Arrived) && teachingTvs?.pressRest(ray)) return;   // S407: in 2003, once the arrival is over
      // R28-1: click-to-move, NEVER gaze-to-move — this pointerdown ray/hit
      // test is the ONLY thing that can arm a marker; looking at one (however
      // long) never does. Only test markers actually being offered right now
      // (movementNodes.available already excludes the current seat) AND
      // actually visible this frame (isVisible — defence in depth alongside
      // the tightened MARKER_HIT_RADIUS, item 4).
      // ⚑ S412 / 26-5 (his headset, 20 Nov: "Pressing close on LambyVision jumped the seat", twice) — a press while a Lamby set
      //   is in the hand, or a moment after it was set down, is never a seat change: a press that misses the set's keys must
      //   not fall through to a floor marker
      if (movementNodes && cluster && !scriptedBusy() && !teachingTvs?.heldRecently) {
        for (const n of movementNodes.available(cluster.era, seatYaw)) {
          if (!movementNodes.isVisible(n.id)) continue;
          if (rayHitsPointR(ray, { x: n.marker[0], y: n.marker[1], z: n.marker[2] }, MARKER_HIT_RADIUS)) {
            requestMove(n.id);
            return;
          }
        }
      }
      // ⚑ S209g / I1 — in the ball, a press anywhere else in the hall is her noise: she raises her lamp.
      //   After the markers, so a ring always wins; the headset's own sphere (era3Devices) still hands it back.
      if (os.e4?.pressHall()) return;
      // S189 — the device in this era (1997's handheld, 2003's phone, 2026's console): pick it up, play it
      if (devices && cluster && os.inDesktop && devices.press(ray, cluster.era, xr?.active ? logicalHead() : camera)) return;
    }
  }

  /** ⚑ S188/S189 — the devices you can pick up and play (src/room/handheld.ts, src/games/) */
  const devices = options.reinterp === true ? buildDevices(room) : null;
  if (debugOn) (window as unknown as { __heldDevices: unknown }).__heldDevices = devices;
  if (debugOn) (window as unknown as { __posterTurned: () => boolean }).__posterTurned = () => posterTurned;   // S475: read only, for the probe
  devices?.tick(0, 'e1', () => false, 0); // initialise its glass before entrance captures the image
  os.onFitIn = () => { if (os.era === 'e1') devices?.take('e1', xr?.active ? logicalHead() : camera); };
  // ⚑ S408 / 03-19 — Lamby's "Play CLEAR" after the 2003 update is put off hands him the phone, as a press on it does; and
  //   the deferral's clock reads whether something is in the hand
  os.onClearTake = () => { if (os.era === 'e2') devices?.take('e2', xr?.active ? logicalHead() : camera); };
  os.heldExternal = () => anythingHeld();
  tapePlayerBus.play = (id) => { os.onStopTape?.(); tapes?.insert(id); syncTapeProps(); syncTapeAudio(); };
  tapePlayerBus.stop = () => { if (tapes?.isPlaying) tapes.togglePlay(); syncTapeProps(); syncTapeAudio(); };
  tapePlayerBus.probe = () => tapes?.snapshot() ?? { inserted: null, playing: false, caption: null };
  const specks = options.reinterp ? buildRoomSpecks(app, camera, {
    head: () => xr?.active ? logicalHead() : camera,
    point: p => xr?.active ? xrComfort.physicalPoint(p) : p
  }) : null;
  if (debugOn) {
    const round = (n: number): number => Math.round(n * 1e5) / 1e5;
    (window as { __roomAppearance?: () => unknown }).__roomAppearance = () => {
      const appearance: Record<string, unknown> = {};
      for (const [id, h] of room.props) {
        const nodes: unknown[] = [];
        h.entity.forEach(n => {
          const e = n as pc.Entity;
          nodes.push({ name: e.name, enabled: e.enabled,
            transform: [...e.getWorldTransform().data].map(round),
            materials: (e.render?.meshInstances ?? []).map(mi => {
              const m = mi.material as pc.StandardMaterial;
              const maps = [m.diffuseMap, m.emissiveMap, m.opacityMap].map(t => t ? { width: t.width, height: t.height, name: t.name } : null);
              return { diffuse: [m.diffuse.r, m.diffuse.g, m.diffuse.b].map(round), emissive: [m.emissive.r, m.emissive.g, m.emissive.b].map(round), opacity: round(m.opacity), blend: m.blendType, maps, vertices: mi.mesh.vertexBuffer.numVertices };
            }) });
        });
        appearance[id] = nodes;
      }
      return appearance;
    };
  }

  /** `has` for the devices' story gates: a ledger record id, or "kind:<practice>" in this era's file */
  let kindsAt = ''; let kinds = new Set<string>();
  function deviceHas(era: string, fileSize: number): (id: string) => boolean {
    return (id) => {
      if (!id.startsWith('kind:')) return ledger.records.includes(id);
      if (kindsAt !== `${era}|${fileSize}`) {
        kindsAt = `${era}|${fileSize}`;
        kinds = new Set(entriesByEra()[era as 'e1' | 'e2' | 'e3' | 'e4'].map((e) => e.kind));
      }
      return kinds.has(id.slice(5));
    };
  }


  /**
   * ⚑ S152 — THE SENTENCE LINE. What the look is resting on, named — the same
   * tests as `resolveTapRay`, in the same order, returning a name instead of
   * acting. Sérgio (2026-09-20) asked for 1997's own tool for "you can press
   * this": Myst's hand and the LucasArts sentence line. Nothing glows; a thing
   * answers the look. Read each frame from whichever aim is live (the mouse,
   * the gyro's centre, the headset's ray) and shown in the caption strip.
   */
  function aimNameUnderRay(ray: Ray): string | null {
    const A = aimStrings as unknown as Record<string, string>;
    aimAt = null; aimTagAt = null; aimPick = false; aimHeldGlass = false;
    // ⚑ S358 / H19 (his headset, 10 Nov, in the Close: "there's still no way to point to stuff"; "he cannot see where he
    //   is pressing") — the panels took a press but published nothing a ray could land on: the ray stayed a stub and
    //   nothing named what it was on. The same tests as the press (resolveTapRay), in its order: a panel names itself,
    //   and the ray ends on it (aimAt).
    if (cloud?.panelsShown && closeStage !== 'message') {
      // ⚑ S378 — the far glass is no longer asked (it takes no press); the computer's panel names itself
      const ph = cloud.panelHit(ray.p0, ray.p1);
      // ⚑ S406 / H1 — and in the headset the panel (or its button) the ray is on is framed: its hover
      const onButton = !!ph && cloud.panelSourcesAt(ray.p0, ray.p1) !== null;
      cloud.setFocus(ph && xr?.active ? ph.i : null, onButton);
      if (ph) {
        aimAt = ph.at;
        if (ph.i === cloud.machinePanel) return A.closeMachine;
        return onButton ? A.closeSources : A.closePanel;
      }
      const lb = cloud.labelAt(ray.p0, ray.p1);
      if (lb) return lb.text === lexStrings.star ? A.closeLexicon : A.closeLabel.replace('{label}', lb.text);
    }
    // ⚑ S422 (C-10) — nothing of the room is named once the Close's sky is up (the ray named "the racket on the wall by the
    //   bed" in the dark, the room switched off round him)
    if (cloud?.visible) return null;
    if (os.isOff) return hitAt(ray, POWER_BTN, 0.08) ? A.power : null;
    // ⚑ S394 — the Lamby set names itself and what a press on it does (the press resolver asks it the same way)
    { const tv = os.era !== 'e2' || os.e2Arrived || teachingTvs?.holding ? teachingTvs?.aimPoint(ray) : null; if (tv) { aimAt = tv.at; return (A[`tv_${tv.what}`] ?? '').replace('{tape}', TAPES[tv.tape]?.title ?? '') || null; } }
    if (!os.inDesktop) return null;
    const devName = (): string | null => {
      const dev = devices && cluster ? devices.aim(ray, cluster.era) : null;
      if (!dev) return null;
      aimAt = devices?.aimedAt(cluster!.era) ?? null;
      const [game, what] = dev.split(':');
      aimPick = what === 'pick';   // S359 / H51: on a device that can be picked up (never while it is held)
      aimHeldGlass = what === 'screen' && devices!.held(cluster!.era);   // S408 / 03-20
      const name = A[`dev_${game}`] ?? '';
      return (A[`devAim_${what}`] ?? A.devAim_screen).replace('{name}', name);
    };
    // S345 / T28 — a device in the hand is in front of everything (as the press finds it, resolveTapRay)
    if (devices && cluster && devices.held(cluster.era)) return devName();
    if (options.reinterp && os.desktopIdleForProps?.() && hitAt(ray, RACKET_HIT, 0.3)) return A.racket;
    if (options.reinterp && os.desktopIdleForProps?.() && hitAt(ray, RELEASE_POSTER_HIT, 0.24)) return A.releasePoster;
    if (os.era === 'e1' && !os.kit && hitAt(ray, KIT_FLOPPY, 0.13)) return A.disk;   // S271: 1997's only
    if (os.era === 'e2' && hitAt(ray, KEYCHAIN_HIT, 0.07)) return A.companion ?? null;   // S275
    const belongings = os.belongings;
    if (belongings?.windowOpen) {
      const offered = belongings.offered;
      for (const [id, hit] of Object.entries(BELONGINGS_HIT)) {
        if (!offered.has(id)) continue;
        if (hitAt(ray, hit.p, hit.r)) {
          return (belongings.isKept(id) ? A.putBack : A.keep).replace('{label}', belongings.labelOf(id));
        }
      }
    }
    if (tapes && os.era === 'e1') {
      for (const id of Object.keys(TAPE_SHELF) as TapeId[]) {
        if (tapes.inserted === id) continue;
        if (hitAt(ray, TAPE_SHELF[id], TAPE_HIT_RADIUS)) return `\u25c8 ${tapes.def(id).shelfLabel}`;
      }
      if (tapes.inserted && hitAt(ray, BOOMBOX_HIT, BOOMBOX_HIT_RADIUS)) return tapes.isPlaying ? A.boomboxStop : A.boomboxPlay;
    }
    if (toDesktopR(ray)) return null;   // the screen names its own controls
    if (movementNodes && cluster && !scriptedBusy()) {
      for (const n of movementNodes.available(cluster.era, seatYaw)) {
        if (!movementNodes.isVisible(n.id)) continue;
        if (hitAt(ray, { x: n.marker[0], y: n.marker[1], z: n.marker[2] }, MARKER_HIT_RADIUS)) return A.move.replace('{label}', n.label);
      }
    }
    const dev = devName();
    if (dev) return dev;
    // ⚑ S382 — Vera's notebook and the mug on her desk name themselves (src/room/veraDesk.ts)
    const deskAim = era3Devices?.deskAim(ray);
    if (deskAim) { aimAt = deskAim.at; aimTagAt = deskAim.tag ?? null; return A[deskAim.key] ?? null; }
    return null;
  }
  /** ⚑ S345 / T29 — the room point the last aim named (room coordinates), so the headset's ray can end on it */
  let aimAt: { x: number; y: number; z: number } | null = null;
  /** ⚑ S357fr / 16-2 — where the last aim's name tag is pinned when it must not lie on the thing (Vera's notebook: past the
   *  page's far right corner), room coordinates; null: the tag hangs from the ray's end as before */
  let aimTagAt: { x: number; y: number; z: number } | null = null;
  /** ⚑ S359 / H51 — the last aim was a holdable device that is not held: the grip icon goes beside it */
  let aimPick = false;
  /** ⚑ S408 / 03-20 (his headset, 22:01: "your phone, the screen… this should disappear", 220154) — the ray is on the glass of
   *  the device in his hand: the game is what he is looking at, so the ray's tag says nothing over it */
  let aimHeldGlass = false;
  function hitAt(ray: Ray, p: { x: number; y: number; z: number }, radius: number): boolean {
    if (!rayHitsPointR(ray, p, radius)) return false;
    aimAt = p; return true;
  }
  /** the mouse's last resting place over the canvas (null once it leaves) */
  let hoverPointer: { x: number; y: number } | null = null;
  /** ⚑ S451 — the pointer hovering is a mouse (or a pen): only a mouse points by hovering; a finger points by its taps */
  let hoverMouse = false;
  /** ⚑ S451 — the press being resolved came from a finger (a phone's tap points; `resolveTap`) */
  let tapFromTouch = false;
  /** the aim's ray this frame: the headset's, the gyro's centre, or the mouse's */
  function aimRay(): Ray | null {
    const xrRay = xrInput?.ray();
    if (xr?.active) return xrRay ? xrComfort.logicalRay(xrRay) : null;
    if (!camera.camera) return null;
    if (motionState === 'live') {
      return { p0: camera.camera.screenToWorld(canvasEl.clientWidth / 2, canvasEl.clientHeight / 2, camera.camera.nearClip),
        p1: camera.camera.screenToWorld(canvasEl.clientWidth / 2, canvasEl.clientHeight / 2, camera.camera.farClip) };
    }
    if (!hoverPointer || drag) return null;
    return screenRay({ clientX: hoverPointer.x, clientY: hoverPointer.y } as MouseEvent);
  }
  let aimName: string | null = null;
  // S159 / W-G2 — every sound is named in the strip for a moment (his call: option b)
  const CUES = captionsData as unknown as { holdSeconds: number; holds?: Record<string, number>; cues: Record<string, string> };
  let cueText: string | null = null;
  let cueT = 0;
  setCueListener((name) => {
    if (!ledger.view.captions) return;   // S162 / F-01: the door's (and the menu's) choice
    const text = CUES.cues[name];
    if (!text) return;
    cueText = text;
    cueT = CUES.holds?.[name] ?? CUES.holdSeconds;   // ⚑ S360 / clip: a long line (the narrator's) holds its real duration
  });

  // ⚑ the browser must not claim the gestures the room needs: without this a
  // touch-drag scrolls/rubber-bands the page and a pinch zooms the DOCUMENT,
  // and neither pointer stream ever reaches the code above.
  canvasEl.style.touchAction = 'none';

  /**
   * ⚑⚑ S86 — AND `touch-action` IS NOT ENOUGH ON iOS, WHICH IS WHY SÉRGIO'S
   * iPAD KEPT FALLING OUT OF FULLSCREEN MID-SCENE.
   *
   * The pinch is a BOUND CAMERA CONTROL in this piece (FOV 30°–80°, CLAUDE.md)
   * and Safari's own page zoom was firing underneath it and taking the page —
   * and fullscreen with it — along for the ride. Three layers are needed and
   * only the first was ever built:
   *   1. `touch-action: none` (above) — stops panning and double-tap zoom.
   *   2. the viewport meta (index.html) — `user-scalable=no, maximum-scale=1`.
   *   3. ⚑ THIS: WebKit's non-standard `gesturestart/change/end`, which is the
   *      event iOS Safari actually uses for a two-finger page zoom and which
   *      neither of the other two suppresses. It is dispatched on the DOCUMENT
   *      as well as the target, so both are bound; `preventDefault()` on it is
   *      the documented way to keep the page's own scale.
   * Plus `touchmove` with two fingers, registered non-passive so the call is
   * not ignored — some WebKit builds rubber-band the document from touchmove
   * even under `touch-action: none`.
   *
   * None of this changes what the gesture DOES: the FOV handler in
   * `pointermove` below is untouched. It only stops the browser doing a second,
   * uninvited thing with the same fingers. Desktop is unaffected — no browser
   * fires `gesture*` for a mouse.
   */
  const killGesture = (e: Event): void => { e.preventDefault(); };
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    canvasEl.addEventListener(type, killGesture, { passive: false });
    document.addEventListener(type, killGesture, { passive: false });
  }
  canvasEl.addEventListener('touchmove', (e) => {
    if (e.touches.length >= 2) e.preventDefault();
  }, { passive: false });

  /**
   * ⚑ S109 — ERA 1'S BED STARTS ON THE FIRST TOUCH, and it has to.
   *
   * Two reasons, and only the second is obvious. (1) `onEraShift` fires on era
   * CHANGES, and Era 1 is not a change — it is where the piece begins, so
   * nothing would ever ask for its bed. (2) Browsers refuse to start audio
   * before a real user gesture; a bed asked for at load would be rejected and
   * the era would be silent for the rest of the run with nothing in any log to
   * say why. The piece's first gesture is a press, so that is where it goes.
   * Once, then never again.
   */
  let bedStarted = false;
  /** S156 — seconds until the 1997 machine's start is heard (Sérgio: "the boot sequence of
   *  the computer should come sooner, as we travel to space"); < 0 = not pending */
  let machineBootDue = -1;
  /** ⚑ S246 — `force`: the restore entrance starts the room's sound as the stars begin to become the room (his
   *  2026-10-14: "the sound is still out of sync"), not after the flight and the glitch */
  const startFirstBed = (): void => { startBed(false); };
  function startBed(force: boolean): void {
    if (bedStarted || (!force && restoreEntrance?.blocking)) return;
    bedStarted = true;
    roomBed.set(BED_FOR[os.era] ?? BED_FOR.e1, 1.5);
    // S155 / R3-02: the descent has a score — a pad falling an octave over the bed, 40 s,
    // fading as the seat is reached. ⚑ HIS TO HEAR (OPEN_ITEMS R3-02).
    if (os.era === 'e1' && !options.era && !options.close) {
      playOnce('descent_score.mp3');
      machineBootDue = 4.0;   // S156: the machine's own start, heard on the way down, not on arrival
    }
  };
  canvasEl.addEventListener('pointerdown', startFirstBed);
  document.addEventListener('pointerdown', startFirstBed);
  document.addEventListener('pointerdown', () => roomBed.retry(), { capture: true });   // ⚑ S436 (B15): a bed refused before any gesture plays now
  // S149 — and it starts NOW: the Log in press that built this app is the gesture
  //   the browser needs (Sérgio, 09-17 R3-04: "the sound of the room only starts
  //   with the movement"). The listeners above stay as the fallback for a review
  //   page that arrived without one.
  if (options.reinterp === true && !options.restoreEntrance) startFirstBed();

  const restoreFullscreen = reenterFullscreenIfMarked();
  let wakeFullscreenPending = options.reinterp === true && !!options.restoreEntrance;
  const wakeFullscreen = (): void => {
    if (!wakeFullscreenPending || !restoreEntrance?.blocking) return;
    wakeFullscreenPending = false;
    // Marked reload OR first visit (S86). requestFullscreenSoft is a no-op without an API.
    if (restoreFullscreen || !document.fullscreenElement) requestFullscreenSoft();
  };

  canvasEl.addEventListener('pointerdown', (e) => {
    if (!festivalEdition && !gameMenuBus.isOpen) wakeFullscreen();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // a second finger is a PINCH: not a look, not a tap. Both are cancelled
    // outright rather than resumed, so lifting one finger of a zoom can never
    // fire whatever happened to be under it.
    if (pointers.size >= 2) {
      press = null;
      drag = null;
      pinch = pointerSpread();
      e.preventDefault(); // S86: the second finger belongs to the camera, not the page
      return;
    }
    // S84: the entrance stays skippable, but a tablet press is not yet a tap.
    // Record it through S80's same 10 px / 1.2 s release test: travelling is a
    // LOOK and must not destroy the opening. This branch also avoids
    // nudgeCamera(), which would cancel the conducted entrance arc itself.
    if (descentActive || restoreEntrance?.blocking) {
      press = { id: e.pointerId, t: performance.now(), moved: 0, opening: true };
      drag = { x: e.clientX, y: e.clientY };
      try { canvasEl.setPointerCapture(e.pointerId); } catch { /* synthetic pointers */ }
      return;
    }
    // S61: and so is the relocation, for the same reason and by the same
    // gesture — it is the longest scripted move in the piece.
    // ⚑ S85 — AND THAT IS EXACTLY WHY IT MAY NOT END ON POINTERDOWN. S84 moved
    // the descent onto S80's release test and left this line on the old
    // immediate path, so the one move that argues the rooms are ONE BUILDING,
    // and that you are being carried through it, was still being thrown away by
    // any thumb that touched the glass. Same record, same 10 px / 1.2 s test:
    // a press that travels is a look (and now genuinely looks — see the
    // offset), a press that stays ends the move.
    if (relocLeg) {
      press = { id: e.pointerId, t: performance.now(), moved: 0, opening: true };
      drag = { x: e.clientX, y: e.clientY };
      try { canvasEl.setPointerCapture(e.pointerId); } catch { /* synthetic pointers */ }
      return;
    }
    press = { id: e.pointerId, t: performance.now(), moved: 0, opening: false };
    drag = { x: e.clientX, y: e.clientY };
    // ⚑ S328 — a drag that starts on Kettle's open thread scrolls it (his: time "should all be in the scroll"); a
    //   press that stays is still a tap on release, exactly as everywhere else
    scrollGrab = kettlePoint(e, true) !== null;
    // A mouse click is still a possible selection. Only a deliberate drag grabs the view.
    if (!scrollGrab && (!options.reinterp || e.pointerType !== 'mouse')) {
      tween = null; // grabbing the view cancels the assist
      nudgeCamera(); // …and a non-conducted O2/reset move
    }
    hoveredTapeId = testTapeHover(e); // S89: name the tape the instant a finger lands, before release inserts it
    try { canvasEl.setPointerCapture(e.pointerId); } catch { /* synthetic pointers */ }
  });
  /**
   * ⚑ S169 / W-K1 — THE WHEEL IS THE PINCH (his 08-21 §K: scroll wheel / trackpad
   * zoom in the browser). Same bound camera control, same 30°–80° FOV, same
   * law: you narrow the frame, the room never leaves. A trackpad's pinch
   * arrives as a wheel event with ctrlKey, at a finer rate; a mouse wheel in
   * notches. Neither can select anything (CLAUDE.md: the pinch is a camera
   * control, not an input). The page itself never scrolls — the canvas owns it.
   */
  /** ⚑ S328 — the monitor point under a page point, when it is on 2026's Kettle window with a thread that scrolls */
  function kettlePoint(e: MouseEvent, scrollable: boolean): { x: number; y: number } | null {
    if (!options.reinterp || os.era !== 'e4' || !era3Devices || xr?.active || !os.e4) return null;
    const ray = screenRay(e);
    const p = ray ? era3Devices.monitorPoint(ray) : null;
    if (!p) return null;
    return !scrollable || os.e4.browser.scrollsAt(p.x, p.y) ? p : null;
  }
  canvasEl.addEventListener('wheel', (e) => {
    if (!camera.camera || xr?.active) return;
    e.preventDefault();
    // ⚑ S328 — over Kettle's open thread the wheel scrolls it (through Mum's years to today); elsewhere it is the zoom
    const kp = e.ctrlKey ? null : kettlePoint(e, true);
    if (kp && os.e4?.browser.scrollAt(kp.x, kp.y, e.deltaY * (e.deltaMode === 1 ? 16 : 1) * 0.5)) return;
    // ⚑ S429 (UiB job 38 C1; his 26 Nov: "it should be like a scroll motion, like this is a phone from 2016") — over 2016's Handset
    //   Window, the wheel scrolls her open thread line by line (the zoom stays everywhere else)
    if (!e.ctrlKey && options.reinterp && os.era === 'e3' && era3Devices && os.inDesktop
      && era3Devices.phoneWheel(screenRay(e), e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 300 : 1))) return;
    const rate = e.ctrlKey ? 0.12 : (e.deltaMode === 1 ? 2.4 : 0.03);   // trackpad pinch · notches · pixels
    camera.camera.fov = Math.max(FOV_MIN, Math.min(FOV_MAX, camera.camera.fov + e.deltaY * rate));
    fovTouched = true;
  }, { passive: false });
  canvasEl.addEventListener('pointermove', (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch !== null) {
      e.preventDefault(); // S86: see the gesture block above — the FOV is ours
      if (pointers.size < 2 || !camera.camera) return;
      const d = pointerSpread();
      camera.camera.fov = Math.max(FOV_MIN, Math.min(FOV_MAX,
        camera.camera.fov - (d - pinch) * PINCH_SENSITIVITY));
      fovTouched = true;
      pinch = d;
      return;
    }
    if (drag && (e.buttons & 1)) {
      let dx = e.clientX - drag.x;
      let dy = e.clientY - drag.y;
      const movedBefore = press?.moved ?? 0;
      if (press) press.moved += Math.hypot(dx, dy); // path length, not displacement
      if (scrollGrab) {
        // ⚑ S328 — the thread follows the finger (up reads on); the tap's own 10 px dead zone still applies
        if (press && press.moved > TAP_SLOP_PX) os.e4?.browser.scrollAt(null, null, -dy * 0.9);
        drag = { x: e.clientX, y: e.clientY };
        return;
      }
      if (options.reinterp && e.pointerType === 'mouse' && press && movedBefore <= TAP_SLOP_PX) {
        drag = { x: e.clientX, y: e.clientY };
        if (press.moved <= TAP_SLOP_PX) return; // click jitter never turns the view
        // Discard the dead zone, so crossing it does not make the camera jump.
        const beyond = (press.moved - TAP_SLOP_PX) / Math.hypot(dx, dy);
        dx *= beyond; dy *= beyond;
        if (!press.opening) { tween = null; nudgeCamera(); }
      }
      if (camMove) {
        // ⚑ S85: a curve owns camYaw/camPitch this frame, so writing them here
        // is erased before it is drawn. Ride on top of it at the same rate and
        // with the same clamp — but the clamp is on the SUM, so a look during a
        // move can never point further than a look standing still.
        lookOffYaw -= dx * 0.16;
        const pitch = camPitch + lookOffPitch - dy * 0.12;
        lookOffPitch = Math.max(-DRAG_PITCH_MAX, Math.min(DRAG_PITCH_MAX, pitch)) - camPitch;
      } else {
        camYaw -= dx * 0.16;
        camPitch = Math.max(-DRAG_PITCH_MAX, Math.min(DRAG_PITCH_MAX, camPitch - dy * 0.12));
      }
      drag = { x: e.clientX, y: e.clientY };
      return;
    }
    // hover feedback follows the ray like everything else now — off the
    // monitor plane `toDesktop()` simply returns null (S80: no yaw gate).
    hoverPointer = { x: e.clientX, y: e.clientY };   // S152: the sentence line reads it each frame
    hoverMouse = e.pointerType === 'mouse' || e.pointerType === 'pen';   // S451
    if (restoreEntrance?.blocking) { const ray = screenRay(e); if (ray) restoreEntrance.hover(ray); return; }
    const p = toDesktop(e);
    era3Devices?.hoverMonitor(screenRay(e));   // ⚑ S440 — 2026's monitor shows what can be pressed under the mouse
    if (p) os.handleMove(p.x, p.y);
    else hoveredTapeId = testTapeHover(e); // S89: a genuine mouse hover over the shelf, no press
  });
  canvasEl.addEventListener('pointerleave', () => { hoverPointer = null; });   // S152: nothing under a pointer that left
  canvasEl.addEventListener('pointerup', (e) => {
    scrollGrab = false;
    pointers.delete(e.pointerId);
    hoveredTapeId = null; // S89: the press-preview ends at release either way (insert, if any, takes over the caption)
    if (pinch !== null) {
      if (pointers.size < 2) pinch = null;
      drag = null;
      press = null;
      return;
    }
    const p = press;
    press = null;
    drag = null;
    // R28-0c (item 13, Sérgio: "the camera still jumps rooms from look/drag
    // input"): the old dolly-follow ("releasing a head-turn nearer another
    // room's facing travels there") was a non-marker way to change seats —
    // under options.reinterp, room-to-room movement is ONLY requestMove
    // (markers) or a scripted beat (sends/updates/the TURN); drag is
    // look-in-place only, full stop. The shipped (non-reinterp) baseline
    // never had this behavior to begin with, so nothing changes there.
    if (!p || p.id !== e.pointerId) return;
    if (p.moved > TAP_SLOP_PX) return;                 // it travelled: a look
    if (performance.now() - p.t > TAP_MS) return;      // it lingered: not a tap
    if (restoreEntrance?.blocking) {
      const ray = screenRay(e);
      if (ray) restoreEntrance.press(ray);
      // Audio starts on release before fullscreen consumes transient activation.
      if (festivalEdition) wakeFullscreen();
      return;
    }
    if (p.opening) {
      // ⚑⚑ THE DRIVEN MOVES ARE NOT SKIPPABLE BY POINTER. FIXED 2026-08-15.
      //
      // S48 made the descent skippable by anything, and that was right for a
      // mouse-only build. S80/S84/S85 then narrowed it to "a drag is a look, a
      // deliberate tap still skips" — and shipped that three times, because the
      // BRIEFS said so. They were wrong. Sérgio asked for the opposite, four
      // times, in plain words: *"tapping should not jump ahead"* · *"it should
      // be fixed even if the mode is free handling"* · *"all the camera
      // movements are still skippable"* · *"the clicking on the mouse jumps
      // ahead the travellings still."*
      //
      // He is right on the merits, not merely by authority. The descent and the
      // relocation are the piece's argument that these rooms are ONE BUILDING
      // and that you are being MOVED through it — the only bodily claim it
      // makes. A stray click during it is not an instruction to leave; on a
      // touch screen the first thing anyone does is touch the picture, and on a
      // workstation a click is how you check whether a thing is alive. Losing the
      // shot to either is a loss with no upside: the move is 12 s, it is
      // authored, and nothing waits behind it.
      //
      // So the press is SWALLOWED: it never ends the move, and it never falls
      // through onto the landed room. Dragging still looks around (S85b layers
      // the offset onto the curve). ESCAPE HATCH: the keydown path at ~2578
      // still ends either move, deliberately — a key is unambiguous and the
      // review sessions need a way out. That is the ONE way to cut a leg short.
      return;
    }
    resolveTap(e);
  });
  canvasEl.addEventListener('pointercancel', (e) => {
    scrollGrab = false;
    pointers.delete(e.pointerId);
    press = null;
    drag = null;
    hoveredTapeId = null;
    if (pointers.size < 2) pinch = null;
  });
  // ⚑ S204 — the look keys, and which are held (seconds held, for the smooth turn after the first step)
  const LOOK_KEYS: Record<string, 'l' | 'r' | 'u' | 'd'> = {
    ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd',
    a: 'l', A: 'l', d: 'r', D: 'r', w: 'u', W: 'u', s: 'd', S: 'd'
  };
  const heldLook = new Map<'l' | 'r' | 'u' | 'd', number>();
  window.addEventListener('keyup', (e) => { const l = LOOK_KEYS[e.key]; if (l) heldLook.delete(l); });
  window.addEventListener('blur', () => heldLook.clear());
  /**
   * ⚑ S357kt — THE LOOK STICK (his, 16 Dec 2026: "the dragging can be limiting of flexibility of movement. Like the
   *   youtube 360 has a joystick system to compensate that"; then, on the first version's frames, 17 Dec: "this makes no
   *   sense to have the controls at the top... our thumbs are on the lower side not at the top..., and it should be a
   *   like a circle area"). On a phone or tablet, a round stick on the right, low, where the right thumb rests:
   *   - put the thumb in it and slide: the view turns toward the thumb, faster the further out it goes (up to the arrow
   *     keys' own rates, both axes at once), and stops when the thumb lifts: the knob springs back to the middle;
   *   - a tap on one of its four arrows steps the view once, exactly as an arrow key does (6° across, 5° up or down);
   *   - while a game is in hand, a press on an arrow goes to the game first, as the keys do.
   *   NOTHING WALKS (R28 §1): it turns the view in place; seats still change only by a marker. Never in the headset; on
   *   a computer the keys already exist (`?pad=1` shows it there, for review). Hidden at the door, over the setup and the
   *   menu, and by the menu's "Hide the turning circle".
   *   WHERE: the right edge, a quarter of the way up: above the turn-around button (bottom right) and clear of the
   *   caption strip (bottom 9 %, centred). Only the disc takes presses.
   *   A press on it never reaches the canvas, so it is never a tap on the room, and it never ends a driven move (a KEY
   *   may: that is the review escape hatch; a thumb on the stick is not an instruction to leave).
   */
  type LookDir = 'l' | 'r' | 'u' | 'd';
  /** the stick's deflection, −1…1 on each axis (x right, y down); how long it has been held; whether a game took it */
  const stick = { on: false, x: 0, y: 0, t: 0, game: false };
  /** one arrow key's step, from the stick; true when a game in hand took the press instead */
  function stickStep(l: LookDir): boolean {
    if (!options.reinterp || os.paused || gameMenuBus.isOpen) return false;
    if (!os.isCapturingText) {
      const gk = ({ l: 'left', r: 'right', u: 'up', d: 'down' } as const)[l];
      if (devices && cluster && devices.key(gk, cluster.era)) return true;
      const rc = (os as unknown as { rootCause?: { open: boolean; key(d: string): boolean } | null }).rootCause;
      if (rc?.open && rc.key(gk)) return true;
    }
    nudgeCamera();
    if (!camMove) {
      if (l === 'l') camYaw += 6;
      else if (l === 'r') camYaw -= 6;
      else if (l === 'u') camPitch = Math.min(DRAG_PITCH_MAX, camPitch + 5);
      else camPitch = Math.max(-DRAG_PITCH_MAX, camPitch - 5);
    }
    return false;
  }
  const padWanted = options.reinterp === true && (runtimeQuery().get('pad') === '1' ||
    navigator.maxTouchPoints > 0 || window.matchMedia?.('(pointer: coarse)')?.matches === true);
  let lookPad: HTMLDivElement | null = null;
  let padHidden = false;   // the menu's "Hide the turning circle"
  let releaseStick = (): void => { /* no stick on this device */ };
  if (padWanted) {
    const D = 116, KNOB = 46, REACH = (D - KNOB) / 2;   // the knob's centre travels at most REACH px from the middle
    const DEAD = 0.18;                                  // a thumb resting near the middle turns nothing
    const pad = document.createElement('div');
    lookPad = pad;
    pad.id = 'look-pad';
    pad.setAttribute('role', 'group');
    pad.setAttribute('aria-label', menuStrings.lookPadLabel);
    Object.assign(pad.style, {
      position: 'fixed', right: 'calc(16px + env(safe-area-inset-right, 0px))', zIndex: '9',
      width: `${D}px`, height: `${D}px`, borderRadius: '50%', display: 'none', opacity: '0.8',
      background: FRAME.glass, border: `1px solid ${FRAME.rule}`, boxSizing: 'border-box',
      pointerEvents: 'auto', touchAction: 'none', cursor: 'pointer', userSelect: 'none', webkitUserSelect: 'none'
    } as CSSStyleDeclaration);
    pad.style.setProperty('-webkit-touch-callout', 'none');
    pad.style.setProperty('-webkit-tap-highlight-color', 'transparent');
    // the four arrows, just inside the rim (drawn, not pressed: the whole disc is the control)
    const c = D / 2, a = 9, o = 12;
    const tri = (pts: number[][]): string => `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${FRAME.ink}"/>`;
    pad.innerHTML = `<svg width="${D}" height="${D}" viewBox="0 0 ${D} ${D}" aria-hidden="true" style="position:absolute;left:-1px;top:-1px;pointer-events:none">` +
      tri([[c, o - 2], [c + a, o + a], [c - a, o + a]]) + tri([[c, D - o + 2], [c - a, D - o - a], [c + a, D - o - a]]) +
      tri([[o - 2, c], [o + a, c - a], [o + a, c + a]]) + tri([[D - o + 2, c], [D - o - a, c + a], [D - o - a, c - a]]) + '</svg>';
    const knob = document.createElement('div');
    Object.assign(knob.style, {
      position: 'absolute', left: `${(D - KNOB) / 2 - 1}px`, top: `${(D - KNOB) / 2 - 1}px`, width: `${KNOB}px`, height: `${KNOB}px`,
      borderRadius: '50%', background: FRAME.card, border: `2px solid ${FRAME.faint}`, boxSizing: 'border-box',
      pointerEvents: 'none', transition: 'transform 0.12s'
    } as CSSStyleDeclaration);
    pad.appendChild(knob);
    const setKnob = (x: number, y: number, ease: boolean): void => {
      knob.style.transition = ease ? 'transform 0.12s' : 'none';
      knob.style.transform = `translate(${Math.round(x * REACH)}px, ${Math.round(y * REACH)}px)`;
    };
    const lit = (on: boolean): void => {
      pad.style.opacity = on ? '1' : '0.8';
      pad.style.borderColor = on ? FRAME.dim : FRAME.rule;
      knob.style.borderColor = on ? FRAME.bright : FRAME.faint;
    };
    /** where the thumb is, as a deflection of the knob: −1…1 on each axis, never past the rim */
    const read = (e: PointerEvent): { x: number; y: number; m: number } => {
      const r = pad.getBoundingClientRect();
      let x = (e.clientX - (r.left + r.width / 2)) / REACH;
      let y = (e.clientY - (r.top + r.height / 2)) / REACH;
      const m = Math.hypot(x, y);
      if (m > 1) { x /= m; y /= m; }
      return { x, y, m: Math.min(1, m) };
    };
    const dead = (v: number): number => Math.abs(v) < DEAD ? 0 : Math.sign(v) * (Math.abs(v) - DEAD) / (1 - DEAD);
    let pid: number | null = null;
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (pid !== null) return;
      pid = e.pointerId;
      try { pad.setPointerCapture(e.pointerId); } catch { /* a synthetic press has no capture to take */ }
      const v = read(e);
      stick.on = true; stick.t = 0; stick.game = false;
      // a press out on an arrow is also that arrow key's one step (and a game's button, while one is in hand)
      if (v.m > 0.45) stick.game = stickStep(Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'r' : 'l') : (v.y > 0 ? 'd' : 'u'));
      stick.x = stick.game ? 0 : dead(v.x);
      stick.y = stick.game ? 0 : dead(v.y);
      setKnob(v.x, v.y, false);
      lit(true);
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pid) return;
      e.preventDefault();
      const v = read(e);
      if (!stick.game) { stick.x = dead(v.x); stick.y = dead(v.y); }
      setKnob(v.x, v.y, false);
    });
    releaseStick = (): void => {
      pid = null;
      stick.on = false; stick.x = 0; stick.y = 0; stick.game = false;
      setKnob(0, 0, true);
      lit(false);
    };
    const up = (e: PointerEvent): void => { if (e.pointerId === pid) releaseStick(); };
    pad.addEventListener('pointerup', up);
    pad.addEventListener('pointercancel', up);
    pad.addEventListener('lostpointercapture', up);
    pad.addEventListener('click', (e) => e.stopPropagation());
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
    // its height, by the screen's shape: upright, low (18 % up), clear of the screen on the desk and of the caption
    // strip under it; sideways, a quarter up, because the strip then reaches across most of the width
    const place = document.createElement('style');
    place.textContent = '#look-pad{bottom:calc(max(64px,18vh) + env(safe-area-inset-bottom,0px))}' +
      '@media (orientation:landscape){#look-pad{bottom:calc(max(64px,24vh) + env(safe-area-inset-bottom,0px))}}';
    document.head.appendChild(place);
    document.body.appendChild(pad);
    gameMenuBus.lookPad = { shown: () => !padHidden, toggle: () => { padHidden = !padHidden; paintLookPad(); } };
  }
  /** shown in the room only: not at the door, not over the setup or the menu, never in the headset */
  function paintLookPad(): void {
    if (!lookPad) return;
    const show = !padHidden && !xr?.active && !os.setup?.open && !restoreEntrance?.blocking && !gameMenuBus.isOpen;
    const want = show ? 'block' : 'none';
    if (lookPad.style.display === want) return;
    lookPad.style.display = want;
    if (!show) releaseStick();
  }
  /** S346: the computer's team skip (debug builds only) — the presses in the last five seconds, and its one-line note */
  let deskSkipPresses: number[] = [];
  let deskSkipNote: HTMLDivElement | null = null;
  function showDeskSkip(text: string): void {
    if (!deskSkipNote) {
      deskSkipNote = document.createElement('div');
      Object.assign(deskSkipNote.style, {
        position: 'fixed', left: '12px', top: '12px', zIndex: '20', pointerEvents: 'none',
        background: FRAME.glass, color: FRAME.bright, font: '12px monospace', padding: '4px 8px', borderRadius: '3px',
        opacity: '0', transition: 'opacity 0.3s'
      } as CSSStyleDeclaration);
      document.body.appendChild(deskSkipNote);
    }
    deskSkipNote.textContent = text;
    deskSkipNote.style.opacity = '1';
    const note = deskSkipNote;
    window.setTimeout(() => { note.style.opacity = '0'; }, 2000);
  }
  window.addEventListener('keydown', (e) => {
    if (restoreEntrance?.blocking) { if (e.key !== 'Escape' && !gameMenuBus.isOpen) {
      if (!festivalEdition) wakeFullscreen();
      startFirstBed(); restoreEntrance.press();
      if (festivalEdition) wakeFullscreen();
    } return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // ⚑ S346 — THE TEAM'S SKIP ON THE COMPUTER (his 9 Nov note; the headset's 10× B/Y is S340's, "TEAM'S SKIP"
    //   above): in the test build only (`?debug=1`), N pressed ten times within five seconds jumps to the start of
    //   the NEXT year (1997 → 2003 → 2016 → 2026), seated. Visitors' builds never have it. The first nine presses
    //   fall through as before; only the tenth is taken.
    if (debugOn && (e.key === 'n' || e.key === 'N') && cluster && !os.isCapturingText && !e.repeat) {
      const now = performance.now();
      deskSkipPresses = deskSkipPresses.filter(t => now - t < 5000); deskSkipPresses.push(now);
      if (deskSkipPresses.length >= 10) {
        deskSkipPresses = [];
        const order: EraKey[] = ['e1', 'e2', 'e3', 'e4'];
        const i = order.indexOf(cluster.era);
        if (i >= 0 && i < order.length - 1) {
          const year = ['1997', '2003', '2016', '2026'][i + 1];
          console.info(`[debug] team skip → ${year}`);
          showDeskSkip(`Team skip → ${year}`);
          if (gameMenuBus.isOpen) gameMenuBus.close();
          gameMenuBus.jumpToEra?.(order[i + 1]);
        }
        e.preventDefault();
        return;
      }
    }
    // S48: any key skips the descent too (Escape excepted — the game menu
    // intercepts that in the capture phase and never reaches here)
    if (descentActive) { endDescent(); return; }
    if (relocLeg) { endRelocation(); return; } // S61: same for the relocation
    // F2, not a letter: printable keys must always reach the typing hand
    if (e.key === 'F2' && os.inDesktop && !os.paused && !gameMenuBus.isOpen) {
      doFlip();
      e.preventDefault();
      return;
    }
    // reinterp browser CAMERA controls (§0-REV-5): arrow keys always steer the
    // view; R/F are shortcuts, but only when no phase is capturing typed text —
    // camera only, never a content verb. Non-reinterp keeps the shipped path.
    // R28-4: gate this whole block on the game menu too, so a stray keypress
    // while paused never leaves a hidden camera mutation to snap into view on
    // Resume (note: Escape itself never reaches this listener at all while
    // the menu exists — src/desktop/gameMenu.ts intercepts it in the capture
    // phase — so no separate Escape guard is needed here).
    // ⚑ S219 / W1-B7 (walkthrough 1: "pressing the buttons activated the camera movement, and led people to
    //   frustration") — a game in play takes its keys before the camera does: the device in hand (arrows/WASD
    //   = the d-pad, Space or Z = A, X = B, Enter = START), and ROOTCAUSE's window (the arrows dig)
    if (options.reinterp && !os.paused && !gameMenuBus.isOpen && !os.isCapturingText) {
      const GAME_KEYS: Record<string, GameKey> = {
        ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
        a: 'left', A: 'left', d: 'right', D: 'right', w: 'up', W: 'up', s: 'down', S: 'down',
        ' ': 'a', z: 'a', Z: 'a', x: 'b', X: 'b', Enter: 'start'
      };
      const gk = GAME_KEYS[e.key];
      if (gk && devices && cluster && devices.key(gk, cluster.era)) { e.preventDefault(); return; }
      const rc = (os as unknown as { rootCause?: { open: boolean; key(d: string): boolean } | null }).rootCause;
      if (gk && rc?.open && (gk === 'left' || gk === 'right' || gk === 'up' || gk === 'down') && rc.key(gk)) { e.preventDefault(); return; }
    }
    if (options.reinterp && !os.paused && !gameMenuBus.isOpen) {
      const k = e.key;
      // ⚑ S204 (his, 2026-09-30: "we can add extra movements of WASD but not for walking but just to look
      //   around") — W/A/S/D look exactly as the arrows do: up/left/down/right, IN PLACE. Nothing walks,
      //   ever (R28 §1). Letters only while no phase is capturing typed text.
      const look = LOOK_KEYS[k] && (k.startsWith('Arrow') || !os.isCapturingText) ? LOOK_KEYS[k] : null;
      if (look) {
        // held: the view keeps turning smoothly (the frame loop below); this press still steps once,
        // so a tap is the same 6° it always was (the walker and the stills turn by taps)
        if (!e.repeat) heldLook.set(look, 0);
        else { e.preventDefault(); return; }
      }
      if (look) {
        // R28-0c (item 13): arrow keys are look-in-place ONLY, every era —
        // the old "left/right = dolly to the adjacent room" (Round 23) was a
        // non-marker way to change seats, which Sérgio flagged as the camera
        // still "gaze/arrow jumping" rooms. Under options.reinterp, the ONLY
        // way to change seats is requestMove (markers) or a scripted beat
        // (sends/updates/the TURN) — never a raw keypress.
        nudgeCamera();
        if (!camMove) {
          if (look === 'l') camYaw += 6;
          else if (look === 'r') camYaw -= 6;
          else if (look === 'u') camPitch = Math.min(DRAG_PITCH_MAX, camPitch + 5);
          else camPitch = Math.max(-DRAG_PITCH_MAX, camPitch - 5);
        }
        e.preventDefault();
        return;
      }
      if (!os.isCapturingText) {
        if (k === 'r' || k === 'R') { // reset to the era's home seat (E4: the TURN's facing)
          if (seatYaws().length > 1 && cluster) dollyTo(cluster.homeYaw, CAMERA_POSES.dollySeconds, false);
          else startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: cluster ? cluster.homeYaw : 0 }, 0.7, false);
          e.preventDefault();
          return;
        }
        if ((k === 'f' || k === 'F') && os.inDesktop) { // flip (only meaningful in-desktop)
          doFlip();
          e.preventDefault();
          return;
        }
      }
    }
    if (facingBack) { // Esc returns; everything else is swallowed
      if (e.key === 'Escape') doFlip();
      e.preventDefault();
      return;
    }
    if (os.handleKey(e.key)) e.preventDefault();
  });

  // ── frame loop ──
  // ⚑ S275 — the pocket pet's keychain on the 2003 desk: its LCD is the Companion window's own canvas, on a small
  //   nearest-filtered plane on the egg's face, uploaded only when the pet redraws it (the law: uploads on dirty)
  let keychainScreen: pc.Entity | null = null, keychainTex: pc.Texture | null = null, keychainDrawn = -1;
  function tickKeychain(): void {
    const egg = room.props.get('companionKeychain')?.entity;
    if (!egg || !egg.enabled) return;
    if (!keychainScreen || keychainScreen.parent !== egg) {
      keychainTex = makeScreenTexture(app, os.companion.lcd);
      keychainScreen = makeScreenEntity('keychain-lcd', keychainTex, 1, 1);
      egg.addChild(keychainScreen);
      // the egg is a unit box scaled to its size: the LCD sits on its top face, 70 % wide, facing up
      keychainScreen.setLocalPosition(0, 0.51, 0.05); keychainScreen.setLocalScale(0.7, 1, 0.7 * 40 / 64);
      keychainDrawn = -1;
    }
    if (keychainTex && os.companion.lcdVersion !== keychainDrawn) { keychainDrawn = os.companion.lcdVersion; keychainTex.upload(); }
  }
  app.on('update', (dt: number) => {
    // R28-4 — THE GAME MENU hard-freezes the whole per-frame body: camera
    // tweens/dollies, the era-morph cascade, movement blink, tape/NetVision
    // audio clocks, os.update() (every ritual/kit/irc/diary/update timer) —
    // all of it lives inside this one callback, so skipping it wholesale is
    // both the simplest and the safest pause (nothing partially advances;
    // resuming just continues on the next real frame's ordinary small dt —
    // no accumulated-time jump, since we never buffer a skipped delta; the
    // engine's own dt is computed per-tick regardless of what we do with it).
    // S147 — the headset's frame ticks even while the menu holds the piece: the
    //   wands follow the hands and the plane's cursor follows the ray
    xrInput?.tick();
    if (xr?.active && !xrLayer?.mouseEngaged) { const ray = aimRay(); era3Devices?.hoverXr(ray); const at = ray && toDesktopR(ray); if (at) { const target = os.xrPoint(at.x, at.y); os.handleMove(target.x, target.y); } else os.xrPoint(-100, -100); }
    if (xrFrame && xr?.active) xrFrame.setPads({ controller: !!xrInput?.controllerIn(), pads: xrInput?.pads() ?? [] });   // S467: the Controls view, live
    if (xrFrame && xr?.active) xrFrame.tick(xrInput?.ray() ?? null, xrInput?.wrist() ?? null);
    if (siteViewerXr) siteViewerXr.tick(xr?.active ? xrInput?.ray() ?? null : null, xr?.active ? xrInput?.wrist() ?? null : null);
    tickKeychain();
    // ⚑ P8 A10 (headset B: "the message appears in front of the console"; "impossible to play") — the hint plate hangs
    //   exactly where a held device is held, so while a device is in the hand the plate stays down
    const deviceInHand = anythingHeld();   // S394: a game, a Lamby set, Vera's phone, the visor
    // ⚑ S396 — on a flat screen the page layer's strips (the sound captions, the reminder, the call, the hints) move off the
    //   held device's glass and keys, and come back when it is put down
    if (!heldClearance) heldClearance = mountHeldClearance(() => [
      { id: 'caption-strip', el: tapeCaption }, { id: 'call', el: call?.el ?? null }, { id: 'helper', el: document.getElementById('reinterp-helper') },
      { id: 'move-hint', el: moveHint }, { id: 'year', el: timePassing?.el ?? null }, { id: 'off-hint', el: offHint }, { id: 'desk-skip', el: deskSkipNote },
      // the frame's own buttons too, where they would sit over it (the look button, the menu, the turn)
      { id: 'look-button', el: motionBtn }, { id: 'menu', el: document.getElementById('reinterp-menu-glyph') }, { id: 'flip', el: document.getElementById('flip') }]);
    heldClearance.tick(!xr?.active && deviceInHand ? heldFaceScreen() : null);
    // ⚑ S394 fix (his: "in Headset the white bar is in front of the buttons") — while anything is held before the eyes, the
    //   frame's plate and every notice stay down (a notice keeps its time; the table offer waits until it is put down)
    if (xr?.active) xrFrame?.setHeld(deviceInHand);
    // S291: while the site window is up, the helper's plate stays down (it would hang over the window's foot)
    // ⚑ S345 / T29 — what the ray is on is named at the ray's end (a small tag pinned to the mark, xrFrame.setAim), not
    //   on the helper's plate; the plate keeps the helper's own lines, and stays down while a device is in the hand
    const aimShown = xr?.active && !gameMenuBus.isOpen && !siteViewerXr?.isOpen && xrComfort.calibrated ? aimName : null;
    xrInput?.setAimTarget(aimShown && aimAt ? xrComfort.physicalPoint(new pc.Vec3(aimAt.x, aimAt.y, aimAt.z)) : null);
    // ⚑ S408 / 03-20 — the ray still ends on the held glass; only its tag is not drawn over the game
    const aimTag = aimHeldGlass ? null : aimShown;
    // ⚑ S357fr / 16-2 — a thing that says where its tag goes (the notebook) gets it there, off its own face
    const tagEnd = aimTag && aimTagAt ? { point: xrComfort.physicalPoint(new pc.Vec3(aimTagAt.x, aimTagAt.y, aimTagAt.z)) } : null;
    xrFrame?.setAim(aimTag, aimTag ? tagEnd ?? xrInput?.end() ?? null : null, xrInput?.ray()?.p0 ?? null);
    // ⚑ S359 / H51 — the grip icon: only while the controller's ray is on a device that can be picked up
    xrFrame?.setGrip(aimShown && aimPick && aimAt ? xrComfort.physicalPoint(new pc.Vec3(aimAt.x, aimAt.y, aimAt.z)) : null);
    xrLessonTick?.(dt, aimShown);   // ⚑ S467: the first need of each control (after the grip icon: its lesson takes the icon's place)
    if (xrFrame && xr?.active && !gameMenuBus.isOpen) xrFrame.setHint(siteViewerXr?.isOpen || closeStage === 'message' ? null : !xrComfort.calibrated ? menuStrings.xrSeat : deviceInHand ? null : aimName ? null : xrHelperText(helper?.text() ?? null, dt));
    // ⚑ S432 — the hands' line, once it is due and the plate is free (no menu, no site window, no other notice)
    // ⚑ S435 (UiB job 40 C4; his "okay" to job 36's call) — and no balloon of Lamby's (Lambient's, Lamby's card in the room): one voice
    //   at a time, the frame's helper yields to the guide's balloon (R28 amendment 2). It waits until the balloon is gone (answered,
    //   × or let go: a press that answers it closes it, so the line comes on the next frame), then has its 8 s; a controller picked
    //   up while it waits (present: no press needed) unasks it, so it never shows — a later hand press with none present asks again
    if (handsLine === 'due' && xrInput?.controllerIn()) handsLine = 'unsaid';
    if (handsLine === 'due' && xrFrame && xr?.active && !gameMenuBus.isOpen && !siteViewerXr?.isOpen && !xrFrame.noticeNow() && !os.lambyGuide.active) { handsLine = 'said'; xrFrame.notice(menuStrings.xrHandsOnly, 8); }
    // ⚑ S208 / A1 (REVIEW_ROUND_5) — the menu holds the SOUND as well as the clock. This early return used to skip the
    //   frame's own audio sync below, so tapes, the bed, L's voice, the songs and the ad all played on behind the
    //   menu ("The frame never plays"). Pause them once on the way in, give them back once on the way out.
    if (options.reinterp && gameMenuBus.isOpen) {
      if (!menuHeldAudio) { menuHeldAudio = true; tapeAudio?.setGamePaused(true); roomBed.setGamePaused(true); setOneShotsPaused(true); }
      return;
    }
    if (menuHeldAudio) { menuHeldAudio = false; tapeAudio?.setGamePaused(os.paused); roomBed.setGamePaused(os.paused); setOneShotsPaused(false); }
    if (restoreEntrance?.blocking && os.setup?.open) {
      os.setup.requestDeviceLook = motionState === 'asking' || motionState === 'live' ? null : requestMotion;
      os.setup.deviceLookAvailable = !xr?.active && motionState !== 'unsupported' && motionState !== 'live';
      if (motionBtn) motionBtn.style.display = 'none';
      os.setup.tableMatchAvailable = !!xr?.active;   // S407 (E2): Match my table, before the room
      os.setup.requestTableMatch = () => xrLayer?.matchTable();
      os.setup.setHeadsetLook(xr?.active ? { controller: !!xrInput?.controllerIn() } : null);   // S467: the headset's own How to look
    }
    const entranceRay = xrInput?.ray();
    if (entranceRay) restoreEntrance?.hover(entranceRay);
    restoreEntrance?.update(dt);
    // The machine starts while the room restores, including the seated XR entrance.
    // Keep this cue ahead of the entrance returns; the game-menu pause still holds it.
    if (options.reinterp && machineBootDue >= 0) {
      machineBootDue -= dt;
      if (machineBootDue < 0) playOnce('boot_1997_machine.mp3');
    }
    xrComfort.setWorldReady(!restoreEntrance?.blocking || !!restoreEntrance.flying);
    specks?.update(dt, cluster?.era ?? 'e1', cloud?.visible || closeStage ? 0 : restoreEntrance?.blocking ? restoreEntrance.roomVisibility : 1,
      !!cluster?.glitching || !!os.updateApp?.glitching);   // ⚑ S382 — the motes jump with the piece's glitches
    if (restoreEntrance?.blocking && !restoreEntrance.flying) {
      publishNow();
      authoredRig.setLocalEulerAngles(camPitch + lookOffPitch, camYaw + lookOffYaw, 0);
      applyMotionLook(); return;
    }
    if (tween !== null && xr?.active) { camYaw = tween; camPitch = 0; tween = null; }
    if (tween !== null) {
      const dir = Math.sign(tween - camYaw);
      camYaw += dir * (180 / FLIP_SECONDS) * dt;
      if ((dir > 0 && camYaw >= tween) || (dir < 0 && camYaw <= tween)) {
        camYaw = tween;
        tween = null;
      }
      camPitch += (0 - camPitch) * Math.min(1, dt * 6); // level out during the swing
    }
    if (options.reinterp) {
      // the descent owns the camera outright while it runs — it is the one
      // move in the piece the player did not ask for, so it is also the one
      // that yields instantly to any input (endDescent). S53: it IS a camMove
      // now, so it needs no clock of its own; it is landed below, the frame
      // the arc resolves.
      if (relocLeg) flightT += dt;
      // ⚑ S348 — while an era change flies in a headset, the comfort layer follows the flight (no re-forming)
      // ⚑ S452 — and the Close's way in (one curve, `closeWayPose`): followed with the eye's lean blended between the two seats,
      //   so it changes along the way instead of in one 4 cm step a few cm off each seat
      xrComfort.setFollow((!!relocLeg || !!camMove?.fly || !!camMove?.way) && !!xr?.active, !!camMove?.way, camMove?.way?.twist ? { from: camMove.way.from, to: camMove.way.to } : null);   // S359 / H23: the Close's way in too · S453b: a twisting seat way leans only near its two seats
      if (camMove?.way) {
        // ⚑ S452 — the way into the Close: the same curve in every look; in a headset the comfort layer follows it (above)
        camMove.t += dt;
        const p = closeWayPose(camMove.way, Math.min(camMove.t, camMove.dur));
        camPos.set(p.x, p.y, p.z); camPitch = p.pitch; camYaw = p.yaw;
        // ⚑ S453b — a headset's seat way: the head's anchor turns with the landing, so the eye lands on the seat's facing
        if (camMove.way.twist && xr?.active) xrComfort.setTwist(camMove.way.twist * wayTwistK(camMove.way, Math.min(camMove.t, camMove.dur)));
        if (camMove.t >= camMove.dur) { const landed = camMove.way.onLand; camMove = null; landed?.(); }   // S453: a seat's way lands
      } else if (camMove && xr?.active && !camMove.fly) {
        camMove.t += dt;
        camPos.set(camMove.tx, camMove.ty, camMove.tz); camPitch = camMove.tp; camYaw = camMove.tyaw;
        if (camMove.t >= camMove.dur) camMove = null;
      } else if (camMove && camMove.fly) {
        // ⚑ S348 — the headset's / reduced motion's flight: straight, constant speed, the facing from the whole
        //   flight's slow turn (xrComfort follows this pose without re-forming the room; it never tilts the world)
        camMove.t += dt;
        const s = flyEase(Math.min(1, camMove.t / camMove.dur));
        if (camMove.arc) {   // S359 / H23 — the Close's way in keeps its up-and-over arc (era legs are straight)
          const u = 1 - s;
          camPos.x = u * u * camMove.fx + 2 * u * s * camMove.vx + s * s * camMove.tx;
          camPos.y = u * u * camMove.fy + 2 * u * s * camMove.vy + s * s * camMove.ty;
          camPos.z = u * u * camMove.fz + 2 * u * s * camMove.vz + s * s * camMove.tz;
        } else {
          camPos.x = camMove.fx + (camMove.tx - camMove.fx) * s;
          camPos.y = camMove.fy + (camMove.ty - camMove.fy) * s;
          camPos.z = camMove.fz + (camMove.tz - camMove.fz) * s;
        }
        camPitch = camMove.fp + (camMove.tp - camMove.fp) * s;
        camYaw = relocLeg ? flightYaw() : camMove.fyaw + (camMove.tyaw - camMove.fyaw) * s;
        if (camMove.t >= camMove.dur) camMove = null;
      } else if (camMove && reducedMotion()) {
        // the cut: covered by RM_FADE, the pose set under the full cover, uncovered by 2×RM_FADE. ⚑ S346: the cover is
        //   the view morph (the flight's end, photographed), never black
        const before = camMove.t;
        camMove.t += dt;
        if (before < RM_FADE && camMove.t >= RM_FADE) {
          camPos.x = camMove.tx; camPos.y = camMove.ty; camPos.z = camMove.tz;
          camPitch = camMove.tp; camYaw = camMove.tyaw;
        }
        if (blinkPhase === null) {
          const leaving = camMove.t >= RM_FADE;
          const o = !leaving ? camMove.t / RM_FADE : Math.max(0, 1 - (camMove.t - RM_FADE) / RM_FADE);
          if (leaving && o <= 0) viewMorph.hide(); else viewMorph.set(o / 0.8, leaving);
        }
        if (camMove.t >= camMove.dur) {
          camPos.x = camMove.tx; camPos.y = camMove.ty; camPos.z = camMove.tz;
          camPitch = camMove.tp; camYaw = camMove.tyaw;
          if (blinkPhase === null) viewMorph.hide();
          camMove = null;
        }
      } else if (camMove) {
        camMove.t += dt;
        const k = Math.min(1, camMove.t / camMove.dur);
        // arcs use smootherstep (zero velocity AND acceleration at the ends — no
        // jerk as the dolly settles); plain tweens keep the lighter smoothstep
        const s = camMove.arc ? k * k * k * (k * (k * 6 - 15) + 10) : k * k * (3 - 2 * k);
        if (camMove.arc) { // quadratic bezier through the hub control point
          const u = 1 - s;
          camPos.x = u * u * camMove.fx + 2 * u * s * camMove.vx + s * s * camMove.tx;
          camPos.y = u * u * camMove.fy + 2 * u * s * camMove.vy + s * s * camMove.ty;
          camPos.z = u * u * camMove.fz + 2 * u * s * camMove.vz + s * s * camMove.tz;
        } else {
          camPos.x = camMove.fx + (camMove.tx - camMove.fx) * s;
          camPos.y = camMove.fy + (camMove.ty - camMove.fy) * s;
          camPos.z = camMove.fz + (camMove.tz - camMove.fz) * s;
        }
        camPitch = camMove.fp + (camMove.tp - camMove.fp) * s;
        // ⚑ S423 / 16-21 — 2016 → 2026 on the computer and the phone: the facing turns from the rise's first frame,
        //   through the room, across the rise and the turn leg (`flightYaw`); the place still follows the leg
        camYaw = facingLead && (relocLeg === 'rise' || relocLeg === 'turn') ? flightYaw() : camMove.fyaw + (camMove.tyaw - camMove.fyaw) * s;
        if (k >= 1) camMove = null;
      }
      // the front door landed (the arc above just resolved on the seat) — hand
      // over to S44's wake, same frame, so there is no still beat between
      // arriving and the light starting to come up.
      if (descentActive && !camMove) endDescent();
      // …and the relocation's legs hand over to each other the same way
      if (relocLeg && !camMove) advanceRelocation();
      // ⚑ S415 — probes and the walk's 2026 timing table (?debug=1): each Close stage as it begins, on the page's clock
      if (closeStage !== closeLogSeen) { closeLogSeen = closeStage; if (closeStage) closeLog.push({ stage: closeStage, at: +(performance.now() / 1000).toFixed(2) }); }
      // ⚑ the Close's four legs hand over the same way; `hold` is the one
      //   without a camera move, so it runs on its own small clock
      if (closeStage === 'line') {
        // ⚑ S401 — his line is read on its own clock (danielLine.ts); then the eyes rise
        // ⚑ S446 — the clock starts once the camera has come to the CRT on the desk (a screen's turn; none in a headset)
        if (!camMove) danielLine?.tick(dt);
        if (!danielLine || danielLine.done) advanceClose();
      } else if (closeStage === 'message') {
        // ⚑ S226 (his, 2026-10-10, cadence study Q6: "Press") — a card waits for a press, never for a clock: 39 words
        //   in 9 s was ~260 words a minute for readers in their second language. Each card says how to go on.
        void CLOSE_CARD_SECONDS;
      } else if (closeStage === 'lead' || closeStage === 'hold' || closeStage === 'settled' || (closeStage === 'turn' && !camMove && !!xr?.active)
        || (!!xr?.active && !camMove && (closeStage === 'lookUp' || closeStage === 'descend' || closeStage === 'open'))) {
        closeHoldT += dt;
        // ⚑ S415 — in a headset the turn was one snap (no cover); the room was given a breath to be seen before the crossing flew.
        //   (S415 gave "no conducted turn" as his headset rule; his 2 Dec: "I didn't say that as rule".) ⚑ S452 — since his 2 Dec
        //   decision that snap and breath are reduced motion's only ("We can keep the jumps for the Less-motion setting, because
        //   there it makes sense."): at the normal setting the head is turned through the 24 s way in (`closeWayPose`)
        // ⚑ S422 — and in a headset the lights going (`lookUp`), the stars coming down (`descend`) and the panels coming up
        //   (`open`) run on their own clocks: nothing moves the seat. On a screen `hold` is the lights' whole crossfade (the
        //   room goes only when it is dark)
        const cap = closeStage === 'lead' ? closeLeadNow : closeStage === 'turn' ? CLOSE_TURN_XR_HOLD
          : closeStage === 'lookUp' ? CLOSE_LIGHTS_SECONDS : closeStage === 'descend' ? P_OPEN_SECONDS
          : closeStage === 'open' ? CLOSE_XR_PANELS_SECONDS
          : closeStage === 'hold' ? (xr?.active ? CLOSE_XR_NIGHT_SECONDS : CLOSE_LIGHTS_SECONDS) : CLOSE_MONITOR_AFTER_SECONDS;
        if (closeHoldT >= cap) advanceClose();
      } else if (closeStage && !camMove) advanceClose();
      // ⚑ S453 (UiB job 43 Part B4) — Daniel's CRT at the end: the case's own light goes down with the room's lights (their rig's
      //   smoothstep, on their clock: `lookUp` in a headset, `hold` on a screen), so it is dark, as the room is, when the room goes
      //   at `descend`; and its tube's switch-off runs (danielLine `off`, at `hold`). Until S453 the case stayed lit at the Close's
      //   own CASE_LIGHT and vanished with the room in one frame in front of a headset (s452-probe: −14.4 in the frame's mean).
      // ⚑ S453 — and the room's own sky (the clear colour: nothing of it shows while the room stands) goes down with them, to
      //   CLOSE_SKY_DARK of itself, the dark room's own level: the room going at `descend` uncovers a sky as dark as the room was,
      //   and the night's blue comes up from there with the stars (`beginStarsDown`'s skyLerp). Until S453 it uncovered the room's
      //   sky at full (s452-probe: +8.1 in the headset's frame mean, +5.6 on the computer's, in one frame).
      danielLine?.update(dt);
      if (closeStage === (xr?.active ? 'lookUp' : 'hold')) {
        const k = Math.min(1, closeHoldT / CLOSE_LIGHTS_SECONDS), e = k * k * (3 - 2 * k);
        danielLine?.light(1 - e);
        if (camera.camera && !skyLerp) { const s = 1 - (1 - CLOSE_SKY_DARK) * e; camera.camera.clearColor = new pc.Color(ROOM_SKY.r * s, ROOM_SKY.g * s, ROOM_SKY.b * s); }
      } else if (closeStage === 'descend' || (closeStage === 'hold' && !!xr?.active)) danielLine?.light(0);
      // (C-01's night and constellation during the flight are gone — S361 / H50: the panels come after the messages)
      // S167: while the card is read, nothing of the sky sits between the eye and the glass.
      // ⚑ S174 / R4-15: and while it is FAR too — the sight-line from the eye to the
      //   whole machine is kept clear of stars, labels and panels from the moment it
      //   stands in the sky; only the dimming waits for the card to be read.
      // ⚑ S377 / VISUAL_REVIEW #5 — "from the moment it stands in the sky" was not what this did: it waited for
      //   `on`, and since S361 the DARK machine (`present`) stands under the 1997 panel while it is read, with two
      //   source labels and a link line across it. So the sight-line holds from `shown`; the panels fold off it only
      //   once it is lit, as before (the one being read stays). The eye is the LOGICAL head in a headset — the head
      //   moves and the room is shifted under it (xrComfort); the rig's pose is not where the eyes are. And at the
      //   Restart card (`near`) the constellation recedes: labels fade, links go, the stars stay, dimmed.
      //   ⚑ S378 — the machine is an image now and never lit: no panel folds off it, nothing recedes for it (the card
      //   it carried is the computer's panel's page, in the site viewer); its sight-line keeps the labels and stars off it.
      //   ⚑ S380 (UiB job 21 Part A) — and there is no machine in the sky any more (his "I dont think we can have the
      //   older computer there"): Daniel's CRT stands in the row with the panels, so no sight-line is kept to the sky.
      if (cloud?.visible && !camMove) {
        const view = xr?.active ? logicalHead() : camera;
        const cp = view.getPosition(), cf = view.forward;
        cloud.gazeOnPanel(cloud.panelAt(cp, { x: cp.x + cf.x * 8, y: cp.y + cf.y * 8, z: cp.z + cf.z * 8 }) !== null);
      }
      // ⚑ the sky is LERPED, never cut (2026-09-12, "the light transition from
      //   the room to the dark and then blue should be smoother")
      if (skyLerp && camera.camera) {
        skyLerp.t = Math.min(1, skyLerp.t + dt / skyLerp.seconds);
        const k = skyLerp.t * skyLerp.t * (3 - 2 * skyLerp.t);
        camera.camera.clearColor = new pc.Color(
          skyLerp.from.r + (skyLerp.to.r - skyLerp.from.r) * k,
          skyLerp.from.g + (skyLerp.to.g - skyLerp.from.g) * k,
          skyLerp.from.b + (skyLerp.to.b - skyLerp.from.b) * k
        );
        if (skyLerp.t >= 1) skyLerp = null;
      }
      // ⚑ S85: a driven leg has ended and nothing took it over, so a look taken
      // during it becomes simply the look you are holding. (A landing never
      // reaches here with an offset — endDescent/seatCut clear it — and a
      // relocation's handover leaves camMove set, so the ride carries unbroken
      // across all three legs rather than snapping back at each boundary.)
      if (!camMove) commitLookOffset();
      authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
    }
    // A look never cancels a send halfway through a wall. Once it lands, the
    // next message takes us back to its monitor; the visitor need not find it.
    if (messageSeatPending && !camMove && !relocLeg && os.era === 'e2') {
      messageSeatPending = false;
      clearLookOffset();
      dollyTo(cluster?.homeYaw ?? 0, CAMERA_POSES.dollySeconds, true);
    }
    cluster?.updateTravelClearance(camPos, !!camMove);
    authoredRig.setLocalEulerAngles(camPitch + lookOffPitch, camYaw + lookOffYaw, 0);
    // ⚑ S80: …and then the head, if the player is turning a device. The rig is
    // the seat; this is the look. Nothing above it changes, in any era.
    applyMotionLook();
    if (restoreSeatDone && !camMove) { const resolve = restoreSeatDone; restoreSeatDone = null; clearLookOffset(); authoredRig.setLocalEulerAngles(0, 0, 0); resolve(); }
    if (restoreEntrance?.blocking) return;
    publishNow(); // ?debug=1 live "you are here" readout

    // ── cluster / ceiling / Close + the O7 choreography (reinterp only) ──
    if (options.reinterp) {
      // THE WAKE (S84): its existing dark hold + ramp now runs independently
      // during the entrance so the room becomes visible in mid-flight. It may
      // reach full light before landing, but the machine still waits for the
      // camera: light timing changed; the 12 s path and boot hand-off did not.
      if (wakeActive) {
        wakeT += dt;
        applyRoomLight(wakeLightK(wakeT));
        if (!descentActive && wakeT >= WAKE_DARK_SECONDS + WAKE_RAMP_SECONDS) finishWake();
      }
      if (revealReturn > 0) {
        revealReturn -= dt;
        if (revealReturn <= 0) { // level back out after the upward glance
          startCamMove({ x: camPos.x, y: camPos.y, z: camPos.z, pitch: 0, yaw: camYaw }, 0.7, revealConducted);
        }
      }
      if (morphDemoIn > 0) {
        morphDemoIn -= dt;
        if (morphDemoIn <= 0 && cluster && options.morphDemo) driveMorph(options.morphDemo);
      }
      cluster?.update(dt);
      timePassing?.tick(dt);
      ceiling?.update(dt);
      // ⚑ S358 / H19 (his headset, 10 Nov: "the panels keep moving") — in the headset the sky holds still: he turns to
      //   read a panel, the panel does not leave. (In the browser the drift still brings each panel to a visitor who
      //   does not drag — the law that the piece takes the viewer there.)
      if (xr?.active) cloud?.holdDrift(0.5);
      plainCutEra = (cluster?.era ?? os.era) === 'e4';   // S359 / H20
      // ⚑ S449 — the frame's planes over the sky in the headset (a window open, its close note over the window's top edge): the cloud's
      //   labels behind them fold while they are up, so no word stands under the note or is cut at the window's edge (in the room's
      //   own coordinates: the planes are the head's). Corners in outline order: (−,−), (+,−), (−,+), (+,+) of the plane's x and z
      // ⚑ S450 — built only while a plate is up (no allocation in the frames between)
      // (⚑ S450e — the Close's cards are not plates: while one is up every word of the sky steps aside, pointCloud `setCardDim`)
      const plateUp = !!(cloud?.visible && xr?.active && (xrFrame?.hintShown() || siteViewerXr?.isOpen));
      if (cloud?.visible && xr?.active && !plateUp) cloud.setNoteShield(NO_PLATES);
      if (plateUp && cloud) {
        const quads: { c: pc.Vec3; r: pc.Vec3; u: pc.Vec3; n: pc.Vec3; hw: number; hh: number }[] = [];
        const shieldOf = (corners: number[][]): void => {
          const P = corners.map((q) => xrComfort.logicalPoint(new pc.Vec3(q[0], q[1], q[2])));
          const c = P[0].clone().add(P[1]).add(P[2]).add(P[3]).mulScalar(0.25);
          const r = P[1].clone().sub(P[0]), u = P[0].clone().sub(P[2]);
          const hw = r.length() / 2, hh = u.length() / 2;
          r.normalize(); u.normalize();
          quads.push({ c, r, u, n: new pc.Vec3().cross(r, u).normalize(), hw, hh });
        };
        const h = xrFrame?.hintShown();
        if (h) shieldOf(h.corners);
        const win = siteViewerXr?.isOpen ? app.root.findByName('xr-frame-site') : null;
        if (win instanceof pc.Entity && win.enabled) {
          const m = win.getWorldTransform().data;
          shieldOf([[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([a, b]) => [m[12] + a * m[0] + b * m[8], m[13] + a * m[1] + b * m[9], m[14] + a * m[2] + b * m[10]]));
        }
        cloud.setNoteShield(quads);
      }
      // ⚑ S451 (UiB job 43 B2 point 9; his "Yes, build it" to sketch 16) — POINTING REVEALS, IT NEVER SELECTS: on a computer the mouse
      //   hovering, in a headset the controller's ray (never the gaze: xrInput refuses gaze sources), each frame; a phone points by its
      //   taps (resolveTapRay), never by the gyro's centre. Nothing here moves the camera; a window or the menu up points at nothing
      closeArrowTick();   // S451: the arrow down to the machine, only at the sky's rest
      if (cloud?.visible) {
        const covered = siteViewerBus.isOpen || gameMenuBus.isOpen;
        if (xr?.active) {
          const r = covered ? null : aimRay();
          cloud.point(r ? cloud.pick(r.p0, r.p1, PICK_XR_DEG) : null);
        } else if (hoverMouse) {
          const r = covered || !hoverPointer || drag ? null : screenRay({ clientX: hoverPointer.x, clientY: hoverPointer.y } as MouseEvent);
          cloud.point(r ? cloud.pick(r.p0, r.p1, pickDegAt(PICK_HOVER_PX)) : null);
        }
      }
      cloud?.update(dt);
      // ⚑ S101 — the room goes once the sky is on its way (see `enterClose`).
      if (closeRoomPending && cloud && cloud.open >= 0.45) {
        for (const id of closeRoomPending) {
          const e = app.root.findByName(id);
          if (e instanceof pc.Entity) e.enabled = false;
        }
        closeRoomPending = null;
        // (S380: R3-109's dark machine in the sky is retired; Daniel's CRT arrives in the row with the panels)
      }
      if (!os.setup?.open) spine?.update(dt);
      paintLookPad();   // ⚑ S357kt — the look pad shows only where it can be used
      // ⚑ S204 — a held look key turns the view smoothly, after the tap's own step (0.22 s in)
      if (heldLook.size && !camMove && !os.paused && !gameMenuBus.isOpen) {
        for (const [l, t] of heldLook) {
          heldLook.set(l, t + dt);
          if (t < 0.22) continue;
          if (l === 'l') camYaw += LOOK_YAW_RATE * dt;
          else if (l === 'r') camYaw -= LOOK_YAW_RATE * dt;
          else if (l === 'u') camPitch = Math.min(DRAG_PITCH_MAX, camPitch + LOOK_PITCH_RATE * dt);
          else camPitch = Math.max(-DRAG_PITCH_MAX, camPitch - LOOK_PITCH_RATE * dt);
        }
      }
      // ⚑ S357kt — the look stick turns the view toward the thumb, after the tap's own step (0.22 s in, as a key)
      if (stick.on && !stick.game && !camMove && !os.paused && !gameMenuBus.isOpen) {
        stick.t += dt;
        if (stick.t >= 0.22) {
          camYaw -= stick.x * LOOK_YAW_RATE * dt;
          camPitch = Math.max(-DRAG_PITCH_MAX, Math.min(DRAG_PITCH_MAX, camPitch - stick.y * LOOK_PITCH_RATE * dt));
        }
      }

      call?.tick(dt);

      // R28-1 movement prototype: the blink timer + marker visibility. The
      // cut happens at the BOTTOM of the 'out' fade (screen is fully black),
      // never mid-fade — no smooth travel, ever.
      if (blinkPhase === 'out') {
        blinkT += dt;
        const k = Math.min(1, blinkT / blinkOutSeconds);
        if (!xr?.active && !blinkPlain) viewMorph.set(k / 0.8, false);
        if (k >= 1) {
          if (blinkTargetNode) performSeatCut(blinkTargetNode);
          blinkTargetNode = null;
          if (blinkAction) { const a = blinkAction; blinkAction = null; a(); }
          blinkPhase = 'in';
          blinkT = 0;
        }
      } else if (blinkPhase === 'in') {
        blinkT += dt;
        const k = Math.min(1, blinkT / blinkInSeconds);
        if (!xr?.active && !blinkPlain) viewMorph.set((1 - k) / 0.8, true);
        if (k >= 1) {
          blinkPhase = null;
          if (!xr?.active && !blinkPlain) viewMorph.hide();
        }
      }
      if (cluster && movementNodes) {
        const busy = scriptedBusy() || blinkPhase !== null;
        movementNodes.refresh(cluster.era, seatYaw, busy);
        if (!moveHintShown && !moveHintDismissed && !busy && moveHint) {
          if (movementNodes.available(cluster.era, seatYaw).length > 0) {
            moveHintShown = true;
            moveHintT = 0;
            moveHint.style.opacity = '1';
            moveHint.style.pointerEvents = 'auto';
          }
        }
        // it teaches once and leaves — see moveHintT's note
        if (moveHintT >= 0) {
          moveHintT += dt;
          if (moveHintT >= HINT_SECONDS) { moveHintT = -1; dismissMoveHint(); }
        }
      }

      // R28-2a: the active side-message's prop emphasis (data-driven; replaces
      // the R28-0c item-10 hardwired floppy lift — same visual mechanism).
      setPropEmphasis(os.guide?.activeEmphasis ?? null);
      breatheEmphasis(dt);
      // R28-2c: kept-item marks (persistent, player-authored — see above)
      syncBelongingsMarks();

      // R28-2b: the tape system's own clock (a tape playing back IS a clock,
      // unlike the guide thread's pure condition polling) — os.paused freezes
      // it exactly like it freezes everything else (Esc/pause law).
      syncKitLoop();
      // ⚑ S473 (UiB job 44 Part D item 3) — the 2003 webcam's LED: lit only while the accountability alert is up, dark before and after.
      //   A drawn light on a prop (data/room/reinterp_deltas.json webcam2003Led); the piece never asks for a camera.
      {
        const led = room.props.get('webcam2003Led')?.entity;
        if (led && (cluster?.era ?? os.era) === 'e2') { const on = !!os.accountability?.alerting; if (led.enabled !== on) led.enabled = on; }
      }
      if (tapes) {
        tapes.update(dt, os.paused);
        syncTapeAudio();
        // ⚑ S86: a tape that runs to its end now GOES HOME on its own (see
        // tapes.ts), and that is a prop change nobody clicked — so the shelf/
        // slot pair has to be re-synced from the loop, not only from the tap.
        // Cheap: syncTapeProps only toggles three `.enabled` flags.
        if (tapes.inserted !== tapesLastInserted) {
          tapesLastInserted = tapes.inserted;
          syncTapeProps();
        }
        tapeAudio?.setGamePaused(os.paused);
        // ⚑ S109 — the room bed on the same frame clock, and under the same two
        //   laws: the mute button and Esc/pause. Audio behind the menu does not
        //   keep playing silently; it stops. ("The frame never plays.")
        // ⚑ S448 (UiB job 43 Part B, item 1) — one sound at a time: a film or a track playing in the site viewer holds the bed
        //   (at the Close, its song) where it is; when it stops, ends or is paused, the bed plays on from that second
        roomBed.setHeld(!!viewerAudio.playing() || viewerFilm.state() === 'playing' || viewerFilm.state() === 'loading');
        roomBed.setGamePaused(os.paused);
        roomBed.update(dt);
        if (morphLayer && morphLayerFade > 0 && !os.paused) {
          morphLayerFade = Math.max(0, morphLayerFade - dt);
          morphLayer.volume = morphLayerFadeFrom * (morphLayerFade / morphLayerFadeTotal);
          if (morphLayerFade === 0) stopMorphLayer(0);
        }
        if (morphLayer && morphLayer.ended) { morphLayer = null; morphLayerName = null; }
        if (tapeCaption) {
          const cap = tapes.activeCaption;
          // ⚑ S89 — TAPE IDENTITY. No tape playing (nothing to caption) and the
          // pointer is over/holding a shelf tape: name it, so "which one is
          // this" is answered before a press commits to playing it, not after.
          // S152 — the sentence line: whatever the look rests on, named; the
          //   S89 tape preview folds into it (a press-preview on touch still works)
          const r = aimRay();
          // ⚑ S448 (UiB job 43 Part B, item 6; his headset run of 28 Nov, with the Lexicon open at the Close: "it's showing me click
          //   areas of the panels behind it") — the window took every press already, but the ray went on through it: the panel
          //   behind was framed (S406's hover) and named. While a window is up (a site, the Lexicon, the machine's page) it is all
          //   the ray can be on: nothing behind it is framed, named or ended on.
          const covered = siteViewerBus.isOpen;
          if (!r || closeStage === 'message' || covered) cloud?.setFocus(null);   // S406 / H1: no aim, no panel framed
          aimName = r && !covered ? aimNameUnderRay(r) : null;
          if (covered) { aimAt = null; aimTagAt = null; aimPick = false; }
          const hoverText = aimName ?? (!cap && !tapes.inserted && hoveredTapeId
            ? `◈ ${tapes.def(hoveredTapeId).shelfLabel}` : null);
          if (cueT > 0) cueT -= dt; else cueText = null;
          // the tape's words first; then a sound's name while it is fresh; then what the look rests on
          // (S401: the corner's practice line went with the corner)
          const text = cap ?? (cueT > 0 ? cueText : null) ?? hoverText;
          canvasEl.style.cursor = aimName && !xr?.active && motionState !== 'live' ? 'pointer' : 'default';
          tapeCaption.textContent = text ?? '';
          tapeCaption.style.opacity = text ? '1' : '0';
        }
        if (tapeMuteBtn) {
          const show = !!tapes.inserted;
          tapeMuteBtn.style.opacity = show ? '1' : '0';
          tapeMuteBtn.style.pointerEvents = show ? 'auto' : 'none';
        }
      }
      // R28-2d-iv: the NetVision Player's audio slot — same bus, same
      // Esc/pause law (the tapes block above already re-asserts
      // setGamePaused every frame the bus exists; this only needs the sync).
      syncNetvisionAudio();

      // gaze-dwell: only once the cluster has been revealed (the E1 dark-
      // surround law), never under a ?facet= override, and only for facets the
      // era's table marks promotable (tier hero|set — fog stays unresolved)
      if (niche && cluster && !options.facet && cluster.state !== 'sealed' && !options.close) {
        const table = cluster.eraTable();
        const gz = table?.pull.gaze;
        if (table && gz && table.default !== 'all') {
          const fwd = camera.forward;
          let best: FacetState | null = null;
          let bestDot = COS_GAZE;
          for (const s of niche.stations) {
            gazeDir.sub2(s.pos, camPos).normalize();
            const d = gazeDir.dot(fwd);
            if (d > bestDot) { bestDot = d; best = s.facet; }
          }
          const entry = best ? table.facets[best] : undefined;
          if (best && entry && (entry.tier === 'hero' || entry.tier === 'set') && best !== table.default) {
            dwellMs = dwellFacet === best ? dwellMs + dt * 1000 : dt * 1000;
            dwellFacet = best;
            if (dwellMs >= gz.dwellMs && gazeFg !== best) {
              niche.setFacet(best);
              gazeFg = best;
              // ⚑ S226 (his, cadence study Q12: "make it need a press"; and his rule of the day: no beat is triggered by
              //   a look) — a look no longer writes the record. The station still answers the gaze with its light (it
              //   recedes, never latches); `niche:dwell:<facet>` was read by nothing, and a pressed version waits for a
              //   reason to exist.
            }
          } else if (dwellMs > 0 && gz.decay) {
            dwellMs -= dt * 1000;
            if (dwellMs <= 0) {
              dwellMs = 0;
              dwellFacet = null;
              if (gazeFg) { niche.setFacet(table.default as FacetState); gazeFg = null; } // recedes; never latched
            }
          }
        }
      }
    }

    const nowBack = isBackYaw();
    os.screenFacing = !nowBack;   // S226 — the desktop's corner lines wait while she is turned away
    // ⚑ S475 (UiB job 44 Part D item 6; RESEARCH_MOODBOARDS_1997_2003 §7 item 6; planned 13 Jun, E1L §6.5, never built) — THE POSTER
    //   CONVERSION: once the pledge has been answered (signed or set aside: the kit's last act), the band poster on his wall becomes the
    //   programme's pledge card, while his back is turned (the room changes in the story's order, never in view; nothing waits on it).
    //   1997 only: 2003's morph takes the wall's posters away.
    if (!posterTurned && nowBack && (cluster?.era ?? os.era) === 'e1'
      && (ledger.records.includes('pledge-signed') || ledger.records.includes('pledge-declined'))) turnPoster();
    if (nowBack !== facingBack) {
      facingBack = nowBack;
      if (facingBack && options.reinterp !== true) os.markWitnessSeen(); // turning around answers the nudge (S401: not in the visit — no look starts a beat)
      onCrossed(facingBack);
    }

    /**
     * ⚑ S144 — THE WITNESS PULSE (docs/reinterp/THE_RECORD_PLAN_2026-09-15.md §3F). ⚑ S401 (UiB job 29 D1/D2) — the
     * wall and its stamp are gone (his round 2: "If we removed the panel in the back, we must remove those sounds"):
     * the pulse is silent now, and what it lights is the person's file on each era's screen (os.ts `drawFileItem`).
     */
    witnessPulse.tick(dt);
    if (devices && cluster) {
      const size = witnessPulse.countFor(cluster.era);
      for (const f of devices.tick(dt, cluster.era, deviceHas(cluster.era, size), size)) {
        ledger.games.push({ id: f.id, era: f.era as 'e1' | 'e2' | 'e3' | 'e4', witness: f.witness });
        os.wayBack(f.era);   // S207 — a game the programme made ends by pointing back to the programme
      }
    }
    // S146 — a filing is the piece moving: the helper's stillness clock restarts on it
    if (witnessPulse.k() > 0.98) helper?.activity();
    // cold creep: pulse the witness side into the edges while it goes unseen (S401: the old build only)
    if (coldCreep && os.hasUnseenWitness && !facingBack) {
      coldPhase += dt;
      if (coldPhase >= 8) os.hasUnseenWitness = false;
      const pulse = 0.55 + 0.25 * Math.sin(coldPhase * 2.0); // 0.30–0.80, clearly felt
      coldCreep.style.opacity = pulse.toFixed(3);
      // R3-33 (S151): the turn control itself glows while the wall holds
      // something unseen — the same breath as the creep, on the button
      const k = (0.5 + 0.5 * Math.sin(coldPhase * 2.0)) * 14;
      flipBtn.style.boxShadow = `0 0 ${k.toFixed(1)}px ${(k / 3).toFixed(1)}px currentColor`;
    } else {
      coldPhase = 0;
      if (coldCreep) coldCreep.style.opacity = '0';
      if (flipBtn.style.boxShadow) flipBtn.style.boxShadow = '';
    }

    if (options.reinterp && reducedMotion()) { glitchT = 0; }
    if (glitchT > 0) {
      glitchT = Math.max(0, glitchT - dt);
      const k = glitchT / Math.max(glitchDur, 0.001);
      glitch.style.opacity = (0.82 * k).toFixed(3);
      glitch.style.transform = `translateY(${(Math.sin(glitchT * 60) * 1.5 * k).toFixed(2)}px)`;
    } else if (glitch.style.opacity !== '0') {
      glitch.style.opacity = '0';
      glitch.style.transform = 'translateY(0)';
    }

    // S1.0: the hint alone carries the beat (Sérgio: no blur needed)
    if (!options.close && os.isOff !== offShown) {
      offShown = os.isOff;
      offHint.style.opacity = offShown ? '1' : '0';
    }

    if (os.setup?.open) {
      os.setup.requestDeviceLook = motionState === 'asking' || motionState === 'live' ? null : requestMotion;
      os.setup.deviceLookAvailable = !xr?.active && motionState !== 'unsupported' && motionState !== 'live';
      if (motionBtn) motionBtn.style.display = 'none';
      os.setup.tableMatchAvailable = !!xr?.active;   // S407 (E2): Match my table, before the room
      os.setup.requestTableMatch = () => xrLayer?.matchTable();
      os.setup.setHeadsetLook(xr?.active ? { controller: !!xrInput?.controllerIn() } : null);   // S467: the headset's own How to look
    }
    os.update(dt);
    if (os.e4) e4Room?.setScreenData({ number: os.e4.browser.currentClinicNumber,
        articles: os.e4.browser.roomArticleCount, clipTime: os.e4.browser.roomClipTime,
        takeover: os.e4.browser.roomClipTakeover, viewers: os.e4.ball.viewerCount });
    e4Room?.update(dt, os.era === 'e4');
    /**
     * ⚑ S398 (job 29 A6, his "okay") — 2026's light: the lamp in Maya's room fades through the assistant's conversation
     * (cluster.ts E4_DUSK), a step at each of its beats, eased so it is felt before it is noticed (a fifth of the way in
     * about five seconds); by the visor (`tryon`) the screen is her room's only light. Anywhere but 2026 it is undone.
     */
    {
      let target = 0;
      if (cluster?.era === 'e4') for (const [beat, k] of E4_DUSK_STEPS) if (e4Has(beat)) target = Math.max(target, k);
      const step = dt * E4_DUSK_RATE;
      e4Dusk += Math.max(-step, Math.min(step, target - e4Dusk));
      if (cluster?.era !== 'e4') e4Dusk = 0;
      setE4Dusk(e4Dusk);
    }
    /**
     * ⚑ S414 (job 33 Part C; 26-21) — the studio's pale light: Shepherd's session asks (studioLight.ts), the room recedes into it
     * — the fog comes in from the walls to just past the desk, the screens in front of her stay sharp — and when her friends
     * remove Second Thoughts it drains and her room comes back. A uniform change only (the fog is compiled in at load): no
     * recompile, no upload, no draw call. Anywhere but 2026 it is parked.
     */
    {
      const want = cluster?.era === 'e4' && options.reinterp === true ? studioLightWant() : 0;
      if (want !== studioK) {
        studioK = want > studioK ? Math.min(want, studioK + dt / STUDIO_FOG.inSeconds) : Math.max(want, studioK - dt / STUDIO_FOG.outSeconds);
        const f = app.scene.fog;
        if (studioK <= 0) { f.start = STUDIO_FOG.park; f.end = STUDIO_FOG.park + 1; }
        else {
          const e = studioK * studioK * (3 - 2 * studioK);
          f.start = STUDIO_FOG.start0 + (STUDIO_FOG.start1 - STUDIO_FOG.start0) * e;
          f.end = STUDIO_FOG.end0 + (STUDIO_FOG.end1 - STUDIO_FOG.end0) * e;
          f.color.fromString(STUDIO_FOG.color);
        }
      }
    }
    helper?.tick(dt);
    syncRacketDemo(dt); // the room follows the pressed step, moving between poses (see its doc)
    // ⚑ S414 (26-18) — and in 2026 Daniel's screen is not in the room (P8 F1 switches it off): the OS canvas is the headset's glass
    //   there, and the glass uploads its own texture (era3Devices). Sending Daniel's copy too doubled every 1536 × 1152 upload
    //   while Shepherd's session ran on the glass; it is sent once he is back (`frontStale`)
    // ⚑ S437 (UiB job 41 B3) — and from 2016 on, Daniel's dark CRT is sent once, not on every change elsewhere on the canvas's
    //   owner (os.ts `paintKey`: the same dark picture is not sent again)
    if (os.dirty) {
      os.drawIfChanged();
      const key = os.paintKey;
      if (key !== null && key === frontSentKey) { /* the same dark picture: nothing to send */ }
      else if (os.era !== 'e4' || front.enabled) { frontTex.upload(); frontSentKey = key; }
      else { frontStale = true; frontSentKey = null; }
      monitorQuad.changed(); os.dirty = false;
    }   // S406 / H4: painted only when changed
    if (frontStale && (os.era !== 'e4' || front.enabled)) { frontTex.upload(); frontStale = false; frontSentKey = os.paintKey; }
    /**
     * ⚑ S106 — the record READS the era rather than being told it. Two
     * independent paths set the room's decade (the played `driveMorphSpace`
     * and the `?era=` review jump), and this project's own history says a
     * surface wired to one of two paths is a surface that is wrong on the
     * other. `setEra` early-returns when nothing moved, so this is a pointer
     * compare per frame and never a redraw.
     */
    if (witness && backTex) {
      witness.setEra(os.era);
      witness.update(dt);
      if (witness.dirty) { backTex.upload(); witness.dirty = false; }
    }
    // ⚑ the LIVE camera pose, every frame — so pressing the phone can lift it to
    //   the hand from wherever she is actually looking, without depending on a
    //   seat cut having happened first. The held pose is still computed ONCE, at
    //   the moment of pick-up, so the phone stays where it was raised.
    era3Devices?.noteSeat({ x: camPos.x, y: camPos.y, z: camPos.z, pitch: camPitch, yaw: camYaw });
    // ⚑ the RESTING prop hides while its screen is in the hand, so the object is
    //   never in two places at once. `performSeatCut` already did this for the
    //   seat path; the press path needs the same guard, and doing it here covers
    //   both without either having to know about the other.
    // ⚑ S174 / R4-16: in 2016 only — the one era the phone is lifted. Unguarded,
    //   this re-lit the resting handset every frame in every era, so no fold
    //   could ever take Vera's phone out of Room 2 (it stood on its dock at 2026
    //   and through the Close).
    if (era3Devices && cluster?.era === 'e3') {
      const restPhone = room?.props.get('w_phoneDevice');
      if (restPhone) restPhone.entity.enabled = !era3Devices.phoneInHand;
      carryPhoneBody(restPhone?.entity ?? null);
    } else if (heldPhoneBody) heldPhoneBody.enabled = false;
    era3Devices?.tick(dt); // Session 37: uploads each device screen once, the first dirty frame
    // ⚑ S390 — the teaching TVs: their triggers' clocks, the voices that make a playing TV pause itself (B2.3), the update
    //   that stops it (B2.4), and the programmes' music yielding while a tape is heard
    if (teachingTvs) {
      if (tvGeneration !== ledgerGeneration) { tvGeneration = ledgerGeneration; tvClock.kitReadAt = -1; tvClock.dadReadAt = -1; }
      tvClock.now += dt;
      if (tvClock.kitReadAt < 0 && ledger.records.includes('kit-read')) tvClock.kitReadAt = tvClock.now;
      if (tvClock.dadReadAt < 0 && os.e4?.browser.messenger.dadRead) tvClock.dadReadAt = tvClock.now;
      const q3 = os.era === 'e3' ? era3Devices?.debugQueue() : null;
      const b4 = os.era === 'e4' ? os.e4?.browser : null;
      const on = (v: boolean | undefined): string => (v ? '1' : '');
      const voices: Record<string, string> = {
        lamby: os.lambyGuide.active ? os.lambyGuide.view.text ?? '1' : '',
        toast: os.toastKey,
        conduct: on(!!camMove && camMove.conducted && !teachingTvs.momentRunning && camMoveSeq !== tvTurnSeq),   // ⚑ S435: not the set's own turn
        side: os.era === 'e1' ? os.guide?.activeText ?? '' : '',
        felt1997: on(os.era === 'e1' && (!!os.packet?.open || !!os.diary?.open)),
        chat1997: on(os.era === 'e1' && !!os.irc?.open),
        // ⚑ S407 (97-19) — 1997's set stays in 2003: 2003's own voices pause it and send it back (the arrival, Caleb, NetVision,
        //   the media player, his testimony's playback, the accountability modal)
        story2003: on(os.era === 'e2' && (!os.e2Arrived || !!os.caleb?.open || !!os.netvision?.open || !!os.mediaPlayer?.open
          || !!os.testimony?.playbackActive || !!os.accountability?.modal)),
        lambient: on(!!q3?.guideVoice), personal2016: on(!!q3?.personalQuiet),
        // ⚑ S431 (UiB job 39 C) — a lesson or another page of the platform opening: she continues, and the set she brought goes back
        page2016: q3?.pageKey ?? '',
        voice2026: on(!!b4?.guideVoice), toast2026: b4?.toastKey ?? '', felt2026: on(!!b4?.messenger.felt),
        // the site viewer (the menu's Lexicon and websites) starting a track or a film: one thing heard at a time
        viewer: viewerFilm.state() === 'playing' ? `film:${viewerFilm.file()}` : viewerAudio.playing() ?? ''
      };
      // ⚑ S445 (UiB job 42 Part E item 2) — HEDGE™ stays beside her screen until she closes it (teaching_tvs.json 2026 `stays`), but
      //   not under the headset or into the stream: the frame the headset comes to her face (Join in VR: it would stand over the
      //   session's glass) or her friends' stream opens (respite), it goes back to its shelf, paused where it was
      const respite = !!b4?.acts.respite, worn = os.era === 'e4' && !!os.e4?.worn;
      if ((respite && !tvRespite) || (worn && !tvWorn)) teachingTvs.homeStays();
      tvRespite = respite; tvWorn = worn;
      teachingTvs.update(dt, closeStage ? 'close' : os.era, voices, os.updateArmed);
      // ⚑ S424 — Lesson 2 waits for Heartwood's offer (after Lesson 1) to be answered or let go (graceQueueLite.lessonState)
      if (q3) q3.heartwoodSettled = teachingTvs.offerSettled('2016');
      // ⚑ S394 — Lamby's call and his later offer, in view (the card), from the guide's own view
      teachingTvs.guide(os.lambyGuide.view, os.lambyGuide.active);
      setFilmAudible(teachingTvs.audible);
    }
    setGameAudible(!!(devices && cluster && devices.held(cluster.era)));   // ⚑ S407 (97-9): a game in the hand is heard alone

    if (os.inDesktop) flipBtn.style.display = 'block';
  });

  /**
   * ⚑ S177 — THE HANDSET COMES WITH ITS SCREEN. Sérgio, 2026-09-26: "when it comes closer
   * to use, the 3D model just disappears." Lifting the phone moved only its lit plane to
   * the eyes and hid the resting prop (so the object is never in two places) — a glowing
   * rectangle with no phone around it. Now a copy of the resting body rides the plane:
   * its offset from the screen is measured once while both sit on the stand, and kept.
   */
  let heldPhoneBody: pc.Entity | null = null;
  const phoneBodyOffPos = new pc.Vec3();
  const phoneBodyOffRot = new pc.Quat();
  let phoneBodyOffReady = false;
  const carryQ = new pc.Quat();
  const carryV = new pc.Vec3();
  function carryPhoneBody(rest: pc.Entity | null): void {
    const scr = era3Devices?.phoneScreen;
    if (!rest || !scr || !era3Devices) return;
    const lift = era3Devices.phoneLift;
    if (!phoneBodyOffReady) {
      if (lift > 0) return;   // measure only while both are on the stand
      const inv = scr.getRotation().clone().invert();
      phoneBodyOffRot.mul2(inv, rest.getRotation());
      inv.transformVector(rest.getPosition().clone().sub(scr.getPosition()), phoneBodyOffPos);
      phoneBodyOffReady = true;
    }
    if (lift <= 0 && !era3Devices.phoneInHand) { if (heldPhoneBody) heldPhoneBody.enabled = false; return; }
    if (!heldPhoneBody) {
      heldPhoneBody = rest.clone() as pc.Entity;
      heldPhoneBody.name = 'w_phoneDevice-held';
      heldPhoneBody.forEach((n) => { const e = n as pc.Entity; if (e.render) e.render.batchGroupId = -1; });
      app.root.addChild(heldPhoneBody);
    }
    heldPhoneBody.enabled = true;
    const sr = scr.getRotation();
    heldPhoneBody.setRotation(carryQ.mul2(sr, phoneBodyOffRot));
    sr.transformVector(phoneBodyOffPos, carryV);
    heldPhoneBody.setPosition(carryV.add(scr.getPosition()));
  }

  // ── the E1 two-temperature rig (§2-E1) — TWO LIGHTS FIGHT FOR ONE ROOM ──
  // Warm = life (lamp + fill), cool = the system (moon window + monitor + the
  // cold rear). Target ~70% warm / 30% cool in the lit state. Every colour here
  // is the room's EXISTING approved hue (era1.json) — rebalanced, not invented.
  // O1 (pre-power) is the cool moon-wash alone; O2 lights the lamp and lets its
  // amber pool over-throw the WHOLE room (Quest: faked with range/falloff, no
  // shadows). Only in reinterp; the shipped flow keeps era1.json values.
  function setLight(id: string, intensity: number, range?: number): void {
    const e = app.root.findByName(`light-${id}`);
    if (e instanceof pc.Entity && e.light) {
      e.light.intensity = intensity;
      if (range !== undefined) e.light.range = range;
    }
  }
  /** the wake's one dial, k = 0 (the room as you find it: moonlight through
   *  the window, lamp cold, monitor dark) … 1 (the O2 lit state, unchanged
   *  from what shipped: the lamp owns the room, cool stays an accent). The
   *  two temperatures still FIGHT — this just decides how far each one has
   *  got. k = 1 is byte-identical to the old applyLightsOn() values. */
  function applyRoomLight(k: number): void {
    setLight('roomFill', 0.05 + k * 0.80);   // warm ambient fill (life)
    setLight('lamp', k * 2.9, 5.6);          // amber pool over-throwing wider than real
    setLight('screenGlow', k * 0.32);        // the monitor — the only true cold INTERIOR source
    setLight('moonlight', 0.42 - k * 0.28);  // the window: the only light before the switch
    setLight('witnessCold', 0.12 + k * 0.38); // the cold rear, dimmed so the front stays warm
  }
  function applyLightsOn(): void { // O2: the lit state
    applyRoomLight(1);
  }
  // NOTE (Session 34): per-era lighting from E2 on is NOT owned here — it is
  // data/room/cluster.json's `rigs` table, applied by cluster.ts's applyRig()
  // at the end of every morphToEra() call (clusterMorph.ts's own header is
  // explicit: "Lights are NOT morphed here — the cluster's era rigs own
  // them"). The S2R.0a daylight cue (2003 DAYLIGHT replacing E1's night/lamp
  // rig) is implemented THERE (the `e2` rig's `moonlight` target), not as a
  // parallel function here — an app.ts-side override would only be clobbered
  // moments later by applyRig(toEra, animate) inside cluster.morphToEra().

  /**
   * ⚑ EVERY ERA SHIFT LANDS HERE, and since S67 every one of them is a
   * RELOCATION: the piece lifts you out of the room, the room changes under
   * you, and it sets you down. See the block above RELOC_POSES for why that is
   * the piece's argument and not a camera flourish.
   *
   * What this replaced, for the record: E1→E2 did NOTHING at all (E1/E2 are
   * single-room eras, so `seatYaws().length > 1` was false and no camera move
   * fired), and E3→E4 was `dollyTo(270, 4.5, autoCam)` — a 4.5 s arc across
   * 8.8 m and 180° of yaw, i.e. a 3.67 m/s / 75 °/s peak against an 0.43 m/s /
   * 9.1 °/s envelope, under a comment that claimed it "rise[s] up over thirty
   * years of rooms", which a yaw dolly does not do. Both are now the same
   * three legs E2→E3 has flown since S61, whose numbers are untouched.
   */
  /**
   * ⚑⚑ S86 — THE ASCENT NOW BEGINS ON THE PRESS, AND THAT IS THE WHOLE BEAT.
   *
   * Sérgio, 2026-08-15: *"When we press update shouldn't we ascend? Doesn't
   * make sense to do it after the update is done, because that way we can see
   * the room updating as well in sync. So when we get down the computer should
   * say 'welcome back Daniel'."*
   *
   * WHAT IT WAS: `os.onEraShift` fired at the END of the restart, so the order
   * was install (7.5 s) → restart (2.2 s) → *then* rise/build/descend (21 s).
   * The room aged while the player was up there, but they had already watched
   * the machine finish and go dark; the update and the aging were two
   * sequential events, and the argument that they are the SAME event was
   * nowhere on screen.
   *
   * WHAT IT IS NOW, on one clock (u2, e1→e2, 7/7/7):
   *   t 0.0  I Agree → the rise starts, the changelog types on the monitor
   *          receding below you
   *   t 7.0  the rise lands at the hold pose; the space cascade begins — E1's
   *          lamp-lit night crossfading to 2003 daylight *while you watch*
   *   t 9.7  the ritual's own restart completes: `onEraShift` → the desktop
   *          becomes E2 and the monitor comes back up reading
   *          "Welcome back, Daniel." — from above, small, in a changed room
   *   t 14.0 the descent begins, toward that line
   *   t 21.0 you are in the chair and the machine is greeting you by the name
   *          it holds.
   *
   * The two halves are split so this can happen: `driveMorphSpace()` is the
   * ROOM's half (tapes, kept freeze, the cluster morph, the relocation legs)
   * and may run early; `driveMorph()` keeps owning the DESKTOP's half and is
   * still what `os.onEraShift` calls. `earlyRelocEra` is the handshake — when
   * the press already started the space, the restart must not start it again.
   *
   * ⚑ Nothing about the legs, the easing, the comfort envelope or the skip
   * changed: `beginRelocation`/`endRelocation` are untouched, so a drag during
   * the ascent still looks around (S85's offset) and a still tap still ends it.
   */
  let earlyRelocEra: EraKey | null = null;

  /**
   * ⚑ Which updates lift you on the press. u2 (e1→e2) is the ritual this
   * session's walkthrough actually plays and verifies — "cold boot to the
   * middle of Era 2." u3 plays on the same monitor and would take the same
   * code path, but E3/E4 are S87's fence this week and this session neither
   * enters nor tests them, so u3's timing is deliberately left on the OLD
   * path (morph starts at `onEraShift`, restart-end) rather than changed
   * unwatched. The shape is identical when someone verifies it in-scope;
   * add 'e3' back and delete this note.
   */
  const EARLY_ASCENT_ERAS: ReadonlySet<string> = new Set(['e2']);

  /** the press half: start the room's change and the camera's ride, now. */
  function beginEraRelocation(era: string): void {
    if (!cluster || !drivenMoves) return;
    if (!EARLY_ASCENT_ERAS.has(era)) return;
    if (earlyRelocEra) return;                          // one ascent per ritual
    if (!relocationFor(cluster.era, era as EraKey)) return; // no plan → old path
    earlyRelocEra = era as EraKey;
    driveMorphSpace(era as EraKey);
  }

  function driveMorph(era: EraKey): void {
    if (!cluster) return;
    if (earlyRelocEra === era) {
      // the press already lifted us and the room is already aging; all that is
      // left for the restart to do is the desktop, which os.ts has just done.
      earlyRelocEra = null;
      return;
    }
    earlyRelocEra = null;
    os.setDesktopEra(era);
    driveMorphSpace(era);
  }

  function driveMorphSpace(era: EraKey): void {
    if (!cluster) return;
    // R28-2b: every era shift resets the tape system BEFORE the morph removes
    // the physical props — an in-flight play is an abrupt stop (filed like
    // any other outcome, nothing hidden), and the shelf/slot entities return
    // to their "nothing inserted" baseline so a later debug jump back to E1
    // never finds a tape stuck invisible from a stale `.enabled` toggle.
    if (tapes) {
      tapes.handleEraShift();
      syncTapeProps();
      syncTapeAudio();
    }
    // R28-2c: re-assert the kept set before every morph (idempotent) — the
    // belongings beat's payoff plumbing. Kept props are frozen at their exact
    // r1/E1 fold through this and every later era shift; un-kept eligible
    // props age/retire exactly as reinterp_deltas.json already dictates.
    if (os.belongings) cluster.setKeptIds(os.belongings.kept);
    const fromEra = cluster.era; // read BEFORE morphToEra reassigns it
    era3Devices?.setEra(era); // Session 37: the three device screens, e3+ only
    // S2R.0a: cluster.morphToEra() below calls applyRig(era, animate), which
    // owns the E2 daylight cue (data/room/cluster.json's `e2` rig) in the
    // SAME morph beat as the room aging — see the note above applyLightsOn().
    const key = `${fromEra}-${era}`;
    const basePlan = drivenMoves ? relocationFor(fromEra, era) : undefined;
    const plan = basePlan ? withSlowFacing(key, relocationPlanFromHere(key, basePlan)) : undefined;   // S357bf
    // the space's half is scheduled around the camera's legs; passing the plan
    // (or an explicit null) keeps the two halves reading the SAME numbers.
    cluster.morphToEra(era, true, plan ?? null);
    // ⚑ S229 / W1-C13 — "the transition from 1997 to 2003 wasn't clear": the calendar turns the years and a
    //   counter names them, for the length of THIS cascade (the plan's own seconds, or the undriven 6.5 s)
    if (fromEra === 'e1' && era === 'e2') {
      if (plan) timePassing?.begin(plan.riseSeconds + (plan.morphDelaySeconds ?? 0), plan.cascadeSeconds ?? plan.buildSeconds);
      else timePassing?.begin(0, 6.5);
    }
    if (plan) {
      beginRelocation(key, plan);
    } else if (relocationFor(fromEra, era)) {
      // ?descent=0: whatever opts out of the entrance opts out of this too.
      // The room still ages; you are simply already in the destination seat
      // when it does, which is the pre-S61 grammar.
      seatCut(relocationFor(fromEra, era)?.seat ?? cluster.homeYaw);
      if (fromEra === 'e2' && era === 'e3') era3Devices?.beginArrival();
    } else if (seatYaws().length > 1 && seatYaw !== cluster.homeYaw) {
      dollyTo(cluster.homeYaw, 2.4, false); // era jumps re-seat at the lead room
    }
    // Every undriven arrival starts the shell, including non-adjacent review arrivals.
    // A real flight owns its later start in endRelocation. beginSession is idempotent.
    if (!plan && era === 'e4') os.e4?.beginSession(3.0);
  }

  /** the Close: the room goes dark and gives way to the constellation —
   *  shared by the ?close=1 review param and the debug panel's button */
  /** ⚑ S101 — the room is NOT switched off on the same frame any more; see
   *  `enterClose`. These are the ids waiting to go, and the cloud's own opening
   *  is the clock. */
  let closeRoomPending: string[] | null = null;
  /** everything the Close switches off (and `leaveClose` switches back on) */
  const CLOSE_ROOM_ENTITIES = [
    'era1-room',
    'fluid-niche',
    'cluster-shell',
    'ceiling-witness',
    'desktop-screen',
    'witness-screen',
    'movement-nodes',
    'era3-device-workstation',
    'era3-device-tablet',
    'era3-device-phone',
    // ⚑ AND ERA 4's TWO SURFACES (S101). They were missing, and the laptop's
    //   lid is enabled for the whole of `e4` — so the era that ACTUALLY
    //   reaches this function left a lit screen plane hanging in the
    //   constellation after the room around it had gone. The visor's
    //   per-frame gate already switches it off at the hand-off; naming it
    //   here too means the Close does not depend on that gate still running.
    'era3-device-laptop',
    'era4-visor',
    // ⚑ 2026-09-12: and the docked monitor. Added in S126, never added here;
    //   Sérgio saw the browser floating in the constellation.
    'era3-device-monitor'
  ];

  /**
   * ⚑ THE BUILDING GOES WHILE SHE IS IN THE COMMONS (2026-09-12). Sérgio: the
   * VR "should be in Virtual space, that breaks with reality." So when the
   * world comes on, every entity that is the room — the three rooms' shell,
   * the ceiling, the device screens she was reading — is switched off, and the
   * sky goes to the hall's; when the update fails and the device stops, they
   * come back exactly as they were. The visor stays (it is on her face) and
   * the stream stays (it is the hall's screen). Same list the Close uses,
   * kept in one place.
   */
  const ROOM_ENTITIES = [
    'era1-room', 'fluid-niche', 'cluster-shell', 'ceiling-witness',
    'desktop-screen', 'witness-screen',
    'era3-device-workstation', 'era3-device-tablet', 'era3-device-phone',
    'era3-device-laptop', 'era3-device-monitor'
  ];   // ⚑ not 'movement-nodes': the hall has its own markers (nodes.json `commons`)
  let roomClearColor: pc.Color | null = null;
  /** ⚑ S174 / R4-16 — what each room entity WAS when the hall came on. The
   *  comment above always promised "exactly as they were"; the code set every
   *  one to `true` on the way back, which re-lit Room 2's two screens (Vera's
   *  "Welcome back" sign-in and her phone) that 2026's `setEra` had switched
   *  off — and they then hung lit over the building through the whole Close.
   *  Sérgio saw it in the exhibition stills. */
  const roomEntitiesWere = new Map<string, boolean>();
  /** ⚑ S227 — the Commons' one spot (nodes.json) and how far toward Junie she arrives facing */
  const COMMONS_SPOT = 'commons-spot';
  const COMMONS_ARRIVE_OFF = 0;   // ⚑ S293 — the stream: she arrives facing the floor and TransJesus (no greeting to turn from)
  /**
   * ⚑ S227 — HIS Q8: "not a conducted turn — a prompt… so the person doesn't get startled." The turn to the
   * stage happens only on her press of the room's call (ball.ts). From wherever she is actually looking (the
   * drag folded in), to the spot's authored facing, a plain tween under the comfort law: smoothstep peaks at
   * 1.5× its mean, so 20° in 3.6 s is 8.3 °/s against the 9.1 °/s envelope, and a larger turn takes longer.
   * In a headset the same destination is presented through the pixel dissolve; the head stays free.
   * (⚑ S453 — not reached in the visit: 2026's `onTurnTo` below returns at once, S359's "Show me" brings the view to him.)
   */
  /**
   * ⚑ S356 — GENERALISED (UiB job 11 Part C): a turn to a named target and back — 'backstage' is the spot's facing
   * turned round (the host's operator view stands behind her), 'stage' is the spot's own facing. A half-turn under
   * the comfort envelope would take half a minute, and a headset must never be rotated smoothly, so it is a BLINK:
   * the view fades, the facing is cut at the bottom, the view comes back (the seat-jump grammar; in a headset the
   * comfort layer's dissolve). `atCut` runs at that bottom, while nothing is visible — the stage changes then.
   */
  /**
   * ⚑ S359 / H20 (his D1: "please don't move around") — and now NO turn at all: "Show me" brings the host's operator
   * view to HIM (commonsWorld.ts WORLD.backstage hangs in front of the desk seat while it is shown) and "Back" takes it
   * away; the stage changes (`atCut`) at once, round the view he is reading. The turn below is kept for nothing but a
   * review route that asks for it outside 2026.
   */
  onTurnTo((target, atCut) => {
    if (plainCutEra || (cluster?.era ?? os.era) === 'e4') { atCut?.(); return; }
    const node = movementNodes?.find(COMMONS_SPOT);
    if (!node?.pose) { atCut?.(); return; }
    const to = { ...node.pose, yaw: node.pose.yaw + (target === 'backstage' ? 180 : 0) };
    const land = (): void => {
      camPos.set(to.x, to.y, to.z);
      camPitch = to.pitch;
      camYaw = to.yaw;
      authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
      authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
      camMove = null;
      tween = null;
      clearLookOffset();
      atCut?.();
    };
    // a blink already running (only a review jump can ask twice that fast): the facing is cut at once, under it,
    // and a turn still waiting for that blink's bottom is dropped — the later ask wins
    if (blinkPhase !== null) { blinkAction = null; land(); return; }
    blinkAction = land;
    startBlink(to, BLINK_OUT_SECONDS * 1.6, BLINK_IN_SECONDS * 1.8);
  });
  onCommonsRoom((hidden) => {
    for (const id of ROOM_ENTITIES) {
      const e = app.root.findByName(id);
      if (!(e instanceof pc.Entity)) continue;
      if (hidden) { roomEntitiesWere.set(id, e.enabled); e.enabled = false; }
      else e.enabled = roomEntitiesWere.get(id) ?? true;
    }
    if (!hidden) roomEntitiesWere.clear();
    // ⚑ S369 (UiB job 16 Part B — "draw calls: 79 at one stream moment") — the room's batch is baked from what is visible, and the
    //   room's entities are off while the Commons world is up: a rebake in that time (a guide emphasis changing, a morph settling)
    //   left every prop of Maya's room unbatched, so the ball's intrusions, which bring her back to her room, drew it prop by prop
    //   (77–79 draw calls against the desk's 34). Coming back, the room is baked again.
    if (!hidden) cluster?.rebake();
    // ⚑ the hall's markers on, the rooms' off — and leaving the world puts her
    //   back in Maya's seat, wherever in the hall she had blinked to
    movementNodes?.setCommons(hidden);
    // ⚑ S359 / H20 (his D1, 10 Nov: "keep the seat") — the hall comes to the desk seat: no cut to the spot, no marker
    //   offered in the hall (its one node would be a floor disc 0.6 m ahead), and leaving it changes nothing
    movementNodes?.setOnly(hidden ? '-none-' : null);
    if (!hidden && seatNodeId && seatNodeId.startsWith('commons-')) performSeatCut('r3-desk');
    /**
     * ⚑ S227 — TAKEN THERE (R28 amendment 1 as revised 2026-10-10, "take the viewer there"; his answers to
     * COMMONS_STREAMLINE_2026-10-10.md §8, Q1: "the cut to one spot is inside it"). The hall cuts in on the
     * glass's first full flash and she is cut with it to the one spot, the front of the crowd: no marker, no
     * look-and-go. She arrives facing Junie, who greets her — 20° left of the stage — and the room's call turns
     * her the rest of the way on her press (`onTurnToStage` below). In a headset the head is the camera: the
     * cut lands her facing the stage and the turn is hers.
     */
    if (hidden) {
      // the desk seat, facing the stage; on the computer the eyes come level (the spot's pitch): a look, not a move
      if (seatNodeId !== 'r3-desk') performSeatCut('r3-desk');
      camPitch = movementNodes?.find(COMMONS_SPOT)?.pose?.pitch ?? camPitch;
      camYaw += COMMONS_ARRIVE_OFF;
      authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
    }
    if (camera.camera) {
      if (hidden) { roomClearColor = camera.camera.clearColor.clone(); camera.camera.clearColor = new pc.Color().fromString(WORLD_SKY); }
      else if (roomClearColor) camera.camera.clearColor = roomClearColor;
    }
  });

  /**
   * ⚑ THE CLOSE IS A JOURNEY NOW, NOT A CUT (2026-09-12). Sérgio, after his
   * first sit-through of a deployed build in weeks: *"the close must be so so
   * much slower, because we should be travelled back to Daniel's room and
   * pointed to the stars on the ceiling and through that morph into the panels
   * of the cyclorama that explain the experience."* Until now `enterClose` did
   * `camPos.set(EYE)` — a teleport from Maya's seat to Daniel's on one frame,
   * pitch 6, and the constellation cut in around the player. The stars were up
   * there for the whole piece (S101) and the ending never once looked at them.
   *
   * Four legs, each a conducted camera move, each timed to the comfort law
   * (0.43 m/s, 9.1 °/s — smootherstep's PEAK is 1.875× the mean, so the
   * durations below are set against the peak, not the average):
   *   travel  · from wherever she is back to Daniel's seat, over the partition
   *             (~5 m of arc in 24 s), the room still lit — she is leaving it
   *   lookUp  · the eyes rise 72° to the ceiling over 16 s, the room still lit
   *   hold    · the rig goes to `close` — the lights out, the stickers the only
   *             thing left lit — and four seconds on the stars, as in 1997
   *   open    · the constellation opens out of that patch (openSeconds is the
   *             clock) while the gaze comes back down into the sky it makes
   * The review route (`?close=1`, the panel's button) begins at Daniel's seat
   * already, so `travel` is skipped when there is nowhere to travel from.
   */
  /**
   * ⚑ AND SLOWER, AND SMOOTHER, AND WITH A WAY OUT (2026-09-12, Phase D).
   * Sérgio, on the journey above: *"The stars cannot go down while you are
   * still playing; it has to be with the glitch, and it has to be much slower…
   * the light transition from the room to the dark and then blue should be
   * smoother… Love the slow turning around."* So:
   *   lead    · nothing moves for CLOSE_LEAD_SECONDS — the device has just
   *             stopped, the room is back, the laptop reads the title. She is
   *             given the beat to read it before she is taken anywhere.
   *   hold    · the `close` rig is no longer a snap: it CROSSFADES over
   *             CLOSE_LIGHTS_SECONDS (night falling on Daniel's room while she
   *             looks at the ceiling), then the stars alone for the rest.
   *   open    · the sky LERPS from the room's dark to the constellation's
   *             night-blue over the whole opening (see `skyLerp`), and the
   *             cloud's own `openSeconds` is 14 to match.
   *   settled · the gaze is down, the panels are round her; then the eye
   *             is taken to Daniel's CRT in the row (S378 the computer panel;
   *             S380 the CRT itself, `closeCrt.ts`) and a press opens its page.
   * The Close is entered from the glitch now (`E4Shell.finishHandOff`), not
   * from a press on the laptop.
   */
  /**
   * ⚑ S163 / C-01 — THE FLIGHT GOES LEFT, AND THE MORPH IS SEEN COMING DOWN.
   * Sérgio (2026-09-20): "why does the camera go to the right and then to the
   * left? it should go to the LEFT so we can see the other rooms as we voyage to
   * Daniel's seat — that way, as the Close is morphing with the space, we arrive
   * and still see part of it coming down on us." The old travel turned the
   * shortest way (east, then north) and faced a wall the whole crossing; the
   * night and the constellation came only after the eyes had gone up. Now:
   *   sweep   · ONE leg from her seat to Daniel's, rising over the partition and
   *             turning LEFT the long way (through east and north to WEST, the
   *             way she is travelling) so Rooms 1 and 2 are ahead of her for the
   *             second half — 210° in CLOSE_SWEEP_SECONDS, at the law's peak.
   *             ⚑ W1-G1 (2026-10-08) — NO LONGER: the crossing keeps her bearing (see `advanceClose`).
   *             ⚑ S452 (2 Dec) — at the normal motion setting she turns as she rises and flies forward (`closeWayPose`).
   *             ⚑ S452c (2 Dec) — and that turn goes RIGHT, over her bed: his "Why is it turning to the wall on the left side
   *             instead of looking to the right side where there is the bed... like wouldnt that me more pleasing than to be forced
   *             to look at a wall?", and to "turn right, over her bed?": "Yes, turn right" (`startCloseWay`).
   *             CLOSE_MORPH_LEAD seconds before she lands, night falls (the
   *             `close` rig), the score comes in, and the constellation opens out
   *             of the ceiling over Daniel's seat: the room dissolves under it
   *             while she is still coming down into it.
   *   lookUp  · at the seat, facing west: the eyes rise to the stars and the
   *             head comes round to the desk (yaw 90 → 0) in one move.
   *   hold    · the stars, already night.
   *   open    · the gaze comes down into the sky the constellation made.
   *   settled · the monitor — standing back in the sky since the room went
   *             (C-02, R3-109) — lights; the gaze comes down to it.
   * The review route (`?close=1`) starts at Daniel's seat, so it keeps the old
   * order: lookUp, night on the stars, then the opening.
   */
  /** ⚑ S422 — `descend`: the stars come down from the ceiling and settle round him (C-2), before the cards */
  type CloseStage = 'lead' | 'turn' | 'travel' | 'line' | 'lookUp' | 'hold' | 'descend' | 'message' | 'open' | 'settled' | null;
  /** ⚑ S451 — how near a star the pointer must come to point at it: a mouse's 12 px, a finger's 24 px (on the screen, as degrees of
   *  the camera's view), a controller's ray 1.6° (its hand shakes a little) */
  const PICK_HOVER_PX = 12, PICK_TAP_PX = 24, PICK_XR_DEG = 1.6;
  const pickDegAt = (px: number): number => px * (camera.camera?.fov ?? 42) / Math.max(1, canvasEl.clientHeight);
  /** ⚑ S450 — no frame plate up in the headset (pointCloud `setNoteShield`): one shared empty list */
  const NO_PLATES: { c: pc.Vec3; r: pc.Vec3; u: pc.Vec3; n: pc.Vec3; hw: number; hh: number }[] = [];
  /** ⚑ S209 / P7-48 — THE CLOSE'S MESSAGE (data/strings/close_message.json): with the eyes on the stars and before
   *  the panels open, a few plain cards in the frame's voice — what SOGICE is, that it persists, that the law did not
   *  come, and his last line. Each holds CLOSE_CARD_SECONDS or until a press; the frame never plays. */
  let closeCard = -1;
  const CLOSE_CARD_SECONDS = 9;
  const closeMsgEl = document.createElement('div');
  // ⚑ S376 (UiB job 19 B; his ruling on Part A, 12 Nov: "the Close's cards bigger") — a third of the frame wide and
  //   11 px glyphs at 1280 × 720 was a footnote in a big black sky: the card is now about two thirds of the frame and its
  //   type 30 px on a computer (scaled down with the window, never under 20 px on a phone). Same voice, same words.
  Object.assign(closeMsgEl.style, {
    position: 'fixed', left: '50%', top: '42%', transform: 'translate(-50%, -50%)', zIndex: '12',
    // ⚑ S446b — on an opaque ground (FRAME.card, the glass's own colour): the cloud's labels hang where the gaze is during the
    //   cards now, and through the 0.78 glass they read behind the card's own words (after-f 02_first_card, computer and phone)
    background: FRAME.card, color: FRAME.bright, border: `1px solid ${FRAME.edge}`,
    font: 'clamp(20px, 2.4vw, 30px)/1.5 monospace', padding: '0.9em 1.15em', borderRadius: '4px',
    width: 'min(880px, 88vw)', boxSizing: 'border-box', textAlign: 'left',
    opacity: '0', pointerEvents: 'none', transition: 'opacity 0.6s'
  } as CSSStyleDeclaration);
  document.body.appendChild(closeMsgEl);
  function showCloseCard(i: number): void {
    closeCard = i; closeHoldT = 0;
    const c = closeMessage.cards[i] as { text: string; by?: string };
    closeMsgEl.replaceChildren();
    const p = document.createElement('div'); p.textContent = c.text; closeMsgEl.appendChild(p);
    if (c.by) { const b = document.createElement('div'); b.textContent = c.by; b.style.color = FRAME.dim; b.style.marginTop = '0.4em'; b.style.fontSize = '0.8em'; closeMsgEl.appendChild(b); }
    // ⚑ S409 (his rewrite of 21 Nov, T99) — every card ends "press to continue", the last too: the sources note after
    //   the cards was cut (its text kept in close_message.json's _docS409); the sources stay in the menu, under Credits
    const f = document.createElement('div');
    f.textContent = closeMessage.continue;
    Object.assign(f.style, { color: FRAME.faint, marginTop: '0.8em', fontSize: 'max(14px, 0.62em)' });
    closeMsgEl.appendChild(f);
    closeMsgEl.style.opacity = xr?.active ? '0' : '1';   // the headset has its own card (below); the page's is for the computer
    // ⚑ S361 / H50 — the headset reads it on its own card in front of the eyes (the helper's plate held two lines and
    //   the helper redrew it every frame: in his headset the cards never showed — "where are the message parts?")
    // ⚑ S422 — only in a headset: on a screen the plate was always hung too, at eye height under a gaze raised 72° to the
    //   stickers, so it was never seen; with the gaze on the stars at 24° (C-2) it stood in the lower half of the frame
    xrFrame?.setCard(xr?.active ? { text: c.text, by: c.by, foot: closeMessage.continue } : null);
    // the audit's handle (?debug=1 tools only): a card is up and a press anywhere turns it (tools/walk.mjs)
    (window as { __closeCard?: { on: boolean; i: number } }).__closeCard = { on: true, i };
    cloud?.setCardDim(true);   // ⚑ S448 — the cloud steps back behind the card (pointCloud.ts `setCardDim`)
  }
  function nextCloseCard(): void {
    if (closeStage !== 'message') return;
    if (closeCard + 1 < closeMessage.cards.length) { showCloseCard(closeCard + 1); return; }
    closeMsgEl.style.opacity = '0';
    xrFrame?.setCard(null);
    closeCard = -1;
    (window as { __closeCard?: { on: boolean; i: number } }).__closeCard = { on: false, i: -1 };
    // ⚑ S450e — the sky's words come back as the card goes: at once in a headset (its card is taken down at once); on a screen when
    //   the page's card has faded out (its 0.6 s), so no word shows through it on the way
    cloud?.setCardDim(false, xr?.active ? 0 : 600);
    // ⚑ S361 / H50 (his order) — only now, the messages read, do the panels appear
    openClosePanels();
  }
  let closeStage: CloseStage = null;
  /** ⚑ S415 — the Close's stages as they began (read by the walk's timing table under ?debug=1; memory only) */
  const closeLog: { stage: string; at: number }[] = [];
  let closeLogSeen: CloseStage = null;
  if (debugOn) (window as { __closeLog?: unknown }).__closeLog = closeLog;
  /** ⚑ S401 (UiB job 29 D3) — his line at Daniel's desk, before the Close (src/room/danielLine.ts) */
  const danielLine = options.reinterp === true && cloud ? buildDanielLine(app) : null;
  if (debugOn && danielLine) (window as { __danielLine?: unknown }).__danielLine = danielLine;
  if (debugOn) (window as { __fileItems?: () => unknown }).__fileItems = () => fileHistory.slice();   // S401: the file on each screen
  let closeHoldT = 0;
  /** true once the night/constellation began during the sweep (C-01) */
  let closeMorphBegun = false;
  /**
   * ⚑ S415 (UiB job 33 Part D; 26-22, his: "we should not be flowing backwards we should rotate so we can see the room … it doesn't
   * need to morph") — 2026's END COMES FROM THE ACTS NOW: the stream, the shutdown and "coming soon" have played on her monitor,
   * and the update's own report is on it ("Your update has failed."). So the Close's way in from there was:
   *   lead  · CLOSE_LEAD_ACTS_SECONDS on the report (the screens are already dark: nothing is left to die);
   *   turn  · she is turned from the desk to face the room she will cross — on a screen a conducted turn in place (32 s:
   *           180° under the 9.1 °/s law at smoothstep's 1.5× crest, with margin); in a headset ONE snap to that same facing
   *           (a blink cut: the world follows the seat in one frame, with no cover and no captured view — the view morph's
   *           capture of the whole building drew 90 calls) and a breath. S415 gave "no conducted turn in the headset" as his
   *           rule (memory headset-no-fades-bring-it-close); his 2 Dec: "I didn't say that as rule. It was very specific to a
   *           situation." — his 15 Nov "no FADES" note was about the TVs (job 26 B);
   *   travel · the crossing to Daniel's seat, FORWARD (she faces where she is going: never flowing backwards), and with no
   *           morph (no glitch sweep through the building); then his line, the stars and the cards as today.
   * ⚑ S452 — at the normal motion setting the turn and the travel are now ONE move in every look (below, `closeWayPose`); this
   * way in is reduced motion's alone (his 2 Dec: "We can keep the jumps for the Less-motion setting, because there it makes
   * sense."), unchanged: on a screen the turn is the reduced-motion cut (CLOSE_TURN_REDUCED, under the view morph), in a
   * headset the snap and the breath (CLOSE_TURN_XR_HOLD); the flight; the landing's cut. (The 32 s turn in place,
   * CLOSE_TURN_SECONDS, is in git at 59760ac2.)
   * The old way in (the glitch on the glass, 14.5 s of dying screens, the backwards glide with the building glitching) is
   * kept, under reduced motion, for any other route that still reaches it; at the normal setting that route takes the one
   * move too (its 14.5 s lead and its glitch sweep kept).
   */
  const CLOSE_LEAD_ACTS_SECONDS = 2.5;
  /** ⚑ S415 — in a headset under reduced motion (S452), after the snap to the room's facing: a breath to see the room before the
   *  crossing flies */
  const CLOSE_TURN_XR_HOLD = 1.6;
  /** ⚑ S415 — under reduced motion the turn is the piece's reduced-motion cut (covered by the view morph): this long, not 32 s */
  const CLOSE_TURN_REDUCED = 2.4;   // 180° at smoothstep's 1.5× crest: 8.4 °/s (30 s measured 9.5 at a 250 ms sample)
  /**
   * ⚑ S452 (UiB job 43 Part B3; his 2 Dec: "YEs i agree to do the turn should be faster so it makes sense to use the motion to
   * start flying", and on the proposal: "I still dont want any fades, not jump cuts. lets just make the leving maya desk at 24
   * seconds, to be sure. We can check later if we need to acelerate it.") — THE WAY INTO THE CLOSE IS ONE MOVE, in every look
   * (computer, phone, headset) at the normal motion setting: after the lead she turns from her desk toward the room and starts to
   * fly as she comes round, and she lands at Daniel's seat already facing his desk. One curve owns the camera from her seat to the
   * landing (`closeWayPose`), the same in every look; in a headset the comfort layer follows it (`xrComfort.setFollow`) as it
   * follows the era changes' flights: no snap, no breath, no dissolve, no cut on landing.
   *   · THE TURN FROM HER DESK — 180° in CLOSE_WAY_TURN_SECONDS (24 s, the 2016 → 2026 headset facing's pace,
   *     E3E4_FACING_TURN_SECONDS), RIGHT, on S423's trapezoid (`turnEase`): 180 / 0.85 / 24 = 8.8 °/s at the crest, inside the 9.1
   *     law. It was 32 s in place on a screen and one snap and a 1.6 s breath in a headset. ⚑ S452c — right, over her bed, her
   *     posters and calendar, then the doorway (it went LEFT, past the plain wall by her door, as S415 had turned her): his 2 Dec, on
   *     B3's contact sheet, "Why is it turning to the wall on the left side instead of looking to the right side where there is the
   *     bed... like wouldnt that me more pleasing than to be forced to look at a wall?", and to "turn right, over her bed?": "Yes,
   *     turn right". The view tips down over the bed (CLOSE_WAY_DIP). The crossing has no sideways bow (it is straight seen from
   *     above, bowed only upward): nothing in it changes side with the turn.
   *   · SHE RISES FIRST — as in 2016 → 2026 (T97·16-21, "start turning as you rise"): for CLOSE_WAY_CROSS_FROM (12 s) she only rises
   *     (CLOSE_WAY_RISE) and turns (⚑ S452d: most of the rise now waits until her bed has passed, CLOSE_WAY_RISE_*, below); the
   *     crossing starts when the facing has come half way round (90° from the way) and from rest
   *     (smootherstep), so there is no step of travel while she still faces back along it: the room never flows backwards (S415,
   *     his 26-22). At the crossing's crest she faces within ~3° of where she goes.
   *   · THE CROSSING — the straight line (seen from above) from her seat to the landing, over its seconds (the comfort law's
   *     0.43 m/s at smootherstep's 1.875× crest: 21 s for her desk's 4.6 m), bowed up over the open partition (CLOSE_WAY_ARC) on
   *     top of the rise: higher than S415's flight at every point of the way, ~1.96 m at its top, under the ceiling's 2.68.
   *   · THE LANDING — the flight comes round over its last CLOSE_WAY_LAND_SECONDS (~90°: 90 / 0.85 / 12 = 8.8 °/s) and sets the rise
   *     down in the same seconds, so she lands facing his desk: on a screen at the lines' reading place (danielLine.ts
   *     `lineReadPose`), in a headset at his seat facing his desk (where the seat's lean puts the eye over the chair's middle,
   *     S436). Nothing turns after it (it was a ~15 s turn on a screen and one cut in a headset: checklist 43A Q3); the crossing
   *     ends CLOSE_WAY_SETTLE s before the landing, so the last of the turn is made at rest. His monitor stands on his desk, dark,
   *     from the move's first frame (`advanceClose`), so she comes in toward it; its lines begin on landing, as before.
   */
  const CLOSE_WAY_TURN_SECONDS = E3E4_FACING_TURN_SECONDS;
  const CLOSE_WAY_CROSS_FROM = 12;
  const CLOSE_WAY_CROSS_SECONDS = 21;
  const CLOSE_WAY_LAND_SECONDS = 12;
  const CLOSE_WAY_SETTLE = 3;
  const CLOSE_WAY_RISE = 0.45;
  const CLOSE_WAY_ARC = 1.4;
  /**
   * ⚑ S452c — THE BED IS SEEN. Turning right (his "Yes, turn right", over her bed), the view passes her bed while it rises first:
   * from 1.61 m her bed's top (0.50 m) lies 33–58° below the level, under a computer's 42° frame (s452-probe's view measure, the
   * turn alone: 0 s of the bed on the computer, the plain wall above it filling the view's middle for 8 s). So the view tips down
   * as it comes round to the bed and back up as it comes round to the doorway: CLOSE_WAY_DIP° at most, down from CLOSE_WAY_DIP_FROM
   * to CLOSE_WAY_DIP_LOW s (a half cosine), up from there to the turn's end. Measured against the turn at every moment
   * (tools/s452-probe.mjs `turn`): the pitch is never faster than the yaw (its fastest ~2.8 °/s down, at the turn's crest of 8.8;
   * it comes to rest with the turn), and the view's own turn stays inside the 9.1 law. A deeper dip, or one that ends sooner,
   * breaks one or the other. In a headset it is the browser camera's alone: the world is never tilted (the head looks
   * where it looks; the eye's own 52° below shows the bed).
   */
  const CLOSE_WAY_DIP = 16, CLOSE_WAY_DIP_FROM = 1, CLOSE_WAY_DIP_LOW = 10;   // ⚑ S452d: from 1 s (was 2), lowest at 10 s (was 11)
  /**
   * ⚑ S452d (the coordinator's review of S452c: the right turn still showed the plain wall above her bed, 7.7 s on the computer, 6.4 s
   * in a headset, and the bed's middle never on the computer) — THE RISE WAITS FOR THE BED. "start turning as you rise" (T97·16-21): she
   * still rises from the turn's first moment, but only CLOSE_WAY_RISE_EARLY of the rise by CLOSE_WAY_RISE_EARLY_TO s; the rest from
   * CLOSE_WAY_RISE_FROM to CLOSE_WAY_RISE_TO s, after the bed has passed (60–120° round is ~9–15 s), finished before the crossing
   * needs the height: she reaches the doorway at the same 1.96 m (23 s), and the top is the same. While the bed is before her the eye
   * is ~1.25 m, not ~1.6: the bed fills the lower view and the wall above it no longer fills its middle (s452-probe's view measure).
   */
  const CLOSE_WAY_RISE_EARLY = 0.2, CLOSE_WAY_RISE_EARLY_TO = 8, CLOSE_WAY_RISE_FROM = 15, CLOSE_WAY_RISE_TO = 21;
  /** the dip at `t`; it comes to rest with the turn (`to`: the turn's seconds) */
  const wayDip = (t: number, to: number): number => {
    if (t <= CLOSE_WAY_DIP_FROM || t >= to) return 0;
    const u = t <= CLOSE_WAY_DIP_LOW ? (t - CLOSE_WAY_DIP_FROM) / (CLOSE_WAY_DIP_LOW - CLOSE_WAY_DIP_FROM) : 1 + (t - CLOSE_WAY_DIP_LOW) / (to - CLOSE_WAY_DIP_LOW);
    return -CLOSE_WAY_DIP * (1 - Math.cos(Math.PI * u)) / 2;
  };
  /** ⚑ S452 — the last way in's plan, for the probes (?debug=1 `__closeState().way`) */
  let closeWayInfo: { seconds: number; turn: number; land: number; cross: number } | null = null;
  const smoother = (k: number): number => { const c = Math.max(0, Math.min(1, k)); return c * c * c * (c * (c * 6 - 15) + 10); };
  /** ⚑ S452 — the way in's pose `t` seconds after it began */
  /** ⚑ S453b — how far a headset seat way's twist has come at `t` (0 … 1): over the middle half of the crossing (its place, h 0.25 …
   *  0.75), where the eye is 1.1 m or more from either of its seats and the seat's lean is nothing (xrComfort `setFollow`'s `ends`),
   *  so turning the seat's yaw under the head's anchor moves the eye nowhere */
  function wayTwistK(w: CloseWay, t: number): number {
    if (!w.twist) return 0;
    const h = smoother((t - (w.crossFrom ?? CLOSE_WAY_CROSS_FROM)) / w.cross);
    return smoother((h - 0.25) / 0.5);
  }
  function closeWayPose(w: CloseWay, t: number): { x: number; y: number; z: number; pitch: number; yaw: number } {
    if (w.seat) {
      // ⚑ S453 — a floor marker's way: its own seconds, its own rise and bow; no dip, no bed (those are the Close's alone)
      const landS = w.landS ?? CLOSE_WAY_LAND_SECONDS, crossFrom = w.crossFrom ?? CLOSE_WAY_CROSS_FROM;
      const riseS = w.riseS ?? CLOSE_WAY_CROSS_FROM, downS = w.downS ?? landS, rise = w.rise ?? CLOSE_WAY_RISE, arc = w.arc ?? CLOSE_WAY_ARC;
      const e1 = turnEase(t / w.turnS);
      const e2 = turnEase((t - (w.seconds - landS)) / landS);
      const h = smoother((t - crossFrom) / w.cross);
      const lift = rise * (smoother(t / riseS) - smoother((t - (w.seconds - downS)) / downS));
      return { x: w.from.x + (w.to.x - w.from.x) * h, z: w.from.z + (w.to.z - w.from.z) * h,
        y: w.from.y + (w.to.y - w.from.y) * h + arc * h * (1 - h) + lift,
        yaw: w.yaw0 + w.turn * e1 + w.land * e2 + (w.twist ?? 0) * wayTwistK(w, t), pitch: w.pitch0 * (1 - e1) + w.pitch1 * e2 };
    }
    // (⚑ S452c — the crossing still starts from rest when she has turned 90°: half the turn's seconds, CLOSE_WAY_CROSS_FROM at 24 s)
    const crossFrom = CLOSE_WAY_CROSS_FROM * w.turnS / CLOSE_WAY_TURN_SECONDS;
    const e1 = turnEase(t / w.turnS);
    const e2 = turnEase((t - (w.seconds - CLOSE_WAY_LAND_SECONDS)) / CLOSE_WAY_LAND_SECONDS);
    const h = smoother((t - crossFrom) / w.cross);
    // (⚑ S452d — the rise: a little with the turn's first seconds, the rest once the bed has passed: CLOSE_WAY_RISE_*)
    const rise = CLOSE_WAY_RISE_EARLY * smoother(t / CLOSE_WAY_RISE_EARLY_TO)
      + (1 - CLOSE_WAY_RISE_EARLY) * smoother((t - CLOSE_WAY_RISE_FROM) / (CLOSE_WAY_RISE_TO - CLOSE_WAY_RISE_FROM));
    const lift = CLOSE_WAY_RISE * (rise - smoother((t - (w.seconds - CLOSE_WAY_LAND_SECONDS)) / CLOSE_WAY_LAND_SECONDS));
    return { x: w.from.x + (w.to.x - w.from.x) * h, z: w.from.z + (w.to.z - w.from.z) * h,
      y: w.from.y + (w.to.y - w.from.y) * h + CLOSE_WAY_ARC * h * (1 - h) + lift,
      yaw: w.yaw0 + w.turn * e1 + w.land * e2, pitch: w.pitch0 * (1 - e1) + w.pitch1 * e2 + wayDip(t, w.turnS) };
  }
  /** ⚑ S452 — begin the way in from where the eye is; returns its seconds */
  function startCloseWay(): number {
    const inXr = !!xr?.active;
    const to = inXr ? { x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: CLOSE_SEAT_YAW } : lineReadPose(EYE, camera.camera ?? null, app.graphicsDevice);
    const bearing = Math.atan2(camPos.x - to.x, camPos.z - to.z) * 180 / Math.PI;   // the facing that looks from her seat to the landing
    let turn = ((bearing - camYaw + 540) % 360) - 180;
    // ⚑ S452c (his 2 Dec, on B3's contact sheet: "Why is it turning to the wall on the left side instead of looking to the right side
    //   where there is the bed... like wouldnt that me more pleasing than to be forced to look at a wall?"; to "turn right, over her
    //   bed?": "Yes, turn right") — round to the RIGHT, over her bed, on whichever side of 180° the landing puts it
    if (turn > 150) turn -= 360;
    const land = ((to.yaw - (camYaw + turn) + 540) % 360) - 180;
    const turnS = CLOSE_WAY_TURN_SECONDS * Math.max(1, Math.abs(turn) / 180);   // S452c: the crest stays 8.8 °/s
    const cross = Math.max(CLOSE_WAY_CROSS_SECONDS, Math.ceil(1.875 * Math.hypot(to.x - camPos.x, to.z - camPos.z) / 0.42 * 10) / 10);
    const seconds = Math.max(turnS + CLOSE_WAY_LAND_SECONDS, CLOSE_WAY_CROSS_FROM * turnS / CLOSE_WAY_TURN_SECONDS + cross + CLOSE_WAY_SETTLE);
    const way: CloseWay = { from: { x: camPos.x, y: camPos.y, z: camPos.z }, to: { x: to.x, y: to.y, z: to.z },
      yaw0: camYaw, turn, land, pitch0: camPitch, pitch1: inXr ? 0 : to.pitch, cross, seconds, turnS };
    const end = closeWayPose(way, seconds);
    camMove = { fx: camPos.x, fy: camPos.y, fz: camPos.z, fp: camPitch, fyaw: camYaw, tx: end.x, ty: end.y, tz: end.z, tp: end.pitch, tyaw: end.yaw,
      vx: 0, vy: 0, vz: 0, arc: false, t: 0, dur: seconds, conducted: true, way };
    camMoveSeq++;
    tween = null;
    closeWayInfo = { seconds, turn: +turn.toFixed(2), land: +land.toFixed(2), cross };
    return seconds;
  }
  let closeLeadNow = 14.5;
  /** the Close was entered from 2026's acts (S415): turn, then cross forward, with no morph */
  let closeFromActs = false;
  const CLOSE_LEAD_SECONDS = 14.5;   // ⚑ Phase 7: FAIL.off is 14.5 s now; enterClose fires ~2.2 s after the stop, so the travel begins ~2 s over dead screens · was 7: ⚑ 2026-09-13: the desk's two screens die at FAIL.off (8.5 s after the device stops); the update's 2.2 s + this = the travel begins over dead screens
  /** 210° of turn: 1.875 × 210 / 44 = 8.95 °/s at the crest, under the 9.1 law */
  // ⚑ S226 (his, cadence study Q10: "keep, shorten the sweep") — since W1-G1 the crossing does not turn, so the
  //   9.1 °/s law no longer sets its length: 44 s of glide became 26
  const CLOSE_SWEEP_SECONDS = 26;
  /** 90° of turn with the 72° rise: 1.875 × 90 / 20 = 8.4 °/s */
  const CLOSE_LOOKUP_SECONDS = 20;
  const CLOSE_LIGHTS_SECONDS = 8;
  /** ⚑ S453 — the room's own sky at the end of the lights' going, a share of ROOM_SKY: the dark room's level (s452-probe frames:
   *  the dark room 2.7 of 255 in the headset, 5.8 on the computer's ceiling; the room's sky 10.9–11.5) */
  const CLOSE_SKY_DARK = 0.4;
  // ⚑ S361 / H50 — CLOSE_DUSK_SECONDS (6: night falls on the stars, then the first message) and CLOSE_XR_RISE (0.8 m: in the
  //   headset the seat rose toward the stars over 20 s and came back down as the panels opened) are retired by S422: on a
  //   screen `hold` is the lights' whole crossfade (CLOSE_LIGHTS_SECONDS), and in a headset the stars come down instead
  //   (both are in 0ee79d30)
  /**
   * ⚑ S422 (UiB job 35 Part B; his headset run of 20 Nov at the Close: "we got up and the star should be coming down";
   * "they should be floating around us so we can read this"; "still seeing stuff behind me") — THE STARS COME DOWN, AND THE
   * ROOM GOES. The seat no longer rises in the headset (CLOSE_XR_RISE, retired above): after his line the
   * room's lights go out round him (`lookUp`: on a screen the eyes still rise to the stickers first, then the lights go in
   * `hold`), the room is switched off whole once it is dark (`descend` begins: nothing of it is left in any direction), and
   * the constellation comes down out of the stickers' patch to sit round the seat at reading distance — the panels not yet
   * (pointCloud `showPanels`, after the cards). On a screen the gaze comes down with the stars to the labels (CLOSE_STARS_
   * READ_PITCH); in a headset nothing moves but the stars. The cards are read with the stars round him; then the panels
   * come up in front of him at eye height, and the machine stands under them. No conducted turn anywhere: the sky is laid
   * out on the seat's own facing (`closeArcYaw`).
   */
  const CLOSE_XR_NIGHT_SECONDS = 2;
  /** ⚑ S446 (UiB job 43 Part A, his run of 28 Nov, point 41: "the network mesh should be on top of me") — on a screen the gaze
   *  comes down with the stars to the CLOUD OVERHEAD now (its labels 28–73° up: cluster.json pointCloud `labels`), 24 → 40 */
  // ⚑ S449 (UiB job 43, the Close's network as fig3) — no longer a number here: the ball hangs in front of him over the panels' row
  //   (data/room/close_graph.json), and on a screen the gaze comes down with the stars to ITS labels' middle (`cloud.gazePitch`,
  //   ~29° up with capitals of 1.1°, ~36° on an upright phone, whose labels are larger). S446's 40° is in git at 81eeaad1.
  /** ⚑ S446 — Room 1's own facing (the desk ahead): on landing a headset cuts to it (S446b) and every screen turns to it */
  const CLOSE_SEAT_YAW = 0;
  /** ⚑ S446 — the screens' turn to the CRT on the desk takes at least this long (s); 90° under the 9.1 °/s law is ~15.3 s */
  const CLOSE_LINE_TURN_MIN = 2;
  const CLOSE_PANELS_SECONDS = 8;
  const CLOSE_XR_PANELS_SECONDS = 2.5;
  /** the bearing the Close's sky is laid out on (the seat's facing when the stars come down) */
  let closeArcYaw = 0;
  /** the constellation's own opening (cluster.json pointCloud.openSeconds): the stars' descent */
  const P_OPEN_SECONDS = (clusterData.pointCloud as { openSeconds: number }).openSeconds;
  /** ⚑ S361 / H50 (his: "a song behind it all"; "the music for the Close is missing", twice) — the Close's song, from
   *  the flight out of Maya's room to the Restart card (tools/make_close_song.py) */
  const CLOSE_SONG = 'close_song.mp3';
  // (S422: CLOSE_OPEN_SECONDS 16 and CLOSE_SKY_PITCH 10 — the gaze's 16 s down into the sky as the panels opened — are
  //   retired: the stars' descent is the constellation's own `openSeconds`, and the panels come up at eye level, pitch 0)
  const CLOSE_MONITOR_AFTER_SECONDS = 20;
  const CLOSE_STARS_PITCH = 72;
  let skyLerp: { from: pc.Color; to: pc.Color; t: number; seconds: number } | null = null;

  /**
   * ⚑ S361 / H50 — THE PANELS APPEAR, after the messages (his order, 10 Nov 21:36: "no panels at first, only the
   * educational messages; then the panels appear"). Until S361 the constellation opened during the flight (C-01), so
   * the panels were up before the first message. Now: the sky lerps to its night-blue, the constellation opens out of
   * the stars, the room goes under it (`closeRoomPending`, at half open), and the gaze comes down into the sky — in the
   * headset the seat comes back down from its rise, as slowly as it went up.
   * ⚑ S422 — the stars come down BEFORE the cards now (`beginStarsDown`, at `descend`) and the room has gone by then; this
   * brings up only the panels and the machine (pointCloud `showPanels`), in front of him at eye height.
   */
  function openClosePanels(): void {
    if (!cluster || !cloud) return;
    // (a route with no cards, or that skipped the descent: the stars come down now)
    if (!closeMorphBegun) beginStarsDown(true);
    closeStage = 'open'; closeHoldT = 0;
    // ⚑ S422 (C-7) — the panels (and Daniel's machine under them) come up in front of him, at eye height; on a screen the
    //   gaze comes down from the labels to them, at the seat's own facing; in a headset nothing moves
    cloud.showPanels(true);
    roomBed.set(CLOSE_SONG, 4);   // (already playing since the flight; a review that skipped it starts it here)
    // ⚑ S451 (his "Yes, with an arrow", 2 Dec: option B) — on a screen the view RESTS ON THE SKY after the last card (the title, the
    //   four years, the Lexicon in frame; pointing reveals there); a small arrow at the bottom takes him down to Daniel's CRT
    if (!xr?.active) {
      const dp = Math.abs(camPitch - cloud.gazePitch), dy = Math.abs(((camYaw - closeArcYaw + 540) % 360) - 180);
      if (dp > 0.2 || dy > 0.2) startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: cloud.gazePitch, yaw: closeArcYaw }, Math.max(2, 0.21 * Math.max(dp, dy)), true);
    }
    void CLOSE_PANELS_SECONDS;
  }

  /**
   * ⚑ S422 (C-2, C-10) — THE ROOM GOES, THE STARS COME DOWN. Called when the room is dark: every entity of the room is
   * switched off at once (in the dark, so nothing is seen to vanish), his monitor with it (⚑ S453: in a headset his monitor's
   * case had stayed lit — its own light, unlit by the room — and vanished with the room in one frame in front of him, −14.4 in
   * the frame's mean; its light now goes down with the room's, and its tube is off by then); the sky goes from the room's
   * dark to the constellation's night-blue over the descent; the constellation opens out of the stickers' patch, laid out
   * on the seat's facing. `now` (a route that skipped the stages): the same, for the panels' sake.
   */
  function beginStarsDown(now = false): void {
    if (!cluster || !cloud) return;
    closeMorphBegun = true;
    for (const id of CLOSE_ROOM_ENTITIES) {
      const e = app.root.findByName(id);
      if (e instanceof pc.Entity) e.enabled = false;
    }
    closeRoomPending = null;
    danielLine?.hide();
    closeArcYaw = ((camYaw % 360) + 540) % 360 - 180;
    if (camera.camera) skyLerp = { from: camera.camera.clearColor.clone(), to: closeBackdropColor(), t: 0, seconds: now ? 2 : P_OPEN_SECONDS };
    cloud.show(closeArcYaw);
  }

  function advanceClose(): void {
    if (!cluster || !cloud) { closeStage = null; return; }
    /**
     * ⚑ S361 / H50 — THE CLOSE IN HIS ORDER (headset, 10 Nov 21:36, on the computer and in the headset alike):
     *   1. the flyover from Maya's room, WITH THE GLITCH — the building glitches along the flight (cluster.glitchSweep)
     *   2. back into Daniel's place
     *   3. up — toward the stars (the computer: the eyes rise; the headset: the seat rises, CLOSE_XR_RISE)
     *   4. no panels at first: only the educational messages (night falls on the stars, then the cards)
     *   5. then the panels appear (`openClosePanels`, after the last card)
     *   6. a song under it all (CLOSE_SONG, from the flight to the Restart card)
     *   7. then he can press things: the panels, the Lexicon, Daniel's machine (`settled`)
     */
    if (closeStage === 'lead') {
      // ⚑ 2026-09-13: the look BACK from the laptop — see `enterClose`; the
      //   camera is mid-turn when the lead ends, so the sweep begins from
      //   wherever the look has got to (startCamMove reads camPos/camYaw)
      const dx = camPos.x - EYE.x, dz = camPos.z - EYE.z;
      roomBed.set(CLOSE_SONG, 4.0);   // S361: the song, from the first move to the last card (was the building's own sound)
      if (Math.hypot(dx, dz) > 0.5 && !reducedMotion()) {
        // ⚑ S452 (his 2 Dec) — at the normal motion setting, in every look and from any route that starts away from his seat: the
        //   turn and the flight are ONE move (`closeWayPose`), and she lands facing his desk. A route not from the acts keeps its
        //   glitch rolling through the building ahead of her (S361), over the move's own seconds.
        closeStage = 'travel'; closeHoldT = 0;
        const seconds = startCloseWay();
        if (!closeFromActs) cluster.glitchSweep({ x: camPos.x, z: camPos.z }, { x: EYE.x, z: EYE.z }, seconds);
        // …and his monitor stands on his desk from the move's first frame, dark (its lines wait for the landing: `line` begins it
        //   again there, so its clock starts as before). S401 put it there on landing, out of view while the eyes still faced the
        //   crossing; landing facing it, it appeared in front of her in one frame (s452-probe: a step of 22 in the frame's mean)
        danielLine?.begin(!!cluster && foldedPos('crtBody', { e1: 0, e2: 1, e3: 2, e4: 3 }[cluster.era]) !== null);
        return;
      }
      if (closeFromActs && Math.hypot(dx, dz) > 0.5) {
        // ⚑ S415 — first, turned to face the room she is about to cross (left, the long way round is the same 180°; ⚑ S452c: a cut, so
        //   no way round is seen — the normal setting's turn goes right, his "Yes, turn right", `startCloseWay`). ⚑ S452 — under
        //   reduced motion only now, as it was (his 2 Dec: "We can keep the jumps for the Less-motion setting, because there it makes
        //   sense."): on a screen the reduced-motion cut under its cover (CLOSE_TURN_REDUCED); in a headset startCamMove makes it one
        //   snap to the same facing, then the breath (S415 called that "no conducted turn", his rule; his 2 Dec: "I didn't say that
        //   as rule")
        closeStage = 'turn'; closeHoldT = 0;
        const ahead = Math.atan2(dx, dz) * 180 / Math.PI;   // the bearing from her seat toward Daniel's
        // (⚑ S446b — in every look the crossing faces where it goes; a headset turns to Daniel's desk in one cut on landing, `line`.
        //   S446's sideways glide with the desk ahead, c4af56b7, is kept in git for his choice: ONE VERSION in the build)
        const dyaw = ((ahead - camYaw + 540) % 360) - 180;
        startCamMove({ x: camPos.x, y: camPos.y, z: camPos.z, pitch: 0, yaw: camYaw + dyaw }, xr?.active ? 0.001 : CLOSE_TURN_REDUCED, true, undefined, dyaw === -180 ? 180 : dyaw);
        return;
      }
      // ⚑ S446 — any other way in still crosses to Daniel's seat (`turn` below starts the crossing when the eye is away from it;
      //   since S415 this route went straight to `travel` and his line began wherever the eye was, the review route `__enterClose`
      //   from Maya's room included: with the CRT now on Daniel's desk, it has to be reached)
      closeStage = 'turn';
    }
    if (closeStage === 'turn') {
      const dx = camPos.x - EYE.x, dz = camPos.z - EYE.z;
      if (Math.hypot(dx, dz) > 0.5) {
        closeStage = 'travel';
        // S361 / H50 — the glitch rolls through the building ahead of her, from Maya's seat to Daniel's, over the flight
        // ⚑ S415 — not from the acts (26-22: "it doesn't need to morph"): she crosses the building as it is, facing ahead
        if (!closeFromActs) cluster.glitchSweep({ x: camPos.x, z: camPos.z }, { x: EYE.x, z: EYE.z }, CLOSE_SWEEP_SECONDS);
        // the bezier control point sits over the partition between the rooms,
        // raised: the path bows up-and-over, the same stroke every relocation in
        // the piece takes.
        // ⚑ W1-G1 (walkthrough 1, 2026-10-08) — and it does NOT turn. The record of W1-G1 holds only his five words,
        //   "Remove the rotation at the Close.", said when the Close turned her 210° LEFT the long way round "so the building
        //   is seen" (S163, C-01). (This comment once added that a colleague, first time through, was spun round: that was the
        //   S219 agent's gloss, not his words. His 2 Dec on it: "I believe the that 8 Oct was related to something else,
        //   probably that you rotated the camera turned to the wall and instead the room. Or something else.") The eyes keep
        //   their bearing for the whole crossing (yawTurn 0) and the flight is only the rise over the partition and the glide
        //   west. ⚑ S452 — this crossing is reduced motion's alone now (above); at the normal setting she turns as she rises
        //   and comes round to his desk as she lands (`closeWayPose`).
        startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: camYaw },
          CLOSE_SWEEP_SECONDS, true, { x: (camPos.x + EYE.x) / 2, y: 2.15, z: EYE.z }, 0);
        return;
      }
      // already in Daniel's room (the review route): begin with the eyes rising
      closeStage = 'travel';
    }
    if (closeStage === 'travel') {
      // ⚑ S401 (UiB job 29 D3; his 16 Nov, B11) — LANDED AT DANIEL'S DESK: before the room becomes the Close, his monitor
      //   is on the desk again and on it, plain, his line and Caleb's answer (danielLine.ts), brought before the eye and
      //   held for the residue's own time. The transformation waits for them: the eyes rise only after (`line` → here).
      if (danielLine) {
        closeStage = 'line';
        // (the review route `?close=1` stands in 1997's room, where his own CRT is still on the desk: the lines go on its glass)
        danielLine.begin(!!cluster && foldedPos('crtBody', { e1: 0, e2: 1, e3: 2, e4: 3 }[cluster.era]) !== null);   // folded props scale, never disable
        // ⚑ S446 — the CRT stays on the desk; on a screen the CAMERA goes to it: it turns from the crossing's facing to the desk and
        //   leans in along its line of sight until the lines read (danielLine.ts `lineReadPose`), at the comfort law's pace (≤ 9.1 °/s
        //   at the smoothstep's 1.5× crest); the lines begin once it has landed (the `line` stage's tick waits on `camMove`).
        // ⚑ S446b — in a headset ONE CUT on landing faced Daniel's desk: the same blink as the snap at Maya's seat (the world
        //   follows the seat in one frame: no fade, no re-formed room; `closeIn` above), so his body is square on the chair and the
        //   seat's lean puts the eye over its middle (S436's SEAT_LEAN, along the chair's own facing). S446b called that "no
        //   conducted turn", his rule; his 2 Dec: "I didn't say that as rule".
        // ⚑ S452 — at the normal motion setting the way in has already landed here facing his desk (`closeWayPose`: on a screen at
        //   `lineReadPose`, in a headset at his seat's facing), so nothing moves and the lines begin at once. What remains is reduced
        //   motion's way in, as it was (his 2 Dec: "We can keep the jumps for the Less-motion setting, because there it makes
        //   sense."): a screen's turn to the CRT (its reduced-motion cut) and the headset's one cut; and a review route that reaches
        //   the line facing elsewhere, at the normal setting: a turn at the comfort law's pace, flown (a headset's world follows it).
        if (xr?.active) {
          const land = ((CLOSE_SEAT_YAW - camYaw + 540) % 360) - 180;
          if (Math.abs(land) > 0.5) startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: camYaw + land }, reducedMotion() ? 0.001 : Math.max(CLOSE_LINE_TURN_MIN, 1.5 * Math.abs(land) / 9.1 + 0.5), true, undefined, land);
        } else {
          const to = lineReadPose(EYE, camera.camera ?? null, app.graphicsDevice);
          const turn = Math.abs(((to.yaw - camYaw + 540) % 360) - 180), tilt = Math.abs(to.pitch - camPitch);
          const gap = Math.hypot(to.x - camPos.x, to.y - camPos.y, to.z - camPos.z);
          if (turn > 0.05 || tilt > 0.05 || gap > 0.002) startCamMove(to, Math.max(CLOSE_LINE_TURN_MIN, 1.5 * Math.max(turn, tilt) / 9.1 + 0.5), true);
        }
        return;
      }
      closeStage = 'line';
    }
    if (closeStage === 'line') {
      closeStage = 'lookUp'; closeHoldT = 0;
      // ⚑ W1-G1 — the eyes rise to the stars and come round only HALF of the quarter-turn to Daniel's desk (the other
      //   half is spent while the gaze comes down, in `open`): 45° over 20 s and 45° over 16 s, 4 and 5 °/s at the
      //   crest, where the one 90° turn in either leg alone would be 8–10 °/s — a spin straight overhead.
      // ⚑ S422 — no quarter-turn any more: the sky is laid out on the facing the eyes already have (`closeArcYaw`), so the
      //   eyes only rise (a screen); and in a headset the seat no longer rises (his "we got up and the star should be coming
      //   down"): the lights go out round him where he sits, and the stars will come down to him
      if (xr?.active) {
        cluster.applyRig('close', true, CLOSE_LIGHTS_SECONDS);
        return;
      }
      startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: CLOSE_STARS_PITCH, yaw: camYaw }, CLOSE_LOOKUP_SECONDS, true);
      return;
    }
    if (closeStage === 'lookUp') {
      // ⚑ the lights go out ON the stars, not before the eyes start rising — measured: with the rig applied at the
      //   start of lookUp the whole rise was through a black room, and a ceiling you cannot see is not a ceiling.
      // ⚑ S361 / H50 — night falls first (CLOSE_DUSK_SECONDS), then the messages; no constellation yet
      // ⚑ S422 — in a headset the lights have gone already (in `lookUp`); a breath of night, then the stars come down
      closeStage = 'hold'; closeHoldT = 0;
      danielLine?.off();   // S422 (C-1): his monitor stays where it was brought; its glass goes dark with the room's light
      // ⚑ S453 — as a CRT switches off (the picture folds to a line, the line to a dot: danielLine `drawOffGlass`, 0.5 s), the case
      //   already dark with the room's lights (the update loop): the machine in the room going off in its own light, the view
      //   untouched. It went from lit to black in one frame (s452-probe, headset: −8.9 in the frame's mean, in front of him).
      if (!xr?.active) cluster.applyRig('close', true, CLOSE_LIGHTS_SECONDS);
      return;
    }
    if (closeStage === 'hold') {
      // ⚑ S422 (C-10, C-2) — the room is dark: it goes, whole, and the stars come down round him
      closeStage = 'descend'; closeHoldT = 0;
      beginStarsDown();
      if (!xr?.active) startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: cloud.gazePitch, yaw: closeArcYaw }, P_OPEN_SECONDS, true);
      return;
    }
    if (closeStage === 'descend') {
      // ⚑ S209 / P7-48 — the message, with the stars round him; its last card opens the panels (nextCloseCard)
      // (⚑ S451 — as before S450: the sky is simply there as the stars come down, and the cards wait for nothing; pointing reveals)
      if (closeMessage.cards.length) { closeStage = 'message'; showCloseCard(0); return; }
      openClosePanels();
      return;
    }
    if (closeStage === 'open') { closeStage = 'settled'; closeHoldT = 0; return; }
    if (closeStage === 'settled') {
      closeStage = null;
      // ⚑ S378 (UiB job 20 Part A) — the piece takes the eye to the COMPUTER'S PANEL, the fifth in the row: its face
      //   carries "Restart as you are." and the one sentence, and a press anywhere on it opens the machine's page
      //   (the four rooms, Start again, the Receipt, the dossier, the Lexicon) in the site viewer. Until S378 the eye was
      //   flown to the card on Daniel's far glass. The destination is authored; no look is needed to reach it
      //   (CLAUDE.md R28-1, his 2026-10-10 rule).
      // ⚑ S451 — on a screen the eye stays on the sky now: the arrow takes him down (`goDownToCrt`); in a headset the CRT is in view
      if (xr?.active) conductToMachinePanel(); else { closeAtSky = true; closeAtCrt = false; }
      roomBed.set(CLOSE_SONG, 2.5);
    }
  }

  /**
   * ⚑ S451 (UiB job 43 B2; his "Yes, with an arrow", 2 Dec: option B, an arrow instead of Lamby) — THE WAY DOWN TO THE MACHINE.
   * On a screen the Close ends on the sky; a small down arrow at the bottom centre (quiet frame furniture: no pulse, no voice, no
   * timer, never set off by a look) takes him, on one click or one tap, down to Daniel's CRT — close enough to read its glass, by
   * the camera's own move (⚑ S452: in about 5 s, his decision of 2 Dec; it was the comfort law's pace, ≤ 9.1 °/s at the crest:
   * 0.21 s a degree). It shows only at the sky's rest,
   * never while a card is up, never at the CRT; from the CRT the sky is a drag up, and nothing brings the camera back by itself.
   */
  let closeAtSky = false, closeAtCrt = false;
  const closeArrowEl = document.createElement('button');
  closeArrowEl.type = 'button';
  closeArrowEl.dataset.closeArrow = '1';
  closeArrowEl.setAttribute('aria-label', closeSkyStrings.arrowDown);
  closeArrowEl.title = closeSkyStrings.arrowDown;
  closeArrowEl.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="display:block"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"/></svg>';
  Object.assign(closeArrowEl.style, {
    position: 'fixed', left: '50%', bottom: 'max(18px, 3.5vh)', transform: 'translateX(-50%)', zIndex: '11',
    width: '48px', height: '48px', padding: '0', margin: '0', display: 'none', alignItems: 'center', justifyContent: 'center',
    background: FRAME.card, color: FRAME.dim, border: `1px solid ${FRAME.edge}`, borderRadius: '0', cursor: 'pointer'
  } as CSSStyleDeclaration);
  closeArrowEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
  closeArrowEl.addEventListener('click', (e) => { e.stopPropagation(); goDownToCrt(); });
  document.body.appendChild(closeArrowEl);
  let closeArrowShown = false;
  function closeArrowTick(): void {
    const show = closeAtSky && !xr?.active && !camMove && closeStage === null && !!cloud?.visible && !siteViewerBus.isOpen && !gameMenuBus.isOpen;
    if (show !== closeArrowShown) { closeArrowShown = show; closeArrowEl.style.display = show ? 'flex' : 'none'; }
  }
  function goDownToCrt(): void {
    if (!cloud || xr?.active || !closeAtSky || camMove) return;
    const pts = cloud.crtPoints();
    if (!pts.length) return;
    closeAtSky = false; closeAtCrt = true;
    closeArrowTick();
    // ⚑ S451 (his 2 Dec: "I prefer the Right one") — THE WHOLE MONITOR IN FRAME: case, glass, tube and foot, no edge of the
    //   screen across it. The camera is taken along the line from the seat's eye to the machine's middle, only as close as keeps
    //   every corner of it inside `CRT_VIEW.fill` of the view's width and height, and turned so the machine stands in the middle
    //   of the view. (The CRT leans back on its foot, its glass's bottom toward the seat: closeCrt.ts, cluster.json `tiltDeg`.)
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const q of pts) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2;
    const ex = EYE.x - mx, ey = EYE.y - my, ez = EYE.z - mz, dist = Math.hypot(ex, ey, ez) || 1, eh = Math.hypot(ex, ez) || 1;
    const tv = Math.tan(((camera.camera?.fov ?? 42) * Math.PI) / 360), aspect = canvasEl.clientWidth / Math.max(1, canvasEl.clientHeight);
    const D2R = Math.PI / 180;
    // the view from P at yaw / pitch: every corner's place on the view plane (x right, y up, at a distance of 1)
    const spread = (P: number[], yaw: number, pitch: number): { X0: number; X1: number; Y0: number; Y1: number } | null => {
      const ry = yaw * D2R, rp = pitch * D2R;
      const f = [-Math.sin(ry) * Math.cos(rp), Math.sin(rp), -Math.cos(ry) * Math.cos(rp)], r = [Math.cos(ry), 0, -Math.sin(ry)];
      const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      let X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
      for (const q of pts) {
        const d = [q.x - P[0], q.y - P[1], q.z - P[2]], z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
        if (z <= 0.05) return null;
        const X = (d[0] * r[0] + d[1] * r[1] + d[2] * r[2]) / z, Y = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / z;
        X0 = Math.min(X0, X); X1 = Math.max(X1, X); Y0 = Math.min(Y0, Y); Y1 = Math.max(Y1, Y);
      }
      return { X0, X1, Y0, Y1 };
    };
    // from P: looking at the machine's middle, then turned so its outline's middle is the view's middle (twice: near enough)
    const aimFrom = (P: number[]): { yaw: number; pitch: number; ok: boolean } => {
      const dx = mx - P[0], dy = my - P[1], dz = mz - P[2];
      let yaw = Math.atan2(-dx, -dz) / D2R, pitch = Math.atan2(dy, Math.hypot(dx, dz)) / D2R;
      for (let k = 0; k < 3; k++) {
        const sp = spread(P, yaw, pitch);
        if (!sp) return { yaw, pitch, ok: false };
        yaw -= Math.atan((sp.X0 + sp.X1) / 2) / D2R;
        pitch += Math.atan((sp.Y0 + sp.Y1) / 2) / D2R;
      }
      const sp = spread(P, yaw, pitch);
      const ok = !!sp && Math.max(-sp.X0, sp.X1) <= CRT_VIEW.fill * tv * aspect && Math.max(-sp.Y0, sp.Y1) <= CRT_VIEW.fill * tv;
      return { yaw, pitch, ok };
    };
    // the line out of the machine's middle at elevation `el` (toward the seat): the nearest place on it that keeps it whole (from
    //   the eye's distance it is whole; to the millimetre)
    const nearest = (el: number): number[] => {
      const o = [ex / eh * Math.cos(el), Math.sin(el), ez / eh * Math.cos(el)];
      const at = (s: number): number[] => [mx + o[0] * s, my + o[1] * s, mz + o[2] * s];
      let lo = 0.2, hi = dist;
      for (let k = 0; k < 28; k++) { const mid = (lo + hi) / 2; if (aimFrom(at(mid)).ok) hi = mid; else lo = mid; }
      return at(hi);
    };
    // ⚑ S451 (his 15°, 2 Dec: "A little") — and high enough that the case's top shows: the line from the seat's eye, lifted a degree
    //   at a time until the top face stands at least `CRT_VIEW.topDeg` toward the camera (met at the eye's own line, close enough
    //   to read, it is seen from under its own plane and the monitor reads as a cut-out)
    const top = cloud.crtTop();
    const topSeen = (P: number[]): number => {
      if (!top) return 90;
      const d = [P[0] - top.c.x, P[1] - top.c.y, P[2] - top.c.z], l = Math.hypot(d[0], d[1], d[2]) || 1;
      return Math.asin((d[0] * top.n.x + d[1] * top.n.y + d[2] * top.n.z) / l) / D2R;
    };
    const el0 = Math.atan2(ey, eh);
    let P = nearest(el0);
    for (let k = 1; k <= 40 && topSeen(P) < CRT_VIEW.topDeg; k++) P = nearest(el0 + k * D2R);
    const aim = aimFrom(P);
    const dyaw = Math.abs(((aim.yaw - camYaw + 540) % 360) - 180);
    // ⚑ S452 (UiB job 43 B3 point 4, his decision of 2 Dec) — about 5 s down from the sky's rest (it was ~15–17 s at the comfort
    //   law's 0.21 s a degree): 16.2° of the turn a second on average, so the rest's ~73–84° takes 5 s (~22–24 °/s at the
    //   smoothstep's crest); from wherever a drag has left the eye, the same pace
    const dur = Math.max(5, Math.max(dyaw, Math.abs(aim.pitch - camPitch)) / 16.2);
    cloud.holdDrift(dur + 3);
    startCamMove({ x: P[0], y: P[1], z: P[2], pitch: aim.pitch, yaw: aim.yaw }, dur, true);
  }
  /** the CRT view: every corner of the monitor at most this share of the view's half-width and half-height from its middle */
  const CRT_VIEW = { fill: 0.92, topDeg: 10 };

  /**
   * ⚑ S378 — THE GAZE TO THE COMPUTER'S PANEL: a conducted turn from wherever the eye is to the panel's centre, at the
   * comfort law's pace (≤ 9.1 °/s at the crest of the ease: 1.875 × Δ / T, so T ≥ 0.21 s a degree), the sky's drift held
   * for the turn (it drifts, so the target would move away) and held after it by the gaze resting on the panel. From
   * the seat (the eye never moves); in a headset it is the usual cut under the dissolve. (⚑ S422: in a headset it returns at once —
   * the machine stands in front of him: nothing is turned, nothing is cut.)
   */
  function conductToMachinePanel(): void {
    if (!cloud) return;
    // ⚑ S422 (C-7) — in a headset the machine stands in front of him under the panels, in view: nothing is turned
    if (xr?.active) return;
    const i = cloud.machinePanel;
    const c = i >= 0 ? cloud.panelCentre(i) : null;
    if (!c) return;
    const dx = c.x - EYE.x, dy = c.y - EYE.y, dz = c.z - EYE.z;
    const yaw = Math.atan2(-dx, -dz) * 180 / Math.PI;
    const pitch = Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI;
    const dyaw = Math.abs(((yaw - camYaw + 540) % 360) - 180);
    const dur = Math.max(6, Math.min(30, 0.21 * Math.max(dyaw, Math.abs(pitch - camPitch))));
    cloud.holdDrift(dur + 3);
    startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch, yaw }, dur, true);
  }

  /**
   * ⚑ LEAVING THE CLOSE — the Restart card's era buttons. The sky goes, the
   * monitor goes, every room entity the Close switched off comes back, the
   * room's own sky colour returns, and the settled jump does the rest exactly
   * as `?era=` does. *Start again* is `location.reload()`: the piece stores
   * nothing, so a reload IS the restart — nothing to wipe, nothing kept.
   */
  function leaveClose(era: EraKey, navigation = false): void {
    if (!cluster || !cloud) return;
    // ⚑ S448 (UiB job 43 Part B, item 7) — whatever the Close's windows were playing stops with it (a track, a film)
    siteViewerBus.close();
    cloud.hide();
    danielLine?.hide();   // S401
    if (closeStage === 'message') { closeMsgEl.style.opacity = '0'; xrFrame?.setCard(null); closeCard = -1; cloud.setCardDim(false); }
    closeStage = null;
    closeMorphBegun = false;
    closeAtSky = false; closeAtCrt = false; closeArrowTick();   // S451
    skyLerp = null;
    camMove = null;
    for (const id of CLOSE_ROOM_ENTITIES) {
      const e = app.root.findByName(id);
      if (e instanceof pc.Entity) e.enabled = true;
    }
    closeRoomPending = null;
    if (camera.camera) camera.camera.clearColor = ROOM_SKY.clone();
    jumpToEraSettled(era, navigation);
    // ⚑ S448 (UiB job 43 Part B, item 7; his headset run of 28 Nov: "I jumped to Vera and it did jump … but the song kept on
    //   being here") — the machine's page's room returns came here WITHOUT `navigation`, and only a navigation jump asked for
    //   the room's bed: the Close's song played on in Vera's room (his log, 12:25:41 → 12:26:18: era e3, bed close_song.mp3).
    //   Every way out of the Close now hands the room its own bed.
    if (!navigation) roomBed.set(BED_FOR[era] ?? null, 1.5);
    spine?.reopen(era);   // S150: the piece may end again from here (R3-113)
  }

  /**
   * ⚑ THE SETTLED ERA JUMP — one function, because it was two copies (2026-09-12).
   * This is what `?era=` has always done: the desktop, the room, the device
   * screens, the seat and the conductor, all at that era's SETTLED state, on
   * one frame. The debug panel's era buttons did something else — they went
   * through `os.onEraShift`, the real transition path, which only knows how to
   * relocate between ADJACENT eras: from a fresh load, E3 and E4 found no plan,
   * moved nothing, and left Sérgio in Daniel's room with the desktop insisting
   * it was 2026. Every Era 4 beat button then landed on a headset two rooms
   * away. His verdict, after a week of that: "the debug panel is useless." He
   * was right. The panel calls THIS now, and calls it on its own before any
   * beat that belongs to another era.
   */
  gameMenuBus.jumpToEra = (era) => {
    cancelForJump();
    if (closeStage || cloud?.visible) leaveClose(era, true);
    else { jumpToEraSettled(era, true); spine?.reopen(era); }
    gameMenuBus.close();
  };
  /** every jump's cancelling: an entrance, a relocation, a modal must not keep writing over where the jump lands */
  function cancelForJump(): void {
    if (restoreEntrance?.blocking) {
      restoreEntrance.cancel();
      const resolve = restoreSeatDone; restoreSeatDone = null; resolve?.();
      cluster?.setNeverBatch(['tennisRacketModel']);
      cluster?.warmPalette();   // S402: the entrance has let go of the room
    }
    messageSeatPending = false;
    wakeActive = false; descentActive = false;
    relocLeg = null; relocKey = null; relocPlan = null; earlyRelocEra = null;
    blinkPhase = null; blinkTargetNode = null; revealReturn = -1; revealConducted = false; morphDemoIn = -1;
    timePassing?.settle(); pendingBed = undefined;
    os.closeForEraJump();
    era3Devices?.closeForEraJump();
    setCommonsWorld(false);
    xrComfort.faceSeat();   // ⚑ S436 (B14): in a headset the new era's room faces the seat's own direction, not the head's turn at the menu
  }

  /**
   * ⚑ S448 (UiB job 43 Part B, item 7; his headset run of 28 Nov: "it doesn't let me jump to the Close") — THE MAP'S "GO HERE" ON
   * THE CLOSE. Like every other jump it lands SETTLED, not at the start of the beat: the same cancelling as a year's jump, the
   * settled 2026 room under it (the state the Close is always asked for from, as `?era=4` and `__enterClose`), then the Close
   * with its stars already down and the panels coming up (`openClosePanels`: the way a route that skipped the descent comes in),
   * his song with them; the cards, his line and the crossing are not played again (a jump skips what comes between, as the
   * confirm says). From there the panels, the machine's page and its way out are all as at the end of a visit.
   */
  gameMenuBus.jumpToClose = () => {
    if (closeStage || cloud?.visible) { gameMenuBus.close(); return; }
    if (!cluster || !cloud) return;
    cancelForJump();
    jumpToEraSettled('e4', true);   // (no `spine.reopen`: the visit is at its end, as it is when the Close is played into)
    enterCloseSettled();
    gameMenuBus.close();
  };
  function enterCloseSettled(): void {
    if (!cluster || !cloud || cloud.visible || closeStage) return;
    os.mapAtClose = true;
    setCommonsWorld(false);
    cloud.setPlayerLines(closePlayerLines());
    clearLookOffset();
    camMove = null;
    tween = null;
    os.e4?.debugStopDevice();
    closeFromActs = false;
    closeMorphBegun = false;
    danielLine?.hide();
    // the seat at Daniel's desk, facing it (the Close's own facing, S446): the sky is laid out on it
    camPos.set(EYE.x, EYE.y, EYE.z); camPitch = 0; camYaw = CLOSE_SEAT_YAW;
    authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
    authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
    xrComfort.faceSeat();
    cluster.applyRig('close', true, 0.5);
    roomBed.set(CLOSE_SONG, 1.5);
    // ⚑ S448b — the sky already open (a jump skips the stars' 14 s descent, as it skips the cards): until S448b the panels
    //   grew out of the ceiling's patch with the descent, and the eye at the seat saw an empty night for its first 5 s
    beginStarsDown(true);
    cloud.openNow();
    openClosePanels();
  }

  function jumpToEraSettled(era: EraKey, navigation = false): void {
    if (!cluster) return;
    setStreamLight(null);   // ⚑ S415 — the room's own light back (the stream's light and its dark are 2026's last beats only)
    // `settled`: a review jump wants the room's SETTLED state, not the
    // S2R.0/S2R.1 arrival narrative (silence → Lamby) — same spirit as
    // skipping O1/O3 at boot.
    os.mapAtClose = false;
    os.setDesktopEra(era, true);
    // a review jump is already seated: the session begins after a short beat.
    // ⚑ S150 — and after the Close the shell is a stopped device: rebuild it
    //   first, or the room comes back to a black glass (R3-113)
    if (era === 'e4') { os.resetE4ForReturn(); os.e4?.beginSession(0.6); }
    // lighting: morphToEra applies that era's rig (data/room/cluster.json),
    // which owns lighting from E2 on.
    cluster.morphToEra(era, false); // the era's open cluster + rig, settled
    // Session 37: review jumps era-gate the device screens too. S61: and
    // `settled` skips the arrival (dark → boot → install).
    era3Devices?.setEra(era, true, !navigation);
    // seated at the era's home room (E4 boots already turned — the TURN)
    seatYaw = cluster.homeYaw;
    const sp = seatPose(seatYaw);
    camMove = null;
    tween = null;
    clearLookOffset();
    camPos.set(sp.x, sp.y, sp.z);
    camPitch = sp.pitch;
    camYaw = sp.yaw;
    authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
    authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
    if (navigation) {
      seatNodeId = null; heldDevice = null; era3Devices?.noteSeat(sp);
      // A conducted cut is navigation, never a witnessed turn on the following frame.
      facingBack = isBackYaw(); os.screenFacing = !facingBack;
      roomBed.set(BED_FOR[era] ?? null, 0);
    }
    spine?.onEra(era); // S58: seed the conductor to match the jump
  }

  /** ⚑ S144 — your own file on the panels: the flagged entries first, three per era (S448: shared with the jump) */
  function closePlayerLines(): Record<number, string[]> {
    const by = entriesByEra();
    const pick = (era: 'e1' | 'e2' | 'e3' | 'e4'): string[] => {
      const es = by[era];
      const flagged = es.filter((e) => e.flagged), rest = es.filter((e) => !e.flagged);
      return [...flagged, ...rest].slice(0, 3).map((e) => e.witness);
    };
    return { 1: pick('e1'), 2: pick('e2'), 3: pick('e3'), 4: pick('e4') };
  }

  function enterClose(): void {
    if (!cluster || !cloud || cloud.visible || closeStage) return;
    os.mapAtClose = true;
    /**
     * ⚑ AND THE ROOM STAYS FOR A BEAT (S101). The rig snaps the lights out on
     * this frame, so what is left is a dark room with the glow-stars over the
     * seat still lit — they are emissive, and they are the only thing in the
     * ceiling that ever was. The constellation opens out of exactly that patch,
     * and only once it is under way does the room itself go. Cutting the room on
     * the same frame (which is what this did) threw away the entire reason the
     * stars are up there: you have to see them ON a ceiling for them to become
     * anything.
     */
    // ⚑ if the Close is asked for while the world is still up, the world goes
    //   first and the room comes back for the journey out of it
    setCommonsWorld(false);
    closeRoomPending = CLOSE_ROOM_ENTITIES.slice();
    // ⚑ S144: your own file on the panels — the flagged entries first, three per era
    cloud.setPlayerLines(closePlayerLines());
    clearLookOffset();
    camMove = null;
    tween = null;
    // the device has stopped by the time the Close is asked for in play; a
    // review that starts mid-era must not carry a worn visor into the journey
    os.e4?.debugStopDevice();
    // ⚑ 2026-09-12: the journey begins with a still beat, not a move.
    // ⚑ 2026-09-13: not quite still — Sérgio: "the message spreads on both
    //   monitors and they glitch out until they turn off". The seat faces the
    //   monitor and the laptop is at the frame's edge, so the spread was being
    //   FOUND, not watched. A conducted look: 3 s to the laptop as the bands
    //   begin (FAIL.bands = 5.5 s after the device stops; this fires ~2.2 s
    //   after that, at the update's end), held while both die, then the
    //   travel takes over from wherever the eyes are.
    // ⚑ S145 — MEASURED, not assumed: tools/quest-e4.mjs differentiated this
    //   leg at 15.0 °/s sustained — a smootherstep's peak is 1.5× its mean, so
    //   "30° in 3 s" was 10 °/s mean and 15 at the crest, over the 9.1 °/s law
    //   by half again. 5.5 s puts the crest at 8.2 °/s and the eyes still land
    //   on the laptop before its screen goes off (FAIL.off = 8.5 s after the
    //   device stops; this fires ~2.2 s after that).
    closeStage = 'lead'; closeHoldT = 0; closeMorphBegun = false;
    // ⚑ S415 — from 2026's acts the screens are already dark and the report is on her monitor: a short lead, then the turn
    closeFromActs = !!os.e4?.endedFromActs;
    closeLeadNow = closeFromActs ? CLOSE_LEAD_ACTS_SECONDS : CLOSE_LEAD_SECONDS;
    // ⚑ Phase 7 (his: "no need to 'look to the right'") — the conducted turn to the laptop is gone.
    //   The eyes stay where she was facing and the seat eases back 30 cm, so the monitor and the
    //   laptop are both in frame while they die (0.08 m/s at the crest; no yaw at all)
    // ⚑ S359 / H20 (his D1) — not in a headset: there a 30 cm ease is a 30 cm jump of the world (under the re-form
    //   threshold, so it lands with no cover at all); the head sees the screens die from where it is
    if (Math.hypot(camPos.x - EYE.x, camPos.z - EYE.z) > 0.5 && !xr?.active && !closeFromActs) {
      const r = camYaw * Math.PI / 180;
      const back = { x: camPos.x + Math.sin(r) * 0.3, y: camPos.y + 0.04, z: camPos.z + Math.cos(r) * 0.3, pitch: -8, yaw: camYaw };
      startCamMove(back, 6, true);
    }
  }

  /**
   * ⚑ S378 (UiB job 20 Part A) — THE MACHINE'S PAGE ASKS THE PIECE: a room (the Close's era return) or Start again
   * (as the headset menu's Restart: in a headset, said first). The page itself (src/frame/siteViewer/machine.ts) is the
   * site viewer's, on both screens; the Receipt, the dossier (the four years, in the same window) and the Lexicon are its
   * own pages. The Close's song keeps playing under all of them (S290: the receipt and the Lexicon "need a song").
   */
  if (cloud) {
    siteViewerBus.machine = {
      era: (era) => { siteViewerBus.close(); leaveClose(era); },
      again: () => {
        siteViewerBus.close();
        if (!xr?.active) { restartVisit({ armed: true }); return; }
        xrFrame?.close();
        xrFrame?.setHint(menuStrings.xrRestartNote);
        window.setTimeout(() => restartVisit({ armed: true }), 3200);
      },
      // ⚑ S422 (C-5) — back to the panels: the window closes; on a screen the gaze comes back up to the panels at the comfort
      //   law's pace (the machine sits 25° under them); in a headset they are in front of him already
      panels: () => {
        siteViewerBus.close();
        if (xr?.active || !cloud?.panelsShown) return;
        const dp = Math.abs(camPitch);
        startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: closeArcYaw }, Math.max(3, 0.21 * dp), true);
      }
    };
    // read-only probe, like __os: the end of the Close — the machine's page (S380: Daniel's CRT in the row, pressed)
    // showing in the site viewer, after the Close has played (tools/walk.mjs stops on it; harness/visitor-state.mjs)
    (window as { __closeMachine?: unknown }).__closeMachine = {
      get endingShowing(): boolean { return !!cloud?.visible && closeStage === null && siteViewerBus.view === 'machine'; },
      /** the Close has played and the eye has been taken to the computer's panel (the turn done) */
      get ended(): boolean { return !!cloud?.visible && closeMorphBegun && closeStage === null && !camMove && (!!xr?.active || closeAtCrt); },
      /** ⚑ S451 — a screen's Close resting on the sky (the arrow shows; the CRT is a press of it away) */
      get atSky(): boolean { return !!cloud?.visible && closeMorphBegun && closeStage === null && closeAtSky; },
      get view(): string | null { return siteViewerBus.view; },
      get panel(): number { return cloud?.machinePanel ?? -1; }
    };
  }

  if (options.reinterp) {
    // review tools (?close / ?era / ?reveal / ?morph) bypass the O1 overlay —
    // they exist to look at 3D states, not to play the opening
    if (runtimeQuery().get('setup') === '1') {
      // Review entrance: Daniel's lit 1997 room at the authored monitor seat.
      // No review jump seeds the story or ledger before setup finishes.
      applyLightsOn();
      camPos.set(EYE.x, EYE.y, EYE.z); camPitch = 0; camYaw = 0;
      authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
      authoredRig.setLocalEulerAngles(0, 0, 0);
      void startSetup().then(() => { os.setup = null; paintMotionBtn(); os.beginReinterpOpening(); });
    } else if (options.close && cluster && cloud) {
      enterClose();
    } else if (options.era && cluster) {
      jumpToEraSettled(options.era);
      if (options.facet && niche) niche.setFacet(options.facet); // override wins
    } else if ((options.reveal || options.morphDemo) && cluster) {
      applyLightsOn();          // E1 lit state…
      cluster.reveal();         // …already past the first filing (O7)
      if (options.morphDemo) morphDemoIn = 4.0; // then the update opens the world
      camPos.set(ESTABLISH.x, ESTABLISH.y, ESTABLISH.z);
      camPitch = ESTABLISH.pitch;
      camYaw = 0;
      authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
    } else if (options.restoreEntrance) {
      // ⚑ S268 (his headset check, 27 Oct: "lopsided", "minuscule stuff floating", the stars off to the side) —
      //   xr.start() is asynchronous, so on the ENTER VR path xr.active is still false here and the headset used to
      //   begin at the browser's descent pose: 1.5 m aside, 2.2 m up, pitched 30° and turned 44°. VR starts AT the seat.
      const descend = drivenMoves && !reducedMotion() && !xr?.active && !startInVr;
      camPos.set(descend ? DESCENT_FROM.x : EYE.x, descend ? DESCENT_FROM.y : EYE.y, descend ? DESCENT_FROM.z : EYE.z);
      camPitch = descend ? DESCENT_FROM.pitch : 0;
      camYaw = descend ? DESCENT_FROM.yaw : 0;
      authoredRig.setLocalPosition(camPos); authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
      applyLightsOn();
      restoreEntrance = buildRestoreEntrance(app, room, cameraRig, camera, {
        viewCamera: () => xr?.active ? logicalHead() : camera,
        points: specks?.landingPoints() ?? [], setupCanvas: os.canvas, setup: () => os.setup,
        updateSetup: (dt) => { os.update(dt); const dirty = os.dirty; os.dirty = false; return dirty; },
        clearSetup: () => {
          if (os.setup) {
            os.setup = null; os.dirty = true; os.update(0);
            // The floating texture holds its final uploaded frame through the
            // fold. Erase the shared CPU canvas before the monitor first draws.
            frontTex.upload(); frontSentKey = null; monitorQuad.changed(); os.dirty = false;
          }
          paintMotionBtn();
        },
        reduced: reducedMotion, crossFade: () => reducedMotion() || !drivenMoves, lights: applyRoomLight,
        prepareRestore: () => {
          startBed(true);   // S246: the room is heard as it is seen
          if (!drivenMoves || reducedMotion()) {
            clearLookOffset(); camPos.set(EYE.x, EYE.y, EYE.z); camPitch = 0; camYaw = 0;
            authoredRig.setLocalPosition(camPos); authoredRig.setLocalEulerAngles(0, 0, 0);
          }
        },
        flyToSeat: () => {
          // ⚑ S407 (UiB job 32, E3) — in a headset the seat is taken again here, from the head as it is when the room is
          //   restored: the one taken at Enter VR, in the stars, put him 0.19 m nearer the CRT (xrComfort `reseat`)
          if (xr?.active) xrComfort.reseat();
          if (!drivenMoves || reducedMotion() || xr?.active || startInVr) {
            clearLookOffset(); camPos.set(EYE.x, EYE.y, EYE.z); camPitch = 0; camYaw = 0;
            authoredRig.setLocalPosition(camPos); authoredRig.setLocalEulerAngles(0, 0, 0);
            return Promise.resolve();
          }
          return new Promise<void>((resolve) => {
            restoreSeatDone = resolve;
            startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: 0 }, Math.max(DESCENT_SECONDS, 1.875 * Math.hypot(((camYaw + 180) % 360 + 360) % 360 - 180, camPitch) / 9.1), true, DESCENT_VIA);
          });
        },
        beginStory: () => { startFirstBed(); cluster?.setNeverBatch(['tennisRacketModel']); cluster?.warmPalette(); wakeActive = true; wakeT = WAKE_DARK_SECONDS + WAKE_RAMP_SECONDS; finishWake(); }
      });
    } else {
      // fresh load (past the interim log-in panel): the room is already there,
      // dark, and you come DOWN into it (S48) while it WAKES on its own
      // (S84, adopting Sérgio's device-pass call). No board-look gate, no power button, no teaching
      // window; nothing to press at any point.
      applyRoomLight(0);
      camYaw = 0;
      if (drivenMoves) {
        // S53: one arc, off-centre → the seat, aim resolving with position.
        // The pose is committed BEFORE startCamMove because that function reads
        // the live camera as the curve's start (and takes the shortest yaw).
        camPos.set(DESCENT_FROM.x, DESCENT_FROM.y, DESCENT_FROM.z);
        camPitch = DESCENT_FROM.pitch;
        camYaw = DESCENT_FROM.yaw;
        descentActive = true;
        wakeActive = true;
        wakeT = -WAKE_DURING_DESCENT_DELAY;
        startCamMove({ x: EYE.x, y: EYE.y, z: EYE.z, pitch: 0, yaw: 0 },
          DESCENT_SECONDS, true, DESCENT_VIA);
      } else {
        camPos.set(EYE.x, EYE.y, EYE.z);
        camPitch = 0;
        wakeActive = true;
        wakeT = 0;
      }
      // the facing is committed HERE, not left to the first per-frame pass —
      // otherwise the opening frame renders level and the pitch snaps on frame 2
      authoredRig.setLocalPosition(camPos.x, camPos.y, camPos.z);
      authoredRig.setLocalEulerAngles(camPitch, camYaw, 0);
    }
  }

  // dev travel panel (?debug=1 — the shipped build's system, ported; Round 18)
  if (options.reinterp) {
    /** S67's relocation replay (the debug panel's button), and S347's `__relocate` under ?debug=1 for the probe */
    const replayRelocation = (from: EraKey, to: EraKey): void => {
      if (!cluster) return;
      const base = relocationFor(from, to);
      if (!base) return;
      const plan = withSlowFacing(`${from}-${to}`, base);   // S357bf
      const start = from === 'e3' ? 90 : 0; // where that era is actually seated
      os.setDesktopEra(from, true);
      era3Devices?.setEra(from, true);
      cluster.morphToEra(from, false, null); // put the space in the FROM state
      seatCut(start);
      os.setDesktopEra(to, true);
      era3Devices?.setEra(to, true);
      cluster.morphToEra(to, true, plan);
      beginRelocation(`${from}-${to}`, plan);
    };
    if (debugOn) (window as { __relocate?: (from: EraKey, to: EraKey) => void }).__relocate = replayRelocation;
    // S361 — ?debug=1 only: the Close from wherever the visitor is (tools/close-order-probe.mjs), and where it has got to
    if (debugOn) (window as { __enterClose?: () => void }).__enterClose = () => enterClose();
    // ⚑ S448 — ?debug=1 only: the menu's bus, so a probe can ask the headset map's own jump (tools/s448-probe.mjs)
    if (debugOn) (window as { __gameMenuBus?: unknown }).__gameMenuBus = gameMenuBus;
    if (debugOn) Object.defineProperty(window, '__closeGaze', { configurable: true, get: () => (cloud ? { pitch: cloud.gazePitch } : null) });   // S449
    // ⚑ S451 — ?debug=1 only (read-only): what a pointer at (x, y) on the screen would point at in the sky, whether a panel is under it,
    //   and whether the page shows the canvas there — so a probe can find an empty piece of sky to tap
    if (debugOn) (window as { __closePick?: (x: number, y: number) => unknown }).__closePick = (x: number, y: number) => {
      const r = screenRay({ clientX: x, clientY: y } as MouseEvent);
      if (!r || !cloud) return null;
      return { target: cloud.pick(r.p0, r.p1, pickDegAt(PICK_TAP_PX)), panel: cloud.panelAt(r.p0, r.p1) !== null, canvas: document.elementFromPoint(x, y) === canvasEl };
    };
    // ⚑ S451 — ?debug=1 only (read-only, and one press as a probe's aid): the arrow down to the machine — whether it shows, and where
    //   (the page's own rect, CSS px: what a real click or tap aims at)
    if (debugOn) (window as { __closeArrow?: unknown }).__closeArrow = {
      get shown(): boolean { return closeArrowShown; },
      get rect(): { x: number; y: number; w: number; h: number } | null { if (!closeArrowShown) return null; const r = closeArrowEl.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
      get atCrt(): boolean { return closeAtCrt; }
    };
    if (debugOn) (window as { __closeState?: () => unknown }).__closeState = () => ({ stage: closeStage, card: closeCard,
      sky: cloud ? { pointed: cloud.pointed } : null,   // S451: what is pointed in the sky (null: the calm sky)
      panels: !!cloud?.panelsShown, stars: !!cloud?.visible, open: cloud?.open ?? 0, arcYaw: closeArcYaw,
      // ⚑ S378 — the end of the Close: the gaze taken to the computer's panel (`ended`), and the page open (`page`)
      ended: !!cloud?.visible && closeMorphBegun && closeStage === null && !camMove && (!!xr?.active || closeAtCrt), atSky: closeAtSky, page: siteViewerBus.view, bed: roomBed.current, bedHeld: roomBed.holding, bedAt: roomBed.position, bedSounding: roomBed.sounding,
      rig: closeMorphBegun, glitching: !!cluster?.busy, way: closeWayInfo });   // S452: the last way in's plan (seconds, turn, landing)
    mountDebugPanel(os, {
      app,
      // S58: route through the REAL transition path (os.onEraShift), not
      // driveMorph alone — driveMorph only advances the room/desktop-era
      // machinery; os.onEraShift additionally calls spine?.onEra(era), which
      // is what actually advances the narrative conductor (sends arm, updates
      // fire, E1 state retires on schedule). Without it the panel's era jump
      // desynchronised the spine from the room, which read as a locked build
      // (docs/REINTERP_PLAYTHROUGH_E2_2026-07-26.md ROOT CAUSE #1).
      // ⚑ 2026-09-12: the SETTLED jump (see jumpToEraSettled), not onEraShift —
      //   the transition path only relocates between adjacent eras and left
      //   every non-adjacent jump standing in Room 1.
      // Use the same complete cancellation/reset as a visitor's Start jump:
      // an entrance, relocation or modal must not keep writing over the review.
      onEra: (era) => gameMenuBus.jumpToEra?.(era),
      roomEra: () => cluster?.era ?? 'e1',
      // dev camera jump (?debug=1 only): window.__camProbe(yaw, pitch) teleports
      // to that facing's SEAT pose — how review screenshots are taken
      onCamProbe: (yaw, pitch) => {
        seatYaw = yaw;
        const sp = seatPose(yaw);
        camPos.set(sp.x, sp.y, sp.z);
        camYaw = sp.yaw;
        camPitch = pitch !== 0 ? pitch : sp.pitch;
        camMove = null;
      },
      // ⚑ S72 (see panel.ts's DebugOpts.poses): the code-resident tables plus
      // the DEVICE seats, which are authored in data/room/nodes.json and reach
      // the tool through the live node graph rather than a second read of it.
      // A node without its own `pose` is a base room seat, so it resolves
      // through the same seatPose() the cut itself calls (performSeatCut).
      poses: () => ({
        ...CAMERA_POSES,
        deviceSeats: (movementNodes?.nodes ?? []).map((n) => ({
          id: n.id, label: n.label, eras: n.eras,
          pose: n.pose ?? seatPose(n.seatYaw)
        }))
      }),
      onReveal: () => cluster?.reveal(),
      // ⚑ S67 (check-spec C6's rule, applied by hand because C6 can only see
      // os.ts's debugJump ids): every new beat gets a button. This one replays
      // a relocation from its own starting seat and era WITHOUT needing the
      // update ritual that normally fires it — the only way to judge three
      // ~20-45 s camera moves by feel without playing thirty years first.
      onRelocate: (from, to) => replayRelocation(from, to),
      onClose: enterClose,
      onFacet: (f) => niche?.setFacet(f),
      onFlip: doFlip,
      // ⚑ S80 (check-spec C6's rule, applied by hand for the same reason S67
      // did): look-mode 3 gets buttons, or it is a mode only a phone can see.
      onMotionSim: motionSimulate,
      onRecentre: recentreView,
      onFov: (deg) => { if (camera.camera) camera.camera.fov = deg; },
      motionDiagnostic: () => ({
        state: motionState,
        yawZero: motionYawZero,
        angles: { ...motionAngles },
        screenAngle: motionScreen,
        viewport: viewportOrientation(),
        resolved: { yaw: vResolved.y, pitch: vResolved.x, roll: vResolved.z },
        events: {
          orientationchange: legacyOrientationEvents,
          screenChange: screenOrientationEvents
        },
        fov: camera.camera?.fov
      }),
      sends: sendRt?.ids,
      onSend: (id, outcome) => sendRt?.fire(id, outcome),
      // ⚑ S430 (UiB job 39 F) — the review's own door into the headset, at whatever seat the route has set (`?era=3`: 2016's)
      enterVr: {
        available: () => !!xr?.isAvailable(pc.XRTYPE_VR) && !xr.active,
        start: () => {
          if (!camera.camera || !xr || xr.active) return;
          xr.start(camera.camera, pc.XRTYPE_VR, pc.XRSPACE_LOCAL, {
            ...quadSessionOptions(),
            callback: (error) => { if (error) console.warn('[debug] Enter VR refused:', error); }
          });
        }
      }
    });
  }

  if (!shell.started) { app.start(); shell.started = true; }
  // Home covers the first complete room render as well as model loading: its
  // handover must not expose a frame before the new GPU resources are ready.
  await new Promise<void>((resolve) => app.once('frameend', () => resolve()));
  return app;
}
