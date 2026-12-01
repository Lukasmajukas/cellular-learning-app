// "Test out" (T78, the owner's choice in T72): a short no-hints quiz for a unit. Pass it and the whole unit counts as done
// and the next one opens; miss it and nothing is lost. Lessons otherwise still open one after another.
//
// The quiz is made from the unit's own questions (never the learn cards, so there are no hints): one question from each
// lesson in turn, so the whole unit is covered, in a shuffled order. It is a "test" like a checkpoint, so it reuses the
// pass mark (`passMark` in lesson.ts, about 7 of 10 the first time) and the same result screen.
import { isScored, type Item } from './questions';
import { recordResult, unitStatus, type Lesson, type Progress, type Unit } from './path';

export const TESTOUT_PREFIX = 'testout:';
export const TESTOUT_SIZE = 10;
// Every lesson a pass skips gets 1 star: you showed you know it, but you didn't practise it, so replay it to earn more.
// A lesson you had already finished keeps its own stars (recordResult never lowers them).
export const SKIP_STARS = 1;

export const testOutId = (unitId: string) => TESTOUT_PREFIX + unitId;
export const testOutUnitId = (id: string | null | undefined) => (id?.startsWith(TESTOUT_PREFIX) ? id.slice(TESTOUT_PREFIX.length) : null);

// A small seeded random-number maker (mulberry32): the same seed always gives the same quiz, so tests can rely on it.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Each lesson's scored questions that nobody before it already used (a question id counts once).
function perLesson(unit: Unit): Item[][] {
  const seen = new Set<string>();
  return unit.lessons.map(l => l.questions.filter(q => isScored(q) && !seen.has(q.id) && !!seen.add(q.id)));
}
export const testOutPool = (unit: Unit): Item[] => perLesson(unit).flat();

// A pretend lesson made of the quiz (TESTOUT_SIZE questions, or all of them if the unit has fewer). Null: no questions at all.
export function buildTestOut(unit: Unit, seed: number): Lesson | null {
  const rand = rng(seed);
  const lanes = perLesson(unit).map(qs => shuffle(qs, rand)).filter(qs => qs.length);
  const take = Math.min(TESTOUT_SIZE, lanes.reduce((n, qs) => n + qs.length, 0));
  if (!take) return null;
  // One from each lesson in turn, starting from a different lesson each time, until there are enough.
  const picked: Item[] = [];
  for (let i = Math.floor(rand() * lanes.length); picked.length < take; i++) {
    const q = lanes[i % lanes.length].shift();
    if (q) picked.push(q);
  }
  return { id: testOutId(unit.id), title: `Test out: ${unit.title}`, questions: shuffle(picked, rand), test: true };
}

// A unit can be tested out of until it is done (even before you reach it) and if it has questions to ask.
export function canTestOut(units: Unit[], progress: Progress, unitId: string): boolean {
  const unit = units.find(u => u.id === unitId);
  return !!unit && unitStatus(units, progress, unitId) !== 'done' && testOutPool(unit).length > 0;
}

// What passing does: every lesson of the unit that isn't finished yet becomes finished (SKIP_STARS), so the unit is done and
// the next lesson opens. Lessons already finished keep their stars.
export function skipUnit(progress: Progress, unit: Unit): Progress {
  return unit.lessons.reduce((p, l) => (p[l.id] === undefined ? recordResult(p, l.id, SKIP_STARS) : p), progress);
}
