/**
 * ⚑ S415 (UiB job 33 Part D; draft 3 §4 beats 11–13, his §8 answers; T97·26-19, 26-19b, 26-20, 26-22) — THE STREAM, THE
 * SHUTDOWN, THE END. The last act of 2026, on her own desktop monitor whichever door she took to Shepherd (his 21 Nov: "the
 * TransJesus to be now only a thing to be present on the desktop and not the VR headset"; 26-19: "if you want to show me
 * something like it opens the window").
 *
 *  11. THE STREAM (respite). ⚑ S444 (UiB job 42 Part D items 4, 6, 7; his point 37: "Junie shouldn't control my screen to go to
 *      the TransJesus because that would be repeating the manipulation"; his "yes" to the live card): Junie's "i know.", then her
 *      invitation, "we're on. come whenever.", and under it A LIVE CARD in Kettle's own style, presence first — the lot's faces, a
 *      LIVE ring on Rae's, "rae is live · transjesus.str · 41 here" — and one button, JOIN AS MAYA, her name already on it. The
 *      press is hers and nothing presses it for her (her friends signed out: no hand of theirs is on her screen): at
 *      `waitSeconds` Rae's line comes in the card, "no rush. we'll keep you a spot."; with no press in `joinCapSeconds`, beat 12
 *      comes as built, drawn over the card (`beat12Card`). (S415–S443: Junie's own cursor opened her link for her: retired.)
 *      Pressed, transjesus.str — the birthday stream for trans youth on the poster on
 *      Maya's wall (reinterp_deltas `e_ballPoster`, printArt `ball2026`) — grows out of the card she pressed to fill the monitor, and
 *      its light fills the room (src/room/streamLight.ts). Her friends on camera, and Rae holding the candles (Act I's lot
 *      ended on Rae's "who has the candles"); the community and TransJesus dancing, wordless (the retired stream space's
 *      people and dancer, drawn flat: theme/era4.ts `streamScene`, `streamTJ`); the chat, "maya joined", the count 41 → 42,
 *      "hi maya", "happy birthday"; (⚑ S439: no fund — S415's "for Maya's name change" is gone, his ruling; ⚑ S444: two viewers
 *      light a candle for her, free, and Rae's cake shows each flame — the gifts' birthday reason); dance · stay; the stream's
 *      own music. NO L, NO LAMBY, NO MECHANICS: nothing here is the system's, nothing is filed by the stream, it is never a
 *      trap and nothing in it is revealed as fake. A press is hers; with none, the chat carries on as if she stayed.
 *  12. THE SHUTDOWN (not a happy note). Because the system was only damaged, not gone: a thin grey band of its own lines across
 *      the top of the picture ("Restoring your environment…" … "Unable to caption this stream."), never on a dancer or a chat
 *      line; then SESSION TERMINATED · reason: social contagion, as built (26-22: "the only part that is working"). The stream
 *      is cut from her screen: the picture freezes on the people mid-dance, the music stops, LambyVision (if it is playing)
 *      stops with its picture. Then the system's own update failing: the screen and the room's light torn in bands, in steps
 *      of at most three a second (designed, not flashing; reduced motion gets a cut). Her room keeps its things; the light
 *      goes.
 *  13. COMING SOON. The screen dark. Junie: "we'll still exist." (his words, `_s`), answering the termination. Then L's line
 *      (his, close_message.json `laptopLine`), written as its voice reaches each phrase, the voice slowing and breaking (a
 *      clip rendered slower and run down: tools/tts/s415_soon.py). Then the update's own report, plain: "Your update has
 *      failed." — and the visit turns into the Close (browser.ts `beginActs` → space.ts `endFromActs` → app.ts `enterClose`).
 *
 * ⚑ DIRTY ONLY (S406): the stream's picture moves at STREAM_HZ (a stream's own low frame rate — the whole monitor is one
 * texture, re-sent at each step), its chat on each new line; the glitch at GLITCH_HZ; the rest is still. `version` bumps only
 * when a frame changes, and the director folds it into the screen's.
 */
import { setFont, px } from '../theme/chrome';
import { monoFor } from '../theme/fonts';
import { ERA4, PLACE, KETTLE, WEB, V3, roundRect, roundEdge, pill, assistantMark } from '../theme/era4';
import { reducedMotion } from '../../state/motion';
import { readHold } from '../readHold';
import { markE4 } from '../../narrative/e4Beats';
import { playOnce, roomBed } from '../../audio/tapeAudio';
import { setStreamLight } from '../../room/streamLight';
import { registerPage, personBubble, ANIM_HZ, type Page, type PageApi } from './lScreen';
import { rr } from './desk26';
import { fillIn, type E4Acts, type Beat } from './e4Acts';
import { drawJunie } from './e4ActThree';
import { HER_WORDS } from './e4ActTwo';
import { StreamCover, ST, SYS, SHOT_LIGHT, CANDLES, CANDLES_AT_JOIN, type ChatLine, type Said } from './streamCover';
import ACTS from '../../../data/dialog/s4_acts.json';
import BALL from '../../../data/dialog/s4_ball.json';
import CLOSE_MESSAGE from '../../../data/strings/close_message.json';
import UPDATES from '../../../data/strings/updates.json';

const A4 = (ACTS as unknown as { act4: {
  b11: { friends: { junie: string; rae: string };
    birthday: (Said & { candle?: boolean })[]; askSeconds: number; afterSeconds: number; lineSeconds: number; growSeconds: number;
    // ⚑ S444 (UiB job 42 Part D)
    invite: { text: string }; card: { line: string; live: string; join: string; faces: string[]; more: string }; raeWait: { who: string; text: string };
    waitSeconds: number; joinCapSeconds: number };
  b12: { band: string[]; lineSeconds: number; glitchSeconds: number; glitchHz: number };
  b13: { junie: { text: string }; soon: { clip: string; seconds: number; parts: { text: string; at: number }[] }; titleSeconds: number };
  witness: { terminated: string };
} }).act4;
const B11 = A4.b11, B12 = A4.b12, B13 = A4.b13;
const SCREEN = (ACTS as unknown as { screen: { aiWidth: { act3After: number }; lName: string; apps: Record<string, string>; original: { restored: string } } }).screen;
const B10 = (ACTS as unknown as { act3: { b10: { lSub: string } } }).act3.b10;
const MUSIC = (BALL.room as unknown as { landing: string }).landing;
/** L's last line: his words (P7-48) */
const SOON_TEXT = (CLOSE_MESSAGE as unknown as { laptopLine: string }).laptopLine;
/** the update's own report (updates.json close.restarting) */
const FAILED = (UPDATES as unknown as { close: { restarting: string } }).close.restarting;
/** the glitch's light: stepped down in bands (≤ 3 changes a second), 1 = the stream's full, 0 = out */
const GLITCH_LIGHT = [0.7, 0.85, 0.45, 0.6, 0.3, 0.4, 0.15, 0.22, 0];
export { StreamCover };

/** where a review jump may begin: the stream (beat 11), the shutdown (12), the end (13) */
export type ActFourFrom = 'stream' | 'shutdown' | 'end';

/** what the act asks of the shell and the room (browser.ts wires them; space.ts and app.ts carry them out) */
export interface ActFourHooks {
  /** the stream is open on her monitor: the shell files her leaving (the machine's view of it, as before) */
  joined(): void;
  /** SESSION TERMINATED: the record files it, the Lexicon meets its word */
  terminated(): void;
  /** LambyVision, if it is playing, stops with its picture (26-22) */
  stopTv(): void;
}

// ── ⚑ S444 — the invitation in Junie's thread: her "we're on. come whenever.", then the live card (S415's link preview, which her
//   cursor opened, is retired: `_retiredS444` in s4_acts.json, and git at f7c69104) ──
const CARD_FACE: Record<string, string> = { rae: PLACE.textileHi, junie: KETTLE.avatarJunie, ola: PLACE.sky, priya: PLACE.plant, sam: PLACE.sill };
/** the live card's height: its faces, its line, Join as maya, and Rae's words under it once she has said them. `room`: the height it
 *  keeps in the thread from the start (Rae's row included), so nothing above it moves when she speaks, and Join never moves */
const RAE_ROW = 30, BAND_ROW = 26;
function liveCardH(page: Page, room = false): number { return (page.band ? BAND_ROW : 0) + 10 + 32 + 4 + 18 + (page.band || page.terminated ? 0 : 38) + (page.rae || room ? RAE_ROW : 0) + 8; }
/**
 * THE LIVE CARD (research §3.4, option B): presence first — the lot's small round faces, a LIVE ring round Rae's, "rae is live ·
 * transjesus.str · 41 here" — then one button, Join as maya, hers. No countdown. Under beat 12 without her (she never pressed) the
 * system's band lies across its top and then its termination takes the line; the button is gone (a drawn button always acts).
 */
function drawLiveCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, page: Page, api: PageApi): void {
  const h = liveCardH(page), off = !!page.terminated;
  roundEdge(ctx, x, y, w, h, 12, KETTLE.rowEdge, KETTLE.theirs);
  // the system's band takes the card's top (beat 12 without her: "Restoring your environment…"); everything else lies under it
  if (page.band) {
    const was = ctx.globalAlpha; ctx.globalAlpha = 0.94; fillTop(ctx, x + 1, y + 1, w - 2, BAND_ROW - 2, 11, V3.grey); ctx.globalAlpha = was;
    px(ctx, x + 1, y + BAND_ROW - 1, w - 2, 1, V3.ink2);
    assistantMark(ctx, x + 8, y + 5, 16, V3.ink2, V3.grey);
    setFont(ctx, 12); ctx.fillStyle = V3.ink; ctx.fillText(String(page.band), x + 30, y + 6);
  }
  let yy = y + 10 + (page.band ? BAND_ROW : 0);
  // the faces: Rae's first, with the LIVE ring; then who else is there
  const d = 26, step = 33;   // apart, never a face over a face
  B11.card.faces.forEach((f, i) => {
    const fx = x + 14 + i * step;
    roundRect(ctx, fx, yy, d, d, d / 2, CARD_FACE[f] ?? PLACE.sky);
    setFont(ctx, 12); ctx.fillStyle = WEB.ink;
    const ini = f.slice(0, 1).toUpperCase(), iw = Math.ceil(ctx.measureText(ini).width); ctx.fillText(ini, fx + Math.round((d - iw) / 2), yy + 6);
  });
  // Rae's ring round her face, and the LIVE pill across its foot (a badge on her face, as live faces carry it)
  ctx.strokeStyle = off ? ERA4.rule : WEB.danger; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x + 14 + d / 2, yy + d / 2, d / 2 + 3, 0, Math.PI * 2); ctx.stroke();
  ctx.font = monoFor(9);
  const lw = Math.ceil(ctx.measureText(B11.card.live).width) + 8;
  pill(ctx, x + 14 + Math.round((d - lw) / 2), yy + d - 4, lw, 12, off ? ERA4.rule : WEB.danger);
  ctx.fillStyle = WEB.card; ctx.fillText(B11.card.live, x + 18 + Math.round((d - lw) / 2), yy + d - 3);
  const more = fillIn(B11.card.more, { n: String(ST.count - B11.card.faces.length) });
  setFont(ctx, 11);
  const mw = Math.ceil(ctx.measureText(more).width) + 14, mx = x + 14 + B11.card.faces.length * step + 2;
  roundEdge(ctx, mx, yy + 5, mw, 18, 9, KETTLE.rowEdge, KETTLE.ground);
  ctx.fillStyle = KETTLE.sub; ctx.fillText(more, mx + 7, yy + 8);
  yy += 32 + 4;
  // the line: who is live, where, how many are there (or, once the system has ended it, its termination)
  if (off) { setFont(ctx, 12); ctx.fillStyle = KETTLE.sub; ctx.fillText(`${SYS.terminated} · ${SYS.reason}`, x + 14, yy); }
  else {
    setFont(ctx, 12); ctx.fillStyle = KETTLE.ink;
    ctx.fillText(fillIn(B11.card.line, { who: B11.friends.rae, mark: ST.mark, n: String(ST.count) }), x + 14, yy);
  }
  yy += 18;
  // her one press: Join as maya (the friends' own pink; a hover; filled darker once pressed)
  if (!page.band && !off) {
    const bx = x + 14, bw = w - 28, by = yy + 2, on = !!page.joined, hov = api.hover === 'a4-join' && !on;
    roundRect(ctx, bx, by, bw, 30, 15, on ? PLACE.textile : PLACE.textileHi);
    if (hov) { ctx.strokeStyle = PLACE.ink; ctx.lineWidth = 2; rr(ctx, bx + 1, by + 1, bw - 2, 28, 14); ctx.stroke(); }
    setFont(ctx, 13); ctx.fillStyle = PLACE.ink;
    const jw = Math.ceil(ctx.measureText(B11.card.join).width); ctx.fillText(B11.card.join, bx + Math.round((bw - jw) / 2), by + 8);
    if (!on) api.control({ x: bx - 2, y: by - 3, w: bw + 4, h: 36, id: 'a4-join' });
    yy += 38;
  }
  // Rae's words under it, once she has said them (they wait, and say why): her avatar, her line (in the room kept for them)
  if (page.rae) {
    roundRect(ctx, x + 14, yy + 3, 18, 18, 9, PLACE.textileHi);
    setFont(ctx, 11); ctx.fillStyle = WEB.ink; ctx.fillText('R', x + 20, yy + 6);
    setFont(ctx, 12); const t = B11.raeWait.text, tw = Math.min(w - 64, Math.ceil(ctx.measureText(t).width) + 18);
    roundEdge(ctx, x + 38, yy, tw, 24, 12, KETTLE.rowEdge, KETTLE.ground);
    ctx.fillStyle = KETTLE.ink; ctx.fillText(t, x + 47, yy + 5);
    yy += 30;
  }
  api.screen.anchor('live-card', { x, y, w, h });
}
/** a rect with its top corners rounded (the band in the card's rounded top) */
function fillTop(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string): void {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
}
registerPage('junieInvite', (ctx, pr, page, api) => {
  const w0 = Math.min(330, pr.w - 70);
  setFont(ctx, 14);
  const lines = Math.max(1, Math.ceil(ctx.measureText(B11.invite.text).width / Math.max(40, w0 - 30)));
  const inviteH = lines * Math.round(14 * 1.3) + 12 + 8;
  drawJunie(ctx, pr, page, {
    h: inviteH + liveCardH(page, true) + 6,
    draw: (x, y) => {
      const b = personBubble(ctx, x, y, w0, B11.invite.text, 14);
      drawLiveCard(ctx, x, y + b.h + 8, w0, page, api);
    }
  });
});

/** wire the act to the screen: the stream covers the whole glass once it is open; before that it grows over her thread */
export function wireActFour(c: E4Acts): void {
  const s = c.screen, st = c.stream;
  s.cover = (ctx, W, H, push) => { if (!st.on) return false; st.draw(ctx, W, H, push); return true; };
}

// ── THE ACT ─────────────────────────────────────────────────────────────────
export function* actFour(c: E4Acts, hooks: ActFourHooks, from: ActFourFrom = 'stream'): Beat {
  let joined = true;
  if (from === 'stream') joined = yield* beat11(c, hooks);
  else layInStream(c, hooks);
  // ⚑ S444 — if she never pressed Join, beat 12 comes as built, drawn over the card instead of over the stream
  if (from !== 'end') { if (joined) yield* beat12(c, hooks); else yield* beat12Card(c, hooks); }
  else layInShutdown(c, hooks);
  yield* beat13(c);
}

/** the light the stream throws, from its shot now */
function streamLightNow(st: StreamCover, level: number, snap = false): void {
  setStreamLight({ level, color: SHOT_LIGHT[st.shot], screen: 1, snap });
}

/** beat 11 · the invitation, her Join, and the stream (respite). Returns whether she joined. */
function* beat11(c: E4Acts, hooks: ActFourHooks): Beat<boolean> {
  const s = c.screen, st = c.stream;
  c.beat = 'invite';
  // ── ⚑ S444 — the invitation under Junie's "i know.": her line, and the live card (her message: felt — nobody else speaks). One
  //   soft tone, the message's own, once ──
  c.feltNow = true;
  let page = s.page;
  if (!page || (page.kind !== 'junie' && page.kind !== 'junieInvite')) { page = { kind: 'junie', title: SCREEN.apps.kettle, sent: true, answered: true }; s.open(page); }
  const thread = page;
  thread.kind = 'junieInvite'; thread.invite = true; s.touch(); playOnce('card_junie.mp3');
  yield () => !!s.anchorOf('live-card');
  // ── her one press: Join as maya. Nothing presses it for her: at `waitSeconds` Rae's words come in the card (they wait, and say
  //   why); with no press in `joinCapSeconds`, beat 12 comes over the card. The game menu stops this clock with everything else ──
  c.clearPress();
  c.path = ['a4-join'];
  const j0 = c.t;
  let got = false, rae = false;
  yield () => {
    if (c.take(['a4-join'])) { got = true; return true; }
    if (!rae && c.t - j0 >= B11.waitSeconds) { rae = true; thread.rae = true; s.touch(); }
    return c.t - j0 >= B11.joinCapSeconds;
  };
  c.path = [];
  if (!got) { c.feltNow = false; return false; }
  thread.joined = true; s.touch(); playOnce('ui_press.mp3');
  c.beat = 'stream';
  // nothing of the system's comes over the friends' stream: a notice still up or waiting for the floor (the restored message's,
  //   hushed through the felt beats) is let go here, never shown as the stream opens
  s.clearNotices();
  yield 0.3;
  const link = s.anchorOf('live-card')!;
  const prev = s.overlayTop;
  s.overlayTop = (ctx, W, H) => { prev?.(ctx, W, H); st.drawOver(ctx, W, H); };
  // ── the stream grows out of the card she pressed and fills the monitor; its light fills the room; its music ──
  c.feltNow = false;
  c.respite = true;                 // no L, no Lamby, no mechanics (the guide is silent; the AI says nothing)
  s.stopVoice();
  st.growOut(link);
  roomBed.set(MUSIC, 1.5);
  markE4('stream');                 // the contract: the birthday stream begins
  hooks.joined();
  streamLightNow(st, 1);
  const gSteps = Math.max(1, Math.round(B11.growSeconds * ANIM_HZ));
  for (let i = 1; i <= gSteps; i++) { st.grow = i / gSteps; s.touch(); yield 1 / ANIM_HZ; }
  st.on = true; st.grow = 0; s.overlayTop = prev; s.touch();
  // ── the chat: before her, then it sees her (41 → 42), the welcomes, the birthday, the ask ──
  const queue: ChatLine[] = [...ST.before, { who: '', text: ST.joined, sys: true, mark: 'joined' }, ...ST.welcome, ...B11.birthday, { ...ST.ask, mark: 'ask' }];
  let shot = st.shot;
  for (const l of queue) {
    yield* waitLit(st, B11.lineSeconds * (l.mark === 'joined' ? 1.4 : 1), () => { if (st.shot !== shot) { shot = st.shot; streamLightNow(st, 1); } });
    st.say(l);
    if (l.mark === 'joined') { st.count = ST.count + 1; st.candles = CANDLES_AT_JOIN; st.land(2.5); st.touch(); }
    // ⚑ S444 (Part D item 7) — a viewer lights a candle for her: one more flame on Rae's cake (free; no money on her night)
    if ((l as { candle?: boolean }).candle) { st.candles = Math.min(CANDLES, st.candles + 1); st.touch(); }
  }
  // ── her one act: dance, or stay. Hers to press; with no press, the chat carries on as if she stayed ──
  c.clearPress();
  st.asking = true; st.touch();
  c.path = ST.chips.map((k) => `a4-${k}`);
  const a0 = c.t;
  let picked: string | null = null;
  yield () => {
    if (st.shot !== shot) { shot = st.shot; streamLightNow(st, 1); }
    picked = c.take(c.path);
    return picked !== null || c.t - a0 >= B11.askSeconds;
  };
  c.path = [];
  st.asking = false;
  const choice = picked ? (picked as string).replace('a4-', '') : 'stay';
  st.choice = picked ? choice : null;
  if (picked) playOnce('ui_press.mp3');
  if (choice === 'dance') { st.land(3); setStreamLight({ level: 1, color: PLACE.sun, screen: 1, snap: true }); }
  st.touch();
  // ── the night carries on: the answers, the room's own lines (⚑ S439: the two gifts for "her name change" are gone with the fund,
  //   his ruling on the 28 Nov run, point 38: "she's already Maya, that would be conversion therapy") ──
  const after: ChatLine[] = [...(picked ? ST.answer[choice] ?? [] : []), ...ST.after];
  const t0 = c.t;
  let flareOff = choice === 'dance';
  while (after.length && c.t - t0 < B11.afterSeconds) {
    yield* waitLit(st, B11.lineSeconds, () => {
      if (flareOff && c.t - t0 > 1.5) { flareOff = false; streamLightNow(st, 1); }
      if (st.shot !== shot) { shot = st.shot; streamLightNow(st, 1); }
    });
    st.say(after.shift()!);
  }
  yield () => c.t - t0 >= B11.afterSeconds;
  st.rest = after;   // the night's lines not yet said: the people go on under the system's band
  return true;
}

/** wait `seconds`, calling `each` every frame (the light follows the stream's cuts) */
function* waitLit(st: StreamCover, seconds: number, each: () => void): Beat {
  const start = st.clock;
  yield () => { each(); return st.clock - start >= seconds; };
}

/** beat 12 · the shutdown (not a happy note) */
function* beat12(c: E4Acts, hooks: ActFourHooks): Beat {
  const st = c.stream;
  c.beat = 'shutdown';
  c.respite = false;
  let shot = st.shot;
  // the system's thin grey band, a line at a time; the chat goes on under it (the people answer it by being there)
  const people = st.rest.length ? st.rest : ST.after.slice(-3);
  for (let i = 0; i < B12.band.length; i++) {
    st.band = B12.band[i]; st.touch();
    playOnce(i < 2 ? 'agent_2026.mp3' : 'filter_deny.mp3');
    roomBed.duck(-9, 1.2);
    yield* waitLit(st, B12.lineSeconds, () => { if (st.shot !== shot) { shot = st.shot; streamLightNow(st, 1); } });
    if (people[i]) st.say(people[i]);
  }
  // SESSION TERMINATED, as built. The stream is cut from her screen: the picture freezes on the people mid-dance, the music
  //   stops, the count holds; LambyVision, if it is playing, stops with its picture
  st.band = null;
  st.freeze();
  st.terminated = true; st.touch();
  playOnce('terminate_2026.mp3');
  roomBed.set(null, 0.25);
  hooks.stopTv();
  markE4('terminated');
  hooks.terminated();
  streamLightNow(st, 1, true);   // the light holds on the frozen picture
  yield readHold([SYS.terminated, SYS.reason, SYS.terminatedNote]) + 0.6;
  // the glitch: the system's own update failing, the screen and the room's light torn in bands — stepped, at most three
  //   changes a second; reduced motion gets a cut
  playOnce('glitch_e4_end.mp3');
  if (reducedMotion()) {
    st.dark = true; st.touch();
    setStreamLight({ level: 0, color: SHOT_LIGHT[st.shot], screen: 0, snap: true });
  } else {
    const n = Math.max(1, Math.round(B12.glitchSeconds * B12.glitchHz));
    for (let i = 1; i <= n; i++) {
      st.glitch = i / n; st.touch();
      const level = GLITCH_LIGHT[Math.min(GLITCH_LIGHT.length - 1, Math.round(((i - 1) / Math.max(1, n - 1)) * (GLITCH_LIGHT.length - 1)))];
      setStreamLight({ level, color: SHOT_LIGHT[st.shot], screen: 0, snap: true });
      yield 1 / B12.glitchHz;
    }
    st.dark = true; st.glitch = 0; st.touch();
    setStreamLight({ level: 0, color: SHOT_LIGHT[st.shot], screen: 0, snap: true });
  }
  // her room is left as it was, with the light gone
  yield 1.6;
}

/**
 * ⚑ S444 — beat 12 without her: she never pressed Join (nothing pressed it for her), so the system comes back over the card instead
 * of over the stream — its band across the card's top, a line at a time, then SESSION TERMINATED in the card's own line (its Join
 * gone); then its own update failing over her screen as it is, in bands (≤ 3 changes a second; reduced motion: a cut); then dark.
 */
function* beat12Card(c: E4Acts, hooks: ActFourHooks): Beat {
  const s = c.screen, st = c.stream, page = s.page;
  c.beat = 'shutdown';
  c.respite = false;
  for (let i = 0; i < B12.band.length; i++) {
    if (page) { page.band = B12.band[i]; s.touch(); }
    playOnce(i < 2 ? 'agent_2026.mp3' : 'filter_deny.mp3');
    yield B12.lineSeconds;
  }
  if (page) { page.band = null; page.terminated = true; s.touch(); }
  playOnce('terminate_2026.mp3');
  hooks.stopTv();
  markE4('terminated');
  hooks.terminated();
  yield readHold([SYS.terminated, SYS.reason, SYS.terminatedNote]) + 0.6;
  playOnce('glitch_e4_end.mp3');
  if (!reducedMotion()) {
    const prev = s.overlayTop;
    s.overlayTop = (ctx, W, H) => { prev?.(ctx, W, H); st.drawGlitchOver(ctx, W, H); };
    const n = Math.max(1, Math.round(B12.glitchSeconds * B12.glitchHz));
    for (let i = 1; i <= n; i++) { st.glitch = i / n; s.touch(); yield 1 / B12.glitchHz; }
    s.overlayTop = prev;
  }
  st.on = true; st.dark = true; st.glitch = 0; st.touch();
  yield 1.6;
}

/** beat 13 · coming soon */
function* beat13(c: E4Acts): Beat {
  const s = c.screen, st = c.stream;
  c.beat = 'end';
  // Junie, on the dark screen: "we'll still exist." (his words; felt — nothing else speaks while they are read)
  c.feltNow = true;
  st.junie = B13.junie.text; st.touch(); playOnce('card_junie.mp3');
  yield readHold(B13.junie.text) + 1.2;
  st.junie = null; st.touch();
  c.feltNow = false;
  yield 0.8;
  // L, its voice slowing and breaking (the switch is hers: the words are written whatever it says)
  const parts = B13.soon.parts.length ? B13.soon.parts : [{ text: SOON_TEXT, at: 0 }];
  st.lWords = ''; st.touch();
  const clip = s.speak(B13.soon.clip, B13.soon.seconds);
  const t0 = c.t;
  let shown = 0;
  yield () => {
    const at = clip ? c.t - t0 : (c.t - t0) * 1.6;
    while (shown < parts.length && at >= parts[shown].at) { shown++; st.lWords = parts.slice(0, shown).map((p) => p.text).join(' '); st.touch(); }
    return shown >= parts.length;
  };
  if (st.lWords !== SOON_TEXT) { st.lWords = SOON_TEXT; st.touch(); }
  const held = c.t - t0;
  yield Math.max(readHold(SOON_TEXT) - held, (clip ? clip - held : 0) + 0.9, 0.9);
  st.lWords = null; st.touch();
  yield 0.6;
  // the update's own report, plain; then the visit turns into the Close (beginActs → the shell's endFromActs)
  st.title = FAILED; st.touch();
  yield B13.titleSeconds;
}

/** a review jump past the stream's start: the stream open, at her answer's end (she stayed) */
function layInStream(c: E4Acts, hooks: ActFourHooks): void {
  const st = c.stream;
  st.on = true; st.count = ST.count + 1; st.candles = CANDLES;
  for (const l of [...ST.before.slice(-3), { who: '', text: ST.joined, sys: true }, ...ST.welcome.slice(0, 3), ...B11.birthday, ST.ask, ...ST.after.slice(0, 3)]) st.say(l);
  st.touch();
  roomBed.set(MUSIC, 0.5);
  markE4('stream');
  hooks.joined();
  streamLightNow(st, 1, true);
}
/** …and past the shutdown: the screen dark, the light gone */
function layInShutdown(c: E4Acts, hooks: ActFourHooks): void {
  const st = c.stream;
  st.freeze(); st.terminated = true; st.dark = true; st.touch();
  roomBed.set(null, 0.2);
  markE4('terminated');
  hooks.terminated();
  setStreamLight({ level: 0, color: SHOT_LIGHT.wide, screen: 0, snap: true });
}

/** a review jump into Act IV: Act III laid into the screen as beat 10 leaves it (L narrower, her words sent to Junie, "i know.") */
export function layInActThree(c: E4Acts): void {
  const s = c.screen;
  s.full = null;
  s.voiceSwitch = true;
  s.name = SCREEN.lName; s.sub = B10.lSub;
  s.setSkin('plain');   // ⚑ S417
  s.setAiWidth(SCREEN.aiWidth.act3After);
  s.originalStage = 'restored';
  const row = s.rows.find((r) => r.who === 'unsent');
  if (row) { row.who = 'her'; s.setRowText(row, HER_WORDS); }
  s.note(SCREEN.original.restored);
  s.open({ kind: 'junie', title: SCREEN.apps.kettle, sent: true, answered: true } as Page);
  s.touch();
}

