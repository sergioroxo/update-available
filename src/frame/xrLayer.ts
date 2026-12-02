/** ⚑ S270g — THE HEADSET'S OWN LAYER (docs/reinterp/VR_AS_A_LAYER_2026-10-31.md; his: "build VR-04, VR-05, VR-08 and
 *  VR-06"). Four things only a headset can do, built on the comfort mapping (xrComfort) and the frame (xrFrame):
 *
 *  VR-04  the desk meets the visitor's table — a controller laid still on a real table sets the desk height (S430: never a hand).
 *  VR-05  Lamby in the room — 1997 a creature that hops out of the monitor onto the desk; 2003 a desk toy riding the
 *         monitor; 2016 a badge beside the phone; 2026 no body, a soft light at the monitor's top-right corner (S328: the laptop is gone; L's tray is in the monitor's taskbar). Shown only while the
 *         guide's balloon is (so every guide law holds: ≤5 unsolicited, never felt or respite, dismissal logged);
 *         pressing it is the balloon's own Yes. ⚑ S453 — and while his line shows a thing that is out of view (`pointTo`, the
 *         headset's take-me-there: the view never moves), he stands in view where the line begins.
 *  VR-08  the visor's second frame — while the 2026 visor is on, a lens closes round the view and the programme
 *         draws the visitor's own hands in L's colour. (Putting it on by hand lives in app.ts's grab.)
 *  (VR-06, the dollhouse, was removed in S346: the era change is the room's own morph now.)
 *
 *  Nothing here runs outside an immersive session. No storage, no network, no new input kinds. */
import * as pc from 'playcanvas';
import { makeScreenEntity, makeScreenTexture } from '../engine/screenTexture';
import { drawLambyChar } from '../desktop/apps/lambyChar';
import { ERA1 } from '../desktop/theme/era1';
import { ERA3 } from '../desktop/theme/era3';
import { ERA4, CHROME } from '../desktop/theme/era4';
import type { Ray } from './xrFrame';

export interface XrLayerDeps {
  head: pc.Entity;
  comfort: {
    logicalPoint(p: pc.Vec3): pc.Vec3; matchDesk(tableY: number): number; stageYaw(): number;
    readonly calibrated: boolean; readonly busy: boolean; readonly authored: pc.Entity;
  };
  input: { points(): pc.Vec3[]; palms(): pc.Vec3[]; handPalms?(): pc.Vec3[]; controllers?(): { at: pc.Vec3; touched: boolean }[]; setStyle(style: 'own' | 'programme'): void; stick?(): { x: number; y: number } };
  /** VR-01 — the 1997/2003 desk: the mouse prop, the desktop's pointer, and where a desktop pixel is on the glass */
  mouse: {
    active(): boolean; prop(): pc.Entity | null;
    move(x: number, y: number): void; click(x: number, y: number): void;
    screenPoint(x: number, y: number): pc.Vec3;
  };
  frame: { notice(text: string | null, seconds?: number): void; readonly layerId: number };
  /** ⚑ S436 — and what it reads while it waits: every controller in a hand (`held`), one down but moving (`settling`), one lying still
   *  (`count`, with {n}: the seconds left) */
  strings: { ask: string; done: string; none: string; offer: string; held?: string; settling?: string; count?: string };
  era(): string;
  /** the guide's balloon is up this frame */
  guideShowing(): boolean;
  /** S271 — Lamby is out in the room (true) or back in the screen (false) */
  bodyOut(out: boolean): void;
  /** the balloon's Yes (take me there / show me) */
  guideYes(): void;
  visorWorn(): boolean;
  /** the story has begun (past the entrance and the setup) */
  inRoom(): boolean;
  /** ⚑ S394 fix — something is held before the eyes (a Lamby set, a game, a phone, the visor): the table offer waits */
  held(): boolean;
}

export interface XrLayer {
  /** VR-04 — start listening for a fingertip on a table */
  matchTable(): void;
  /** VR-05 — a press (physical ray) on Lamby; true if it took it */
  pressLamby(physical: Ray, toLogical: (r: Ray) => Ray): boolean;
  /** VR-01 — a hand is on the mouse: a press is a click at the desktop pointer (true if it took it) */
  mouseClick(): boolean;
  readonly mouseEngaged: boolean;
  /** ?debug=1 review only: force the balloon / the worn visor, to photograph Lamby and the lens without a story */
  review(what: { lamby?: boolean; worn?: boolean; offer?: boolean }): void;
  /** ⚑ S453 — Lamby's line: show the visitor a thing (room coordinates) without moving the view. When it is in view, nothing is
   *  added (the pointer on the glass shows it); when it is out of view, Lamby comes into view and a line runs from him to it.
   *  `null` takes the line down. True when the line is drawn. */
  pointTo(thing: pc.Vec3 | null): boolean;
  /** ⚑ S453 — the line now (null: none), for the probes: Lamby's place, the thing, its seconds, how long the thing has been in view */
  readonly pointing: { from: number[]; to: number[]; t: number; seen: number; turnDeg: number } | null;
}

/** where each era's Lamby lives, in room coordinates (Room 1's monitor at SCREEN in app.ts; the devices at
 *  era3Devices' PLACEMENT — keep in step) */
type Spot = { rest: pc.Vec3; from: pc.Vec3 | null; w: number; h: number };
const LAMBY: Record<string, Spot> = {
  e1: { rest: new pc.Vec3(-0.30, 0.81, 0.18), from: new pc.Vec3(0, 1.08, 0.05), w: 0.11, h: 0.137 },
  // S271 (his 31 Oct: "Lamby now appears on the top of the screen and should not be there") — 2003 steps out as 1997
  //   does, from the glass onto the desk, left of the keyboard (the mouse and the phone have the right)
  e2: { rest: new pc.Vec3(-0.27, 0.81, 0.08), from: new pc.Vec3(0, 1.08, 0.05), w: 0.10, h: 0.125 },
  e3: { rest: new pc.Vec3(-5.21, 0.99, 1.1), from: null, w: 0.055, h: 0.055 },
  e4: { rest: new pc.Vec3(5.2, 1.18, 0.9), from: null, w: 0.09, h: 0.09 }
};

export function mountXrLayer(app: pc.AppBase, deps: XrLayerDeps): XrLayer {
  const { head } = deps;
  const live = (): boolean => !!app.xr?.active;
  const forced = { lamby: false, worn: false, offer: false };
  /** facing the head about the vertical, for a stood-up plane (as xrFrame's hang) */
  const face = (e: pc.Entity, at: pc.Vec3, eye: pc.Vec3): void => {
    const d = at.clone().sub(eye); d.y = 0;
    if (d.lengthSq() < 1e-6) return;
    d.normalize(); e.setPosition(at); e.setEulerAngles(90, Math.atan2(-d.x, -d.z) * 180 / Math.PI, 0);
  };

  // ── VR-05 Lamby ──
  const lc = document.createElement('canvas'); lc.width = 128; lc.height = 160;
  const lctx = lc.getContext('2d')!;
  const ltex = makeScreenTexture(app, lc, true);
  const lamby = makeScreenEntity('vr-lamby', ltex, 0.11, 0.137, true);   // 'vr-', not 'xr-': it lives in the room
  lamby.enabled = false; app.root.addChild(lamby);
  let lambyT = 0, lambyShown = false, lambyEra = '', lambyDrawn = -1, lambyAt = new pc.Vec3(), lambyBig = 1;
  const drawLamby = (era: string, t: number): void => {
    lctx.clearRect(0, 0, 128, 160);
    if (era === 'e1' || era === 'e2') {
      drawLambyChar(lctx, 64, 92, { mood: 'cheerful', action: 'point', t, moodStart: 0, scale: 0.95 });   // towards the screen, on his right
    } else if (era === 'e3') {
      // a notification: a round badge with the head, pulsing
      lctx.fillStyle = ERA1.white; lctx.beginPath(); lctx.arc(64, 80, 56, 0, Math.PI * 2); lctx.fill();
      lctx.strokeStyle = ERA1.titleBlue; lctx.lineWidth = 8; lctx.stroke();
      drawLambyChar(lctx, 64, 92, { mood: 'cheerful', action: 'idle', t, moodStart: 0, scale: 0.55, headOnly: true });
    } else {
      // no body at all: a soft light in L's colour
      const g = lctx.createRadialGradient(64, 80, 4, 64, 80, 62);
      g.addColorStop(0, ERA4.l); g.addColorStop(0.45, ERA4.lDim); g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g; lctx.fillRect(0, 0, 128, 160);
    }
    ltex.upload();
  };
  const tickLamby = (dt: number, eyeL: pc.Vec3): void => {
    const era = deps.era(), spot = LAMBY[era] as Spot | undefined;
    const show = live() && deps.inRoom() && !!spot && (deps.guideShowing() || forced.lamby || !!pointing);
    deps.bodyOut(show && !pointing && (era === 'e1' || era === 'e2'));
    if (!show || !spot) { lamby.enabled = false; lambyShown = false; return; }
    // ⚑ S453 — where his line begins he stands at reading distance in view, LINE_BIG × his size on the desk (2016's badge is 5.5 cm)
    const big = pointing ? LINE_BIG : 1;
    if (!lambyShown || era !== lambyEra || big !== lambyBig) { lambyShown = true; lambyEra = era; lambyBig = big; lambyT = 0; lamby.setLocalScale(spot.w * big, 1, spot.h * big); }
    lambyT += dt;
    // 1997: out of the monitor in an arc onto the desk (0.6 s), then a small bob while it speaks
    // ⚑ S453 — while he shows a thing that is out of view, he is where his line begins, in view
    const k = spot.from && !pointing ? Math.min(1, lambyT / 0.6) : 1;
    lambyAt = pointing ? pointing.from.clone() : spot.from ? new pc.Vec3().lerp(spot.from, spot.rest, k) : spot.rest.clone();
    if (spot.from && k < 1) lambyAt.y += Math.sin(k * Math.PI) * 0.12;
    else lambyAt.y += Math.abs(Math.sin(lambyT * 3)) * (era === 'e4' ? 0.015 : 0.008);
    if (era === 'e3') { const p = (1 + Math.sin(lambyT * 5) * 0.08) * big; lamby.setLocalScale(spot.w * p, 1, spot.h * p); }
    face(lamby, lambyAt, eyeL); lamby.enabled = true;
    const frame = Math.floor(lambyT * 8);   // eight drawings a second, uploaded only then
    if (frame !== lambyDrawn) { lambyDrawn = frame; drawLamby(era, lambyT); }
  };

  // ── ⚑ S453 Lamby's line ──
  /**
   * ⚑ S453 (UiB job 43 Part B4; his 2 Dec, of Lamby's take-me-there in the headset: "well this doesnt requeire the camera to
   * move...", then "yes, so it only shows you with the line. and if done outside the screen than the line is the guide") — IN A
   * HEADSET LAMBY NEVER MOVES THE VIEW: no turn, no re-formed room. He shows the thing with his pointer line. When the thing is in
   * view, the pointer on the glass shows it, as it always has (the rings and the arrow from his place on the screen), and nothing
   * is added here. When it is out of view, Lamby comes into view, LINE_ANCHOR.deg from the middle of the view toward the thing, and
   * a line runs from him round the visitor to the thing, ending on it in an arrowhead: the eye follows it there. It is laid in the
   * room once, at the press (it does not follow the head), and taken down once the thing has been in view for LINE_SEEN s, or
   * after LINE_HOLD s. The era's own pointer colour (2016 ERA3.accent, 2026 CHROME.accent, the glass's pointer's). Drawn over
   * the room (no depth test: a guide is never hidden behind a desk); one draw.
   */
  const LINE_VIEW = { h: 28, v: 22 };
  const LINE_ANCHOR = { deg: 16, dist: 0.7 };
  const LINE_N = 48, LINE_HALF = 0.004, ARROW = { len: 0.035, half: 0.016 }, LINE_BIG = 1.6;
  const LINE_SEEN = 0.8, LINE_HOLD = 12;
  const D2R = Math.PI / 180;
  const wrapDeg = (a: number): number => ((a % 360) + 540) % 360 - 180;
  const bearingOf = (d: pc.Vec3): number => Math.atan2(-d.x, -d.z) / D2R;
  const elevOf = (d: pc.Vec3): number => Math.atan2(d.y, Math.hypot(d.x, d.z)) / D2R;
  const dirOf = (b: number, e: number): pc.Vec3 => new pc.Vec3(-Math.sin(b * D2R) * Math.cos(e * D2R), Math.sin(e * D2R), -Math.cos(b * D2R) * Math.cos(e * D2R));
  /** the head now, in room coordinates: its eye and its forward */
  const logicalHead = (): { eye: pc.Vec3; fwd: pc.Vec3 } => {
    const hp = head.getPosition().clone(), eye = deps.comfort.logicalPoint(hp.clone());
    const fwd = deps.comfort.logicalPoint(hp.clone().add(head.forward)).sub(eye);
    return { eye, fwd };
  };
  /** where a point is from the middle of the view (degrees across and up), and whether it is outside the view */
  const offView = (eye: pc.Vec3, fwd: pc.Vec3, p: pc.Vec3): { db: number; de: number; out: boolean } => {
    const d = p.clone().sub(eye), db = wrapDeg(bearingOf(d) - bearingOf(fwd)), de = elevOf(d) - elevOf(fwd);
    return { db, de, out: Math.abs(db) > LINE_VIEW.h || Math.abs(de) > LINE_VIEW.v };
  };
  const VERTS = 2 * (LINE_N + 1) + 3;
  const linePos = new Float32Array(VERTS * 3);
  const lineIdx: number[] = [];
  for (let i = 0; i < LINE_N; i++) { const a = 2 * i; lineIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  lineIdx.push(2 * (LINE_N + 1), 2 * (LINE_N + 1) + 1, 2 * (LINE_N + 1) + 2);
  const lineMesh = new pc.Mesh(app.graphicsDevice);
  lineMesh.setPositions(linePos); lineMesh.setIndices(lineIdx); lineMesh.update(pc.PRIMITIVE_TRIANGLES);
  const lineMat = new pc.StandardMaterial();
  lineMat.useLighting = false; lineMat.useFog = false; lineMat.diffuse = new pc.Color(0, 0, 0); lineMat.emissive = new pc.Color().fromString(CHROME.accent);
  lineMat.blendType = pc.BLEND_NORMAL; lineMat.opacity = 1; lineMat.depthTest = false; lineMat.depthWrite = false; lineMat.cull = pc.CULLFACE_NONE;
  lineMat.update();
  const lineEnt = new pc.Entity('vr-lamby-line');   // 'vr-', not 'xr-': it lives in the room
  lineEnt.addComponent('render', { meshInstances: [new pc.MeshInstance(lineMesh, lineMat)] });
  lineEnt.enabled = false; app.root.addChild(lineEnt);
  let pointing: { from: pc.Vec3; to: pc.Vec3; t: number; seen: number; turnDeg: number } | null = null;
  const stopPointing = (): void => { pointing = null; lineEnt.enabled = false; };
  /** lay the line: from Lamby (in view) round the eye to the thing, as a strip facing the eye, and the arrowhead on the thing */
  const layLine = (eye: pc.Vec3, from: pc.Vec3, to: pc.Vec3): void => {
    const dA = from.clone().sub(eye), dP = to.clone().sub(eye);
    const bA = bearingOf(dA), eA = elevOf(dA), rA = dA.length(), turn = wrapDeg(bearingOf(dP) - bA), eP = elevOf(dP), rP = dP.length();
    const at = (u: number): pc.Vec3 => eye.clone().add(dirOf(bA + turn * u, eA + (eP - eA) * u).mulScalar(rA + (rP - rA) * u));
    // the strip starts clear of Lamby (half his size) and stops where the arrowhead begins
    const pts: pc.Vec3[] = [];
    for (let i = 0; i <= 400; i++) pts.push(at(i / 400));
    const len: number[] = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distance(pts[i - 1]));
    const total = len[len.length - 1], s0 = Math.min(0.06, total * 0.2), s1 = Math.max(s0 + 0.01, total - ARROW.len);
    const atLen = (s: number): pc.Vec3 => { let i = 1; while (i < len.length - 1 && len[i] < s) i++; const k = (s - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]); return new pc.Vec3().lerp(pts[i - 1], pts[i], Math.max(0, Math.min(1, k))); };
    const put = (v: number, p: pc.Vec3): void => { linePos[3 * v] = p.x; linePos[3 * v + 1] = p.y; linePos[3 * v + 2] = p.z; };
    const side = (p: pc.Vec3, tangent: pc.Vec3): pc.Vec3 => new pc.Vec3().cross(tangent, p.clone().sub(eye)).normalize();
    let last = new pc.Vec3(), lastT = new pc.Vec3(0, 0, -1);
    for (let i = 0; i <= LINE_N; i++) {
      const s = s0 + (s1 - s0) * (i / LINE_N), p = atLen(s), q = atLen(Math.min(total, s + 0.002));
      const tg = q.clone().sub(p); if (tg.lengthSq() < 1e-12) tg.copy(lastT); tg.normalize();
      const n = side(p, tg).mulScalar(LINE_HALF);
      put(2 * i, p.clone().add(n)); put(2 * i + 1, p.clone().sub(n));
      last = p; lastT = tg;
    }
    const tip = to.clone(), n = side(last, lastT).mulScalar(ARROW.half);
    put(2 * (LINE_N + 1), last.clone().add(n)); put(2 * (LINE_N + 1) + 1, last.clone().sub(n)); put(2 * (LINE_N + 1) + 2, tip);
    lineMesh.setPositions(linePos); lineMesh.update(pc.PRIMITIVE_TRIANGLES);
  };
  const pointTo = (thing: pc.Vec3 | null): boolean => {
    if (!thing || !live() || !deps.comfort.calibrated) { stopPointing(); return false; }
    const { eye, fwd } = logicalHead();
    const o = offView(eye, fwd, thing);
    if (!o.out) { stopPointing(); return false; }
    // Lamby: in view, LINE_ANCHOR.deg from the middle toward the thing, at reading distance
    const g = Math.hypot(o.db, o.de), s = Math.min(1, LINE_ANCHOR.deg / Math.max(1e-6, g));
    const from = eye.clone().add(dirOf(bearingOf(fwd) + o.db * s, elevOf(fwd) + o.de * s).mulScalar(LINE_ANCHOR.dist));
    lineMat.emissive = new pc.Color().fromString(deps.era() === 'e3' ? ERA3.accent : CHROME.accent); lineMat.update();
    layLine(eye, from, thing);
    pointing = { from, to: thing.clone(), t: 0, seen: 0, turnDeg: +o.db.toFixed(1) };
    lineEnt.enabled = true;
    return true;
  };
  const tickLine = (dt: number): void => {
    if (!pointing) return;
    if (!live()) { stopPointing(); return; }
    pointing.t += dt;
    const { eye, fwd } = logicalHead();
    pointing.seen = offView(eye, fwd, pointing.to).out ? 0 : pointing.seen + dt;
    if (pointing.seen >= LINE_SEEN || pointing.t >= LINE_HOLD) stopPointing();
  };

  // ── VR-08 the lens ──
  const nc = document.createElement('canvas'); nc.width = 512; nc.height = 440;
  const nctx = nc.getContext('2d')!;
  nctx.fillStyle = ERA4.lBand; nctx.fillRect(0, 0, 512, 440);
  nctx.globalCompositeOperation = 'destination-out';
  const hole = nctx.createRadialGradient(256, 220, 120, 256, 220, 236);
  hole.addColorStop(0, 'rgba(0,0,0,1)'); hole.addColorStop(0.85, 'rgba(0,0,0,1)'); hole.addColorStop(1, 'rgba(0,0,0,0)');
  nctx.fillStyle = hole; nctx.beginPath(); nctx.ellipse(256, 220, 236, 196, 0, 0, Math.PI * 2); nctx.fill();
  nctx.globalCompositeOperation = 'source-over';
  nctx.strokeStyle = ERA4.lDim; nctx.lineWidth = 3; nctx.beginPath(); nctx.ellipse(256, 220, 230, 190, 0, 0, Math.PI * 2); nctx.stroke();
  const ntex = makeScreenTexture(app, nc, true); ntex.upload();
  const lens = makeScreenEntity('xr-lens', ntex, 0.46, 0.395, true);
  const lensMat = lens.render!.material as pc.StandardMaterial;
  lensMat.depthTest = false; lensMat.update();
  lens.render!.layers = [deps.frame.layerId];
  head.addChild(lens); lens.setLocalPosition(0, 0, -0.14); lens.setLocalEulerAngles(90, 0, 0); lens.enabled = false;
  let lensK = 0;
  const tickLens = (dt: number): void => {
    const worn = live() && (deps.visorWorn() || forced.worn);
    lensK = Math.max(0, Math.min(1, lensK + (worn ? dt : -dt) / 0.5));
    lens.enabled = lensK > 0;
    if (lens.enabled) { lensMat.opacity = lensK; lensMat.update(); }
    deps.input.setStyle(worn ? 'programme' : 'own');
  };

  // ── VR-04 the table ──
  /**
   * ⚑ S430 (UiB job 39 B; his headset, 26 Nov: "it's out of place because it's too high … we need to certify that is using the
   * controller instead of the hands"). ONLY A CONTROLLER, LYING STILL ON THE TABLE, COUNTS. The old match took the first tracked
   * point (a fingertip, or a controller's grip) held still 0.2–0.85 m under the eye: a hand or a held controller resting in the
   * lap set the desk, and a controller's grip — its centre, inside the handle — sits above the table it rests on, so the desk
   * came out high by that much (4 cm in the probe), and 1 cm more from the desk constant (xrComfort DESK_BELOW_EYE).
   * Now: a `tracked-pointer` source with no hand (xrInput `controllers()`), none of its buttons touched (laid down, let go: a
   * thumb on its rest or a finger on its trigger means it is held), still within TABLE_STILL for TABLE_HOLD. The table's surface
   * is its grip less GRIP_ABOVE_TABLE. A hand is never read, whatever it does. The other controller stays in the other hand, so
   * the headset does not switch to hands (its own setting) while one is down.
   * ⚑ GRIP_ABOVE_TABLE is an estimate, not a measurement: the WebXR grip's origin is the centre of the fist round the handle, and
   * a Touch Plus controller laid on a table rests on its handle and ring of buttons with that point about 3 cm up. Only his Quest
   * can say: if the desk lands a little high or low after the match, this is the number to move.
   * ⚑ The headset's own table (WebXR plane detection, "use the camera") is NOT built: it asks the visitor for a permission, and
   * the piece never requests one (CLAUDE.md).
   */
  /**
   * ⚑ S436 (UiB job 41 B2; his Quest, 28 Nov: three tries, never taken; "Maybe we need a visual element here telling us?") — WHAT IT
   * READS, SAID WHILE IT WAITS. After the first TABLE_GRACE s (the ask), the plate says what the controllers are doing, in the frame's
   * voice: every one in a hand (`held`), one down but not yet still (`settling`), or one lying still, counting down the seconds to the
   * match (`count`, TABLE_HOLD 2 s: "2", "1"). A controller is in a hand only by the xr-standard buttons 0–6 (xrInput `inHand`): his
   * Quest reported button 7 touched on both controllers at all times, so the lying one always read "in a hand" (the probe replays his
   * pads: tools/s436-headset-probe.mjs `table`). Still is within TABLE_STILL of where it came to rest, for TABLE_HOLD, TABLE_BELOW the eye.
   */
  // ⚑ S436 — STILL IS 2 mm, AND A TABLE IS 0.25–0.75 m UNDER THE EYE: in his pads a controller lying on the table moved 0.0 mm in every 2 s
  //   (the Quest holds a resting controller's pose), one held in the hand with no finger on a button (his right, 10:14:29–36, thumb off
  //   A) 2.3–5.3 mm, 0.21–0.24 m under the eye; the old 4 mm and 0.2 m would have taken it (the probe's held run: taken at 19.4 s, the
  //   desk set 14 cm above his table). His table was 0.38 m under his eye.
  const TABLE_GRACE = 3, TABLE_HOLD = 2, TABLE_STILL = 0.002, TABLE_BELOW = [0.25, 0.75], GRIP_ABOVE_TABLE = 0.03;
  let table: { t: number; rest: ({ at: pc.Vec3; since: number } | null)[]; said: string } | null = null;
  let offered = false;
  const say = (text: string): void => {
    if (!table || table.said === text) return;
    table.said = text; deps.frame.notice(text, Math.max(1, 24 - table.t + 0.5));
  };
  const tickTable = (dt: number): void => {
    if (!live()) { table = null; return; }
    // ⚑ S407 (UiB job 32, E2; his headset 20 Nov, frame 212627) — the room's own offer is gone: hung 0.6 m out at keyboard
    //   height where the head pointed, its banner ran into the CRT and off the edge of the view ("Match my ta…"). Match my
    //   table is offered before the room now, in the setup's How to look window (setup.ts `setup-table`), and stays in the
    //   Menu. `review({ offer })` still shows the old banner for the probes.
    if (!offered && forced.offer && deps.inRoom() && deps.comfort.calibrated && !deps.held()) { offered = true; forced.offer = false; deps.frame.notice(deps.strings.offer, 9); }
    if (!table) return;
    table.t += dt;
    if (table.t > 24) { table = null; deps.frame.notice(deps.strings.none, 4); return; }
    // ⚑ S271 (his 31 Oct: "Okay, no, that's too fast. I wasn't even able to try") — the hand that pressed the menu row
    //   was still, so it was taken at once. The first 3 s only ask; then a controller must lie still for TABLE_HOLD.
    const eyeY = head.getPosition().y, pads = deps.input.controllers?.() ?? [];
    if (pads.length !== table.rest.length) table.rest = pads.map(() => null);   // a controller came or went: start again
    let best: number | null = null, down = false;
    for (let i = 0; i < pads.length; i++) {
      const { at, touched } = pads[i], below = eyeY - at.y;
      if (touched || below <= TABLE_BELOW[0] || below >= TABLE_BELOW[1]) { table.rest[i] = null; continue; }   // in a hand, or nowhere near a table
      down = true;
      const r = table.rest[i];
      if (!r || r.at.distance(at) >= TABLE_STILL) { table.rest[i] = { at: at.clone(), since: table.t }; continue; }
      const stillFor = table.t - r.since;
      if (best === null || stillFor > best) best = stillFor;
      if (stillFor >= TABLE_HOLD && table.t >= TABLE_GRACE) { deps.comfort.matchDesk(at.y - GRIP_ABOVE_TABLE); table = null; deps.frame.notice(deps.strings.done, 4); return; }
    }
    if (table.t < TABLE_GRACE) return;
    const { held, settling, count } = deps.strings;
    if (best !== null && count && best > 0.25) say(count.replace('{n}', String(Math.max(1, Math.ceil(TABLE_HOLD - best)))));
    else if (down && settling) say(settling);
    else if (!down && held) say(held);
  };

  // ── VR-06 the dollhouse: REMOVED (S346, his ruling 9 Nov: "we just remove the dollhouse, we add that to the research").
  //   The era change is a morph of the room itself now (xrComfort's view morph). The design history is in
  //   docs/ARTICLE_COMPANION §7g; the code is in git before S346.

  // ── VR-01 the desk mouse (1997, 2003) ──
  // A palm or a controller resting on the mouse takes it: sliding it on the desk moves the desktop's pointer (about
  // 20 cm of travel crosses the screen) and the mouse with it; the pinch or the trigger clicks. Lift away and it
  // stays where it was left. Pointing at the screen still works whenever no hand is on the mouse.
  const GAIN = 512 / 0.20;
  const cc = document.createElement('canvas'); cc.width = 32; cc.height = 48;
  const cctx = cc.getContext('2d')!;
  // the 1997 arrow, white with a black edge, drawn once
  cctx.fillStyle = ERA1.black; cctx.beginPath(); [[2, 2], [2, 38], [11, 29], [18, 44], [24, 41], [17, 27], [29, 27]].forEach(([x, y], i) => i ? cctx.lineTo(x, y) : cctx.moveTo(x, y)); cctx.closePath(); cctx.fill();
  cctx.fillStyle = ERA1.white; cctx.beginPath(); [[5, 8], [5, 31], [11, 25], [18, 40], [21, 39], [14, 24], [23, 24]].forEach(([x, y], i) => i ? cctx.lineTo(x, y) : cctx.moveTo(x, y)); cctx.closePath(); cctx.fill();
  const ctex = makeScreenTexture(app, cc); ctex.upload();
  const cursorE = makeScreenEntity('vr-mouse-cursor', ctex, 0.016, 0.024, true);
  cursorE.enabled = false; app.root.addChild(cursorE);
  const cursor = { x: 256, y: 192 };
  let grip: { idx: number; last: pc.Vec3; propFrom: pc.Vec3; handFrom: pc.Vec3; away: number } | null = null;
  let rest: pc.Vec3 | null = null, cursorFor = 0;
  const tickMouse = (dt: number): void => {
    const m = deps.mouse, prop = live() && m.active() ? m.prop() : null;
    if (!prop) { grip = null; cursorE.enabled = false; return; }
    rest ??= prop.getPosition().clone();
    const at = prop.getPosition();
    // ⚑ S343 / T11 (his 8 Nov, with a controller: "phantom button presses on the wall in front of it for the root
    //   cause") — a controller resting by the mouse used to TAKE it, and then every trigger press, wherever the ray
    //   pointed (the wall), clicked at the hidden desktop pointer. A controller has its ray; only a tracked hand
    //   takes the mouse now.
    const palms = (deps.input.handPalms?.() ?? deps.input.palms()).map((p) => deps.comfort.logicalPoint(p));
    if (!grip) {
      const idx = palms.findIndex((p) => p.distance(at) < 0.10);
      if (idx >= 0) grip = { idx, last: palms[idx].clone(), propFrom: at.clone(), handFrom: palms[idx].clone(), away: 0 };
    }
    if (grip) {
      const p = palms[grip.idx];
      if (!p) { grip = null; return; }
      const dx = p.x - grip.last.x, dz = p.z - grip.last.z;
      if (Math.abs(dx) + Math.abs(dz) > 0.0015) {   // below 1.5 mm is the hand's own tremor
        cursor.x = Math.max(0, Math.min(511, cursor.x + dx * GAIN));
        cursor.y = Math.max(0, Math.min(383, cursor.y + dz * GAIN));
        m.move(cursor.x, cursor.y);
        grip.last.copy(p);
      }
      const want = grip.propFrom.clone().add(new pc.Vec3(p.x - grip.handFrom.x, 0, p.z - grip.handFrom.z));
      want.x = Math.max(rest.x - 0.12, Math.min(rest.x + 0.12, want.x)); want.z = Math.max(rest.z - 0.10, Math.min(rest.z + 0.10, want.z));
      prop.setPosition(want.x, rest.y, want.z);
      grip.away = p.distance(prop.getPosition()) > 0.14 ? grip.away + dt : 0;
      if (grip.away > 0.4) grip = null;
      cursorFor = 2;
    } else cursorFor -= dt;
    cursorE.enabled = cursorFor > 0;
    if (cursorE.enabled) {
      const tip = m.screenPoint(cursor.x, cursor.y);
      cursorE.setPosition(tip.x + 0.008, tip.y - 0.012, tip.z); cursorE.setEulerAngles(90, 0, 0);
    }
  };

  app.on('update', (dt: number) => {
    const eyeL = deps.comfort.logicalPoint(head.getPosition());
    tickLine(dt); tickLamby(dt, eyeL); tickLens(dt); tickTable(dt); tickMouse(dt);
  });
  app.xr?.on('end', () => { stopPointing(); grip = null; cursorE.enabled = false; if (rest) deps.mouse.prop()?.setPosition(rest); lamby.enabled = false; lens.enabled = false; lensK = 0; table = null; deps.input.setStyle('own'); });

  return {
    pointTo,
    get pointing() {
      return pointing ? { from: pointing.from.toArray().map((v) => +v.toFixed(3)), to: pointing.to.toArray().map((v) => +v.toFixed(3)),
        t: +pointing.t.toFixed(2), seen: +pointing.seen.toFixed(2), turnDeg: pointing.turnDeg } : null;
    },
    matchTable() { if (!live()) return; table = { t: 0, rest: [], said: deps.strings.ask }; deps.frame.notice(deps.strings.ask, 24); },
    mouseClick() { if (!grip) return false; deps.mouse.click(cursor.x, cursor.y); return true; },
    get mouseEngaged() { return !!grip; },
    review(what) {
      if (what.lamby !== undefined) forced.lamby = what.lamby; if (what.worn !== undefined) forced.worn = what.worn;
      if (what.offer) { offered = false; forced.offer = true; }   // S394 fix (?debug=1): the old table offer, for a probe
    },
    pressLamby(physical, toLogical) {
      if (!lamby.enabled) return false;
      const r = toLogical(physical), d = r.p1.clone().sub(r.p0), len = d.length();
      if (len < 1e-6) return false;
      d.mulScalar(1 / len);
      const t = Math.max(0, Math.min(len, lambyAt.clone().sub(r.p0).dot(d)));
      const near = r.p0.clone().add(d.mulScalar(t)).distance(lambyAt);
      if (near > 0.09) return false;
      deps.guideYes(); return true;
    }
  };
}
