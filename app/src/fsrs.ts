// A small copy of the FSRS-4.5 memory schedule: each question has a "stability" (days until you'd forget it
// about 1 time in 10). Right answers make the gap grow, wrong ones shrink it. Keyed by question ID.
// It is checked against the real `ts-fsrs` library (version 3.5.7, FSRS-4.5, a test-only add) in
// `fsrs.vs-library.test.ts`: same weights, same formulas, same answers give the same numbers.
// Two small differences are on purpose: no 10-minute "learning step" (a first answer schedules 1+ days),
// and only two grades (right = Good, wrong = Again).
export type Card = { d: number; s: number; due: number; last: number; reps: number; lapses: number };
export type Reviews = Record<string, Card>;
// The library's own FSRS-4.5 default weights.
const w = [0.5701, 1.4436, 4.1386, 10.9355, 5.1443, 1.2006, 0.8627, 0.0362, 1.629, 0.1342, 1.0166, 2.1174, 0.0839, 0.3204, 1.4676, 0.219, 2.8237];
export const FSRS_WEIGHTS = w;
const DAY = 86_400_000, DECAY = -0.5, FACTOR = 19 / 81, MAX_DAYS = 36_500;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
// The gap to the next review, in whole days: at least 1, at most 100 years (the library's limits).
const clampDays = (s: number) => clamp(Math.round(s), 1, MAX_DAYS);
const curve = (days: number, s: number) => Math.pow(1 + (FACTOR * days) / s, DECAY);
// For the heatmap's glow: smooth, counted in fractions of a day.
export const retrievability = (c: Card, now: number) => curve(Math.max(0, now - c.last) / DAY, c.s);
const d0 = (g: number) => clamp(w[4] - (g - 3) * w[5], 1, 10);

// ok = right on the first try. Right counts as "Good" (3), wrong as "Again" (1).
export function review(card: Card | undefined, ok: boolean, now: number): Card {
  const g = ok ? 3 : 1;
  if (!card) {
    const s = w[g - 1];
    return { d: d0(g), s, due: now + clampDays(s) * DAY, last: now, reps: 1, lapses: ok ? 0 : 1 };
  }
  // Like the library, the schedule counts whole days since the last answer.
  const r = curve(Math.floor(Math.max(0, now - card.last) / DAY), card.s);
  const d = clamp(w[7] * d0(3) + (1 - w[7]) * (card.d - w[6] * (g - 3)), 1, 10);
  // Stability after a right answer; `hardPenalty` 1 is "Good", w[15] is "Hard".
  const recall = (hardPenalty: number) => card.s * (1 + Math.exp(w[8]) * (11 - card.d) * Math.pow(card.s, -w[9]) * (Math.exp(w[10] * (1 - r)) - 1) * hardPenalty);
  const s = ok ? recall(1) : w[11] * Math.pow(card.d, -w[12]) * (Math.pow(card.s + 1, w[13]) - 1) * Math.exp(w[14] * (1 - r));
  let days = clampDays(s);
  // The library always puts "Good" at least one day after "Hard", even though the app never asks "Hard".
  if (ok) days = Math.min(MAX_DAYS, Math.max(days, Math.min(clampDays(recall(w[15])), days) + 1));
  return { d, s, due: now + days * DAY, last: now, reps: card.reps + 1, lapses: card.lapses + (ok ? 0 : 1) };
}
export const dueIds = (reviews: Reviews, now: number) => Object.keys(reviews).filter(id => reviews[id].due <= now).sort((a, b) => reviews[a].due - reviews[b].due);
