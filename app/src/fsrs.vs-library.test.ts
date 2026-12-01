// T79: our hand-copied review formula (fsrs.ts) against the real `ts-fsrs` library.
// `ts-fsrs` 3.5.7 is a test-only add (devDependency, never shipped in the app). It is the FSRS-4.5 release,
// which is the version our copy follows. Both get the same answers at the same times; the numbers must match.
//
// Two differences are on purpose and are bridged here, not hidden:
//  - The library has a 10-minute "learning step" after a first answer (and after a wrong one).
//    The app has none: a first answer schedules 1+ days. So after each library answer in a learning step
//    we give it one more "Good" a few minutes later (which is what moves it on to a day gap), and then
//    put its clock back to the real answer time.
//  - The app has only two grades: right = Good, wrong = Again.
import { describe, expect, it } from 'vitest';
import { FSRS, Rating, State, createEmptyCard, generatorParameters, type Card as LibCard } from 'ts-fsrs';
import { FSRS_WEIGHTS, retrievability, review, type Card } from './fsrs';

const DAY = 86_400_000;
const MIN = 60_000;
const lib = new FSRS(generatorParameters({ enable_fuzz: false })); // the library's own default weights
const T0 = Date.UTC(2026, 0, 1, 9, 30);

// One answer in the library, then walk it out of a learning step. The result has the numbers after the
// answer (stability, difficulty), the gap in whole days to the next review, and the card with its clock
// put back to the real answer time so the next answer is measured from there.
function libAnswer(card: LibCard, ok: boolean, now: number) {
  const first = lib.repeat(card, new Date(now))[ok ? Rating.Good : Rating.Again].card;
  const settled = first.state === State.Review ? first : lib.repeat(first, new Date(now + 10 * MIN))[Rating.Good].card;
  return { s: first.stability, d: first.difficulty, days: settled.scheduled_days, card: { ...settled, last_review: new Date(now) } as LibCard };
}

// The library rounds to 8 decimals at every step, so long runs drift by about 1 in 10 million: compare by size.
const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-6 * Math.max(1, Math.abs(b)));

describe('our review formula matches the real ts-fsrs library (FSRS-4.5)', () => {
  it('uses the library\'s own weights', () => {
    expect(FSRS_WEIGHTS).toEqual(lib.parameters.w);
  });

  it('has the same forgetting curve (whole days)', () => {
    for (const s of [0.5, 1, 4, 30, 400]) for (const days of [0, 1, 2, 7, 30, 365]) {
      const mine: Card = { d: 5, s, due: 0, last: T0, reps: 1, lapses: 0 };
      near(retrievability(mine, T0 + days * DAY), (lib as unknown as { forgetting_curve(t: number, s: number): number }).forgetting_curve(days, s));
    }
  });

  it('first answers: same difficulty, stability and first gap', () => {
    for (const ok of [true, false]) {
      const l = libAnswer(createEmptyCard(new Date(T0)), ok, T0);
      const mine = review(undefined, ok, T0);
      near(mine.s, l.s);
      near(mine.d, l.d);
      expect((mine.due - T0) / DAY).toBe(l.days);
    }
  });

  it('later answers: same numbers over a grid of difficulty, stability and waiting time', () => {
    let checked = 0;
    for (const d of [1, 2.5, 5.1443, 7.6, 10]) for (const s of [0.5, 1, 4, 30, 200, 3000]) for (const gap of [0, 1, 2, 4, 10, 60, 400, 2.6, 10.9]) for (const ok of [true, false]) {
      const libCard: LibCard = { due: new Date(T0 + 4 * DAY), stability: s, difficulty: d, elapsed_days: 0, scheduled_days: 4, reps: 5, lapses: 0, state: State.Review, last_review: new Date(T0) };
      const mineCard: Card = { d, s, due: T0 + 4 * DAY, last: T0, reps: 5, lapses: 0 };
      const now = T0 + gap * DAY;
      const l = libAnswer(libCard, ok, now);
      const mine = review(mineCard, ok, now);
      near(mine.s, l.s);
      near(mine.d, l.d);
      expect((mine.due - now) / DAY, `d=${d} s=${s} gap=${gap} ok=${ok}`).toBe(l.days);
      checked++;
    }
    expect(checked).toBe(5 * 6 * 9 * 2);
  });

  it('whole sequences of answers stay the same, answered on time or late', () => {
    const sequences: [boolean, number][][] = [
      [[true, 0], [true, 0], [true, 0], [true, 0], [true, 0]],
      [[false, 0], [true, 0], [true, 0], [true, 0]],
      [[true, 0], [false, 0], [true, 0], [false, 0], [true, 0], [true, 0]],
      [[true, 0], [true, 3], [true, 0.4], [false, 20], [true, 0], [true, 1.5]],
      [[false, 0], [false, 0], [false, 0], [true, 0], [true, 0]],
    ];
    for (const seq of sequences) {
      let t = T0;
      let mine: Card | undefined;
      let libCard: LibCard = createEmptyCard(new Date(t));
      for (const [ok, lateDays] of seq) {
        const l = libAnswer(libCard, ok, t);
        mine = review(mine, ok, t);
        near(mine.s, l.s);
        near(mine.d, l.d);
        expect((mine.due - t) / DAY).toBe(l.days);
        libCard = l.card;
        t = mine.due + lateDays * DAY;
      }
    }
  });

  it('never schedules more than 100 years out (the library can overshoot this by 1 day; we stop at the limit)', () => {
    const huge: Card = { d: 1, s: 1_000_000, due: T0, last: T0, reps: 9, lapses: 0 };
    const mine = review(huge, true, T0 + 1_000_000 * DAY);
    expect((mine.due - (T0 + 1_000_000 * DAY)) / DAY).toBe(36_500);
  });
});
