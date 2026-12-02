/** XR presentation space. Authored choreography stays in logical room coordinates.
 * Only the world is rebased, at full pixel coverage; the tracked camera is never written.
 * Restore identity after rendering so existing room hit tests retain their coordinates. */
import * as pc from 'playcanvas';
import type { ViewMorph } from '../engine/viewMorph';
import type { Ray } from './xrFrame';
import { gameMenuBus } from '../state/gameMenuBus';

type Batch = { _aabb: pc.BoundingBox; meshInstance: { node: pc.GraphNode; _aabb: pc.BoundingBox } | null };
type Batcher = { _batchList: Batch[]; _batchGroups: Record<string, { id: number }>; _dirtyGroups: number[];
  markGroupDirty(id: number): void; updateAll(): void };

/** ⚑ S271 (his 31 Oct headset: "I want to recenter, but it doesn't recenter the image… now is to the side") — the
 *  opening's panels (the setup window, the frame's words) hang in the headset's own space, outside the rebased world,
 *  so Recentre never reached them; and they re-hung wherever the head pointed when the menu closed — at the menu, off
 *  to the side. They listen here instead: Recentre hands them the head as it was when the menu opened. */
export const xrRecentred = new Set<(head: pc.Vec3, yaw: number) => void>();

export function mountXrComfort(app: pc.Application, rig: pc.Entity, head: pc.Entity, reduced: () => boolean, morph: ViewMorph) {
  const authored = new pc.Entity('authored-seat');
  authored.setLocalPosition(rig.getLocalPosition()); authored.setLocalRotation(rig.getLocalRotation());
  const stage = new pc.Entity('xr-world'); app.root.addChild(stage);
  // ⚑ S346 / T08 — the veil is gone. It covered the view with particles over a near-black wash (the saver sky) and cut
  //   under it: his 8 Nov "fades to black… I don't want fade to blacks in any of it". The cover is now the view from
  //   the destination itself (engine/viewMorph.ts): the room you are in turns into the room you are going to.
  /** the cover's two halves, in seconds: in (the destination arrives; the cut at its end) and out (the particles go).
   *  (S348: an era change no longer re-forms at all — it flies, and the world follows it; see `following`.) */
  const timing = { cover: 1.0, reveal: 1.0 };
  /** ⚑ S348 — an era change's flight: the world follows the authored seat continuously instead of re-forming */
  let following = false;
  const pendingFixed = new pc.Mat4();
  const calibration = new pc.Mat4();
  let calibrationPending = false, committed = false;
  const fixed = new pc.Mat4(), view = new pc.Mat4(), inverse = new pc.Mat4();
  const physicalMap = new pc.Mat4(), logicalMap = new pc.Mat4();
  const physicalBounds = new WeakMap<Batch, pc.BoundingBox>();
  let worldReady = true;
    let active = false, elapsed = -1, applied = '', pending = '', calibrated = false, cuts = 0;
  const pos = authored.getLocalPosition().clone(), rot = authored.getLocalRotation().clone();
  const destinationPos = pos.clone(), destinationRot = rot.clone();
  const key = () => [...authored.getLocalPosition().toArray(), ...authored.getLocalRotation().toArray()].map(n => n.toFixed(4)).join(',');
  /** a change worth re-forming the room for: ≥ 0.35 m of place, or ≥ 20° of facing (pitch and roll never count) */
  const meaningful = (): boolean => {
    const p = authored.getLocalPosition(), yaw = yawOf(authored.getLocalRotation());
    const dy = Math.abs(((yaw - yawOf(rot)) % 360 + 540) % 360 - 180);
    return p.distance(pos) >= 0.35 || dy >= 20 || calibrationPending;
  };
  const identity = () => { stage.setLocalPosition(0, 0, 0); stage.setLocalEulerAngles(0, 0, 0); };
  // ⚑ S392 (UiB job 26 B; found by the TV probe in the emulated headset) — A FACING'S YAW, READ FROM WHERE IT POINTS.
  //   PlayCanvas's getEulerAngles() returns y only in −90…+90: a facing of 93° comes back as (180, 87, 180), 122° as
  //   (180, 58, 180), 178° as (180, 2, 180). Everything here kept only `.y`, so every facing beyond ±90° was MIRRORED about
  //   the 90° line: Vera's seat (93°) has been mapped at 87° in the headset, a conducted cut to 1997's TV (−122°) landed
  //   at −58° and one to 2016's TV (178°) at 2°, facing the bed. The yaw is now read from the facing's own forward vector.
  const yawOf = (q: pc.Quat): number => { const f = q.transformVector(new pc.Vec3(0, 0, -1)); return Math.atan2(-f.x, -f.z) * pc.math.RAD_TO_DEG; };
  // ⚑ S268 — the world is only ever TURNED for the viewer, never tilted: an authored pitch (a lean to the desk, a
  //   look down) is the browser camera's, and in a headset it tipped the whole room ("lopsided"). Yaw only.
  const level = (q: pc.Quat): pc.Quat => new pc.Quat().setFromEulerAngles(0, yawOf(q), 0);
  // ⚑ S270b (his: "I'm on top of the backrest of the armchair… I want to put my elbows on the table") — the authored
  //   eye is the BROWSER camera's, set back 0.45 m from the desk edge so a flat screen frames the monitor. A seated
  //   head in the headset leans in: the eye the head is mapped to sits 0.15 m further forward, over the seat.
  // ⚑ S430 (UiB job 39 A; his 26 Nov: "on top of the chair instead of the middle of the chair") — LEAN STAYS, after a Recentre as at
  //   every seat. Measured (tools/s430-headset-probe.mjs): Vera's chair runs x −4.854 (front) … −4.355 (back), its middle −4.605,
  //   its cushion at 0.449 m; LEAN puts the eye at −4.550, 5.5 cm behind the middle, 0.71 m over the cushion — a seated eye.
  //   Without it the eye is at −4.400, 4.5 cm inside the chair's back: on top of the backrest, his own 28 Oct complaint. What put
  //   him "on top of the chair" on 26 Nov was Recentre taking the head as it was when the menu opened (6 cm low, 7 cm back once
  //   he sat up, in the emulated run of his gesture) and that head's turn — both fixed above (seatFacing, restingHead).
  const LEAN = 0.15;
  /**
   * ⚑ S436 (UiB job 41 B1; his Quest, 28 Nov: "my starting position is on top of the back of the chair … I should be there in the
   * middle of the chair, closer to the screen") — THE EYE OVER THE MIDDLE OF EACH ROOM'S OWN SEAT, 4 cm TOWARD THE SCREEN. One LEAN
   * for all three rooms put the eye in three different places, because the three chairs stand differently against their seats.
   * Measured from the chairs' own meshes (tools/s436-headset-probe.mjs `seat`: the cushion's front edge and the backrest's front face,
   * along the seat's facing from the authored eye, + toward the screen): Room 1 −0.024 … +0.298 (middle +0.137), Room 2 +0.033 …
   * +0.360 (middle +0.196), Room 3 −0.094 … +0.228 (middle +0.067). LEAN 0.15 put the eye +1.3, −4.6 and +8.3 cm from those
   * middles; each seat's own lean puts it +4 cm in all three (to the desk's edge then: 28.4, 13.7 and 28.2 cm; to the glass 52, 55
   * and 69 cm). Any other seat (a device's, the Close's) keeps LEAN. (What put him over the backrest is below: `settle`.)
   */
  const SEAT_LEAN: { x: number; z: number; lean: number }[] = [
    { x: 0, z: 0.7, lean: 0.177 },      // Room 1, Daniel's chair (1997, 2003)
    { x: -4.4, z: 0.7, lean: 0.236 },   // Room 2, Vera's (2016)
    { x: 4.6, z: 0.7, lean: 0.107 }     // Room 3, Maya's (2026)
  ];
  /**
   * ⚑ S452 (UiB job 43 B3; his 2 Dec: "I still dont want any fades, not jump cuts") — while the way into the Close is followed, the
   * lean changes with the distance from a seat instead of in one step 5 cm off it: from Maya's seat (0.107) to LEAN (0.15) to
   * Daniel's (0.177) was a jump of the eye of 4.3 cm and then 2.7 cm in one frame, at moments the flight moves it < 1 cm a frame.
   * Blended over LEAN_BLEND m of the way (smoothstep); at a seat (within 5 cm) it is the seat's own lean exactly, as before. Only
   * that one flight asks for it (`setFollow(on, true)`); the era changes' flights and every other re-seat are as they were.
   */
  let blendLean = false;
  const LEAN_BLEND = 0.6;
  /** ⚑ S453b — a floor marker's way that turns the seat under the head's anchor (`setTwist`): the lean is its two seats' own, each
   *  fading to nothing over ENDS_BLEND m from it, and nothing between them (a seat passed on the way, Room 1's in 2026, is not
   *  leaned into): the seat's yaw turns there, a metre or more from either end, and the eye moves nowhere for it */
  let ends: { from: pc.Vec3; to: pc.Vec3 } | null = null;
  const ENDS_BLEND = 1.0;
  const seatLean = (q: pc.Vec3): number => SEAT_LEAN.find((s) => Math.hypot(q.x - s.x, q.z - s.z) < 0.05)?.lean ?? LEAN;
  const leanAt = (p: pc.Vec3): number => {
    if (blendLean && ends) {
      const fade = (q: pc.Vec3): number => { const k = Math.max(0, Math.min(1, (Math.hypot(p.x - q.x, p.z - q.z) - 0.05) / (ENDS_BLEND - 0.05))); return 1 - k * k * (3 - 2 * k); };
      return seatLean(ends.from) * fade(ends.from) + seatLean(ends.to) * fade(ends.to);
    }
    if (!blendLean) return SEAT_LEAN.find((s) => Math.hypot(p.x - s.x, p.z - s.z) < 0.05)?.lean ?? LEAN;
    let d = Infinity, seat = LEAN;
    for (const s of SEAT_LEAN) { const q = Math.hypot(p.x - s.x, p.z - s.z); if (q < d) { d = q; seat = s.lean; } }
    const k = Math.max(0, Math.min(1, (d - 0.05) / (LEAN_BLEND - 0.05)));
    return seat + (LEAN - seat) * k * k * (3 - 2 * k);
  };
  // ⚑ S270g / VR-04 — the desk meets the visitor's own table: a vertical shift of the whole presentation space, kept
  //   through re-seats and re-forms (the table does not move when the head does). Set by matchDesk().
  let lift = 0;
  /** the authored desk sits this far below the authored eye in every room. ⚑ S430 (UiB job 39 B): 0.41, measured — the three
   *  desks are one model, its top at 0.750 m in every room (tools/s430-headset-probe.mjs), the eye at 1.16. It said 0.42 (from
   *  Room 1's old box desk, top 0.74), so Match my table put every desk 1 cm above the visitor's table. */
  const DESK_BELOW_EYE = 0.41;
  // ⚑ S407 (UiB job 32, E2) — the table is kept where it IS (its physical height), not as a lift relative to the seat: Match
  //   my table can now be done in the setup, in the stars, before the seat is taken again at the arrival (E3, `reseat`), and a
  //   lift kept relative to the old seat would have carried the head's change of height between the two onto the desk. A
  //   Meta recentre (or a new session) re-origins the space: the table is carried over by its distance below the head then.
  let tableY: number | null = null;
  let tableBelowHead: number | null = null, lastHeadY = 0;
  /**
   * ⚑ S453b (UiB job 43 B4, the coordinator's review of S453) — A SEAT'S WAY LANDS THE EYE ON THE SEAT'S FACING, AS THE BLINK DID. The
   * blink re-forms the room with the seat's facing where the HEAD looks (`pendingFixed`, below: the head's yaw); a followed flight
   * keeps `fixed` and lands the seat's own pose, so a head turned within the seat (to the marker, behind) landed turned away from the
   * desk. While a floor marker's way is followed, the seated head's anchor is turned by `twist` (yaw, degrees, about its own place):
   * app.ts eases it from 0 to the head's turn within the seat in the middle of the crossing, turning the seat's own yaw by the same
   * (`setTwist`), so the eye sees no turn there and leans nothing (`ends`); the eye's landing turn is its own; when the follow
   * ends it is folded into `fixed` — the state the blink leaves (the seat's pose, the head's yaw).
   */
  let twist = 0;
  const twisted = new pc.Mat4();
  const anchor = (): pc.Mat4 => {
    if (!twist) return fixed;
    const q = new pc.Quat().setFromEulerAngles(0, twist, 0).mul(new pc.Quat().setFromMat4(fixed));
    return twisted.setTRS(fixed.getTranslation(), q, pc.Vec3.ONE);
  };
  const foldTwist = (): void => {
    if (!twist) return;
    fixed.copy(anchor()); twist = 0; updateMapping();
  };
  const updateMapping = () => {
    const facing = level(rot);
    view.setTRS(pos.clone().add(facing.transformVector(new pc.Vec3(0, 0, -leanAt(pos)))), facing, pc.Vec3.ONE); inverse.copy(view).invert();
    physicalMap.mul2(anchor(), inverse);
    if (tableY !== null) lift = Math.max(-0.3, Math.min(0.3, tableY - (fixed.getTranslation().y - DESK_BELOW_EYE)));
    physicalMap.data[13] += lift;
    logicalMap.copy(physicalMap).invert();
  };
  const matrix = () => {
    stage.setLocalPosition(physicalMap.getTranslation()); stage.setLocalRotation(new pc.Quat().setFromMat4(physicalMap));
  };
  /**
   * ⚑ S430 (UiB job 39 A; his headset, 26 Nov, 22:00:20: "it has a very horrible fade that we need to fix … it recentered the view
   * lopsided … on top of the chair instead of the middle of the chair"). THE SEAT'S OWN FACING. Every re-seat (Recentre, the
   * Quest's own long press, entering the headset, the arrival, a head that stood up) now turns the room to the SEAT'S OWN
   * DIRECTION — the tracked space's forward, which the rig carries (level, from the seat it was placed at) and which only the
   * headset's own recentre moves (to where the visitor faces when they hold the Meta button). Never the head's turn of the
   * moment: Recentre took the head's yaw when the menu opened, so a menu opened looking at the left wrist (the Menu tab) or
   * at the Handset Window turned the whole room by that much. The probe's numbers (tools/s430-headset-probe.mjs): head turned
   * 35° at the menu → the room 35° round; now 0°.
   */
  /** ⚑ S436 (B14) — the space's forward, turned by `facingOffset`: 0 unless the arrival's settle found the visitor sitting another way
   *  (below). The Quest's own recentre sets it back to 0 (its forward IS where he faced when he held the button). */
  let facingOffset = 0;
  const seatFacing = (): pc.Quat => new pc.Quat().setFromEulerAngles(0, yawOf(rig.getRotation()) + facingOffset, 0);
  /**
   * ⚑ S430 — AND THE HEAD'S RESTING PLACE, not its place at the moment the menu opened. Opening the menu is a movement (a look
   * down at the left wrist, a lean towards the panel): his debug plate read the head 5 cm forward and 4 cm aside of its seat at
   * that moment, and the emulated run of the same gesture lands the eye 9 cm off (6 cm high, 7 cm back over the backrest —
   * "on top of the chair"). So the head is sampled while it sits (12 a second, the last 4 s, menu shut, nothing re-forming),
   * and Recentre takes the median of the samples from before the gesture began (older than 0.6 s at the menu's opening).
   * Fewer than six samples (the menu opened at once): the head as it is.
   */
  const SAMPLES = 48, SAMPLE_EVERY = 1 / 12, GESTURE = 0.6;
  const samples = Array.from({ length: SAMPLES }, () => ({ t: -1e9, p: new pc.Vec3() }));
  let sampleNext = 0, sampleClock = 0, sampleT = 0;
  const forgetSamples = (): void => { for (const s of samples) s.t = -1e9; };
  const restingHead = (): pc.Vec3 => {
    const old = samples.filter((s) => s.t > sampleT - 4 && s.t < sampleT - GESTURE);
    if (old.length < 6) return head.getPosition().clone();
    const mid = (k: 'x' | 'y' | 'z'): number => { const v = old.map((s) => s.p[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
    return new pc.Vec3(mid('x'), mid('y'), mid('z'));
  };
  // ⚑ S268 (his: "how can I recenter if it forces me to look to the panel, it always makes it worse") — the menu's
  //   Recentre uses the head as it was BEFORE the menu opened, before the visitor turned to the panel (S430: its resting place)
  const menuHead = { p: new pc.Vec3(), held: false };
  gameMenuBus.onChange((open) => {
    if (open && app.xr?.active) { menuHead.p.copy(restingHead()); menuHead.held = true; }
    if (!open) menuHead.held = false;
  });
  let recentres = 0, resets = 0;
  /**
   * ⚑ S430 — RECENTRE IS A CUT (his 26 Nov: "it has a very horrible fade that we need to fix"; the run's frame 220020 was a double
   * exposure of two rooms. S430 cited a "no-fades rule, 15 Nov": that note was about the TVs, job 26 B — his 2 Dec correction). The
   * mapping changes in the frame the row is pressed, with no morph: no frame of the room is ever blended with another. The
   * eye still goes LEAN in from the seat's authored eye (below: kept — the measured chair puts LEAN's eye over its middle).
   */
  function calibrate() {
    // Physical head pose is untouched. Map the seated head to the authored eye, facing the seat's own direction.
    const p = menuHead.held ? menuHead.p.clone() : restingHead(), facing = seatFacing();
    twist = 0;   // S453b: a fresh seat
    fixed.setTRS(p, facing, pc.Vec3.ONE);
    if (tableBelowHead !== null) { tableY = p.y - tableBelowHead; tableBelowHead = null; }
    calibrationPending = false; calibrated = true; updateMapping(); recentres++;
    // a re-form already under way (a send's) lands from the new seat, not the one it photographed
    if (elapsed >= 0 && !committed) pendingFixed.copy(fixed);
    for (const f of xrRecentred) f(p.clone(), yawOf(facing));
  }
  // ⚑ S268 (his: "The Meta recenter system of long press… should work here") — the headset's own recentre re-origins
  //   the reference space and fires 'reset'; any calibration made before it is stale, so the mapping goes back to the
  //   seat itself (the head's new origin IS the authored eye), at once, with no dissolve
  let resetSpace: { addEventListener(t: string, f: () => void): void; removeEventListener(t: string, f: () => void): void } | null = null;
  // ⚑ S270b — and the new origin is NOT the authored eye: the tracked head sits wherever the space says (his headset
  //   showed the room from the ceiling until a press). So the seat is taken from the head itself, a moment after the
  //   reset, once the pose has caught up; the same happens on entering VR, so nothing waits for a press.
  let seatIn = -1, offFor = 0;
  // ⚑ S430 — the seat's own facing (seatFacing), never the head's turn: after the Quest's own recentre the space's forward IS
  //   where he faced when he held the button, so its re-seat lands exactly as the menu's Recentre does
  const seatFromHead = (): void => {
    twist = 0;   // S453b: a fresh seat
    fixed.setTRS(head.getPosition().clone(), seatFacing(), pc.Vec3.ONE);
    if (tableBelowHead !== null) { tableY = head.getPosition().y - tableBelowHead; tableBelowHead = null; }   // S407: re-origined
    calibrated = true; calibrationPending = false; updateMapping();
  };
  /**
   * ⚑ S436 (UiB job 41 B1 + B14; his Quest, 28 Nov) — THE SEAT, TAKEN AGAIN WHERE THE HEAD SETTLES. Every automatic re-seat (entering
   * the headset, the Quest's own recentre, the arrival from the stars, a head that stood up) took the head at ONE moment, 0.15–0.5 s
   * after it began. On his Quest that moment is not where he sits: the plate eight seconds after his Meta press read `head −0.02 −0.08
   * 0.22` with `room shift 0.15 0.00 −0.01` (the seat taken with the head at the space's origin, LEAN alone), and at 10:14 the
   * controller lying on his table sat 6 cm in front of that origin: his resting head was 22 cm behind and 8 cm below the head the seat
   * was taken from, so the eye sat 7 cm behind the authored eye, over Vera's backrest ("on top of the back of the chair") — and in
   * 2026, 46 cm from the desk's edge ("it just moved the table away from me"). S430's emulation put the head at the origin and kept it
   * there, so it measured 0.0 cm. Now each of those re-seats is followed by a SETTLE: for up to SETTLE.window s the head is sampled
   * (15 a second); once it has held still (all samples of the last SETTLE.still s within SETTLE.tol of their mean, its turn within
   * SETTLE.yawTol) the seat is taken again from that place, as one cut (the Recentre's grammar), if it is SETTLE.min or more from the
   * first. The menu's Recentre needs none (it takes the head's resting median, S430). The menu open cancels it; a re-form or a flight
   * holds it.
   * ⚑ B14 (his 2026 arrival: "it just moved the table away from me again … it's fixated on one side, on one angle"). At an ARRIVAL
   * (the session's first SETTLE.arrival s, its own `reset` included) the settle also takes the way the head FACES, when it looks
   * roughly ahead (pitch within SETTLE.pitch): S430 turned the room to the space's forward, and a Quest whose forward is not where he
   * sits (the space set where he stood or faced before) fixed the room to one side for the whole visit. A turn of SETTLE.minYaw or more
   * becomes `facingOffset`, kept by every later re-seat until the Quest's own recentre (its forward is then his) sets it back to 0.
   */
  const SETTLE = { after: 0.5, still: 0.6, tol: 0.02, yawTol: 6, window: 6, min: 0.03, minYaw: 8, pitch: 35, arrival: 3 };
  let settle: { t: number; yaw: boolean; clock: number; buf: { t: number; p: pc.Vec3; yaw: number; pitch: number }[] } | null = null;
  let settles = 0, sessionT = 0, faceSeatNext = false;
  const wrap = (a: number): number => ((a % 360) + 540) % 360 - 180;
  const startSettle = (yaw: boolean): void => { settle = { t: 0, yaw, clock: 0, buf: [] }; };
  const tickSettle = (dt: number): void => {
    if (!settle) return;
    if (gameMenuBus.isOpen) { settle = null; return; }
    if (!calibrated || elapsed >= 0 || following) return;
    settle.t += dt;
    if (settle.t > SETTLE.window) { settle = null; return; }
    if ((settle.clock -= dt) > 0) return;
    settle.clock = 1 / 15;
    const f = head.forward;
    settle.buf.push({ t: settle.t, p: head.getPosition().clone(), yaw: Math.atan2(-f.x, -f.z) * pc.math.RAD_TO_DEG, pitch: Math.asin(Math.max(-1, Math.min(1, f.y))) * pc.math.RAD_TO_DEG });
    while (settle.buf.length && settle.t - settle.buf[0].t > SETTLE.still) settle.buf.shift();
    if (settle.t < SETTLE.after + SETTLE.still || settle.buf.length < 6) return;
    const b = settle.buf, mean = new pc.Vec3();
    for (const s of b) mean.add(s.p);
    mean.mulScalar(1 / b.length);
    if (b.some((s) => s.p.distance(mean) > SETTLE.tol)) return;
    const yaw0 = b[0].yaw, dys = b.map((s) => wrap(s.yaw - yaw0)), meanYaw = yaw0 + dys.reduce((a, v) => a + v, 0) / b.length;
    if (Math.max(...dys) - Math.min(...dys) > SETTLE.yawTol) return;
    const pitch = b.reduce((a, s) => a + s.pitch, 0) / b.length;
    const turn = settle.yaw && Math.abs(pitch) <= SETTLE.pitch ? wrap(meanYaw - yawOf(seatFacing())) : 0;
    const take = Math.abs(turn) >= SETTLE.minYaw;
    settle = null;
    if (mean.distance(fixed.getTranslation()) < SETTLE.min && !take) return;
    if (take) facingOffset = wrap(facingOffset + turn);
    fixed.setTRS(mean, seatFacing(), pc.Vec3.ONE);
    calibrated = true; calibrationPending = false; updateMapping(); settles++;
    for (const fn of xrRecentred) fn(mean.clone(), yawOf(seatFacing()));
  };
  const onSpaceReset = (): void => {
    if (tableY !== null) tableBelowHead = lastHeadY - tableY;   // S407: the table, by its distance below the head before
    rig.setLocalPosition(authored.getLocalPosition()); rig.setLocalRotation(level(authored.getLocalRotation()));
    // S436: the Quest's own recentre puts its forward where he faces; at the arrival the settle decides
    if (sessionT >= SETTLE.arrival) facingOffset = 0;
    twist = 0;   // S453b: a fresh seat
    fixed.setTRS(rig.getPosition().clone(), seatFacing(), pc.Vec3.ONE);
    calibrationPending = false; updateMapping(); seatIn = 0.15; resets++; forgetSamples();
  };
  app.xr?.on('start', () => {
    const space = (app.xr as unknown as { _referenceSpace?: typeof resetSpace })._referenceSpace ?? null;
    resetSpace?.removeEventListener('reset', onSpaceReset); resetSpace = space; space?.addEventListener('reset', onSpaceReset);
  });
  app.xr?.on('end', () => {
    resetSpace?.removeEventListener('reset', onSpaceReset); resetSpace = null; forgetSamples();
    if (tableY !== null) { tableBelowHead = lastHeadY - tableY; tableY = null; }   // S407: a new session has a new space
  });
  function tick(dt: number) {
    identity();
    if (!app.xr?.active) {
      if (active) morph.hide();
      active = false; calibrated = false; calibrationPending = false; elapsed = -1;
      rig.setLocalPosition(authored.getLocalPosition()); rig.setLocalRotation(authored.getLocalRotation());
      return;
    }
    if (!active) {
      // the tracked space hangs from the rig: keep it level, at the seat, or every head move is skewed
      rig.setLocalPosition(authored.getLocalPosition()); rig.setLocalRotation(level(authored.getLocalRotation()));
      active = true; fixed.setTRS(rig.getPosition().clone(), rig.getRotation().clone(), pc.Vec3.ONE);
      pos.copy(authored.getLocalPosition()); rot.copy(authored.getLocalRotation()); applied = key(); updateMapping();
      seatIn = 0.5; sessionT = 0; facingOffset = 0; settle = null;
    }
    sessionT += dt;
    // ⚑ S270c (his third pass: still "on top of the room" on entering VR) — the first frames of a session can carry no
    //   tracked pose yet, so the countdown only runs once the head has really been placed; and a head more than 0.45 m
    //   above or below its seat for 1.5 s (a late pose, standing up) is seated again. Leaning and stepping stay free.
    const tracked = head.getLocalPosition().lengthSq() > 1e-6 || Math.abs(head.getLocalRotation().w) < 0.99999;
    if (seatIn >= 0 && tracked && (seatIn -= dt) < 0) { seatFromHead(); startSettle(sessionT < SETTLE.arrival); }   // S436
    const off = calibrated && !gameMenuBus.isOpen && elapsed < 0 && Math.abs(head.getPosition().y - fixed.getTranslation().y) > 0.45;
    offFor = off ? offFor + dt : 0;
    if (offFor > 1.5) { offFor = 0; seatFromHead(); startSettle(false); }
    tickSettle(dt);
    lastHeadY = head.getPosition().y;   // S407: the table's distance below the head, should the space be re-origined
    // S430: where the head sits (sampled only while it is seated: menu shut, nothing re-forming, no flight)
    sampleT += dt;
    if (calibrated && !gameMenuBus.isOpen && elapsed < 0 && !following && (sampleClock -= dt) <= 0) {
      sampleClock = SAMPLE_EVERY;
      const s = samples[sampleNext]; s.t = sampleT; s.p.copy(head.getPosition()); sampleNext = (sampleNext + 1) % SAMPLES;
    }
    // The menu remains above an unobscured, paused world; the dissolve resumes with the story.
    if (gameMenuBus.isOpen) { if (elapsed >= 0) morph.hide(); return; }
    // ⚑ S348 / UiB job 7 (his 9 Nov final word: the headset flies over the house like the computer) — while an era
    //   change flies, the world simply FOLLOWS the authored seat every frame: no re-form, no dissolve, no cover. Only
    //   its place and its yaw are followed (level(): the horizon never tilts — the flight's pitch is the browser
    //   camera's alone); app.ts flies at a constant speed and turns the facing slowly across the whole flight.
    if (following) {
      if (elapsed >= 0) { elapsed = -1; morph.hide(); }
      pos.copy(authored.getLocalPosition()); rot.copy(level(authored.getLocalRotation()));
      applied = pending = key(); committed = true; updateMapping();
      return;
    }
    const next = key();
    // ⚑ S268 (his: "the camera was locked with my movement… I couldn't escape") — a re-formed room is aimed where the
    //   head faces, so every authored nudge (a lean, a look offset, a pitch) re-aimed the world at the gaze, over and
    //   over. Only a real change of place or of facing (a send, a seat jump, a conducted turn) re-forms the room now.
    if (next !== pending && !meaningful()) { pending = next; applied = next; }
    if (next !== pending) { pending = next; destinationPos.copy(authored.getLocalPosition()); destinationRot.copy(authored.getLocalRotation()); }
    if (pending !== applied && elapsed < 0) { elapsed = 0; committed = false; }
    if (elapsed === 0 && !committed) {
      // the start of a re-form: decide where the head will be mapped, and photograph the room from there
      if (calibrationPending) pendingFixed.copy(calibration);
      // ⚑ S436 (B14) — an era jump (the menu's Go here, the team skip) is an ARRIVAL, not a send: its room faces the seat's own
      //   direction, as entering does, never where the head was turned when the menu took the press
      else pendingFixed.setTRS(fixed.getTranslation(), faceSeatNext ? seatFacing() : new pc.Quat().setFromEulerAngles(0, yawOf(head.getRotation()), 0), pc.Vec3.ONE);
      faceSeatNext = false;
      captureDestination();
    }
    if (elapsed >= 0) {
      elapsed += dt;
      const total = timing.cover + timing.reveal;
      if (!committed && (reduced() || elapsed >= timing.cover) && (applied !== pending || calibrationPending)) {
        // Keep the calibrated seated origin, re-formed in the heading the head had when the morph began (the picture
        // was made for that heading, so the live room behind it is the same room at the cut)
        fixed.copy(pendingFixed); calibrationPending = false;
        pos.copy(destinationPos); rot.copy(destinationRot); applied = pending; committed = true; cuts++; updateMapping();
      }
      if (reduced() || elapsed >= total) { elapsed = -1; morph.hide(); return; }
      // ⚑ S281's particles, kept (his: "smoother, more particle based. stuff morphs into") — now they are windows
      const leaving = elapsed >= timing.cover;
      const coverage = leaving ? (total - elapsed) / (timing.reveal * 0.8) : elapsed / (timing.cover * 0.8);
      morph.set(Math.min(1, coverage), leaving);
    }
  }
  /** the logical pose the head will have once the pending re-form commits, rendered into the morph's picture */
  function captureDestination(): void {
    const toPos = applied !== pending ? destinationPos : pos, toRot = applied !== pending ? destinationRot : rot;
    const facing = level(toRot);
    const viewAfter = new pc.Mat4().setTRS(toPos.clone().add(facing.transformVector(new pc.Vec3(0, 0, -leanAt(toPos)))), facing, pc.Vec3.ONE);
    const physAfter = new pc.Mat4().mul2(pendingFixed, viewAfter.clone().invert());
    physAfter.data[13] += lift;
    const logicalAfter = physAfter.clone().invert();
    morph.capture(new pc.Mat4().mul2(logicalAfter, head.getWorldTransform()), stage, { xr: true });
  }
  app.on('update', tick);
  app.on('prerender', () => {
    if (!app.xr?.active) { rig.setLocalPosition(authored.getLocalPosition()); rig.setLocalRotation(authored.getLocalRotation()); return; }
    // New room roots (including late era props) join the same presentation space.
    const moved = new Set<number>();
    for (const child of [...app.root.children]) {
      if (child === stage || child === rig || child.name.startsWith('xr-') || child.name.startsWith('lambyos-home') || child.name.startsWith('setup-')) continue;
      // Reparenting room batches invalidates their captured hidden instances.
      // During the pre-story entrance only its stars need the rebased space.
      if (!worldReady && child.name !== 'restore-pixels') continue;
      stage.addChild(child);
      // only a batched prop's move needs its batch rebuilt (S270c: rebuilding every group when the stars moved in
      //   made fresh, visible batches — the room showed through the opening's stars, which had hidden the old ones)
      child.forEach((n) => { const g = (n as pc.Entity).render?.batchGroupId; if (g !== undefined && g >= 0) moved.add(g); });
    }
    // ⚑ S270 (his headset, 28 Oct: the room forms at the desk, then cuts to the ceiling; a black box in front; the
    //   plant flies on Recentre) — the static batches (walls, ceiling, desk: ~55 meshes) hang from app.root, not from
    //   this stage, so they never followed the rebase and sat a tracked head-height (~1.2 m) low. And reparenting a
    //   batched prop puts its hidden originals back on screen. So: rebuild the batches here, while the stage is still
    //   identity (baked in room coordinates), and hang every batch from the stage, its bounds following it.
    const batcher = app.batcher as unknown as Batcher | null;
    if (batcher) {
      guard(batcher);
      for (const g of moved) batcher.markGroupDirty(g);
      if (batcher._dirtyGroups.length) { app.root.syncHierarchy(); batcher.updateAll(); }
    }
    matrix();
    if (batcher) carryBounds(batcher);
    placed = true;
  });
  // ⚑ S270b (his: "if I turn around, it just jumps into the stars… the racket and the Game Boy floating in space") —
  //   a static batch's mesh has no bounds of its own (built from raw streams), so letting the engine derive them put
  //   every wall at the floor's centre and culled it whenever that point left the view. The batch keeps its true
  //   bounds in room coordinates; for the draw they are carried into the presentation space, and put back after.
  const carryBounds = (batcher: Batcher): void => {
    for (const b of batcher._batchList) {
      const mi = b.meshInstance;
      if (!mi) continue;
      if (mi.node !== stage) mi.node = stage;
      let box = physicalBounds.get(b);
      if (!box) { box = new pc.BoundingBox(); physicalBounds.set(b, box); }
      box.setFromTransformedAabb(b._aabb, physicalMap); mi._aabb = box;
    }
  };
  /**
   * ⚑ S430 (UiB job 39 E; his headset, 26 Nov: "a lot of popping in and popping out elements when I move my head") — THE ENGINE'S
   * OWN REBUILD, WITH THE ROOM PUT BACK FIRST. The engine rebuilds dirty batch groups once more inside its render, after every
   * 'prerender' listener (`app.render`: prerender → syncHierarchy → batcher.updateAll). By then the room is placed in the
   * headset's space, so a group dirtied after the rebuild above (by anything later in the frame) was baked in HEADSET space and,
   * from the next frame on, carried into it a second time: the probe (tools/s430-headset-probe.mjs, E "late") measured all 48 of
   * 2016's batches drawn away from their props by the whole room shift, until the next rebuild. So while the room is placed
   * (`placed`, prerender → postrender) a rebuild the engine would make there runs with the room put back to room coordinates,
   * and the room is placed again after it. With nothing dirty it is the engine's own call (no extra hierarchy pass). (A dynamic
   * batch's bounds, which that call refreshes in headset space every frame, are read as such by the seat's cull: seatCull.ts.)
   * Nothing found in 2016 at the seat dirties a group that late, so this is a hole closed, not proven to be his popping — the
   * A/B in his next run (`?nobatch=1`, `?noseatcull=1`) is what can say.
   */
  let placed = false, guarded: Batcher | null = null;
  const guard = (batcher: Batcher): void => {
    if (guarded === batcher) return;
    guarded = batcher;
    const raw = batcher.updateAll.bind(batcher);
    batcher.updateAll = (): void => {
      if (!placed || !batcher._dirtyGroups.length) { raw(); return; }
      identity(); app.root.syncHierarchy(); raw();
      matrix(); app.root.syncHierarchy(); carryBounds(batcher);
    };
  };
  app.on('postrender', () => {
    placed = false;
    identity();
    const batcher = app.batcher as unknown as Batcher | null;
    if (batcher) for (const b of batcher._batchList) if (b.meshInstance) b.meshInstance._aabb = b._aabb;
  });
  const logicalRay = (ray: Ray): Ray => {
    if (!app.xr?.active) return ray;
    return { p0: logicalMap.transformPoint(ray.p0), p1: logicalMap.transformPoint(ray.p1) };
  };
  const physicalPoint = (p: pc.Vec3): pc.Vec3 => physicalMap.transformPoint(p);
  const logicalPoint = (p: pc.Vec3): pc.Vec3 => app.xr?.active ? logicalMap.transformPoint(p) : p.clone();
  /** VR-04: put the desk top at this physical height (a fingertip on a real table). Returns the shift applied. */
  let tables = 0;
  const matchDesk = (y: number): number => {
    tableY = y; tableBelowHead = null; updateMapping(); tables++;   // S407: the table's own height, kept through every re-seat
    return lift;
  };
  /**
   * ⚑ S407 (UiB job 32, E3; his headset 20 Nov, 21:25:39, frame 212619: "Oh wow, this is too close" — the CRT filled the view
   * until he recentred). WHY THE FIRST POSE DIFFERED FROM THE RECENTRED ONE: the seat (`fixed`) is taken from the head 0.5 s
   * after the session starts — in the stars, at Enter VR — and the arrival in the room kept it. His HUD read the seat equal to
   * the rig to 5 mm (room shift 1.25 1.02 2.14 · 30° = DESCENT_FROM, the head's tracked offset ≈ 0 when it was taken) and the
   * head 0.19 m forward of it at the arrival (head … −0.19, frame 212614): he had leant in to press the setup's panels. Mapped
   * through the old seat, the eye came 0.19 m nearer the CRT than LEAN's 0.15 (the bezel at ~0.34 m). His recentre (the
   * Meta long press: room shift 0.01 −0.00 0.15) took the head where it then was. So the arrival now does what his recentre
   * did: the seat is taken from the head as it is when the room is restored (restoreEntrance flyToSeat, app.ts), before the
   * room's re-form picks it up. No dissolve of its own: the arrival's own re-form covers it.
   */
  const reseat = (): void => {
    if (!app.xr?.active || !active) return;
    menuHead.held = false;
    seatFromHead(); forgetSamples(); startSettle(false);   // S436: and again where the head settles
  };
  const stageYaw = (): number => yawOf(new pc.Quat().setFromMat4(physicalMap));
  /** ⚑ S430 — the eye a seated head is mapped to (the authored seat, LEAN in), in room coordinates, and the seat's facing */
  const seatEye = (): { eye: pc.Vec3; yaw: number } => {
    const facing = level(authored.getLocalRotation());
    return { eye: authored.getLocalPosition().clone().add(facing.transformVector(new pc.Vec3(0, 0, -leanAt(authored.getLocalPosition())))), yaw: yawOf(facing) };
  };
  /** ⚑ S436 (B14) — the next re-form (an era jump's) faces the seat's own direction, not the head's turn */
  const faceSeat = (): void => { if (app.xr?.active) faceSeatNext = true; };
  return { authored, calibrate, reseat, faceSeat, logicalRay, physicalPoint, logicalPoint, matchDesk, stageYaw, seatEye,
    get deskLift() { return lift; },
    setWorldReady(ready: boolean) { worldReady = ready; },
    /** Available to the existing debug-only global; deterministic transition review, not a runtime input. */
    reviewStep: tick,
    get busy() { return elapsed >= 0; }, get calibrated() { return calibrated; },
    /** S348 — follow the authored seat every frame (an era change's flight), or stop following. ⚑ S452: `blend` — the way into the
     *  Close: the eye's lean blended between the seats while it is followed (see `leanAt`) */
    setFollow(on: boolean, blend = false, wayEnds: { from: { x: number; y: number; z: number }; to: { x: number; y: number; z: number } } | null = null) {
      if (!on && following) foldTwist(); following = on; blendLean = on && blend;
      ends = on && wayEnds ? { from: new pc.Vec3(wayEnds.from.x, wayEnds.from.y, wayEnds.from.z), to: new pc.Vec3(wayEnds.to.x, wayEnds.to.y, wayEnds.to.z) } : null;
    },
    /** ⚑ S453b — while a floor marker's way is followed: the seated head's anchor turned by this many degrees (folded in when the
     *  follow ends) */
    setTwist(deg: number) { if (following && app.xr?.active) { twist = deg; updateMapping(); } },
    get twist() { return twist; },
    get following() { return following; },
    status: () => ({ active, calibrated, elapsed, cuts, worldReady, recentres, resets, tables, settles, lean: leanAt(pos),
      /** ⚑ S436 — the eye against where the seat puts it (cm along the seat's facing, + toward the screen; 0 = the middle of the chair, 4 cm in) */
      seatCm: (() => { const se = seatEye(), r = se.yaw * pc.math.DEG_TO_RAD, e = logicalPoint(head.getPosition().clone()); return +(100 * ((e.x - se.eye.x) * -Math.sin(r) + (e.z - se.eye.z) * -Math.cos(r))).toFixed(1); })(), shift: physicalMap.getTranslation().toArray(), shiftYaw: yawOf(new pc.Quat().setFromMat4(physicalMap)),
      batchesOnStage: ((app.batcher as unknown as { _batchList?: { meshInstance: { node: pc.GraphNode } | null }[] } | null)?._batchList ?? []).filter(b => b.meshInstance?.node === stage).length,
      batches: ((app.batcher as unknown as { _batchList?: unknown[] } | null)?._batchList ?? []).length, authored: authored.getLocalPosition().toArray(), head: head.getLocalPosition().toArray(), rig: rig.getPosition().toArray() }) };
}
