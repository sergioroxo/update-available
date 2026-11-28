#!/usr/bin/env node
/**
 * ⚑ S439 (UiB job 41, the phone and the felt pages) — 2016'S CAMERA ROLL WITH NOTHING TO PAGE, AND 2026'S STREAM WITHOUT A FUND.
 *
 *     node tools/s439-probe.mjs --port 5844 --run photos --mode desktop|phone --out <dir> [--shots] [--build before|after]
 *     node tools/s439-probe.mjs --port 5844 --run stream --out <dir> [--shots] [--build before|after]
 *
 * `photos` (B12; the 28 Nov run, P11: "What are these arrows under the photos? … Why are they here?"): 2016 played by presses to the
 *   board (tools/harness/e3-route.mjs), then her phone's Photos opened by presses in the Handset Window (unlock, Photos). Checks: every
 *   photo she has is a press on the one page (four: the evening sends no fifth any more); no ‹ › arrows (`photos-prev`, `photos-next`);
 *   each photo whole inside the phone's glass, its date under it; a tap on the last opens it and Back returns to the roll.
 * `stream` (B19; his ruling, run point 38: "she's already Maya, that would be conversion therapy"): ?era=4, the debug jump to beat 10
 *   at the monitor (`e4Act3Friends`, as tools/s415-act4-probe.mjs), the Yes pressed, the stream to its chat after her answer. Checks:
 *   nothing the stream draws says "name change" or "fund" (every fillText on the monitor's canvas recorded while it plays), no fund
 *   strip (the picture begins under the stream's own bar), the bar still says the birthday stream for trans youth; the chat goes on.
 * Writes <out>/s439_<run>[_<mode>]_<build>.json; with --shots the stills (2560 × 1440; the phone 1170 × 2532).
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { launch, ff, press, targets, playTo, wait } from './harness/e3-route.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const RUN = flag('run', 'photos');
const MODE = flag('mode', 'desktop') === 'phone' ? 'phone' : 'desktop';
const BUILD = flag('build', 'after');
const OUT = path.resolve(flag('out', 'out/s439'));
const SHOTS = argv.includes('--shots');
fs.mkdirSync(OUT, { recursive: true });
const result = { run: RUN, mode: MODE, build: BUILD, checks: [], stills: [] };
const say = (m) => console.log(`[${RUN}${RUN === 'photos' ? '/' + MODE : ''}] ${m}`);
const check = (id, what, ok, detail = '') => {
  result.checks.push({ id, what, ok: ok === null ? null : !!ok, detail });
  say(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} ${what}${detail !== '' ? ' — ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : ''}`);
};

if (RUN === 'photos') {
  const { browser, page, errors, view } = await launch(PORT, { mode: MODE, scale: MODE === 'phone' ? 1 : 2, width: 1280, height: 720 });
  const shot = async (n, what) => {
    if (!SHOTS) return;
    await wait(700);
    const file = `${n}_${what}_${MODE}_${BUILD}.png`;
    await page.screenshot({ path: path.join(OUT, file) });
    result.stills.push({ file, draws: await page.evaluate(() => window.__drawCalls ?? null) });
    say(`still ${file}`);
  };
  const live = async () => new Set((await targets(page, view)).map((t) => t.id));
  const tap = async (id) => { const ok = await press(page, view, id, say); await ff(page, 0.4); return ok; };
  await playTo(page, view, (s) => s.mode === 'board' && !s.welcome, { log: say, limit: 80 });
  // her phone, in the Handset Window: unlock, then Photos (the phone's own presses)
  for (let i = 0; i < 4 && !(await live()).has('mirror:photos'); i++) {
    const l = await live();
    if (l.has('mirror:unlock')) await tap('mirror:unlock'); else if (l.has('mirror:back')) await tap('mirror:back'); else await ff(page, 1);
  }
  const roll = async () => page.evaluate(() => {
    const g = window.__graceQueue(), p = g.phone, b = g.mirrorBox;
    return { screen: p.screen, photos: g.rects.filter((r) => /^mirror:photo-\d$/.test(r.id)).map((r) => ({ id: r.id.slice(7), x: Math.round((r.x - b.x) / b.scale), y: Math.round((r.y - b.y) / b.scale), w: Math.round(r.w / b.scale), h: Math.round(r.h / b.scale) })),
      arrows: g.rects.filter((r) => /photos-(prev|next)/.test(r.id)).map((r) => r.id), delivered: p.evening.map((e) => e.id) };
  });
  const tapped = await tap('mirror:photos');
  let r = await roll();
  check('B12-open', 'her Photos open on her tap in the Handset Window', tapped && r.screen === 'photos', r.screen);
  const whole = (ph) => ph.every((x) => x.x >= 0 && x.x + x.w <= 180 && x.y >= 0 && x.y + x.h <= 310);
  check('B12-four', 'four photos: all four on the one page, each a press, whole on the glass', r.photos.length === 4 && whole(r.photos), r.photos);
  check('B12-no-arrows', 'no ‹ › under them (nothing to page)', r.arrows.length === 0, r.arrows);
  await shot('01', 'photos-four');
  // (the fifth photo, Orla's last, came with an evening message `after` that the visit no longer sends: e3_mirror.json's events are
  //  arrival, stamp, job, decision, mentor and nuala — so the roll is always these four, and the ‹ › paged through nothing)
  const events = await page.evaluate(async () => (await import('/data/strings/e3_mirror.json')).default.events.map((e) => e.id));
  check('B12-four-always', 'the evening sends no fifth photo (no `after` message): the roll is the four', !events.includes('after'), events);
  const opened = await tap('mirror:photo-3');
  const r2 = await roll();
  check('B12-photo', 'a tap on the last photo (the bus ticket) opens it', opened && r2.screen === 'photo', r2.screen);
  await shot('02', 'photo-open');
  await tap('mirror:back');
  r = await roll();
  check('B12-back', 'Back returns to the roll, the four and no arrows', r.screen === 'photos' && r.photos.length === 4 && r.arrows.length === 0, r);
  result.errors = errors;
  check('-', 'console: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await browser.close();
}

if (RUN === 'stream') {
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, timeout: 180000, protocolTimeout: 900000,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 240)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 240)); });
  // every word drawn on a canvas while the stream is on (the monitor's canvas among them), for the check that the fund is gone
  await page.evaluateOnNewDocument(() => {
    window.__said = new Set(); window.__sayOn = false;
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (window.__sayOn) window.__said.add(String(t)); return f.call(this, t, ...a); };
  });
  await page.goto(`http://localhost:${PORT}/?reinterp=1&kiosk=0&era=4&debug=1&descent=0&home=0`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.__app && window.__os && window.__os.e4 && window.__camFree, { timeout: 180000 });
  await page.addStyleTag({ content: 'body > *:not(canvas) { visibility: hidden !important; }' });
  await wait(5000);
  await page.evaluate(() => window.__camFree(4.6, 1.16, 0.70, -8, 270));
  await wait(1500);
  const state = () => page.evaluate(() => {
    const b = window.__os.e4.browser, a = b.acts, st = a.stream;
    return { beat: a.beat, ask: a.shepherd.ask, on: st.on, grow: st.grow, chat: st.chat.length, asking: st.asking, choice: st.choice, band: st.band, hits: b.hits.map((h) => h.id),
      lines: st.chat.map((l) => `${l.who}: ${l.text}`), fund: 'fund' in st ? st.fund : undefined };
  });
  const until = async (pred, ms, name) => { const s0 = Date.now(); while (Date.now() - s0 < ms) { const s = await state(); if (pred(s)) return s; await wait(200); } say(`⚠ ${name} never came`); return null; };
  const pressB = (id) => page.evaluate((id) => { const b = window.__os.e4.browser; const h = b.hits.find((r) => r.id === id); return h ? window.__os.e4.pressBrowser(h.x + h.w / 2, h.y + h.h / 2) : false; }, id);
  const shot = async (n, what) => {
    if (!SHOTS) return;
    await wait(400);
    const file = `${n}_${what}_desktop_${BUILD}.png`;
    await page.screenshot({ path: path.join(OUT, file) });
    result.stills.push({ file, draws: await page.evaluate(() => window.__drawCalls ?? null) });
    say(`still ${file}`);
  };
  await page.evaluate(() => window.__os.debugJump('e4Act3Friends'));
  await until((s) => s.ask, 90000, 'the Yes');
  await wait(800);
  await pressB('a3-yes');
  await until((s) => s.on, 60000, 'the stream');
  await page.evaluate(() => { window.__sayOn = true; });
  await until((s) => s.chat >= 12, 40000, 'maya joined');
  await wait(1500);
  await shot('01', 'stream-joined');
  await until((s) => s.asking, 60000, 'dance or stay');
  await pressB('a4-dance');
  // the night carries on: the lines after her answer (where the gifts for the fund were)
  const after = await until((s) => s.chat >= 22 || !!s.band, 40000, 'the night carries on');
  await shot('02', 'stream-after-answer');
  await page.evaluate(() => { window.__sayOn = false; });
  const said = await page.evaluate(() => [...window.__said]);
  const s = await state();
  result.chat = s.lines;
  result.saidOnCanvas = said.filter((t) => /fund|name change|birthday|trans youth|bit in|bus money/i.test(t));
  check('B19-no-fund-words', 'nothing drawn while the stream played says "name change" or "fund", and no chat line puts money in', !said.some((t) => /name change|fund/i.test(t)) && !s.lines.some((l) => /name change|put a bit in|bus money/i.test(l)), result.saidOnCanvas);
  check('B19-no-fund', 'the stream keeps no fund (no fund bar, nothing a gift fills)', s.fund === undefined, `fund ${s.fund}`);
  check('B19-birthday', 'the bar still says it is her birthday stream, for trans youth', said.some((t) => /birthday stream · for trans youth/.test(t)), result.saidOnCanvas.filter((t) => /birthday/.test(t)));
  const pic = await page.evaluate(async () => { const m = await import('/src/desktop/apps/streamCover.ts'); return m.PICTURE; });
  result.picture = pic;
  check('B19-picture', 'the picture begins under the stream\'s own bar (no fund strip between them)', BUILD === 'before' ? null : pic.y <= 24 + 2, pic);
  check('B19-chat', 'the chat went on after her answer', !!after && s.chat > 12, `${s.chat} lines`);
  result.errors = errors;
  check('-', 'console: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await browser.close();
}

const fails = result.checks.filter((c) => c.ok === false).length, passes = result.checks.filter((c) => c.ok === true).length;
result.counts = { pass: passes, fail: fails };
const file = path.join(OUT, `s439_${RUN}${RUN === 'photos' ? '_' + MODE : ''}_${BUILD}.json`);
fs.writeFileSync(file, JSON.stringify(result, null, 1));
say(`done · ${passes} PASS · ${fails} FAIL · ${file}`);
process.exit(0);
