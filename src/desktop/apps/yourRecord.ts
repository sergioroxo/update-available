/**
 * ⚑ YOUR RECORD — the file inside the platform (S144, 2026-09-15; HERS ONLY
 * since S149, 2026-09-19).
 *
 * docs/reinterp/THE_RECORD_PLAN_2026-09-15.md §3C. The Intake Record on Room
 * 1's wall switches off at 2016 because the record has moved INTO the
 * platform — and until now nothing inside the platform showed it. This is the
 * 2016 face: GracePlatform's profile page for Vera — her account and what the
 * platform filed on her today. ⚑ S144 imported Daniel's 1997–2003 entries
 * here as "migrated history"; that was the one-file premise and it broke
 * Sérgio's ruling that MAYA (and Vera) ARE NOT DANIEL (OPEN_ITEMS R3-95).
 * Each person's file holds their own era. The thirty years are the Close's.
 *
 * A job on the board like any other (`TaskSurface`), so the walk can reach it
 * and the board grows the way it always has. It has no work in it: opening it
 * files ONE line (`record: viewed`) and completes — a profile is a page you
 * read, and reading is the act. Nothing on it is pressable but Back.
 *
 * Register: operable, cold. The platform's own type and kit. It never explains
 * what an entry means — that is the Dossier's job, in the frame.
 */
import { px, setFont, wrapText } from '../theme/chrome';
import { ERA3 } from '../theme/era3';
import { textPx } from '../theme/fonts';
import { ledger } from '../../state/ledger';
import { entriesByEra } from '../../witness/record';

/** ⚑ S357eq (his 20 Nov: "fix Vera's activity page so the corrections show") — her corrections of the testimony (the
 *  correction queue's cards, `card <n>`) are the work this page exists to show (CORRECTIONS THIS SHIFT, above the list).
 *  Since S405 the mothers' four lines filed here too, and newest-first put the corrections under the cut. Now, when the day
 *  holds more than fits, the corrections stay; the other entries fill the rows that are left, newest first; the last row
 *  counts the ones not shown. Order is kept (newest first). Pure, so it can be checked without a canvas. */
export const isCorrection = (e: { kind: string; id: string }): boolean => e.kind === 'queue' && e.id.startsWith('card ');
export function activityRows<T extends { kind: string; id: string }>(today: T[], fit: number): T[] {
  if (today.length <= fit) return today;
  const keep = Math.max(0, fit - 1);   // the last row says how many more
  let room = Math.max(0, keep - today.filter(isCorrection).length);
  const rows: T[] = [];
  for (const e of today) {
    if (isCorrection(e)) rows.push(e);
    else if (room > 0) { rows.push(e); room--; }
  }
  return rows.slice(0, keep);   // more corrections than rows: the newest of them
}
import type { TaskSurface, TaskArea, TaskHit } from './taskSurface';
import q from '../../../data/dialog/s3_queue.json';

const R = (q as unknown as { record: {
  title: string; heading: string; sub: string;
  fields: { name: string; status: string; consent: string; work: string; today: string };
  statusValue: string; consentAllowed: string; consentDeclined: string; workValue: string;
  todayLabel: string; todayEmpty: string; todayMore: string; footer: string; witness: string; dayHeader: string;
} }).record;

export class YourRecordApp implements TaskSurface {
  readonly id = 'record';
  readonly windowTitle = R.title;
  readonly beats = ['open', 'viewed'] as const;
  private v = 0;
  private viewed = false;
  /** the platform's own name for her — the era's sign-in greeting names Vera */
  private readonly name = 'Vera';

  version(): number { return this.v; }
  complete(): boolean { return this.viewed; }

  /** the tile: a profile card, the imported history's count as its note */
  thumb(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
    px(ctx, x, y, w, h, ERA3.sysBand);
    px(ctx, x + 4, y + 4, w - 8, h - 8, ERA3.white);
    // the avatar well and a profile's lines — as many as the well is tall
    //   (S145: a 24 px well holds the avatar and the name, nothing under them)
    const av = Math.min(22, h - 8);
    px(ctx, x + 8, y + 4, av, av, ERA3.glassEdge);
    // ⚑ Phase 7 — a well too short for the name draws the name as a line (it ran out of the tile)
    if (h < 20) px(ctx, x + 8 + av + 8, y + Math.floor(h / 2), 28, 1, ERA3.titleText);
    else { setFont(ctx, 10); ctx.fillStyle = ERA3.titleText; ctx.fillText(this.name, x + 8 + av + 8, y + 6); }
    if (h >= 36) {
      setFont(ctx, 8); ctx.fillStyle = ERA3.grey;
      ctx.fillText(R.statusValue, x + 8 + av + 8, y + 19);
    }
    const n = entriesByEra().e3.length;
    if (h >= 50) {
      ctx.fillStyle = this.viewed ? ERA3.grey : ERA3.accent;
      ctx.fillText(R.todayLabel.replace('{n}', String(n)), x + 10, y + h - 16);
    }
  }

  draw(ctx: CanvasRenderingContext2D, area: TaskArea, hit: (r: TaskHit) => void): void {
    void hit;   // nothing on a profile is pressable but the window's own Back
    if (!this.viewed) {
      this.viewed = true;
      ledger.era3Arrival.push({ witness: R.witness });
      this.v++;
    }
    const x = area.x, w = area.w;
    let y = area.y;
    // ⚑ S462 (UiB job 44 Part B, E3-07; Google My Activity, 2016) — THE ACCOUNT'S HEADER: her initial in the platform's circle, her name
    //   in Medium, her role under it, "account · activity · read-only" at the right. The Name and Status rows were this, as a register.
    ctx.fillStyle = ERA3.accent;
    ctx.beginPath(); ctx.arc(x + 14, y + 13, 14, 0, Math.PI * 2); ctx.fill();
    setFont(ctx, 13, 'bold'); ctx.fillStyle = ERA3.white;
    const ini = (this.name.trim()[0] ?? 'V').toUpperCase();
    ctx.fillText(ini, x + 14 - Math.round(ctx.measureText(ini).width / 2), y + 6);
    setFont(ctx, 14, 'bold'); ctx.fillStyle = ERA3.ink;
    ctx.fillText(this.name, x + 36, y);
    setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
    ctx.fillText(R.statusValue, x + 36, y + 18);
    const sw = ctx.measureText(R.sub).width;
    ctx.fillText(R.sub, x + w - sw, y + 3);
    y += 34;
    px(ctx, x, y - 4, w, 1, ERA3.glassEdge);
    // the account, as fields — the platform's flat register (what the header does not say)
    const row = (label: string, value: string, warm = false): void => {
      setFont(ctx, 9); ctx.fillStyle = ERA3.grey;
      ctx.fillText(label.toUpperCase(), x, y);
      setFont(ctx, 11); ctx.fillStyle = warm ? ERA3.accent : ERA3.ink;
      ctx.fillText(value, x + 150, y - 1);
      px(ctx, x, y + 14, w, 1, ERA3.glassEdge);
      y += 18;
    };
    row(R.fields.consent, ledger.lamby.some((l) => l.id === 'e3_lambient_consent' && l.outcome === 'dismissed') ? R.consentDeclined : R.consentAllowed);
    row(R.fields.work, R.workValue.replace('{n}', String(ledger.graceQueue.length)));
    // ⚑ S149 — what the platform files TODAY, newest first: hers, and only hers. ⚑ S462 — under the day as a header, its count at
    //   the right
    y += 8;
    const bottom = area.y + area.h - 30;
    const rowH = 12;   // ⚑ S357eq: 13 → 12, one more row in the same space (the type is unchanged, 9 px)
    const today = entriesByEra().e3.slice().reverse();
    setFont(ctx, 11, 'bold'); ctx.fillStyle = ERA3.ink;
    ctx.fillText(R.dayHeader, x, y - 1);
    setFont(ctx, 9); ctx.fillStyle = ERA3.accent;
    const cnt = today.length ? R.todayLabel.replace('{n}', String(today.length)) : R.todayEmpty;
    ctx.fillText(cnt, x + w - ctx.measureText(cnt).width, y);
    y += 16;
    px(ctx, x, y, w, 1, ERA3.glassEdge);
    y += 6;
    const fit = Math.max(0, Math.floor((bottom - y) / rowH));
    // ⚑ S405 — when the day holds more than fits, the last row counts the rest (2003's file does the same)
    // ⚑ S357eq — and her corrections are never the ones cut (activityRows)
    const rows = activityRows(today, fit);
    setFont(ctx, 9);
    for (const e of rows) {
      // ⚑ S462 — a small mark before each line (the platform's blue on what it flagged), where the year stood: the day header dates them
      ctx.fillStyle = e.flagged ? ERA3.accent : ERA3.glassEdge;
      ctx.beginPath(); ctx.arc(x + 4, y + Math.round(textPx(9, 'e3') / 2), 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = e.flagged ? ERA3.accent : ERA3.greyDk;
      ctx.save(); ctx.beginPath(); ctx.rect(x + 14, y - 2, w - 14, rowH); ctx.clip();
      ctx.fillText(e.witness, x + 14, y);
      ctx.restore();
      y += rowH;
    }
    if (rows.length < today.length) { ctx.fillStyle = ERA3.grey; ctx.fillText(R.todayMore.replace('{n}', String(today.length - rows.length)), x + 14, y); }
    // the footer: continuity of care, in the platform's words
    setFont(ctx, 8); ctx.fillStyle = ERA3.grey;
    const foot = wrapText(ctx, R.footer, w);
    foot.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, x, area.y + area.h - 22 + i * 10));
  }

  press(id: string): boolean { void id; return false; }
  debugBeat(beat: string): void { if (beat === 'viewed') this.viewed = true; this.v++; }
}
