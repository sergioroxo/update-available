#!/usr/bin/env node
/**
 * ⚑ S434 (UiB job 40 Part B; his answers to job 38's calls 1–3, 27 Nov) — THE MEMORY PAGE, HER NOTES, BEA'S MALTA CARD, on presses.
 *
 *     node tools/s434-probe.mjs --port 5832 --mode desktop --out <dir>/after --shots      # desktop | xr | phone
 *     node tools/s434-probe.mjs --port 5832 --mode xr --out <dir>/before --shots          # the untouched start commit
 *
 * 2016 played by presses (tools/harness/e3-route.mjs: real mouse presses, the headset mock's controller ray and trigger, or a tap;
 * the fiction's own times run through the app's own update loop, `ff`). The same presses on both builds; where a press is not there
 * (the build before S434 has no press on Bea's card) the check says so and the frame shows what that build does at that moment.
 *
 *  1. THE MEMORY PAGE WAITS FOR HER PRESS — Look back → her story as published; two minutes with no press: still the published story;
 *     See what you wrote → her own words; Close on the right in both states, at the same x; no Lambient (its button not drawn), and the
 *     press makes no sound (every media element's play() is counted).
 *  2. HER NOTES ARE HER OWN VOICE — closing the page: the Notes notification (from Notes, her own unfinished note to Mam); the Start
 *     map's Now and Lambient's asked line at that step and at the Notes' own, quoted; none says a task for the platform.
 *  3. BEA'S MALTA CARD OPENS A PREVIEW, ONLY ON HER TAP — the card is a target in the Handset Window (never in the walk's chain); her tap
 *     opens the messenger's own link reader in the phone's column (nothing on the monitor changes); its lines (the invented masthead,
 *     the card's headline, its fact line, the lines on the law) are drawn whole inside the glass, with their letter heights from the
 *     seat; the news lands meanwhile (nothing held back) and the preview does not count as reading Bea's last message; Back returns to
 *     the group where she was (her scroll kept); during the removal it pauses nothing, it stays readable while the removal reaches the
 *     card, and after Back the card is removed like the others; and 2016 still ends (closing the group → the update).
 *
 * ⚑ S439 (UiB job 41: A1, B5, B8) —
 *  1. (B5) THE MEMORY PAGE IS ONE PAGE: Look back shows her story as published and her own words side by side, the cuts in red; no
 *     See what you wrote; Close alone on the right; every line drawn whole inside its paper, the papers inside the page and clear of
 *     each other and of Close; two minutes with no press move nothing; no Lambient, no sound.
 *  4. (A1) EVERY MALTA CARD OPENS THE PREVIEW, ONLY ON HER TAP: Susan's forward (c0) as it lands — her tap opens the same preview; the
 *     review reaches that card while its preview is open and the preview stays readable until Back; then it is "Removed by
 *     GracePlatform" and no longer a press. At the end, each forward still up (Deirdre's, Aoife's, Bea's: c3, c7, c10), brought into
 *     view by ▲ (her own presses), opens the preview on her tap, and Back returns to the group with that card whole in view. No card
 *     opens by itself (the phone is on the group after every wait).
 *  5. (B8) THE END: "↪ Forward the link" whole inside the Handset Window, above its lower edge and the taskbar, and inside the view
 *     (its four corners on the screen), in this look; closing the group still brings the update.
 *  `--forward cascade` (the 28 Nov run's case: he forwarded at 10:28:32, while the forwards ran): her forward pressed as the third
 *     forward lands; then the end — "Review could not keep up." on her glass, the chip gone (her one act is spent), and her forward
 *     answers the end once the line has had its reading time: the update follows with no other press.
 *
 * PASS / FAIL per check, report.json; with --shots the stills, 2560 × 1440 (the phone's own portrait, 390 × 844 at 3×).
 */
import fs from 'node:fs';
import path from 'node:path';
import { launch, ff, e3, press, targets, playTo, wait } from './harness/e3-route.mjs';
import { readVisitorState } from './harness/visitor-state.mjs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const PORT = Number(flag('port', 0)); if (!PORT) throw Error('Pass --port');
const MODE = ['xr', 'phone'].includes(flag('mode', 'desktop')) ? flag('mode', 'desktop') : 'desktop';
const OUT = path.resolve(flag('out', `out/s434/${MODE}-${PORT}`));
const SHOTS = argv.includes('--shots');
const FORWARD_CASCADE = flag('forward', '') === 'cascade';
fs.mkdirSync(OUT, { recursive: true });

// every media element's play() is counted (the memory press must make no sound); the platform's loop is Web Audio, not counted
const init = () => {
  window.__s434plays = [];
  const o = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { window.__s434plays.push(String(this.src || '').split('/').pop()); return o.apply(this, a); };
};
const { browser, page, errors, view } = await launch(PORT, { mode: MODE, scale: MODE === 'phone' ? 1 : 2, width: 1280, height: 720, init });
const report = { port: PORT, mode: MODE, forward: FORWARD_CASCADE ? 'cascade' : null, checks: [], stills: [], strings: {}, errors };
const say = (m) => console.log(m);
const check = (part, name, ok, extra = '') => {
  report.checks.push({ part, name, ok: ok === null ? null : !!ok, extra });
  console.log(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'}  [${part}] ${name}${extra !== '' ? '  · ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : ''}`);
  return !!ok;
};
const live = async () => new Set((await targets(page, view)).map((t) => t.id));
const tryPress = async (...ids) => { const l = await live(); for (const id of ids) if (l.has(id)) { await press(page, view, id, say); await ff(page, 0.3); return id; } return null; };
const shot = async (n, what) => {
  if (!SHOTS) return;
  await wait(700);   // a few real frames: the screens drawn and uploaded
  const file = `${n}_${what}_${MODE}${FORWARD_CASCADE ? '_fwdcascade' : ''}.png`;
  await page.screenshot({ path: path.join(OUT, file) });
  const s = await e3(page);
  const draws = await page.evaluate(() => window.__drawCalls ?? null);
  report.stills.push({ file, step: s?.chain ?? null, phone: s?.phone?.screen, stage: s?.phone?.stage, page: s?.page, draws });
  say(`still ${file} · step ${s?.chain ?? '-'} · phone ${s?.phone?.screen} · draws ${draws}`);
};
const q = (fn, arg) => page.evaluate(fn, arg);
const mem = () => q(() => window.__graceQueue().memoryState);
const plays = () => q(() => window.__s434plays.length);
const closeRect = () => q(() => { const r = window.__graceQueue().rects.find((x) => x.id === 'memory-close'); return r ? { x: r.x, y: r.y, w: r.w, h: r.h } : null; });
const seeRect = () => q(() => { const r = window.__graceQueue().rects.find((x) => x.id === 'memory-see'); return r ? { x: r.x, y: r.y, w: r.w, h: r.h } : null; });
const phoneState = () => q(() => {
  const g = window.__graceQueue(), p = g.phone;
  return { screen: p.screen, stage: p.stage, newsN: p.newsN, cascadeN: p.cascadeN, previewOf: p.previewOf ?? null, end: p.endAnswered ?? null, fwd: p.reviewState?.forwardOffered ?? null, forwarded: p.reviewState?.forwarded ?? null, notice: p.noticeId, noticeFrom: p.notice?.from ?? null, noticeText: p.notice?.text ?? null,
    banner: p.banner ? { from: p.banner.from, text: p.banner.text } : null, veil: p.veilBand, removed: [...(p.removed || [])], reviewing: p.reviewing ? { ...p.reviewing } : null,
    view: p.groupView ? { ...p.groupView } : null, tv: p.threadView ? { ...p.threadView } : null, preview: p.screen === 'article' ? (p.previewViews?.['180x310'] ?? null) : null, mirrorBox: g.mirrorBox ? { ...g.mirrorBox } : null, mt: p.mirrorThread ? JSON.parse(JSON.stringify(p.mirrorThread)) : null,
    platform: { mode: g.mode, page: g.veraPage ?? null, job: g.openSurface?.id ?? null, minimised: !!g.minimised, kitPopin: !!g.kitPopin, week: !!g.pauseOpen } };
});

// ── 1. the memory page ──────────────────────────────────────────────────────────────────────────────────────────────────────────
await playTo(page, view, (s) => !!s.card, { log: say, limit: 500 });
check('1', 'the memory card is up (Look back)', (await live()).has('memory-look'));
await tryPress('memory-look');
let m = await mem();
// ⚑ S439 (B5) — ONE PAGE: her story as published and her own words together, no See what you wrote
check('1', 'Look back → the memory page, her story as published and her own words on one page', m.page === 'both', m.page);
const close0 = await closeRect(), see0 = await seeRect();
check('1', 'no See what you wrote (one page: nothing to turn)', !see0, see0);
const mv = await q(() => { const v = window.__graceQueue().memoryView; return v ? JSON.parse(JSON.stringify(v)) : null; });
report.memoryView = mv;
const inBox = (l, b) => l.x0 >= b.x - 0.5 && l.x1 <= b.x + b.w + 0.5 && l.y0 >= b.y - 0.5 && l.y1 <= b.y + b.h + 0.5;
check('1', 'both on the page, each on its own paper: her story as published (left) and her own words (right)',
  !!mv && mv.papers.length === 2 && mv.lines.some((l) => l.paper === 0) && mv.lines.some((l) => l.paper === 1) && mv.papers[0].x + mv.papers[0].w < mv.papers[1].x,
  mv ? { papers: mv.papers, size: mv.size, labels: mv.labels.map((x) => x.t) } : null);
const ownText = mv ? mv.lines.filter((l) => l.paper === 1).map((l) => l.t).join(' ').replace(/\s+/g, ' ') : '';
check('1', 'her own words carry the platform\'s cuts (the cut words are on her paper, struck in red)', /because of Nuala/.test(ownText) && /We had lived together/.test(ownText), ownText.slice(0, 120));
check('1', 'every line whole inside its paper; the papers inside the page, side by side, clear of each other and above Close',
  !!mv && mv.lines.every((l) => inBox(l, mv.papers[l.paper])) && mv.papers.every((b) => b.x >= mv.page.x && b.x + b.w <= mv.page.x + mv.page.w && b.y + b.h + 2 <= mv.close.y)
    && mv.edited.y1 <= mv.close.y && mv.papers[0].y === mv.papers[1].y && mv.papers[0].h === mv.papers[1].h,
  mv ? { lines: mv.lines.length, papers: mv.papers, edited: mv.edited, close: mv.close, page: mv.page } : null);
check('1', 'Close alone, on the page\'s right', !!close0 && !!mv && close0.x > mv.page.x + mv.page.w / 2, close0);
check('1', 'no Lambient on the felt page: its button is not drawn and cannot be asked', !(await live()).has('lg-tray') && !(await q(() => window.__graceQueue().guideAskable)));
await shot('01', 'memory-one-page');
const plays0 = await plays();
await ff(page, 120);
m = await mem();
check('1', 'two minutes with no press: the page as it was (nothing turns, nothing comes over it)', m.page === 'both' && m.stage === 'idle', `${m.page} · ${m.stage} · ${m.pageT} s`);
const close1 = await closeRect();
check('1', 'Close stays where it was', !!close0 && !!close1 && close1.x === close0.x && close1.y === close0.y, { before: close0, after: close1 });
await ff(page, 2);
const plays1 = await plays();
check('1', 'no sound (no media element played)', plays1 === plays0, `${plays1 - plays0} played${plays1 > plays0 ? ': ' + (await q(() => window.__s434plays.slice(-3))).join(',') : ''}`);
check('1', 'still no Lambient', !(await live()).has('lg-tray'));
await shot('02', 'memory-after-2min');

// ── 2. her Notes ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
await tryPress('memory-close');
await ff(page, 0.5);
let p = await phoneState();
check('2', 'Close → a Notes notification on her phone', p.notice === 'notes', p.notice);
report.strings.notesBanner = { from: p.noticeFrom, text: p.noticeText };
check('2', 'the banner is from Notes, and says the start of her own unfinished note to Mam', p.noticeFrom === 'Notes' && /^Mam — /.test(p.noticeText ?? ''), `${p.noticeFrom}: ${p.noticeText}`);
const chainAt = () => q(() => { const c = window.__graceQueue().chainState; return c ? { step: c.step, label: c.label, hint: c.hint, lambient: c.lambient, take: c.take } : null; });
const platformWords = /\b(task|job|lesson|review|reviewer|submit|file|filed|report|platform's|GracePlatform|Lambient|caretender|training)\b/i;
let c = await chainAt();
report.strings.notesNotice = c;
check('2', 'the Start map\'s Now names the Notes step', c?.step === 'notesNotice', c);
check('2', 'its words say the Notes are hers, and ask nothing for the platform', !!c && !platformWords.test(c.label + ' ' + c.hint.replace(/\bthe platform never\b|\bnot the platform\b|\bplatform never sees\b/gi, '')), `"${c?.label}" — "${c?.hint}"`);
check('2', 'Lambient\'s asked line at the Notes step does not point her to the phone or the Notes', !!c && !/phone|notes?\b/i.test(c.lambient), `"${c?.lambient}"`);
await shot('04', 'notes-banner');
if (await tryPress('start-menu')) {
  await ff(page, 0.2);
  await shot('05', 'start-now-notes-notice');
  await tryPress('start-menu'); await ff(page, 0.2);
  if ((await q(() => window.__graceQueue().startMenuOpen))) { await page.keyboard.press('Escape'); await ff(page, 0.2); }
}
if (await tryPress('lg-tray')) {
  for (let i = 0; i < 40 && !(await e3(page)).guide.balloon; i++) await ff(page, 0.5);   // asked, it answers once the phone's voice has ended
  const g = await e3(page);
  report.strings.lambientAtNotes = g.guide.text;
  check('2', 'asked at the Notes step, Lambient says nothing of her phone or her Notes', !!g.guide.text && !/phone|notes?\b/i.test(g.guide.text), `"${g.guide.text}"`);
  await shot('06', 'lambient-asked-at-notes');
  await tryPress('lg-ok', 'lg-x'); await ff(page, 0.3);
} else check('2', 'Lambient\'s button is there to ask, on the board', false);
await tryPress('mirror:evening-banner', 'mirror:lock-notice');
await ff(page, 15);
p = await phoneState();
check('2', 'her tap opens the Notes; her line written', p.screen === 'notes');
c = await chainAt();
report.strings.notes = c;
check('2', 'the Now at her open Notes says they are hers, and asks nothing for the platform', c?.step === 'notes' && !platformWords.test(c.label + ' ' + c.hint.replace(/\bthe platform never\b|\bnot the platform\b|\bplatform never sees\b/gi, '')), `"${c?.label}" — "${c?.hint}"`);
check('2', 'Lambient\'s asked line at the open Notes does not point her to the phone or the Notes', !!c && !/phone|notes?\b/i.test(c.lambient), `"${c?.lambient}"`);
await shot('07', 'notes-open');
if (await tryPress('start-menu')) { await ff(page, 0.2); await shot('08', 'start-now-notes-open'); await tryPress('start-menu'); await ff(page, 0.2); }
if ((await q(() => window.__graceQueue().startMenuOpen))) { await page.keyboard.press('Escape'); await ff(page, 0.2); }

// ── 3. Bea's Malta card ──────────────────────────────────────────────────────────────────────────────────────────────────────────
await tryPress('mirror:back'); await ff(page, 4);
await tryPress('mirror:lock-card:Nuala'); await ff(page, 12);
await tryPress('mirror:evening-banner', 'mirror:lock-notice');
for (let i = 0; i < 40 && (await phoneState()).newsN < 2; i++) await ff(page, 0.5);
await ff(page, 0.5);
p = await phoneState();
check('3', 'the group open, Bea\'s card landed', p.screen === 'group' && p.newsN >= 2, `${p.screen} · newsN ${p.newsN}`);
const LINKS = await q(async () => { const d = (await import('/data/dialog/s3_maiden.json')).default; return { link: d.link, linkVote: d.linkVote }; });
let vs = await readVisitorState(page, view);
const cardT = vs.targets.find((t) => t.id === 'mirror:malta-open');
check('3', 'Bea\'s card is a press in the Handset Window', !!cardT, cardT ? `${cardT.id} at ${JSON.stringify(cardT.pt)}` : vs.targets.filter((t) => t.id.startsWith('mirror:')).map((t) => t.id).join(','));
check('3', 'the walk\'s chain never presses it (not in e3Wait)', !(vs.e3Wait || []).includes('mirror:malta-open'), JSON.stringify(vs.e3Wait));
await shot('09', 'group-bea-card');
// ⚑ S434b — whole in view: a message's slot (the card and the gap under it) inside the Handset Window's list, above the ▼ pill's strip
const wholeIn = (st, key) => { const m = st.mt, sl = m?.slots?.[key]; return !!sl && sl.y0 >= m.vTop - 0.5 && sl.y1 <= m.vBottom + 0.5; };
// ⚑ S439b — no name stands without its bubble: every message drawn in the Handset Window's list with a whole line on view has at least
//   one of its bubble's words (or its card's headline) on view; `lone` lists any that would be a name (or a time) alone
const lone = (st) => (st.mt?.drawn ?? []).filter((d) => d.lines > 0 && d.main === 0).map((d) => d.key);
const noLone = (part, what, st) => check(part, `${what}: no sender's name (or time) stands without its bubble`, !!st.mt?.drawn && lone(st).length === 0,
  { lone: lone(st), drawn: (st.mt?.drawn ?? []).map((d) => `${d.key}:${d.main}/${d.lines}`).join(' ') });
// ⚑ S439b — the preview shows the tapped card's own headline; the masthead, the fact line and the lines on the law are Bea's preview's
const roleText = (pv, keep) => pv.lines.filter((l) => keep(l.role)).map((l) => l.t);
const sameRest = (pv) => !!report.previewBea && JSON.stringify(roleText(pv, (r) => r !== 'headline')) === JSON.stringify(report.previewBea.filter((l) => l.role !== 'headline').map((l) => l.t));
const headOf = (pv) => roleText(pv, (r) => r === 'headline').join(' ').replace(/\s+/g, ' ').trim();
/** no blank band inside the preview: consecutive lines (in reading order) never more than 24 px apart */
const noBand = (pv) => { const ls = pv.lines.filter((l) => l.role !== 'masthead'); let worst = 0; for (let i = 1; i < ls.length; i++) worst = Math.max(worst, ls[i].y0 - ls[i - 1].y1); return { ok: worst <= 24, worst }; };
// ⚑ S434b — the case with no pill: at rest, the card whole; her tap, and Back at once: the card where it was, whole, and no ▼ pill
if (cardT) {
  const r0 = await phoneState();
  await tryPress('mirror:malta-open');
  const inPrev = (await phoneState()).screen === 'article';
  if (inPrev) await tryPress('mirror:back');
  await ff(page, 0.2);
  const r1 = await phoneState();
  check('3b', 'no pill: at rest, the card tapped and Back at once — the card whole where it was, no ▼ pill, the place unchanged',
    inPrev && r1.screen === 'group' && wholeIn(r1, 'n1') && !r1.mt.latest && (r1.newsN !== r0.newsN || (r1.view?.scrollBack === r0.view?.scrollBack && r1.mt.slots.n1.y0 === r0.mt?.slots?.n1?.y0)),
    { slot: r1.mt?.slots?.n1, list: [r1.mt?.vTop, r1.mt?.vBottom], pill: r1.mt?.latest, before: r0.mt?.slots?.n1 });
}
// her place: one line up (the wheel's step), so Back can prove it is kept
await q(() => { const ph = window.__graceQueue().phone; ph.scrollLines(-1); });
await ff(page, 0.2);
const before = await phoneState();
const monitorBefore = before.platform;
const opened = cardT ? await tryPress('mirror:malta-open') : null;
await ff(page, 0.2);
p = await phoneState();
check('3', 'her tap opens the preview, in the phone (the messenger\'s own link reader)', !!opened && p.screen === 'article', p.screen);
check('3', 'nothing opens on the monitor (the platform\'s page, job, cards as they were)', JSON.stringify(p.platform) === JSON.stringify(monitorBefore), { before: monitorBefore, after: p.platform });
check('3', 'in the Handset Window\'s own column (the same window, the same place)', JSON.stringify(p.mirrorBox) === JSON.stringify(before.mirrorBox), p.mirrorBox);
const pv = p.preview;
if (pv) {
  report.strings.preview = pv.lines.map((l) => l.t);
  report.previewBea = pv.lines.map((l) => ({ t: l.t, role: l.role }));
  const txt = pv.lines.map((l) => l.t).join(' ');
  const L = await q(async () => { const d = (await import('/data/dialog/s3_maiden.json')).default; return d.linkVote; });
  const norm = (s) => s.replace(/·/g, ' ').replace(/\s+/g, ' ').trim();
  check('3', 'it shows the invented masthead', txt.includes(L.masthead), L.masthead);
  check('3', 'it shows the card\'s headline', norm(txt).includes(norm(L.headline)), L.headline);
  check('3', 'it shows the card\'s fact line', norm(txt).includes(norm(L.fact)), L.fact);
  check('3', 'and lines on what the law does (at least two)', pv.body >= 2, `${pv.body} body lines of ${pv.lines.length}`);
  check('3', 'every line whole inside the glass (none cut by an edge, none hidden)', pv.lines.every((l) => l.y0 >= pv.top - 0.5 && l.y1 <= pv.H + 0.5 && l.x0 >= 0 && l.x1 <= pv.W + 0.5) && pv.dropped === 0,
    { H: pv.H, W: pv.W, last: pv.lines[pv.lines.length - 1], dropped: pv.dropped });
  check('3', 'no Lambient and no platform voice in it', !/Lambient|GracePlatform|Grace/i.test(txt), txt.slice(0, 80));
  check('3', 'no real outlet or organisation in it (the masthead is invented)', !/Guardian|Parliament of Malta|legislation\.mt|parlament/i.test(txt));
  check('3', 'Back is there (the app bar\'s chevron)', (await live()).has('mirror:back'));
  // letter heights: the phone's font sizes → cap height (measured with the phone's own face) → the Handset Window's scale → the monitor
  const letters = await q(([sizes]) => {
    const g = window.__graceQueue(), b = g.mirrorBox, app = window.__app, ws = app.root.findByName('era3-device-workstation');
    const cv = document.createElement('canvas').getContext('2d');
    const cap = (s, w) => { cv.font = `${w} ${s}px -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif`; const mm = cv.measureText('H'); return mm.actualBoundingBoxAscent + mm.actualBoundingBoxDescent; };
    const V = app.root.getPosition().constructor, c = window.__xrComfort;
    const at = (x, z) => { const o = new V(); ws.getWorldTransform().transformPoint(new V(x, 0, z), o); return c?.physicalPoint && app.xr?.active ? c.physicalPoint(o) : o; };
    let camE = null; app.root.forEach((e) => { if (e.camera && e.enabled) camE = e; });
    const E = camE.getPosition();
    const top = at(0, -0.5), bot = at(0, 0.5);
    const monDeg = Math.acos(Math.max(-1, Math.min(1, top.clone().sub(E).normalize().dot(bot.clone().sub(E).normalize())))) * 180 / Math.PI;
    const st = camE.camera.worldToScreen(top), sb = camE.camera.worldToScreen(bot), monPx = Math.abs(sb.y - st.y) * (window.devicePixelRatio || 1);
    return { monitorDeg: +monDeg.toFixed(2), monitorStillPx: Math.round(monPx), scale: b?.scale ?? null,
      sizes: sizes.map(([s, w, what]) => { const k = cap(s, w) * (b?.scale ?? 1) / 390; return { what, size: s, capDeg: +(monDeg * k).toFixed(3), capQuestPx: +(monDeg * k * 25).toFixed(1), capStillPx: +(monPx * k).toFixed(1) }; }),
      monitorBody: { what: "the monitor's own body text (8 of 390 rows)", capDeg: +(monDeg * 8 / 390).toFixed(3), capQuestPx: +(monDeg * 8 / 390 * 25).toFixed(1), capStillPx: +(monPx * 8 / 390).toFixed(1) } };
  }, [[...new Map(pv.lines.map((l) => [l.size + ':' + l.weight, [l.size, l.weight, l.role]])).values()]]);
  report.letters = letters;
  check('3', 'letter heights from the seat (cap height; degrees, ≈ px at a Quest 3 lens centre, px in this still)', null, letters);
  const smallest = Math.min(...letters.sizes.map((x) => x.capDeg));
  check('3', 'its smallest letters are at least the monitor\'s own body text from the seat', smallest >= letters.monitorBody.capDeg - 0.005, `${smallest}° vs ${letters.monitorBody.capDeg}°`);
} else {
  check('3', 'the preview\'s lines (none: no preview on this build)', false);
}
await shot('10', 'malta-preview');
// nothing held back, and the preview is not reading: Bea's news lands meanwhile, the last message's reading time does not count here
const n0 = p.newsN;
await ff(page, 40);
p = await phoneState();
check('3', 'the news goes on landing while the preview is open (nothing held back)', p.newsN > n0 || p.newsN === 5, `newsN ${n0} → ${p.newsN}`);
check('3', 'the preview does not count as reading Bea\'s last message (no kit while it is open)', p.screen !== 'article' || (p.stage === 'news' && !p.platform.kitPopin), `${p.stage} · kit ${p.platform.kitPopin}`);
check('3', 'no group banner over the preview while it is open', p.screen !== 'article' || (!p.banner && !p.veil), JSON.stringify(p.banner));
await shot('11', 'preview-while-news-lands');
if (p.screen === 'article') await tryPress('mirror:back');
await ff(page, 0.2);
p = await phoneState();
check('3', 'Back → the group', p.screen === 'group', p.screen);
{ const s0 = before.mt?.slots?.n1, s1 = p.mt?.slots?.n1;
  check('3b', 'Bea\'s card cut at the foot before her tap (her place, one line up): the case of frame 12', !!s0 && !(s0.y1 <= (before.mt?.vBottom ?? 0) + 0.5), { slot: s0, list: [before.mt?.vTop, before.mt?.vBottom] });
  check('3b', 'back from the preview, the card she tapped stands whole in view, its foot above the ▼ pill', wholeIn(p, 'n1') && !!p.mt?.latest, { slot: s1, list: [p.mt?.vTop, p.mt?.vBottom], pill: p.mt?.latest, unseen: p.view?.unseen });
  check('3', 'where she was: her place kept (hers, what landed counted below her), shifted only as far as the card needs', !!p.view?.userScrolled && !!s0 && !!s1 && Math.abs(s1.y0 - s0.y0) <= s1.y1 - s1.y0,
    { shift: s0 && s1 ? s0.y0 - s1.y0 : null, slotHeight: s1 ? s1.y1 - s1.y0 : null, unseen: p.view?.unseen }); }
noLone('3b', 'frame 12, back from Bea\'s preview', p);
await shot('12', 'back-in-group');
await q(() => window.__graceQueue().phone.pressControl('scroll-down'));
for (let i = 0; i < 40 && !(await e3(page)).kitPopin; i++) await ff(page, 1);
check('3', 'back in the group, the last message read: the kit pops in (the preview held nothing back)', (await e3(page)).kitPopin);
// the removal: the kit, Back to today, the group's notification, the review; the card tapped while the review is under way
await playTo(page, view, (s) => s.page === 'kit', { log: say, limit: 40 });
await tryPress('vera-kit-approve'); await tryPress('vera-kit-close'); await ff(page, 0.5);
await tryPress('mirror:evening-banner', 'mirror:lock-notice'); await ff(page, 0.3);
p = await phoneState();
check('3', 'the review runs in the group', p.stage === 'takeover', p.stage);
const removed0 = p.removed.length;
// the review takes the card in hand first (its outline): her tap then, with the platform's hand on it
for (let i = 0; i < 80 && (await phoneState()).reviewing?.key !== 'n1'; i++) await ff(page, 0.1);
check('3', 'the review has Bea\'s card in its hand (outlined), the card brought into view', (await phoneState()).reviewing?.key === 'n1', JSON.stringify((await phoneState()).reviewing));
const opened2 = await tryPress('mirror:malta-open');
p = await phoneState();
check('3', 'during the removal her tap still opens the preview (the card not yet taken)', !!opened2 && p.screen === 'article', p.screen);
let reached = false;
for (let i = 0; i < 120 && !reached; i++) { await ff(page, 0.5); const r = await phoneState(); reached = r.removed.includes('n1') || (r.reviewing?.key === 'n1' && r.reviewing.phase === 'grey'); }
p = await phoneState();
check('3', 'the removal pauses nothing: it reaches the card (greys or folds it) while the preview is open', reached, `removed ${removed0} → ${p.removed.length} (${p.removed.join(',')}) · in hand ${JSON.stringify(p.reviewing)}`);
check('3', 'the preview stays on her glass, readable, until she goes Back', p.screen === 'article' && !!p.preview && p.preview.dropped === 0 && !p.banner && !p.veil, `${p.screen} · banner ${JSON.stringify(p.banner)}`);
await shot('13', 'preview-as-removal-reaches-card');
for (let i = 0; i < 20 && !(await phoneState()).removed.includes('n1'); i++) await ff(page, 0.5);
if ((await phoneState()).screen === 'article') await tryPress('mirror:back');
await ff(page, 0.3);
p = await phoneState();
check('3', 'Back → the group, the card removed like the others', p.screen === 'group' && p.removed.includes('n1'), `${p.screen} · ${p.removed.join(',')}`);
check('3b', 'the removal case: no reveal for a removed card; every line of the message in the review\'s hand whole in view (the review\'s own hold, S426/S429b)', !p.reviewing || (p.mt?.whole ?? []).includes(p.reviewing.key), { hand: p.reviewing, whole: p.mt?.whole, slot: p.reviewing ? p.mt?.slots?.[p.reviewing.key] : null, list: [p.mt?.vTop, p.mt?.vBottom] });
check('3', 'the removed card is no longer a press', !(await live()).has('mirror:malta-open'));
// the frame: once the review has moved on to Bea's next message, the thread shows the card folded among the others
for (let i = 0; i < 60 && !['n2', 'n3'].includes((await phoneState()).reviewing?.key); i++) await ff(page, 0.25);
noLone('3b', 'frame 14, the card removed', await phoneState());
await shot('14', 'back-card-removed');
// ── 4. every Malta card (⚑ S439, UiB job 41 A1) ──────────────────────────────────────────────────────────────────────────────────
const cardIds = async () => [...(await live())].filter((id) => id.startsWith('mirror:malta-open'));
for (let i = 0; i < 400 && (await phoneState()).cascadeN < 1; i++) await ff(page, 0.1);
p = await phoneState();
check('4', 'the forwards begin (Susan\'s card, c0, has landed)', p.cascadeN >= 1, `cascadeN ${p.cascadeN}`);
check('4', 'no preview opened by itself (the phone on the group)', p.screen === 'group' && !p.previewOf, `${p.screen} · ${p.previewOf}`);
let ids = await cardIds();
check('4', 'Susan\'s forward is a press, as Bea\'s card was', ids.includes('mirror:malta-open:c0'), ids.join(',') || 'none');
const mon0 = p.platform;
const tapC0 = ids.includes('mirror:malta-open:c0') ? await tryPress('mirror:malta-open:c0') : null;
p = await phoneState();
check('4', 'her tap on it opens the preview, in the phone', !!tapC0 && p.screen === 'article' && p.previewOf === 'c0', `${p.screen} · ${p.previewOf}`);
check('4', 'nothing opens on the monitor', JSON.stringify(p.platform) === JSON.stringify(mon0), { before: mon0, after: p.platform });
{ const nb = p.preview ? noBand(p.preview) : { ok: false, worst: null };
  check('4', `the preview shows the tapped card's own headline ("${LINKS.link.headline}"); the masthead, fact line and lines on the law as Bea's; every line whole, no blank band`,
    !!p.preview && p.preview.dropped === 0 && headOf(p.preview) === LINKS.link.headline && sameRest(p.preview) && nb.ok, p.preview ? { headline: headOf(p.preview), lines: p.preview.lines.map((l) => l.t), worstGap: nb.worst } : null); }
await shot('15', 'forward-preview');
let reachedC0 = false;
for (let i = 0; i < 240 && !reachedC0; i++) { await ff(page, 0.25); const r = await phoneState(); reachedC0 = r.removed.includes('c0') || (r.reviewing?.key === 'c0' && r.reviewing.phase === 'grey'); }
p = await phoneState();
check('4', 'the review reaches Susan\'s card while its preview is open; the preview stays, readable, until her Back',
  reachedC0 && p.screen === 'article' && p.previewOf === 'c0' && !!p.preview && p.preview.dropped === 0 && !p.banner && !p.veil, `${p.screen} · ${p.previewOf} · removed ${p.removed.join(',')} · hand ${JSON.stringify(p.reviewing)}`);
await shot('16', 'forward-preview-as-removal-reaches-it');
for (let i = 0; i < 40 && !(await phoneState()).removed.includes('c0'); i++) await ff(page, 0.25);
if (FORWARD_CASCADE) {
  // the run's case: her forward pressed while the forwards run (he pressed it at 10:28:32, as the third forward had landed)
  for (let i = 0; i < 200 && (await phoneState()).cascadeN < 3; i++) await ff(page, 0.1);
}
if ((await phoneState()).screen === 'article') await tryPress('mirror:back');
await ff(page, 0.3);
p = await phoneState();
noLone('4', 'back from Susan\'s card\'s preview', await phoneState());
check('4', 'Back → the group; Susan\'s card "Removed by GracePlatform" like the others, and no longer a press', p.screen === 'group' && p.removed.includes('c0') && !(await live()).has('mirror:malta-open:c0'),
  `${p.screen} · removed ${p.removed.join(',')}`);
if (FORWARD_CASCADE) {
  const fw = await tryPress('mirror:forward-link');
  p = await phoneState();
  check('5f', 'her forward, pressed while the forwards run (as at 10:28:32): it lands among theirs', !!fw && p.forwarded === true && p.stage === 'takeover', `${p.stage} · forwarded ${p.forwarded} · cascadeN ${p.cascadeN}`);
}
// ── 5. the end (⚑ S439, UiB job 41 B8) ──────────────────────────────────────────────────────────────────────────────────────────────
for (let i = 0; i < 400 && (await phoneState()).stage !== 'after'; i++) await ff(page, 0.25);
p = await phoneState();
check('3', 'the review still ends: "Review could not keep up."', p.stage === 'after', p.stage);
check('4', 'still no preview opened by itself (the phone on the group)', p.screen === 'group' && !p.previewOf, `${p.screen} · ${p.previewOf}`);
const onScreen = (id) => q((id) => {
  const g = window.__graceQueue(), r = g.rects.find((x) => x.id === id);
  if (!r) return null;
  const app = window.__app, ws = app.root.findByName('era3-device-workstation');
  let cam = null; app.root.forEach((e) => { if (!cam && e.camera && e.enabled && e.name === 'camera') cam = e; }); if (!cam) app.root.forEach((e) => { if (!cam && e.camera && e.enabled) cam = e; });
  const V = app.root.getPosition().constructor, el = app.graphicsDevice.canvas, W = el.clientWidth, H = el.clientHeight;
  const pt = (x, y) => { const o = new V(); ws.getWorldTransform().transformPoint(new V(x / 676 - 0.5, 0, y / 390 - 0.5), o); const sp = cam.camera.worldToScreen(o); return { x: +sp.x.toFixed(1), y: +sp.y.toFixed(1), z: +sp.z.toFixed(3) }; };
  const c = [pt(r.x, r.y), pt(r.x + r.w, r.y), pt(r.x + r.w, r.y + r.h), pt(r.x, r.y + r.h)];
  const b = g.mirrorBox;
  return { canvas: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h), bottom: Math.round(r.y + r.h) }, phoneBottom: b ? Math.round(b.y + 310 * b.scale) : null, windowBottom: 390 - 30, taskbarTop: 390 - 28,
    corners: c, view: [W, H], inView: c.every((q2) => q2.z > 0 && q2.x >= 0 && q2.x <= W && q2.y >= 0 && q2.y <= H), windowBottomOnScreen: pt(r.x + r.w / 2, 360) };
}, id);
if (!FORWARD_CASCADE) {
  const chip = await onScreen('mirror:forward-link');
  report.forwardChip = chip;
  check('5', '"↪ Forward the link" is offered at the end, a press in the Handset Window', !!chip, chip ? chip.canvas : (await cardIds()).join(','));
  check('5', 'whole inside the Handset Window: above the phone\'s foot, the window\'s lower edge and the taskbar (canvas rows)', !!chip && chip.canvas.y >= 27 && chip.canvas.bottom <= (chip.phoneBottom ?? 357) && chip.canvas.bottom < chip.windowBottom && chip.canvas.bottom < chip.taskbarTop,
    chip ? { chip: chip.canvas, phoneBottom: chip.phoneBottom, windowBottom: chip.windowBottom, taskbarTop: chip.taskbarTop } : null);
  check('5', 'whole in this look\'s view (its four corners on the screen, above the window\'s lower edge there)', !!chip && chip.inView && Math.max(...chip.corners.map((c) => c.y)) < chip.windowBottomOnScreen.y,
    chip ? { corners: chip.corners, windowBottomOnScreen: chip.windowBottomOnScreen, view: chip.view } : null);
  noLone('5', 'frame 17, the end', await phoneState());
  await shot('17', 'end-forward-link');
  // the forwards still up at the end (Deirdre's, Aoife's, Bea's): each brought into view by ▲ (her presses), tapped, Back
  for (const key of ['c10', 'c7', 'c3']) {
    const id = `mirror:malta-open:${key}`;
    for (let i = 0; i < 14 && !(await live()).has(id); i++) {
      if ((await live()).has('mirror:scroll-up')) await tryPress('mirror:scroll-up'); else await q(() => window.__graceQueue().phone.scrollLines(-2));
      await ff(page, 0.2);
    }
    const st0 = await phoneState();
    const tapped = (await live()).has(id) ? await tryPress(id) : null;
    const st1 = await phoneState();
    check('4', `${key}: her tap on the forward opens the preview`, !!tapped && st1.screen === 'article' && st1.previewOf === key && JSON.stringify(st1.platform) === JSON.stringify(st0.platform), `${st1.screen} · ${st1.previewOf}`);
    if (st1.preview) { const nb = noBand(st1.preview);
      check('4', `${key}: its preview shows that card's own headline ("${LINKS.link.headline}"), the masthead, fact line and lines on the law as Bea's, every line whole, no blank band`,
        headOf(st1.preview) === LINKS.link.headline && sameRest(st1.preview) && st1.preview.dropped === 0 && nb.ok, { headline: headOf(st1.preview), worstGap: nb.worst, dropped: st1.preview.dropped }); }
    if (key === 'c7') await shot('18', 'end-forward-preview');
    if (st1.screen === 'article') await tryPress('mirror:back');
    await ff(page, 0.2);
    const st2 = await phoneState();
    check('4', `${key}: Back → the group, that card whole in view (its foot above the ▼ pill when one shows)`, st2.screen === 'group' && wholeIn(st2, key), { slot: st2.mt?.slots?.[key], list: [st2.mt?.vTop, st2.mt?.vBottom], pill: st2.mt?.latest });
    noLone('4', `${key}, back from its preview`, st2);
  }
  noLone('4', 'frame 19, back from a forward\'s preview', await phoneState());
  await shot('19', 'back-from-a-forward');
  await ff(page, 30);
  p = await phoneState();
  check('4', 'thirty seconds on: nothing opened by itself, and the end still waits for her', p.screen === 'group' && !p.previewOf && !p.end, `${p.screen} · ${p.previewOf} · end ${p.end}`);
  await tryPress('mirror:back'); await ff(page, 3);
  check('3', 'closing the group brings the update (2016 still ends)', (await e3(page)).update);
} else {
  check('5f', 'at the end her one act is spent: no "↪ Forward the link" (her forward is in the thread)', !(await live()).has('mirror:forward-link') && p.forwarded === true, `forwarded ${p.forwarded}`);
  const end0 = p.end;
  noLone('5f', 'frame 17, the end after her early forward', p);
  await shot('17', 'end-after-cascade-forward');
  let t = 0;
  for (; t < 30 && !(await phoneState()).end; t += 0.5) await ff(page, 0.5);
  p = await phoneState();
  check('5f', 'her forward answers the end once "Review could not keep up." has had its reading time (about 4 s): no other press', end0 === null && p.end === 'forward' && t >= 3 && t <= 8, `end at the line: ${end0}; then ${p.end} after ${t} s on her glass`);
  await ff(page, 3);
  check('5f', 'the update follows (2016 ends) with the group still open', (await e3(page)).update, `screen ${(await phoneState()).screen}`);
  await shot('18', 'update-after-cascade-forward');
}

report.errors = errors;
check('-', 'console: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
const fails = report.checks.filter((x) => x.ok === false).length, passes = report.checks.filter((x) => x.ok === true).length;
report.pass = fails === 0; report.counts = { pass: passes, fail: fails };
fs.writeFileSync(path.join(OUT, `report_${MODE}${FORWARD_CASCADE ? '_fwdcascade' : ''}.json`), JSON.stringify(report, null, 1));
console.log(`S434 PROBE (${MODE}): ${passes} PASS, ${fails} FAIL`);
await browser.close();
process.exit(0);
