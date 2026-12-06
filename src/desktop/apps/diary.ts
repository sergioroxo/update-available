/**
 * DIARY.TXT (S1.85) — the held beat before the end, and the thematic core.
 * Opens as TWO windows (Sérgio): a "before departure" note (the system's own
 * assignment) and the DIARY.TXT notepad. The trap: the placement told you to
 * write encouragement to your future self — you write the TRUTH instead, and
 * the system flags it "dangerous" and tries to delete it. The deletion runs in
 * two steps (flag + wait, then a slow erase) and FAILS near the end: the screen
 * freezes and splits (the OS canvas glitch), the truth reasserts in green, and
 * it jumps STRAIGHT into the update ritual — no quiet captions. This is the
 * person's glitch (glitch doctrine: the system cannot overwrite a person). Soft
 * glitch only. Wording in data/dialog/s1_end.json.
 */
import { ERA1 } from '../theme/era1';
import * as ui from '../theme/chrome';
import { withFace } from '../theme/fonts';
import { ledger } from '../../state/ledger';
import end from '../../../data/dialog/s1_end.json';
import pauseCopy from '../../../data/strings/pauses.json';
import { playOnce, stopClip } from '../../audio/tapeAudio';

type DiaryPhase = 'prompt' | 'writing' | 'committed' | 'flagged' | 'deleting' | 'resist' | 'reassert' | 'breakout';

const TYPE_CPS = 13;          // they write it slowly; it costs something
const READ_HOLD = 4.5;        // hold the written line so it can be read
const FLAG_WAIT = 2.2;        // the flag appears and sits, before deletion
const DELETE_SECONDS = 5.5;   // erase speed — a slow erase you watch
const REASSERT_SECONDS = 1.1; // the truth surges back faster than it was erased
// B2: the deletion is a two-round TUG-OF-WAR the player drives. The system erases
// toward a target, STALLS (it can't finish), and the player presses to keep the
// truth — it surges back; the system tries AGAIN, weaker; a second press wins it
// for good (green). The system cannot overwrite a person — and the player's own
// hand is on the moment it fails. (glitch doctrine, Era-1 = its first instance.)
const ERASE_1 = 0.62;         // attempt 1 stalls here
const REASSERT_LOW = 0.14;    // how far the truth surges back when you first hold it
const ERASE_2 = 0.40;         // attempt 2 — the system gets LESS far (it's losing)
const BREAKOUT_HOLD = 3.0;    // the split holds, then jumps into the update

const NOTE = { x: 128, y: 26, w: 366, h: 70 };
// R28-0c (item 8): h was 178 — the 'resist' footer draws TWO lines
// ("Removal stalled…"/held + "(press to keep it)") plus a progress bar below
// the wrapped entry text, and the second line's baseline (c.y + c.h - 12)
// sat close enough to the window's own bottom bevel to clip on-screen (his
// screenshot). +18px gives both lines and the bar clearance inside the frame.
const PAD = { x: 108, y: 104, w: 384, h: 196 };

export class DiaryApp {
  open = true;
  dirty = true;
  arrivalLine: string | null = null;
  /** fires when the deletion fails — triggers the screen split (person's glitch) */
  onBreakout?: () => void;
  /** fires after the breakout beat — the update ritual begins */
  onDone?: () => void;
  /**
   * ⚑ S398 (UiB job 29 A3) — ONE HIT AREA, THE ONE IT DRAWS. The diary took any press on the screen and published no rect,
   * so nothing could aim at it (the walk swept for it, and called it a surface that owns no hit rects) and nothing could
   * check where its press was. It now publishes the notepad's own window — `PAD`, the same rectangle `drawNotepad` frames
   * — while it is asking for the hand (the blank page; the stalled erase; the held split once it may go on), and nothing
   * while the system has the moment. A press anywhere on the screen still reaches it, as before: the beat is the hand
   * on the moment, and a hand that misses the window is not refused.
   */
  hits: { x: number; y: number; w: number; h: number; id: string }[] = [];

  private phase: DiaryPhase = 'prompt';
  private shown = 0;
  private readT = 0;
  private flagT = 0;
  private erase = 0;
  private eraseTarget = ERASE_1;  // how far the current delete attempt may get
  private attempts = 0;           // how many times the player has held the truth
  private breakT = 0;
  private doneFired = false;
  /** ⚑ S362 / H36 — the tape jingle under the collapse; it slows as the screen splits (see update) */
  private breakSong: HTMLAudioElement | null = null;

  update(dt: number): void {
    if (this.phase === 'writing') {
      const before = Math.floor(this.shown);
      this.shown += TYPE_CPS * dt;
      // (S155 gave this a key per character; S159 took it away — Sérgio: "the keyboard sound, just
      //  remove it, or go find one from android". The flag and the erase stay.)
      void before;
      this.dirty = true;
      if (this.shown >= end.diary.entry.length) {
        this.shown = end.diary.entry.length;
        this.phase = 'committed';
        if (!ledger.records.includes('diary-committed')) ledger.records.push('diary-committed');
      }
    } else if (this.phase === 'committed') {
      this.readT += dt;
      this.dirty = true;
      if (this.readT >= READ_HOLD) { this.phase = 'flagged'; playOnce('diary_flag.mp3'); }   // S155: the system noticing
    } else if (this.phase === 'flagged') {
      this.flagT += dt;
      this.dirty = true;
      if (this.flagT >= FLAG_WAIT) { this.phase = 'deleting'; playOnce('diary_erase.mp3'); }   // S155: the erase, heard
    } else if (this.phase === 'deleting') {
      // the system erases toward this attempt's target, then STALLS (can't finish)
      this.erase += dt / DELETE_SECONDS;
      this.dirty = true;
      if (this.erase >= this.eraseTarget) { this.erase = this.eraseTarget; this.phase = 'resist'; }
    } else if (this.phase === 'reassert') {
      // the truth you held surges back, then the system steels itself for round 2
      this.erase -= dt / REASSERT_SECONDS;
      this.dirty = true;
      if (this.erase <= REASSERT_LOW) { this.erase = REASSERT_LOW; this.eraseTarget = ERASE_2; this.phase = 'deleting'; playOnce('diary_erase.mp3'); }
    } else if (this.phase === 'breakout') {
      // it won for good: the words flood fully back (green), the split holds, then the update
      if (this.erase > 0) this.erase = Math.max(0, this.erase - dt / REASSERT_SECONDS);
      this.breakT += dt;
      // ⚑ S362 / H36 — the tape dies slowly: 1.0 → 0.55 over the hold and the first moments of the update
      if (this.breakSong) {
        this.breakSong.playbackRate = Math.max(0.55, 1 - this.breakT * 0.12);
        this.breakSong.volume = Math.max(0, Math.min(1, 1 - (this.breakT - 3) / 7));   // …and it fades out, as the old broken jingle died (relative level: the mixer keeps its baseline)
      }
      this.dirty = true;
    }
    // 'resist' has no timer — it waits for the player's hand (press())
  }

  /**
   * ⚑ S407 (UiB job 32, 97-14; his headset 20 Nov, 21:42:52: "the Lamby song should stop after the cascade, so it's not too
   * much, like we don't need to hear the full on song") — the collapse's tape went on at full level to its end: the slow
   * death above runs in `update`, and nothing calls `update` once the diary has shut (os.ts drops it on `onDone`), so the
   * song was left wherever it stood at the press. os.ts now hands the song on and calls this each frame: the same slowing
   * and fade carry on under the cascade; `hurry` (the pile is gone: the notice, Remind me later, I Agree) takes what is
   * left out within 1.5 s. Returns false once the song has stopped.
   */
  fadeSong(dt: number, hurry: boolean): boolean {
    const s = this.breakSong;
    if (!s) return false;
    this.breakT += dt;
    s.playbackRate = Math.max(0.55, 1 - this.breakT * 0.12);
    const slow = Math.max(0, Math.min(1, 1 - (this.breakT - 3) / 7));
    s.volume = Math.min(slow, hurry ? Math.max(0, s.volume - dt / 1.5) : s.volume);
    if (s.volume <= 0.001 || s.ended) { stopClip(s); this.breakSong = null; return false; }
    return true;
  }

  /** press: phase 'prompt' commits the line; phase 'resist' HOLDS the truth against
   *  the erase — the reassertion is the player's own act (B2). */
  press(): void {
    if (this.phase === 'prompt') {
      this.phase = 'writing'; this.shown = 0; this.dirty = true;
    } else if (this.phase === 'breakout' && this.breakT >= BREAKOUT_HOLD && !this.doneFired) {
      this.doneFired = true; this.open = false; this.onDone?.();
    } else if (this.phase === 'resist') {
      this.attempts++;
      this.dirty = true;
      if (this.attempts >= 2) {
        // second hold: the deletion fails for good — the person's glitch
        this.phase = 'breakout'; this.breakT = 0;
        playOnce('glitch_e2.mp3');   // S141: the words flood back — the era's collapse, heard
        // ⚑ S362 / H36 (his headset, 10 Nov, 20:41: "The Lamby song plays here in 1997 … the 2003 startup song"; "a song
        //   from one of the tapes") — S324 put 2003's own jingle (chase_the_clouds_broken) under the 1997 collapse. 1997
        //   owns no Lamby song: what breaks here is Daniel's tape B, the broadcast jingle (discover_the_new_you_tape97_radio),
        //   dragged down in pitch and speed as the split holds (update(), below). 2003's own uses of the jingle stay.
        this.breakSong = playOnce('discover_the_new_you_tape97_radio.mp3');
        if (this.breakSong) this.breakSong.preservesPitch = false;
        if (!ledger.records.includes('deletion-failed')) ledger.records.push('deletion-failed');
        this.onBreakout?.();   // the screen split fires as the truth wins
      } else {
        this.phase = 'reassert';   // it surges back; the system will try once more
      }
    }
  }

  private blink(): boolean { return Math.floor(Date.now() / 450) % 2 === 0; }

  /** the press, with where it landed: the published window, or (as always) anywhere else on the screen */
  handleClick(_x: number, _y: number): void { this.press(); }

  /** asking for the hand right now */
  private get asking(): boolean {
    return this.phase === 'prompt' || this.phase === 'resist' || (this.phase === 'breakout' && this.breakT >= BREAKOUT_HOLD && !this.doneFired);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    this.hits = this.asking ? [{ x: PAD.x, y: PAD.y, w: PAD.w, h: PAD.h, id: 'diary-press' }] : [];
    // the "before departure" note — its own window, while you write (Sérgio)
    if (this.phase === 'prompt' || this.phase === 'writing' || this.phase === 'committed') {
      this.drawNote(ctx);
    }
    this.drawNotepad(ctx);
    // ⚑ S358 / H06 (his headset, 10 Nov, and 8 Nov item 17: "it still says the entry continues by itself") — the line
    //   was removed in S333 (T19) and came back with the cx3a bug pass; it is gone again: the typing says it alone.
  }

  private drawNote(ctx: CanvasRenderingContext2D): void {
    const n = ui.windowFrame(ctx, NOTE.x, this.arrivalLine ? 12 : NOTE.y, NOTE.w,
      this.arrivalLine ? 84 : NOTE.h, this.arrivalLine ? pauseCopy.returnCues.diaryTitle : end.diary.noteTitle, false);
    ui.px(ctx, n.x, n.y, n.w, n.h, ERA1.paper);
    ui.setFont(ctx, 10);
    ctx.fillStyle = ERA1.greyDark;
    if (this.arrivalLine) {
      ctx.fillText(this.arrivalLine, n.x + 8, n.y + 6);
      pauseCopy.returnCues.diaryAssignment.forEach((line, i) => ctx.fillText(line, n.x + 8, n.y + 20 + i * 14));
    } else end.diary.note.forEach((line, i) => ctx.fillText(line, n.x + 8, n.y + 6 + i * 14));
  }

  private drawNotepad(ctx: CanvasRenderingContext2D): void {
    const c = ui.windowFrame(ctx, PAD.x, PAD.y, PAD.w, PAD.h, end.diary.fileTitle, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.white);
    withFace('mono', () => this.drawPage(ctx, c));   // ⚑ S458 (job 44 A1): Notepad's own face was Fixedsys
  }

  private drawPage(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {

    if (this.phase === 'prompt') {
      // the "before you go" note already gives the assignment — the diary file
      // itself just waits, blank, for your hand (no repeated "write a message…").
      for (let gy = c.y + 18; gy < c.y + c.h - 8; gy += 16) ui.px(ctx, c.x + 4, gy, c.w - 8, 1, ERA1.beige);
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.greyDark;
      ctx.fillText(end.diary.writeHint, c.x + 10, c.y + 10);
      if (this.blink()) ui.px(ctx, c.x + 10, c.y + 28, 7, 12, ERA1.greyDark);
      return;
    }

    // the flag banner stays up through the whole fight (the system keeps insisting)
    const inFight = this.phase === 'flagged' || this.phase === 'deleting'
      || this.phase === 'resist' || this.phase === 'reassert' || this.phase === 'breakout';
    const textTop = inFight ? c.y + 30 : c.y + 12;
    if (inFight) {
      ui.px(ctx, c.x, c.y, c.w, 16, ERA1.warnDark);
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.white;
      ctx.fillText(end.diary.flagged, c.x + 8, c.y + 4);
    }
    for (let gy = textTop + 6; gy < c.y + c.h - 26; gy += 16) ui.px(ctx, c.x + 4, gy, c.w - 8, 1, ERA1.beige);

    // the entry — typed, then eroding/surging as the tug-of-war runs. GREEN while
    // the player is holding it (reassert/breakout): the truth alive under their hand.
    let text = end.diary.entry.slice(0, Math.floor(this.shown));
    if (this.phase === 'deleting' || this.phase === 'resist' || this.phase === 'reassert' || this.phase === 'breakout') {
      const keep = Math.ceil(end.diary.entry.length * (1 - this.erase));
      text = end.diary.entry.slice(0, keep);
    }
    const alive = this.phase === 'reassert' || this.phase === 'breakout';
    ui.setFont(ctx, 11);
    ctx.fillStyle = alive ? ERA1.ok : ERA1.navy;
    const rows = this.wrap(ctx, text, c.w - 20);
    rows.forEach((r, i) => ctx.fillText(r, c.x + 10, textTop + i * 16));
    if (this.phase === 'writing' && this.blink()) {
      const lastW = ctx.measureText(rows[rows.length - 1] ?? '').width;
      ui.px(ctx, c.x + 11 + lastW, textTop + (rows.length - 1) * 16, 6, 12, ERA1.navy);
    }

    // the system's "hold it" beat: the erase has stalled — the player presses to keep
    // the truth. Round 1 ("won't take") then round 2 ("cannot be removed"), each a press.
    if (this.phase === 'resist') {
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.warnDark;
      const heldLine = this.attempts >= 1 ? end.diary.held : end.diary.retrying;
      ctx.fillText(heldLine, c.x + 10, c.y + c.h - 24);
      // S149 — the hint sits on the same line, after the sentence: under the bar it
      //   was cut off by the red rule (Sérgio, 08-21 §H and 09-17 R3-37)
      ctx.fillStyle = ERA1.greyDark;
      if (this.blink()) ctx.fillText(end.diary.keepHint, c.x + 10 + Math.ceil(ctx.measureText(heldLine).width) + 10, c.y + c.h - 24);
      const bw = c.w - 20; const bx = c.x + 10; const by = c.y + c.h - 6;
      ui.px(ctx, bx, by, bw, 4, ERA1.beige);
      ui.px(ctx, bx, by, Math.round(bw * this.erase), 4, ERA1.warn);   // the jammed erase
    }

    if (this.phase === 'breakout' && this.breakT >= BREAKOUT_HOLD) {
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.navy;
      ctx.fillText(end.diary.continue, c.x + 10, c.y + c.h - 24);
    }

    // step 1: flag + wait (no bar); step 2: deleting (slow bar)
    if (this.phase === 'flagged') {
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.warnDark;
      ctx.fillText(end.diary.scanning, c.x + 10, c.y + c.h - 16);
    } else if (this.phase === 'deleting') {
      ui.setFont(ctx, 9);
      ctx.fillStyle = ERA1.warnDark;
      ctx.fillText(end.diary.deleting, c.x + 10, c.y + c.h - 22);
      const bw = c.w - 20; const bx = c.x + 10; const by = c.y + c.h - 10;
      ui.px(ctx, bx, by, bw, 5, ERA1.beige);
      ui.px(ctx, bx, by, Math.round(bw * this.erase), 5, ERA1.warn);
    }
  }

  private wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
    const words = text.split(' ');
    const rows: string[] = [];
    let row = '';
    for (const w of words) {
      const test = row ? `${row} ${w}` : w;
      if (ctx.measureText(test).width > maxW && row) { rows.push(row); row = w; }
      else row = test;
    }
    if (row) rows.push(row);
    return rows.length ? rows : [''];
  }
}
