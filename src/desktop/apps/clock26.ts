/**
 * ⚑ S445 (UiB job 42 Part E item 4; his 26 Nov rule, "I meant the real time of the day … we just keep the day element", and his
 * headset run of 28 Nov, point 39: "The clock is not real") — 2026'S CLOCK IS THE VISITOR'S OWN TIME OF DAY, read from the device
 * the piece runs on (no network, nothing stored), as 2016's has been since S428 (phoneE3.ts `nowMinutes`). The DAY stays Fri 23 Oct,
 * her eighteenth birthday (s4_acts.json `screen.date`: its day is kept; its minute, 11:02, is now only the minute the morning's
 * stamps were written against).
 *
 *  · THE MENU BAR: the day and the minute now, 24-hour with the hour padded ("Fri 23 Oct · 07:15"), read once a second and redrawn
 *    only when the minute turns (lScreen.update: one upload a minute).
 *  · WHAT HAPPENED EARLIER TODAY (her friends from 07:41, Mum's email at 08:01, Junie at 08:14, Dad at 10:20, the clinic at 10:32,
 *    Meridian at 10:41, her draft saved at 10:44) keeps its distance before the minute her screen woke (`wakeClock`, Act I's start):
 *    the morning keeps its order and its gaps, and nothing is stamped later than the clock. Woken before 03:21, when that morning
 *    would reach back past midnight, the same stamps are laid between 00:00 and the minute she woke, in the same order (her birthday
 *    began at midnight; the day never changes).
 *  · WHAT HAPPENS WHILE SHE IS THERE (Second Thoughts' reply to Dad, sent as her) is stamped with the minute it lands (`nowStamp`).
 *  · Last night's 23:48, Tuesday's and Monday's keep their own; a notification says "now".
 */
import ACTS from '../../../data/dialog/s4_acts.json';

const SCR = (ACTS as unknown as { screen: { date: string; clockEarliest: string } }).screen;
const [DAY, AUTHORED_AT] = SCR.date.split(' · ');
const toMin = (t: string): number => { const [h, m] = t.split(':').map(Number); return (h || 0) * 60 + (m || 0); };
/** the minute the morning's stamps were written against (11:02), and the earliest of them (07:41) */
const AUTHORED = toMin(AUTHORED_AT ?? '11:02'), EARLIEST = toMin(SCR.clockEarliest), SPAN = Math.max(1, AUTHORED - EARLIEST);
const HHMM = /\b([01]\d|2[0-3]):([0-5]\d)\b/;

/** the device's own time of day, in minutes since midnight */
export function nowMinutes(): number { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
/** 24-hour, the hour padded: "07:15", never "7:15" */
export function clockOf(min: number): string {
  const w = ((Math.floor(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(w / 60)).padStart(2, '0')}:${String(w % 60).padStart(2, '0')}`;
}
let woke: number | null = null;
/** her screen woke now (Act I begins): the morning's stamps are laid back from this minute for the rest of the visit */
export function wakeClock(): void { woke = nowMinutes(); }
function wokeAt(): number { if (woke === null) woke = nowMinutes(); return woke; }
/** a stamp from earlier today (a time, or words with a time in them: "saved 10:44"), shown at its distance before her wake */
export function earlier(stamp: string): string {
  return stamp.replace(HHMM, (m) => {
    const t = toMin(m), w = wokeAt();
    if (t > AUTHORED) return m;   // not of this morning: as written
    if (w >= SPAN) return clockOf(w - (AUTHORED - t));
    return clockOf((Math.max(0, t - EARLIEST) * w) / SPAN);
  });
}
/** the minute now, for something that lands while she is there */
export function nowStamp(): string { return clockOf(nowMinutes()); }
/** the menu bar's day and time */
export function dateLine(): string { return `${DAY} · ${nowStamp()}`; }

// ── ⚑ S447 (UiB job 42 follow-up; his answer E6 of 30 Nov on "L says 'Good morning' at any hour": "replace") ──────────────────
/** THE GREETING FOLLOWS HER CLOCK: the part of her day her screen woke in names L's heading ("Good morning, Maya ✦", "Good afternoon,
 *  Maya ✦", "Good evening, Maya ✦", "You're up late, Maya ✦") and the first sentence of its spoken line (e4ActOne `hello`). Each part
 *  runs from its `from` to the next one's (s4_acts.json screen.os.greeting: 05:00, 12:00, 17:00, 22:00; the late one runs past
 *  midnight to 04:59). It is read at her wake and kept for the visit, as a greeting once said stays said; the day never changes. */
export type DayPart = 'morning' | 'afternoon' | 'evening' | 'late';
const GREETING = (ACTS as unknown as { screen: { os: { greeting: Record<DayPart, { from: string; text: string }> } } }).screen.os.greeting;
const PARTS: DayPart[] = ['morning', 'afternoon', 'evening', 'late'];
/** the part of the day a minute falls in: the part whose `from` is the latest at or before it (wrapping past midnight) */
export function dayPartAt(min: number): DayPart {
  const m = ((Math.floor(min) % 1440) + 1440) % 1440;
  let best: DayPart = 'late', at = -1;
  for (const p of PARTS) { const f = toMin(GREETING[p].from); if (f <= m && f > at) { best = p; at = f; } }
  if (at < 0) { for (const p of PARTS) { const f = toMin(GREETING[p].from); if (f > at) { best = p; at = f; } } }   // before the day's first: the last one runs on
  return best;
}
/** the part of the day her screen woke in */
export function dayPart(): DayPart { return dayPartAt(wokeAt()); }
/** L's heading for it */
export function greeting(): string { return GREETING[dayPart()].text; }
