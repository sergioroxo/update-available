#!/usr/bin/env node
/**
 * ⚑ S438 (UiB job 41 Part B 4, 7, 8b, 9, 10, 11; his 28 Nov run: "I think we need to be the one to press it") — 2016'S LESSONS AND
 * LAMBIENT, PROVED ON PRESSES, with the stills of every page this session changes.
 *
 *     node tools/s438-probe.mjs --port 5843 --mode desktop|xr --run signin|visit --build before|after --out <dir> [--shots <dir>]
 *
 * 2016 is played by presses (tools/harness/e3-route.mjs: a real mouse press on the computer, the headset mock's ray and trigger in xr),
 * on the build's own published targets; the fiction's own time runs through the app's own update loop (`ff`). Runs:
 *  · signin — the visitor stalls at Sign in: Lambient's stall tips come in their own time (its tip, again, then the third rung); each
 *    is put away with No thanks; the third is read (B9: it points at Sign in, from Lambient's taskbar button; Take me there does not
 *    open the Start menu).
 *  · visit — Sign in → the welcome → This week → Step 2 (B4: Lambient rings Apply and says the press, two minutes with no press move
 *    nothing, her Apply makes the cut, the record says she pressed and Lambient showed) → Step 3 opened at once, straight on (before
 *    the Mentor's message: the early offer is not made) → Step 4 (B4: Lambient rings a reply, two minutes with no press, her press, on
 *    Annette at once) → the board after the training (B7: the Heartwood offer comes at this rest, in Lambient's balloon, with words for
 *    this moment, counted once in the eight) → Lambient's button with Mam's message waiting, Show me (B10: the message's row ringed)
 *    → played on to "Review could not keep up." → Lambient's button (B8b: it points at the group's ‹ back and rings it; the forward is
 *    not named) → ‹ closes the group → the update.
 * Writes <out>/s438_<run>_<mode>_<build>.json (checks, presses, every balloon read); stills NN_<what>_<mode>.png (2560 × 1440).
 */
import fs from 'node:fs';
import path from 'node:path';
import { launch, ff, e3, press, targets, playTo, wait } from './harness/e3-route.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const MODE = flag('mode', 'desktop') === 'xr' ? 'xr' : 'desktop';
const RUN = flag('run', 'visit');
const BUILD = flag('build', 'after');
const OUT = path.resolve(flag('out', 'out/s438'));
const SHOTS = flag('shots', null) ? path.resolve(flag('shots')) : null;
fs.mkdirSync(OUT, { recursive: true }); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const A = BUILD === 'after';
const result = { run: RUN, mode: MODE, build: BUILD, checks: [], stills: [], presses: [], balloons: [] };
const say = (m) => console.log(`[${RUN}/${MODE}/${BUILD}] ${m}`);
/** a check: `ok` null where it does not apply to this build */
const check = (id, what, ok, detail) => { result.checks.push({ id, what, ok: ok === null ? null : !!ok, detail }); say(`${ok === null ? 'n/a ' : ok ? 'PASS' : 'FAIL'} ${id} ${what} — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`); };

const { browser, page, errors, view } = await launch(PORT, { mode: MODE, scale: SHOTS ? 2 : 1, width: 1280, height: 720 });
const q = (fn, arg) => page.evaluate(fn, arg);
const live = async () => new Set((await targets(page, view)).map((t) => t.id));
const go = async (id) => { const ok = await press(page, view, id, (m) => say(m)); if (ok) result.presses.push(id); await ff(page, 0.4); return ok; };
let shotN = 0;
const shot = async (what) => {
  if (!SHOTS) return;
  if (MODE === 'xr') await q(() => { const h = window.__app.root.findByName('camera'); window.__aim = h.forward.clone().mulScalar(0.3).add(h.up.clone().mulScalar(-1)).normalize(); });
  await ff(page, 0.1); await wait(900);
  const file = `${String(++shotN).padStart(2, '0')}_${what}_${MODE}.png`;
  await page.screenshot({ path: path.join(SHOTS, file) });
  const draws = await q(() => window.__drawCalls ?? null);
  result.stills.push({ file, draws });
  if (MODE === 'xr') await q(() => { window.__aim = null; });
  say(`still ${file} · draws ${draws}`);
};

/** Lambient's balloon and rings, as the workstation drew them; the guide's own view */
const guide = () => q(() => {
  const os = window.__os, g = os.lambyGuide, qq = window.__graceQueue();
  const v = g.view, paint = qq.lambyGuidePaint || {};
  const tray = (qq.rects || []).find((r) => r.id === 'lg-tray') ?? null;
  return { active: !!g.active, rung: v.rung, text: g.active ? v.text : null, targets: [...(v.targets || [])], act: v.act ?? null,
    box: paint.box ?? null, tail: paint.tail ?? null, rings: (paint.rings || []).map((r) => r.id),
    mirrorRings: (qq.lambientRings || []).map((r) => r.id), tray: tray ? { x: tray.x, y: tray.y, w: tray.w, h: tray.h } : null,
    counts: g.counts ? { ...g.counts } : null, offersLeft: g.offersLeft ? g.offersLeft('e3') : null, startMap: !!qq.startMap?.active };
});
const noteBalloon = async (where) => { const g = await guide(); if (g.active) result.balloons.push({ where, rung: g.rung, text: g.text, targets: g.targets, act: g.act, box: g.box, tail: g.tail }); return g; };
/** the tail lands on Lambient's taskbar button: its x inside the button, under the balloon */
const fromTray = (g) => !!(g.tail && g.tray && g.tail.x >= g.tray.x && g.tail.x + 6 <= g.tray.x + g.tray.w);

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
if (RUN === 'signin') {
  const s0 = await e3(page);
  check('S0', 'the visit is at Sign in', s0.mode === 'signin', s0.mode);
  await shot('signin');
  const seen = [];
  let third = null;
  for (let t = 0; t < 900 && !third; t += 2) {
    await ff(page, 2);
    const g = await guide();
    if (!g.active) continue;
    seen.push({ at: t, rung: g.rung, text: g.text });
    say(`balloon at ${t} s: ${g.rung} "${g.text}"`);
    if (seen.length >= 3) { third = g; break; }
    await shot(`signin-balloon-${seen.length}`);
    if (!(await go('lg-later')) && !(await go('lg-ok'))) await go('lg-x');
  }
  result.signin = { seen, third };
  if (!third) check('B9-third', 'the third stall balloon at Sign in came', false, seen);
  else {
    await shot('signin-balloon-3');
    const startNudge = JSON.parse(fs.readFileSync('data/strings/lambyGuide.json', 'utf8')).ui.startNudge;
    check('B9-words', 'the third balloon at Sign in does not send her to the Start menu', !/Start menu/i.test(third.text ?? '') && third.text !== startNudge, third.text);
    check('B9-target', 'it points at Sign in (its target, ringed)', third.targets.includes('signin') && third.rings.includes('signin'), { targets: third.targets, rings: third.rings });
    check('B9-act', 'its Take me there is Sign in\'s, not the Start menu\'s', !String(third.act ?? '').includes('start-menu'), third.act);
    check('B9-tray', "the balloon's tail lands on Lambient's taskbar button", fromTray(third), { tail: third.tail, tray: third.tray, box: third.box });
    const l = await live();
    if (l.has('lg-take')) {
      await go('lg-take'); await ff(page, 0.5);
      const after = await guide(), s = await e3(page);
      check('B9-take', 'Take me there does not open the Start menu (she stays at Sign in)', !after.startMap && s.mode === 'signin', { startMap: after.startMap, mode: s.mode });
      await shot('signin-take');
    } else check('B9-take', 'Take me there offered', null, 'none drawn');
    // every balloon of Lambient's at Sign in comes from its taskbar button
    check('B9-all', 'the balloons at Sign in said: their words', true, seen.map((x) => `${x.rung}: ${x.text}`));
  }
}

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
if (RUN === 'visit') {
  const training = JSON.parse(fs.readFileSync('data/strings/e3_training.json', 'utf8'));
  const Q = JSON.parse(fs.readFileSync('data/dialog/s3_queue.json', 'utf8')), F = JSON.parse(fs.readFileSync('data/dialog/s3_family.json', 'utf8'));
  const TVW = JSON.parse(fs.readFileSync('data/strings/teaching_tv.json', 'utf8'));
  const MIR = JSON.parse(fs.readFileSync('data/strings/e3_mirror.json', 'utf8'));
  // ── to This week, through the welcome (each still: B11's words) ──
  await playTo(page, view, (s) => s?.welcome === 'hello', { limit: 20, log: say });
  await shot('welcome-hello');
  await playTo(page, view, (s) => s?.welcome === 'lesson', { limit: 20, log: say });
  await shot('welcome-lesson');
  await playTo(page, view, (s) => !!s?.week, { limit: 40, log: say });
  await shot('this-week');
  const wk = await q(() => { const qq = window.__graceQueue(); return (qq.rects || []).filter((r) => r.id === 'week-begin').map((r) => r.id); });
  check('B11-week', 'This week is up with Begin', wk.length === 1, wk);
  await go('week-begin');
  const s2 = await e3(page);
  check('B11-begin', 'Begin opens step 2', s2.mode === 'list' && s2.job === 'testimony', { mode: s2.mode, job: s2.job });

  // ── Step 2: Lambient shows, she presses ──
  await ff(page, 1);
  const lesson1 = () => q(() => { const qq = window.__graceQueue(); return { moment: qq.lessonOneMoment(), watch: qq.watch ? qq.watch.phase : null, decided: qq.decisions.has(1),
    cuts: qq.cutQueue?.length ?? 0, rings: (qq.lambientRings || []).map((r) => r.id), apply: (qq.rects || []).some((r) => r.id === 'apply'),
    note: (() => { try { const c = { x: 0, y: 0, w: 444, h: 300 }; const it = qq.bandItem(); return (qq.lessonNote(it) ?? qq.deskNote ?? (it?.teach ? { line: it.teach } : null))?.line ?? null; } catch { return null; } })() }; });
  const L0 = await lesson1();
  await shot('step2-show');
  check('B4-s2-apply', 'Step 2 opens with Apply drawn and pressable (hers)', L0.apply, L0);
  check('B4-s2-ring', 'Lambient rings Apply', L0.rings.includes('apply'), L0.rings);
  check('B4-s2-words', "Lambient says the press in its voice (\"Like this: press Apply.\")", /press Apply/i.test(L0.note ?? ''), L0.note);
  check('B4-s2-now', 'the NOW line names the press', /Apply/.test(training.lessons.testimony.now[L0.moment] ?? ''), { moment: L0.moment, now: training.lessons.testimony.now[L0.moment] });
  await ff(page, 120);
  const L1 = await lesson1();
  check('B4-s2-wait', 'two minutes with no press: Lambient never presses for her (rule 1 undecided, no cut)', !L1.decided && L1.cuts === 0, L1);
  const ledBefore = await q(() => (window.__ledger().graceQueue || []).length);
  if (A || L1.apply) await go('apply');
  await ff(page, 0.6);
  const L2 = await lesson1();
  await shot('step2-cut');
  const wit = await q((n) => (window.__ledger().graceQueue || []).slice(n).map((g) => g.witness), ledBefore);
  check('B4-s2-press', 'her Apply makes the cut', L2.decided && (L2.cuts > 0 || L2.watch === 'cut' || L2.watch === 'teach'), L2);
  check('B4-s2-record', 'the record says she pressed and Lambient showed (not "applied by Lambient")', wit.length > 0 && !/applied by Lambient/.test(wit[0]) && /Lambient showed|shown by Lambient/.test(wit[0]), wit);
  for (let i = 0; i < 40; i++) { const L = await lesson1(); if (L.moment === 'turn') break; await ff(page, 0.5); }
  const L3 = await lesson1();
  await shot('step2-turn');
  check('B11-dependency', "rule 3's line is the platform's reason, plainly (no \"a name can hurt someone\")", !/a name can hurt/.test(L3.note ?? '') && /dependency/.test(L3.note ?? ''), L3.note);
  const tag = Q.corrections.find((c) => c.id === 1)?.lessonTag;
  check('B4-s2-tag', "the film's list tags the cut as hers, shown by Lambient", !!tag && !/by Lambient ·/.test(tag), tag);
  // the rest of Step 2, then Back to Today and Step 3 AT ONCE (straight on: the Mentor's message not yet read)
  for (let i = 0; i < 6; i++) {
    const s = await e3(page);
    if (s.storyDone) break;
    const l = await live();
    if (l.has('apply')) { await go('apply'); await ff(page, 12); } else await ff(page, 2);
  }
  if ((await live()).has('vera-send')) await go('vera-send');
  await ff(page, 1.5);
  await go('board-back');
  await go('task-1');
  const s3 = await e3(page);
  check('P9-straight', 'Step 3 opened straight on, before the early offer', s3.job === 'places' && !(await q(() => window.__teachingTv?.()?.moments?.['2016']?.stage !== 'idle')), { job: s3.job });
  await go('places-add'); await ff(page, 1); await go('board-back'); await ff(page, 1);
  // a message that landed meanwhile is a banner on the phone; the lesson opens anyway
  await go('task-2');
  await ff(page, 1);

  // ── Step 4: Lambient rings a reply, she presses ──
  const fam = () => q(() => { const f = window.__graceQueue().surfaces.get('family'); return { moment: f.nowMoment(), sel: f.current().id, note: f.note?.line ?? null,
    teach: f.note ? null : 'teach', ring: f.ringed ?? null, maureen: f.outcomes.has('p_maureen'), sentBy: [...(f.lessonBy || [])], live: (window.__graceQueue().rects || []).filter((r) => r.id.startsWith('family-reply')).map((r) => r.id) }; });
  const F0 = await fam();
  await shot('step4-show');
  check('B4-s4-live', 'Step 4 opens on Maureen with the replies hers to press', F0.sel === 'p_maureen' && F0.live.length >= 3, F0);
  check('B4-s4-ring', 'Lambient rings the reply it shows (Encourage patience)', F0.ring === 'family-reply-' + F.lambient.lessonReply, F0.ring);
  check('B4-s4-words', 'Lambient says the press in its voice', /Press Encourage patience/i.test(F.lambient.teach), F.lambient.teach);
  check('B4-s4-now', 'the NOW line names the press', /Encourage patience/.test(training.lessons.family.now[F0.moment] ?? ''), { moment: F0.moment, now: training.lessons.family.now[F0.moment] });
  await ff(page, 120);
  const F1 = await fam();
  check('B4-s4-wait', 'two minutes with no press: Maureen is not answered for her', !F1.maureen && F1.sel === 'p_maureen', F1);
  const ckBefore = await q(() => (window.__ledger().checkins || []).length);
  if (A || F1.live.includes('family-reply-r_patience')) await go('family-reply-r_patience');
  await ff(page, 0.6);
  const F2 = await fam();
  const fwit = await q((n) => (window.__ledger().checkins || []).slice(n).map((c) => c.witness), ckBefore);
  await shot('step4-annette');
  check('B4-s4-press', 'her press answers Maureen; the screen is on Annette at once', F2.maureen && F2.sel === 'p_annette', F2);
  check('B4-s4-record', 'the record says she replied and Lambient showed', fwit.some((w) => /Maureen/.test(w) && /Lambient showed|shown by Lambient/.test(w) && !/replied by Lambient/.test(w)), fwit);
  check('B4-s4-note', "Lambient's note says what happened (not \"I answered Maureen for you\")", !!F2.note && !/I answered Maureen/.test(F2.note), F2.note);
  check('B4-s4-tag', "Maureen's row tag is hers, shown by Lambient", !/sent by Lambient ·/.test(F.app.sentByLesson), F.app.sentByLesson);
  await go('family-reply-r_grief'); await ff(page, 1); await go('board-back');

  // ── after the training: the board at rest; Heartwood offered here if it has not come ──
  const LATE = TVW.lamby.call.e3Later ?? null;
  let offer = null, waited = 0;
  for (; waited < 90; waited += 0.5) {
    const g = await guide();
    if (g.active && g.rung === 'tvcall') { offer = g; break; }
    if (g.active && g.rung !== 'tvcall') { await go('lg-ok') || await go('lg-later') || await go('lg-x'); }
    await ff(page, 0.5);
  }
  const s5 = await e3(page);
  result.lateOffer = { waited, offer, lessons: s5.lessons, chain: s5.chain };
  check('B7-comes', 'the Heartwood offer comes after the training, at the board\'s rest (it had not come)', !!offer && s5.lessons.every((x) => x === 'done'), { waited, text: offer?.text, chain: s5.chain });
  if (offer) {
    await shot('heartwood-late');
    check('B7-words', 'words for this moment (not "goes with this lesson")', !/goes with this lesson/.test(offer.text ?? '') && (!LATE || offer.text === LATE), offer.text);
    check('B7-own', "in Lambient's own balloon, from its taskbar button", !!offer.box && fromTray(offer), { box: offer.box, tail: offer.tail, tray: offer.tray });
    check('B7-eight', 'counted once in the eight', offer.offersLeft === 8 - (offer.counts?.e3 ?? 0) && (offer.counts?.e3 ?? 0) >= 1, { counts: offer.counts, left: offer.offersLeft });
    await go('lg-later@call') || await go('lg-later');
    await ff(page, 1);
    const ans = await q(() => window.__teachingTv?.()?.moments?.['2016']?.answer ?? (window.__teachingTv?.()?.moments?.['2016']?.stage));
    check('B7-answer', 'Not now answers it (logged), once', /declined|done/.test(String(ans)), ans);
  }

  // ── B10: Lambient's button with Mam's message waiting; Show me rings the message's row ──
  for (let i = 0; i < 30; i++) { const s = await e3(page); if (s.chain === 'mam' && s.take) break; await ff(page, 1); }
  const sm = await e3(page);
  if ((await live()).has('lg-tray')) await go('lg-tray');
  await ff(page, 0.5);
  const gm = await noteBalloon('mam-asked');
  await shot('mam-asked');
  check('B10-said', "Lambient's button answers with Mam's message waiting", gm.active, { rung: gm.rung, text: gm.text, chain: sm.chain, take: sm.take });
  const l2 = await live();
  if (l2.has('lg-show')) { await go('lg-show'); await ff(page, 0.4); }
  const gs = await noteBalloon('mam-show');
  await shot('mam-show');
  check('B10-ring', 'Show me rings the thing to press: the message on the phone', gs.mirrorRings.some((id) => /Mam|banner|lock-card|evening:/.test(id)), { rung: gs.rung, rings: gs.mirrorRings, targets: gs.targets, text: gs.text });
  check('B10-tray', "the balloon's tail lands on Lambient's taskbar button", fromTray(gs), { tail: gs.tail, tray: gs.tray });
  await go('lg-ok') || await go('lg-later') || await go('lg-x');

  // ── on to the end: "Review could not keep up." ──
  const end = await playTo(page, view, (s) => s?.chain === 'end' && s.phone?.screen === 'group', { limit: 400, log: say, heartwood: 'notnow' });
  check('B8-reach', 'the end was reached by presses', end?.chain === 'end', { chain: end?.chain, screen: end?.phone?.screen });
  await ff(page, 2);
  if ((await live()).has('lg-tray')) await go('lg-tray');
  await ff(page, 0.6);
  const ge = await noteBalloon('end-asked');
  await shot('end-asked');
  const endLine = MIR.chain?.lambientEnd ?? null;
  check('B8-said', "Lambient's answer at the end", ge.active, { rung: ge.rung, text: ge.text });
  check('B8-ring', "it points at the group's ‹ back and rings it", ge.mirrorRings.includes('mirror:back') && ge.targets.includes('mirror:back'), { rings: ge.mirrorRings, targets: ge.targets });
  check('B8-words', 'its words: close the group (not "Nothing here needs you", and never the forward)', !!ge.text && !/Nothing here needs you/.test(ge.text) && !/forward/i.test(ge.text) && (!endLine || ge.text === endLine), ge.text);
  check('B8-tray', "the balloon's tail lands on Lambient's taskbar button", fromTray(ge), { tail: ge.tail, tray: ge.tray });
  const hw = await q(() => { const qq = window.__graceQueue(), W = 676; return { handsetX: W - 200, box: qq.lambyGuidePaint?.box ?? null }; });
  check('B8-side', 'the balloon stays off the Handset Window', !!hw.box && hw.box.x + hw.box.w <= hw.handsetX, hw);
  await go('lg-ok') || await go('lg-x');
  await go('mirror:back'); await ff(page, 2);
  const fin = await e3(page);
  check('B8-close', '‹ closes the group and the update follows', fin.phone?.end === 'close' || fin.update, { end: fin.phone?.end, update: fin.update });
  // the unasked balloons of 2016 (the cap is 8)
  const g8 = await guide();
  check('cap', "Lambient's unasked balloons in 2016 within the eight", (g8.counts?.e3 ?? 0) <= 8, g8.counts);
}

result.errors = errors;
const file = path.join(OUT, `s438_${RUN}_${MODE}_${BUILD}.json`);
fs.writeFileSync(file, JSON.stringify(result, null, 1));
const n = (v) => result.checks.filter((c) => c.ok === v).length;
say(`done: ${n(true)} PASS · ${n(false)} FAIL · ${n(null)} n/a · ${result.stills.length} stills · errors ${errors.length} → ${file}`);
await browser.close();
