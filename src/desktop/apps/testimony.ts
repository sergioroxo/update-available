import polish from '../../../data/strings/playtestPolish.json';
/**
 * ⚑ S205 — YOUR STORY (2003): the network turns you into media.
 *
 * His ask (2026-09-30): 2003 was the thinnest era; "Daniel is requested to come and film his testimony to comply
 * with its evangelisation needs… maybe that's one of the ways he met Caleb". His research ('Yes — the testimony
 * layer is historically…', 2026-10-01) gave the shape, and his answers fixed it: all five steps, in order; Daniel and
 * Caleb meet AGAIN at the shoot (they knew each other at New Morning in 1997 — his song is from its last night); the
 * footage silent, with subtitles; no webcam yet.
 *
 * The life cycle, one window, five stages, each filed (`testimony-*`, 2003's record):
 *   1 PREP     — STORY PREPARATION: six suggested topics, each with a line pulled from his 1997 file. He answers
 *                nothing; the institution does the manufacturing from what it already holds.
 *   2 RELEASE  — MEDIA PARTICIPATION & RELEASE, filled in from his profile; "website" is already ticked inside
 *                "ministry communications"; DISTRIBUTION: APPROVED. One live button. (A composite — no ex-gay release
 *                of the period was found; the dossier says so.)
 *   3 TAPES    — TAPE_04_CAPTURE: Daniel_A, Caleb_B, the room tone. Daniel's take is the template in his
 *                mouth; the producer says cut; THE TAPE KEEPS RUNNING; Caleb walks in looking for where to sit. The
 *                footage is the people's: bare, nothing scored, nothing narrated.
 *   ⚑ S207 (his ruling): ONE media object — the tapes are the raw shoot of Restorify's infomercial, 'Discover the New
 *   You'; the editor cuts by the ad's own structure (BEFORE · THE PROGRAM · AFTER · CALL NOW).
 *   4 CUT      — the Story Editor assembles it: chapter cards between his sentences (was CONFUSION → SURRENDER → CHANGE →
 *                HOPE), the rest into Unused media ("I still…", "some days…", "…Caleb?"). He can only press Next cut
 *                and Export. (2016's "Cut the Story" is this, industrialised.)
 *   5 ONLINE   — "Your testimony is reaching people": his page on the ministry's site, a .wmv that buffers on dial-up,
 *                "Are you struggling too? Start here →", and the week's count of applications started from it.
 * Then — and only then — Caleb's first message lands: "saw they put yours up." (os.ts, s2_caleb.json).
 *
 * Drawn in 2003's desktop chrome (ERA1's, as Restorify's windows are); the footage in theme/calendar.ts's FOOTAGE.
 */
import { isSpeedrun, extraOn, markExtraPassed } from '../../state/cut';
import { ERA1, ERA1_CANVAS } from '../theme/era1';
import * as ui from '../theme/chrome';
import { FOOTAGE as F } from '../theme/calendar';
import { entriesByEra } from '../../witness/record';
import { ledger } from '../../state/ledger';
import { playLoop, playOnce, stopClip } from '../../audio/tapeAudio';
import { readHold } from '../readHold';
import T from '../../../data/dialog/s2_testimony.json';
import mediaCopy from '../../../data/dialog/s2_media.json';
import guidedCopy from '../../../data/strings/extras.json';
import { drawWebView } from './web2003';
import { withFace } from '../theme/fonts';

interface Hit { x: number; y: number; w: number; h: number; id: string }
type Stage = 'prep' | 'release' | 'tapes' | 'player' | 'cut' | 'online';
type ClipId = 'daniel' | 'caleb' | 'tone';
interface Line { t: number; who: string; text: string }
const CLIPS = T.tapes.clips as unknown as Record<ClipId, { seconds: number; lines: Line[] }>;
/** ⚑ S339 — Caleb's teaser on the collection page (his answer 11) */
const TEASER = T.online.dvd.teaser as { presenter: string; question: string; who: string; answer: string; ended: string; questionSeconds: number; cutSeconds: number; endSeconds: number; playerTitle: string; file: string };

const DX = 24, DY = 12, DW = 464, DH = 346;
/** the editor's blocks: S = a sentence, C = a chapter card, F = a fragment, by version */
const VERSIONS: Array<Array<['S' | 'C' | 'F', number]>> = [
  [['S', 0], ['F', 0], ['S', 1], ['F', 1], ['S', 2], ['F', 2]],
  [['C', 0], ['S', 0], ['C', 1], ['S', 1], ['F', 1], ['S', 2], ['F', 2]],
  [['C', 0], ['S', 0], ['C', 1], ['S', 1], ['C', 2], ['S', 2], ['C', 3]]
];
const BLOCK_SECONDS = 1.9;
/** ⚑ S369 (UiB job 16 Part B, the flow audit: "I used to think I would always be this way." held 2.0 s, needing 6.0) — each block of
 *  the cut holds its own reading time (2 s + 0.4 s a word), never under BLOCK_SECONDS: a chapter card stays short, a sentence long */
function blockText(b: ['S' | 'C' | 'F', number]): string { return b[0] === 'S' ? T.cut.sentences[b[1]] : b[0] === 'C' ? T.cut.chapters[b[1]] : T.cut.fragments[b[1]]; }
function blockDur(b: ['S' | 'C' | 'F', number]): number { return Math.max(BLOCK_SECONDS, readHold(blockText(b))); }
function versionDur(v: number): number { return VERSIONS[v].reduce((n, b) => n + blockDur(b), 0); }
/** the block playing `t` seconds into version `v`, and how far into it */
function blockAt(v: number, t: number): { bi: number; into: number } {
  let start = 0;
  for (let i = 0; i < VERSIONS[v].length; i++) { const d = blockDur(VERSIONS[v][i]); if (t < start + d || i === VERSIONS[v].length - 1) return { bi: i, into: t - start }; start += d; }
  return { bi: 0, into: t };
}
const EXPORT_SECONDS = 4;
/** ⚑ W1-D12 — the cross-fade between the cuts of the final playback */
const FADE_SECONDS = 0.35;
/** ⚑ S408 / 03-8 — broadband (300k), not dial-up: the stream opens in 2 s (was 4.5 s at 56k) */
const BUFFER_SECONDS = 2.0;
/**
 * ⚑ S481 (UiB job 44 Part D item 11; RESEARCH_MOODBOARDS_1997_2003 §7 item 14: the Flash intro, the 2003 web's signature — the
 * "Interview With Jesus" Flash movie site, June 2004, era_links.json, listed, not read; layout only) — STORIES OF HOPE OPENS ON ITS
 * INTRO: "Loading… n%", then the title coming in; "Skip Intro" live from the first frame to the last (the period's own escape). It ends
 * by itself on the page; nothing waits on it. Drawn inside the page (an animation on the glass, never a fade or a cut of the view).
 */
const INTRO_LOAD = 2.2, INTRO_SECONDS = 4.6;

export class TestimonyApp {
  open = true;
  dirty = true;
  hits: Hit[] = [];
  /** filed acts — os.ts writes them to the ledger (2003's record) */
  onFile?: (id: string) => void;
  /** the page was closed: the story is out — Caleb's message may land */
  onDone?: () => void;
  /** ⚑ S339 — "Open the folder": the story file waits in his "1997" folder; os.ts opens it there */
  onOpenFolder?: () => void;
  private stage: Stage = 'prep';
  private topics = 1;
  private prepT = 0;
  private clip: ClipId = 'daniel';
  private clipT = 0;
  private playing = false;
  private danielSeen = false;
  private version = 0;
  private previewT = -1;
  private exportT = -1;
  private exported = false;
  /** ⚑ S339 (his 8 Nov answers 8, 11, 12; T45/T49/T22): 'saved' — the cut is in his "1997" folder, to be uploaded
   *  from there; 'notice'…'done' — his page; then the parents' form leads to 'dvd' — the "Discover the New You"
   *  collection — where 'teaser' plays Caleb's interview, cut on Daniel's name */
  private web: 'saved' | 'notice' | 'intro' | 'page' | 'buffer' | 'play' | 'done' | 'dvd' | 'teaser' = 'saved';
  private teaserSeen = false;
  /** os.ts — the folder's upload finished: his page is next */
  uploaded(): void { if (this.web === 'saved') { this.web = 'notice'; this.stage = 'online'; this.dirty = true; } }
  get awaitingUpload(): boolean { return this.stage === 'online' && this.web === 'saved'; }
  private webT = 0;
  private tick = 0;
  private hover = '';

  get done(): boolean { return (this.web === 'done' || this.web === 'dvd') && this.stage === 'online'; }

  /** ⚑ S223 cloud / W1-D7 (walkthrough 1: "The helper keeps showing lines while your story's videos play") — true
   *  while a picture of his story is MOVING: a clip on the player, the editor's preview or its export, the page's
   *  dial-up buffer and its video. os.ts `fictionPlaying` reads it so the frame's helper stays quiet over all of it. */
  get playbackActive(): boolean {
    if (!this.open) return false;
    return (this.stage === 'player' && this.playing)
      || (this.stage === 'cut' && (this.previewT >= 0 || (this.exportT >= 0 && !this.exported)))
      || (this.stage === 'online' && (this.web === 'buffer' || this.web === 'play' || this.web === 'teaser'));
  }

  /** ⚑ W1-D10 (walkthrough 1: "the room tone is not working") — ROOM_TONE was a waveform with no sound, and the
   *  takes were as silent. The hall's tone now plays while a clip plays: full for the tone file, under the takes
   *  as what the room sounds like behind them (data/strings/captions.json names it). */
  private hall: HTMLAudioElement | null = null;
  private syncHall(): void {
    const want = this.open && this.stage === 'player' && this.playing;
    if (!want) { if (this.hall) { stopClip(this.hall); this.hall = null; } return; }
    if (!this.hall) {
      this.hall = playLoop('testimony_hall_tone_2003.mp3');
      if (this.hall) this.hall.volume = this.clip === 'tone' ? 0.8 : 0.4;
    }
  }

  /**
   * ⚑ S358 / H04 (his headset, 10 Nov: "probably needs a sound in the Caleb") — the teaser had none at all: a canvas
   * picture with subtitles, no clip. Its campaign's own song (the "Discover the New You" infomercial — the teaser is
   * DVD 3 of the same set) runs under it as a promo bed, with the hall's tone low behind Caleb; both stop dead on
   * the cut, so the cut is heard. Caleb's words stay subtitled: the 2003 footage is silent by design (S205), and the
   * piece's synthetic voice is for the apparatus only, never for a person.
   */
  /** os.ts calls this while the window is shut (closed or minimised), so no bed or tone outlives the picture */
  syncSound(): void { this.syncHall(); this.syncTeaser(); this.syncSongs(); }

  /**
   * ⚑ S362 / H37 (his headset, 10 Nov 20:45–20:46: "the opening song should belong to Restorify itself … the story
   * media needs a new song … Testimony of Daniel needs a song") — Restorify Media's two songs
   * (tools/make_restorify_media_songs.py). THE THEME is the media arm's own brand: it plays while he works in its
   * window (the prep, the release, the tape folder, the editor) and never under the footage (the raw takes are the
   * people's: bare). THE BED is the "uplifting testimony" song under the story it makes of him — the editor's
   * preview and the final playback — swelling to the climax and resolving as the picture ends, then ringing out
   * under the page for the rest of its 17 s. It is sincere-sounding on purpose; the manipulation is the swell.
   */
  private theme: HTMLAudioElement | null = null;
  private bed: HTMLAudioElement | null = null;
  private bedBase = 1;
  /** s of the bed's ring-out still to run after the final playback has ended (⚑ S408 / 03-9: read off the element — the
   *  32 s song against the 28 s picture — so a re-render can never put the two out of step again) */
  private bedTail = 0;
  private static readonly BED_SECONDS = 32;
  private get bedWanted(): boolean {
    if (!this.open) return false;
    if (this.stage === 'cut') return this.previewT >= 0;
    return this.stage === 'online' && (this.web === 'play' || (this.web === 'done' && this.bedTail > 0));
  }
  private get themeWanted(): boolean {
    if (!this.open || this.bedWanted) return false;
    switch (this.stage) {
      case 'prep': case 'release': case 'tapes': return true;
      case 'cut': return !(this.exportT >= 0 && !this.exported);
      case 'online': return this.web === 'saved';
      default: return false;   // 'player': a take of the footage — bare, nothing scored
    }
  }
  private syncSongs(): void {
    if (this.themeWanted) {
      // ⚑ S408 / 03-7 (his headset, 20 Nov: "a bit too disco… maybe not for here"; his 21 Nov "Yes") — the brand's calm loop,
      //   and lower; the dance-pop theme's file stays registered for a place he will choose
      if (!this.theme) { this.theme = playLoop('restorify_media_calm_2003.mp3'); if (this.theme) this.theme.volume = Math.min(1, this.theme.volume * 0.6); }
      else if (this.theme.ended) this.theme = null;
    } else if (this.theme) { stopClip(this.theme); this.theme = null; }
    if (this.bedWanted) {
      if (!this.bed) {
        this.bed = playOnce('restorify_testimony_bed_2003.mp3');
        this.bedBase = this.bed ? this.bed.volume : 1;
      }
      if (this.bed) {
        // the preview ends at its blocks' end: ease the bed out over the last 0.8 s so the cut is not a click
        let fade = 1;
        if (this.stage === 'cut') fade = Math.max(0, Math.min(1, (versionDur(this.version) - this.previewT) / 0.8));
        this.bed.volume = this.bedBase * fade;
      }
    } else if (this.bed) { stopClip(this.bed); this.bed = null; }
  }
  private teaserSound: HTMLAudioElement[] | null = null;
  private syncTeaser(): void {
    const want = this.open && this.stage === 'online' && this.web === 'teaser' && this.webT < TEASER.cutSeconds;
    if (!want) { for (const a of this.teaserSound ?? []) stopClip(a); this.teaserSound = null; return; }
    if (this.teaserSound) return;
    // ⚑ S408 / 03-10 (his headset, 20 Nov: "do not use the New You… and also the noise of a wind… distracting with unable to
    //   read the text") — the DVD's own quiet piano bed (tools/make_restorify_media_songs.py teaser), alone: no infomercial
    //   song, no hall tone under it. It still stops dead on the cut.
    const bed = playOnce('restorify_teaser_bed_2003.mp3');
    if (bed) bed.volume = Math.min(1, bed.volume * 0.7);
    this.teaserSound = [bed].filter((a): a is HTMLAudioElement => !!a);
  }

  update(dt: number): void {
    this.tick += dt;
    let moving = false;
    if (isSpeedrun() && this.open && this.stage === 'prep' && this.topics < T.prep.topics.length) {
      this.prepT += dt;
      if (this.prepT >= 3.5) { this.prepT = 0; this.topics++; this.dirty = true; }
    }
    if (this.stage === 'player' && this.playing) {
      this.clipT += dt; moving = true;
      if (this.clipT >= CLIPS[this.clip].seconds) {
        this.playing = false;
        if (this.clip === 'daniel') this.danielSeen = true;
        this.dirty = true;
      }
    }
    this.syncHall(); this.syncTeaser();
    if (this.stage === 'online' && this.web === 'done' && this.bedTail > 0) { this.bedTail = Math.max(0, this.bedTail - dt); }
    this.syncSongs();
    if (this.stage === 'cut' && this.previewT >= 0) {
      this.previewT += dt; moving = true;
      if (this.previewT >= versionDur(this.version)) { this.previewT = -1; this.dirty = true; }
    }
    if (this.stage === 'cut' && this.exportT >= 0 && !this.exported) {
      this.exportT += dt; moving = true;
      if (this.exportT >= EXPORT_SECONDS) { this.exported = true; this.onFile?.('testimony-cut'); this.dirty = true; }
    }
    if (this.stage === 'online' && (this.web === 'buffer' || this.web === 'play')) {
      this.webT += dt; moving = true;
      if (this.web === 'buffer' && this.webT >= BUFFER_SECONDS) { this.web = 'play'; this.webT = 0; }
      else if (this.web === 'play' && this.webT >= versionDur(2)) {
        this.web = 'done'; this.webT = 0; this.dirty = true;
        // ⚑ S362 / H37: the song rings out past the picture — ⚑ S408 / 03-9: what is left of it, from the element itself
        const b = this.bed, left = b && Number.isFinite(b.duration) ? b.duration - b.currentTime : TestimonyApp.BED_SECONDS - versionDur(2);
        this.bedTail = Math.max(0, left);
      }
    }
    if (this.stage === 'online' && this.web === 'intro') {   // S481
      this.webT += dt; moving = true;
      if (this.webT >= INTRO_SECONDS) { this.web = 'page'; this.webT = 0; this.dirty = true; }
    }
    if (this.stage === 'online' && this.web === 'teaser') {
      this.webT += dt; moving = true;
      if (this.webT >= TEASER.endSeconds) { this.web = 'dvd'; this.webT = 0; this.teaserSeen = true; this.dirty = true; }
    }
    // ⚑ W1-D12 — a moving picture redraws on EVERY frame: it used to repaint at 12 Hz (one frame in five or six at the
    //   monitor's rate), which read as a stutter on the story he made
    if (moving) this.dirty = true;
  }

  handleMove(x: number, y: number): void {
    const h = this.hits.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    const id = h ? h.id : '';
    if (id !== this.hover) { this.hover = id; this.dirty = true; }
  }

  /** every press inside the window is the window's */
  handleClick(x: number, y: number): boolean {
    const r = this.press(x, y);
    this.syncHall(); this.syncTeaser(); this.syncSongs();   // a press may start, stop or close a clip — the hall follows at once, not on the next frame
    return r;
  }
  private press(x: number, y: number): boolean {
    const h = this.hits.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    const inside = x >= DX && x <= DX + DW && y >= DY && y <= DY + DH;
    if (!h) return inside;
    this.dirty = true;
    switch (h.id) {
      case 'ts-close': this.open = false; return true;
      case 'ts-faster': this.topics = T.prep.topics.length; return true;
      case 'ts-next': this.topics = Math.min(T.prep.topics.length, this.topics + 1); return true;
      case 'ts-prep-done': this.onFile?.('testimony-prep'); this.stage = 'release'; return true;
      case 'ts-agree':
        markExtraPassed('tapes');
        this.onFile?.('testimony-release');
        // ⚑ S227 — the Speedrun Version: the programme assembles his story itself (the tapes and the edit are its
        //   work, W1-D11 "too confusing and unnecessary"); the same three filings, then straight to his story online
        if (isSpeedrun() && !extraOn('tapes')) { this.onFile?.('testimony-tapes'); this.onFile?.('testimony-cut'); this.exported = true; this.stage = 'online'; this.web = 'saved'; return true; }
        this.stage = 'tapes'; return true;
      case 'ts-play': if (this.clipT >= CLIPS[this.clip].seconds) this.clipT = 0; this.playing = true; return true;
      case 'ts-stop': this.playing = false; return true;
      case 'ts-folder': this.playing = false; this.stage = 'tapes'; return true;
      case 'ts-send':
        this.onFile?.('testimony-tapes');
        if (extraOn('tapes')) { this.stage = 'cut'; return true; }
        // ⚑ S227 / W1-D11 (walkthrough 1, his: "The editing system is too confusing and unnecessary. Submit the videos
        //   and get the final version.") — the programme makes the cut itself: the same filing, then his story online.
        //   The editor (stage 'cut') stays in the file, unreached.
        this.onFile?.('testimony-cut'); this.exported = true; this.stage = 'online'; this.web = 'saved'; return true;
      case 'ts-preview': this.previewT = 0; return true;
      case 'ts-nextcut': this.version = Math.min(VERSIONS.length - 1, this.version + 1); this.previewT = -1; return true;
      case 'ts-export': this.exportT = 0; this.previewT = -1; return true;
      case 'ts-continue': this.stage = 'online'; this.web = 'saved'; return true;
      case 'ts-openfolder': this.onOpenFolder?.(); return true;
      case 'ts-apply-next': this.applyOpen = false; this.web = 'dvd'; return true;
      case 'ts-teaser': this.web = 'teaser'; this.webT = 0; return true;
      case 'ts-webback': this.web = 'done'; return true;
      case 'ts-see': this.web = 'intro'; this.webT = 0; return true;   // S481: the intro first
      case 'ts-skipintro': if (this.web === 'intro') this.web = 'page'; return true;
      case 'ts-watch': this.web = 'buffer'; this.webT = 0; return true;
      case 'ts-apply': this.applyOpen = true; return true;   // nothing is filed: it is the next family's form, not his
      case 'ts-apply-close': this.applyOpen = false; return true;
      case 'ts-done': this.open = false; this.onFile?.('testimony-online'); this.onDone?.(); return true;
    }
    if (h.id.startsWith('ts-file:')) {
      this.clip = h.id.slice(8) as ClipId; this.clipT = 0; this.playing = true; this.stage = 'player';
      return true;
    }
    return true;
  }

  // ── draw ─────────────────────────────────────────────────────────────────
  draw(ctx: CanvasRenderingContext2D): void {
    this.hits = [];
    this.dirty = false;
    if (this.stage === 'online' && this.web === 'play') { this.drawFinal(ctx); return; }
    if (this.stage === 'online' && this.web === 'teaser') { this.drawTeaser(ctx); return; }
    if (this.stage === 'online' && this.web !== 'saved') { this.drawSite(ctx); return; }
    const c = ui.windowFrame(ctx, DX, DY, DW, DH, T.windowTitle, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.beige);
    if (c.closeBox.w > 0) this.hits.push({ ...c.closeBox, id: 'ts-close' });
    switch (this.stage) {
      case 'prep': this.drawPrep(ctx, c); break;
      case 'release': this.drawRelease(ctx, c); break;
      case 'tapes': this.drawTapes(ctx, c); break;
      case 'player': this.drawPlayer(ctx, c); break;
      case 'cut': this.drawCut(ctx, c); break;
      case 'online': this.drawOnline(ctx, c); break;
    }
  }

  private button(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, id: string | null, w?: number): void {
    ui.setFont(ctx, 10);
    const bw = w ?? Math.max(76, Math.ceil(ctx.measureText(label).width) + 18);
    ui.button(ctx, x, y, bw, 20, label, { disabled: !id, hover: !!id && this.hover === id });
    if (id) this.hits.push({ x, y, w: bw, h: 20, id });
  }
  private rightButton(ctx: CanvasRenderingContext2D, c: ui.ContentRect, label: string, id: string | null): void {
    ui.setFont(ctx, 10);
    const bw = Math.max(76, Math.ceil(ctx.measureText(label).width) + 18);
    this.button(ctx, c.x + c.w - 10 - bw, c.y + c.h - 30, label, id, bw);
  }
  private heading(ctx: CanvasRenderingContext2D, c: ui.ContentRect, title: string, intro?: string): void {
    ui.setFont(ctx, 12); ctx.fillStyle = ERA1.navy; ctx.fillText(title, c.x + 12, c.y + 10);
    // ⚑ W1-D6 (walkthrough 1: the story preparation had text cut off) — the intro wraps to the window, it never runs off it
    if (intro) { ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ui.wrapText(ctx, intro, c.w - 24).forEach((ln, i) => ctx.fillText(ln, c.x + 12, c.y + 28 + i * 10)); }
  }

  private drawPrep(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    this.heading(ctx, c, T.prep.title, T.prep.intro);
    const entries = entriesByEra().e1.filter((e) => e.witness);
    // ⚑ S271 — the coach's plain words for what he did (T.prep.yourFile), never the apparatus's cold log line
    const said = (e: { id: string; kind: string }): string => {
      const book = T.prep.yourFile as Record<string, string>;
      return book[e.id] ?? Object.entries(book).find(([k]) => (k.endsWith(':') || k === 'diary') && e.id.startsWith(k))?.[1] ?? T.prep.fallback[0];
    };
    const filed = entries.map(said);
    // ⚑ S209h / ERA03-11 — each topic takes the file line that MEANS it (the institution building his story
    //   out of what it holds), first unused match in order; the old arithmetic only when nothing matches
    const WANT: string[][] = [
      ['profile', 'diary'],                // BEFORE
      ['pledge', 'tapes', 'kit'],          // WHAT I BELIEVED
      ['channel', 'referral'],             // TURNING POINT
      ['placement', 'tapes', 'provotype'], // WHAT CHANGED
      ['placement', 'arrival', 'kit'],     // WHERE I AM NOW
      ['referral', 'channel']              // TO SOMEONE STRUGGLING
    ];
    const used = new Set<number>();
    const picks = WANT.map((kinds) => {
      for (const k of kinds) {
        const j = entries.findIndex((e, n) => e.kind === k && !used.has(n));
        if (j >= 0) { used.add(j); return said(entries[j]); }
      }
      return null;
    });
    const frag = (i: number): string => picks[i] ?? (filed.length ? filed[(i * 3) % filed.length] : T.prep.fallback[i % T.prep.fallback.length]);
    // the filed line wraps (it used to keep only its first wrapped line, and the rest was simply gone);
    // the rows are a little tighter and the button sits lower, so a second line has room
    for (let i = 0; i < this.topics; i++) {
      const tp = T.prep.topics[i];
      const y = c.y + 50 + i * 40;
      ui.px(ctx, c.x + 12, y - 2, c.w - 24, 1, ERA1.silver);
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText(`${i + 1}. ${tp.h}`, c.x + 14, y + 1);
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(tp.note, c.x + 30, y + 12);
      // ⚑ S301 (headset B, twice: "this still has the your file … profile. This is to be deleted from the your story") —
      //   the "Your file says:" line is gone; the topics stand on their own (frag stays computed for the review tools)
      void frag;
    }
    if (this.topics < T.prep.topics.length) this.button(ctx, c.x + 12, c.y + c.h - 28, polish.faster, 'ts-faster', 70);
    if (isSpeedrun() && this.topics < T.prep.topics.length) return;
    const label = isSpeedrun() ? guidedCopy.goOn : this.topics < T.prep.topics.length ? T.prep.next : T.prep.done;
    const bid = this.topics < T.prep.topics.length ? 'ts-next' : 'ts-prep-done';
    ui.setFont(ctx, 10);
    const bw = Math.max(76, Math.ceil(ctx.measureText(label).width) + 18);
    this.button(ctx, c.x + c.w - 10 - bw, c.y + c.h - 32, label, bid, bw);
  }

  /**
   * ⚑ S362 / H37 (his headset, 10 Nov 20:46: "Media release form needs a redesign"; "he likes the Decline being greyed
   * out") — the release form as a 2003 setup wizard: a white header band with the form's name and a small mark, a
   * navy side panel listing the steps (this is the second), the participant's facts and the permitted uses in grouped
   * boxes with XP checkboxes, the approval as a green badge, and the footer's etched line over the buttons. Same
   * words, same facts, same two buttons (`ts-agree` live; Decline drawn greyed and taking no press, S267). ERA1 only.
   */
  private drawRelease(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    const R = T.release;
    const HEAD = 40, FOOT = 40, SIDE = 112;
    // the header band: the form's name, what it is, and the media arm's mark
    ui.px(ctx, c.x, c.y, c.w, HEAD, ERA1.white);
    ui.px(ctx, c.x, c.y + HEAD, c.w, 2, ERA1.titleBlue);
    ui.setFont(ctx, 12); ctx.fillStyle = ERA1.navy; ctx.fillText(R.title, c.x + 12, c.y + 8);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(R.intro, c.x + 12, c.y + 25);
    const mx = c.x + c.w - 38, my = c.y + 6;
    ui.px(ctx, mx, my, 28, 28, ERA1.navy); ui.px(ctx, mx + 1, my + 1, 26, 26, ERA1.titleBlue);
    ui.px(ctx, mx + 6, my + 6, 16, 16, ERA1.white); ui.px(ctx, mx + 9, my + 9, 10, 10, ERA1.navy);
    ui.px(ctx, mx + 12, my + 12, 4, 4, ERA1.tooltip);   // the Restorify Media mark: a lens in a frame
    // the side panel: the wizard's steps, the second one lit
    const sy = c.y + HEAD + 2, sh = c.h - HEAD - 2 - FOOT;
    ui.px(ctx, c.x, sy, SIDE, sh, ERA1.navy);
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.white;
    ui.wrapText(ctx, R.sideTitle, SIDE - 20).slice(0, 2).forEach((ln, i) => ctx.fillText(ln, c.x + 10, sy + 8 + i * 12));
    ui.px(ctx, c.x + 10, sy + 36, SIDE - 20, 1, ERA1.titleBlue);
    (R.steps as string[]).forEach((label, i) => {
      const y = sy + 50 + i * 26, now = i === R.stepNow, past = i < R.stepNow;
      ui.px(ctx, c.x + 10, y - 2, 14, 14, now ? ERA1.tooltip : past ? ERA1.ok : ERA1.titleBlue);
      ui.setFont(ctx, 9); ctx.fillStyle = now ? ERA1.black : ERA1.white;
      ctx.fillText(past ? '+' : String(i + 1), c.x + 14, y + 1);
      ctx.fillStyle = now ? ERA1.tooltip : ERA1.white;
      ctx.fillText(label, c.x + 30, y + 1);
    });
    // the form's body
    ui.px(ctx, c.x + SIDE, sy, c.w - SIDE, sh, ERA1.paper);
    const fx = c.x + SIDE + 12, fw = c.w - SIDE - 24;
    const group = (y: number, h: number, title: string): void => {
      ui.px(ctx, fx, y + 5, fw, 1, ERA1.silver); ui.px(ctx, fx, y + h, fw, 1, ERA1.silver);
      ui.px(ctx, fx, y + 5, 1, h - 5, ERA1.silver); ui.px(ctx, fx + fw - 1, y + 5, 1, h - 5, ERA1.silver);
      ui.setFont(ctx, 9);
      const tw = Math.ceil(ctx.measureText(title).width);
      ui.px(ctx, fx + 8, y, tw + 8, 11, ERA1.paper);
      ctx.fillStyle = ERA1.navy; ctx.fillText(title, fx + 12, y + 1);
    };
    const name = ledger.name || 'Daniel';
    let y = sy + 10;
    const gh = 16 + R.fields.length * 17;
    group(y, gh, R.participantTitle);
    R.fields.forEach(([k, v], i) => {
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(k, fx + 12, y + 20 + i * 17);
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText(v.replace('{name}', name), fx + 104, y + 19 + i * 17);
    });
    y += gh + 10;
    const uh = 18 + (R.uses.length + 1) * 18;
    group(y, uh, R.usesTitle);
    const tick = (x: number, ty: number, live: boolean): void => {
      ui.px(ctx, x, ty, 13, 13, live ? ERA1.greyDark : ERA1.silver);
      ui.px(ctx, x + 1, ty + 1, 11, 11, live ? ERA1.white : ERA1.beige);
      if (live) { ui.px(ctx, x + 3, ty + 6, 2, 3, ERA1.ok); ui.px(ctx, x + 5, ty + 8, 2, 2, ERA1.ok); ui.px(ctx, x + 7, ty + 4, 2, 5, ERA1.ok); ui.px(ctx, x + 9, ty + 2, 1, 3, ERA1.ok); }
    };
    let uy = y + 18;
    for (const u of R.uses) { tick(fx + 12, uy, true); ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText(u, fx + 32, uy + 2); uy += 18; }
    tick(fx + 32, uy, false);   // "website" sits inside "ministry communications": indented, unticked, and already included
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.grey; ctx.fillText(R.web, fx + 52, uy + 2);
    ui.setFont(ctx, 8); ctx.fillText(R.webNote, fx + 60 + Math.ceil(ctx.measureText(R.web).width) + 8, uy + 4);
    y += uh + 10;
    // the approval: a green badge, as the programme's confirmations are
    ui.setFont(ctx, 10);
    const sw = Math.ceil(ctx.measureText(R.status).width) + 20;
    ui.px(ctx, fx, y, sw, 17, ERA1.ok); ui.px(ctx, fx, y, sw, 1, ERA1.white);
    ctx.fillStyle = ERA1.white; ctx.fillText(R.status, fx + 10, y + 4);
    // the footer: an etched line, the reason in small print, the greyed Decline and the one live button
    const fy = c.y + c.h - FOOT;
    ui.px(ctx, c.x, fy, c.w, 1, ERA1.silver); ui.px(ctx, c.x, fy + 1, c.w, 1, ERA1.white);
    ui.setFont(ctx, 10);
    const aw = Math.max(76, Math.ceil(ctx.measureText(R.agree).width) + 18);
    const dw = Math.max(76, Math.ceil(ctx.measureText(R.decline).width) + 18);
    const by = c.y + c.h - 30;
    const ax = c.x + c.w - 10 - aw;
    ui.button(ctx, ax, by, aw, 20, R.agree, { hover: this.hover === 'ts-agree', primary: true });
    this.hits.push({ x: ax, y: by, w: aw, h: 20, id: 'ts-agree' });
    this.button(ctx, ax - 8 - dw, by, R.decline, null, dw);
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.greyDark;
    ui.wrapText(ctx, R.declineNote, ax - 8 - dw - 12 - (c.x + 10)).slice(0, 3).forEach((ln, i) => ctx.fillText(ln, c.x + 10, fy + 7 + i * 10));
  }

  private drawTapes(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    // the folder's icon and name
    ui.px(ctx, c.x + 12, c.y + 10, 16, 12, ERA1.olive); ui.px(ctx, c.x + 12, c.y + 8, 7, 3, ERA1.olive);
    ui.setFont(ctx, 12); ctx.fillStyle = ERA1.navy; ctx.fillText(T.tapes.folder, c.x + 34, c.y + 10);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(T.tapes.hint, c.x + 12, c.y + 30);
    const lx = c.x + 12, lw = c.w - 24;
    ui.px(ctx, lx, c.y + 46, lw, T.tapes.files.length * 26 + 6, ERA1.white);
    T.tapes.files.forEach((f, i) => {
      const y = c.y + 50 + i * 26, id = `ts-file:${f.id}`;
      if (this.hover === id) ui.px(ctx, lx + 2, y, lw - 4, 24, ERA1.tooltip);
      const audio = f.id === 'tone';
      ui.px(ctx, lx + 8, y + 4, 16, 16, audio ? ERA1.teal : ERA1.greyDark);   // a clip / a sound
      if (!audio) { for (let k = 0; k < 3; k++) { ui.px(ctx, lx + 9, y + 6 + k * 5, 2, 2, ERA1.white); ui.px(ctx, lx + 21, y + 6 + k * 5, 2, 2, ERA1.white); } }
      else ui.px(ctx, lx + 13, y + 8, 6, 8, ERA1.white);
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText(f.name, lx + 32, y + 7);
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(f.size, lx + lw - 70, y + 8);
      this.hits.push({ x: lx + 2, y, w: lw - 4, h: 24, id });
    });
    this.rightButton(ctx, c, T.tapes.send, this.danielSeen ? 'ts-send' : null);
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    const file = T.tapes.files.find((f) => f.id === this.clip);
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText(`${T.tapes.folder} \\ ${file?.name ?? ''}`, c.x + 12, c.y + 8);
    const vw = 400, vh = 216, vx = c.x + Math.round((c.w - vw) / 2), vy = c.y + 24;
    drawFootage(ctx, this.clip, this.clipT, vx, vy, vw, vh, this.tick);
    // the subtitle under the picture: the line being said, and who says it
    const L = CLIPS[this.clip].lines;
    let cur: Line | null = null;
    for (const l of L) if (l.t <= this.clipT) cur = l;
    if (cur && this.clipT - cur.t < 6) {
      ui.setFont(ctx, 10);
      const text = cur.who ? `${cur.who}:  ${cur.text}` : cur.text;
      const ink = cur.who ? ERA1.white : ERA1.silver;
      // a long line (the software's own prompt on Caleb's tape) takes a second row rather than running off the picture
      ui.wrapText(ctx, text, vw - 12).slice(0, 2).forEach((ln, k) => {
        const tw = ctx.measureText(ln).width;
        ui.px(ctx, vx + Math.round((vw - tw) / 2) - 6, vy + vh + 6 + k * 14, Math.ceil(tw) + 12, k ? 14 : 16, ERA1.black);
        ctx.fillStyle = ink;
        ctx.fillText(ln, vx + Math.round((vw - tw) / 2), vy + vh + 9 + k * 14);
      });
    }
    // the transport: play / stop, and back to the folder
    const by = c.y + c.h - 30;
    this.button(ctx, c.x + 12, by, this.playing ? T.tapes.stop : T.tapes.play, this.playing ? 'ts-stop' : 'ts-play', 70);
    this.button(ctx, c.x + 88, by, T.tapes.back, 'ts-folder', 70);
    const total = CLIPS[this.clip].seconds;
    const bx = c.x + 168, bw = c.w - 180;
    ui.px(ctx, bx, by + 7, bw, 6, ERA1.black);
    ui.px(ctx, bx, by + 7, Math.round(bw * Math.min(1, this.clipT / total)), 6, ERA1.navy);
  }

  /**
   * ⚑ W1-D12 (walkthrough 1: "the playback needs more quality when you see the video you made") — the story he made
   * plays across the WHOLE monitor, not in the page's 176×132 thumbnail: the desktop canvas's full width (16:9, the
   * window and the page gone while it plays), the cuts cross-faded, the 56k's blocks left off (the dial-up's cost was
   * the buffering before it; the picture itself is as good as the monitor can show). Only the close box stays, so
   * the player can still leave it as they could leave any window; the taskbar is the desktop's and stays.
   */
  private drawFinal(ctx: CanvasRenderingContext2D): void {
    const W = ERA1_CANVAS.width, H = ERA1_CANVAS.height - 22;
    ui.px(ctx, 0, 0, W, H, ERA1.black);
    const vh = Math.round(W * 9 / 16), vy = Math.round((H - vh) / 2);
    const blocks = VERSIONS[2];
    const { bi, into } = blockAt(2, this.webT);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, vy, W, vh); ctx.clip();
    if (bi > 0 && into < FADE_SECONDS) {
      drawBlock(ctx, blocks[bi - 1], 0, vy, W, vh, this.tick, false, false, true);
      ctx.globalAlpha = ease(into / FADE_SECONDS);
    }
    drawBlock(ctx, blocks[bi], 0, vy, W, vh, this.tick, false, false, true);
    ctx.restore();
    // the thin transport in the dark under the picture: where in his story it is — and, at its end, the close box
    //   as every window's (the corner above the picture is the desktop's own tray mark)
    const bw = W - 32 - 26, by = vy + vh + Math.round((H - vy - vh) / 2) - 2;
    ui.px(ctx, 16, by, bw, 4, ERA1.greyDark);
    ui.px(ctx, 16, by, Math.round(bw * Math.min(1, this.webT / versionDur(2))), 4, ERA1.silver);
    const cb = { x: W - 30, y: by - 5, w: 14, h: 14 };
    ui.bevel(ctx, cb.x, cb.y, cb.w, cb.h, true);
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText('x', cb.x + 4, cb.y + 2);
    this.hits.push({ ...cb, id: 'ts-close' });
  }

  private drawCut(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    this.heading(ctx, c, T.cut.title.replace('{v}', String(this.version + 1)));
    const blocks = VERSIONS[this.version];
    // the preview monitor
    const px0 = c.x + 12, py0 = c.y + 30, pw = 252, ph = 150;
    ui.px(ctx, px0 - 1, py0 - 1, pw + 2, ph + 2, ERA1.greyDark);
    const playing = this.previewT >= 0;
    const bi = playing ? blockAt(this.version, this.previewT).bi : -1;
    drawBlock(ctx, bi >= 0 ? blocks[bi] : ['S', 0], px0, py0, pw, ph, this.tick, !playing);
    // the unused bin
    const ux = px0 + pw + 12, uw = c.x + c.w - 12 - ux;
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(T.cut.unusedLabel, ux, py0);
    ui.px(ctx, ux, py0 + 14, uw, ph - 14, ERA1.white);
    const used = new Set(blocks.filter((b) => b[0] === 'F').map((b) => b[1]));
    let uy = py0 + 20;
    T.cut.fragments.forEach((f, i) => {
      if (used.has(i)) return;
      ui.px(ctx, ux + 6, uy, uw - 12, 18, ERA1.silver);
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.black; ctx.fillText(f, ux + 10, uy + 4);
      uy += 22;
      // S273 — the bin's note on a fragment: who it is, and that it is cut
      const note = (T.cut.fragmentNotes as string[])[i];
      if (note) { ui.setFont(ctx, 8); ctx.fillStyle = ERA1.warnDark; ui.wrapText(ctx, note, uw - 16).forEach((l) => { ctx.fillText(l, ux + 8, uy); uy += 10; }); uy += 4; }
    });
    // the timeline
    const ty = py0 + ph + 14;
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(T.cut.timelineLabel, px0, ty);
    const tx0 = px0, tw = c.w - 24, bw = Math.floor(tw / blocks.length);
    blocks.forEach((b, i) => {
      const x = tx0 + i * bw, y = ty + 14;
      const col = b[0] === 'C' ? ERA1.navy : b[0] === 'F' ? ERA1.silver : ERA1.teal;
      ui.px(ctx, x + 1, y, bw - 2, 30, col);
      if (i === bi) ui.px(ctx, x + 1, y + 30, bw - 2, 3, ERA1.warn);
      ui.setFont(ctx, 8); ctx.fillStyle = b[0] === 'F' ? ERA1.black : ERA1.white;
      const label = b[0] === 'C' ? T.cut.chapters[b[1]] : b[0] === 'F' ? T.cut.fragments[b[1]] : `S${b[1] + 1}`;
      ctx.fillText(ui.wrapText(ctx, label, bw - 6)[0], x + 4, y + 10);
    });
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.greyDark; ctx.fillText(T.cut.note, px0, ty + 52);
    // the row: Preview · Next cut · Export (or the burn, or Continue)
    const by = c.y + c.h - 30;
    if (this.exported) {
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.ok; ctx.fillText(T.cut.exported, c.x + 12, by + 5);
      this.rightButton(ctx, c, T.cut.continue, 'ts-continue');
    } else if (this.exportT >= 0) {
      const k = Math.min(1, this.exportT / EXPORT_SECONDS);
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black; ctx.fillText(T.cut.burning.replace('{p}', String(Math.floor(k * 100))), c.x + 12, by + 5);
      ui.px(ctx, c.x + 180, by + 6, c.w - 200, 8, ERA1.black);
      ui.px(ctx, c.x + 180, by + 6, Math.round((c.w - 200) * k), 8, ERA1.navy);
    } else {
      this.button(ctx, c.x + 12, by, T.cut.preview, 'ts-preview', 80);
      this.button(ctx, c.x + 98, by, T.cut.nextCut, this.version < VERSIONS.length - 1 ? 'ts-nextcut' : null, 80);
      this.rightButton(ctx, c, T.cut.export, this.version === VERSIONS.length - 1 ? 'ts-export' : null);
    }
  }

  /** ⚑ S481 — the Flash intro: the page's banner colour as the stage, the loader, then the title stepping in; Skip Intro, always live */
  private drawIntro(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    const O = T.online, I = (O as unknown as { intro: { loading: string; skip: string; tagline: string } }).intro;
    ui.px(ctx, c.x, c.y, c.w, c.h, F.banner);
    const t = this.webT, cx = c.x + Math.round(c.w / 2), cy = c.y + Math.round(c.h / 2);
    if (t < INTRO_LOAD) {
      const k = Math.min(1, t / INTRO_LOAD), bw = 160;
      ui.setFont(ctx, 10); ctx.fillStyle = F.bannerInk; ctx.textAlign = 'center';
      ctx.fillText(I.loading.replace('{p}', String(Math.floor(k * 100))), cx, cy - 16); ctx.textAlign = 'left';
      ui.px(ctx, cx - bw / 2, cy, bw, 6, ERA1.black); ui.px(ctx, cx - bw / 2, cy, Math.round(bw * k), 6, F.bannerInk);
    } else {
      // the title comes in from the left in steps (the period's frame-by-frame movie, no smooth tween), then the tagline
      const k = Math.min(1, (t - INTRO_LOAD) / 1.2), steps = 8, ks = Math.floor(k * steps) / steps;
      ui.setFont(ctx, 26, 'bold'); ctx.fillStyle = F.bannerInk;
      const tw = ctx.measureText(O.header).width, x0 = c.x - tw, x1 = cx - tw / 2;
      ctx.fillText(O.header, Math.round(x0 + (x1 - x0) * ks), cy - 24);
      if (t >= INTRO_LOAD + 1.4) { ui.setFont(ctx, 11); ctx.fillStyle = ERA1.white; ctx.textAlign = 'center'; ctx.fillText(I.tagline, cx, cy + 12); ctx.textAlign = 'left'; }
    }
    // Skip Intro: bottom right, live from the first frame
    ui.setFont(ctx, 9); ctx.fillStyle = F.bannerInk;
    const sw = ctx.measureText(I.skip).width, sx = c.x + c.w - sw - 14, sy = c.y + c.h - 20;
    ctx.fillText(I.skip, sx, sy); ui.px(ctx, sx, sy + 10, Math.ceil(sw), 1, F.bannerInk);
    this.hits.push({ x: sx - 4, y: sy - 4, w: Math.ceil(sw) + 8, h: 18, id: 'ts-skipintro' });
  }

  private drawOnline(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    const O = T.online;
    if (this.web === 'saved') {
      // ⚑ S339 — the cut is a FILE now, and it is in his own folder: he goes there to send it (his answer 8)
      const nw = 340, nx = c.x + Math.round((c.w - nw) / 2), ny = c.y + 96;
      ui.bevel(ctx, nx, ny, nw, 112, true);
      ui.px(ctx, nx + 2, ny + 2, nw - 4, 14, ERA1.navy);
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.white; ctx.fillText('Restorify Media', nx + 6, ny + 4);
      ui.setFont(ctx, 11); ctx.fillStyle = ERA1.black; ctx.fillText(O.saved.heading, nx + 14, ny + 24);
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.greyDark;
      ui.wrapText(ctx, O.saved.line, nw - 28).forEach((l, i) => ctx.fillText(l, nx + 14, ny + 44 + i * 13));
      this.button(ctx, nx + nw - 150, ny + 82, O.saved.open, 'ts-openfolder', 140);
      return;
    }
    if (this.web === 'dvd') { this.drawDvd(ctx, c); return; }
    if (this.web === 'notice') {
      ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.white);
      const nx = c.x + Math.round((c.w - 300) / 2), ny = c.y + 90;
      ui.bevel(ctx, nx, ny, 300, 80, true);
      ui.px(ctx, nx + 2, ny + 2, 296, 14, ERA1.navy);
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.white; ctx.fillText('Restorify Media', nx + 6, ny + 4);
      ui.setFont(ctx, 11); ctx.fillStyle = ERA1.black; ctx.fillText(O.notice, nx + 14, ny + 28);
      this.button(ctx, nx + 300 - 90, ny + 50, O.see, 'ts-see', 80);
      return;
    }
    if (this.web === 'intro') { this.drawIntro(ctx, c); return; }   // S481
    // ⚑ S342 — the ministry's page, inside WebView (drawSite draws the browser around this rect)
    const px0 = c.x, py0 = c.y, pw = c.w, ph = c.h;
    ui.px(ctx, px0, py0, pw, ph, ERA1.white);
    ui.px(ctx, px0, py0, pw, 26, F.banner);
    ui.setFont(ctx, 14); ctx.fillStyle = F.bannerInk; ctx.fillText(O.header, px0 + 12, py0 + 6);
    ui.setFont(ctx, 12); ctx.fillStyle = ERA1.navy; ctx.fillText(O.storyTitle, px0 + 12, py0 + 36);
    // the picture: a still, or the player
    const vx = px0 + 12, vy = py0 + 56, vw = 176, vh = 132;
    if (this.web === 'page' || this.web === 'done') drawStoryStill(ctx, vx, vy, vw, vh);   // ⚑ S408 / 03-8
    // ⚑ S208 / A9 (REVIEW_ROUND_5, ERA03-10) — the still is the play button too, as a 2003 page's was: a big ▶ on it,
    //   the whole picture pressable, so the beat no longer hangs on finding two 9 px links
    if (this.web === 'page') {
      const cx = vx + Math.round(vw / 2), cy = vy + Math.round(vh / 2);
      ui.px(ctx, cx - 20, cy - 16, 40, 32, ERA1.black);
      for (let r = 0; r < 20; r++) ui.px(ctx, cx - 7, cy - 10 + r, Math.round(16 * (1 - Math.abs(r - 10) / 10)) + 1, 1, ERA1.white);
      this.hits.push({ x: vx, y: vy, w: vw, h: vh, id: 'ts-watch' });
    }
    else if (this.web === 'buffer') {
      ui.px(ctx, vx, vy, vw, vh, ERA1.black);
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.silver;
      ctx.fillText(O.buffering.replace('{p}', String(Math.min(100, Math.floor(this.webT / BUFFER_SECONDS * 100)))), vx + 34, vy + 60);
    } else {
      const bi = blockAt(2, this.webT).bi;
      drawBlock(ctx, VERSIONS[2][bi], vx, vy, vw, vh, this.tick, false, true);
    }
    // the words beside it
    const tx = vx + vw + 14, tw = px0 + pw - 12 - tx;
    ui.setFont(ctx, 10); ctx.fillStyle = ERA1.black;
    let y = vy + 2;
    for (const l of ui.wrapText(ctx, O.quote, tw)) { ctx.fillText(l, tx, y); y += 13; }
    y += 6;
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark;
    for (const l of ui.wrapText(ctx, O.para, tw)) { ctx.fillText(l, tx, y); y += 12; }
    y += 10;
    const link = (label: string, id: string | null): void => {
      ui.setFont(ctx, 9); ctx.fillStyle = id ? ERA1.navy : ERA1.grey;
      ctx.fillText(label, tx, y); const w = ctx.measureText(label).width;
      ui.px(ctx, tx, y + 10, Math.ceil(w), 1, id ? ERA1.navy : ERA1.grey);
      if (id) this.hits.push({ x: tx - 2, y: y - 2, w: Math.ceil(w) + 4, h: 14, id });
      y += 16;
    };
    // ⚑ S408 / 03-8 (his headset, 20 Nov: "watching dial-up… no, we should watch it in the broadband because it's 2003";
    //   "it's very fast, this ADSL") — the page streams on broadband: one link, and the stream opens at 300k
    const watchable = this.web === 'page';
    link(O.watchBB, watchable ? 'ts-watch' : null);
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.grey; ctx.fillText(O.requires, tx, y); y += 18;
    // ⚑ S271 (his 31 Oct: "Applications available in this restore page… What is this information?") — the frame's
    //   own refusal ("unavailable in this restored page") read as the ministry's words. Now the page simply shows its
    //   call to apply, greyed and not pressable, and what his story is doing: bringing others in.
    if (this.web === 'done') {
      // ⚑ S302 (headset B: "Start here … It has a arrow pointing there and no [button] … what am I supposed to do?") —
      //   the call is a link now: it opens the ministry's application, and the application is the 1997 Family Form,
      //   addressed to the next family, with "Daniel's story" already ticked as how they heard. His story recruits.
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.navy;
      ctx.fillText(O.start, vx, vy + vh + 12);
      const sw = Math.ceil(ctx.measureText(O.start).width);
      ui.px(ctx, vx, vy + vh + 22, sw, 1, ERA1.navy);
      this.hits.push({ x: vx - 2, y: vy + vh + 8, w: sw + 4, h: 16, id: 'ts-apply' });
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.warnDark;
      ui.wrapText(ctx, O.count.replace('{n}', '3'), px0 + pw - 12 - vx).forEach((l, i) => ctx.fillText(l, vx, vy + vh + 30 + i * 11));
    }
    if (this.applyOpen) this.drawApply(ctx, c);
  }

  /** S302 — the application behind "Start here": the 1997 Family Form, online, for the next son */
  private drawApply(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    this.hits = this.hits.filter((h) => !h.id.startsWith('ts-'));
    const A = T.online.apply, w = 330, h = 238, x = c.x + Math.round((c.w - w) / 2), y = c.y + 34;
    const f = ui.windowFrame(ctx, x, y, w, h, A.title, true);
    ui.px(ctx, f.x, f.y, f.w, f.h, ERA1.white);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark;
    const leadRows = ui.wrapText(ctx, A.lead, f.w - 16); leadRows.forEach((l, i) => ctx.fillText(l, f.x + 8, f.y + 6 + i * 11));
    let yy = f.y + 12 + leadRows.length * 11;
    for (const fl of A.fields) {
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.black; ctx.fillText(fl, f.x + 8, yy);
      ui.px(ctx, f.x + 8, yy + 11, f.w - 16, 1, ERA1.silver); yy += 18;
    }
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.black; ctx.fillText(A.heard, f.x + 8, yy + 2);
    ui.px(ctx, f.x + 10, yy + 16, 8, 8, ERA1.white); ui.px(ctx, f.x + 10, yy + 16, 8, 1, ERA1.grey); ui.px(ctx, f.x + 10, yy + 16, 1, 8, ERA1.grey);
    ui.px(ctx, f.x + 12, yy + 18, 4, 4, ERA1.black);
    ctx.fillText(A.heardTicked, f.x + 24, yy + 16);
    this.hits.push({ ...f.closeBox, id: 'ts-apply-close' });
    // ⚑ S339 (his 8 Nov: "this is not very well explained, please do explain… there's no continuation") — one line
    //   says what the form is, in the site's own voice, and the form's own button goes on to the collection
    ui.px(ctx, f.x + 8, yy + 32, f.w - 16, 1, ERA1.silver);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.navy;
    ui.wrapText(ctx, A.explain, f.w - 16).forEach((l, i) => ctx.fillText(l, f.x + 8, yy + 38 + i * 11));
    const nl = A.next; ui.setFont(ctx, 10);
    const nw = Math.ceil(ctx.measureText(nl).width) + 18;
    this.button(ctx, f.x + f.w - nw - 6, f.y + f.h - 24, nl, 'ts-apply-next', nw);
  }
  private applyOpen = false;

  /** ⚑ S339 / T49 (his answers 11 and 12) — "Discover the New You", the collection: the DVDs and their teasers, the
   *  ministry's web shop of 2003. His own story is the newest tile; Caleb's teaser is the one that plays. */
  private drawDvd(ctx: CanvasRenderingContext2D, c: ui.ContentRect): void {
    const D = T.online.dvd;
    const px0 = c.x, py0 = c.y, pw = c.w, ph = c.h;
    ui.px(ctx, px0, py0, pw, ph, ERA1.white);
    ui.px(ctx, px0, py0, pw, 40, F.banner);
    ui.setFont(ctx, 14); ctx.fillStyle = F.bannerInk; ctx.fillText(D.header, px0 + 12, py0 + 5);
    ui.setFont(ctx, 9); ctx.fillStyle = F.osd; ctx.fillText(D.sub, px0 + 12, py0 + 24);
    ui.setFont(ctx, 10); ctx.fillStyle = F.bannerInk;
    const pr = D.price, prw = ctx.measureText(pr).width; ctx.fillText(pr, px0 + pw - 12 - prw, py0 + 14);
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.greyDark; ctx.fillText(D.lead, px0 + 12, py0 + 48);
    const tiles = D.tiles as { id: string; name: string; line: string; tag: string }[];
    const tw = Math.floor((pw - 36) / 2), th = 74;
    tiles.forEach((tl, i) => {
      const tx = px0 + 12 + (i % 2) * (tw + 12), ty = py0 + 62 + Math.floor(i / 2) * (th + 6);
      const live = tl.id === 'caleb', hov = live && this.hover === 'ts-teaser';
      ui.px(ctx, tx, ty, tw, th, hov ? ERA1.titleBlue : ERA1.silver);
      ui.px(ctx, tx + 1, ty + 1, tw - 2, th - 2, ERA1.paper);
      const vx = tx + 5, vy = ty + 5, vw = 84, vh = 63;
      // ⚑ S342 (his 9 Nov answer 4) — every tile has its picture: Caleb's room, Daniel's set, Marcus in a room of his
      //   own (faceless, invented), and for "Your story?" the empty chair under the studio light
      if (tl.id === 'caleb') drawFootage(ctx, 'caleb', 4, vx, vy, vw, vh, 0, true);
      else if (tl.id === 'daniel') drawFootage(ctx, 'daniel', 9, vx, vy, vw, vh, 0, true);
      else if (tl.id === 'marcus') drawPixelScene(ctx, 'marcus', vx, vy, vw, vh);
      else drawPixelScene(ctx, 'chair', vx, vy, vw, vh);
      if (live) {
        const cx = vx + vw / 2, cy = vy + vh / 2;
        ui.px(ctx, cx - 13, cy - 10, 26, 20, ERA1.black);
        for (let r = 0; r < 12; r++) ui.px(ctx, cx - 4, cy - 6 + r, Math.round(10 * (1 - Math.abs(r - 6) / 6)) + 1, 1, ERA1.white);
        this.hits.push({ x: tx, y: ty, w: tw, h: th, id: 'ts-teaser' });
      }
      const lx = vx + vw + 8, lw = tx + tw - 6 - lx;
      ui.setFont(ctx, 10); ctx.fillStyle = ERA1.navy; ctx.fillText(tl.name, lx, vy);
      ui.setFont(ctx, 9); ctx.fillStyle = ERA1.black;
      ui.wrapText(ctx, tl.line, lw).slice(0, 3).forEach((l, r) => ctx.fillText(l, lx, vy + 16 + r * 11));
      ctx.fillStyle = live ? ERA1.navy : tl.id === 'daniel' ? ERA1.warnDark : ERA1.grey;
      ctx.fillText(tl.tag, lx, vy + vh - 10);
    });
    // the page's own way out once the teaser has played (the window's X does the same)
    if (this.teaserSeen) {
      ui.setFont(ctx, 10);
      const lw = Math.ceil(ctx.measureText(D.done).width) + 24;
      this.button(ctx, px0 + pw - lw - 12, py0 + ph - 26, D.done, 'ts-done', lw);
    }
  }

  /** ⚑ S342 — Restorify Media's site, in the 2003 browser (WebView, the one Harbor uses: web2003.ts drawWebView) */
  private drawSite(ctx: CanvasRenderingContext2D): void {
    const O = T.online;
    const dvd = this.web === 'dvd';
    const wv = drawWebView(ctx, {
      title: dvd ? O.dvd.pageTitle : O.pageTitle,
      address: this.web === 'notice' ? O.dvd.blank : dvd ? O.dvd.address : O.address,
      closeId: dvd && this.teaserSeen ? 'ts-done' : 'ts-close',
      backId: dvd && !this.applyOpen ? 'ts-webback' : null,
      status: this.web === 'buffer' ? O.statusBuffer : this.web === 'notice' ? O.statusOpening : undefined,
      hover: this.hover
    });
    this.hits.push(...wv.hits);
    const b = wv.page;
    const rect = { x: b.x, y: b.y, w: b.w, h: b.h, closeBox: { x: 0, y: 0, w: 0, h: 0 } } as ui.ContentRect;
    withFace('sans', () => this.drawOnline(ctx, rect));   // ⚑ S458 (job 44 A1): a 2003 page, in its author's Verdana
  }

  /** ⚑ S342 (his 9 Nov answer 4: "while Caleb speaks, it must show Caleb… in a 2003 video-player look") — the teaser
   *  plays in MediaPlay 9, the player his page says it requires: Caleb in his room the whole time, the presenter's
   *  question as an off-camera subtitle, his answer, and the cut — the frame freezes, the tape tears, END OF TEASER. */
  private drawTeaser(ctx: CanvasRenderingContext2D): void {
    const W = ERA1_CANVAS.width, H = ERA1_CANVAS.height - 22;
    ui.px(ctx, 0, 0, W, H, ERA1.tealDark);
    const ww = 472, wh = 330, wx = Math.round((W - ww) / 2), wy = Math.round((H - wh) / 2);
    const c = ui.windowFrame(ctx, wx, wy, ww, wh, TEASER.playerTitle, true);
    ui.px(ctx, c.x, c.y, c.w, c.h, ERA1.greyDark);
    const vw = c.w - 12, vh = Math.round(vw * 9 / 16), vx = c.x + 6, vy = c.y + 6;
    const t = this.webT;
    const cut = t >= TEASER.cutSeconds;
    // the picture: Caleb, live until the cut, then held on the frame where the word stopped
    // ⚑ S408 / 03-10 (his headset, 215148: white speckle over the picture) — the DVD's teaser is the ministry's own clean copy:
    //   no sensor noise over it (the raw take in the tape folder keeps its noise)
    drawFootage(ctx, 'caleb', 2 + Math.min(t, TEASER.cutSeconds), vx, vy, vw, vh, cut ? 2 + TEASER.cutSeconds : this.tick, cut, true);
    if (cut) {
      // the tear: a band of black across the held frame and the card over it
      ui.px(ctx, vx, vy + Math.round(vh * 0.42), vw, Math.round(vh * 0.16), F.black);
      ui.setFont(ctx, 11); ctx.fillStyle = F.osd;
      const e = TEASER.ended, ew = ctx.measureText(e).width;
      ctx.fillText(e, vx + Math.round((vw - ew) / 2), vy + Math.round(vh / 2) - 6);
    } else {
      const who = t < TEASER.questionSeconds ? TEASER.presenter : TEASER.who;
      const line = t < TEASER.questionSeconds ? TEASER.question : TEASER.answer;
      ui.setFont(ctx, 11);
      const rows = ui.wrapText(ctx, line, vw - 40);
      rows.forEach((r, i) => {
        const rw = ctx.measureText(r).width, ry = vy + vh - 12 - (rows.length - i) * 15;
        ui.px(ctx, vx + Math.round((vw - rw) / 2) - 4, ry - 2, Math.ceil(rw) + 8, 15, F.black);
        ctx.fillStyle = F.sub; ctx.fillText(r, vx + Math.round((vw - rw) / 2), ry);
      });
      ui.setFont(ctx, 9); ctx.fillStyle = F.subWho; ctx.fillText(who, vx + 10, vy + vh - 12 - rows.length * 15 - 14);
    }
    // the transport: play/pause, the seek bar, the time, the volume — the period's player, nothing pressable
    const ty = vy + vh + 8;
    ui.px(ctx, c.x, ty - 2, c.w, c.y + c.h - ty + 2, ERA1.beige);
    ui.button(ctx, c.x + 8, ty + 4, 26, 18, cut ? '\u25b6' : '\u275a\u275a', {});
    ui.button(ctx, c.x + 38, ty + 4, 26, 18, '\u25a0', {});
    const sx = c.x + 72, sw = c.w - 170;
    ui.px(ctx, sx, ty + 11, sw, 4, ERA1.grey);
    const k = Math.min(1, t / TEASER.endSeconds);
    ui.px(ctx, sx, ty + 11, Math.round(sw * k), 4, ERA1.titleBlue);
    ui.px(ctx, sx + Math.round(sw * k) - 3, ty + 7, 6, 12, ERA1.navy);
    const mmss = (v: number): string => `0:${String(Math.floor(v)).padStart(2, '0')}`;
    ui.setFont(ctx, 9); ctx.fillStyle = ERA1.black;
    ctx.fillText(`${mmss(Math.min(t, TEASER.endSeconds))} / ${mmss(TEASER.endSeconds)}`, sx + sw + 8, ty + 8);
    ui.setFont(ctx, 8); ctx.fillStyle = ERA1.greyDark;
    ctx.fillText(TEASER.file, c.x + 8, ty + 28);
  }
}

// ── the story's still ────────────────────────────────────────────────────────
/**
 * ⚑ S408 / 03-8 (his headset, 20 Nov: "we kind of need to revamp this image… this one is a little bit bleh", 215022) — the
 * still the ministry puts on his story was a raw frame of the shoot (the grey set, a slumped silhouette): the camera's
 * picture, not the programme's. A 2003 ministry page shows its own packaging, so the still is the infomercial's own
 * grammar (netvision.ts drawTestimonySet, the set he called "awesome"): BEFORE | AFTER, side by side — the grey set and
 * the window, a man folded on a stool; the warm paper wall and the olive floor, the same man standing, open, the
 * family-shaped shadows behind him. Faceless, as every body in the piece; invented; the palette's colours only. The
 * programme's self-presentation (operable): the packaging of a person is the point, and PureMail takes it apart.
 * Used by the page and by the file in his "1997" folder (folder1997.ts).
 */
export function drawStoryStill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const half = Math.floor(w / 2), floorY = y + Math.round(h * 0.82), sc = h / 132;
  // BEFORE: the grey set, the band above, the window, the dark floor; folded over on the stool
  ui.px(ctx, x, y, half, h, ERA1.grey);
  ui.px(ctx, x, y, half, Math.round(h * 0.2), ERA1.greyDark);
  ui.px(ctx, x, floorY, half, h - (floorY - y), ERA1.greyDark);
  const ww = Math.round(half * 0.34), wh = Math.round(h * 0.3), wx = x + half - ww - Math.round(half * 0.1), wy = y + Math.round(h * 0.26);
  ui.px(ctx, wx - 2, wy - 2, ww + 4, wh + 4, ERA1.greyDark);
  ui.px(ctx, wx, wy, ww, wh, ERA1.silver);
  ui.px(ctx, wx + Math.round(ww / 2) - 1, wy, 2, wh, ERA1.greyDark);
  ui.px(ctx, wx, wy + Math.round(wh / 2) - 1, ww, 2, ERA1.greyDark);
  const stoolX = x + Math.round(half * 0.38);
  ui.px(ctx, stoolX - Math.round(9 * sc), floorY - Math.round(16 * sc), Math.round(20 * sc), Math.max(2, Math.round(3 * sc)), ERA1.black);
  figure(ctx, stoolX, floorY + 2, { scale: 0.62 * sc, seated: true, lean: 7, headDrop: 8, turn: 0.7, handsFolded: true });
  // AFTER: the paper wall, the beige band, the olive floor; standing, open, the family-shaped shadows behind him
  const ax = x + half, aw = w - half;
  ui.px(ctx, ax, y, aw, h, ERA1.paper);
  ui.px(ctx, ax, y, aw, Math.round(h * 0.16), ERA1.beige);
  ui.px(ctx, ax, floorY, aw, h - (floorY - y), ERA1.olive);
  const acx = ax + Math.round(aw * 0.52);
  figure(ctx, acx - Math.round(aw * 0.3), floorY + 1, { scale: 0.4 * sc, color: ERA1.silver, turn: 0.8, armSpread: 0.12 });
  figure(ctx, acx + Math.round(aw * 0.3), floorY + 1, { scale: 0.32 * sc, color: ERA1.silver, turn: 0.8, armSpread: 0.1 });
  figure(ctx, acx, floorY + 3, { scale: 0.7 * sc, armSpread: 0.3, armLift: 0.14, headDrop: -1 });
  // the seam, and the ad's two words in its own colours, under the bands (not on a thumbnail too small to carry them)
  ui.px(ctx, x + half - 1, y, 2, h, ERA1.white);
  if (w < 140) { ctx.restore(); return; }
  ui.setFont(ctx, 9);
  const by = y + Math.round(h * 0.2) + 3;
  ctx.fillStyle = ERA1.warnDark; ctx.fillText(mediaCopy.before, x + 5, by);
  ctx.fillStyle = ERA1.ok; ctx.fillText(mediaCopy.after, ax + 5, by);
  ctx.restore();
}

// ── the footage ──────────────────────────────────────────────────────────────
/**
 * ⚑ S207 — TAPE 04 IS THE AD'S SHOOT (his ruling, 2026-10-01: merge — "the documentary is one thing and the infomercial
 * another… a clash of ideas"; and of S206's drawing: "these new images of the tape aren't great"). Daniel is filmed for
 * Restorify's own infomercial, "Discover the New You": Tape 04 is the RAW footage of its ACTUAL PARTICIPANT segment.
 * So it is drawn in the ad's own language (src/desktop/apps/netvision.ts, the testimony set he called "awesome"):
 * the BEFORE set — grey flats, the window, one hard light from above — and black silhouettes built from limbs, a
 * seated body's knees to camera, a head that drops. Raw, it shows what the cut ad hides: the edges of the flats, the
 * dark studio around them, the lamp on its stand, the boom dipping in. At "cut" the hard light goes off and the flat
 * work lights come on; Caleb walks in out of the dark of the studio.
 * ⚑ W1-D9 — the tape had a fourth file, BROLL_set.avi (an empty AFTER set, with silhouettes, for twelve seconds). It
 * belonged to nothing: no line, no cut of the edit, no beat of the story. It is cut; the folder holds the takes and the tone.
 * ⚑ W1-D8 — and Caleb_B is no longer the same shoot from the same chair: it is his own webcam, at night (drawWebcam).
 */
interface Pose { scale: number; seated?: boolean; lean?: number; headDrop?: number; turn?: number; armSpread?: number; armLift?: number; handsFolded?: boolean; reach?: number; step?: number; color?: string }
/** the ad's limb: a run of square stamps — pixel-true, as the ad draws them */
function limb(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, thick: number, color: string): void {
  const steps = Math.max(Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))), 1);
  const h = Math.floor(thick / 2);
  ctx.fillStyle = color;
  for (let i = 0; i <= steps; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * (i / steps)) - h, Math.round(y0 + (y1 - y0) * (i / steps)) - h, thick, thick);
}
/** the ad's figure (netvision.ts drawFigure), with a reach for the end of the outtake */
function figure(ctx: CanvasRenderingContext2D, cx: number, baseY: number, p: Pose): void {
  const s = p.scale, col = p.color ?? ERA1.black, lean = (p.lean ?? 0) * s, drop = (p.headDrop ?? 0) * s;
  const spread = p.armSpread ?? 0, lift = p.armLift ?? 0, turn = p.turn ?? 1;
  const t = (n: number): number => Math.max(2, Math.round(n * s));
  const hipY = Math.round(baseY - (p.seated ? 22 : 30) * s);
  const shoulderY = Math.round(hipY - 24 * s + drop);
  const shoulderX = Math.round(cx + lean);
  const half = 10 * s * (0.34 + 0.66 * turn);
  if (p.seated) {
    const kneeY = hipY + 3 * s;
    for (const side of [-1, 1]) { const kx = cx + 17 * s + side * 4 * s; limb(ctx, cx + side * 4 * s, hipY, kx, kneeY, t(7), col); limb(ctx, kx, kneeY, kx - 3 * s, baseY, t(6), col); }
  } else {
    const st = p.step ?? 0;
    for (const side of [-1, 1]) limb(ctx, cx + side * 3 * s, hipY, cx + side * (4 + 2 * turn) * s + side * st * 4 * s, baseY, t(7), col);
  }
  limb(ctx, cx, hipY, shoulderX, shoulderY, t(11), col);
  limb(ctx, shoulderX - half, shoulderY, shoulderX + half, shoulderY, t(7), col);
  for (const side of [-1, 1]) {
    const sx = shoulderX + side * half;
    let ex: number, ey: number, hx: number, hy: number;
    if (p.handsFolded) { ex = sx + side * 2 * s; ey = shoulderY + 12 * s; hx = cx + side * 3 * s; hy = hipY - 2 * s; }
    else { ex = sx + side * (2 + spread * 12) * s; ey = shoulderY + (12 - lift * 9) * s; hx = ex + side * (2 + spread * 14) * s; hy = ey + (11 - lift * 20) * s; }
    if (p.reach && side === 1) { ex = sx + 8 * s * p.reach; ey = shoulderY + 9 * s; hx = ex + 10 * s * p.reach; hy = ey + 1 * s; }
    limb(ctx, sx, shoulderY + s, ex, ey, t(6), col);
    limb(ctx, ex, ey, hx, hy, t(5), col);
  }
  const headR = 7 * s, hx0 = Math.round(shoulderX + lean * 0.35), hy0 = Math.round(shoulderY - 9 * s);
  limb(ctx, hx0, hy0 + headR, shoulderX, shoulderY, t(4), col);
  ctx.fillStyle = col; ctx.beginPath();
  ctx.ellipse(hx0, hy0, Math.max(2, Math.round(headR * (0.78 + 0.22 * turn))), Math.max(2, Math.round(headR * 1.08)), 0, 0, Math.PI * 2); ctx.fill();
}
const ease = (k: number): number => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };

/** the camcorder's raw picture of the shoot at time t, then the camera's own words */
export function drawFootage(ctx: CanvasRenderingContext2D, clip: ClipId, t: number, x: number, y: number, w: number, h: number, tick: number, still = false, clean = false): void {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (clip === 'tone') {
    ui.px(ctx, x, y, w, h, F.black);
    ui.setFont(ctx, 9); ctx.fillStyle = F.osd; ctx.fillText(T.tapes.toneLabel, x + 14, y + h / 2 - 14);
    for (let i = 0; i < 24; i++) {
      const lv = Math.abs(Math.sin(tick * 3 + i * 1.7)) * 0.25 + 0.05;
      ui.px(ctx, x + 14 + i * 8, y + h / 2 + 20 - Math.round(lv * 30), 5, Math.round(lv * 30), ERA1.ok);
    }
    ctx.restore();
    return;
  }
  if (clip === 'caleb') { drawWebcam(ctx, t, x, y, w, h, tick, still, clean); ctx.restore(); return; }
  const s = w / 400, S = (n: number): number => Math.round(n * s);
  // Daniel_A is the shoot (Caleb_B is his own webcam, above): the set's one hard light, off at "cut"; the studio's flat work lights after
  const hardOn = 1 - ease((t - 16.9) / 0.3);
  const workOn = ease((t - 17.6) / 0.6);
  const ox = x;
  // the studio: dark, and the set built in the middle of it
  ui.px(ctx, x, y, w, h, F.black);
  ui.px(ctx, x, y + Math.round(h * 0.86), w, h, ERA1.greyDark);   // the studio floor
  const setX = ox + S(70), setW = S(260), setTop = y + S(14), floorY = y + Math.round(h * 0.82);
  // the BEFORE set: grey flats, a darker band above, the window — the ad's own, seen raw
  ui.px(ctx, setX, setTop, setW, floorY - setTop, ERA1.grey);
  ui.px(ctx, setX, setTop, setW, S(34), ERA1.greyDark);
  ui.px(ctx, setX, floorY, setW, S(18), ERA1.greyDark);
  const wx = setX + S(170), wy = setTop + S(46), ww = S(64), wh = S(54);
  ui.px(ctx, wx - S(3), wy - S(3), ww + S(6), wh + S(6), ERA1.greyDark);
  ui.px(ctx, wx, wy, ww, wh, ERA1.silver);
  ui.px(ctx, wx + Math.round(ww / 2) - 1, wy, S(2), wh, ERA1.greyDark);
  ui.px(ctx, wx, wy + Math.round(wh / 2) - 1, ww, S(2), ERA1.greyDark);
  // the flats' raw edges: their bracing, which the cut ad crops away with black bars
  ui.px(ctx, setX - S(2), setTop, S(2), floorY - setTop + S(18), ERA1.silver);
  ui.px(ctx, setX + setW, setTop, S(2), floorY - setTop + S(18), ERA1.silver);
  // the hard light: its lamp on a stand outside the set, and its cone straight down on the stool
  ui.px(ctx, ox + S(24), y + S(20), S(3), floorY - y, ERA1.grey);
  ui.px(ctx, ox + S(14), y + S(14), S(22), S(10), hardOn > 0.5 ? ERA1.tooltip : ERA1.greyDark);
  const stoolX = setX + S(96);
  if (hardOn > 0) {
    const was = ctx.globalAlpha; ctx.globalAlpha = was * 0.16 * hardOn;
    for (let i = 0; i < 20; i++) { const ww2 = S(10 + i * 2), yy = setTop + i * Math.round((floorY - setTop) / 20); ui.px(ctx, stoolX - Math.round(ww2 / 2), yy, ww2, Math.ceil((floorY - setTop) / 20) + 1, ERA1.silver); }
    ctx.globalAlpha = was;
  }
  // the boom, dipping in over the subject while he talks; lifted away after cut
  const boomY = y + S(t > 17.4 ? -40 : 6) + Math.round(Math.sin(tick * 0.9) * 2);
  ui.px(ctx, x, boomY, stoolX - x - S(6), S(3), ERA1.grey);
  ui.px(ctx, stoolX - S(10), boomY - S(3), S(16), S(9), ERA1.greyDark);
  // the stool
  ui.px(ctx, stoolX - S(10), floorY - S(20), S(22), S(3), ERA1.greyDark);
  ui.px(ctx, stoolX - S(8), floorY - S(17), S(2), S(17), ERA1.greyDark); ui.px(ctx, stoolX + S(8), floorY - S(17), S(2), S(17), ERA1.greyDark);
  const breath = (Math.sin(tick * 1.15) + 1) / 2;
  const sc = 1.25 * s;
  // DANIEL: slumped as the ad's BEFORE wants him; the template's lines; "cut"; he breathes out, stands
  const seated = t < 18.4;
  const reach = t > 33.2 && t < 35.6 ? ease((t - 33.2) / 0.5) : 0;
  const turnTo = t > 25.6 ? ease((t - 25.6) / 0.8) : 0;
  figure(ctx, stoolX + (seated ? 0 : S(6)), floorY + 2, {
    scale: sc, seated, lean: seated ? (t < 12.2 ? 7 : 5) : 2 + turnTo * 3, headDrop: seated ? (t < 3.4 ? 8 : t < 12.2 ? 6 : t < 16.4 ? 4 : 9) + breath * 1.2 : (t < 26 ? 3 : 0),
    turn: seated ? 0.7 : 0.6 + turnTo * 0.4, handsFolded: seated && t < 7.8, armSpread: seated && t >= 12.2 && t < 16.4 ? 0.25 : 0, reach
  });
  if (t > 21.0) {   // Caleb, out of the dark of the studio, looking for where to sit
    const k = ease((t - 21.0) / 3.6);
    const fromX = x + w + S(20), toX = stoolX + S(80) - (t > 30.8 ? ease((t - 30.8) / 1.0) * S(14) : 0);
    const cx = Math.round(fromX + (toX - fromX) * k);
    figure(ctx, cx, floorY + 2, { scale: sc * 1.04, turn: t > 25.8 ? 0.95 : 0.55, headDrop: t > 26 && t < 28.6 ? -1 : 0, step: k > 0 && k < 1 ? Math.sin(t * 7) : 0, armSpread: 0.04 });
  }
  // after cut: the studio's flat work lights over everything
  if (workOn > 0) { const was = ctx.globalAlpha; ctx.globalAlpha = was * 0.14 * workOn; ui.px(ctx, x, y, w, h, ERA1.white); ctx.globalAlpha = was; }
  // the camcorder: interlace, a little noise
  const was = ctx.globalAlpha;
  ctx.globalAlpha = was * 0.12;
  for (let yy = y; yy < y + h; yy += 3) ui.px(ctx, x, yy, w, 1, F.scan);
  if (!still) {
    ctx.globalAlpha = was * 0.35;
    for (let i = 0; i < 40; i++) {
      const nx = x + ((i * 97 + Math.floor(tick * 24) * 31) % w), ny = y + ((i * 53 + Math.floor(tick * 24) * 17) % h);
      ui.px(ctx, nx, ny, 1, 1, i % 2 ? F.osd : F.black);
    }
  }
  ctx.globalAlpha = was;
  if (!still) {
    ui.setFont(ctx, Math.max(7, Math.round(9 * s)));
    if (Math.floor(tick * 2) % 2 === 0) ui.px(ctx, x + 8, y + 9, Math.round(6 * s) + 1, Math.round(6 * s) + 1, F.rec);
    ctx.fillStyle = F.osd; ctx.fillText('REC', x + 18, y + 7);
    const tw = ctx.measureText(T.tapes.tape).width;
    ctx.fillText(T.tapes.tape, x + w - 10 - tw, y + 7);
    const base = 252;
    const sec = base + Math.floor(t), fr = Math.floor((t % 1) * 25);
    const tc = `00:${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}:${String(fr).padStart(2, '0')}`;
    ctx.fillText(tc, x + w - 10 - ctx.measureText(tc).width, y + h - 16);
    ctx.fillText('SP', x + 10, y + h - 16);
  }
  ctx.restore();
}

/**
 * ⚑ W1-D8 (walkthrough 1: "Caleb's video should be different from Daniel's") — CALEB_B IS HIS OWN, not the programme's.
 * Daniel is shot on the set: grey flats, a hard top light, a camcorder's REC and timecode, a figure in black. Caleb is
 * shot on a 2003 webcam in his own room at night: close, head and shoulders, warm — one desk lamp, a window on a
 * streetlight, a shelf — the screen's cool glow on the side of his face, and a picture that is poor on purpose: it
 * is drawn at a third of the resolution and blown up with hard pixels, at eight frames a second, with no REC and no
 * tape — only the little light that says the camera is on. It stalls twice (the connection, or his hand off the
 * mouse), and the picture is bumped once at the start and once at "Once more" (he nudges the camera; a hand rubs
 * his eyes). Same drawing system — stamps, the theme's palette (calendar.ts FOOTAGE), faceless bodies — and no footage.
 * His lines are unchanged (s2_testimony.json): this changes how he looks, not what he says.
 */
let camBuf: HTMLCanvasElement | null = null;
/** [t, head drop, toward the lens, lean, rubbing his eyes] — the take's body, line by line */
const WEBCAM_POSE: Array<[number, number, number, number, number]> = [
  [0, 3, 0, 1, 0], [2.6, 3, 0, 1, 0],                    // reading the first line off the screen
  [3.4, 1, 0.2, 0, 0], [6.4, 1.5, 0.2, 0, 0],            // "I came to New Morning angry."
  [7.2, -0.5, 0.2, -1, 0], [10.2, -0.5, 0.3, -1, 0],     // "I left it with a family." — his head comes up
  [11.0, -1.5, 1, -2, 0], [14.2, -1.5, 1, -2, 0],        // "If you're watching this —" — to the lens
  [15.2, 3.5, 0, 1, 0], [17.2, 4, 0, 1.5, 0],            // "Once more, slower?" — he lets go of it
  [17.8, 6, 0, 2, 1], [19.2, 6, 0, 2, 1], [20, 5, 0, 2, 0]
];
/** the connection stalls: the picture holds on its last frame */
const WEBCAM_STALLS: Array<[number, number]> = [[4.7, 5.6], [12.4, 13.3]];
function webcamPose(t: number): [number, number, number, number] {
  const P = WEBCAM_POSE;
  if (t <= P[0][0]) return [P[0][1], P[0][2], P[0][3], P[0][4]];
  for (let i = 1; i < P.length; i++) {
    if (t <= P[i][0]) {
      const k = ease((t - P[i - 1][0]) / (P[i][0] - P[i - 1][0])), a = P[i - 1], b = P[i];
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k, a[4] + (b[4] - a[4]) * k];
    }
  }
  const e = P[P.length - 1]; return [e[1], e[2], e[3], e[4]];
}
function drawWebcam(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, w: number, h: number, tick: number, still: boolean, clean = false): void {
  const lw = Math.max(48, Math.round(w / 3)), lh = Math.max(27, Math.round(h / 3));
  if (!camBuf) camBuf = document.createElement('canvas');
  if (camBuf.width !== lw || camBuf.height !== lh) { camBuf.width = lw; camBuf.height = lh; }
  const b = camBuf.getContext('2d');
  if (!b) return;
  // eight frames a second; a stall holds the frame it began on
  const FPS = 8;
  let tc = Math.floor(t * FPS) / FPS;
  for (const [a, z] of WEBCAM_STALLS) if (t >= a && t < z) tc = Math.floor(a * FPS) / FPS;
  const fr = Math.floor(tc * FPS);
  const tk = tc + (tick - t);   // the room's own slow motion (breath, the screen's flicker) keeps the frame's time
  const rnd = (n: number): number => { const v = Math.sin(n * 127.1 + fr * 311.7) * 43758.5453; return v - Math.floor(v); };
  const R = (col: string, rx: number, ry: number, rw: number, rh: number, a = 1): void => { b.globalAlpha = a; b.fillStyle = col; b.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh)); };
  const E = (col: string, cx: number, cy: number, rx: number, ry: number, a = 1, from = 0, to = Math.PI * 2): void => {
    b.globalAlpha = a; b.fillStyle = col; b.beginPath(); b.ellipse(cx, cy, rx, ry, 0, from, to); b.fill();
  };
  b.imageSmoothingEnabled = false;
  R(F.black, 0, 0, lw, lh);
  // the room: a dim wall, and the lamp's pool on it
  R(F.panelDk, 0, 0, lw, lh * 0.8, 0.5);
  const lampX = lw * 0.1, lampY = lh * 0.2;
  for (let i = 0; i < 7; i++) E(F.key, lampX + 4, lampY + 4, lw * (0.09 + i * 0.06), lh * (0.14 + i * 0.1), 0.05);
  // the window: a streetlight on the night, a curtain's edge
  R(F.door, lw * 0.3 - 1, lh * 0.08 - 1, lw * 0.17 + 2, lh * 0.36 + 2, 0.9);
  R(F.caseSpine, lw * 0.3, lh * 0.08, lw * 0.17, lh * 0.36, 0.7);
  R(F.door, lw * 0.3 + lw * 0.085, lh * 0.08, 1, lh * 0.36, 0.9);
  R(F.doorLight, lw * 0.4, lh * 0.15, 2, 2, 0.8);
  R(F.panel, lw * 0.3, lh * 0.08, lw * 0.025, lh * 0.36, 0.6);
  // the shelf, with a few spines on it
  R(F.chair, lw * 0.7, lh * 0.34, lw * 0.28, 2, 0.8);
  const spines = [F.caseSpine, F.cross, F.wall, F.panel, F.calebJacket, F.table, F.caseSpine];
  spines.forEach((col, i) => R(col, lw * 0.72 + i * 3.4, lh * 0.34 - (6 + (i * 5) % 4), 2, 6 + (i * 5) % 4, 0.55));
  // the desk, the lamp on it
  R(F.table, 0, lh * 0.84, lw * 0.3, lh * 0.2, 0.9);
  R(F.stand, lampX + 3, lampY + 6, 1, lh * 0.84 - lampY - 6);
  R(ERA1.greyDark, lampX - 1, lh * 0.83, 9, 2);
  R(F.key, lampX - 2, lampY, 11, 5, 0.95);
  // Caleb: head and shoulders, close, a little right of the middle; faceless, as every body in the piece
  const [drop, near, lean, rub] = webcamPose(tc);
  const cx = lw * 0.56, breath = Math.sin(tk * 1.1) * 0.7;
  const k = 1 + 0.1 * near, shY = lh * 0.66 + drop + breath - 3 * near;
  const sw = lw * 0.26 * k, ry = lh * 0.18 * k, rx = lh * 0.15 * k, hcx = cx + lean * 1.2, hcy = shY - 7 - ry * 0.85;
  const torso = (): void => { b.beginPath(); b.moveTo(cx - sw, lh); b.lineTo(cx - sw + 2, shY + 7); b.lineTo(cx - sw * 0.55, shY); b.lineTo(cx + sw * 0.55, shY); b.lineTo(cx + sw - 2, shY + 7); b.lineTo(cx + sw, lh); b.closePath(); };
  b.globalAlpha = 1; b.fillStyle = F.calebJacket; torso(); b.fill();
  // the side away from the lamp falls into shadow — on the jacket only
  b.save(); torso(); b.clip(); R(ERA1.black, cx + sw * 0.1, shY, sw, lh, 0.22); R(F.key, cx - sw + 2, shY + 6, 2, lh, 0.22); b.restore();
  R(F.skin2, cx - 3 + lean * 0.6, shY - 8, 7, 9);
  E(F.skin, hcx, hcy, rx, ry);
  E(F.hair, hcx, hcy - 1, rx + 0.5, ry + 0.5, 1, Math.PI * 1.08, Math.PI * 1.92);
  // the lamp on one side of him, the screen's glow on the other
  E(F.key, hcx - rx + 1, hcy + 1, 1.5, ry * 0.8, 0.3);
  E(ERA1.black, hcx + rx * 0.5, hcy + 2, rx * 0.55, ry, 0.2);
  // "Once more." — a hand to his eyes
  if (rub > 0) {
    b.globalAlpha = rub; b.strokeStyle = F.calebJacket; b.lineWidth = 6; b.beginPath(); b.moveTo(cx - sw * 0.8, lh); b.lineTo(hcx - rx * 0.7, hcy + 4); b.stroke();
    E(F.skin2, hcx - rx * 0.75, hcy + 1, 4.5, 5.5, rub);
  }
  // the monitor in front of him throws a cool wash on everything it can reach, and it flickers
  R(F.cool, 0, 0, lw, lh, 0.05 + 0.02 * Math.sin(tk * 9.7));
  E(F.cool, hcx, hcy + 3, rx * 1.3, ry * 1.2, 0.07);
  // the lens: dark corners
  for (let i = 0; i < 5; i++) {
    const a = 0.2 - i * 0.035;
    R(ERA1.black, 0, i, lw, 1, a); R(ERA1.black, 0, lh - 1 - i, lw, 1, a); R(ERA1.black, i, 0, 1, lh, a); R(ERA1.black, lw - 1 - i, 0, 1, lh, a);
  }
  // a poor sensor: interlace, and noise that never settles
  for (let yy = 0; yy < lh; yy += 2) R(ERA1.black, 0, yy, lw, 1, 0.08);
  if (!still) {
    if (!clean) for (let i = 0; i < Math.round(lw * lh / 70); i++) R(i % 3 ? F.osd : F.black, rnd(i) * lw, rnd(i + 999) * lh, 1, 1, 0.3);
    // the little light that says the camera is on — it is the only thing on the picture
    if (Math.floor(tick * 1.2) % 2 === 0) R(F.rec, 4, 4, 2, 2);
  }
  b.globalAlpha = 1;
  // blown up with hard pixels; bumped when he moves the camera (the offset is the buffer's, so it is in whole big pixels)
  const bump: Array<[number, number, number, number, number]> = [[0, 0.3, -3, 2, -1], [17.2, 17.6, 2, -1, 1]];
  let bx = 0, by = 0;
  for (const [a, z, dx, dy, rest] of bump) { if (t >= a && t < z) { bx = dx; by = dy; } else if (t >= z) { bx = rest; by = 0; } }
  const sx = w / lw, sy = h / lh;
  ui.px(ctx, x, y, w, h, F.black);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(camBuf, 0, 0, lw, lh, x + Math.round(bx * sx), y + Math.round(by * sy), w, h);
}

/** one block of the edit: a chapter card, a sentence over his take, or a fragment */
/** `big` (W1-D12): the final playback, at the monitor's full width — the cards and the subtitle take the room they have */
function drawBlock(ctx: CanvasRenderingContext2D, b: ['S' | 'C' | 'F', number], x: number, y: number, w: number, h: number, tick: number, idle: boolean, web = false, big = false): void {
  if (b[0] === 'C') {
    ui.px(ctx, x, y, w, h, ERA1.black);
    ui.setFont(ctx, big ? 24 : web ? 12 : 16);
    ctx.fillStyle = ERA1.white;
    const t = T.cut.chapters[b[1]], tw = ctx.measureText(t).width;
    ctx.fillText(t, x + Math.round((w - tw) / 2), y + Math.round(h / 2) - (big ? 12 : 8));
    return;
  }
  const at = b[0] === 'S' ? [4, 8.4, 12.8][b[1]] : [2, 6, 26][b[1]];
  drawFootage(ctx, 'daniel', idle ? 9 : at, x, y, w, h, tick, true);
  if (idle) return;
  const text = b[0] === 'S' ? T.cut.sentences[b[1]] : T.cut.fragments[b[1]];
  const fs = big ? 12 : web ? 8 : 9, rh = fs + 3;
  ui.setFont(ctx, fs);
  const rows = ui.wrapText(ctx, text, w - 16);
  rows.forEach((r, i) => {
    const rw = ctx.measureText(r).width;
    ui.px(ctx, x + Math.round((w - rw) / 2) - 4, y + h - 14 - (rows.length - i) * rh, Math.ceil(rw) + 8, rh, ERA1.black);
    ctx.fillStyle = ERA1.white;
    ctx.fillText(r, x + Math.round((w - rw) / 2), y + h - 12 - (rows.length - i) * rh);
  });
  if (web) {   // a .wmv at 56k: blocks of picture
    const was = ctx.globalAlpha; ctx.globalAlpha = was * 0.18;
    for (let yy = y; yy < y + h; yy += 8) for (let xx = x + ((yy / 8) % 2) * 8; xx < x + w; xx += 16) ui.px(ctx, xx, yy, 8, 8, ERA1.black);
    ctx.globalAlpha = was;
  }
}

/**
 * ⚑ S342 (his 9 Nov answer 4) — the two DVD tiles that were black boxes. Painted at a third of their size and shown
 * nearest-neighbour, like Caleb's webcam: MARCUS, an invented man in a daytime room of his own (a window, a framed
 * picture, a sofa), faceless as every body in the piece; and for "Your story?", the EMPTY CHAIR under the studio's
 * softbox — the set waiting for the next one. FOOTAGE's colours (theme/calendar.ts) and ERA1's only.
 */
const sceneBufs = new Map<string, HTMLCanvasElement>();
function drawPixelScene(ctx: CanvasRenderingContext2D, which: 'marcus' | 'chair', x: number, y: number, w: number, h: number): void {
  const lw = Math.max(32, Math.round(w / 3)), lh = Math.max(24, Math.round(h / 3));
  const key = `${which}:${lw}x${lh}`;
  let cv = sceneBufs.get(key);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = lw; cv.height = lh;
    const b = cv.getContext('2d');
    if (b) {
      const R = (col: string, rx: number, ry: number, rw: number, rh: number, a = 1): void => { b.globalAlpha = a; b.fillStyle = col; b.fillRect(Math.round(rx), Math.round(ry), Math.max(1, Math.round(rw)), Math.max(1, Math.round(rh))); };
      const E = (col: string, cx: number, cy: number, rx: number, ry: number, a = 1): void => { b.globalAlpha = a; b.fillStyle = col; b.beginPath(); b.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); b.fill(); };
      if (which === 'marcus') {
        R(F.wallHi, 0, 0, lw, lh); R(F.wall, 0, lh * 0.55, lw, lh * 0.45);
        // the window, daylight; the framed picture
        R(F.door, lw * 0.06 - 1, lh * 0.1 - 1, lw * 0.24 + 2, lh * 0.4 + 2); R(F.cool, lw * 0.06, lh * 0.1, lw * 0.24, lh * 0.4); R(F.door, lw * 0.18, lh * 0.1, 1, lh * 0.4);
        R(F.panelDk, lw * 0.74, lh * 0.14, lw * 0.16, lh * 0.2); R(F.calebJacket, lw * 0.76, lh * 0.17, lw * 0.12, lh * 0.14, 0.8);
        // the sofa behind him
        R(F.chair, lw * 0.12, lh * 0.62, lw * 0.76, lh * 0.22); R(F.panelDk, lw * 0.12, lh * 0.84, lw * 0.76, lh * 0.06);
        // Marcus: shoulders and head, faceless; a pale blue shirt
        const cx = lw * 0.5, shY = lh * 0.6, sw = lw * 0.24, rx = lh * 0.12, ry = lh * 0.15;
        b.globalAlpha = 1; b.fillStyle = F.danielShirt; b.beginPath(); b.moveTo(cx - sw, lh); b.lineTo(cx - sw + 2, shY + 5); b.lineTo(cx - sw * 0.5, shY); b.lineTo(cx + sw * 0.5, shY); b.lineTo(cx + sw - 2, shY + 5); b.lineTo(cx + sw, lh); b.closePath(); b.fill();
        R(F.skin2, cx - 1.5, shY - 3, 4, 4);
        const hy = shY - 3 - ry * 0.9;
        E(F.skin2, cx, hy, rx, ry);
        E(F.hair, cx, hy - ry * 0.55, rx + 0.4, ry * 0.5);
        R(F.key, 0, 0, lw, lh, 0.06);
      } else {
        // the studio, dark, and the set's one light on an empty chair
        R(F.black, 0, 0, lw, lh); R(ERA1.greyDark, 0, lh * 0.8, lw, lh * 0.2);
        for (let i = 0; i < 6; i++) E(F.key, lw * 0.5, lh * 0.72, lw * (0.1 + i * 0.05), lh * (0.05 + i * 0.03), 0.08);
        b.globalAlpha = 0.12; b.fillStyle = F.key; b.beginPath(); b.moveTo(lw * 0.28, lh * 0.12); b.lineTo(lw * 0.4, lh * 0.12); b.lineTo(lw * 0.68, lh * 0.8); b.lineTo(lw * 0.32, lh * 0.8); b.closePath(); b.fill();
        R(F.stand, lw * 0.18, lh * 0.18, 1, lh * 0.62); R(F.softbox, lw * 0.12, lh * 0.06, lw * 0.2, lh * 0.12);
        // the chair: seat, back, legs
        R(F.chair, lw * 0.44, lh * 0.42, lw * 0.03, lh * 0.26); R(F.chair, lw * 0.44, lh * 0.6, lw * 0.16, lh * 0.04);
        R(F.chair, lw * 0.45, lh * 0.64, 1, lh * 0.16); R(F.chair, lw * 0.58, lh * 0.64, 1, lh * 0.16);
        R(F.wallHi, lw * 0.44, lh * 0.42, lw * 0.03, 1, 0.7);
      }
    }
    sceneBufs.set(key, cv);
  }
  const smooth = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, x, y, w, h);
  ctx.imageSmoothingEnabled = smooth;
}
