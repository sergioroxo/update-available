/** One programme guide, four skins. Pure state machine: callers supply the map,
 * silence/voice gates and effects. No canvas, DOM, storage, timers or input choices. */
import copy from '../../data/strings/lambyGuide.json';
import decisions from '../../data/strings/cx3b.json';
import type { MapState } from '../witness/map';
export type GuideEra = 'e1' | 'e2' | 'e3' | 'e4';
export type GuideRung = 'silent' | 'cue' | 'tip' | 'show' | 'again' | 'start' | 'form' | 'personalise' | 'root' | 'harbor' | 'choice' | 'tv' | 'tvcall' | 'file' | 'message' | 'remind' | 'asked';
/** ⚑ S438 (UiB job 41 B9) — `nudge`: the step's own third stall balloon (it points at the step's target, `act` its Take me there),
 *  in place of the Start-menu nudge (Sign in: "the one thing to do is Sign in") */
export interface GuideStep { tip: string; here?: string; again?: string; nudge?: string; target: string[]; act?: string; noAgain?: boolean; once?: boolean }
export interface GuideView {
  era: GuideEra; beat: string; rung: GuideRung; hidden: boolean; text: string | null;
  targets: string[]; act?: string;
  /** ⚑ S362 / H33 — the second answer of a two-answer offer (the 'choice' rung's Family Form) */
  alt?: string;
  frame: number; time: number;
}
export interface GuideInput { era: GuideEra; map: Pick<MapState, 'current' | 'quiet'>; silent: boolean; voice: boolean;
  /** ⚑ S428 (UiB job 38 B3) — the surface takes ASKED-FOR help only: nothing is said unasked (it counts as silent for that), but a
   *  press on the button is answered with one short line (the map's hint for the step: `ask`) */
  askOnly?: boolean;
  personaliseOffer?: string; deferredUpdate?: boolean; formAvailable?: boolean; formOpened?: boolean; formForced?: boolean; formFiled?: boolean; rootOpened?: boolean; racketDone?: boolean; robDone?: boolean; harborDue?: boolean; tvOffer?: string; tvCall?: string; fileOffer?: string; fileTarget?: string; messageDue?: string; remindDue?: string; remindAct?: string; fillText?: (text: string) => string; idleScale?: number; startTarget?: string; reducedMotion?: boolean;
  /** ⚑ S438 (UiB job 41 B8b, B10) — where the surface's current step waits on a press the guide may ring (2016's chain: the Handset
   *  Window's message row, its ‹): an asked answer rings it at once, a tip's Show me rings it */
  ring?: string[];
  /** ⚑ S438 (B10) — what Show me says while it rings that press (the step's own words: "Open Mam's message on the phone.") */
  ringHere?: string }
interface StepMemory { dismissed: number; finished: boolean; offered: boolean }
export class LambyGuide {
  readonly view: GuideView = { era: 'e1', beat: '', rung: 'silent', hidden: true, text: null, targets: [], frame: 0, time: 0 };
  version = 0;
  private idle = 0;
  private key = '';
  private memory = new Map<string, StepMemory>();
  private counts: Record<GuideEra, number> = { e1: 0, e2: 0, e3: 0, e4: 0 };
  private formOffered = false;
  /** S281 — the intermission is over: Lamby says it is time, once ("no" is allowed; the next press opens the form) */
  private formDueOffered = false;
  private rootOffered = false;
  /** ⚑ S345 — 2003: Lamby has said to share the story on Harbor */
  private harborOffered = false;
  /** ⚑ S408 / 03-13, 03-19 — 2003: Lamby has said a message came in; Lamby has said what else there is while the update waits */
  private messageOffered = false;
  private remindOffered = false;
  /** ⚑ S390 — the eras in which Lamby has offered to take the visitor back to the teaching TV (once each) */
  private readonly tvOffered = new Set<GuideEra>();
  /** ⚑ S392 — the eras in which Lamby has made the teaching TV's call (once each), and whether that call is up now */
  private readonly tvCalled = new Set<GuideEra>();
  /** ⚑ S401 — the eras in which Lamby has pointed at the person's file (once each) */
  private readonly fileOffered = new Set<GuideEra>();
  private calling = false;
  private formWait = 0;
  private requested = false;
  /** ⚑ S428 — the line up now was asked for (the button pressed on an ask-only surface) */
  private asked = false;
  private input: GuideInput | null = null;
  private spec: GuideStep | undefined;
  /** ⚑ S431 — `let-go`: an offer left unanswered went by itself (the platform's patience); logged, never counted as her dismissal */
  constructor(private effects: { log: (outcome: 'begun' | 'dismissed' | 'let-go', beat: string, countDismissal: boolean, acknowledged: boolean) => void;
    act: (act: string) => void }) {}
  get hasStep(): boolean { return !!this.spec || (this.input?.era === 'e1' && !!this.input.formAvailable); }
  get waiting(): boolean { return !!this.spec && !this.spec.noAgain && !this.mem().finished && this.mem().dismissed > 0 && this.canOffer(); }
  get canRequest(): boolean { return !!this.input && !this.input.silent && !this.input.map.quiet; }
  get active(): boolean { return !this.view.hidden && this.view.text !== null; }
  activity(): void { this.idle = 0; if (this.view.rung === 'cue') this.set('silent'); }
  private mem(): StepMemory {
    let m = this.memory.get(this.key);
    if (!m) { m = { dismissed: 0, finished: false, offered: false }; this.memory.set(this.key, m); }
    return m;
  }
  private set(rung: GuideRung, text: string | null = null, targets: string[] = [], act?: string, alt?: string): void {
    // ⚑ S362 / H38 — a line may say `{send}` / `{icon}`: the words of the task's own window (data/sends.json), one source
    if (text && this.input?.fillText) text = this.input.fillText(text);
    Object.assign(this.view, { rung, text, targets, act, alt }); this.version++;
  }
  /** the offers that are said once, ignorable, and logged by their own name (not by the era's beat) */
  private get isOffer(): boolean { const r = this.view.rung; return r === 'form' || r === 'root' || r === 'harbor' || r === 'choice' || r === 'tv' || r === 'tvcall' || r === 'file' || r === 'message' || r === 'remind'; }
  tick(dt: number, input: GuideInput): void {
    this.input = input;
    const alias: Record<string, string> = { l: 'browser', search: 'results' };   // ⚑ S293: 2026's other beats are their own ids
    const beat = input.deferredUpdate ? 'update' : input.map.current?.beat.id ?? '';
    const step = input.era === 'e2' && input.personaliseOffer ? 'personalise' : input.era === 'e4' ? alias[beat] ?? beat : input.era === 'e3' && beat === 'migrate' ? 'signin' : beat;
    const key = `${input.era}:${step}`;
    if (key !== this.key) {
      this.key = key; this.idle = 0;
      this.view.era = input.era; this.view.beat = step;
      this.spec = step === 'personalise' ? { tip: input.personaliseOffer!, target: [], act: 'open:personalise', once: true } : (copy.eras[input.era] as Record<string, GuideStep>)[step];
      this.set('silent');
    }
    // ⚑ S392 (UiB job 26 B0; G2, his 15 Oct: "reinstate Lamby as … forcing you to do stuff") — THE TEACHING TV'S CALL: when the
    //   piece takes the visitor to the TV (1997 the kit's tape, 2016 the assigned session), Lamby says where it is and that it
    //   will take them there. The TV's moment holds the floor (one voice at a time), so this one balloon is said OVER that hold;
    //   Take me there turns them at once; × closes it and is logged like every dismissal. Once per era, inside the cap.
    if (input.tvCall && !this.tvCalled.has(input.era) && this.canOffer()) {
      this.tvCalled.add(input.era); this.counts[input.era]++; this.idle = 0; this.calling = true; this.set('tvcall', input.tvCall, [], 'open:tv');
    }
    // ⚑ S408 — an offer whose moment has passed (the Messenger was opened from its icon; the update came back) is withdrawn
    if ((this.view.rung === 'message' && !input.messageDue) || (this.view.rung === 'remind' && !input.remindDue)) this.set('silent');
    if (this.calling && (!input.tvCall || this.view.rung !== 'tvcall')) { if (this.view.rung === 'tvcall') this.set('silent'); this.calling = false; }
    // ⚑ S428 (UiB job 38 B3; G2, his 15 Oct: help asked for is uncapped; HEADSET_RUN answer e) — AN ASK-ONLY SURFACE (a job page, a
    //   quiet beat beside the board): nothing is offered unasked, and nothing counts toward the cap; the button is answered with one
    //   short line once any other voice has finished (one voice at a time). Dismissal works and is logged as everywhere.
    if (input.askOnly && !this.calling) {
      const show = this.asked && !input.voice;
      if (this.view.hidden === show) { this.view.hidden = !show; this.version++; }
      if (this.requested && !input.voice) { this.requested = false; this.ask(); }
      this.idle = 0; if (this.view.rung === 'cue') this.set('silent');
      return;
    }
    const hidden = !this.calling && (input.silent || input.map.quiet || input.map.current?.era === 'close' || input.voice);
    if (hidden !== this.view.hidden) { this.view.hidden = hidden; this.version++; }
    if (hidden) {
      if (input.silent || input.map.quiet) this.requested = false;
      if (input.silent && this.asked) { this.asked = false; this.set('silent'); }   // S428: an asked line does not outlive its surface
      this.idle = 0; if (this.view.rung === 'cue') this.set('silent'); return;
    }
    if (step === 'personalise' && !this.mem().offered && this.canOffer()) {
      this.mem().offered = true; this.offer('personalise', input.personaliseOffer!, [], 'open:personalise'); return;
    }
    if (this.requested) { this.requested = false; this.press('lg-tray'); return; }
    this.view.time += dt;
    const frame = input.reducedMotion ? 0 : Math.floor(this.view.time * 3) % 3;
    if (frame !== this.view.frame && this.view.rung !== 'silent') { this.view.frame = frame; this.version++; }
    // ⚑ S343 / T16 + T35 (his 8 Nov: "the chat with the mentor Rob, it closed itself, but then all disappeared… Lamby
    //   should say something" — and "the suggestion from Lamby to be, before you jump into the family form, do you
    //   want to play the root cause digger") — the moment Rob's chat has closed, Lamby says what is next: the game
    //   first, the form after it. Once, ignorable, inside the era's cap.
    if (input.era === 'e1' && input.robDone && input.formAvailable && !input.formOpened && !input.rootOpened && !this.rootOffered && !this.active && this.canOffer()) {
      this.rootOffered = true; this.counts.e1++; this.set('root', copy.root.next, [], 'open:rootcause'); return;
    }
    // ⚑ S345 (his 9 Nov answer 4: "after the upload, Lamby says to share it on Harbor … Lamby, not Today in
    //   Restorify") — once his story is online and not yet posted: one line, and Yes opens Harbor at the thread whose
    //   next press is Post your story. Once, ignorable, inside the era's cap.
    if (input.era === 'e2' && input.harborDue && !this.harborOffered && !this.active && this.canOffer()) {
      this.harborOffered = true; this.counts.e2++; this.set('harbor', copy.harbor.text, [], 'open:harbor'); return;
    }
    // ⚑ S408 / 03-13 (his headset, 20 Nov: a toast and this balloon both pointed at Caleb's message, "maybe too much helper
    //   guides") — ONE prompt per message, and it is Lamby's: said once when the message lands; Open it opens the Messenger,
    //   No thanks and × are logged, and the Messenger's unread mark stays on the desk. Inside the era's cap (the OS falls back
    //   to its one corner line only when the cap is spent).
    if (input.era === 'e2' && input.messageDue && !this.messageOffered && !this.active && this.canOffer()) {
      this.messageOffered = true; this.counts.e2++; this.set('message', input.messageDue, [], 'open:messenger'); return;
    }
    // ⚑ S408 / 03-19 (his: "after remind me later… it should pop in to be able to understand other stuff that I can do") —
    //   once, when the update is put off: what is still on the desk, and (while CLEAR is unplayed) a way to it
    if (input.era === 'e2' && input.remindDue && !this.remindOffered && !this.active && this.canOffer()) {
      this.remindOffered = true; this.counts.e2++; this.set('remind', input.remindDue, [], input.remindAct); return;
    }
    // ⚑ S390 (UiB job 25 B2.5) — THE TEACHING TV: once per era, ignorable, inside the era's cap. Only when the visitor has
    //   stalled with nothing better to hear from Lamby (no beat tip due: one and a half tip-waits of quiet), and only while the
    //   era's tape still has parts unseen (the engine sends the line only then). Yes takes them to the TV; ▶ stays theirs.
    if (input.tvOffer && !this.tvOffered.has(input.era) && !this.active && this.canOffer()
      && this.idle >= copy.timing.tipSeconds * (input.idleScale ?? 1) * 1.5) {
      this.tvOffered.add(input.era); this.counts[input.era]++; this.idle = 0; this.set('tv', input.tvOffer, [], 'open:tv'); return;
    }
    // ⚑ S401 (UiB job 29 D2; his 16 Nov, B8) — THE FILE: once per era, Lamby points at the person's file on the screen, as
    //   the helper who is also the system ("I've kept everything for you"). Ignorable, inside the era's cap, never over a
    //   voice or a quiet scene (the gates above), and only on a stall with nothing better to say: after the TV's offer
    //   would have come. The pointer lands on the item; Take me there opens it (navigation, read only).
    if (input.fileOffer && input.fileTarget && !this.fileOffered.has(input.era) && !this.active && this.canOffer()
      && this.idle >= copy.timing.tipSeconds * (input.idleScale ?? 1) * 1.5) {
      this.fileOffered.add(input.era); this.counts[input.era]++; this.idle = 0;
      this.set('file', input.fileOffer, [input.fileTarget], `press:${input.fileTarget}`); return;
    }
    // Available form waits through free exploration; only one unsolicited offer. ⚑ S343: once the game has been
    //   played (or offered) and closed, the form is offered after a breath, not after the full tip wait.
    if (input.era === 'e1' && input.formAvailable && !input.formOpened) this.formWait += dt;
    const formAfter = input.robDone && (this.rootOffered || input.rootOpened) ? copy.timing.formAfterRootSeconds : copy.timing.tipSeconds;
    if (input.era === 'e1' && input.formAvailable && !input.formOpened && !this.formOffered && this.formWait >= formAfter * (input.idleScale ?? 1) && !this.active && this.canOffer()) {
      this.formOffered = true; this.counts.e1++;
      // ⚑ S362 / H33 (his headset, 10 Nov, 20:36: "After the digger, the message should ask whether to do Release Work or go
      //   to the form, not jump to the form") — after the game Lamby offers TWO things, not one: Release Work (the racket
      //   exercise, which the room has held all along) or Rob's Family Form. Both answers open their thing; "No thanks" and
      //   the × work and are logged like every other dismissal. Once the racket has been done the offer is just the form.
      if (input.rootOpened && !input.racketDone) this.set('choice', copy.choice.text, [], copy.choice.actRelease, copy.choice.actForm);
      else this.set('form', input.rootOpened ? copy.form.next : copy.form.text, [], copy.form.act);
      return;
    }
    // ⚑ S281 (his, 1 Nov: "a message from lamby … that it is time for you to go, and even you say no, it forces you
    //   to by always opening the file when you touch something") — said once, over anything else Lamby was saying
    if (input.era === 'e1' && input.formForced && !input.formOpened && !this.formDueOffered && this.canOffer()) {
      this.formDueOffered = true; this.counts.e1++; this.set('form', copy.form.due, [], copy.form.act); return;
    }
    // ⚑ S268 (his (C)) — Root Cause is offered once the Family Form is filed: the father questions, then the dig for
    //   "the root cause", then the racket. Ignorable, once, inside the era's cap.
    if (!this.active && input.era === 'e1' && !this.rootOffered && input.formFiled && !input.rootOpened && this.canOffer()) {
      this.rootOffered = true;
      this.spec = { tip: copy.root.text, here: copy.root.here, target: ['icon-rootcause'], act: 'open:rootcause', once: true };
      this.offer('tip', `${copy.root.text} ${decisions.helper.map}`); return;
    }
    if (this.active) {
      if (this.view.rung === 'again') {
        this.idle += dt;
        if (this.idle >= copy.timing.againSeconds * (input.idleScale ?? 1)) {
          if (this.canOffer()) this.nudge(input);
          this.mem().finished = true;
        }
      }
      return;
    }
    this.idle += dt;
    const m = this.mem(), s = this.spec;
    if (!s || m.finished || !this.canOffer()) return;
    const scale = input.idleScale ?? 1;
    if (m.dismissed) {
      if (s.noAgain || s.once) return;
      if (this.idle < copy.timing.againSeconds * scale) return;
      if (m.dismissed === 1 && s.again) this.offer('again', s.again);
      else if (m.dismissed === 2 && (s.nudge || input.startTarget)) this.nudge(input);
      else m.finished = true;
    } else if (this.idle >= copy.timing.tipSeconds * scale && !m.offered) {
      m.offered = true; this.offer('tip', s.tip);
      if (s.once) m.finished = true;
    } else if (this.idle >= copy.timing.cueSeconds * scale && this.view.rung === 'silent') this.set('cue');
  }
  private canOffer(): boolean { return this.counts[this.view.era] < copy.timing.capPerEra; }
  /**
   * ⚑ S438 (UiB job 41 B9; his 28 Nov run at Sign in: "Have you checked the Start menu? · Take me there" … "it goes to the grace
   * platform. It doesn't come from Lambient.") — the third stall balloon. A step that names its own `nudge` points at its own target
   * (ringed, from the guide's button) with its own Take me there (`act`: a focus, never a press for her); any other step keeps the
   * Start-menu nudge.
   */
  private nudge(input: GuideInput): void {
    const s = this.spec;
    if (s?.nudge && s.target.length) this.offer('start', s.nudge, s.target, s.act);
    else if (input.startTarget) this.offer('start', copy.ui.startNudge, [input.startTarget], `press:${input.startTarget}`);
  }
  /** ⚑ S408 — unasked balloons this era may still say (the cap less what it has said) */
  offersLeft(era: GuideEra): number { return copy.timing.capPerEra - this.counts[era]; }
  private offer(rung: GuideRung, text: string, targets: string[] = [], act?: string): void {
    this.counts[this.view.era]++; this.idle = 0; this.set(rung, text, targets, act);
  }
  /**
   * ⚑ S431 (UiB job 39 C; his 27 Nov answer on job 38's call 6) — the set's OFFER left unanswered: its own quiet close (the moment's
   * `offerHold`, the platform's patience). The balloon goes and the let-go is logged (`guide:tvcall`, outcome let-go); it is not her
   * dismissal (nothing is counted against her). Only while the offer is up: a yes, a Not now or a × has already closed it.
   */
  letGo(): void {
    if (this.view.rung !== 'tvcall' || !this.calling) return;
    this.effects.log('let-go', 'tvcall', false, false);
    this.calling = false; this.set('silent'); this.idle = 0;
  }
  /** S284 — a requested answer that is not a beat: Lamby says one plain line (the visitor asked; it is not unsolicited) */
  tell(text: string): void { this.idle = 0; this.set('tip', text); }
  /** ⚑ S428 — the surface she asked on has gone (she opened a job, a page, the board): a line she asked for there, or a request still
   *  waiting for a voice to end, is not said on the next one */
  dropAsked(): void {
    this.requested = false;
    if (this.asked) { this.asked = false; if (this.view.rung === 'asked') this.set('silent'); }
  }
  /** ⚑ S428 — the asked-for answer on an ask-only surface: one short line, the step's own (the map's hint; 2016's chain gives
   *  Lambient's own words), and Got it. Uncapped: it is not unsolicited. */
  private ask(): void {
    this.idle = 0; this.asked = true;
    // ⚑ S438 (UiB job 41 B8b) — and rings the press the step waits for, where the surface names one (`ring`)
    this.set('asked', this.input?.map.current?.beat.hint || copy.ui.nothing, [...(this.input?.ring ?? [])]);
    if (this.view.hidden) { this.view.hidden = false; this.version++; }
  }
  press(id: string): boolean {
    if (!id.startsWith('lg-') || !this.input) return false;
    // ⚑ S428 (B3) — an ask-only surface: the button is answered (after any other voice), its line dismissed with Got it or ×
    if (this.input.askOnly && !this.calling) {
      if (id === 'lg-tray') { if (this.input.voice) this.requested = true; else this.ask(); return true; }
      if (this.view.hidden || !this.asked) return id === 'lg-cover';
    }
    if (this.view.rung === 'asked' && (id === 'lg-ok' || id === 'lg-x' || id === 'lg-later')) {
      this.effects.log('dismissed', this.view.beat, id !== 'lg-ok', id === 'lg-ok');
      this.asked = false; this.set('silent'); this.idle = 0; return true;
    }
    // Requested help waits for the current operable voice; it never queues across a quiet scene.
    if (id === 'lg-tray' && this.input.voice && !this.input.silent && !this.input.map.quiet) { this.requested = true; return true; }
    if (this.view.hidden) return false;
    // ⚑ S406 / H2 — the balloon's body (lambyGuideDraw's `lg-cover`): it took the press, and nothing happens
    if (id === 'lg-cover') return true;
    const s = this.spec, m = this.mem();
    if (id === 'lg-tray') {
      this.idle = 0;
      if (this.input.era === 'e1' && this.input.formAvailable && !this.input.formOpened) {
        if (this.input.rootOpened && !this.input.racketDone) this.set('choice', copy.choice.text, [], copy.choice.actRelease, copy.choice.actForm);   // S362 / H33
        else this.set('form', copy.form.text, [], copy.form.act);
        return true;
      }
      if (this.isOffer) return true;
      if (this.active) this.point();
      // ⚑ S271 (his 31 Oct: "You're doing fine, carry on. Thank you, Lamby. But it doesn't tell me where do I need
      //   to go") — with no beat of its own, Lamby reads the Start map's next step before it says "carry on"
      else this.set('tip', s?.tip ?? this.input.map.current?.beat.hint ?? copy.ui.nothing);
      return true;
    }
    if (!this.active) return false;
    if (id === 'lg-show') { this.effects.log('begun', this.view.beat, false, false); this.point(); }
    else if ((id === 'lg-take' && this.view.act) || (id === 'lg-alt' && this.view.alt && this.view.rung === 'choice')) {
      const alt = id === 'lg-alt';
      const act = (alt ? this.view.alt : this.view.act) as string;
      // ⚑ S362 / H33 — the two answers are logged by name: "guide requested: choice-releasework" / "choice-form"
      const beat = this.view.rung === 'choice' ? (alt ? 'choice-form' : 'choice-releasework') : this.isOffer ? this.view.rung : this.view.beat;
      this.effects.log('begun', beat, false, false);
      m.finished = true; this.set('silent'); this.idle = 0; this.effects.act(act);
    } else if (id === 'lg-later' || id === 'lg-x' || id === 'lg-ok') {
      const form = this.isOffer;
      this.effects.log('dismissed', form ? this.view.rung : this.view.beat, id !== 'lg-ok', id === 'lg-ok');
      if (this.view.rung === 'root') this.formWait = 0;   // S343: "no" to the game → the form is offered after a breath
      if (!form) {
        if (id === 'lg-ok' || this.view.rung === 'show' || this.view.rung === 'start') m.finished = true;
        else m.dismissed++;
      }
      this.set('silent'); this.idle = 0;
    } else return false;
    return true;
  }
  /** A surface supplies its published controls; a focus offer must have a live destination. */
  resolveFocusTargets(live: Set<string>): void {
    if (this.view.rung !== 'show' || !this.spec?.act?.startsWith('focus:')) return;
    const target = this.view.targets.find(id => live.has(id));
    const act = target ? `focus:${target}` : undefined;
    if (this.view.act !== act) { this.view.act = act; this.version++; }
  }
  private point(): void {
    if (this.view.rung === 'start') return;
    // ⚑ S438 (UiB job 41 B10; his run: "it didn't show me what I need to press") — a step with no target of its own (2016's chain)
    //   shows the press its surface names (`ring`: the message's row on the Handset Window)
    const ring = this.spec?.target?.length ? null : this.input?.ring?.length ? this.input.ring : null;
    this.set('show', (ring ? this.input?.ringHere : null) ?? this.spec?.here ?? copy.ui.here, ring ?? this.spec?.target ?? [], ring ? undefined : this.spec?.act);
  }
}
