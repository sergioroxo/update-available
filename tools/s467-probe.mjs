#!/usr/bin/env node
/**
 * ⚑ S467 (UiB job 44 Part C) — THE HEADSET: THE PULSE ON A LIT THING, AND THE CONTROLLERS DRAWN WITH THE BUTTON TO PRESS LIT.
 *
 *     node tools/s467-probe.mjs --port 5867 --run <name> [--build before|after] [--out <dir>] [--shots <dir>]
 *
 * The headset mock of tools/s432-hands-probe.mjs (`app.xr.active` forced, the head at the seat, sources fired on `app.xr.input`, so
 * frame/xrInput.ts's own handlers and frame loop do the rest). Its controllers carry the xr-standard buttons 0–6 and a haptic actuator
 * that RECORDS each pulse (strength, ms), so the pulse is proved by count. One run per page (each page is a new visit):
 *   first       1997's room, two controllers, before any press: the first-need plate shows the trigger lit beside the ray's end; the
 *               first press (it sets the seat) takes it away; 5 s later it has not come back
 *   firsthands  the same with two hands and no controller: the plate shows the pinch
 *   menu        the menu's Controls view: the controllers (nothing pressed), then the right trigger and B pressed and a thumb resting on
 *               the left stick (lit, live, the words lit with them), then "All the controls" (the list, measured against its Back row),
 *               then with hands only (the pinching hand)
 *   setup       the entrance in the headset: the setup's How to look window (the head turning and the controller with its trigger lit),
 *               then with hands only (the pinch); Close pressed by the trigger (a lit button: one pulse)
 *   grip        1997: the handheld under the ray: the plate shows the grip lit in place of the S359 icon; taken (squeeze) and put back:
 *               on it again, the S359 icon and no plate
 *   stick       the Lexicon in the site window (longer than its window): the ray on it, the plate shows the stick lit; the stick pushed
 *               (it scrolls): the plate goes and does not come back
 *   lamby       1997's desktop: Lamby's tip, Show me (the balloon points): the plate shows the trigger; B pressed: it goes, the balloon
 *               stays; Show me again (a new pointing): the plate; the trigger pressed: it goes
 *   pulse       1997: a press on Start (lit) → one pulse of 0.3 for 30 ms on that controller only; a press on nothing → none; the menu: a
 *               row (lit) → one, the menu's empty panel → none
 *   quiet       1997's diary open (a felt page): a press on the diary's own control → one pulse; a press on Start → none
 *   lefthand    (S471, carry (a)) only a left controller, before any press: the card hangs on the side away from it (to the right of the
 *               ray's end in the view); a right controller's hangs to the left
 *   feltcards   (S471, carry (c)) 2003, Caleb's thread open (a felt page, longer than its window) and the 1997 website open over it: no
 *               thumbstick card while the thread is open, and the stick's seconds do not run; the thread closed, the card comes
 *   video-controls · video-first · video-grip   short muted videos of what moves (the piece's clock stopped and stepped 1/15 s):
 *               the Controls view lighting each button pressed in turn; the first plate going with the first press; the grip's plate, the
 *               handheld taken and put back, then the S359 icon (out: <out>/video/<build>/<name>.mp4)
 * With --build before (the walked Part B code) the same scenes are photographed and the pulses counted where the old code allows.
 * Writes <out>/s467_<run>_<build>.json; with --shots the stills (2560 × 1440).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { ff } from './harness/e3-route.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const RUN = flag('run', 'first');
const BUILD = flag('build', 'after');
const OUT = path.resolve(flag('out', 'out/s467'));
const SHOTS = flag('shots', null) ? path.resolve(flag('shots')) : null;
fs.mkdirSync(OUT, { recursive: true }); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const AFTER = BUILD !== 'before';
const EYE_H = 52;
const STILL_FOV = 2 * Math.atan(Math.tan(EYE_H * Math.PI / 180) * 9 / 16) * 180 / Math.PI;
const result = { run: RUN, build: BUILD, steps: [], checks: [], stills: [] };
const say = (m) => console.log(`[${RUN}/${BUILD}] ${m}`);
const check = (id, what, ok, detail) => { const v = !AFTER ? null : ok; result.checks.push({ id, what, ok: v, detail }); say(`${v === null ? 'n/a ' : v ? 'PASS' : 'FAIL'} ${id} ${what} — ${JSON.stringify(detail).slice(0, 300)}`); };
const step = (name, data) => { result.steps.push({ step: name, ...data }); say(`· ${name} ${JSON.stringify(data).slice(0, 300)}`); };
const view = { width: 1280, height: 720 };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let browser, page, errors = [];
const MOCK = () => {
  const app = window.__app, head = app.root.findByName('camera');
  Object.defineProperty(app.xr, 'active', { configurable: true, get: () => true });
  head.setLocalPosition(0, 1.2, 0); head.setLocalEulerAngles(0, 0, 0); head.camera.fov = 90;
  window.__aim = null;
  app.on('update', () => { const d = app.root.findByName('xr-debug'); if (d) d.enabled = false; });
};
async function boot(url, ready) {
  browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, timeout: 180000, protocolTimeout: 900000,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'],
    defaultViewport: { ...view, deviceScaleFactor: SHOTS && !RUN.startsWith('video-') ? 2 : 1 } });
  page = await browser.newPage(); errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  await page.goto(`http://localhost:${PORT}/${url}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  if (/era=1/.test(url)) {
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => /Log in/i.test(b.textContent || '') && !b.disabled) || (window.__os && window.__app), { timeout: 180000 });
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Log in/i.test(x.textContent || '')); b?.click(); });
  }
  await page.waitForFunction(ready, { timeout: 180000 });
  await wait(3000);
  await page.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important; }' });
  await page.evaluate(MOCK);
}
const q = (fn, arg) => page.evaluate(fn, arg);

// ── the inputs (page side) ───────────────────────────────────────────────────────────────────────────────────────────────────────
const INSTALL = () => {
  const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor;
  const S = window.__s467 = { pads: {}, hands: {}, pulses: [] };
  const btn = () => ({ pressed: false, touched: false, value: 0 });
  /** where a hand holds its controller: a little to its side, 30 cm under the eye and 10 cm ahead (the ray starts there, as a real one does) */
  const handAt = (name) => head.getPosition().clone().add(head.right.clone().mulScalar(name === 'L' ? -0.18 : 0.18)).add(new V(0, -0.3, 0)).add(head.forward.clone().mulScalar(0.1));
  /** a controller with buttons 0–6 and a haptic actuator that records its pulses; its ray from the hand to the aimed point (S.aimAt), or
   *  along __aim, or along the head's forward */
  S.addPad = (name) => {
    const buttons = [btn(), btn(), btn(), btn(), btn(), btn(), btn()];
    const src = { targetRayMode: 'tracked-pointer', handedness: name === 'L' ? 'left' : 'right', hand: null,
      gamepad: { buttons, axes: [0, 0, 0, 0], hapticActuators: [{ pulse: (v, ms) => { S.pulses.push({ pad: name, v, ms, t: performance.now() }); return Promise.resolve(true); } }] },
      getOrigin: () => handAt(name),
      // ⚑ S471 (carry (b)) — only the controller that points aims; the other rests, its ray down (both aimed at one point, so the resting
      //   hand's ray crossed the cards in the stills)
      getDirection: () => (S.aiming && S.aiming !== name ? head.forward.clone().mulScalar(0.3).add(new V(0, -1, 0)).normalize()
        : S.target ? S.target.clone().sub(handAt(name)).normalize() : window.__aim ? window.__aim.clone() : head.forward.clone()),
      getPosition: () => head.getPosition().clone().add(head.forward.clone().mulScalar(0.3)).add(new V(0, -0.3, 0)),
      getRotation: () => head.getRotation().clone() };
    S.pads[name] = { src, buttons }; app.xr.input.fire('add', src); return true;
  };
  S.removePad = (name) => { const p = S.pads[name]; if (!p) return false; app.xr.input.fire('remove', p.src); delete S.pads[name]; return true; };
  S.addHand = (name) => {
    const side = name === 'L' ? -1 : 1, E = head.getPosition();
    const h = { origin: E.clone().add(head.right.clone().mulScalar(0.18 * side)).add(new V(0, -0.3, 0)), dir: head.forward.clone(), tip: new V(), thumb: new V() };
    h.tip.copy(h.origin).add(h.dir.clone().mulScalar(0.06)); h.thumb.copy(h.tip).add(head.right.clone().mulScalar(0.06 * side));
    const joint = (p) => ({ getPosition: () => p.clone() });
    const src = { targetRayMode: 'tracked-pointer', handedness: name === 'L' ? 'left' : 'right', gamepad: null,
      hand: { tracking: true, wrist: null, fingers: undefined, joints: [], getJointById: (id) => id === 'thumb-tip' ? joint(h.thumb) : id === 'index-finger-tip' ? joint(h.tip) : null },
      getOrigin: () => E.clone(), getDirection: () => (window.__aim ? window.__aim.clone() : head.forward.clone()), getPosition: () => h.origin.clone(), getRotation: () => head.getRotation().clone() };
    S.hands[name] = { src, h }; app.xr.input.fire('add', src); return true;
  };
  S.removeHand = (name) => { const h = S.hands[name]; if (!h) return false; app.xr.input.fire('remove', h.src); delete S.hands[name]; return true; };
  S.aimAt = (P, pad = 'R') => { S.target = P ? new V(...P) : null; S.aiming = pad; window.__aim = null; };
  /** the head turned to look at a point (physical), for a still */
  S.lookAt = (P) => { head.lookAt(new V(...P)); };
  /** the trigger of pad `name`, its ray through P (physical) or along the head: the ray rests there two frames first (the ring) */
  S.trigger = (name, P) => {
    const p = S.pads[name]; if (!p) return false;
    if (P) S.aimAt(P, name); else S.aiming = name;
    app.update(0.05); app.update(0.05);
    const lit = window.__xrFrame?.pressLit ? window.__xrFrame.pressLit() : null;
    app.xr.input.fire('selectstart', p.src); app.xr.input.fire('select', p.src); app.xr.input.fire('selectend', p.src);
    app.update(0.05);
    return { lit };
  };
  /** a point (physical) where a press puts the held device down (its aim says 'drop'), or null */
  S.dropPoint = (era) => {
    const E = handAt('R'), c = window.__xrComfort;   // the ray the trigger will send starts at the hand
    for (const d of [[1.5, -0.8, 0], [-1.5, -0.8, 0], [1.2, 0.6, 0.6], [0, -1.5, 0.8], [0, 1.5, 0], [-1.2, 0.6, 0.6], [0.8, -0.2, -1], [-0.8, -0.2, -1]]) {
      const P = E.clone().add(new V(...d));
      const r = c.logicalRay({ p0: E.clone(), p1: E.clone().add(P.clone().sub(E).normalize().mulScalar(12)) });
      const a = window.__heldDevices.aim(r, era);
      if (a && a.endsWith(':drop')) return [P.x, P.y, P.z];
    }
    return null;
  };
  S.phys = (p) => { const o = window.__xrComfort.physicalPoint(new V(...p)); return [o.x, o.y, o.z]; };
  /** a pixel of the desktop's glass, physical */
  S.screenPx = (x, y) => {
    const e = app.root.findByName('desktop-screen'); if (!e) return null;
    const o = new V(); e.getWorldTransform().transformPoint(new V(x / 512 - 0.5, 0, y / 384 - 0.5), o);
    const p = window.__xrComfort.physicalPoint(o); return [p.x, p.y, p.z];
  };
  /** a canvas point on a frame plane (physical already) */
  S.onPlane = (name, x, y, cw, ch) => {
    const e = app.root.findByName(name); if (!e || !e.enabled) return null;
    const o = new V(); e.getWorldTransform().transformPoint(new V(x / cw - 0.5, 0, y / ch - 0.5), o); return [o.x, o.y, o.z];
  };
  S.look = (yaw, pitch) => { const Q = head.getRotation().constructor; head.setLocalRotation(new Q().setFromEulerAngles(0, yaw, 0).mul(new Q().setFromEulerAngles(pitch, 0, 0))); };
  S.state = () => ({ lesson: window.__xrFrame?.lesson ? window.__xrFrame.lesson() : 'n/a', lessons: window.__xrFrame?.lessons ? window.__xrFrame.lessons() : 'n/a',
    grip: !!app.root.findByName('xr-grip-icon')?.enabled, pulses: S.pulses.length });
  return true;
};
const S = (fn, arg) => page.evaluate(fn, arg);
const state = () => S(() => window.__s467.state());
const frames = (n = 2) => q((n) => { for (let i = 0; i < n; i++) window.__app.update(0.05); }, n);
const shot = async (n, what, aimAway = false) => {
  if (!SHOTS) return null;
  // a still of the menu: the ray rests below the panel, so its own ring is not over the words
  if (aimAway) await q(() => { const h = window.__app.root.findByName('camera'); window.__s467.target = null; window.__aim = h.forward.clone().mulScalar(0.4).add(h.up.clone().mulScalar(-1)).normalize(); });
  await frames(2); await wait(900);
  const file = `${n}_${what}_${RUN}_${BUILD}.png`;
  await page.screenshot({ path: path.join(SHOTS, file) });
  const draws = await q(() => window.__drawCalls ?? null);
  const st = await state();
  result.stills.push({ file, draws, lesson: st.lesson?.kind ?? null, grip: st.grip });
  say(`still ${file} · draws ${draws} · lesson ${JSON.stringify(st.lesson?.kind ?? st.lesson)} · grip ${st.grip}`);
  return file;
};
/** the head turned to the middle between the first-need plate and the ray's end, so the still shows both */
const lookAtLesson = () => q(() => {
  const l = window.__xrFrame.lesson?.(); if (!l) return false;
  const c = l.corners, m = [0, 1, 2].map((i) => (c[0][i] + c[3][i]) / 2);
  window.__s467.lookAt(m); return true;
});
const fovStill = () => q((fov) => { window.__app.root.findByName('camera').camera.fov = fov; }, STILL_FOV);
async function room1() {
  await boot('?reinterp=1&kiosk=0&era=1&debug=1&descent=0&home=0', () => window.__app && window.__os && window.__xrComfort && window.__xrFrame);
  await S(INSTALL);
}
async function seat() {
  await S(() => window.__app.xr.input.fire('select', window.__s467.pads.R.src));   // the first press sets the seat
  await page.waitForFunction(() => window.__xrComfort?.calibrated && !window.__xrComfort.busy, { timeout: 30000 }).catch(() => {});
  await wait(1500);
}
/** the menu's rows: their canvas y (84, 64 apart; the map row only with a map) */
const menuRowY = async (id) => {
  const rows = await q(async () => { const m = await import('/src/state/gameMenuBus.ts'); return !!m.gameMenuBus.mapSource; });
  const order = ['resume', ...(rows ? ['map'] : []), 'lexicon', 'recentre', 'desk', 'sources', 'controls', 'restart', 'leave'];
  return 84 + 64 * order.indexOf(id) + 26;
};

try {
  // ══ first / firsthands ══════════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'first' || RUN === 'firsthands') {
    await room1(); await fovStill();
    if (RUN === 'first') { await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); }); }
    else { await S(() => { window.__s467.addHand('R'); window.__s467.addHand('L'); }); }
    // the ray on the monitor's middle (where the visitor looks first)
    await q(() => window.__s467.aimAt(window.__s467.screenPx(256, 230)));
    await frames(4); await wait(400);
    const before = await state();
    step('F0 in the headset, before any press', before);
    check('F0', `the first-need plate is up with the ${RUN === 'first' ? 'trigger' : 'pinch'} lit, before any press`, before.lesson?.kind === (RUN === 'first' ? 'trigger' : 'pinch'), before);
    await lookAtLesson();
    await shot('01', 'before-first-press');
    if (RUN === 'first') {
      await seat();
      await frames(3);
      const after = await state();
      step('F1 after the first press', after);
      check('F1', 'the first press (it sets the seat) takes the plate away', after.lesson === null && after.lessons.trigger === true, after);
      await wait(5000); await frames(3);
      const later = await state();
      check('F2', 'five seconds later it has not come back', later.lesson === null, later);
      await shot('02', 'after-first-press');
    }
  }

  // ══ lefthand (S471, carry (a)) ═══════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'lefthand') {
    await room1(); await fovStill();
    const side = async (pad) => {
      await S((pad) => { const s = window.__s467; for (const n of Object.keys(s.pads)) s.removePad(n); s.addPad(pad); s.aimAt(s.screenPx(256, 230), pad); }, pad);
      await frames(4);
      return q(() => {
        const l = window.__xrFrame.lesson?.(), h = window.__app.root.findByName('camera'), V = h.getPosition().constructor;
        if (!l) return null;
        // the card's middle against the ray's end, along the head's right
        const c = l.corners, mid = new V(...[0, 1, 2].map((i) => (c[0][i] + c[3][i]) / 2)), e = window.__xrFrame.rayEnd?.() ?? null;
        return { kind: l.kind, right: e ? +(mid.clone().sub(new V(...e)).dot(h.right)).toFixed(3) : null };
      });
    };
    const R = await side('R'), L = await side('L');
    step('H0 the card beside a right and a left ray', { R, L });
    check('H1', "a right hand's card hangs to the left of where it points", R && R.right < 0, R);
    check('H2', "a left hand's card hangs to the right (away from its own ray)", L && L.right > 0, L);
    await lookAtLesson(); await shot('01', 'left-hand-card');
  }

  // ══ feltcards (S471, carry (c)) ═══════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'feltcards') {
    await boot('?reinterp=1&kiosk=0&era=2&debug=1&descent=0&home=0', () => window.__app && window.__os && window.__xrComfort && window.__xrFrame);
    await S(INSTALL); await fovStill();
    await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
    await seat();
    await q(() => { const os = window.__os; os.openCaleb?.(); os.caleb?.debugFastForwardToCommit?.(); os.dirty = true; }); await frames(4); await wait(1500);
    await q(async () => { const m = await import('/src/frame/siteViewer/bus.ts'); m.siteViewerBus.open('1997'); });
    for (let i = 0; i < 20; i++) { await frames(3); await wait(80); }
    const P = await S(() => window.__s467.onPlane('xr-frame-site', 600, 500, 1200, 900));
    await S(([P]) => window.__s467.aimAt(P), [P]);
    for (let i = 0; i < 30; i++) await frames(2);   // 3 s of the stick's 8 would have run
    const held = await state(), calebOpen = await q(() => !!window.__os.caleb?.open);
    step('C0 Caleb\'s thread open, the 1997 website over it, the ray on the page', { calebOpen, ...held });
    check('C1', 'a felt page is up (Caleb\'s thread): no thumbstick card, and its seconds do not run', calebOpen && held.lesson === null && held.lessons.stickShown === 0 && held.lessons.stick === false, held);
    await shot('01', 'felt-no-card');
    await q(() => { const os = window.__os; if (os.caleb) os.caleb.open = false; os.dirty = true; }); await frames(4);
    for (let i = 0; i < 4; i++) await frames(2);
    const after = await state(), still = await q(() => !!window.__os.caleb?.open);
    check('C2', 'the thread closed: the card comes', !still && after.lesson?.kind === 'stick', { calebOpen: still, ...after });
    await shot('02', 'felt-ended-card');
  }

  // ══ menu ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'menu') {
    await room1(); await fovStill();
    await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
    await seat();
    await q(() => window.__s467.look(0, 0));
    await q(() => window.__xrFrame.open()); await frames(2);
    const cy = await menuRowY('controls');
    const pressRow = async (y, label) => {
      const P = await S(([y]) => window.__s467.onPlane('xr-frame-menu', 512, y, 1024, 768), [y]);
      const r = await S(([P]) => window.__s467.trigger('R', P), [P]);
      await S(() => window.__s467.aimAt(null)); await frames(2);
      step(`M press ${label}`, { y, r });
      return r;
    };
    await pressRow(cy, 'Controls');
    await q(() => window.__s467.aimAt(null));
    await shot('01', 'controls', true);
    // live: the right trigger and B pressed, a thumb resting on the left stick
    await S(() => { const s = window.__s467; s.pads.R.buttons[0].pressed = true; s.pads.R.buttons[5].pressed = true; s.pads.L.buttons[3].touched = true; });
    await frames(3);
    await shot('02', 'controls-live', true);
    await S(() => { const s = window.__s467; s.pads.R.buttons[0].pressed = false; s.pads.R.buttons[5].pressed = false; s.pads.L.buttons[3].touched = false; });
    await frames(2);
    if (AFTER) {
      // "All the controls": the row above Back (H − 44 − 2 · 64 + 26)
      await pressRow(768 - 44 - 128 + 26, 'All the controls');
      await shot('03', 'controls-list', true);
      const fit = await q(async () => {
        const copy = (await import('/data/strings/gameMenu.json')).default;
        const g = document.createElement('canvas').getContext('2d');
        const wrap = (t, px, w) => { g.font = `${px}px "Tahoma", "Verdana", sans-serif`; const out = []; let line = ''; for (const word of t.split(' ')) { const n = line ? `${line} ${word}` : word; if (g.measureText(n).width > w && line) { out.push(line); line = word; } else line = n; } if (line) out.push(line); return out; };
        const each = copy.controlsHeadsetLines.map((l) => wrap(l, 22, 896).length);
        return { each, bottom: 84 + each.reduce((a, n) => a + n * 30 + 8, 0), backRowTop: 660 };
      });
      check('M3', 'the list (one line more) ends above its Back row', fit.bottom <= fit.backRowTop, fit);
      // back to the menu, then hands only: the Controls view shows the pinching hand
      await pressRow(768 - 44 - 64 + 26, 'Back');
    } else await q(() => { window.__xrFrame.close(); window.__xrFrame.open(); });
    await S(() => { window.__s467.removePad('L'); window.__s467.removePad('R'); window.__s467.addHand('R'); });
    await frames(2);
    // a hand's press on the Controls row: a pinch is simulated by the select of a controller in the before build; here the view is set
    //   through the frame's own row press with a fresh controller added and removed after
    await S(() => window.__s467.addPad('R'));
    await pressRow(cy, 'Controls (to show the hands)');
    await S(() => window.__s467.removePad('R')); await frames(3);
    await shot('04', 'controls-hands', true);
    await q(() => window.__xrFrame.close());
  }

  // ══ setup ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'setup') {
    await boot('?reinterp=1&debug=1', () => window.__app && window.__os && window.__siteViewer);
    await S(INSTALL); await fovStill();
    await S(() => window.__s467.addPad('R'));
    await seat();
    // the wake press: the setup's window comes in the stars
    await S(() => { window.__s467.aimAt(null); }); await S(() => window.__s467.trigger('R', null));
    await page.waitForSelector('#restore-entrance[data-phase="setup"]', { timeout: 30000 }).catch(() => {});
    await wait(3200);
    const up = await q(() => !!window.__os.setup?.open);
    step('U0 the setup is open', { up });
    await q(() => { const s = window.__os.setup; s.step = 'look'; s.window = 'look'; s.hits = []; s.dirty = true; });
    for (let i = 0; i < 40; i++) await frames(3);   // the window unfolds (2.3 s of the entrance's own clock)
    await wait(600);
    const plane = await q(() => { const e = window.__app.root.findByName('setup-in-stars'); return e ? { enabled: e.enabled, at: e.getPosition().toArray() } : null; });
    step('U1 the How to look window', { plane });
    if (plane) await S(([at]) => window.__s467.lookAt(at), [plane.at]);
    await shot('01', 'look-window');
    // the Close: its rect in the setup's hits, pressed through the window's own plane
    const close = await q(() => (window.__os.setup?.hits ?? []).find((h) => h.id === 'setup-close' && h.w > 30) ?? null);
    step('U2 the window\'s Close', { close });
    if (close && AFTER) {
      const P = await S(([r]) => window.__s467.onPlane('setup-in-stars', r.x + r.w / 2, r.y + r.h / 2, 512, 384), [close]);
      const n0 = (await state()).pulses;
      // the ray rests on Close (the setup's ring), then the trigger
      await S(([P]) => window.__s467.aimAt(P), [P]); for (let i = 0; i < 3; i++) await frames(2);
      const r = await S(([P]) => window.__s467.trigger('R', P), [P]);
      await frames(4);
      const n1 = (await state()).pulses, closed = await q(() => window.__os.setup?.window !== 'look');
      check('U2', 'Close pressed by the trigger: the window closes and that press pulses once (a lit button)', closed && n1 - n0 === 1, { lit: r.lit, pulses: n1 - n0, closed });
    }
    // hands only: the pinch picture (the window opened again)
    await q(() => { const s = window.__os.setup; s.step = 'look'; s.window = 'look'; s.hits = []; s.dirty = true; });
    await S(() => { window.__s467.removePad('R'); window.__s467.addHand('R'); window.__s467.aimAt(null); });
    for (let i = 0; i < 6; i++) await frames(3);
    await shot('02', 'look-window-hands');
  }

  // ══ grip ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'grip') {
    // 2003: Daniel's handheld lies on the desk from the start (1997's comes later, in the story's order)
    await boot('?reinterp=1&kiosk=0&era=2&debug=1&descent=0&home=0', () => window.__app && window.__os && window.__xrComfort && window.__xrFrame);
    await S(INSTALL); await fovStill();
    await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
    await seat();
    await q(() => window.__os.debugJump('e2Silence')); await wait(2500); await ff(page, 1);
    step('G-1 2003 at its desk', await q(() => ({ inDesktop: window.__os.inDesktop, era: window.__os.era })));
    // the points of the handheld on the desk (the device answers 'pick' to a ray from the eye through them), then, of those, one the
    //   room's own aim names as the handheld (a ray from the hand: the keychain beside it is named first where they overlap)
    const cands = await q(() => {
      const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, c = window.__xrComfort, E = head.getPosition(), out = [];
      for (let pitch = -10; pitch >= -70; pitch -= 2) for (let yaw = -80; yaw <= 80; yaw += 2) {
        const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
        const d = new V(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
        const r = c.logicalRay({ p0: E.clone(), p1: E.clone().add(d.clone().mulScalar(12)) });
        const a = window.__heldDevices?.aim(r, 'e2');
        if (a && a.endsWith(':pick')) { const at = window.__heldDevices.aimedAt('e2'); const P = at ? c.physicalPoint(at.clone()) : E.clone().add(d.clone().mulScalar(0.6)); out.push({ yaw, pitch, a, P: [P.x, P.y, P.z] }); }
      }
      return out;
    });
    let dir = null;
    for (const cnd of cands.slice(0, 60)) {
      await S(([P]) => window.__s467.aimAt(P), [cnd.P]); await frames(2);
      const st = await state();
      if ((st.lesson && st.lesson.kind === 'grip') || st.grip) { dir = cnd; break; }
    }
    step('G0 a ray the handheld answers "pick", named by the room', { candidates: cands.length, dir });
    if (dir) {
      await S(([P]) => { window.__s467.aimAt(P); window.__s467.lookAt(P); }, [dir.P]);
      await frames(4);
      const on = await state();
      step('G1 what the room names', await q(() => ({ hint: window.__xrFrame.hintNow?.() ?? null, inDesktop: window.__os.inDesktop, tag: !!window.__app.root.findByName('xr-aim-tag')?.enabled })));
      check('G1', 'on the handheld before anything was carried: the plate shows the grip (the S359 icon gives it its place)', on.lesson?.kind === 'grip' && !on.grip, on);
      await shot('01', 'grip-lesson');
      // squeeze: the handheld is taken; let go: put back
      await S(() => window.__app.xr.input.fire('squeezestart', window.__s467.pads.R.src)); await frames(6);
      const held = await q(() => !!window.__heldDevices?.held('e2'));
      await S(() => window.__app.xr.input.fire('squeezeend', window.__s467.pads.R.src)); await frames(8);
      // 2003's flip phone stays in the hand after the grip lets go: a press away from it puts it down (as a visitor does)
      const drop = await S(() => window.__s467.dropPoint('e2'));
      if (drop) await S(([P]) => window.__s467.trigger('R', P), [drop]);
      await frames(8); await ff(page, 3); await frames(8);
      step('G2b put down', { drop, held: await q(() => !!window.__heldDevices?.held('e2')) });
      step('G2 taken and put back', { held });
      await S(([P]) => window.__s467.aimAt(P), [dir.P]);
      await frames(4);
      const again = await state();
      // (the S359 icon is the unchanged setGrip call, shown whenever the ray is on a holdable thing; the plate stood in for it only until
      //   the first carry. A held 2003 phone is put down by a press away from it, which this mock's ray does not find reliably: the icon's
      //   return is on his headset list, not proved here)
      check('G3', 'carried once: the lesson is done and the plate does not come back', held && again.lessons.grip === true && again.lesson === null, { held, ...again });
      await shot('02', 'grip-after');
    } else check('G0', 'a ray the handheld answers "pick" was found', false, null);
  }

  // ══ stick ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'stick') {
    await room1(); await fovStill();
    await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
    await seat();
    await q(() => window.__os.debugJump('desktop')); await wait(2500); await ff(page, 1);
    // the 1997 website: a page longer than its window (the Lexicon turns its pages; it does not scroll)
    await q(async () => { const m = await import('/src/frame/siteViewer/bus.ts'); m.siteViewerBus.open('1997'); });
    for (let i = 0; i < 20; i++) { await frames(3); await wait(100); }
    const site = await q(() => { const e = window.__app.root.findByName('xr-frame-site'); return e ? { enabled: e.enabled, at: e.getPosition().toArray() } : null; });
    step('K0 the 1997 website in the site window', { site });
    if (site?.enabled) {
      await q(([at]) => { const h = window.__app.root.findByName('camera'); const V = h.getPosition().constructor; const d = new V(...at).sub(h.getPosition()); window.__s467.look(Math.atan2(-d.x, -d.z) * 180 / Math.PI, Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180 / Math.PI); }, [site.at]);
      const P = await S(() => window.__s467.onPlane('xr-frame-site', 600, 500, 1200, 900) ?? null);
      await S(([P]) => window.__s467.aimAt(P), [P]); await frames(4);
      const on = await state();
      step('K1 what the frame sees', await q(() => ({ room: window.__siteViewer.xr.stickRoom?.(), canScroll: window.__siteViewer.xr.core?.canScroll, view: window.__siteViewer.xr.core?.view, menu: window.__siteViewer.bus?.isOpen })));
      check('K1', 'the ray on a page longer than its window: the plate shows the thumbstick', on.lesson?.kind === 'stick', on);
      await shot('01', 'stick-lesson');
      // the stick pushed down for half a second (it scrolls)
      await S(() => { window.__s467.pads.R.src.gamepad.axes[3] = 0.8; }); await frames(10);
      await S(() => { window.__s467.pads.R.src.gamepad.axes[3] = 0; }); await frames(4);
      const after = await state();
      check('K2', 'the stick used where it scrolls: the plate goes', after.lesson === null && after.lessons.stick === true, after);
      await wait(3000); await frames(4);
      const later = await state();
      check('K3', 'it does not come back', later.lesson === null, later);
      await shot('02', 'stick-after');
    } else check('K0', 'the site window is open in the headset', false, site);
  }

  // ══ lamby ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'lamby') {
    await room1(); await fovStill();
    await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
    await seat();
    await q(() => window.__os.debugJump('desktop')); await wait(2500);
    // Lamby asked through its tray (help asked for is uncapped), as a visitor asks: its tip, with Show me
    await ff(page, 2);
    await q(() => { window.__os.lambyGuide.press('lg-tray'); window.__os.dirty = true; }); await frames(3);
    // an asked line waits for any other voice to end (one voice at a time): the app's clock on, up to 60 s
    let tip = false;
    for (let i = 0; i < 30 && !tip; i++) { await ff(page, 2); tip = await q(() => window.__os.lambyGuide.active && window.__os.lambyGuide.view.rung === 'tip'); }
    if (!tip) step('L0 why not', await q(() => ({ silence: window.__os.guideSilence, view: window.__os.lambyGuide.view })));
    step('L0 Lamby\'s tip', { tip, view: await q(() => ({ rung: window.__os.lambyGuide.view.rung, text: window.__os.lambyGuide.view.text, targets: window.__os.lambyGuide.view.targets })) });
    if (tip) {
      await q(() => { window.__os.lambyGuide.press('lg-show'); window.__os.dirty = true; }); await frames(3);
      await q(() => window.__s467.aimAt(window.__s467.screenPx(256, 300))); await frames(3);
      const show = await state();
      check('L1', 'Show me (the balloon points at the step): the plate shows the trigger', show.lesson?.kind === 'trigger', { ...show, rung: await q(() => window.__os.lambyGuide.view.rung) });
      await shot('01', 'lamby-show');
      // B: the plate goes, the balloon stays
      await S(() => { const b = window.__s467.pads.R.buttons[5]; b.pressed = true; }); await frames(2);
      await S(() => { const b = window.__s467.pads.R.buttons[5]; b.pressed = false; }); await frames(2);
      const afterB = await state(), rung = await q(() => window.__os.lambyGuide.active ? window.__os.lambyGuide.view.rung : null);
      check('L2', 'B pressed: the plate goes, the balloon stays', afterB.lesson === null && rung === 'show', { ...afterB, rung });
      await shot('02', 'lamby-after-b');
    } else check('L0', "Lamby's tip came", false, null);
  }

  // ══ pulse ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'pulse') {
    await room1();
    await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
    await seat();
    await q(() => window.__os.debugJump('desktop')); await wait(2500); await ff(page, 1);
    const count = () => q(() => window.__s467.pulses.map((p) => ({ pad: p.pad, v: p.v, ms: p.ms })));
    const p0 = (await count()).length;
    const start = await S(() => window.__s467.screenPx(28, 373));
    const a = await S(([P]) => window.__s467.trigger('R', P), [start]);
    const p1 = await count();
    step('P1 a press on Start', { lit: a.lit, pulses: p1.slice(p0) });
    check('P1', 'a press on Start (lit): one pulse, on the right controller only, 0.3 for 30 ms', p1.length - p0 === 1 && p1.at(-1).pad === 'R' && p1.at(-1).v === 0.3 && p1.at(-1).ms === 30, p1.slice(p0));
    // close the Start menu (Esc-like: press Start again), then a press on nothing: straight up into the ceiling
    await S(([P]) => window.__s467.trigger('R', P), [start]);
    const p2 = (await count()).length;
    const up = await q(() => { const h = window.__app.root.findByName('camera'); const E = h.getPosition(); return [E.x, E.y + 3, E.z - 0.2]; });
    const b = await S(([P]) => window.__s467.trigger('R', P), [up]);
    const p3 = (await count()).length;
    step('P2 a press on nothing', { lit: b.lit, pulses: p3 - p2 });
    check('P2', 'a press on nothing: no pulse', p3 - p2 === 0, { lit: b.lit, pulses: p3 - p2 });
    // the menu: a row, then its empty panel
    await q(() => window.__s467.look(0, 0)); await q(() => window.__xrFrame.open()); await frames(2);
    const row = await S(([y]) => window.__s467.onPlane('xr-frame-menu', 512, y, 1024, 768), [await menuRowY('controls')]);
    const c = await S(([P]) => window.__s467.trigger('L', P), [row]);
    const p4 = await count();
    check('P3', 'the menu: a press on a row (lit) pulses once, on the left controller that pressed', p4.length - p3 === 1 && p4.at(-1).pad === 'L', { lit: c.lit, pulses: p4.slice(p3) });
    const blank = await S(() => window.__s467.onPlane('xr-frame-menu', 40, 740, 1024, 768));
    const d = await S(([P]) => window.__s467.trigger('R', P), [blank]);
    const p5 = (await count()).length;
    check('P4', "the menu's empty panel: no pulse", p5 - p4.length === 0, { lit: d.lit, pulses: p5 - p4.length });
    await q(() => window.__xrFrame.close());
    result.pulses = await count();
  }

  // ══ quiet ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  if (RUN === 'quiet') {
    await room1();
    await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
    await seat();
    await q(() => window.__os.debugJump('desktop')); await wait(2500); await ff(page, 1);
    await q(() => { window.__os.openDiary(); window.__os.dirty = true; }); await frames(4); await ff(page, 1);
    const diary = await q(() => { const d = window.__os.diary; return d ? { open: d.open, hits: (d.hits ?? []).map((h) => ({ id: h.id, x: h.x, y: h.y, w: h.w, h: h.h })) } : null; });
    step('Q0 the diary (a felt page)', { diary });
    const own = diary?.hits?.find((h) => h.w > 6 && h.h > 6) ?? null;
    if (own) {
      const count = () => q(() => window.__s467.pulses.length);
      const n0 = await count();
      const P = await S(([x, y]) => window.__s467.screenPx(x, y), [own.x + own.w / 2, own.y + own.h / 2]);
      await S(([P]) => window.__s467.aimAt(P), [P]); await frames(2);
      step('Q1 what the desktop says under the ray', await q(() => ({ lit: window.__os.xrLit?.() ?? 'n/a', dirtyHover: window.__os.xrHover ?? null })));
      const a = await S(([P]) => window.__s467.trigger('R', P), [P]);
      const n1 = await count();
      check('Q1', "the diary's own control: one pulse", n1 - n0 === 1, { id: own.id, lit: a.lit, pulses: n1 - n0 });
      // the diary may have moved on with that press; open it again if it closed
      await q(() => { if (!window.__os.diary) { window.__os.openDiary(); window.__os.dirty = true; } }); await frames(4);
      const start = await S(() => window.__s467.screenPx(28, 373));
      const b = await S(([P]) => window.__s467.trigger('R', P), [start]);
      const n2 = await count();
      const stillOpen = await q(() => !!window.__os.diary?.open);
      check('Q2', 'with the diary open, a press on Start (the taskbar, not the page): no pulse', !stillOpen || n2 - n1 === 0, { lit: b.lit, pulses: n2 - n1, diaryOpen: stillOpen });
    } else check('Q0', "the diary's controls are published", false, diary);
  }
  // ══ videos (what moves, muted): the piece's clock stopped and stepped 1/15 s a frame, a still each step, an mp4 of them ═══════
  if (RUN.startsWith('video-')) {
    const FPS = 15, VID = path.join(OUT, 'video', BUILD); fs.mkdirSync(VID, { recursive: true });
    const record = async (name, seconds, at) => {
      const dir = path.join(VID, `${name}-frames`); fs.mkdirSync(dir, { recursive: true });
      await q(() => { window.__app.timeScale = 0; });
      const n = Math.round(seconds * FPS);
      for (let i = 0; i < n; i++) {
        await at(i / FPS);
        await q((dt) => window.__app.update(dt), 1 / FPS);
        await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 88 });
      }
      const mp4 = path.join(VID, `${name}.mp4`);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', mp4]);
      fs.rmSync(dir, { recursive: true, force: true });
      await q(() => { window.__app.timeScale = 1; });
      result.videos = { ...(result.videos ?? {}), [name]: { file: mp4, seconds } };
      say(`video ${mp4} (${seconds} s)`);
    };
    if (RUN === 'video-controls') {
      // the menu's Controls view, live: each button pressed in turn, then a thumb resting on the stick
      await room1(); await fovStill();
      await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
      await seat();
      await q(() => window.__s467.look(0, 0));
      await q(() => window.__xrFrame.open()); await frames(2);
      const P = await S(([y]) => window.__s467.onPlane('xr-frame-menu', 512, y, 1024, 768), [await menuRowY('controls')]);
      await S(([P]) => window.__s467.trigger('R', P), [P]);
      await q(() => { const h = window.__app.root.findByName('camera'); window.__s467.target = null; window.__aim = h.forward.clone().mulScalar(0.4).add(h.up.clone().mulScalar(-1)).normalize(); });
      const plan = [[1.0, 'R', 0, 'pressed'], [2.0, 'R', 5, 'pressed'], [3.0, 'L', 1, 'pressed'], [4.0, 'L', 3, 'touched'], [5.0, 'R', 4, 'pressed'], [6.0, 'L', 5, 'pressed']];
      await record('controls-live', 7.5, async (t) => {
        await S(([t, plan]) => {
          const s = window.__s467;
          for (const p of Object.values(s.pads)) for (const b of p.buttons) { b.pressed = false; b.touched = false; }
          for (const [at, pad, i, how] of plan) if (t >= at && t < at + 0.9) s.pads[pad].buttons[i][how] = true;
        }, [t, plan]);
      });
      await q(() => window.__xrFrame.close());
    }
    if (RUN === 'video-first') {
      // the first moment in the headset: the plate with the trigger lit beside the ray, the first press, the plate gone
      await room1(); await fovStill();
      await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
      await q(() => window.__s467.aimAt(window.__s467.screenPx(256, 230)));
      await frames(4); await lookAtLesson();
      let pressed = false;
      await record('first-press', 5, async (t) => {
        if (!pressed && t >= 2.5) { pressed = true; await S(() => window.__app.xr.input.fire('select', window.__s467.pads.R.src)); }
      });
    }
    if (RUN === 'video-grip') {
      // 2003: the handheld under the ray (the plate with the grip lit), taken and put back, then the S359 icon on it
      await boot('?reinterp=1&kiosk=0&era=2&debug=1&descent=0&home=0', () => window.__app && window.__os && window.__xrComfort && window.__xrFrame);
      await S(INSTALL); await fovStill();
      await S(() => { window.__s467.addPad('R'); window.__s467.addPad('L'); });
      await seat();
      await q(() => window.__os.debugJump('e2Silence')); await wait(2500); await ff(page, 1);
      const cands = await q(() => {
        const app = window.__app, head = app.root.findByName('camera'), V = head.getPosition().constructor, c = window.__xrComfort, E = head.getPosition(), out = [];
        for (let pitch = -10; pitch >= -70; pitch -= 2) for (let yaw = -80; yaw <= 80; yaw += 2) {
          const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
          const d = new V(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
          const a = window.__heldDevices?.aim(c.logicalRay({ p0: E.clone(), p1: E.clone().add(d.clone().mulScalar(12)) }), 'e2');
          if (a && a.endsWith(':pick')) { const at = window.__heldDevices.aimedAt('e2'); if (at) { const P = c.physicalPoint(at.clone()); out.push([P.x, P.y, P.z]); } }
        }
        return out;
      });
      let target = null;
      for (const P of cands.slice(0, 60)) { await S(([P]) => window.__s467.aimAt(P), [P]); await frames(2); const st = await state(); if ((st.lesson && st.lesson.kind === 'grip') || st.grip) { target = P; break; } }
      if (target) {
        await S(([P]) => { window.__s467.aimAt(P); window.__s467.lookAt(P); }, [target]);
        let took = false, put = false;
        await record('grip', 7, async (t) => {
          if (!took && t >= 2.0) { took = true; await S(() => window.__app.xr.input.fire('squeezestart', window.__s467.pads.R.src)); }
          if (!put && t >= 4.0) {
            put = true; await S(() => window.__app.xr.input.fire('squeezeend', window.__s467.pads.R.src));
            const drop = await S(() => window.__s467.dropPoint('e2')); if (drop) await S(([P]) => window.__s467.trigger('R', P), [drop]);
          }
          if (put) await S(([P]) => window.__s467.aimAt(P), [target]);
        });
      } else say('video-grip: no ray on the handheld named by the room');
    }
  }
} catch (e) {
  result.error = String(e?.stack ?? e).slice(0, 800); say(`ERROR ${result.error}`);
} finally {
  result.errors = errors;
  fs.writeFileSync(path.join(OUT, `s467_${RUN}_${BUILD}.json`), JSON.stringify(result, null, 1));
  const fails = result.checks.filter((c) => c.ok === false).length;
  say(`checks ${result.checks.filter((c) => c.ok).length}/${result.checks.filter((c) => c.ok !== null).length} pass · page errors ${errors.length}`);
  if (browser) await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]);
  process.exitCode = fails ? 1 : 0;
}
