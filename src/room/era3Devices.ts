import { xrRects, xrTarget, xrOutline, type XrRect, type XrResolve } from '../frame/xrTargets';
/**
 * THE THREE-SCREEN ROOM (Session 37, E3-i foundation; Session 38, E3-ii wires
 * the workstation + tablet). docs/REINTERP_E3_ADAPTATION_SPEC_2026-07-12.md's
 * R29-b DEEP REVISION: "between 2003 and 2016 the machine stopped being a
 * place you sit. It became every screen you own." Room 2 (Vera, 2016) gets
 * three device screens — the workstation (desk), the tablet (bed), the phone
 * (nightstand) — each its own offscreen canvas textured onto its own plane,
 * the SAME technique src/engine/screenTexture.ts already gives the desktop
 * monitor and the witness wall (never duplicated, only reused at smaller
 * sizes for the tablet/phone per the spec's production note).
 *
 * SESSION 38 (E3-ii, the GraceQueue pattern strip + card set): the workstation now
 * runs src/room/graceQueueLite.ts behind its "Sign in" — the reinterp-built
 * moderation loop (ONE card at a time, big type, no crowding, per Session
 * 37's own maximized-UI lesson), NOT a straight port of the shipped
 * (non-reinterp) build's dense graceQueue.ts, though it borrows that file's
 * documented lane grammar (member/system/Lambient bands) verbatim per the
 * brief. The tablet is now DATA-DRIVEN from the same data/dialog/s3_queue.json
 * the workstation reads: approved cards appear with hearts + lamb-badges; cards
 * sent to review are simply ABSENT; Mira's card, if let stand, pins to the
 * top with a one-line comments teaser. The phone is UNCHANGED (still Session
 * 37's static lock/notification shell — Noa's ask per S3R.4 arrives E3-v).
 *
 * DIRTY DISCIPLINE (Quest budget law): the workstation/tablet no longer draw only
 * once — they redraw+re-upload exactly when `graceQueueLite.version` changes
 * (a real state change: sign-in, approve, move-to-review, let-it-stand),
 * never on a ticking clock or per-frame. The phone still draws once and never
 * again, per Session 37's original law (nothing about it changes this
 * session).
 *
 * Lambient's marks (the E2 dispersal payoff, master plan §5b "the watcher"
 * thread): a tiny badge on all three screens, drawn from the SAME fixed
 * FRAG offset grammar Session 33 used for the uninstall-report scatter
 * (src/desktop/apps/update.ts) — here rendered SETTLED (no animation; the
 * fragments have already migrated and arrived, per u3's own line).
 */
import * as pc from 'playcanvas';
import { runtimeQuery } from '../edition';
import { makeScreenTexture, makeScreenEntity, xrCanvasScale } from '../engine/screenTexture';
import { ledger } from '../state/ledger';
import { setEra3Lift, type EraKey } from './cluster';
import { WORLD as COMMONS } from './commonsWorld';
import { ClearCommentsApp } from '../desktop/apps/clearComments';
import { PodcastOrderApp } from '../desktop/apps/podcastOrder';
import { StoryCutTask } from '../desktop/apps/storyCut';
import { CourseBuilder } from '../desktop/apps/courseBuilder';
import { YourRecordApp } from '../desktop/apps/yourRecord';
import { RecommendTask } from '../desktop/apps/recommendTask';
import { GroupTask } from '../desktop/apps/groupTask';
import { FamilyCallsApp } from '../desktop/apps/familyCalls';
import { PlacesListApp } from '../desktop/apps/placesList';
import { stampBanned } from './printArt';
import { buildVeraDesk } from './veraDesk';
import { GraceQueueLite, MIRROR_W } from './graceQueueLite';
import { e4Bridge, claimRoomMount } from '../desktop/apps/space';
import { PICTURE as STREAM_PICTURE } from '../desktop/apps/streamCover';
import { ERA1_CANVAS } from '../desktop/theme/era1';
import { px } from '../desktop/theme/chrome';
import d from '../../data/strings/era3_devices.json';
import queue from '../../data/dialog/s3_queue.json';

/** Session 39 (E3 screen-format pass): each canvas's logical resolution is
 *  now chosen to MATCH its panel plane's world aspect exactly (a fixed
 *  logical-px-per-metre density on both axes — no non-uniform stretch is
 *  possible when w/h here equals PLACEMENT[name].size.w/h exactly).
 *
 *  workstation: PLACEMENT.workstation.size = 0.52 × 0.30m → 26:15 (~1.733:1, the 2016
 *  flat panel's real widescreen shape). Session 37 left this at the OLD
 *  CRT-era 512×384 (4:3) — a canvas built for a squarer screen, enlarged
 *  onto the new wide plane, so every pixel was stretched ~30% wider than
 *  tall. Fixed at 676×390 = 26k×15k for k=26: 676/0.52 = 390/0.30 = 1300
 *  logical px/m on both axes — square pixels, natively widescreen, no
 *  re-derivation needed elsewhere (hitPlane() already takes logical w/h as
 *  params, so click routing scales automatically — see hitPlane below).
 *  tablet: PLACEMENT.tablet.size = 0.16 × 0.22m → 8:11 (0.7273). Was
 *  220×300 (0.7333) — a ~0.8% mismatch, small but real. Fixed at 216×297
 *  (=16k×22k, k=13.5→ use 8k×11k, k=27): 216/0.16 = 297/0.22 = 1350 px/m,
 *  size kept close to the original for continuity (feed-overflow behaviour
 *  documented in Session 38 is unaffected, not this session's scope).
 *  phone: PLACEMENT.phone.size = 0.07 × 0.14m → exactly 1:2. Was 140×260
 *  (0.538) — the most visibly squashed of the three. Width 140 already
 *  matched (0.07 × 2000px/m); only height was wrong. Fixed at 140×280
 *  (140/0.07 = 280/0.14 = 2000 px/m). */
const LOGICAL = {
  workstation: { w: 676, h: 390, scale: 3 },
  // ⚑ 140 × 280 → 180 × 360, 2026-08-24. The phone stopped being one
  //   notification and became the place the era ends — a group thread, an
  //   inbox and a cascade — and a 140 px column cannot carry a conversation.
  //   Same physical prop, same plane, more pixels on it.
  phone: { w: 180, h: 360, scale: 3 },   // S150: ×3 — the held phone fills the view and its type was pixelated (R3-79/100)
  /** ⚑ THE VISOR (S76) draws no canvas of its own — it is textured with
   *  `DesktopOS.canvas`, the piece's one UI surface, at that canvas's own
   *  logical size. Same canvas, same FILTER_NEAREST, same `?flat=1`: only the
   *  mount point changed, from a monitor to a thing on your face. */
  visor: { w: ERA1_CANVAS.width, h: ERA1_CANVAS.height, scale: 1 },
  /** ⚑ 2026-09-12 — THE STREAM: `transjesus.str`, a window hung in the space
   *  above the desk while the Commons is on. 16:9, drawn by `E4Ball.drawStream`. */
  stream: { w: 352, h: 198, scale: 2 },   // scale 2: it repaints 12x a second now
  /** ⚑ S356 — the host's operator view, behind her in the Commons (drawn by `E4Ball.drawBackstage`) */
  backstage: { w: 352, h: 198, scale: 2 },
  /** ⚑ S366 / J15-07 — the headset's SIDE PLANE: the try-on's mirror and the raid's filter card, off to his left (drawn by
   *  `E4Ball.drawSide`). 512 × 384 like the glass, so every number on the mirror is the one it was drawn for. */
  sidecard: { w: 512, h: 384, scale: 2 },
  /** ⚑ S370 / C1 — the people's raid banner (drawn by `E4Ball.drawBanner`): lifts off the host's screen and flies to the
   *  front of him, both look-modes. 512 × 216, the plane's own aspect (`BANNER.aspect`). */
  raidbanner: { w: 512, h: 216, scale: 2 },
  /** ⚑ the laptop (2026-09-01): a small screen carrying two short lines and a
   *  hint, so it needs pixels for text and nothing else. */
  /** ⚑ S123 tried 320x200 and reverted the same hour — see `space.ts`'s
   *  LAPTOP_W. The lid is a second screen again; the browser went to the
   *  monitor (Sérgio, 2026-09-07: the laptop docks, the headset moves aside). */
  laptop: { w: 224, h: 140, scale: 3 },
  /** ⚑ S124 — THE DOCKED MONITOR, and it carries the piece's own canvas size.
   *  0.50 x 0.30 m at 512x384 is ~1024 px/m, and the seat is ~1.0 m away, so a
   *  9 px glyph subtends ~0.50 deg — comfortably readable, and roughly double
   *  what the same text got on the lid. That arithmetic is the whole reason the
   *  browser is here and not there. */
  /** ⚑ 710 x 384, NOT 512 x 384 (2026-09-11). The Zsky monitor's glass —
   *  material `Screen1Monitor1`, read off the GLB's own accessors — is
   *  0.00865 x 0.00468 native, i.e. 1.85 : 1, a widescreen. A 4:3 canvas on
   *  that plane either stretches 39% or hangs off the glass; the first build
   *  chose the second and Sérgio's first sit-through caught it in one sentence
   *  ("the screen still doesn't fit with the OS"). The canvas takes the glass's
   *  ratio; the browser draws parametrically in W and H, so nothing else moves.
   *  ⚑ `tools/walk.mjs`'s `MON` must match. */
  // ⚑ S150 — ×3 (was ×2): the docked monitor fills the frame from Room 3's seat
  //   and 1420 px across 2000+ px of view was visibly upscaled with FILTER_NEAREST
  //   (Sérgio, 09-17: "the text upscaling is pixelated again" — R3-100). 2130×1152
  //   per upload, on dirty only.
  monitor: { w: 710, h: 384, scale: 3 }
} as const;

/** Room 2 (Vera, west) world placements — Session 37 FABLE/SÉRGIO CHECK:
 *  computed from tools/gen_rooms.mjs's local bedroom template (ox=-3.88,
 *  oz=0.7, whole-room yaw F=90; world = (ox + localZ, localY, oz - localX))
 *  then eyeballed/screenshot-verified in the browser this session — spatial
 *  FEEL, not a measured fact; a later session may retune any of these.
 *
 *  workstation: sits in the existing desk CRT's screen gap (the room's generic
 *  "computer" assembly from the template IS repurposed as 2016's workstation —
 *  no new geometry; a real hinged workstation body is a later polish pass, not a
 *  foundation blocker), so its plane must face the SAME direction the
 *  chair already looks (world +X, per seatPose(90)'s chair sitting at less-
 *  negative x than the desk) — vertical, like the desktop monitor.
 *  tablet: lies flat on the bed (screen up) — no rotation needed, the
 *  default 'plane' primitive already faces +Y.
 *  phone: lies flat on the nightstand (screen up) — same, no rotation. */
const PLACEMENT = {
  workstation: {
    // Sérgio's live readability note (Session 37): the shipped-shell CRT
    // screen read too small — swapped for a period-correct 2016 FLAT PANEL
    // (tools/gen_rooms.mjs's `flatPanel`, Room 2 only) and pulled ~0.19m
    // closer to the chair. This plane sits proud of `w_flatPanelScreen`'s
    // real-world face (measured the same way the CRT's was: box center
    // world x ≈ -5.005, thin axis half-extent 0.01 → box max x ≈ -4.995).
    // Session 66: the desk was measured and re-placed (it rendered 0.9 m deep
    // against an authored 0.6), taking the flat panel with it — this plane
    // rides the panel's new face at x ≈ -5.24.
    // ⚑ y 1.1 → 0.97, 2026-08-21. The monitor stopped being four floating boxes
    //   and became a Kenney mesh that SITS ON THE DESK (y 0.75, 0.383 tall), so
    //   the plane that used to ride a box hovering at 1.1 now rides a real
    //   screen face. A plane left at the old height reads as a display detached
    //   from its own monitor — which is exactly how it rendered before this fix.
    // ⚑ FITTED TO THE MESH, NOT GUESSED — 2026-08-21. Every previous number here
    //   was an estimate that moved whenever the monitor did, and Sérgio kept
    //   photographing the result: "the OS is bigger and lower than the screen
    //   model." Measured live instead: computerScreen renders as TWO parts, and
    //   the second is the panel — centre y 1.045, 0.652 x 0.398, depth 0.056 at
    //   x -5.33, so its glass face is x -5.302. The plane sat at x -5.20, a full
    //   10 cm in FRONT of the glass, 15 mm low, and wider than the panel.
    //   ⚑ THE LESSON, since this is the fourth refit: the model knows where its
    //   screen is. Ask it (`meshInstances[].aabb`) instead of estimating from the
    //   prop's outer box, which includes bezel, chin and stand.
    // ⚑ THE PANEL IS RAKED 8°, AND THIS PLANE NOW SHARES THE RAKE — 2026-08-24.
    //   Sérgio, sending the model in Preview: "the screen has a natural angle."
    //   It does, and it is IN THE MESH: computerScreen.glb's second primitive
    //   (material `metal`) is a single quad — the glass — with normal
    //   (0, 0.139, -0.99), i.e. 8.0° off vertical, top leaning away. Read from
    //   the GLB rather than the runtime AABB, because an AABB cannot express a
    //   rake: it reported the panel as 0.652 × 0.398 when the face is really
    //   0.652 × 0.402 tipped back, and fitting to that box is what left an
    //   upright plane crossing an angled screen — flush at the bottom edge,
    //   ~56 mm proud at the top.
    // ⚑ The world numbers, derived not eyeballed: model quad spans local
    //   x -0.3859…-0.0068, y 0.0556…0.2870, z 0.0358…0.0683; × scale 1.72,
    //   pivot-shifted by (-cx, -baseY, -cz), turned by propYaw 90 + model yaw
    //   180 = 270, dropped at the prop's (-5.33, 0.75, 0.7). That puts the
    //   glass centre at (-5.3301, 1.0446, 0.6999) with world normal
    //   (0.990, 0.139, 0). This plane sits 3 mm proud ALONG THAT NORMAL, so it
    //   clears the glass by the same 3 mm everywhere instead of only at one
    //   edge. If the monitor's scale, yaw or position moves, re-derive — the
    //   arithmetic is in this comment, so it can be redone rather than guessed.
    // ⚑ S357fr / 16-1 — x -5.327 → -5.297: the prop moved 3 cm toward the chair (-5.33 → -5.30, reinterp_deltas.json
    //   `w_flatPanelBody`: its raked top and foot hung 1.4 cm past the desk's back edge), and the plane rides its glass.
    pos: { x: -5.297, y: 1.045, z: 0.7 },
    // ⚑ 0.52 × 0.30 → 0.60 × 0.35, 2026-08-21. Sérgio, on a screenshot: "the
    //   computer screen is too small for the size of the area of the desktop."
    //   The whole of Era 3 is read off this panel — a testimony, a rule, a
    //   rationale, a manual reference and a verse, all at once — and a monitor
    //   sized for physical realism made that a squint. The model grew with it
    //   (models.json computerScreen, scale 1.3 → 1.65); this plane must always
    //   be re-fitted when that number moves, or the display floats off its face.
    // ⚑ 0.585 × 0.355 → 0.645 × 0.372, 2026-08-24. Sérgio drew pink corners on a
    //   screenshot to mark where the limits are, and the display was sitting
    //   well inside them. It now spans 98.9% of the glass width. The HEIGHT is
    //   not 98.9% of the glass, on purpose: the workstation canvas is 676 × 390
    //   (1.733) and the glass is 1.623, so filling both axes would squash every
    //   glyph 6% horizontally — on a FILTER_NEAREST pixel surface that is
    //   visible. Instead the canvas aspect is preserved and ~15 mm of bare glass
    //   is left above and below. It does not read as a letterbox: the monitor
    //   prop carries a dark tint (its `color` in reinterp_deltas.json), so
    //   uncovered glass is the same near-black as the bezel around it.
    size: { w: 0.645, h: 0.372 },
    // ⚑ x 90 → 82: the 8° rake. 90 gave normal (1, 0, 0) — verified in-browser at
    //   Session 37, and correct for a plane that had no screen behind it. 82
    //   gives (0.990, 0.139, 0), which IS the mesh quad's normal. Sign checked
    //   against PlayCanvas's own euler→quat rather than assumed: 98 tips the
    //   wrong way (0.990, -0.139, 0), i.e. top toward the player.
    //   `hitPlane` needs no change — it reads the entity's world transform
    //   columns, so the rake arrives in the ray test for free, and the local
    //   Z basis stays predominantly -Y (0.139, -0.990, 0), which is what
    //   Session 38's `v = 0.5 + lz/hWorld` calibration depends on.
    euler: { x: 82, y: 90, z: 0 } // faces the chair, raked back like the glass
  },
  /**
   * ⚑ ROOM 3's VISOR (S76) — the seam S74 left, taken up.
   *
   * `data/room/reinterp_deltas.json`'s `e_headsetVisor` is a 0.09 × 0.09 × 0.16
   * box on the desk's front strip at (5.45, 0.87, 0.05) with yaw 270, and its
   * `_doc` says in as many words: *"⚑ THE SEAM for Stage 2 — this is where the
   * 2D canvas mounts as the era's screen surface. Left CLEAN on purpose."*
   *
   * The plane sits just proud of the face turned toward the seat. Maya's seat
   * (`seatPose(270)`) puts the eye at x 4.4 looking along +X, and yaw 270 turns
   * the box's 0.16 m extent into its DEPTH, so the face the player sees is
   * 0.09 wide × 0.09 tall at x ≈ 5.37. The plane is 4:3 to match the canvas —
   * 88 × 66 mm, inside that face — and faces −X (euler y 270, the mirror of the
   * workstation's 90). Measured off the authored box, not eyeballed.
   */
  /**
   * ⚑ THE STREAM WINDOW (2026-09-12). Sérgio: "where is the livestream of
   * TransJesus, or the ball playing, or the VRChat" — and his ruling: figures
   * in the room AND a livestream window. The ball is BEHIND the seat; this
   * window hangs in the MR view above the monitor, facing her, so a player
   * who has not turned sees the room she is in being streamed from behind her
   * — and turns. 0.80 x 0.45 m at 1.78 m up on the desk wall, the same
   * facing as the monitor (y 270, −x).
   */
  /** ⚑ S356 — placed in the world each frame from `COMMONS.backstage`. ⚑ S359 / H20: in FRONT of the desk seat now,
   *  facing her (−x, like the stream and the monitor) — brought to her, never a turn */
  backstage: {
    pos: { x: 7.0, y: 1.12, z: 0.70 },
    size: { w: 1.7, h: 0.96 },
    euler: { x: 90, y: 270, z: 0 }
  },
  /** ⚑ S366 / J15-07 — placed from the head each frame (`SIDE_CARD`); these are only its size and a resting value */
  sidecard: {
    pos: { x: 5.0, y: 1.16, z: 0.0 },
    size: { w: 0.56, h: 0.42 },
    euler: { x: 90, y: 270, z: 0 }
  },
  /** ⚑ S370 / C1 — placed each frame between the host's screen and the front of him (`placeBanner`); a resting value */
  raidbanner: {
    pos: { x: 6.2, y: 1.2, z: 0.7 },
    size: { w: 1.3, h: 0.5484 },
    euler: { x: 90, y: 270, z: 0 }
  },
  stream: {
    /** ⚑ measured: at y 1.78 the window sat 26°–38° above the eye against a
     *  21° half-frame — out of the picture from the seat. y 1.40 / 0.64 × 0.36
     *  puts it at 2°–22°, just over the monitor's top edge, on the wall. */
    pos: { x: 5.60, y: 1.36, z: 0.70 },
    size: { w: 0.56, h: 0.315 },
    euler: { x: 90, y: 270, z: 0 }
  },
  visor: {
    /** ⚑ z 0.30, not 0.05 (2026-08-06). S76 measured the headset at 33.9° off
     *  the seat bearing against a 29.7° horizontal half-FOV — i.e. the era's
     *  opening gesture was OUTSIDE THE FRAME and the player had to drag to
     *  find it. S76 named the fix and could not apply it (the prop data was
     *  outside its fence). +0.25 m brings the bearing to ~20.8°, comfortably
     *  inside, and still clears the CRT/keyboard/folders cluster at z>=0.36.
     *  ⚑ Keep this in step with `e_headset` and `e_glasses` in
     *  data/room/reinterp_deltas.json — they move together or the visor
     *  detaches from its own prop, which is precisely what happened when the
     *  box assembly was replaced by the model and this was left where it was. */
    /** ⚑ 2026-09-01: y 0.872 → 0.800, x 5.365 → 5.352, when the five-box headset
     *  became J-Toastie's real model. Measured: the model spans y 0.75–0.845 with
     *  its face at x 5.358, so the old plane sat ABOVE the thing it belongs to and
     *  floated in front of it — exactly the detachment this comment warns about,
     *  arriving the moment the prop changed. Measured against the live mesh AABB,
     *  not re-derived from the box that is gone. */
    /** ⚑ 2026-09-01 again, with the headset moved left and enlarged (Sérgio).
     *  Measured: `e_headset` now spans x 5.303–5.537, y 0.75–0.885, z 0.015–0.305,
     *  so its face is at x 5.413 centred (0.818, 0.25) — ~24° off the seat bearing,
     *  inside the ~28.6° horizontal half-FOV. ⚑ The first move put it at z 0.16 and
     *  this plane projected to (−44, 762): off-screen left, i.e. the exact fault
     *  S76 measured and fixed, reintroduced by moving the prop without re-measuring
     *  from the seat. Bigger with it — this is
     *  no longer a legible screen you read across the room, it is the LIT GLASS of
     *  a device saying it is ready, and the reading surface moved to the laptop. */
    /**
     * ⚑ 2026-09-04 (S118) — TRANSLATED WITH ITS PROP, not re-derived. `e_headset`
     * moved (5.53, 0.75, 0.25) → (5.20, 0.90, 0.52), so this plane moves by the
     * same Δ (−0.33, +0.15, +0.27). Every measurement in the notes above — the
     * 5 mm proud of the model's face, the size, the euler — is preserved exactly,
     * because a pure translation cannot break any of them. The header's own
     * warning is the reason this is written as a delta and not as new numbers:
     * "they move together or the visor detaches from its own prop, which is
     * precisely what happened when the box assembly was replaced by the model
     * and this was left where it was."
     */
    /**
     * ⚑ S124 — z 0.52 → 0.40. Sérgio, 2026-09-07: *"we may just push the headset
     * more to the side so the person can see in their peripheral view without
     * being centered on stage."* The desk's centre belongs to the monitor now,
     * so the headset moves off it — but only as far as the FRAME allows, and
     * that limit is measured, not guessed:
     *
     *   z 0.52 → 12.7° off the seat bearing   (where it was)
     *   z 0.40 → 20.6°                        (here — as far aside as it goes)
     *   z 0.30 → 26.6°
     *   z 0.18 → 33.0°  ⚑ OUTSIDE the 29.7° horizontal half-FOV
     *
     * ⚑ 0.18 WAS TRIED AND THE WALK CAUGHT IT: 182 presses, no Close, because
     * the headset could not be aimed at from the seat and the era's one touch
     * was unreachable. That is S76's finding re-made — it moved the headset IN
     * for exactly this reason and wrote the numbers down, and I moved it back
     * out without reading them. 20.6° keeps it clearly to one side and clearly
     * in frame.
     *
     * It MOVES WITH `e_headset` and `e_headsetStand` in reinterp_deltas.json —
     * S123 learned that a screen plane and its mesh are one object.
     */
    /**
     * ⚑ 2026-09-11 — z 0.40 → 0.10, AND THE LIMIT ABOVE WAS NEVER THE FRAME'S.
     * The table in the note above stops at 20.6° with "as far aside as it goes",
     * and the reason given is that z 0.18 was tried and "the walk caught it: 182
     * presses, no Close". That was true and it was not a fact about the piece.
     * `tools/walk.mjs` projected controls only from the authored bearing, so
     * anything outside the half-FOV read as unreachable — and the FOV audit in
     * `edebea7` had already swept 36 bearings × 6 pitches across all four eras
     * and found nothing a player could not reach BY TURNING. The instrument was
     * the constraint, and the headset had been pulled back into the frame to
     * suit it. The walker turns its head now (see that file's TURN block), so
     * the constraint is gone and Sérgio's instruction can actually be carried
     * out: *"push the headset more to the side so the person can see in their
     * peripheral view without being centered on stage"* — and, on the tool
     * bending the work: *"if you hard setting forcing you that just remove it."*
     *
     *   z 0.40 → 20.6° off the seat bearing   (inside the frame: not peripheral)
     *   z 0.18 → 33.0°                        (3.3° outside — still at the chrome's corner)
     *   z 0.10 → 36.9°                        (here: clearly aside, a real glance)
     *   z 0.02 → 40.4°                        (as far as the desk goes)
     *
     * ⚑ 36.9°, NOT 33.0°, and the difference is S117's whole lesson. A control
     * sitting a few degrees past the frame edge is still in the corner when you
     * turn to it, and the corner is where the frame keeps its chrome — one
     * button landing on top of it is how this era lost its only touch once
     * already. Out is out. A pure translation of −0.30 on z, so every
     * measurement in the notes above (5 mm proud of the model's face, the size,
     * the euler) is preserved exactly, and `e_headset`, `e_headsetStand` and
     * `e_glasses` move with it.
     */
    /**
     * ⚑ S414 (UiB job 33 Part C) — TO THE DESK IN FRONT OF THE SEAT, translated with its prop again (`e_headset` (5.2, 0.9,
     * 0.1) → (5.28, 0.84, 1.0), Δ (+0.08, −0.06, +0.90)): Act III's Join in VR lights it and it must be found without a turn
     * (job 33: "so nobody has to turn to find it"; his 26-21). From the seat its face is ~23° right and ~24° down — inside the
     * computer's frame at rest and the headset's — and the headset lies on a flat pad so its top stays under the monitor's
     * bottom edge. The 36.9° above was the periphery he asked for on 7 Sept, for a device that was waiting; this one is
     * called, and what is called is brought before the eye or put where the eye already is.
     * ⚑ The headset lies on the desk under the screen (`e_headset` base (5.2, 0.76, 0.9), top 0.895), so its light lies FLAT
     * ON ITS TOP (euler 0/270/0: facing up, its 0.15 m along the headset's width): the seat sees it 22°–25° down, ~18° right,
     * under the monitor's glass and inside the computer's frame. Its old face-on pose would sit 34° down, under the frame.
     */
    /**
     * ⚑ S442 (UiB job 42 Part G; his headset, 28 Nov: "why is the headset now in front of me and why is there no lamp"; 29 Nov: "it
     * removed the mouse and replaced it with the headset") — TO THE BACK LEFT CORNER OF THE DESK, BESIDE THE MONITOR, translated with
     * its prop again: `e_headset` base (5.2, 0.76, 0.9) → (5.45, 0.76, 0.21), Δ (+0.25, 0, −0.69). The model turns 180° there (yaw
     * 90 → 270: its visor body beside the monitor, its strap at the corner); its box, and the centre of its top where this light
     * lies, are the same either way, so the light's size and euler stand. It still lies flat on its pad (S414: never lifted over the
     * glass). From the seat it never covers the monitor's glass or L's window, in any look; it ends at z 0.355, short of the
     * headset's ×1.2 monitor (xrGlass, which reaches z 0.362). Measured by tools/s442-desk-probe.mjs (BUILD_LOG S442). Everything
     * that finds the headset reads this place: the press (`rayNear` below, `hitPlane`), job 41's grip (`visorRest`, app.ts `takes`),
     * the frame's call, the walker's `(press) era4-visor`. Part C brings it to her face from here (`driveVisor`).
     */
    /**
     * ⚑ S443a (UiB job 42 Part G follow-up; his 29 Nov answer: "I feel like it could be a tiny bit closer is seems easier to click
     * on") — A LITTLE NEARER THE SEAT, ON THE SAME BEARING, translated with its prop: `e_headset` base (5.45, 0.76, 0.21) → (5.35,
     * 0.76, 0.26), Δ (−0.10, 0, +0.05). From the seat eye its centre comes 11 cm nearer (0.98 → 0.87 m) on the same bearing (30.0° →
     * 30.4°), so it is larger in every look and sits where it sat in the frame; its corner nearest the monitor stays as far from the
     * glass (25.2° → 25.0°; the glass's left edge is ~16°). Still at the back left beside the screen, left of and behind the keyboard.
     * Measured by tools/s442-desk-probe.mjs (BUILD_LOG S443a).
     */
    pos: { x: 5.35, y: 0.9, z: 0.26 },
    size: { w: 0.15, h: 0.075 },
    euler: { x: 0, y: 270, z: 0 }
  },
  /**
   * ⚑ THE LAPTOP (2026-09-01) — Era 4's opening surface, and the one that sends
   * her to the headset. Measured off the placed model's live AABB, not guessed:
   * at yaw 180 `e_laptop` spans x 5.117–5.363, y 0.75–0.979, z 0.44–0.78 — 0.246
   * deep on x by 0.34 wide on z — with its lid at the +x end leaning back, so the
   * screen faces −x, toward the seat.
   * ⚑ y 270, NOT 90. `makeScreenEntity`'s plane is single-sided with its normal
   * on +Y, so a yaw of 90 pointed the screen at the wall and the seat saw its
   * back — invisible, while still perfectly hittable, which is exactly how it
   * read: presses advancing a beat nobody could see. The visor next to it uses
   * 270 for the same reason; the workstation uses 90 because it faces the other
   * way across the room.
   * ⚑ Keep in step with `e_laptop` in data/room/reinterp_deltas.json — the visor
   * detached from its own prop the moment that prop changed and this one will do
   * exactly the same.
   * ⚑ MEASURED FROM THE MESH ITSELF, not eyeballed off renders. The GLB carries a
   * material named `Screen`, and glTF accessors carry exact min/max, so the real
   * screen rectangle is readable without guessing: local (−0.6808, 0.0791, −0.6882)
   * to (−0.6027, 0.9064, 0.6363). Through the manifest's scale 0.245, its cx/baseY
   * recentre and the prop's yaw 180, that lands at world x 5.3378 (a 19 mm slab),
   * y 0.7684–0.9711, z 0.4477–0.7722 — 0.3245 wide by 0.2027 tall, centred on
   * (0.8697, 0.610), and this plane sits 4 mm proud of that face.
   * ⚑ AND THE NORMAL SETTLES THE LEAN, which the bounding box alone cannot.
   * `Screen`'s normal is (0.9956, 0.0940, 0) — 5.39° off vertical — so the lid
   * leans back very slightly and the euler is 84.6, not the 90 the 19 mm-thin slab
   * implied nor the 67/70/74 I kept trying off renders. An axis-aligned box around
   * a tilted plane also UNDER-reports its height: 0.8273 is the projection, and the
   * true height is 0.8273/cos(5.39°) = 0.8310 local.
   * ⚑ INSET, DELIBERATELY: the mesh's `Screen` runs 0.3245 × 0.2036 world, which is
   * ~95% of the lid, so a plane at exactly that size bleeds onto the bezel edge and
   * reads as a screen too big for its own frame. 0.300 × 0.188 sits inside the
   * model's own border. Aspect 1.596 against `LOGICAL.laptop`'s 1.600 — nothing
   * stretched. Earlier passes had the plane inside the lid: hittable, advancing the
   * beat, and invisible.
   */
  laptop: {
    /** ⚑ 2026-09-04 (S118): z 0.61 → 0.86, giving the desk's sweet spot to the
     *  headset — on the stated grounds that *"the laptop is read ONCE, at the
     *  very start of the era, for three short lines, and then L moves to the
     *  visor and it is never used again."*
     *  ⚑ S123 TRIED TO PUT IT BACK (0.86 → 0.61) AND REVERTED THE SAME HOUR.
     *  The reasoning for the move is sound — under E+B the laptop IS the era
     *  and the headset is one late sequence, so the sweet spot belongs to the
     *  surface the player reads. The EXECUTION was wrong twice over, and a
     *  render showed both inside a minute:
     *    · S118 moved the MODEL (`e_laptop`) and this PLANE together. Moving
     *      only the plane tore the browser off the lid — the canvas floated in
     *      front of the desk while the laptop mesh stayed where it was. This
     *      file's own note says why: the plane is mesh-measured, so the two are
     *      one object and neither may move alone.
     *    · And 0.61 is now the HEADSET's spot (S118 gave it away deliberately).
     *      Putting the laptop back without moving the stand puts the headset
     *      through the screen.
     *  ⚑ So the relocation is a real job — model, plane and stand together,
     *  re-measured from the seat — and not a one-line z edit. Left at 0.86. */
    /**
     * ⚑ S127 — z 0.86 → 1.08, MEASURED. With the monitor in, the two planes
     * were sharing desk: the monitor's own AABB runs z 0.50–0.90 and the lid's
     * ran 0.71–1.01, so a third of the laptop sat behind the screen and read as
     * buried. The desk is 1.4 m along z (−0.09 to 1.31), so there is room; this
     * clears the monitor by 0.03 and still lands inside the top.
     * ⚑ Keep in step with `e_laptop` in data/room/reinterp_deltas.json — the
     * plane and its mesh are one object, which S123 learned by tearing them
     * apart and watching the browser float off the lid.
     */
    /** ⚑ 2026-09-12 — TURNED 24° TOWARD THE SEAT with its prop (`e_laptop` yaw
     *  180 → 156). Sérgio: "the laptop should be rotated to make sure the screen
     *  is not blocked out". The plane's offset from the prop's centre
     *  (+0.0948 on x) is rotated by the same −24° about the prop's own axis:
     *  (0.0948·cos24, 0.0948·sin24) = (+0.0866, +0.0386). Same rake, same size. */
    /** ⚑ S321 — 2026 v3: in beside the monitor so both screens read from the seat. Prop (5.12, 0.75, 1.08) yaw 162;
     *  the plane's +0.0948 offset rotated by −18°: (0.0902, 0.0293). Keep in step with `e_laptop`. */
    pos: { x: 5.2102, y: 0.8700, z: 1.1093 },
    size: { w: 0.300, h: 0.188 },
    euler: { x: 84.6, y: 252, z: 0 }
  },
  /** ⚑ S124 — the monitor's screen plane. Upright (euler x 0), facing the seat
   *  (y 270, the same bearing the laptop lid uses), centred on the desk dead
   *  ahead of the r3 seat at (4.4, 1.16, 0.7). The plane sits 0.01 m proud of
   *  `e_monBody`'s front face so it can never end up INSIDE the slab — the
   *  fault S98 paid four passes for on the laptop lid: hittable, advancing the
   *  beat, and invisible. */
  monitor: {
    /** ⚑ x 5.25, and it was found by drawing a magenta field through this very
     *  callback and moving the plane until it appeared. At 5.435 nothing
     *  rendered: the placeholder body box was 0.54 m THICK ALONG X (the size
     *  array is [x, y, z] and the yaw turns the mesh, not the array), so the
     *  screen sat inside a half-metre slab — enabled, correctly oriented,
     *  texture bound, uploading, invisible. S98's lesson on a new prop. The box
     *  is gone and the plane sits where it demonstrably draws. */
    /**
     * ⚑ 2026-09-11 — FITTED TO THE GLASS, MEASURED, not to the canvas. The note
     * this replaces argued "4:3 because the canvas is 4:3" and put a 0.432 x
     * 0.324 plane on a 0.533 x 0.288 screen: the page hung 3 cm below the glass
     * and over the stand, narrower than the bezel, and Sérgio saw it in his first
     * minute. From the GLB: the screen material spans native x ±0.00432,
     * z 0.00007..0.00475, and the model's base is at native z −0.00198; at the
     * placed scale (61.6 native→world) that is 0.533 wide, 0.288 tall, with its
     * centre 0.270 m above the desk top at 0.75 → y 1.020. The canvas now has
     * the same ratio (LOGICAL.monitor), so nothing stretches.
     */
    /** ⚑ x 5.395, not 5.315. That number was found by pushing a magenta field
     *  out of a PLACEHOLDER BOX that was 0.54 m thick (S124) — the box is gone,
     *  the GLB's front face is at ~5.40, and a plane 8 cm proud of the glass at
     *  0.9 m projects 9% larger than the cabinet it is supposed to sit in.
     *  Measured on the plate, 2026-09-11: the page overhung the body by 7 px a
     *  side when the screen material is 1.4 cm INSIDE it. 5 mm proud. */
    pos: { x: 5.395, y: 1.020, z: 0.70 },
    size: { w: 0.533, h: 0.288 },
    /** ⚑ x 82, NOT 0. This file's own workstation — Room 2's monitor, facing
     *  its chair — is `{ x: 82, y: 90 }`, and the 82 is the rake: a panel
     *  standing up, tipped back 8°. x 0 lays the plane flat and it renders
     *  edge-on as a bright line across the desk, which is exactly what the
     *  first pass drew. y is 270 rather than 90 because Room 3 is the EAST
     *  room: its seat looks along +x, so the screen has to face -x.
     *  ⚑ 2026-09-11: x 90, not 82. The rake was inherited from Room 2's panel;
     *  the Zsky model stands upright (its manifest carries no tilt), so an 8°
     *  rake put the plane's bottom edge 2 cm proud of the glass and its top
     *  edge 2 cm inside the cabinet — visible as the page's lower corners
     *  overhanging the body. A plane on a flat screen is flat. */
    euler: { x: 90, y: 270, z: 0 }
  },
  phone: {
    // y verified in-browser (Session 37): the nightstand's REAL model AABB
    // tops out ~0.73m (not the box-fallback ~0.5m) — this sits just above it.
    // Session 61: and that 0.73 was itself the bug. sideTable.glb was carrying a
    // blanket 1.9 scale nobody had measured, rendering a 1.02 x 0.73 x 0.42 m
    // slab where the room authors a 0.4 x 0.5 x 0.4 nightstand — Sérgio's "box
    // on the floor". data/room/models.json now scales it to its authored box
    // (measured top 0.500), so the phone comes down with the surface it lies on.
    // Session 66: on the nightstand's new position; REST pose only.
    // ⚑ MOVED TO THE DESK, 2026-08-21 — and I moved the PROP here first and left
    //   this behind, which is precisely the mistake I had just written a warning
    //   about for the monitor. Sérgio, on a screenshot: "there is no Phone on the
    //   table, just some boxes… the area of the phone still exists and is not
    //   inside of a phone." A lit portrait rectangle hung in mid-air over the
    //   nightstand showing 9:41 and FloppySheep, with nothing under it.
    //   ⚑ A SCREEN AND ITS DEVICE ARE ONE OBJECT IN TWO FILES. Move either and
    //   the other must follow, every time.
    // ⚑ MOVED INTO THE FRAME — 2026-08-24, and this was the worst reachability
    //   fault in the piece: THE WHOLE ENDING OF ERA 3 IS ON THIS DEVICE and it
    //   projected to (-230, 1214) on a 1280x900 viewport from the workstation seat.
    //   Off the left edge AND below the bottom. Measured at five pitches from 0°
    //   to -40°: looking down raised it (y 1214 → 308) and NEVER brought it back
    //   on screen horizontally (x stayed -90 to -230), because at z 1.16 it sat
    //   36.5° off the view axis against a 29.7° horizontal half-FOV. No amount
    //   of looking could reach it. ⚑ Now at z 0.95 / x -5.10: 19.7° off axis,
    //   comfortably inside, and 28.5° down — which a modest downward look
    //   covers, the way you look down at a phone on a desk.
    // ⚑ S149 — ON A STAND, UPRIGHT, IN FRAME (OPEN_ITEMS R3-67/72). Lying flat at
    //   desk height it projected BELOW the frame from the seat at pitch 0 (the
    //   walk: "off-screen at 221,1127"; Sérgio: "the phone is lost behind stuff")
    //   and the era's ending waited on a thing nobody could see. It stands on a
    //   16 cm dock now (`w_phoneStand`, reinterp_deltas r2), leaning back 15°,
    //   facing the seat: centre y 0.989 = dock top 0.916 + 0.076·cos15°. (12 cm
    //   left the thread's second card 48 px under the walker's frame.) Measured
    //   live from the r2 seat at pitch 0: the whole screen is in frame, bottom
    //   left, clear of the monitor's face. The prop (`w_phoneDevice`) stands on
    //   the same dock with the same lean — keep the two in step, as ever.
    // ⚑ S177 / R4-24 (his: the phone on the stand's HIGHER side, facing us): the stand
    //   turned 180°, the phone flat on its upright plate — 18.4° from vertical, measured
    //   from the mesh. Base centre (−4.955, 0.922); the screen's centre 0.0745 up the
    //   tilted axis and 6 mm proud of the body: (−4.955 − 0.0745·sin18.4° + 0.006·cos18.4°,
    //   0.922 + 0.0745·cos18.4° + 0.006·sin18.4°).
    // ⚑ S177 / R4-35: off the books, onto the desk beside the monitor — the same pose
    //   moved (−0.33, −0.156, +0.13), in line with the monitor's screen (his ruling).
    // ⚑ S178: and 9 cm toward her (his circle on the seat still: 'almost out of the desk')
    pos: { x: -5.2128, y: 0.8386, z: 1.1 },
    // ⚑ S177 — the GLASS, not the body (his: "the phone model screen limits, it cuts out
    //   of it"). 0.071 × 0.152 was the whole handset, bezels included, so the lit plane
    //   overhung its edges. Measured from the model in the room: the glass is ~88% of the
    //   width and ~78% of the height, centred; the canvas keeps its 1 : 2.
    size: { w: 0.0595, h: 0.119 },
    // the plane primitive faces +Y; (70, 90, 0) stands it up facing +x (the seat)
    // leaning 20° back — `plane.up` measured live as (+0.94, +0.34, 0).
    // ⚑ S175: (40, 90, 0) — reclined 50°, lying on the stand's slope with the body
    // ⚑ S177: (71.6, 90, 0) — reclined 18.4° on the stand's upright plate.
    euler: { x: 71.6, y: 90, z: 0 }
  }
} as const;

/** the intra-room camera SEATS the movement nodes cut to — see nodes.json's
 *  r2-tablet/r2-phone `pose`. Exported so app.ts and nodes.json's authored
 *  values can be cross-checked against the same source during review; the
 *  authoritative copy the engine actually uses is nodes.json (data-driven,
 *  per CLAUDE.md — geometry/layout may live in .ts, but a seat POSE is the
 *  kind of "layout" nodes.json already owns for the base three room seats,
 *  so the device seats follow the same home). FABLE/SÉRGIO CHECK throughout. */
export const DEVICE_SEAT_POSES = {
  // ⚑ Session 66: both seats STOPPED CRANING. S37 biased them closer and S61
  // re-aimed the phone downward, and each was the right local fix for a wrong
  // premise — that the way to read a 7 cm object lying on furniture is to put
  // your face near it. The device is lifted to the hand now (`holdDevice`),
  // so these are ordinary seated poses with a gentle downward gaze, and the
  // held pose is DERIVED from them (a retuned seat brings its device along).
  'r2-phone': { x: -2.42, y: 1.14, z: 0.12, pitch: -16, yaw: 90 }
} as const;

function makeCanvas(logicalW: number, logicalH: number, scale: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('era3Devices: 2D context unavailable');
  ctx.imageSmoothingEnabled = false;
  ctx.scale(scale, scale);
  return { canvas, ctx };
}

// drawLambMark moved to ../desktop/theme/era3.ts (Session 38, imported above)
// so both this module AND graceQueueLite.ts can use it without a circular
// import between the two (era3Devices.ts already imports GraceQueueLite;
// graceQueueLite.ts needs the same corner mark for its sign-in screen — a
// shared theme-level home avoids the cycle).

// Session 70: `drawTabletShell` is GONE from this file, and so are the theme,
// wrapText and s3_queue imports it needed. The tablet stopped being a static
// consequence surface the moment it grew a job — it now carries the comment
// thread, the template picker and its own hit rects, exactly as the workstation and
// (since S64) the phone do. Its drawing moved to `src/desktop/apps/comments.ts`
// and is reached through `graceQueueLite.drawTablet()`, the same shape S64 used
// when the phone's shell moved out. The feed itself is UNCHANGED in every
// respect but its home: same cards, same hearts, same lamb badges, same
// published still.

// Session 64: `drawPhoneShell` is GONE, and so is its private `wrapPlain`. The
// phone stopped being a static shell the moment it started carrying the era's
// break — it now owns state, a clock and hit rects exactly as the workstation does,
// so its drawing moved to `graceQueueLite.drawPhone()` beside them. Its five
// invented colours moved too, into `src/desktop/theme/era3.ts` (`phoneBg`,
// `phonePanel`, `phoneDim`, `phoneMeta`, `phoneText`) — unchanged in value, and
// no longer in breach of the palette law that says colour lives in the theme.

/**
 * ⚑ THE HELD READ (Session 66) — the era's biggest usability debt, closed.
 *
 * Sérgio, after playing it: *"when you move to markers the objects are just
 * impossible to use and to view"*, and his own fix, which is the right one:
 * *"the other objects when we jump to the marker they should come closer to us
 * so we can 'use' them."*
 *
 * The debt is old and was flagged in its own data: `data/room/nodes.json`'s
 * `_doc` has said since R28-1 that a marker is placed at the seat's own
 * floor-projected (x,z) as *"a deliberate prototype simplification"*. For a
 * ROOM seat that is fine. For a 7 cm phone lying on a nightstand it meant the
 * camera craned down at 38° from 0.77 m at an object the size of a thumbnail,
 * and the era's break — two lines from Malta and a reply field — was staged on
 * it. The content was unreadable at the seat it is read from.
 *
 * So the device comes to the hand instead. Taking a device seat lifts that
 * screen off the furniture to a HELD pose in front of the camera; leaving puts
 * it back. It is the one thing a piece whose law is *you never walk* can still
 * do honestly: you cannot cross the room, but you can pick up your own phone.
 *
 * Three properties worth keeping:
 *  - the held pose is DERIVED from the seat's own camera pose, so it cannot
 *    drift out of frame if a seat is ever retuned;
 *  - click routing needs no changes at all — `hitPlane` reads the entity's live
 *    world transform, so the reply field stays pressable while held;
 *  - the resting box prop hides while its screen is in hand (app.ts), so there
 *    is never a phone on the nightstand AND a phone in front of you.
 *
 * ROLLBACK: `holdDevice(null)` is a no-op path — delete the `holdDevice` call
 * in app.ts's `performSeatCut` and everything returns to the rest poses.
 */
export type HeldDevice = 'tablet' | 'phone' | null;

/**
 * ⚑ THE LAST UPDATE LANDS HERE (S76). `data/dialog/s4_update.json` `_docWhere`
 * carries the argument; this is the wiring. The ritual object itself is
 * unchanged and still owned by `DesktopOS` — the OS runs its clock, files its
 * ledger entry and decides when it is over. This module only decides WHERE it
 * appears, and the answer is the screen the player is actually looking at when
 * Era 3 ends: Vera's workstation, the machine that gave her the work.
 *
 * The canvas offsets centre the ritual's own 512 × 384 logical surface on the
 * workstation's 676 × 390 panel. ⚑ The dialogs keep their 1997 chrome, deliberately:
 * every update in this piece has looked like this, and the acceptance criterion
 * for the era's opening is that the last one feels like all the others.
 */
const RITUAL_OFFSET = {
  x: Math.round((LOGICAL.workstation.w - ERA1_CANVAS.width) / 2),
  y: Math.round((LOGICAL.workstation.h - ERA1_CANVAS.height) / 2)
} as const;

/**
 * ⚑ THE TRIGGER FOR IT, and it is the system's own failure, never the player
 * (CLAUDE.md; Ethics #11). E3's argument is that a person corrects testimony by
 * hand, one item at a time; the update retires the person. So it arms when the
 * correction list is EXHAUSTED — counted from the same data the workstation reads,
 * against the record's own filings, so the two cannot drift apart.
 *
 * ⚑ WHY NOT THE SPINE, which is where every other update is armed: `spine.ts`'s
 * e3 path runs through `offer('s3')` / `offer('s4')`, and the scripted sends are
 * LATENT — no beat fires that seam, the offer icon has nowhere to draw on a
 * monitor that is off, and the spine therefore waits at `e3_s3` forever. That
 * is 08_STATUS_REGISTER §7's standing note, and it is why Era 4 was unreachable
 * by ordinary clicking before this session. When the sends land, the spine
 * should take this trigger back; it is one call and it belongs there.
 */
const CORRECTION_IDS = new Set((queue.corrections as { id: number }[]).map(c => c.id));
const TOTAL_CORRECTIONS = (queue.submissions as { corrections: number[] }[])
  .reduce((n, s) => n + s.corrections.filter(id => CORRECTION_IDS.has(id)).length, 0);
/* (⚑ S428 (UiB job 38 A2 row 15) — S149's FINAL_GAP, six seconds of quiet with nothing open before the notice, is retired: the
 *  notice answers her act — forwarding the link once the review could not keep up, or closing the group after it — and comes at once.
 *  40a59042 holds it.) */
void TOTAL_CORRECTIONS;   // S149: no longer the era's trigger (see tick); kept for the review probes

/** ⚑ THE ONE TOUCH: how far in front of the eye the picture hangs once the
 *  device is on, and how big it is there. At the camera's 42° vertical FOV a
 *  0.21 m plane at 0.30 m covers ~91% of the frame's height and ~82% of its
 *  width — so the room is still there at the edges, sliding past, while the
 *  place stays exactly where it is. That margin is not a compromise; it is
 *  where the turn that does not work becomes visible. */
// ⚑ S282 (headset B, 1 Nov: the session "is out of focus… should be a little bit bigger and further from my screen, because
//   it's too close to my eyes") — 0.30 m → 0.55 m, and a touch larger in the view (≈ 54° wide, was ≈ 50°)
const WORN = { distance: 0.55, w: 0.56, h: 0.42 } as const;
/** ⚑ S447 (UiB job 42 follow-up; his answer D3 of 30 Nov: "they need to be seen in headset as well, because the coding image is so
 *  cool / shoudl be bigger, the VR headest can be more floating and occupy more space") — IN A HEADSET, FROM JUNIE'S MESSAGE ON, THE
 *  SESSION'S GLASS FLOATS LARGER: ×`WORN_GROW` about its own centre at the same distance (0.55 m: his S282 "too close to my eyes"
 *  still holds), ≈ 54° → ≈ 69° across, so her friends' own screens can be read on it (shepherd.ts `big`). It grows over
 *  `GROW_SECONDS` (smoothstep; no fade, no turn: it stays where she looks) and stays grown until the headset is set down. Only in
 *  a headset: on the computer and the phone the glass and their screens are as built. Why from Junie's message and not for the
 *  whole session: the session's own frames (its cards, the ring, the photographs, Part C's journey to the face) stay as he saw
 *  them, and the glass makes room at the moment her friends' layer takes it over. */
const WORN_GROW = 1.35;
const GROW_SECONDS = 0.6;
/** the touch is not a movement (Sérgio, 2026-08-06) — no donning animation.
 *  This is only the picture arriving, and it is short enough not to be one. */
// ⚑ S443 (UiB job 42 Part C item 7; his headset run, 28 Nov, point 28: "the VR headset should come to my face") — 0.55 → 0.9 s: what
//   travels now is the headset itself, from the desk to the face (`driveVisor`), and a journey of most of a metre needs time to be
//   seen. Still one press and no donning animation: it comes, and it is on.
const WEAR_SECONDS = 0.9;
/** ⚑ S443 — how far in front of the eye the headset's lenses are when the journey ends and the glass takes over (a cut, no fade):
 *  near enough that its body fills the view (its foam's back edge is then ~12 cm from the eye, well past the camera's near clip) */
const FACE_LENS = 0.17;
/**
 * ⚑ S366 / J15-07 (his, 11 Nov, in the headset: "the N12 moment should be a bit more on the side instead of being in
 * front of you. It is not so harsh.") — THE SIDE PLANE, headset only. The try-on's mirror (the morph of her photograph) and
 * the raid's filter card (the handle dragged back, each name on it) hang to his LEFT, `yaw` degrees off the desk seat's
 * line of sight (the host's screen is ~33° to his right and its hologram ~52°, so the two moments never share a side),
 * at the glass's own distance and size and a hand's breadth above his eye height (`rise`: when he does turn to it, the
 * glass that is always in front of his face, with the tags and the chips low on it, does not cover the card), facing him.
 * It follows his body (where he sits), never his head: turning is how he reaches it, and nothing waits for that. The browser look-modes never show it — there
 * the mirror and the card stay on the glass, in the frame as before.
 *   `seatYaw`: the desk seat's yaw (the room faces +x; PlayCanvas yaw 270). A larger yaw turns left.
 */
// ⚑ S370 / C1 (his, 11 Nov: "Since the image can fly the panel can come in front") — the plane no longer hangs at one
//   place: the ball says where it is each frame (`E4Ball.cardPose`: in front for the try-on and the naming, small at his
//   left between them, flying between the two), as a bearing off this seat's line of sight, a distance, a height against
//   the eye and a width. What stays here is the seat's heading the bearing is taken from.
const SIDE_CARD = { seatYaw: 270 } as const;
/**
 * ⚑ S370 / C1 — THE PEOPLE'S RAID BANNER'S FLIGHT (UIB_JOB_16 Part C1 step 3): from the platform's notice on the host's
 * screen (the top-left of its picture, `COMMONS.screen`, where it reads "is raiding · 41 viewers", `fromW` wide like the
 * notice) to `distance` in front of the seat, along the seat's heading (never his gaze), `rise` above the eye, `w` wide
 * (≈44° — large enough to read "transjesus.str is raiding · 41 here" from the seat), and back. Facing him all the way
 * (−x, as the screen does): it never turns, it only comes nearer. Both look-modes. At the front it is ≈44° × 19°.
 */
//   `riseFlat`: in the browser look-modes it hangs a little lower, under the corner where the glass keeps the picture
const BANNER = { distance: 1.6, rise: 0.05, riseFlat: -0.09, w: 1.3, fromW: 1.9, aspect: 216 / 512, notice: { u: 0.26, v: 0.23 } } as const;
/** how far in front of the eye each device sits when held, in metres. A phone
 *  is held closer than a tablet because it is smaller, not because it matters
 *  more — both end up subtending roughly the same angle. */
const HELD_DISTANCE = { tablet: 0.60, phone: 0.36 } as const;
const HOLD_SECONDS = 0.45;

export interface Era3Devices {
  /** call once a frame — uploads any screen whose content just changed. The
   *  phone still draws/uploads exactly ONCE (Session 37's original law,
   *  unchanged); the workstation/tablet now re-check `graceQueueLite.version`
   *  each tick and redraw+re-upload ONLY when it has actually moved (a real
   *  queue action) — never on a ticking clock, per Quest budget discipline. */
  tick(dt: number): void;
  hoverXr(ray: { p0: pc.Vec3; p1: pc.Vec3 } | null): void;
  /** ⚑ S440 (UiB job 42 Part A item 7) — the mouse over 2026's monitor: its controls show their hover (no hover in a headset:
   *  there the ray's own outline is the hover) */
  hoverMonitor(ray: { p0: pc.Vec3; p1: pc.Vec3 } | null): void;
  /** era-gate the three screens (and fire the once-only arrival witness
   *  line the first time era reaches e3+). Call from driveMorph() and the
   *  ?era= review-jump path alongside the room's own era toggles.
   *  S61 `settled`: a review jump wants the workstation already signed-in-ready,
   *  not the arrival narrative (dark → boot → install) — the same distinction
   *  os.ts's `setDesktopEra(era, settled)` draws for the E2 arrival. */
  setEra(era: EraKey, settled?: boolean, fileArrival?: boolean): void;
  closeForEraJump(): void;
  /** S61: the relocation has landed and the player is in Vera's seat — start
   *  her machine. Called by app.ts's endRelocation(), never by setEra: the
   *  boot belongs to the moment you ARRIVE, not to the moment the era flips
   *  (which is ~30 s earlier, in another room). No-op if already started. */
  beginArrival(): void;
  /** ⚑ raise a device to the hand (or `null` to put everything back) — see the
   *  HELD READ note above. `seat` is the camera pose being cut to; the held
   *  pose is computed from it, so the two can never disagree. */
  /** note the seat without moving anything — see the implementation's comment */
  noteSeat(seat: { x: number; y: number; z: number; pitch: number; yaw: number }): void;
  /** the phone is lifted off the desk right now */
  readonly phoneInHand: boolean;
  readonly phoneStoryActive: boolean;
  /** S177 — the phone's screen plane, and how far it has travelled toward the hand
   *  (0 on the stand … 1 held), so the engine can carry the handset's body with it */
  readonly phoneScreen: pc.Entity | null;
  readonly phoneLift: number;
  /** S149 — the engine lends its current look so the held phone comes to the eyes (R3-76) */
  setLookProvider(fn: () => { pitch: number; yaw: number }): void;
  /** ⚑ S270g / VR-08 — the visor carried in a hand (a room point), or null to let it go. Only while it can be put
   *  on (the laptop read, nothing failing); false when it cannot be taken. */
  carryVisor(at: pc.Vec3 | null): boolean;
  /** ⚑ S270h / VR-03 — Vera's phone in a hand (a room point), or null to set it down on its stand */
  carryPhone(at: pc.Vec3 | null): boolean;
  /** counts the phone's new content (a message landing): the hand that holds it feels it */
  readonly phoneBuzz: number;
  /** S270h — the head to place things at, in room coordinates (the engine's logical head in a headset) */
  setHeadProvider(fn: () => pc.Entity | null): void;
  /** the visor's resting place (room coordinates) — where a hand must close to take it */
  readonly visorRest: pc.Vec3 | null;
  holdDevice(which: HeldDevice, seat: { x: number; y: number; z: number; pitch: number; yaw: number }): void;
  /** screen px → world ray (from app.ts's own screenRay()) → the workstation
   *  plane's logical canvas coords, generalized for ANY plane orientation
   *  (the workstation's vertical euler differs from the tablet/phone's flat
   *  screen-up planes, so this can't reuse app.ts's toDesktop()'s
   *  fixed-axis shortcut). Returns null if the ray misses the workstation
   *  entirely, or the workstation screen isn't visible/enabled this era. Routes
   *  straight into GraceQueueLite's own handleClick — the workstation is the
   *  ONLY device with verbs this session (tablet/phone have none yet). */
  handleWorkstationPointer(ray: { p0: pc.Vec3; p1: pc.Vec3 }): boolean;
  /** ⚑ S328 — where a ray meets 2026's monitor, in the monitor's logical pixels (null off it, or off era 4): the
   *  wheel and the drag ask this before they turn the view, so Kettle's thread scrolls under them */
  monitorPoint(ray: { p0: pc.Vec3; p1: pc.Vec3 }): { x: number; y: number } | null;
  /** ⚑ S453 (UiB job 43 Part B4) — the other way round: where a point of a screen's own logical pixels is in the room (its centre
   *  without `at`); null when that screen is not up. Lamby's line in a headset ends there (xrLayer `pointTo`). */
  surfacePoint(name: 'workstation' | 'laptop' | 'monitor', at?: { x: number; y: number } | null): pc.Vec3 | null;
  /** ⚑ S429 (UiB job 38 C1) — the computer's wheel over 2016's Handset Window (or with her phone in her hand): her open thread scrolls
   *  a line at a time; true when it was the thread's (the camera's zoom does not hear it) */
  phoneWheel(ray: { p0: pc.Vec3; p1: pc.Vec3 } | null, dy: number): boolean;
  /** ⚑ S429 (C1) — the headset's thumbstick in 2016 (y down +): her open thread scrolls a line at a time */
  phoneStick(y: number): void;
  /** ⚑ S467 (UiB job 44 Part C) — the stick would scroll her phone's thread now (2016); and the lit control under the headset's ray on
   *  one of these screens (S406's ring: 2016's workstation and phone, 2026's monitor), for the press's pulse */
  phoneStickRoom(): boolean;
  xrLit(): { screen: string; id: string } | null;
  /** ?debug=1 review aid only (like __os/__tapes) — the raw offscreen
   *  canvases, for pixel-probing the shell content/lamb-marks without
   *  screenshot-chasing the 3D projection. */
  debugCanvases(): Record<string, HTMLCanvasElement>;
  /** ?debug=1 review aid only (like __os) — the live GraceQueueLite
   *  instance, so a review can drive/inspect the queue in logical workstation-
   *  canvas coordinates without the world→screen projection dance. */
  debugQueue(): GraceQueueLite;
  /** S149 — redraw counts per screen, for the review */
  debugDraws(): Record<string, number>;
  /** ⚑ S382 — Vera's notebook and Nuala's mug (src/room/veraDesk.ts): the sentence line, the walker's map, a probe */
  deskAim(ray: { p0: pc.Vec3; p1: pc.Vec3 }): { key: string; at: { x: number; y: number; z: number }; tag?: { x: number; y: number; z: number } } | null;
  deskTargets(): { id: string; x: number; y: number; z: number; r: number }[];
  deskDebug(): Record<string, unknown>;
}

/** general ray↔plane hit test for a `makeScreenEntity` plane (which spans
 *  local X × local Z, scaled to world w × h, default face normal +Y) at ANY
 *  world orientation — computed from the entity's own world transform
 *  columns rather than assuming a fixed axis-aligned plane (app.ts's
 *  toDesktop()/toWitness() both hardcode one axis each; the three Era-3
 *  screens don't share a single orientation, so this can't reuse either).
 *  column0/1/2 = the entity's rotated+scaled local X/Y/Z basis vectors
 *  (Mat4.data is column-major: indices 0-2, 4-6, 8-10; 12-14 = translation —
 *  the same convention Session 37's own euler-facing note used to verify a
 *  plane's normal sign). Returns logical pixel coords or null if the ray
 *  misses the plane's bounds. */
function hitPlane(entity: pc.Entity, wWorld: number, hWorld: number, logicalW: number, logicalH: number, ray: { p0: pc.Vec3; p1: pc.Vec3 }): { x: number; y: number } | null {
  const m = entity.getWorldTransform().data;
  const cx = m[12], cy = m[13], cz = m[14];
  const rightX = m[0], rightY = m[1], rightZ = m[2];
  const normX = m[4], normY = m[5], normZ = m[6];
  const heightX = m[8], heightY = m[9], heightZ = m[10];

  const dx = ray.p1.x - ray.p0.x, dy = ray.p1.y - ray.p0.y, dz = ray.p1.z - ray.p0.z;
  const denom = dx * normX + dy * normY + dz * normZ;
  if (Math.abs(denom) < 1e-9) return null;
  const t = ((cx - ray.p0.x) * normX + (cy - ray.p0.y) * normY + (cz - ray.p0.z) * normZ) / denom;
  if (t < 0 || t > 1) return null;

  const px = ray.p0.x + dx * t, py = ray.p0.y + dy * t, pz = ray.p0.z + dz * t;
  const ddx = px - cx, ddy = py - cy, ddz = pz - cz;

  const rightLen = Math.hypot(rightX, rightY, rightZ) || 1;
  const heightLen = Math.hypot(heightX, heightY, heightZ) || 1;
  const lx = (ddx * rightX + ddy * rightY + ddz * rightZ) / rightLen;   // world-length along local X, in [-w/2, w/2]
  const lz = (ddx * heightX + ddy * heightY + ddz * heightZ) / heightLen; // world-length along local Z, in [-h/2, h/2]

  // ⚑ S374 / J18-B2 — the plane's OWN world size (its X and Z columns: a unit plane scaled to the glass), so a hit follows
  //   the headset's bigger glass (src/room/xrGlass.ts) without being told; `wWorld`/`hWorld` are the authored size, kept
  //   for a plane that is not (yet) scaled
  wWorld = rightLen; hWorld = heightLen;
  const u = lx / wWorld + 0.5;
  // v: empirically calibrated in-browser (Session 38) against the workstation's
  // real screen — a real click on the visually-lower "Sign in" button
  // resolved to a logical y in the canvas's TOP half with `0.5 - lz/hWorld`,
  // so the sign here is `+`, not the `-` a naive mirror-of-toWitness() guess
  // would suggest. Session 37's own euler-facing note flagged exactly this:
  // "probing... rather than guessing" when a plane's orientation isn't a
  // simple shared-room yaw. Re-verify if PLACEMENT.workstation's euler ever changes.
  const v = 0.5 + lz / hWorld;
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;
  return { x: u * logicalW, y: v * logicalH };
}

/** ray↔sphere, for pressing an OBJECT rather than a screen: the shortest
 *  distance from the segment to a point. `src/engine/app.ts` has its own
 *  `rayHitsPoint` for exactly this, and it is outside this session's fence —
 *  same maths, ten lines, rather than a change to a file this session may not
 *  touch. (If the two ever disagree, app.ts's is the original.) */
function rayNear(
  ray: { p0: pc.Vec3; p1: pc.Vec3 }, at: { x: number; y: number; z: number }, radius: number
): boolean {
  const dx = ray.p1.x - ray.p0.x, dy = ray.p1.y - ray.p0.y, dz = ray.p1.z - ray.p0.z;
  const len2 = dx * dx + dy * dy + dz * dz;
  if (len2 < 1e-9) return false;
  const t = Math.max(0, Math.min(1,
    ((at.x - ray.p0.x) * dx + (at.y - ray.p0.y) * dy + (at.z - ray.p0.z) * dz) / len2));
  const cx = ray.p0.x + dx * t - at.x;
  const cy = ray.p0.y + dy * t - at.y;
  const cz = ray.p0.z + dz * t - at.z;
  return cx * cx + cy * cy + cz * cz <= radius * radius;
}

export function buildEra3Devices(app: pc.Application): Era3Devices {
  // S76: there IS a room, so the last update draws on the workstation and Daniel's
  // Era-3 monitor stays off. `?flat=1` never reaches this line — see
  // src/desktop/apps/space.ts's `roomIsMounted`.
  claimRoomMount();
  type Screen = {
    name: keyof typeof PLACEMENT;
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    tex: pc.Texture;
    entity: pc.Entity;
    dirty: boolean;
    logical: { w: number; h: number };
    /** ⚑ the visor: its pixels are drawn by `DesktopOS`, not here. The redraw
     *  loop below only uploads it — this module never touches that canvas's
     *  context, because the piece has ONE UI surface and this is a second
     *  mount of it, not a second copy. */
    external?: boolean;
    /** ⚑ HOW THIS SCREEN REDRAWS ITSELF, and it exists because the redraw loop
     *  used to hardcode `if (workstation) … else drawPhone(…)`. `add()` has
     *  always taken a draw callback and the loop has always ignored it, so every
     *  screen that was not the workstation got the PHONE's picture. That was
     *  invisible while there were only two of them; the moment Era 4's laptop
     *  arrived it rendered a phone lock screen on a laptop lid, hittable and
     *  correct in every other respect. The callback the caller passed is now the
     *  one that runs. */
    draw?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
    /** if present, checked each tick; the screen redraws+re-uploads ONLY
     *  when this value has changed since the last tick (dirty discipline —
     *  never a bare per-frame redraw). Screens without one (the phone) draw
     *  once at construction and never again, per Session 37's original law. */
    versionOf?: () => number;
    lastVersion?: number;
    /** where this screen LIVES when nobody is holding it (see HELD READ) */
    restPos: pc.Vec3;
    restEuler: pc.Vec3;
    /** the pose it is travelling toward, and how far along it is (0 = rest) */
    heldPos?: pc.Vec3;
    heldEuler?: pc.Vec3;
    xrHover?: XrRect | null;
    xrScale?: boolean;
    holdK: number;      // 0 = on the furniture, 1 = in the hand
    holdTo: number;     // the target for holdK
  };
  const screens: Screen[] = [];
  let xrRay: { p0: pc.Vec3; p1: pc.Vec3 } | null = null;
  /** ⚑ the phone is IN HER HAND — the one piece of state that decides whether a
   *  press on it means "pick it up" or "use it". Nothing else in the era
   *  branches on it, and putting it down is always available. */
  let phoneHeld = false;
  /** S149 — how many times each screen was redrawn (`?debug=1` probe) */
  const drawCounts: Record<string, number> = {};
  /** S149 — the engine's current look (yaw/pitch incl. the drag), for the held pose */
  let lookNow: (() => { pitch: number; yaw: number }) | null = null;
  let lastSeat: { x: number; y: number; z: number; pitch: number; yaw: number } | null = null;
  // ⚑ THE LIFT's one wire: the workstation's break reaches the ROOM's light through
  // cluster.ts's module-level hook, because app.ts (which owns both halves) is
  // outside this session's file fence. See cluster.ts's E3_LIFT.
  const graceQueueLite = new GraceQueueLite({ onLight: setEra3Lift });
  // ⚑ THE DAY'S OTHER JOBS (ERA3_BUILD_PLAN stage 4). Each is a self-contained
  //   `TaskSurface` in src/desktop/apps/; mounting one gives it a tile on the
  //   board and nothing else in this file has to know it exists. A job that is
  //   not mounted has no tile, which is how the board grows without ever
  //   showing a tile that does nothing.
  graceQueueLite.mountTask(new ClearCommentsApp());
  graceQueueLite.mountTask(new FamilyCallsApp());
  graceQueueLite.mountTask(new PodcastOrderApp());
  graceQueueLite.mountTask(new StoryCutTask());
  graceQueueLite.mountTask(new CourseBuilder());
  graceQueueLite.mountTask(new YourRecordApp());   // S144: the file inside the platform
  graceQueueLite.mountTask(new RecommendTask());   // S192: Tag the video — the recommendation event, 2016
  graceQueueLite.mountTask(new GroupTask());       // S200: Post to the group — the platform's own frame
  graceQueueLite.mountTask(new PlacesListApp());   // S332: the places list — The Wick, added to the places to avoid
  /** ⚑ S382 (job 22 A2/A3) — the notebook that comes to her hand, and Nuala's mug, made perceptible */
  const desk = buildVeraDesk(app, graceQueueLite, {
    head: () => camera(),
    blocked: () => graceQueueLite.wickConducting || !!e4Bridge()?.update()?.installing
  });

  function add(name: keyof typeof PLACEMENT, logical: { w: number; h: number; scale: number }, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, opts: { versionOf?: () => number; transparent?: boolean } = {}): void {
    const { canvas, ctx } = makeCanvas(logical.w, logical.h, logical.scale);
    draw(ctx, logical.w, logical.h);
    // S177: the phone is a dense 2016 display, not pixel art. W1-F1: the monitor and the lid are pixel art SEEN SMALL —
    //   mipmaps for the shrink, nearest kept for the magnify (see makeScreenTexture)
    // S346: every device screen samples as a screen now (mips + max anisotropy + linear) — straight lines at any angle
    const tex = makeScreenTexture(app, canvas, 'screen');
    const place = PLACEMENT[name];
    const entity = makeScreenEntity(`era3-device-${name}`, tex, place.size.w, place.size.h, opts.transparent === true);
    entity.setLocalPosition(place.pos.x, place.pos.y, place.pos.z);
    entity.setLocalEulerAngles(place.euler.x, place.euler.y, place.euler.z);
    entity.enabled = false; // setEra() decides visibility
    app.root.addChild(entity);
    screens.push({
      name, canvas, ctx, tex, entity, dirty: true, draw, logical: { w: logical.w, h: logical.h },
      versionOf: opts.versionOf, lastVersion: opts.versionOf ? opts.versionOf() : undefined,
      restPos: new pc.Vec3(place.pos.x, place.pos.y, place.pos.z),
      restEuler: new pc.Vec3(place.euler.x, place.euler.y, place.euler.z),
      holdK: 0, holdTo: 0
    });
  }

  /**
   * The held pose, derived from the seat's camera pose. `pitch`/`yaw` are the
   * camera's own, so "in front of the eye" is computed rather than authored —
   * a retuned seat drags its held device with it and cannot leave it behind.
   *
   * The plane primitive faces +Y, which is why the euler is (90 + pitch, yaw,
   * 0) rather than the camera's own angles: PLACEMENT.workstation already uses the
   * same +90 convention to stand a screen upright, and the pitch term tilts the
   * device to meet a downward gaze the way a held object actually does.
   */
  function heldPoseFor(name: keyof typeof PLACEMENT, seat: { x: number; y: number; z: number; pitch: number; yaw: number }): { pos: pc.Vec3; euler: pc.Vec3 } {
    const dist = name === 'phone' ? HELD_DISTANCE.phone : HELD_DISTANCE.tablet;
    const p = seat.pitch * Math.PI / 180;
    const y = seat.yaw * Math.PI / 180;
    const fwd = new pc.Vec3(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
    return {
      pos: new pc.Vec3(seat.x + fwd.x * dist, seat.y + fwd.y * dist, seat.z + fwd.z * dist),
      euler: new pc.Vec3(90 + seat.pitch, seat.yaw, 0)
    };
  }

  /**
   * The workstation's own draw, plus the ritual composited over it. `ritualTick`
   * moves once per frame while a ritual is up — the dirty-upload law's own
   * exception for "a beat that is genuinely animating" (the changelog types on,
   * the progress bar stutters), and it stops the instant the ritual is over.
   *
   * ⚑ S87 — AND THE E3 SEND OFFER (s3/s4), same offset, same reason: Daniel's
   * monitor is dead through the whole of E3 (S61), so the offer that used to
   * have nowhere to draw (`os.ts`'s own blackout, see that condition's own
   * comment) composites here instead — icon first, then its dialog once
   * opened, never both at once with the ritual (the ritual and a send offer
   * are never live at the same moment; `sendOfferPending` holds the spine's
   * breath while a summons is up, same law the felt window and E4 already use).
   */
  // ⚑ S357fr / 16-3 (his 21 Nov ruling 12: "The 'Wick' the card keeps on moving") — THE CARD RESTS. S327 (T32) raised it
  //   once at sign-in and S332 a second time after the places list, stamped BANNED at the top of the rise; S359 (H21) kept
  //   both rises on the desk (a 3 cm lift, a tip toward the seat, ×1.5, four seconds each). So it moved by itself twice, and
  //   nothing she did asked it to. It now lies still, flat on the desk by the notepad, printed face up, for the whole era.
  //   The BANNED stamp still lands (one redraw, one upload) when The Wick is on the places to avoid and Orla's invitation
  //   has been read — on the card where it lies, nothing lifted.
  const WICK_REST = { x: -4.95, y: 0.752, z: 1.25 };   // S327 / T32: on the desk beside the notepad
  let wickStamped = false;
  const stampWick = (): void => {
    if (wickStamped) return;
    wickStamped = true;
    const plane = app.root.findByName('w_wickCard-print') as pc.Entity | null;
    const mat = plane?.render?.material as pc.StandardMaterial | undefined;
    const tex = mat?.diffuseMap;
    const src = tex?.getSource() as HTMLCanvasElement | undefined;
    const c2 = src?.getContext?.('2d');
    if (!tex || !src || !c2) return;
    stampBanned(c2, src.width, src.height);
    tex.upload();
  };
  const tickWick = (_dt: number, era: string): void => {
    const card = app.root.findByName('w_wickCard') as pc.Entity | null;
    if (!card) return;
    // The printed paper is already a plane; its backing box would add a draw after unbatching.
    if (card.render) card.render.enabled = false;
    // ⚑ S327 / T32 (his 8 Nov: "the hick is still floating and it should be on the table next to the notepad") — the card
    //   lies flat on the desk beside the notepad, printed face up, its top edge away from the seat so it reads from the
    //   chair. Held there every frame, so no fold or morph can leave it standing in the air. (S357fr: and nothing moves it.)
    card.setPosition(WICK_REST.x, WICK_REST.y, WICK_REST.z); card.setEulerAngles(-90, 90, 0);
    if (!wickStamped && era === 'e3' && graceQueueLite.wickBanReady) { graceQueueLite.takeWickBan(); stampWick(); }
  };
  let ritualTick = 0;
  /** ⚑ S437 — the ritual's picture as last drawn (update.ts `stillKey`; 'shut' while none is open) */
  let ritualKey: string | null = 'shut';
  function drawWorkstation(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    graceQueueLite.draw(ctx, w, h);
    const ritual = e4Bridge()?.update();
    // ⚑ S368 / F06 — the update notice opens over the board, clear of the Handset Window's reserved column
    if (ritual) ritual.noticeCenterX = Math.round((w - MIRROR_W - 4) / 2) - RITUAL_OFFSET.x;
    if (ritual?.open) {
      // ⚑ the ritual names its own ground — the install and restart are black,
      //   the arriving EULA is Era 4's field. Hardcoding black here left a
      //   visible seam around the one screen that is meant to be seamless.
      if (ritual.fullScreen) px(ctx, 0, 0, w, h, ritual.ground);
      ctx.save();
      ctx.translate(RITUAL_OFFSET.x, RITUAL_OFFSET.y);
      ritual.draw(ctx);
      ctx.restore();
      // ⚑ S423 (his headset, 20 Nov, over the install: "handset window, no handset, we don't need that message") — the
      //   Handset Window's "This device is no longer supported. Phone disconnected." no longer lies over the changelog
      //   (one voice at a time: the changelog's own last line says it, "- phone link: not supported"). The phone still
      //   disconnects (`disconnectPhone`, in tick); only the notice is gone. Was: graceQueueLite.drawDisconnected(ctx, w).
      return;
    }
    if (e4Bridge()?.sendOfferActive()) {
      ctx.save();
      ctx.translate(RITUAL_OFFSET.x, RITUAL_OFFSET.y);
      e4Bridge()?.drawSendOfferExternal(ctx);
      ctx.restore();
    }
  }

  add('workstation', LOGICAL.workstation, drawWorkstation,
    { versionOf: () => graceQueueLite.version + ritualTick + (e4Bridge()?.sendOfferVersion() ?? 0) });
  // Session 70: the tablet takes its OWN version, exactly as the phone did in
  // S64 — it now has state the workstation knows nothing about (an open thread, a
  // selected comment, arrivals landing on their own schedule), and a comment
  // arriving must not re-upload the 676x390 workstation panel beside it.
  // ⚑ THE TABLET IS GONE — 2026-08-21, Sérgio: Era 3 is DESKTOP + PHONE.
  //   Its screen, its seat, its movement node and its room prop are all removed.
  //   ⚑ WHAT THIS ORPHANS, DELIBERATELY AND TEMPORARILY: `comments.ts` drew only
  //   here, so the comment thread — the recruitment floor, where Vera replies to
  //   strangers with pinned templates that silently flag accounts — has no
  //   surface until ERA3_BUILD_PLAN stage 4 rebuilds it as a DESKTOP task
  //   ("Clear the comments"). That is where it belongs: they are her employer's
  //   words and they should sit on her employer's screen.
  //   `graceQueueLite.drawTablet`/`tabletFeed`/`tabletVersion` and comments.ts
  //   are all LEFT INTACT for that stage. ⚑ Note for whoever wires it: comments
  //   is authored 216 × 297 logical px — portrait, tablet-shaped — and will need
  //   reflowing to a landscape window.
  // Session 64: the phone no longer draws once and never again (S37's law) —
  // it carries the era's break, so it takes its OWN version counter. The
  // dirty-upload law is unchanged, only widened: `phoneVersion` moves on a real
  // change (the message arriving, the message opening, the caret) and the
  // caret's blink therefore never re-uploads the workstation or the tablet.
  // ⚑ Era 4 opens here now. Drawn by the shell (same arrangement the visor uses:
  //   the room owns WHERE it appears, `space.ts` owns what is on it), and it
  //   re-uploads only when its own line moves.
  // ⚑ `+ 1` ONCE THE SHELL EXISTS, and without it this screen is blank forever.
  //   `add()` draws once at build time, when Era 4's shell does not exist yet, so
  //   the first paint is empty; the redraw only happens when `versionOf` MOVES,
  //   and `laptopVersion` sits at 0 until the first press. The canvas therefore
  //   stayed white through the whole beat it is supposed to be carrying — visible,
  //   hittable, and empty. Stepping the version when the shell arrives is what
  //   makes the era's opening line actually appear on the machine.
  /**
   * ⚑ THE LAPTOP IS THE HEADSET'S MIRROR once the device is on — Sérgio's own
   * idea, and it is the right one: *"we can simulate the PCVR setup, so in a way
   * the screen of the laptop can be replicating the image we seen inside of the
   * headset. Like if it was the Meta Desktop functionality or the SteamVR."*
   *
   * That is exactly what those runtimes do, and it does three things at once for
   * this piece. It gives the laptop a reason to still be on. It means the room
   * can SEE what is being shown to her, from outside her head, which is the
   * era's whole argument about being watched while being cared for. And it is the
   * connection to the End Sérgio asked for: when the shell hands off, the mirror
   * is what is left running on the desk.
   *
   * The image is the shell's own canvas, drawn straight in — the same surface the
   * visor is textured with, which is what makes it a mirror rather than a second
   * screen with its own opinions.
   */
  add('laptop', LOGICAL.laptop, (ctx, w, h) => {
    const sh = e4Bridge()?.shell();
    if (!sh) return;
    // ⚑ THE MIRROR STOPS AT THE HAND-OFF, and checking this first is the whole
    //   beat. `worn` stays true after the shell hands the piece to the Close, so
    //   the mirror branch kept winning and the laptop showed a live session that
    //   had ended — an empty "Headset — mirroring" field, which is worse than
    //   either state on its own. The machine is still on; it is not still
    //   watching. `drawLaptop` owns what a stopped machine shows.
    if (sh.handedOffToClose) {
      /**
       * ⚑ AND THE LAST BEAT OF THE PIECE PLAYS HERE (S101). Once the close
       * ritual is under way the lid mirrors the OS canvas again — the same
       * `drawImage` the worn mirror uses — because that canvas is where the
       * ritual is drawn and, in Era 4, that canvas is the VISOR: a plane this
       * module has deliberately switched off by now. Without this the dark beat
       * and `Your update has failed.` — the sentence the whole work is named
       * after — rendered onto a surface that is not in the room any more.
       * The machine that survives is the one that says it.
       */
      // ⚑ …and only from the DARK BEAT on (`fullScreen` = install|restart). The
      //   spine arms the close ritual the instant the shell hands off, so its
      //   own notify card is already open while the laptop is still showing "L
      //   is still here." — mirroring it then would replace the lid's own card
      //   with a scaled copy of a dialog whose button is somewhere else, and the
      //   press would land on nothing. The lid keeps its card until the card is
      //   pressed; what follows is the ritual, and that is what gets mirrored.
      const ritual = e4Bridge()?.update();
      const os = e4Bridge()?.canvas();
      if (ritual?.open && ritual.fullScreen && os) { sh.drawCloseMirror(ctx, w, h, os); return; }
      sh.drawLaptop(ctx, w, h);
      return;
    }
    // ⚑ 2026-09-12: the lid does not mirror the headset any more (Sérgio: "the
    //   laptop doesn't make sense being mirrored"). It is L's console — and
    //   while the device is on her face it says only that a session is running.
    sh.drawLaptop(ctx, w, h);
  },
    { versionOf: () => {
      const sh = e4Bridge()?.shell();
      // `version` is included from `worn` on so the mirror follows the picture,
      // and `handOff()` bumps it too, which is what repaints the stopped state.
      // ⚑ …and `ritualTick` while the close ritual runs, for the same reason the
      // workstation's own version does it: the dark beat is an animation, and a
      // mirror that only repaints on a press would hold a still frame through it.
      const ritual = e4Bridge()?.update();
      return sh ? 1 + sh.laptopVersion + (sh.worn ? sh.version : 0)
        + (ritual?.open && ritual.fullScreen ? ritualTick : 0) : 0;
    } });
  /**
   * ⚑ S124 — THE MONITOR, and Era 4 gets its desktop back.
   *
   * CLAUDE.md: *"One UI surface: all interaction lives on the offscreen 2D
   * desktop canvas, textured onto the monitor mesh."* Every era obeyed that
   * except Era 4, which put its whole self on a headset — and that is a large
   * part of why the era has never felt like the rest of the piece. The browser
   * draws here now, at the canvas's own size, on a monitor, on the desk.
   */
  add('monitor', LOGICAL.monitor, (ctx, w, h) => {
    const sh = e4Bridge()?.shell();
    if (!sh) return;
    sh.drawBrowser(ctx, w, h);
  }, { versionOf: () => {
    const sh = e4Bridge()?.shell();
    return sh ? 1 + sh.browserVersion : 0;
  } });
  /**
   * ⚑ S415 (UiB job 33 Part D) — TRANSJESUS.STR'S MOVING PICTURE, ON ITS OWN SMALL PLANE OVER THE MONITOR. The stream fills her
   * monitor (beat 11), and its picture moves at the stream's own steps; drawn into the monitor's canvas, each step re-sent the
   * whole 2130 × 1152 texture (2840 × 1536 in a headset): measured 46–82 MB a second. So the picture is a child plane of the
   * monitor's glass, exactly over the picture's rect (streamCover.ts `PICTURE`), 4 mm in front of it, with its own 960 × 660
   * canvas; the monitor is re-sent only when its own parts change (the chat, the count; ⚑ S439: no fund). It follows the glass
   * wherever it goes (the headset's ×1.2, the Close switching it off), is never pressed (nothing on the picture is a control;
   * presses go to the monitor's rects), and is on only while the picture moves: frozen, torn, dark or growing, the monitor
   * draws the picture itself. One draw call, while it is on.
   */
  let streamPic: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: pc.Texture; entity: pc.Entity; seen: number } | null = null;
  const STREAM_PIC_SCALE = 2;
  function driveStreamPicture(): void {
    const mon = screens.find((sc) => sc.name === 'monitor');
    const st = e4Bridge()?.shell()?.browser.acts.stream;
    if (!mon || !st) { if (streamPic) streamPic.entity.enabled = false; return; }
    st.planeReady = true;
    if (!streamPic) {
      const { canvas, ctx } = makeCanvas(STREAM_PICTURE.w, STREAM_PICTURE.h, STREAM_PIC_SCALE);
      const tex = makeScreenTexture(app, canvas, 'screen');
      const entity = makeScreenEntity('era4-stream-picture', tex, STREAM_PICTURE.w / LOGICAL.monitor.w, STREAM_PICTURE.h / LOGICAL.monitor.h);
      // in the glass's own units (the parent's scale is its size): the picture's centre, and 4 mm toward her
      entity.setLocalPosition((STREAM_PICTURE.x + STREAM_PICTURE.w / 2) / LOGICAL.monitor.w - 0.5, 0.004, (STREAM_PICTURE.y + STREAM_PICTURE.h / 2) / LOGICAL.monitor.h - 0.5);
      entity.enabled = false;
      mon.entity.addChild(entity);
      streamPic = { canvas, ctx, tex, entity, seen: -1 };
    }
    const on = eraNow === 'e4' && mon.entity.enabled && st.planeOn;
    if (streamPic.entity.enabled !== on) streamPic.entity.enabled = on;
    if (!on) { streamPic.seen = -1; return; }
    if (st.picVersion !== streamPic.seen) {
      streamPic.seen = st.picVersion;
      streamPic.ctx.clearRect(0, 0, STREAM_PICTURE.w, STREAM_PICTURE.h);
      st.drawPicture(streamPic.ctx, STREAM_PICTURE.w, STREAM_PICTURE.h);
      streamPic.tex.upload();
    }
  }
  add('phone', LOGICAL.phone, (ctx, w, h) => graceQueueLite.drawPhone(ctx, w, h), { versionOf: () => graceQueueLite.phoneVersion });
  /**
   * ⚑ S430 (UiB job 39 D; his headset, 26 Nov: 57–61 fps while the phone game played, 80 once he left it) — THE GAME'S OWN PLANE.
   * A small screen of its own (360 × 720: the Handset Window's phone at the ×2 it is drawn at, no mip chain — `'film'`), a child
   * of the workstation's glass 1.5 mm in front of it, laid exactly over the rect where the workstation last drew the game
   * (graceQueueLite `gameRect`). Each of the game's frames is drawn and sent here; the workstation keeps the frame it drew and is
   * not re-sent (graceQueueLite `gameOnOwnPlane`). It stands aside whenever anything could lie over the Handset Window (the
   * update's notice, install and restart; 2026's send offer): then the workstation draws the game itself, as before. Presses go
   * to the workstation's own hits behind it, unchanged. One draw call while the game is open.
   */
  const GAME_SS = 2, GAME_LIFT = 0.0015;
  /** ROLLBACK / the headset's A/B: `?gameplane=0` — the workstation draws every frame of the game again, as before S430 */
  const GAME_PLANE = runtimeQuery().get('gameplane') !== '0';
  const gameCanvas = document.createElement('canvas'); gameCanvas.width = 180 * GAME_SS; gameCanvas.height = 360 * GAME_SS;
  const gameCtx = gameCanvas.getContext('2d')!;
  const gameTex = makeScreenTexture(app, gameCanvas, 'film');
  const gamePlane = makeScreenEntity('era3-device-game', gameTex, 1, 1);
  gamePlane.enabled = false;
  const gameHost = screens.find((x) => x.name === 'workstation');
  gameHost?.entity.addChild(gamePlane);
  let gameDrawn = -1;
  const placeGame = (rit: { open?: boolean } | null | undefined): void => {
    const r = GAME_PLANE && gameHost && eraNow === 'e3' && gameHost.entity.enabled && !rit?.open && !e4Bridge()?.sendOfferActive() ? graceQueueLite.gameRect : null;
    graceQueueLite.setGamePlane(!!r);
    if (!r || !gameHost) { gamePlane.enabled = false; gameDrawn = -1; return; }
    const W = gameHost.logical.w, H = gameHost.logical.h;
    gamePlane.setLocalPosition((r.x + r.w / 2) / W - 0.5, GAME_LIFT, (r.y + r.h / 2) / H - 0.5);
    gamePlane.setLocalScale(r.w / W, 1, r.h / H);
    const v = graceQueueLite.floppy.version;
    if (v !== gameDrawn) {
      gameDrawn = v;
      gameCtx.setTransform(1, 0, 0, 1, 0, 0); gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
      gameCtx.setTransform(GAME_SS, 0, 0, GAME_SS, 0, 0);
      graceQueueLite.floppy.draw(gameCtx, 180, 360);
      gameTex.upload();
    }
    gamePlane.enabled = true;
  };
  // ⚑ 2026-09-12 — the stream: drawn by the ball, on while the Commons is on
  add('stream', LOGICAL.stream, (ctx, w, h) => {
    const sh = e4Bridge()?.shell();
    if (sh) sh.ball.drawStream(ctx, w, h);
  }, { versionOf: () => e4Bridge()?.shell()?.ball.streamVersion ?? 0 });
  add('backstage', LOGICAL.backstage, (ctx, w, h) => {
    const sh = e4Bridge()?.shell();
    if (sh) sh.ball.drawBackstage(ctx, w, h);
  }, { versionOf: () => e4Bridge()?.shell()?.ball.backstageVersion ?? 0 });
  // ⚑ S366 / J15-07 — the headset's side plane (transparent: in the raid only the card is on it)
  add('sidecard', LOGICAL.sidecard, (ctx, w, h) => {
    const sh = e4Bridge()?.shell();
    if (sh) sh.ball.drawSide(ctx, w, h);
  }, { versionOf: () => e4Bridge()?.shell()?.ball.sideVersion ?? 0, transparent: true });
  // ⚑ S370 / C1 — the people's raid banner (transparent round its card)
  add('raidbanner', LOGICAL.raidbanner, (ctx, w, h) => {
    const sh = e4Bridge()?.shell();
    if (sh) sh.ball.drawBanner(ctx, w, h);
  }, { versionOf: () => e4Bridge()?.shell()?.ball.bannerVersion ?? 0, transparent: true });

  let arrived = false;
  let eraNow: EraKey = 'e1';
  let finalArmed = false;

  // ── ⚑ THE VISOR (S76) ─────────────────────────────────────────────────────
  /** created the first time the era reaches e4, because `src/engine/app.ts`
   *  builds this module BEFORE the OS exists and the visor is textured with the
   *  OS's own canvas. Nothing about it exists in E1–E3. */
  let visor: Screen | null = null;
  let visorK = 0;            // 0 = on the stand, 1 = on your face
  let visorCarry: pc.Vec3 | null = null;   // S270g: in a hand (VR), before it reaches the face
  let growK = 0;             // ⚑ S447: 0 = the worn glass at its size, 1 = grown for her friends (WORN_GROW)
  let phoneCarry: pc.Vec3 | null = null, phoneBuzz = 0;   // S270h / VR-03
  let camEntity: pc.Entity | null = null;
  /** the camera's yaw at the moment the device went on — every later yaw is
   *  measured against it, and that difference is the whole of the turn. */
  let wornYaw = 0;
  let wasWorn = false;

  // ⚑ S270h — in a headset the head named 'camera' is the TRACKED one, in the presentation space; the room is in
  //   its own coordinates, shifted to meet it. The engine lends a head in room coordinates (`setHeadProvider`), so
  //   a worn visor or a carried phone is placed at the eyes and not a tracked head-height away from them.
  let headFn: (() => pc.Entity | null) | null = null;
  function camera(): pc.Entity | null {
    if (headFn) { const h = headFn(); if (h) return h; }
    if (!camEntity) {
      const found = app.root.findByName('camera');
      if (found instanceof pc.Entity) camEntity = found;
    }
    return camEntity;
  }

  function ensureVisor(): void {
    if (visor) return;
    const source = e4Bridge()?.canvas();
    if (!source) return;
    const place = PLACEMENT.visor;
    const tex = makeScreenTexture(app, source, 'screen');   // S346 (was W1-F1's 'minify'): 1536 px of glass worn at ~900 screen px, and ~100 on its stand
    // ⚑ S104 — TRANSPARENT, so the ready state can be a GLOW and not a slab.
    //   The plane's alpha now comes from the canvas: where the shell draws
    //   nothing, there is nothing on the headset's face. See `E4Shell.draw`'s
    //   ready branch — S101 ruled "ready is a glow, not a screen" and then kept
    //   painting an opaque field under it, which is precisely the black
    //   rectangle Sérgio has complained about twice.
    const entity = makeScreenEntity('era4-visor', tex, place.size.w, place.size.h, true);
    entity.setLocalPosition(place.pos.x, place.pos.y, place.pos.z);
    entity.setLocalEulerAngles(place.euler.x, place.euler.y, place.euler.z);
    entity.enabled = false;
    app.root.addChild(entity);
    visor = {
      name: 'visor', canvas: source, ctx: null as unknown as CanvasRenderingContext2D,
      tex, entity, dirty: true, external: true,
      logical: { w: LOGICAL.visor.w, h: LOGICAL.visor.h },
      versionOf: () => e4Bridge()?.shell()?.version ?? 0,
      lastVersion: -1,
      restPos: new pc.Vec3(place.pos.x, place.pos.y, place.pos.z),
      restEuler: new pc.Vec3(place.euler.x, place.euler.y, place.euler.z),
      holdK: 0, holdTo: 0
    };
    screens.push(visor);
  }

  /** the plane primitive faces +Y; tipping it 90° about its own X turns that
   *  normal into the camera's +Z, i.e. straight back at the eye. Composed with
   *  the camera's own world rotation, that is "hung in front of your face" —
   *  and it is read from the camera's live transform rather than rebuilt out of
   *  euler angles, which do not survive the round trip (a rig yaw of 270 reads
   *  back off the child camera as 68.78° — measured in-browser, S76). */
  const TIP = new pc.Quat().setFromEulerAngles(90, 0, 0);
  const restQuat = new pc.Quat();
  const wornQuat = new pc.Quat();
  const nowQuat = new pc.Quat();
  const wornPos = new pc.Vec3();
  const nowPos = new pc.Vec3();

  /**
   * ⚑ THE PICTURE IS MOUNTED TO THE HEAD, and this is the line that does it.
   *
   * Every frame, while it is worn, the plane is placed in front of the camera's
   * own world transform. So the player turns — the one gesture this piece has
   * taught for thirty years of story, the gesture that has always worked — and
   * the place turns with them. **There is no away.**
   *
   * ⚑ NOBODY EXPLAINS THIS. There is no line, no cue, no glitch and no
   * assistant remark anywhere near it, in this file or any other. It is simply
   * true, and the player discovers it by doing the thing they have always done.
   * The only thing in the whole piece that ever mentions it is the record, once,
   * in its own administrative voice: `orientation: changed — view unchanged`.
   *
   * The room stays visible around the edges (see WORN's note), which is what
   * makes the beat legible rather than merely absolute: Maya's room slides past
   * the borders of a rectangle that does not move.
   */
  /** ⚑ S414b — the headset's model on the desk (reinterp_deltas `e_headset`), found once */
  let headsetEntity: pc.Entity | null | undefined;
  function headsetModel(): pc.Entity | null {
    if (headsetEntity === undefined || (headsetEntity && !headsetEntity.parent)) {
      const e = app.root.findByName('e_headset');
      headsetEntity = e instanceof pc.Entity ? e : null;
    }
    return headsetEntity;
  }
  // ── ⚑ S443 (UiB job 42 Part C item 7) — THE HEADSET ITSELF COMES TO HER FACE ──
  /** its rest on the desk (local to its parent, and in the world), taken while it lies there and nothing of ours has moved it */
  let modelRestLocal: { p: pc.Vec3; q: pc.Quat } | null = null;
  const modelRestWorld = { p: new pc.Vec3(), q: new pc.Quat() };
  let modelMoved = false;
  /** where a journey began (the desk, or the hand that brought it up), in the world */
  const journeyFrom = { p: new pc.Vec3(), q: new pc.Quat() };
  let lastK = 0;
  /** the centre of its lenses in its own frame (measured once from its `Lens` meshes), so the lenses meet the eyes */
  let lensLocal: pc.Vec3 | null = null;
  const faceQ = new pc.Quat(), faceP = new pc.Vec3(), nowP2 = new pc.Vec3(), nowQ2 = new pc.Quat(), tmpV = new pc.Vec3(), tmpM = new pc.Mat4();
  /** the model's own frame turned so its lenses face back along `look` (its front plate, native +X, faces away from the eye) */
  const LENS_TO_EYE = new pc.Quat().setFromEulerAngles(0, 90, 0);
  const LENS_TO_TARGET = new pc.Quat().setFromEulerAngles(0, -90, 0);
  function measureLens(model: pc.Entity): pc.Vec3 | null {
    const all: pc.Vec3[] = [], lens: pc.Vec3[] = [];
    for (const r of model.findComponents('render') as pc.RenderComponent[]) {
      for (const mi of r.meshInstances) { const c = mi.aabb.center.clone(); all.push(c); if (/lens/i.test(mi.material?.name ?? '')) lens.push(c); }
    }
    const pts = lens.length ? lens : all;
    if (!pts.length) return null;
    const c = pts.reduce((a, b) => a.add(b), new pc.Vec3()).mulScalar(1 / pts.length);
    return model.getWorldTransform().clone().invert().transformPoint(c);
  }
  /** place the model so its lenses are at `at`, turned by `q` (world) */
  function placeModel(model: pc.Entity, at: pc.Vec3, q: pc.Quat): void {
    const s = model.getWorldTransform().getScale(tmpV).clone();
    const off = lensLocal ? new pc.Vec3(lensLocal.x * s.x, lensLocal.y * s.y, lensLocal.z * s.z) : new pc.Vec3();
    model.setPosition(at.clone().sub(q.transformVector(off)));
    model.setRotation(q);
  }
  /**
   * ⚑ S443 — THE HEADSET ITSELF COMES TO HER FACE (his headset run, 28 Nov, point 28: Shepherd's "Join in VR": "the VR headset should
   * come to my face"). Until S443 the model vanished from the desk the frame it was pressed and a flat glass flew to the eyes. Now the
   * device makes the journey, in the held-device grammar (heldDevice.ts: lifted to the eye, face on, smoothstep; no fade, no
   * conducted turn): from where it lies on the desk (or from the hand that carried it) it rises to in front of her eyes, its lenses
   * turned to them and its front plate away, upright, and grows to fill the view; at the end of it (`FACE_LENS` from the eye) it is
   * on — the model goes and the glass (the session) is there, a cut. Set down (the session dies in it; the glitch's end), it makes
   * the same journey back to the desk, and lies where it lay. Carried in a hand (job 41's grip, VR), the model is what the hand
   * holds, its lenses turned to the eyes. The glass is hidden while the model travels or is held (the visor plane's gate below).
   */
  /** its strap (the GLB's `Strap_Cube.003`): it reaches ~19 cm behind the lenses, so on its way to the face it would cross the eyes.
   *  It is on the desk with the headset, and off while the headset travels or is held — what comes to her face is the body, its
   *  lenses and foam (the inside of a headset, as it is put on) */
  let strapNode: pc.GraphNode | null | undefined;
  function strapOf(model: pc.Entity): pc.Entity | null {
    if (strapNode === undefined || (strapNode && !strapNode.parent)) strapNode = model.findOne((n) => /^Strap/.test(n.name)) ?? null;
    return strapNode instanceof pc.Entity ? strapNode : null;
  }
  function driveModel(cam: pc.Entity | null): void {
    const model = headsetModel();
    if (!model) return;
    const atRest = visorK === 0 && !visorCarry;
    const strap = strapOf(model);
    if (strap && strap.enabled !== atRest) strap.enabled = atRest;
    if (atRest) {
      if (modelMoved && modelRestLocal) { model.setLocalPosition(modelRestLocal.p); model.setLocalRotation(modelRestLocal.q); modelMoved = false; }
      else { modelRestLocal = { p: model.getLocalPosition().clone(), q: model.getLocalRotation().clone() }; }
      modelRestWorld.p.copy(model.getPosition()); modelRestWorld.q.copy(model.getRotation());
      if (!lensLocal && model.enabled) lensLocal = measureLens(model);
      if (!model.enabled) model.enabled = true;
      lastK = 0;
      return;
    }
    if (visorK >= 1 || !cam) { if (model.enabled) model.enabled = false; lastK = visorK; return; }
    if (!model.enabled) model.enabled = true;
    const eye = cam.getPosition();
    if (visorK === 0 && visorCarry) {
      // in the hand: its lenses at the carry point, turned to the eyes (lookAt's −Z to the eye, then the model's −X onto it)
      tmpM.setLookAt(visorCarry, eye, pc.Vec3.UP);
      nowQ2.setFromMat4(tmpM).mul(LENS_TO_TARGET);
      placeModel(model, visorCarry, nowQ2);
      modelMoved = true; lastK = 0;
      journeyFrom.p.copy(visorCarry); journeyFrom.q.copy(nowQ2);
      return;
    }
    // on its way (up, or back down): from where the journey began to in front of the eyes
    if (lastK === 0 && !modelMoved) { journeyFrom.p.copy(modelRestWorld.p); journeyFrom.q.copy(modelRestWorld.q); }
    else if (lastK >= 1) {
      // coming down from the face: back to where it lay
      journeyFrom.p.copy(modelRestWorld.p); journeyFrom.q.copy(modelRestWorld.q);
    }
    faceQ.copy(cam.getRotation()).mul(LENS_TO_EYE);
    faceP.copy(eye).add(tmpV.copy(cam.forward).mulScalar(FACE_LENS));
    const k = visorK * visorK * (3 - 2 * visorK);
    // the start is the model's own pose (its base): turn it into the lens's place, so the lenses travel on a straight line
    if (!modelMoved && lastK === 0) {
      const s = model.getWorldTransform().getScale(tmpV).clone();
      const off = lensLocal ? new pc.Vec3(lensLocal.x * s.x, lensLocal.y * s.y, lensLocal.z * s.z) : new pc.Vec3();
      journeyFrom.p.copy(modelRestWorld.p).add(modelRestWorld.q.transformVector(off));
    }
    if (lastK >= 1) {
      const s = model.getWorldTransform().getScale(tmpV).clone();
      const off = lensLocal ? new pc.Vec3(lensLocal.x * s.x, lensLocal.y * s.y, lensLocal.z * s.z) : new pc.Vec3();
      journeyFrom.p.copy(modelRestWorld.p).add(modelRestWorld.q.transformVector(off));
    }
    nowP2.lerp(journeyFrom.p, faceP, k);
    nowQ2.slerp(journeyFrom.q, faceQ, k);
    placeModel(model, nowP2, nowQ2);
    modelMoved = true;
    lastK = visorK;
  }
  /** ⚑ S443 — the glass is away while the model travels or is in a hand (the plane's gate reads it) */
  function glassAway(): boolean { return (visorK > 0 && visorK < 1) || !!visorCarry; }
  function driveVisor(dt: number): void {
    const shell = e4Bridge()?.shell();
    if (!visor || !shell) return;
    const cam = camera();
    const worn = shell.worn;
    // ⚑ the glitch plays ON HER FACE (S101). `worn` is false for the whole of
    //   it — the shell has left that stage — so the pose target is taken from
    //   `pinned` instead, and the device eases back to its stand only once the
    //   picture has finished failing.
    const pinned = shell.pinned;
    /** the direction the camera is looking, as a compass bearing in degrees.
     *  Taken from the forward vector, which is unambiguous; see TIP's note. */
    const bearing = (): number => {
      const f = cam ? cam.forward : null;
      return f ? Math.atan2(-f.x, -f.z) * 180 / Math.PI : 0;
    };
    if (worn && !wasWorn && cam) { wornYaw = bearing(); }
    wasWorn = worn;
    const target = pinned ? 1 : 0;
    if (visorK !== target) {
      const step = dt / WEAR_SECONDS;
      visorK = target > visorK ? Math.min(1, visorK + step) : Math.max(0, visorK - step);
    }
    // ⚑ S414b (UiB job 33; the coordinator's review of S414's stills B09d-host_vr_xr, B10f-break_vr_xr) — THE HEADSET GOES WITH
    //   ITS GLASS. The glass is the device's picture; the model is the device. While the glass is off the desk (lifting to her eyes,
    //   on them, or coming back down — or carried in a hand), the model is not lying on the desk under the screen as well: it is
    //   hidden, and it is there again the frame the glass is back at rest. No fade (the held-device grammar). Its pad stays. The
    //   model is kept out of the room's batch for this (app.ts `setNeverBatch`), so the toggle costs no rebatch.
    // ⚑ S443 — and since S443 the model is what makes the journey: it travels from the desk to her face (or back), and is hidden only
    //   while it is on her face (the glass is the picture then). See `driveModel`.
    driveModel(cam);
    // ⚑ S447 — her friends' layer on the glass, in a headset: it grows (it stays grown through the glitch on her face, and is back at
    //   its size once the headset is off her face)
    if (worn && !!app.xr?.active && shell.glassGrown) growK = Math.min(1, growK + dt / GROW_SECONDS);
    else if (!pinned || visorK === 0) growK = 0;
    if (visorK === 0 && visorCarry && cam) {
      // in the hand: held at the carry point, its glass turned to the eyes
      visor.entity.setPosition(visorCarry);
      visor.entity.lookAt(cam.getPosition()); visor.entity.rotateLocal(-90, 0, 0);   // its glass turned to the eyes
      return;
    }
    if (visorK === 0 || !cam) {
      visor.entity.setPosition(visor.restPos.x, visor.restPos.y, visor.restPos.z);
      visor.entity.setEulerAngles(visor.restEuler.x, visor.restEuler.y, visor.restEuler.z);
      visor.entity.setLocalScale(PLACEMENT.visor.size.w, 1, PLACEMENT.visor.size.h);
      return;
    }
    const p = cam.getPosition();
    const f = cam.forward;
    const k = visorK * visorK * (3 - 2 * visorK); // smoothstep, as the held read
    const gk = growK * growK * (3 - 2 * growK), grow = 1 + (WORN_GROW - 1) * gk;
    wornPos.set(
      p.x + f.x * WORN.distance, p.y + f.y * WORN.distance, p.z + f.z * WORN.distance
    );
    restQuat.setFromEulerAngles(visor.restEuler.x, visor.restEuler.y, visor.restEuler.z);
    wornQuat.copy(cam.getRotation()).mul(TIP);
    nowPos.lerp(visor.restPos, wornPos, k);
    nowQuat.slerp(restQuat, wornQuat, k);
    visor.entity.setPosition(nowPos);
    visor.entity.setRotation(nowQuat);
    visor.entity.setLocalScale(
      PLACEMENT.visor.size.w + (WORN.w * grow - PLACEMENT.visor.size.w) * k,
      1,
      PLACEMENT.visor.size.h + (WORN.h * grow - PLACEMENT.visor.size.h) * k
    );
    // …and the picture answers the turn, in steps, and gets nowhere.
    if (worn) shell.setLook(((bearing() - wornYaw + 540) % 360) - 180);
  }

  /**
   * ⚑ S366 / J15-07 — the headset's side plane, each frame: told whether a headset is on (the ball then paints the mirror
   * and the filter card here and not on the glass), and, while it has something to show, hung `SIDE_CARD.yaw`° to the left
   * of the desk seat's line of sight, at the glass's distance, `rise` above the eye, facing him. Body-locked: it is placed
   * from where his head IS (x, z, height) and from the seat's fixed heading, never from where he is looking.
   */
  const sideDir = new pc.Vec3();
  const sideQuat = new pc.Quat();
  function placeSideCard(s: Screen): void {
    const sh = e4Bridge()?.shell();
    const cam = camera();
    const xrOn = !!app.xr?.active && !!cam;
    sh?.ball.setXrSide(eraNow === 'e4' && xrOn);
    // ⚑ S370 / C1 — where the picture is this frame (in front, flying, or small at his left)
    const pose = sh?.ball.cardPose ?? null;
    s.entity.enabled = eraNow === 'e4' && xrOn && !!sh && sh.ball.sideCardOn && !!pose;
    if (!s.entity.enabled || !cam || !pose) return;
    const yaw = SIDE_CARD.seatYaw + pose.yaw, r = yaw * Math.PI / 180;
    sideDir.set(-Math.sin(r), 0, -Math.cos(r));          // the plane's bearing from the eye, level
    const p = cam.getPosition();
    s.entity.setPosition(p.x + sideDir.x * pose.dist, p.y + pose.rise, p.z + sideDir.z * pose.dist);
    // facing him: the orientation of an eye looking along `sideDir`, tipped upright as the worn glass is (TIP)
    sideQuat.setFromEulerAngles(0, Math.atan2(-sideDir.x, -sideDir.z) * 180 / Math.PI, 0).mul(TIP);
    s.entity.setRotation(sideQuat);
    s.entity.setLocalScale(pose.w, 1, pose.w * 0.75);   // 4:3, like its canvas
  }

  /** ⚑ S370 / C1 — the people's banner, each frame: on while the ball says so, between the host's notice and the front */
  const bannerFrom = new pc.Vec3(), bannerTo = new pc.Vec3();
  function placeBanner(s: Screen): void {
    const sh = e4Bridge()?.shell();
    const cam = camera();
    s.entity.enabled = eraNow === 'e4' && !!sh && !!cam && sh.ball.bannerOn;
    if (!s.entity.enabled || !cam || !sh) return;
    const SC = COMMONS.screen;
    // the notice: u across the screen from its left edge as seen from the seat (−z), v down from its top; just in front
    bannerFrom.set(SC.x - 0.08, SC.y + SC.h / 2 - BANNER.notice.v * SC.h, SC.z - SC.w / 2 + BANNER.notice.u * SC.w);
    const r = SIDE_CARD.seatYaw * Math.PI / 180, p = cam.getPosition();
    const rise = app.xr?.active ? BANNER.rise : BANNER.riseFlat;
    bannerTo.set(p.x - Math.sin(r) * BANNER.distance, p.y + rise, p.z - Math.cos(r) * BANNER.distance);
    const k = sh.ball.bannerFly;
    s.entity.setLocalPosition(bannerFrom.x + (bannerTo.x - bannerFrom.x) * k, bannerFrom.y + (bannerTo.y - bannerFrom.y) * k, bannerFrom.z + (bannerTo.z - bannerFrom.z) * k);
    s.entity.setLocalEulerAngles(90, SIDE_CARD.seatYaw, 0);
    const w = BANNER.fromW + (BANNER.w - BANNER.fromW) * k;
    s.entity.setLocalScale(w, 1, w * BANNER.aspect);
  }

  function xrRoot(name: string): unknown {
    // ⚑ S327 / T07 (his 8 Nov: the update "is showing the highlight boxes from the previous panel") — while the update
    //   notice owns Vera's screen the ray aims at ITS buttons, not at the board's rects underneath it (which it outlined
    //   and snapped presses to, so Remind me later landed on a tile and "did nothing")
    if (name === 'workstation') {
      const ritual = e4Bridge()?.update();
      if (ritual?.open && ritual.visible) return { rects: xrRects(ritual).map((r) => ({ ...r, x: r.x + RITUAL_OFFSET.x, y: r.y + RITUAL_OFFSET.y })) };
      return graceQueueLite;
    }
    return e4Bridge()?.shell();
  }
  /** ⚑ S406 / H2 — the surface's own answer to "what would a press here act on?", when it has one (2016's board does) */
  function xrAsk(name: string): XrResolve | undefined {
    const root = xrRoot(name) as { xrResolve?: XrResolve } | undefined;
    return root && typeof root.xrResolve === 'function' ? (x, y) => root.xrResolve!(x, y) : undefined;
  }
  return {
    carryVisor(at) {
      const shell = e4Bridge()?.shell();
      if (at && (!visor || !shell || shell.stage !== 'closed' || visorK > 0)) { visorCarry = null; return false; }
      visorCarry = at ? at.clone() : null;
      return true;
    },
    carryPhone(at) {
      const s = screens.find((x) => x.name === 'phone');
      if (!s || !s.entity.enabled) { phoneCarry = null; return false; }
      if (at) { phoneCarry = at.clone(); phoneHeld = true; return true; }
      if (phoneCarry) {
        // set down: it eases back to its stand from where the hand left it
        s.heldPos = s.entity.getLocalPosition().clone(); s.heldEuler = s.entity.getLocalEulerAngles().clone();
        s.holdK = 1; s.holdTo = 0; phoneHeld = false;
      }
      phoneCarry = null; return true;
    },
    get phoneBuzz() { return phoneBuzz; },
    setHeadProvider(fn) { headFn = fn; },
    get visorRest() { return visor ? new pc.Vec3(visor.restPos.x, visor.restPos.y, visor.restPos.z) : null; },
    hoverXr(ray) { xrRay = ray; },
    hoverMonitor(ray) {
      const shell = e4Bridge()?.shell();
      if (eraNow !== 'e4' || !shell || shell.stage !== 'closed') return;
      const s = screens.find((sc) => sc.name === 'monitor');
      if (!s || !s.entity.enabled) return;
      const place = PLACEMENT.monitor;
      const p = ray ? hitPlane(s.entity, place.size.w, place.size.h, s.logical.w, s.logical.h, ray) : null;
      shell.hoverBrowser(p ? p.x : -100, p ? p.y : -100);
    },
    tick(dt: number): void {
      // S76: the last update's own frames — see `drawWorkstation`
      // ⚑ S437 (UiB job 41 B3; his headset, 28 Nov: the notice and the terms at 49–61 fps, 44 draws) — only when its picture
      //   changes: the notice and the terms are stills (update.ts `stillKey`), and every frame re-sent the whole 2704 × 1560
      //   workstation for them; the install, which moves, still steps every frame. And once when it closes.
      {
        const rit = e4Bridge()?.update();
        const k = rit?.open ? rit.stillKey : 'shut';
        if (k === null || k !== ritualKey) ritualTick++;
        ritualKey = k;
      }
      // ⚑ S336 — ONLY the 2016 → 2026 update disconnects Vera's phone. The same update app also runs 2003 → 2016, and
      //   without this guard her phone arrived in 2016 already disconnected: no message could ever be delivered, and
      //   the era froze for any player who came from 2003 (the jump straight into 2016 never runs that update, so
      //   every 2016-only test passed). Found by the full entrance walk, 9 Nov.
      if (eraNow === 'e3' && e4Bridge()?.update()?.installing) graceQueueLite.disconnectPhone();
      // ⚑ S149 — E3 ENDS WHEN THE GROUP HAS BEEN SEEN, AND NOTHING IS OPEN.
      //   It used to end when the WORK did (`ledger.graceQueue.length >=
      //   TOTAL_CORRECTIONS`), whatever the phone was doing — Sérgio, 2026-09-17:
      //   "an Update now pop-up appeared? I still haven't touched the phone… the
      //   phone doesn't let me do anything and the computer is forcing me to
      //   update — all wrong." (OPEN_ITEMS R3-73/80.) PROGRESSION_LAW §2.4–5: the
      //   gate is the era's last MAIN beat — the cascade, on the phone, seen —
      //   and the glitch fires only when the gate is met AND nothing is open:
      //   no job on the workstation, no phone in the hand, no card on its glass.
      //   FINAL_GAP is a beat of quiet counted only while it is clear — the
      //   count PAUSES while something is open and resumes when it is put down
      //   (it does not reset: a player who keeps opening jobs still ends the
      //   era, on the first clear moment after six clear seconds in all). The
      //   work count is no longer a trigger at all.
      // ⚑ S327 / T07 — the notice's two states, told to the platform: nothing of the board glows or speaks under it,
      //   and a deferral returns her to the board with one quiet line
      const rit = eraNow === 'e3' ? e4Bridge()?.update() : null;
      graceQueueLite.systemModal = !!(rit?.open && rit.visible);
      graceQueueLite.updateDeferred = !!rit?.deferred;
      // ⚑ S428 (UiB job 38 A2 row 15; his 26 Nov: "The automatic is 2026 not 2016") — the gate is her act at the end (graceQueueLite
      //   `updateReady`: the link forwarded, or the group closed, once "Review could not keep up." has been on her glass), and the notice
      //   comes at once, over whatever is open on the workstation (it is the system's). Only her notebook in her hand holds it (a felt
      //   object: it waits for her to put it down). (S149's six clear seconds and its open-job / phone-in-hand gate: 40a59042.)
      if (eraNow === 'e3' && !finalArmed && graceQueueLite.updateReady && !desk.notebookOpen) {
        finalArmed = true; e4Bridge()?.armFinal();
      }
      driveVisor(dt);
      // S61: the arrival (dark → boot → install → sign-in) is the only thing
      // in this module with a clock. It bumps `version` on its own quantised
      // schedule, so the redraw path below is unchanged and still fires only
      // on a real content change — never per frame. See GraceQueueLite's header.
      // ⚑ S221 — Vera's phone game does not outlive 2016: its song is the one sound that would carry on into the
      //   next era (the agent's port flagged it; the old fence-hopper had the same exposure)
      if (eraNow !== 'e3' && graceQueueLite.floppy.open) graceQueueLite.floppy.closeGame();
      graceQueueLite.phoneInHand = phoneHeld;   // S226 — Lambient waits while the phone (and Bea) is in her hand
      graceQueueLite.update(dt);
      placeGame(rit);   // S430: before the workstation is redrawn below, so it never follows a frame the plane shows
      tickWick(dt, eraNow);
      desk.tick(dt, eraNow);
      if (eraNow === 'e3' && graceQueueLite.inboxLiftPending) {
        graceQueueLite.inboxLiftPending = false;
        if (!phoneHeld && lastSeat) this.holdDevice('phone', lastSeat);
      }
      // the held read's own easing — position/rotation only, never a redraw:
      // moving a screen through the room does not change a pixel on it, so
      // this cannot dirty a canvas and the upload law below is untouched.
      for (const s of screens) {
        const immersive = !!app.xr?.active;
        if (immersive !== !!s.xrScale && s.draw) {
          s.xrScale = immersive;
          const base = LOGICAL[s.name as keyof typeof LOGICAL];
          if (base) {
            const scale = immersive ? Math.max(xrCanvasScale(), base.scale) : base.scale;   // S374: ?xrcanvas=3
            s.canvas.width = s.logical.w * scale; s.canvas.height = s.logical.h * scale;
            s.ctx.setTransform(scale, 0, 0, scale, 0, 0); s.lastVersion = undefined;
            s.draw(s.ctx, s.logical.w, s.logical.h); s.dirty = true;
          }
        }
        if (immersive && s.draw && s.entity.enabled && s.name !== 'sidecard' && s.name !== 'raidbanner') {   // S366/S370: nothing on the flying planes is pressed
          const place = PLACEMENT[s.name];
          const p = xrRay && hitPlane(s.entity, place.size.w, place.size.h, s.logical.w, s.logical.h, xrRay);
          const rects = xrRects(xrRoot(s.name)), ask = xrAsk(s.name);
          const hover = p ? xrTarget(rects, p.x, p.y, s.logical.w * 0.04 / place.size.w, ask) : null;
          if (JSON.stringify(hover) !== JSON.stringify(s.xrHover)) {
            s.xrHover = hover; s.draw(s.ctx, s.logical.w, s.logical.h); xrOutline(s.ctx, hover, rects, ask); s.dirty = true;
          }
        }
        if (s.name === 'phone' && phoneCarry) {
          // in the hand: the glass faces the eyes, the body rides it (phoneLift 1)
          const cam = camera();
          s.entity.setPosition(phoneCarry);
          if (cam) { s.entity.lookAt(cam.getPosition()); s.entity.rotateLocal(-90, 0, 0); s.entity.rotateLocal(0, 180, 0); }   // upright, facing the eyes
          s.holdK = 1; s.holdTo = 1;
          continue;
        }
        if (s.holdK === s.holdTo) continue;
        const step = dt / HOLD_SECONDS;
        s.holdK = s.holdTo > s.holdK ? Math.min(s.holdTo, s.holdK + step) : Math.max(s.holdTo, s.holdK - step);
        const k = s.holdK * s.holdK * (3 - 2 * s.holdK);
        const hp = s.heldPos ?? s.restPos;
        const he = s.heldEuler ?? s.restEuler;
        s.entity.setLocalPosition(
          s.restPos.x + (hp.x - s.restPos.x) * k,
          s.restPos.y + (hp.y - s.restPos.y) * k,
          s.restPos.z + (hp.z - s.restPos.z) * k
        );
        s.entity.setLocalEulerAngles(
          s.restEuler.x + (he.x - s.restEuler.x) * k,
          s.restEuler.y + (he.y - s.restEuler.y) * k,
          s.restEuler.z + (he.z - s.restEuler.z) * k
        );
      }
      for (const s of screens) {
        if (s.external) {
          // the visor: another module owns those pixels. Upload when the shell
          // says they changed, and never draw a stroke on them here.
          /**
         * ⚑ THE VISOR PLANE IS NOT ALWAYS THERE, and this is per-FRAME on purpose.
         * Sérgio: *"there is still a black screen on top of the VR headset."* It is
         * a lit surface, and a lit surface with nothing to say is just a black
         * rectangle stuck to a headset's face. It exists only when the device has
         * something to say — WORN (it is the picture) or READY (it glows, waiting).
         * While L is still on the laptop, and again once the device has stopped,
         * the headset is only the model.
         * ⚑ Put in `setEra` first, which was wrong: that runs on era CHANGES, so a
         * condition reading the shell's stage never updated and the headset could
         * not be pressed at all. The stage moves between era shifts, so the gate
         * has to be read where the frames are.
         */
        if (s.name === 'visor' && eraNow === 'e4') {
          const sh = e4Bridge()?.shell();
          // ⚑ S414 — and while it is being set back on the desk (Act III's session dies in it): it goes dark and comes down,
          //   no fade — the glass eases from the eyes to its rest (visorK → 0) and only then is it the model alone
          s.entity.enabled = !!sh && !sh.handedOffToClose
            && (sh.pinned || sh.deviceReady || sh.deviceReturnable || visorK > 0)
            && !glassAway();   // ⚑ S443 — the headset itself is travelling (or in a hand): the glass waits for it to arrive
        }
        if (s.name === 'backstage') {
          // ⚑ S356 — only while she faces it (one draw call, never while the crowd is up in front of her)
          const sh = e4Bridge()?.shell();
          s.entity.enabled = eraNow === 'e4' && !!sh && sh.ball.backstageOn;
          if (s.entity.enabled) {
            const B = COMMONS.backstage;
            s.entity.setLocalPosition(B.x, B.y, B.z);
            s.entity.setLocalScale(B.w, 1, B.h);
          }
        }
        if (s.name === 'stream') {
          const sh = e4Bridge()?.shell();
          s.entity.enabled = eraNow === 'e4' && !!sh && sh.ball.streaming;
          // ⚑ 2026-09-12: in the world the stream is the hall's screen — the
          //   width of a wall behind the stage — and not a window over the desk
          if (s.entity.enabled) {
            const W = COMMONS.screen;
            s.entity.setLocalPosition(W.x, W.y, W.z);
            s.entity.setLocalScale(W.w, 1, W.h);   // the plane's scale IS its size (makeScreenEntity)
          }
        }
        if (s.versionOf && s.lastVersion !== s.versionOf()) {
            if (s.name === 'phone' && s.lastVersion !== undefined) phoneBuzz++;
            s.lastVersion = s.versionOf();
            s.dirty = true;
          }
          if (s.dirty && s.entity.enabled) { s.tex.upload(); s.dirty = false; }
          continue;
        }
        /**
         * ⚑ THE VISOR PLANE IS NOT ALWAYS THERE, and this is per-FRAME on purpose.
         * Sérgio: *"there is still a black screen on top of the VR headset."* It is
         * a lit surface, and a lit surface with nothing to say is just a black
         * rectangle stuck to a headset's face. It exists only when the device has
         * something to say — WORN (it is the picture) or READY (it glows, waiting).
         * While L is still on the laptop, and again once the device has stopped,
         * the headset is only the model.
         * ⚑ Put in `setEra` first, which was wrong: that runs on era CHANGES, so a
         * condition reading the shell's stage never updated and the headset could
         * not be pressed at all. The stage moves between era shifts, so the gate
         * has to be read where the frames are.
         */
        if (s.name === 'visor' && eraNow === 'e4') {
          const sh = e4Bridge()?.shell();
          // ⚑ S414 — and while it is being set back on the desk (Act III's session dies in it): it goes dark and comes down,
          //   no fade — the glass eases from the eyes to its rest (visorK → 0) and only then is it the model alone
          s.entity.enabled = !!sh && !sh.handedOffToClose
            && (sh.pinned || sh.deviceReady || sh.deviceReturnable || visorK > 0)
            && !glassAway();   // ⚑ S443 — the headset itself is travelling (or in a hand): the glass waits for it to arrive
        }
        if (s.name === 'backstage') {
          // ⚑ S356 — only while she faces it (one draw call, never while the crowd is up in front of her)
          const sh = e4Bridge()?.shell();
          s.entity.enabled = eraNow === 'e4' && !!sh && sh.ball.backstageOn;
          if (s.entity.enabled) {
            const B = COMMONS.backstage;
            s.entity.setLocalPosition(B.x, B.y, B.z);
            s.entity.setLocalScale(B.w, 1, B.h);
          }
        }
        if (s.name === 'sidecard') placeSideCard(s);
        if (s.name === 'raidbanner') placeBanner(s);
        if (s.name === 'stream') {
          const sh = e4Bridge()?.shell();
          s.entity.enabled = eraNow === 'e4' && !!sh && sh.ball.streaming;
          // ⚑ 2026-09-12: in the world the stream is the hall's screen — the
          //   width of a wall behind the stage — and not a window over the desk
          if (s.entity.enabled) {
            const W = COMMONS.screen;
            s.entity.setLocalPosition(W.x, W.y, W.z);
            s.entity.setLocalScale(W.w, 1, W.h);   // the plane's scale IS its size (makeScreenEntity)
          }
        }
        // ⚑ S369 (UiB job 16 Part B) — and Vera's workstation is drawn only while its screen is on (2016): in 1997, 2003 and 2026
        //   it went on redrawing and uploading a screen nobody could see (the update rituals, the 2016 lock screen's ticker), which
        //   cost the headset uploads and fed the walker and the flow audit changes on a dark plane. Skipped, its version is left
        //   stale, so it redraws the moment it is switched on.
        if (s.name === 'workstation' && !s.entity.enabled) continue;
        // …and so is 2016's physical handset while its screen is off (S327: the Handset Window is her phone): its version is
        //   still followed (the buzz), its canvas is not drawn
        if (s.name === 'phone' && !s.entity.enabled) {
          if (s.versionOf && s.lastVersion !== s.versionOf()) { if (s.lastVersion !== undefined) phoneBuzz++; s.lastVersion = s.versionOf(); }
          continue;
        }
        if (s.versionOf && s.name !== 'laptop' && s.lastVersion !== s.versionOf()) {   // S328: the laptop is never drawn
          if (s.name === 'phone' && s.lastVersion !== undefined) phoneBuzz++;
          s.lastVersion = s.versionOf();
          s.ctx.clearRect(0, 0, s.logical.w, s.logical.h);
          // the callback this screen was registered with — see `draw` on Screen
          if (s.draw) { s.draw(s.ctx, s.logical.w, s.logical.h); if (app.xr?.active && s.xrHover) xrOutline(s.ctx, s.xrHover, xrRects(xrRoot(s.name)), xrAsk(s.name)); }
          s.dirty = true;
          drawCounts[s.name] = (drawCounts[s.name] ?? 0) + 1;   // S149: a review probe (debugDraws)
        }
        if (s.dirty) { s.tex.upload(); s.dirty = false; }
      }
      driveStreamPicture();
    },
    closeForEraJump(): void {
      graceQueueLite.closeForEraJump();
      if (lastSeat) this.holdDevice(null, lastSeat);
    },
    setEra(era: EraKey, settled = false, fileArrival = true): void {
      eraNow = era;
      const visible = era === 'e3' || era === 'e4';
      // ⚑ S76: the visor is created here and not before — this module is built
      // before the OS exists, and the visor is textured with the OS's canvas.
      // It is Era 4's alone: Vera's three screens are enabled at e3 and e4 as
      // they always were, and this one is enabled at e4 and nowhere else, so no
      // era transition before the last one gains a single draw call from it.
      if (era === 'e4') ensureVisor();
      for (const s of screens) {
        /**
         * ⚑ 2026-09-05 — AND VERA'S SCREENS GO OFF AT E4. Sérgio: *"since we no
         * longer can go to the other rooms, maybe we can remove the computers
         * from the room 1 and 2 when we are at ERA-4."* Room 1's CRT has been
         * removed at the r4 fold since it was written; Room 2's workstation had
         * not. Its physical props go in the same fold, and these planes have to
         * go with them or a lit rectangle is left hanging where the monitor was
         * — the fault S61 found on the spine, and the one a removal always has.
         */
        // ⚑ S327 / T04 (his 8 Nov: "the phone here doesn't make a lot of sense"; TWO phones, the real one covering Sign
        //   in) — the Handset Window on the workstation IS her phone now. Nothing in 2016 needs the handset in a hand
        //   (the cascade runs while the window is up), so its screen stays off; its body and cradle left the desk in
        //   data/room/reinterp_deltas.json.
        const roomTwoScreen = s.name === 'workstation';
        // ⚑ S124 — `monitor` joins `visor` and `laptop` as a Room 3 / Era 4
        //   screen. It was added without this line and the plane sat in the
        //   room at exactly the right place, correctly sized, DISABLED — which
        //   renders as a blank slab and looks for all the world like a drawing
        //   bug. `setEra` is where a screen becomes visible, and a new one that
        //   does not say so here is invisible on purpose without meaning to be.
        const roomThreeScreen = s.name === 'visor' || s.name === 'laptop' || s.name === 'monitor';
        // ⚑ S328 — AND THE LAPTOP IS NEVER ON (T03, his 8 Nov headset test: "remove the laptop"): 2026 has one screen,
        //   the monitor, with Kettle as a window on it. Its prop is gone from r4; its plane stays registered and dark.
        //   S327 — and 2016's handset screen stays off too (the Handset Window is her phone).
        s.entity.enabled = s.name === 'stream' || s.name === 'backstage' || s.name === 'sidecard' || s.name === 'raidbanner' || s.name === 'phone' || s.name === 'laptop' ? false : roomThreeScreen ? era === 'e4'
          : roomTwoScreen ? era === 'e3'
          : visible;
      }
      // S61: a settled review jump lands on sign-in; a real transition leaves
      // the workstation dark until endRelocation() calls beginArrival(). E4 also
      // settles — by then the machine has long since been on.
      if (visible && (settled || era === 'e4')) graceQueueLite.settleArrival();
      if (visible && !arrived) {
        arrived = true;
        if (fileArrival && ledger.era3Arrival.length === 0) {
          ledger.era3Arrival.push({ witness: d.witnessArrival });
        }
      }
    },
    beginArrival(): void {
      graceQueueLite.beginArrival();
    },
    /** ⚑ the seat the player is actually at, noted on every seat cut, so the
     *  phone can be PICKED UP by pressing it rather than by taking a seat.
     *  ERA3_BUILD_PLAN §0 retires the device seats — "with the tablet gone and
     *  the phone in her hand, 'jump to a device' is no longer the movement" —
     *  and `heldPoseFor` needs a seat to compute "in front of the eye" from. */
    noteSeat(seat: { x: number; y: number; z: number; pitch: number; yaw: number }): void {
      lastSeat = seat;
    },
    /** ⚑ is the phone in her hand right now — so the caller can hide the
     *  RESTING prop and keep the object out of two places at once. app.ts did
     *  this on seat cuts already; the press path needs the same guard. */
    get phoneInHand(): boolean { return phoneHeld; },
    get phoneStoryActive(): boolean { return graceQueueLite.phoneStoryActive; },
    get phoneScreen(): pc.Entity | null { return screens.find((x) => x.name === 'phone')?.entity ?? null; },
    get phoneLift(): number { return screens.find((x) => x.name === 'phone')?.holdK ?? 0; },
    setLookProvider(fn: () => { pitch: number; yaw: number }): void { lookNow = fn; },
    holdDevice(which: HeldDevice, seat: { x: number; y: number; z: number; pitch: number; yaw: number }): void {
      lastSeat = seat;
      if (which === 'phone' && !screens.find((x) => x.name === 'phone')?.entity.enabled) which = null;   // S327: retired in 2016
      phoneHeld = which === 'phone';
      // ⚑ S149 — THE HELD PHONE COMES TO WHERE SHE IS LOOKING, not to the seat's
      //   authored bearing (the monitor). Sérgio, 2026-09-17: "when I touch the
      //   phone, the screen should be locked to where the viewer is looking, like
      //   swivelling on the chair with the phone on my face, not fixed to the
      //   monitor." (OPEN_ITEMS R3-76.) The engine lends its current look through
      //   `lookNow`; without it (a review shell) the seat's pose is used as before.
      const look = lookNow ? lookNow() : null;
      const at = look ? { ...seat, pitch: Math.max(-30, Math.min(10, look.pitch)), yaw: look.yaw } : seat;
      for (const s of screens) {
        if (s.name === 'workstation') continue; // the workstation is already at reading distance
        if (s.name === which) {
          const hp = heldPoseFor(s.name, at);
          s.heldPos = hp.pos;
          s.heldEuler = hp.euler;
          s.holdTo = 1;
        } else {
          s.holdTo = 0;
        }
      }
    },
    monitorPoint(ray: { p0: pc.Vec3; p1: pc.Vec3 }): { x: number; y: number } | null {
      if (eraNow !== 'e4') return null;
      const s = screens.find(sc => sc.name === 'monitor');
      if (!s || !s.entity.enabled) return null;
      const place = PLACEMENT.monitor;
      return hitPlane(s.entity, place.size.w, place.size.h, s.logical.w, s.logical.h, ray);
    },
    surfacePoint(name: 'workstation' | 'laptop' | 'monitor', at?: { x: number; y: number } | null): pc.Vec3 | null {
      const s = screens.find(sc => sc.name === name);
      if (!s || !s.entity.enabled) return null;
      // hitPlane's own mapping, inverted: u − ½ along the plane's X column, v − ½ along its Z column (both scaled to the glass)
      const m = s.entity.getWorldTransform().data;
      const u = (at ? at.x / s.logical.w : 0.5) - 0.5, v = (at ? at.y / s.logical.h : 0.5) - 0.5;
      return new pc.Vec3(m[12] + m[0] * u + m[8] * v, m[13] + m[1] * u + m[9] * v, m[14] + m[2] * u + m[10] * v);
    },
    phoneWheel(ray: { p0: pc.Vec3; p1: pc.Vec3 } | null, dy: number): boolean {
      if (eraNow !== 'e3') return false;
      if (phoneHeld) return graceQueueLite.phone.wheel(dy);
      const s = screens.find(sc => sc.name === 'workstation');
      if (!ray || !s || !s.entity.enabled) return false;
      const place = PLACEMENT.workstation;
      const p = hitPlane(s.entity, place.size.w, place.size.h, s.logical.w, s.logical.h, ray);
      return !!p && graceQueueLite.phoneWheelAt(p.x, p.y, dy);
    },
    phoneStick(y: number): void { if (eraNow === 'e3') graceQueueLite.phoneStick(y); },
    phoneStickRoom(): boolean { return eraNow === 'e3' && graceQueueLite.phoneStickRoom; },
    xrLit(): { screen: string; id: string } | null {
      if (!app.xr?.active) return null;
      for (const s of screens) if (s.entity.enabled && s.xrHover) return { screen: s.name, id: s.xrHover.id ?? '' };
      return null;
    },
    handleWorkstationPointer(ray: { p0: pc.Vec3; p1: pc.Vec3 }): boolean {
      const test = (name: 'workstation' | 'phone' | 'laptop' | 'monitor'): { x: number; y: number } | null => {
        const s = screens.find(sc => sc.name === name);
        if (!s || !s.entity.enabled) return null;
        const place = PLACEMENT[name];
        const p = hitPlane(s.entity, place.size.w, place.size.h, s.logical.w, s.logical.h, ray);
        const h = p && app.xr?.active ? xrTarget(xrRects(xrRoot(name)), p.x, p.y, s.logical.w * 0.04 / place.size.w, xrAsk(name)) : null;
        return h ? { x: h.x + h.w / 2, y: h.y + h.h / 2 } : p;
      };
      // ⚑ S76 — THE ONE TOUCH, and it is checked first because in Era 4 there
      // is nothing else on this route. Two ways to land it, both a press on the
      // same object: the visor's own screen plane (which is 9 cm across at a
      // metre, so it is small), or a generous sphere around the headset itself,
      // because the thing you are pressing is a headset on a stand and not a
      // button. There is no second confirmation and no donning animation: it is
      // touched and it is on.
      const shell = e4Bridge()?.shell();
      // ⚑ AND BEFORE ANY OF THAT, THE LAPTOP. Era 4 now opens on her own machine
      //   and is SENT from it to the headset, so while L is still talking there
      //   the laptop is the only live thing in the room — `wear()` refuses on its
      //   own, but the press has to reach the laptop or nothing moves at all.
      //   Same two ways in as the headset: the screen plane, or a sphere around
      //   the machine, because what you are pressing is a laptop and not a button.
      // ⚑ …and AFTER the hand-off it is the Close's surface. The device has come
      //   off by itself by then, so the laptop is the only lit thing left in the
      //   room and its one button is the restart. Coordinates matter here (the
      //   button is a rect, not the whole lid), so the plane hit is required.
      if (shell?.handedOffToClose) {
        const onLaptop = test('laptop');
        if (onLaptop) { shell.pressLaptop(onLaptop.x, onLaptop.y); return true; }
      }
      if (shell && (shell.stage === 'laptop' || shell.stage === 'closed')) {
        const lap = screens.find(sc => sc.name === 'laptop');
        if (lap?.entity.enabled) {
          const onLaptop = test('laptop');
          // ⚑ S321 — the sphere only when the ray is not on the monitor's glass: 2026 v3 keeps every primary button at
          //   the monitor's bottom-right, inside this 0.22 m sphere, and the sphere (tested first) ate every one of
          //   them — the walk pressed "Continue" twelve times and the era never moved.
          if (onLaptop || (!test('monitor') && rayNear(ray, PLACEMENT.laptop.pos, 0.22))) {
            shell.pressLaptop(onLaptop?.x, onLaptop?.y);
            return true;
          }
        }
      }
      /**
       * ⚑ S104 — THE HAND-BACK AFTER THE BALL, AND IT MUST NOT DEPEND ON A PLANE
       * THAT IS SWITCHED OFF. This is the fault that made the whole tail of the
       * piece unreachable — the glitch, the device returning, the Restart card
       * and the Close — and it was mine, from S101.
       *
       * The only route to `ball.handleClick()` is `shell.wear()`, and every route
       * to `wear()` sat inside the guard below, which begins `visor?.entity.enabled`.
       * S101 then gated that plane to `pinned || stage === 'closed'` — correct,
       * because a lit rectangle with nothing to say is just a black slab stuck to
       * a headset — but during the ball the stage is `ball`, so the plane is off,
       * so the guard is false, so the sphere inside it is never tested, so the
       * press that hands the device back can never land. The ball plays its 46
       * captions and the piece stops.
       *
       * ⚑ AND MY OWN "I WATCHED THE TAIL" PROBE MISSED IT because it called
       * `shell.handleClick()` directly — through a door a player does not have.
       * A probe that reaches past the room's own pointer routing is not watching
       * the piece; it is watching itself. (`00_WHERE_THINGS_STAND` trap 9, which
       * I wrote, in the sentence before I did it again.)
       *
       * So the ball's device is reachable by the SPHERE ALONE, whatever the plane
       * is doing: what you are pressing is a headset on a stand, not a screen.
       * The ball itself still consumes presses until its categories run out
       * (`E4Ball.handleClick` returns early unless `returnable`), so this cannot
       * cut the piece's only respite short.
       */
      if (shell && shell.stage === 'ball') {
        if (rayNear(ray, PLACEMENT.visor.pos, 0.22)) { shell.wear(); return true; }
      }
      /**
       * ⚑ 2026-09-11 — THE MONITOR TAKES PRESSES, AND UNTIL TODAY IT DID NOT.
       *
       * S126 put the browser on a docked monitor and `19150de` made its six tabs
       * "the playable content" of the era. Nothing ever routed a press to that
       * plane: `test()` knew the workstation, the phone and the laptop, and
       * `E4Space.pressBrowser` — written for exactly this call — had **no callers
       * at all**. The entire playable middle of Era 4 was decorative.
       *
       * ⚑ AND EVERY CHECK WAS GREEN, which is the part worth keeping. The walk
       * "pressed" the tabs for four days: `tools/walk.mjs` aims a rect published
       * on the OS canvas at whichever plane is showing it, tried the VISOR first
       * in `e4`, and a press on the visor while the device is off the face means
       * `wear()`. So the era's opening press filed `headset:worn` instead of
       * opening a tab, every later tab press was swallowed by the worn picture
       * and filed nothing, and the piece's own ledger ended a full traversal with
       * `session:read, headset:worn, laptop:read` and NOT ONE TAB. The ledger had
       * been saying so all along. This is `content-that-cannot-be-met` again —
       * the checks prove a file exists, never that a player can reach it.
       *
       * Found the day `walk.mjs` learned to turn its head: with the headset moved
       * properly aside, the visor stopped being the thing in front of the camera
       * and the browser's rects had nowhere honest to land.
       *
       * ⚑ A PRESS ON THE GLASS IS CONSUMED EVEN WHEN IT HITS NO TAB — the same
       * law the worn visor follows. Without that, a press on empty monitor falls
       * through to the headset sphere below and PUTS THE DEVICE ON, which is the
       * one thing this stage must not do by accident: the browser is what she is
       * reading, and wearing is what ends it.
       */
      if (shell && shell.stage === 'closed') {
        const onMonitor = test('monitor');
        if (onMonitor) { shell.pressBrowser(onMonitor.x, onMonitor.y); return true; }
      }
      if (visor?.entity.enabled && shell && !shell.worn) {
        const onVisor = hitPlane(
          visor.entity, PLACEMENT.visor.size.w, PLACEMENT.visor.size.h,
          visor.logical.w, visor.logical.h, ray
        );
        if (onVisor || rayNear(ray, PLACEMENT.visor.pos, 0.16)) { shell.wear(); return true; }
      }
      // …and once it is on, the picture is in front of your face: every press
      // goes to it, because there is nothing else to press. It consumes them
      // even where it has nothing to do, so a press cannot fall through the
      // place onto the room behind it. S77's chips answer inside `handleClick`.
      if (visor?.entity.enabled && (shell?.worn || shell?.stage === 'ball')) {   // ⚑ S293: the clear glass in the stream still carries her chips
        const onVisor = hitPlane(
          visor.entity, WORN.w, WORN.h, visor.logical.w, visor.logical.h, ray
        );
        if (onVisor) { shell.handleClick(onVisor.x, onVisor.y); return true; }
      }
      // ⚑ WHILE IT IS IN HER HAND IT IS IN FRONT OF EVERYTHING, and it is tested
      //   first for exactly that reason: the held phone sits between the eye and
      //   the workstation, so testing the workstation first let a press go THROUGH the
      //   phone and work the board behind it. A press that lands on the glass
      //   goes to the phone; a press past it PUTS THE PHONE DOWN and is
      //   consumed, so setting it down can never also press something else.
      //   Putting it down is always available and never announced — the same law
      //   the assistant's dismissal follows.
      // ⚑ S382 — the notebook in her hand is in front of everything too: a press on its page puts it down; a press past
      //   it puts it down AND goes on to what it was meant for (the phone's S149 law, below)
      if (desk.notebookOpen && desk.pressHeld(ray)) return true;
      if (phoneHeld && lastSeat) {
        const held = test('phone');
        if (held) return graceQueueLite.handlePhoneClick(held.x, held.y);
        // ⚑ S149 — putting the phone down does NOT eat the press. It used to
        //   return here, so a press on the workstation with the phone in hand did
        //   nothing but lower the phone, and the next press had to be repeated —
        //   the walk pressed Sign in once with the phone up and gave the era up
        //   as stuck (the phone stands in frame now, so it is picked up early).
        //   A person who reaches past the phone to the screen means the screen.
        this.holdDevice(null, lastSeat);
      }

      // ⚑ THE LAST UPDATE, on Vera's workstation. System-modal over that screen only
      // (a press on the phone or the tablet still reaches them — the ritual owns
      // the surface it is drawn on, not the room).
      const ritual = e4Bridge()?.update();
      const onWorkstation = test('workstation');
      if (ritual?.open && ritual.visible && onWorkstation) {
        ritual.handleClick(onWorkstation.x - RITUAL_OFFSET.x, onWorkstation.y - RITUAL_OFFSET.y);
        return true;
      }
      // ⚑ S87 — THE E3 SEND OFFER, same workstation, same offset, checked only once
      // no ritual owns the screen (the two are never live together — see
      // `drawWorkstation`'s own comment).
      if (onWorkstation && e4Bridge()?.sendOfferActive()) {
        if (e4Bridge()?.handleSendOfferExternalClick(onWorkstation.x - RITUAL_OFFSET.x, onWorkstation.y - RITUAL_OFFSET.y)) {
          return true;
        }
      }
      if (onWorkstation) { graceQueueLite.handleClick(onWorkstation.x, onWorkstation.y); return true; }
      // Session 64: the PHONE is pressable now (the Malta notification, then
      // the reply field). The method keeps its Session-38 name because its only
      // call site is `src/engine/app.ts`'s pointerdown, which is outside this
      // session's file fence — it routes any Era-3 device screen that has
      // verbs. A press that lands on the phone's glass but on no target
      // returns false and falls through to the floor markers, exactly as a
      // miss on the workstation always has.
      // ⚑ PRESS TO PICK IT UP — the resting phone, lying flat on the desk where
      //   it is deliberately not readable. This replaces the `r2-phone` SEAT,
      //   which the build plan retires and whose floor marker still stood 2.6 m
      //   away at the nightstand the phone left in stage 2.
      if (!phoneHeld && test('phone') && lastSeat) {
        this.holdDevice('phone', lastSeat);
        return true;
      }
      // Session 70: and the TABLET has verbs now — the comment thread and its
      // template picker. Tested last only because it is the largest plane lying
      // flat in the room and a ray on its way to something else should not be
      // eaten by it; a press on its glass that hits no target returns false and
      // falls through to the floor markers, exactly as the other two do.
      // (the tablet used to be tested last here — it was the largest plane lying
      //  flat in the room, so it went after the others to avoid eating rays on
      //  their way elsewhere. With it gone there is nothing left to fall through
      //  to but the floor markers, which is what `false` does.)
      // ⚑ S382 — the notebook and the mug where they lie, last: every screen wins over a small thing on the desk
      if (desk.pressRest(ray)) return true;
      return false;
    },
    debugCanvases(): Record<string, HTMLCanvasElement> {
      // S76: `visor` joins the three, and it is deliberately the SAME object
      // `window.__os.canvas` already exposes — a review that probes both is
      // meant to see one canvas twice.
      const out: Record<string, HTMLCanvasElement> = {};
      for (const s of screens) out[s.name] = s.canvas;
      return out;
    },
    debugQueue(): GraceQueueLite {
      return graceQueueLite;
    },
    debugDraws(): Record<string, number> { return { ...drawCounts }; },
    deskAim(ray) { return desk.aim(ray); },
    deskTargets() { return desk.targets(); },
    deskDebug() { return desk.debug(); }
  };
}
