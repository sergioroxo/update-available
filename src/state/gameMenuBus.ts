/**
 * R28-4 — THE GAME MENU's open/closed state (CLAUDE.md REINTERP AMENDMENTS
 * §4; docs/REINTERP_RESTRUCTURE_R28_2026-07-10.md §4 layer 2).
 *
 * A tiny singleton bus, deliberately with NO dependency on the DOM component
 * (src/desktop/gameMenu.ts) or either engine (src/engine/app.ts,
 * src/flat/flat.ts) — it just lets the menu's Esc/glyph toggle be read by
 * whichever engine is running so its per-frame loop can freeze cleanly,
 * without the menu needing to import engine internals or vice versa.
 *
 * THE FRAME NEVER PLAYS: this file never imports state/ledger or
 * witness/intake, and never will — opening/closing the menu is invisible to
 * the ledger and the witness record by construction, not just by convention.
 * (Restart/Leave DO wipe the ledger — the opposite of filing — but that
 * happens in src/desktop/gameMenu.ts, which imports wipeLedger directly; this
 * bus itself stays pure UI-visibility state.)
 */
import type { MapState } from '../witness/map';

export type GameMenuListener = (open: boolean) => void;

class GameMenuBus {
  private _open = false;
  private readonly listeners = new Set<GameMenuListener>();

  /**
   * Set once the real engine (3D or flat) constructs its DesktopOS instance
   * (src/engine/app.ts / src/flat/flat.ts, right after `new DesktopOS(...)`).
   * Null before that — e.g. during the pre-fiction orienting card, where
   * there is nothing yet to hand the menu's Leave button off to.
   */
  /** Navigation only: one settled engine jump; never a recorded choice. */
  jumpToEra?: (era: 'e1' | 'e2' | 'e3' | 'e4') => void;
  /** ⚑ S448 (UiB job 43 Part B, item 7) — the map's "Go here" on the Close: the settled Close (its stars down, the panels
   *  up, its song), from any year. Navigation only, like `jumpToEra`; never a recorded choice. */
  jumpToClose?: () => void;

  leaveEngine: (() => void) | null = null;

  /** Engine session bridge: every restart ends immersive XR before reloading. */
  xrSession: { active(): boolean; end(): void } | null = null;

  /**
   * ⚑ S80 — the same idiom as `leaveEngine` directly above, for look-mode 3's
   * RECENTRE: set by the 3D engine once the camera exists, null everywhere
   * else (flat mode, the pre-fiction orienting card), and the menu simply does
   * not draw the row when it is null. It puts "forward" back where the room's
   * front is — necessary because iOS gives no reliable absolute heading, so
   * the gyro's yaw is relative to a zero and it drifts.
   *
   * Still frame voice, and still invisible to the record: recentring changes
   * where the player is looking and nothing else. (The engine keeps its own
   * view state on the ledger's `view` field, which `src/witness/` never reads.)
   */
  recentreView: (() => void) | null = null;

  /**
   * ⚑ 2026-09-11 — "STOP DEVICE LOOK" LIVES HERE, NOT ON THE CANVAS. The
   * "Look with your device" button has to be a real on-screen press (iOS will
   * not grant orientation without one), but once the gyro is live it used to
   * STAY on the canvas as a toggle for the whole piece — the only persistent
   * chrome over the room, and any control the player turned toward could end
   * up under it. The walk caught Era 4's first tab under it at (185,72); S117
   * was the same shape a year of the piece earlier. Sérgio's ruling: it
   * retreats into the menu, beside Recentre, which is the other look-mode-3
   * control and already lives here for the same reason.
   *
   * Offered by the engine only while motion is live; the menu draws no row
   * when it is null. Frame voice, invisible to the record.
   */
  stopMotion: (() => void) | null = null;
  /** ⚑ S357kt — the turning circle's own switch (his, 16 and 17 Dec 2026: a stick like YouTube 360's, low, for phones and tablets). It
   *  is chrome that stays over the room, the shape 2026-09-11 warned about (the motion button over Era 4's first tab), so
   *  anyone can put it away here and bring it back. Offered by the engine only where the pad exists. Frame voice. */
  lookPad: { shown(): boolean; toggle(): void } | null = null;
  /** ⚑ S209 / A21 (REVIEW_ROUND_5, PLATFORM-02) — the one mute, in the frame: the room's only mute used to show only
   *  while a tape was in, so after 1997 there was none. app.ts offers the toggle once the engine has sound. */
  toggleSound: (() => void) | null = null;
  soundMuted: (() => boolean) | null = null;

  /**
   * ⚑ S145 — THE MAP's source (docs/reinterp/THE_WITNESS_SYSTEM_PLAN_2026-09-16.md
   * §3B). The menu mounts before either engine has an OS, and the map needs
   * one (the era, and Era 4's browser state); the engine hands a reader over
   * once the OS exists, the same idiom as `recentreView`. `import type` only —
   * the type is erased and this bus still imports nothing at runtime.
   * Reading the map is reading; it files nothing.
   */
  mapSource: (() => MapState) | null = null;

  /** the idle helper's "show the current hint now" — set by the helper when
   *  it mounts; the menu calls it when the player resumes from the map, so
   *  the line they just read is on screen when the room comes back */
  showHint: (() => void) | null = null;

  /** ⚑ S163 / R3-111 — a press on one of the Close's panels opens the menu at
   *  that panel's sources (the status and the dossier practices behind its
   *  paragraph). The menu sets this when it mounts; the engine calls it. */
  openCloseSources: ((panel: number) => void) | null = null;
  /** ⚑ S220 — LambyOS's Start menu has Leave…: it opens the menu at the leave note (frame voice), never the
   *  leave page directly — the fiction offers the door, the frame says where it goes. Set when the menu mounts. */
  openLeave: (() => void) | null = null;
  /** ⚑ S227 — LambyOS Home's plaque has a Credits line: it opens the menu at Credits & attributions (frame voice,
   *  nothing files). Set when the menu mounts. */
  openCredits: (() => void) | null = null;
  /** ⚑ S237 — LambyOS Home's window bar has a Controls button: it opens the menu at the controls help (frame voice, files nothing). Set when the menu mounts. */
  openControls: (() => void) | null = null;
  /** ⚑ S258 — opens the Support page directly (the menu's Support row does the same) */
  openSupport: (() => void) | null = null;

  get isOpen(): boolean {
    return this._open;
  }

  open(): void {
    this.set(true);
  }

  close(): void {
    this.set(false);
  }

  toggle(): void {
    this.set(!this._open);
  }

  onChange(cb: GameMenuListener): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private set(v: boolean): void {
    if (this._open === v) return;
    this._open = v;
    for (const l of this.listeners) l(this._open);
  }
}

export const gameMenuBus = new GameMenuBus();
