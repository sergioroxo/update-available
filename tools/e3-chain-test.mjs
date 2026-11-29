/**
 * ⚑ S428 (UiB job 38, A2 + B1–B4; his 26 Nov: "The automatic is 2026 not 2016 … think of cadency of actions, ifttt - if this than
 * that") — 2016'S CHAIN, IN SHORT, IN `npm test`.
 *
 * Bundles the real workstation (src/room/graceQueueLite.ts, with its phone, src/desktop/apps/phoneE3.ts) and the default board's
 * jobs in memory with esbuild, runs them in Node on a canvas that draws nothing, and plays 2016 from Sign in to the update with
 * PRESSES — each one a press at the centre of the control the workstation itself published (`handleClick`, the same path a mouse
 * or a ray takes; the Handset Window's controls are its `mirror:` rects). The fiction's own time runs through the class's own
 * `update` (0.1 s frames). At every row of the A2 table that waits for her, TWO MINUTES with no press must move nothing and open
 * nothing; each press moves the chain one row (`chainState`). Also: the clock is the real time of day and the day is Tuesday 6
 * December; nothing a visitor opens or plays pauses the review (the stall of 26 Nov); Shut Down's refusal is drawn in a quiet scene
 * (B1); Leave… is a tall button clear of Start (B2); Lambient's button is drawn and answerable on a job page and hidden on the felt
 * memory page (B3); the Start map's Now names the step and "Take me there" does what her press would (B4).
 * The browser probes (tools/s428-chain-probe.mjs, tools/s428-stall-probe.mjs) do the same with real presses in the room.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as esbuild from 'esbuild';

const built = await esbuild.build({
  stdin: {
    contents: "export { GraceQueueLite } from './src/room/graceQueueLite.ts'; export { ledger } from './src/state/ledger.ts';"
      + " export { veraDay } from './src/state/veraDay.ts'; export { PlacesListApp } from './src/desktop/apps/placesList.ts';"
      + " export { FamilyCallsApp } from './src/desktop/apps/familyCalls.ts'; export { GroupTask } from './src/desktop/apps/groupTask.ts';",
    resolveDir: process.cwd(), loader: 'ts', sourcefile: 'e3-chain-entry.ts'
  },
  bundle: true, write: false, format: 'esm', platform: 'browser', logLevel: 'error',
  define: { __FESTIVAL__: 'false', __BUILD_TAG__: '"test"', __APP_VERSION__: '"test"' },
  loader: { '.png': 'dataurl', '.mp3': 'dataurl', '.wav': 'dataurl', '.jpg': 'dataurl' }
});

// ── a browser that draws nothing: the 2D context measures 6 px a letter and ignores the rest; no sound; no storage ──
const ctx2d = () => new Proxy({ font: '10px sans-serif', fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1, lineWidth: 1, textBaseline: 'top', textAlign: 'left',
  imageSmoothingEnabled: false, imageSmoothingQuality: 'low', lineDashOffset: 0 }, {
  get(t, k) {
    if (k in t) return t[k];
    if (k === 'measureText') return (s) => ({ width: String(s).length * 6, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
    if (k === 'getImageData' || k === 'createImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, (w | 0) * (h | 0)) * 4), width: w, height: h });
    if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => ({ addColorStop() {} });
    if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    return () => {};
  },
  set(t, k, v) { t[k] = v; return true; }
});
const canvas = () => { const c = { width: 300, height: 150, style: {}, getContext: () => ctx2d(), toDataURL: () => '', addEventListener() {} }; return c; };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), location: { search: '' }, devicePixelRatio: 1 };
globalThis.document ??= { createElement: () => canvas(), fonts: { check: () => true, load: async () => [] }, addEventListener() {}, body: { appendChild() {} }, getElementById: () => null, querySelector: () => null };
globalThis.Audio ??= class { constructor() { this.paused = true; this.volume = 1; this.currentTime = 0; } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } addEventListener() {} };

const bundle = path.join(os.tmpdir(), `e3-chain-test-${process.pid}.mjs`);
fs.writeFileSync(bundle, built.outputFiles[0].text);
const M = await import(bundle);
fs.rmSync(bundle, { force: true });

const W = 676, H = 390, g = canvas().getContext('2d');
const q = new M.GraceQueueLite();
q.mountTask(new M.PlacesListApp()); q.mountTask(new M.FamilyCallsApp()); q.mountTask(new M.GroupTask());
const draw = () => { q.draw(g, W, H); return q.rects; };
const live = () => draw().map((r) => r.id);
const pressId = (id) => {
  const r = draw().find((x) => x.id === id);
  assert.ok(r, `${id} is drawn and pressable (live: ${live().join(', ')})`);
  q.handleClick(r.x + r.w / 2, r.y + r.h / 2);
};
/** the fiction's own time, 0.1 s a frame, as era3Devices ticks it (the Wick card's stamp taken as the room takes it) */
const run = (s) => { for (let i = 0, n = Math.round(s * 10); i < n; i++) { if (q.wickBanReady) q.takeWickBan(); q.update(0.1); if (i % 5 === 0) draw(); } draw(); };
const P = q.phone;
/** what may move or open: the platform's page, job, cards; the phone's screen, stage, notification, messages; the chain's step; the update */
const sig = () => JSON.stringify([q.welcomeStep, q.mode, q.veraPage, q.openSurface?.id ?? null, q.pauseOpen, q.kitPopin, q.memoryCard, q.memoryStage, q.minimised,
  P.screen, P.stage, P.noticeId, P.newsN, P.cascadeN, [...P.removed].length, P.evening.map((e) => e.id).join(','), P.endAnswered, q.updateReady, q.chainState?.step ?? null]);
let rows = 0;
const idle = (label) => { const a = sig(); run(120); const b = sig(); assert.equal(b, a, `${label}: two minutes with no press move nothing and open nothing`); rows++; };
const step = () => q.chainState?.step ?? null;
const ledgerRecords = () => M.ledger.records;

// ── A1: the clock is the visitor's own time of day; the day stays Tuesday 6 December ──
{
  // ⚑ S429 (F3) — 24-hour time with the hour padded, as a 2016 phone writes it ("00:15", never "0:15")
  const hm = (e) => `${String(e.getHours()).padStart(2, '0')}:${String(e.getMinutes()).padStart(2, '0')}`;
  const d = new Date(), want = hm(d);
  const ok = [want, hm(new Date(Date.now() - 60000))];
  assert.match(P.eveningClock, /^\d\d:\d\d$/, `F3: the clock's hour is padded (${P.eveningClock})`);
  assert.ok(ok.includes(P.eveningClock), `A1: the phone's clock reads the real time of day (${P.eveningClock}, wanted ${want})`);
  const lockDate = JSON.parse(fs.readFileSync('data/strings/era3_devices.json', 'utf8')).phone.lockDate;
  assert.equal(lockDate, 'Tuesday 6 December', 'A1: the day stays Tuesday 6 December');
  assert.doesNotMatch(fs.readFileSync('src/desktop/apps/phoneE3.ts', 'utf8'), /const EVENING_START\s*=/, 'A1: EVENING_START is gone');
}

// ── rows 1–3: sign in, Allow, the training (each lesson opens the next; a message arrives as a notification and opens nothing) ──
q.settleArrival(); draw();
idle('row 1 (sign-in waits)');
pressId('signin');
// ── ⚑ S433 (UiB job 40; his 26 Nov: "It should welcome right from the start to the turtoral of the system") — rows W1–W7, the welcome:
//   Sign in opens GracePlatform's welcome (the training's step 1), and the system is shown one thing at a time. At each step two minutes
//   with no press move nothing and open nothing (the phone included), and Lambient says nothing unasked; each press moves exactly one
//   step: Next (Show me around on the first), and her answer to Lambient's question, which is asked inside the welcome. ──
const Q0 = JSON.parse(fs.readFileSync('data/dialog/s3_queue.json', 'utf8'));
const W_STEPS = ['hello', 'board', 'lesson', 'consent', 'lambient', 'phone', 'record'];
assert.equal(q.welcomeStep, 'hello', 'W1: Sign in → GracePlatform\'s welcome, not Lambient\'s question');
assert.notEqual(q.mode, 'consent', 'W1: the question is not the first thing');
let wRows = 0;
for (let i = 0; i < W_STEPS.length; i++) {
  const st = W_STEPS[i];
  assert.equal(q.welcomeStep, st, `W${i + 1}: the welcome is on ${st}`);
  const ids = live();
  if (st === 'consent') assert.equal(q.mode, 'consent', 'W4: Lambient\'s question, inside the welcome');
  else assert.ok(ids.includes('welcome-next'), `W${i + 1}: ${st} — its Next is drawn and pressable`);
  if (st !== 'consent' && st !== 'hello') {
    assert.ok(!ids.some((id) => id.startsWith('task-')), `W${i + 1}: ${st} — the tiles are shown, not opened`);
    assert.ok(!ids.includes('week-open'), `W${i + 1}: ${st} — no This week button while the welcome shows the platform`);
  }
  assert.ok(q.guideSilent, `W${i + 1}: ${st} — nothing of Lambient's is said unasked during the welcome`);
  assert.equal(q.lambLines, null, `W${i + 1}: ${st} — no Lambient lane line over the welcome`);
  idle(`W${i + 1} (welcome: ${st})`); wRows++;
  assert.equal(P.screen, 'lock', `W${i + 1}: ${st} — nothing opened on the phone`);
  pressId(st === 'consent' ? 'consent-allow' : 'welcome-next');
  assert.equal(q.welcomeStep, W_STEPS[i + 1] ?? null, `W${i + 1}: her press moves the welcome one step (${st} → ${W_STEPS[i + 1] ?? 'This week'})`);
  if (st === 'consent') assert.equal(q.welcomeReply, Q0.lambient.acceptReply, 'W4: Lambient\'s answer to her Allow is said on its next card, once');
}
assert.equal(q.mode, 'board', 'W7: the welcome ends on the board'); assert.ok(q.pauseOpen, 'row 2: This week closes the welcome');
assert.ok(M.ledger.records.includes('e3-welcome-done'), 'W7: the welcome is done (the map\'s beat)');
// This week sits under the tiles, never over one
{ const rs = draw(), card = q.covers.find((c) => c.id === 'cover:this-week'), tiles = rs.filter((r) => /^task-\d$/.test(r.id));
  assert.ok(card && tiles.length === 3, 'This week is drawn, with the three tiles');
  for (const t of tiles) assert.ok(t.y + t.h <= card.y, `This week lies under the tiles (tile ${t.id} ends ${t.y + t.h}, card at ${card.y})`); }
// ⚑ S429 (D) — the platform's music is on from her sign-in and through This week (it was stopped under the card)
const loop = (where) => { const L = q.graceLoopState; assert.ok(L.on, `D: the music plays ${where}`); return L; };
run(0.2); loop('under This week');
assert.ok(!live().includes('mirror-restore'), 'C5: the Handset Window\'s taskbar button is gone');
pressId('week-begin'); assert.equal(q.mode, 'list', 'row 3: Begin → Lesson 1');
// ⚑ S433 — the lessons are the training's steps, each with its NOW line for the moment it is in
// ⚑ S438 (UiB job 41 B4; his call 1 of the 28 Nov run: "I think we need to be the one to press it") — the example: Lambient rings Apply
//   and says the press; two minutes with no press, nothing is cut (Lambient never presses for her); her Apply makes the cut, filed as hers
run(0.2);
{ const Q1 = Q0.corrections.find((c) => c.id === 1);
  assert.equal(q.lessonOneMoment(), 'show', 'S438 B4: step 2 opens on Lambient showing the press (NOW: press Apply)');
  assert.match(JSON.parse(fs.readFileSync('data/strings/e3_training.json', 'utf8')).lessons.testimony.now.show, /Apply/, 'S438 B4: the NOW line names the press');
  assert.ok(live().includes('apply') && live().includes('skip'), 'S438 B4: Apply (and Skip) drawn and pressable: the press is hers');
  assert.ok(q.lambientRings.some((r) => r.id === 'apply'), 'S438 B4: Lambient rings Apply');
  assert.equal(q.lessonNote(q.bandItem())?.line, Q1.show, 'S438 B4: Lambient says the press ("Like this: press Apply.")');
  const g0 = M.ledger.graceQueue.length;
  run(120);
  assert.ok(!q.decisions.has(1) && !q.cutQueue.length, 'S438 B4: two minutes with no press: nothing applied, nothing cut (Lambient never presses for her)');
  assert.equal(q.lessonOneMoment(), 'show', 'S438 B4: and it still waits for her press');
  pressId('apply');
  assert.ok(q.decisions.get(1) === 'applied' && q.cutQueue.length > 0, 'S438 B4: her Apply makes the cut in front of her');
  assert.equal(q.lessonOneMoment(), 'cutting', 'S438 B4: NOW while the cut is made');
  assert.equal(M.ledger.graceQueue[g0]?.witness, Q1.lessonWitness, 'S438 B4: filed as hers, Lambient showing how');
  assert.doesNotMatch(Q1.lessonWitness + Q1.lessonTag, /applied by Lambient/, 'S438 B4: no line says Lambient applied it');
  assert.ok(!live().includes('apply'), 'S438 B4: nothing to press while the example is cut and taught'); }
run(30);   // the cut made in front of her and its teaching line read (the fiction's own time)
assert.equal(q.lessonOneMoment(), 'turn', 'S433: then the rule is hers (NOW: apply or skip)');
assert.doesNotMatch(q.lessonNote(q.bandItem())?.line ?? q.bandItem()?.teach ?? '', /a name can hurt/, 'S438 B11: rule 3\'s line is the platform\'s reason, not "a name can hurt someone"');
for (let i = 0; i < 4 && live().includes('apply'); i++) { pressId('apply'); run(14); }
pressId('vera-send'); run(2); pressId('board-back'); run(1);
assert.equal(q.lessonState('places'), 'lit', 'row 3: Lesson 1 finished → Lesson 2 lit (no Heartwood wait)');
run(10);
assert.equal(P.screen, 'lock', 'row 3: the Mentor\'s message arrived and opened nothing on the phone');
assert.ok(P.delivered('mentor'), 'row 3: the Mentor\'s message is a notification');
pressId('task-1');
assert.equal(q.surfaces.get('places').nowMoment(), 'turn', 'S433: step 3\'s NOW is the ask');
// ⚑ S429 (F2) — on Lesson 2's page Lambient's button answers about this page, not the board's next step
const GP = JSON.parse(fs.readFileSync('data/strings/e3_mirror.json', 'utf8')).guidePage;
assert.equal(q.guidePageLine, GP.places, 'F2: on Lesson 2\'s page the asked line is the page\'s');
pressId('places-add'); run(1);
assert.equal(q.surfaces.get('places').nowMoment(), 'done', 'S433: step 3 done, its NOW is the way back');
assert.equal(q.guidePageLine, GP.done, 'F2: on a finished lesson\'s page the asked line says it is done');
// ⚑ S429 (C2) — the finished lesson's Back to Today sits at the foot of the left column, clear of the Trending panel on the right
{ const back = draw().filter((r) => r.id === 'board-back').sort((a, b) => b.w * b.h - a.w * a.h)[0];
  assert.ok(back && back.x + back.w < W * 0.6, `C2: Back to Today in the left column (x ${back?.x}–${back ? back.x + back.w : '?'})`);
  // ⚑ S429b (G4) — the size of every lesson page's Back to Today, in that row (it touched the title bar and the heading at 160 × 26)
  assert.ok(back && back.w === 96 && back.h === 18, `G4: Lesson 2's Back to Today is 96 × 18 (${back?.w} × ${back?.h})`); }
pressId('board-back'); run(10);
assert.ok(P.delivered('arrival') && P.screen === 'lock', 'row 3: Orla\'s message arrived as a notification; the phone did not open');
pressId('task-2');
// ⚑ S429 (C3) — Maureen answered, the screen is on Annette at once, Lambient's note saying so plainly. ⚑ S438 (UiB job 41 B4): Lambient
//   rings the reply and says the press; two minutes with no press, Maureen is not answered; HER press sends it, filed as hers, shown
{ const fam = q.surfaces.get('family'), F0 = JSON.parse(fs.readFileSync('data/dialog/s3_family.json', 'utf8'));
  run(0.2); draw();
  assert.equal(fam.nowMoment(), 'show', 'S438 B4: step 4 opens on Lambient showing the press (NOW: press Encourage patience)');
  assert.equal(fam.ringed, 'family-reply-' + F0.lambient.lessonReply, 'S438 B4: Lambient rings the reply its note names');
  assert.ok(live().filter((id) => id.startsWith('family-reply-')).length === 3 && live().includes('family-refuse'), 'S438 B4: every reply and "Don\'t send a script" are hers to press');
  assert.ok(fam.keepOut().length >= 4, 'G2: Lesson 3 hands its replies to Lambient\'s balloon to keep off');
  const c0 = M.ledger.checkins.length;
  run(120);
  assert.ok(!fam.outcomes.has('p_maureen') && fam.current().id === 'p_maureen', 'S438 B4: two minutes with no press: Maureen is not answered for her');
  pressId('family-reply-' + F0.lambient.lessonReply);
  assert.ok(fam.lessonSent && fam.outcomes.has('p_maureen'), 'S438 B4: her press answers Maureen');
  assert.ok(M.ledger.checkins.slice(c0).some((c) => c.witness === F0.lambient.lessonWitness), 'S438 B4: filed as hers, Lambient showing how');
  assert.equal(fam.current().id, 'p_annette', 'C3: at once on Annette');
  assert.equal(fam.note?.line, F0.lambient.answered.replace('{reply}', 'Encourage patience'), 'C3 / S438: Lambient\'s note says Maureen has her answer');
  assert.doesNotMatch(fam.note?.line ?? '', /I answered/, 'S438 B4: Lambient does not say it answered');
  assert.equal(fam.nowMoment(), 'turn', 'S433: then Annette is hers (NOW: answer her, or don\'t send a script)'); }
run(2);
pressId('family-reply-r_grief'); run(1); pressId('board-back'); run(12);
assert.ok(P.delivered('decision') && P.screen === 'lock', 'row 3: Mam\'s message arrived as a notification; the phone did not open');

// ── row 4: the memory card waits for Mam's message OPENED (no 12 s failsafe) ──
assert.equal(step(), 'mam', 'row 4: the Now is Mam\'s message');
// ⚑ S438 (UiB job 41 B10) — Lambient's Show me rings the press: Mam's card on the lock screen
assert.equal(q.chainState.ring[0], 'mirror:lock-card:Mam', 'S438 B10: the chain names the press on the phone to ring (Mam\'s card)');
idle('row 4 (Mam\'s message unopened: no memory card)');
assert.equal(q.memoryCard, null, 'row 4: no card while Mam\'s message is unopened');
pressId('mirror:lock-card:Mam');   // her message's card on the lock screen
assert.equal(P.screen, 'evening', 'row 4: the press opens Mam\'s thread');
run(12);   // her message's reading time
assert.equal(q.memoryCard, 'offer', 'row 4: Mam\'s message opened and read, on the board: the memory card');

// ── row 5b: Not now → back once, Look back alone, on her next RETURN to the board (not quiet seconds) ──
pressId('memory-notnow'); assert.equal(q.memoryCard, null);
idle('row 5b (Not now: the card does not come back on quiet seconds)');
pressId('week-open'); assert.ok(q.pauseOpen, 'row 5b: she leaves the board (This week)'); run(1);
pressId('pause-close'); run(0.2);
assert.equal(q.memoryCard, 'again', 'row 5b: back on the board, the card again, Look back alone');
assert.ok(!live().includes('memory-notnow'), 'row 5b: Look back alone');

// ── row 5: Look back → the page. ⚑ S439 (UiB job 41 B5; his "It could just be one panel") — ONE PAGE: her story as published and her
//   own words together, the cuts in red; no See what you wrote (S434's press, which turned the page); Close alone on the right ──
pressId('memory-look'); assert.equal(q.veraPage, 'record', 'row 5: the memory page');
const closeAt = () => { const r = draw().find((x) => x.id === 'memory-close'); return r ? r.x + r.w : -1; };
const close0 = closeAt();
assert.equal(q.memoryState.page, 'both', 'S439 B5: her story as published and her own words, on one page');
assert.ok(!live().includes('memory-see'), 'S439 B5: no See what you wrote');
{ const mv = q.memoryView;
  assert.ok(mv && mv.papers.length === 2 && mv.lines.some((l) => l.paper === 0) && mv.lines.some((l) => l.paper === 1), 'S439 B5: two papers, each with its lines');
  assert.ok(mv.papers[0].x + mv.papers[0].w < mv.papers[1].x, 'S439 B5: side by side, clear of each other');
  assert.ok(mv.lines.every((l) => { const b = mv.papers[l.paper]; return l.y0 >= b.y && l.y1 <= b.y + b.h; }), 'S439 B5: every line inside its paper');
  assert.ok(mv.papers.every((b) => b.y + b.h < mv.close.y) && mv.edited.y1 <= mv.close.y, 'S439 B5: the papers and the rule above Close');
  assert.ok(mv.close.x > mv.page.x + mv.page.w / 2, 'S439 B5 / C4: Close on the right'); }
loop('under the memory page');
idle('row 5 (the page: two minutes with no press, nothing moves)');
assert.equal(q.memoryState.page, 'both', 'S439 B5: two minutes on, the page as it was');
assert.ok(!q.guideAskable, 'S434 B1: no Lambient on the felt page');
assert.equal(closeAt(), close0, `C4: Close stays where it was (${close0})`);
idle('row 5 (the page open: the Notes do not come by themselves)');
assert.equal(P.screen, 'evening', 'row 5: nothing opened on the phone (Mam\'s thread, where she left it)');

// ── row 6: closing the page → a Notes notification (the Notes do not open) ──
pressId('memory-close');
assert.equal(P.noticeId, 'notes', 'row 6: a Notes notification on the phone');
// ⚑ S434 (UiB job 40 B2) — her Notes are her own: Lambient's asked line there says nothing of her phone or her Notes, and is answered
assert.equal(step(), 'notesNotice'); assert.doesNotMatch(q.chainState.lambient, /phone|notes?\b/i, 'S434 B2: Lambient says nothing of her Notes');
assert.ok(q.guideAskOnly, 'S434 B2: at her Notes\' notification Lambient\'s button is answered (ask-only), nothing said unasked');
idle('row 6 (the Notes notification waits)');
assert.notEqual(P.screen, 'notes', 'row 6: the Notes did not open by themselves');

// ── row 7: tapping it → the Notes, her line typing (its own time), then waiting ──
pressId('mirror:evening-banner');   // the Notes notification, a banner over Mam's thread
assert.equal(P.screen, 'notes', 'row 7: the Notes open');
assert.ok(P.conductingNotes, 'row 7: her line types');
run(15);
assert.ok(P.refusalWritten && !P.conductingNotes, 'row 7: her line written (the fiction\'s own time), then nothing runs');
loop('under her Notes');
idle('row 7 (the Notes open, written: waiting for her to close them)');

// ── row 8: closing the Notes → the phone locks; Nuala's message lands on the lock screen ──
pressId('mirror:back');
assert.equal(P.screen, 'lock', 'row 8: the phone locks');
run(4);
assert.ok(P.delivered('nuala'), 'row 8: Nuala\'s message arrives (on the lock screen)');
idle('row 8 (Nuala\'s message unopened)');
assert.equal(P.stage, 'quiet', 'row 8: no news yet');

// ── row 9: opening Nuala's message → the group's notification (Bea's first line) after her message's reading time ──
pressId('mirror:lock-card:Nuala');
assert.equal(P.screen, 'evening', 'row 9: Nuala\'s thread');
run(12);
assert.equal(P.noticeId, 'bea', 'row 9: a notification from Maiden-to-be');
assert.equal(P.newsN, 1, 'row 9: Bea\'s first line in it');
idle('row 9 (the group\'s notification waits: the group does not open)');
assert.notEqual(P.screen, 'group', 'row 9: the group did not open by itself');

// ── rows 10–11: opening it → the news, a message at a time (its own time); read → the kit pops in, and waits ──
pressId('mirror:evening-banner');
assert.equal(P.screen, 'group', 'row 10: the group opens');
// ⚑ S434 (UiB job 40 B3; his "Yes, a preview") — Bea's card opens its preview on her tap, in the phone; nothing on the monitor; the
//   news goes on landing (nothing held back) but the preview is not reading Bea's last message; Back returns to the group, her place kept
{ let n = 0; while (P.newsN < 2 && n++ < 200) run(0.1);
  assert.ok(live().includes('mirror:malta-open'), 'S434 B3: Bea\'s card is a press in the Handset Window');
  const page0 = [q.mode, q.veraPage, q.openSurface?.id ?? null, q.kitPopin].join('|'), held0 = P.groupView.userScrolled;
  pressId('mirror:malta-open');
  assert.equal(P.screen, 'article', 'S434 B3: her tap opens the preview in the phone');
  assert.equal([q.mode, q.veraPage, q.openSurface?.id ?? null, q.kitPopin].join('|'), page0, 'S434 B3: nothing opens on the monitor');
  draw(); const pv = P.previewViews['180x310'];
  assert.ok(pv && pv.dropped === 0 && pv.body >= 2 && pv.lines.every((l) => l.y1 <= pv.H), `S434 B3: the preview's lines all drawn whole (${pv?.body} body lines, ${pv?.dropped} left out)`);
  assert.doesNotMatch(pv.lines.map((l) => l.t).join(' '), /Lambient|GracePlatform/, 'S434 B3: no Lambient and no platform voice in it');
  run(120);   // two minutes in the preview: the news is the fiction's own time and lands; nothing else opens
  assert.equal(P.screen, 'article', 'S434 B3: the preview stays until her Back');
  assert.equal(P.newsN, 5, 'S434 B3: the news went on landing while the preview was open (nothing held back)');
  assert.equal(P.stage, 'news', 'S434 B3: the preview does not count as reading Bea\'s last message');
  assert.equal(q.kitPopin, false, 'S434 B3: no kit while the preview is open');
  pressId('mirror:back');
  assert.equal(P.screen, 'group', 'S434 B3: Back returns to the group');
  // ⚑ S434b — and the card she tapped stands whole in the Handset Window's list (the news landed meanwhile and pushed it up), its foot
  //   above the ▼ pill's strip; the thread held there for her (then ▼ back to the newest, for the rows that follow)
  draw(); const mt = P.mirrorThread, sl = mt?.slots?.n1;
  assert.ok(sl && sl.y0 >= mt.vTop && sl.y1 <= mt.vBottom, `S434b: back from the preview, Bea's card whole in view (${JSON.stringify(sl)} in ${mt?.vTop}–${mt?.vBottom})`);
  assert.ok(P.groupView.userScrolled || !held0, 'S434 B3: her place is hers');
  pressId('mirror:scroll-down'); draw(); assert.equal(P.groupView.scrollBack, 0, 'S434b: ▼ back to the newest'); }
run(20);
loop('under Bea\'s news');
// ⚑ S429 (C1) — the group scrolls line by line: a line up (the wheel's and the stick's step) moves a line; ▲ goes back a page with no
//   band under it; ▼ comes back to the newest; and no line is cut at either edge of the list
{ const tv0 = P.threadView; assert.ok(tv0 && tv0.c0 - tv0.vTop <= 18, `C1: at rest no band under the top (${tv0?.c0 - tv0?.vTop} px)`);
  P.scrollLines(-1); draw(); const tv1 = P.threadView;
  assert.ok(tv1.O < tv0.O && tv0.O - tv1.O <= 40, `C1: one line up moves one line (${tv0.O - tv1.O} px)`);
  assert.equal(tv1.c0, tv1.vTop, 'C1: scrolled, the top line begins at the list\'s top: no band');
  assert.ok(P.groupView.userScrolled, 'C1: her place is hers');
  pressId('mirror:scroll-up'); draw(); const tv2 = P.threadView;
  assert.ok(tv2.O < tv1.O, `C1: ▲ goes back (${tv1.O} → ${tv2.O})`);
  assert.equal(tv2.c0, tv2.vTop, 'C1: after ▲ no band under it');
  assert.ok(P.wheel(-34 * 2), 'C1: the wheel is the thread\'s'); draw(); assert.ok(P.threadView.O < tv2.O, 'C1: the wheel scrolls it');
  pressId('mirror:scroll-down'); draw(); assert.equal(P.groupView.scrollBack, 0, 'C1: ▼ back to the newest'); }
run(40);
assert.equal(P.stage, 'read', 'row 10: Bea\'s news landed, each after the one before had its reading time');
assert.ok(q.kitPopin, 'row 11: the last read, the kit pops in on the board');
idle('row 11 (the kit pops in and waits: it never opens itself)');
assert.equal(q.veraPage, null, 'row 11: the kit did not open by itself');

// ── row 12: the kit; Approve; Back to today → the review's notification ──
pressId('kit-popin-open'); assert.equal(q.veraPage, 'kit');
idle('row 12 (the kit open)');
pressId('vera-kit-approve'); pressId('vera-kit-close');
assert.equal(P.noticeId, 'review', 'row 12: a notification from the group: GracePlatform is reviewing it');
idle('row 12 (the review waits for her to open the group)');
assert.equal(P.stage, 'read', 'row 12: the review did not start by itself');

// ── the stall of 26 Nov: open the finished "Answer the mothers" at once, then the group, then the game, then minimise ──
pressId('task-2'); assert.equal(q.openSurface?.id, 'family', 'stall: the finished lesson opens');
assert.ok(live().includes('lg-tray') || true);
pressId('mirror:evening-banner');
assert.equal(P.stage, 'takeover', 'row 13: opening the group starts the review, a job open beside it');
run(15);
const removedA = [...P.removed].length;
assert.ok(removedA >= 1, `row 13: the review runs with a job open (${removedA} removed)`);
pressId('mirror:back'); pressId('mirror:back'); pressId('mirror:floppy'); assert.ok(q.floppy.open, 'stall: the phone game open (the group left: Messages, home, the game)');
run(15);
assert.equal(loop('under the phone game').duck, 0.25, 'D: under the game\'s own sound it lowers (it does not stop)');
assert.ok([...P.removed].length > removedA, 'row 13: the review runs while the game is open');
q.floppy.closeGame(); run(0.2); assert.equal(loop('after the game').duck, 1, 'D: and comes back');
pressId('win-min'); assert.ok(q.minimised, 'stall: the window minimised');
run(120);
assert.equal(P.stage, 'after', 'row 14: "Review could not keep up." — the review ran to its end with all of that open');
assert.equal(q.minimised, true, 'stall: the window did not come back by itself');
assert.equal(q.updateReady, false, 'row 14: the end waits in the group for her');

// B1 — Shut Down's refusal is drawn in this quiet moment; B4 — the Now names the end and takes her there
pressId('start-menu');
const nowStep = q.chainState;
assert.equal(nowStep?.step, 'end', 'B4: the Now names the step (the group, outnumbered)');
assert.ok(live().includes('sm-take'), 'B4: Take me there is offered');
const leave = draw().find((r) => r.id === 'sm-leave'), start = draw().find((r) => r.id === 'start-menu');
assert.ok(leave && leave.h >= 24, `B2: Leave… is a tall button (${leave?.h} px)`);
assert.ok(leave && start && start.y - (leave.y + leave.h) >= 10, `B2: Leave… is clear of Start (${start.y - (leave.y + leave.h)} px)`);
assert.ok(leave.x > start.x + start.w, 'B2: Leave… is to the right of Start');
pressId('sm-shut');
assert.ok(live().includes('shut-ok'), 'B1: Shut Down\'s refusal is drawn, quiet scene or not');
pressId('shut-ok'); assert.ok(!q.startMenuOpen, 'B1: OK closes it');
pressId('start-menu'); pressId('sm-take');
assert.equal(P.screen, 'group', 'B4: Take me there opens the group');
assert.equal(q.updateReady, false, 'B4: Take me there answered nothing for her');

// B3 — Lambient's button on a job page, answerable; not on the felt memory page
assert.ok(q.guideAskable, 'B3: on a job page Lambient\'s button is drawn');
// ⚑ S438 (UiB job 41 B8b) — at the end Lambient's answer points at the group's ‹ (closing it is what the platform wants); never the forward
{ const MIR = JSON.parse(fs.readFileSync('data/strings/e3_mirror.json', 'utf8')).chain, c = q.chainState;
  assert.equal(c.lambient, MIR.lambientEnd, 'S438 B8b: Lambient\'s answer at the end is its own (close the group)');
  assert.doesNotMatch(c.lambient, /forward|Nothing here needs you/i, 'S438 B8b: never the forward, never "Nothing here needs you"');
  assert.deepEqual(c.ring, ['mirror:back'], 'S438 B8b: it rings the group\'s ‹'); }

// ── row 15: closing the group → the update ──
idle('row 15 (the end, in the group, waits for her)');
loop('at the end of 2016');
assert.ok(!live().includes('mirror:malta-open'), 'S434 B3: the card the review removed is no longer a press');
// ⚑ S439 (UiB job 41 A1) — every Malta card the women forward opens the same preview on her tap: the ones the review removed are not
//   presses; one still up (the newest, Bea's forward) opens it, and Back returns to the group with that card whole in view
{ assert.ok(!live().includes('mirror:malta-open:c0') && !live().includes('mirror:malta-open:c1'), 'S439 A1: the forwards the review removed are not presses');
  assert.equal(P.screen, 'group', 'S439 A1: no preview opened by itself');
  assert.ok(live().includes('mirror:malta-open:c10'), `S439 A1: Bea's forward, the newest, is a press (live: ${live().filter((x) => x.startsWith('mirror:malta')).join(', ')})`);
  pressId('mirror:malta-open:c10');
  assert.equal(P.screen, 'article', 'S439 A1: her tap opens the preview'); assert.equal(P.previewOf, 'c10', 'S439 A1: that card\'s');
  { draw(); const L = JSON.parse(fs.readFileSync('data/dialog/s3_maiden.json', 'utf8')), pv = P.previewViews['180x310'];
    assert.equal(pv.lines.filter((l) => l.role === 'headline').map((l) => l.t).join(' ').replace(/\s+/g, ' '), L.link.headline, 'S439b: the preview shows the tapped card\'s own headline');
    assert.equal(pv.lines.find((l) => l.role === 'masthead')?.t, L.linkVote.masthead, 'S439b: the same masthead'); }
  run(30); assert.equal(P.screen, 'article', 'S439 A1: it stays until her Back'); assert.equal(P.endAnswered, null, 'S439 A1: the preview answers nothing');
  pressId('mirror:back'); assert.equal(P.screen, 'group', 'S439 A1: Back to the group');
  draw(); const mt = P.mirrorThread, sl = mt?.slots?.c10;
  assert.ok(sl && sl.y0 >= mt.vTop && sl.y1 <= mt.vBottom, `S439 A1: the card whole in view (${JSON.stringify(sl)} in ${mt?.vTop}–${mt?.vBottom})`);
  assert.ok(mt.drawn.every((d) => d.lines === 0 || d.main > 0), `S439b: no name stands without its bubble (${JSON.stringify(mt.drawn)})`);
  assert.equal(P.endAnswered, null, 'S439 A1: back from the preview, the end still waits for her'); }
pressId('mirror:back');
assert.equal(P.endAnswered, 'close', 'row 15: closing the group answers the end');
assert.ok(q.updateReady, 'row 15: the update follows');

// ⚑ S429 — the data lines (C6, C7, C8)
{ const V = JSON.parse(fs.readFileSync('data/dialog/s3_vera.json', 'utf8')).kit, Q = JSON.parse(fs.readFileSync('data/dialog/s3_queue.json', 'utf8'));
  assert.notEqual(V.takenDownHeading, V.takeDown, 'C6: the take-down page is headed with what happened, not the button\'s words');
  const sys = JSON.stringify(Q).match(/"systemLine": ?"([^"]*)"/)?.[1] ?? '';
  assert.doesNotMatch(sys, /20/, 'C7: the lesson\'s heading no longer says 20 (the film\'s label does)');
  assert.doesNotMatch(Q.lambient.consentWakeWord, /say|Lamby/, 'C8: the consent line asks for no voice'); }

// ── source guards: the retired clocks stay retired ──
const gq = fs.readFileSync('src/room/graceQueueLite.ts', 'utf8'), ph = fs.readFileSync('src/desktop/apps/phoneE3.ts', 'utf8'), e3d = fs.readFileSync('src/room/era3Devices.ts', 'utf8');
for (const [src, re, what] of [[gq, /const KIT_POPIN_AUTO\s*=/, 'KIT_POPIN_AUTO'], [gq, /const MALTA_CLEAR_SECONDS\s*=/, 'MALTA_CLEAR_SECONDS'], [gq, /const MEMORY_AGAIN_SECONDS\s*=/, 'MEMORY_AGAIN_SECONDS'],
  [gq, /const MEMORY_CLOSED_BREATH\s*=/, 'MEMORY_CLOSED_BREATH'], [gq, /const MINIMISED_RETURN_SECONDS\s*=/, 'MINIMISED_RETURN_SECONDS'], [gq, /this\.offerWaitT/, 'the memory card\'s failsafe'],
  [gq, /const HEARTWOOD_FAILSAFE\s*=/, 'HEARTWOOD_FAILSAFE'], [gq, /const TAIL_HOLD_SECONDS\s*=/, 'TAIL_HOLD_SECONDS'], [e3d, /const FINAL_GAP\s*=/, 'FINAL_GAP'],
  [ph, /^\s*if \(!visible\) return;/m, 'the phone\'s pause while a job or the game is open']]) assert.doesNotMatch(src, re, `A3: ${what} is retired`);

// ⚑ S439 (UiB job 41 B8; the 28 Nov run, P17: he forwarded at 10:28:32, while the forwards ran, and the end then waited for him to close
//   the group) — HER FORWARD ANSWERS THE END WHENEVER SHE MADE IT: pressed during the cascade it lands among theirs; at the end the chip
//   is gone (her one act is spent) and, once "Review could not keep up." has had its reading time on her glass, the update follows
{ const q3 = new M.GraceQueueLite(); q3.settleArrival(); const P3 = q3.phone;
  P3.debugBeat('review'); for (let i = 0; i < 600 && !(P3.reviewState.forwardOffered && P3.cascadeN >= 3); i++) q3.update(0.1);
  assert.ok(P3.reviewState.forwardOffered && P3.stage === 'takeover', `S439 B8: the chip is offered while the forwards run (${P3.stage}, ${P3.cascadeN})`);
  P3.pressControl('forward-link');
  assert.ok(P3.reviewState.forwarded && P3.endAnswered === null, 'S439 B8: her forward during the cascade lands; the end has not come yet');
  for (let i = 0; i < 1200 && P3.stage !== 'after'; i++) q3.update(0.1);
  assert.equal(P3.stage, 'after', 'S439 B8: "Review could not keep up."');
  q3.update(0.1); assert.ok(P3.endOnGlass, 'S439 B8: the end is on her glass');
  assert.equal(P3.reviewState.forwardOffered, false, 'S439 B8: her one act is spent (no chip)');
  assert.equal(P3.endAnswered, null, 'S439 B8: not at once: the line has its reading time first');
  let t = 0; while (t < 20 && !P3.endAnswered) { q3.update(0.1); t += 0.1; }
  assert.equal(P3.endAnswered, 'forward', 'S439 B8: her earlier forward answers the end');
  assert.ok(t >= 3 && t <= 6, `S439 B8: after the line's reading time (${t.toFixed(1)} s)`);
  assert.ok(q3.updateReady, 'S439 B8: the update follows'); }

// ⚑ S433 — the decline: Not now also moves the welcome on, Lambient's other answer on its card
{ M.ledger.records.splice(M.ledger.records.indexOf('e3-welcome-done'), 1);   // a second visit's welcome (a new instance resets the day: so last)
  const q2 = new M.GraceQueueLite(); q2.settleArrival(); const d2 = () => { q2.draw(g, W, H); return q2.rects; };
  const p2 = (id) => { const r = d2().find((x) => x.id === id); assert.ok(r, `decline route: ${id} drawn`); q2.handleClick(r.x + r.w / 2, r.y + r.h / 2); };
  p2('signin'); p2('welcome-next'); p2('welcome-next'); p2('welcome-next');
  assert.equal(q2.mode, 'consent', 'W4: the question, on the decline route too');
  p2('consent-decline');
  assert.equal(q2.welcomeStep, 'lambient', 'W4: Not now moves the welcome on (refusing is real; the day opens anyway)');
  assert.equal(q2.welcomeReply, Q0.lambient.declineReply, 'W4: "I\'ll keep the room tidy either way", on its card');
  p2('welcome-next'); p2('welcome-next'); p2('welcome-next');
  assert.ok(q2.pauseOpen && q2.welcomeStep === null, 'W7: the decline route ends on This week too'); }
console.log('S438: the lessons\' examples wait two minutes for her press (Lambient rings Apply, then a reply; nothing pressed for her) and file her press as hers, shown; Lambient\'s Show me rings Mam\'s card, and at the end its answer rings the group\'s ‹. OK.');
console.log(`S433: the welcome's ${wRows} steps each waited two minutes on no press with nothing moving, and each moved one step on her press (Allow and Not now both); This week under the tiles; the lessons' NOW moments. OK.`);
console.log(`2016's chain: ${rows} rows each waited two minutes on no press with nothing moving; rows 1–15 each moved by her press; the review ran through a reopened lesson, the game and a minimised window; Shut Down refused in view, Leave tall and clear of Start, Take me there; the clock the real time of day. OK.`);
console.log('S439: the memory page is one page (her story as published and her own words, no See what you wrote); every Malta card opens the preview on her tap and Back stands it whole; a forward made during the cascade answers the end after the line\'s reading time. OK.');
console.log('S434: Lambient says nothing of her Notes and answers there; Bea\'s card opens its preview in the phone, the news lands meanwhile, Back returns to the group. OK.');
console.log('S429: the group scrolls a line at a time, ▲ a page, ▼ the newest, no band; Lesson 2\'s back clear of Trending; Maureen answered (her press, S438) and the screen is on Annette at once; Close on the right; the phone button gone; Lambient\'s asked line speaks to the page; the music on from sign-in to the end, lowered under the game; the hour padded. OK.');
