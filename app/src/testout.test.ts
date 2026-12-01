import { describe, it, expect } from 'vitest';
import { REAL_PATH } from './units';
import { SAMPLE_PATH, SAMPLE_TEST_PATH, lessonStatus, unitStatus, allLessons, type Unit } from './path';
import { finishTestOut } from './finish';
import { EMPTY_STATE } from './storage';
import { outcome } from './lesson';
import { isScored } from './questions';
import { scoredCount, startRun } from './session';
import { buildTestOut, canTestOut, skipUnit, testOutId, testOutUnitId, testOutPool, TESTOUT_SIZE, SKIP_STARS } from './testout';

// T78: a "Test out" quiz per unit. Pass it and the whole unit counts as done and the next one opens; miss it and nothing is lost.
const now = new Date(2026, 11, 1);
const q = (id: string) => ({ id, kind: 'choice' as const, prompt: id, choices: ['a', 'b'], answer: 0 });
const card = (id: string) => ({ id, kind: 'learn' as const, text: id });
// A tiny unit: lesson A (a learn card + 3 questions), lesson B (2 questions, one of them also in A), lesson C (1 question).
const tiny: Unit = { id: 'tu', title: 'Tiny unit', lessons: [
  { id: 'tu-a', title: 'A', questions: [card('c1'), q('a1'), q('a2'), q('a3')] },
  { id: 'tu-b', title: 'B', questions: [q('a1'), q('b1'), q('b2')] },
  { id: 'tu-c', title: 'C', questions: [q('c1q')], test: true },
] };
const second: Unit = { id: 'tu2', title: 'Second', lessons: [{ id: 'tu2-a', title: 'A2', questions: [q('x1')] }, { id: 'tu2-b', title: 'B2', questions: [q('x2')], test: true }] };

describe('the Test out quiz (T78)', () => {
  it('has the id test-out:<unit> and the unit can be read back from it', () => {
    expect(testOutId('unit01')).toBe('testout:unit01');
    expect(testOutUnitId('testout:unit01')).toBe('unit01');
    expect(testOutUnitId('unit01-l1')).toBeNull();
    expect(testOutUnitId(null)).toBeNull();
  });
  it('leaves out learn cards (no hints) and counts a repeated question once', () => {
    const pool = testOutPool(tiny);
    expect(pool.every(isScored)).toBe(true);
    expect(pool.map(x => x.id)).toEqual(['a1', 'a2', 'a3', 'b1', 'b2', 'c1q']);
  });
  it('asks every question when the unit has fewer than ten, in a mixed order, as a test', () => {
    const t = buildTestOut(tiny, 1)!;
    expect(t.id).toBe('testout:tu');
    expect(t.title).toBe('Test out: Tiny unit');
    expect(t.test).toBe(true);
    expect([...t.questions.map(x => x.id)].sort()).toEqual(['a1', 'a2', 'a3', 'b1', 'b2', 'c1q']);
  });
  it('gives nothing for a unit with no questions', () => {
    expect(buildTestOut({ id: 'e', title: 'Empty', lessons: [{ id: 'e1', title: 'E', questions: [card('only')] }] }, 1)).toBeNull();
  });
  it('the same seed gives the same quiz and different seeds give different ones', () => {
    const u = REAL_PATH[0];
    const ids = (seed: number) => buildTestOut(u, seed)!.questions.map(x => x.id).join();
    expect(ids(7)).toBe(ids(7));
    expect(new Set([1, 2, 3, 4, 5, 6, 7, 8].map(ids)).size).toBeGreaterThan(4);
  });
  it('every real unit makes a quiz of ten scored questions, none twice, from across the unit, with a pass mark of 7', () => {
    for (const u of REAL_PATH) {
      for (const seed of [1, 99, 123456789]) {
        const t = buildTestOut(u, seed)!;
        const ids = t.questions.map(x => x.id);
        expect(ids, u.id).toHaveLength(TESTOUT_SIZE);
        expect(new Set(ids).size, u.id).toBe(ids.length);
        expect(t.questions.every(isScored), u.id).toBe(true);
        const total = scoredCount(startRun(t.questions));
        expect(total, u.id).toBe(10);
        expect(outcome(true, 7, total).passed, u.id).toBe(true);
        expect(outcome(true, 6, total).passed, u.id).toBe(false);
        // Every lesson of the unit is asked about at least once (the questions are spread out, one lesson after another).
        for (const l of u.lessons) expect(l.questions.some(x => ids.includes(x.id)), `${u.id} ${l.id}`).toBe(true);
      }
    }
  });
});

describe('which units can be tested out of (T78)', () => {
  const units = [tiny, second];
  it('any unit that is not done, even one you have not reached yet', () => {
    expect(canTestOut(units, {}, 'tu')).toBe(true);
    expect(canTestOut(units, {}, 'tu2')).toBe(true);
    expect(unitStatus(units, {}, 'tu2')).toBe('locked');
  });
  it('not a unit that is already done, nor one that does not exist', () => {
    const done = { 'tu-a': 1, 'tu-b': 2, 'tu-c': 3 };
    expect(canTestOut(units, done, 'tu')).toBe(false);
    expect(canTestOut(units, done, 'tu2')).toBe(true);
    expect(canTestOut(units, done, 'nope')).toBe(false);
  });
  it('the real path offers all ten units at the start, and the tiny test path offers its one unit', () => {
    expect(REAL_PATH.filter(u => canTestOut(REAL_PATH, {}, u.id))).toHaveLength(10);
    expect(SAMPLE_TEST_PATH.filter(u => canTestOut(SAMPLE_TEST_PATH, {}, u.id))).toHaveLength(1);
    expect(SAMPLE_PATH.length).toBeGreaterThan(0);
  });
});

describe('passing a Test out (T78)', () => {
  const units = [tiny, second];
  it('skipUnit finishes every lesson that is not finished with 1 star and keeps the stars of the ones that are', () => {
    const p = skipUnit({ 'tu-a': 3 }, tiny);
    expect(p).toEqual({ 'tu-a': 3, 'tu-b': SKIP_STARS, 'tu-c': SKIP_STARS });
    expect(SKIP_STARS).toBe(1);
  });
  it('a pass marks the whole unit done and opens the next unit, and the practice counts', () => {
    const quiz = buildTestOut(tiny, 5)!;
    const o = outcome(true, 6, 6);
    const s = finishTestOut(EMPTY_STATE, tiny, { stars: o.stars, passed: o.passed, xp: 80, results: quiz.questions.map(x => ({ id: x.id, ok: true })) }, now);
    expect(unitStatus(units, s.progress, 'tu')).toBe('done');
    expect(lessonStatus(units, s.progress, 'tu2-a')).toBe('current');
    expect(Object.keys(s.reviews).sort()).toEqual(['a1', 'a2', 'a3', 'b1', 'b2', 'c1q']);   // the questions asked now have review dates
    expect(s.game.xp).toBe(80);
    expect(s.game.streak).toBe(1);
  });
  it('a pass keeps the stars you had already earned in the unit', () => {
    const before = { ...EMPTY_STATE, progress: { 'tu-a': 3 } };
    const s = finishTestOut(before, tiny, { stars: 1, passed: true, xp: 10, results: [] }, now);
    expect(s.progress).toEqual({ 'tu-a': 3, 'tu-b': 1, 'tu-c': 1 });
  });
  it('a miss changes nothing on the path (nothing is lost), but the practice, XP and streak still count', () => {
    const o = outcome(true, 3, 6);
    expect(o.passed).toBe(false);
    const s = finishTestOut(EMPTY_STATE, tiny, { stars: o.stars, passed: o.passed, xp: 30, results: [{ id: 'a1', ok: true }, { id: 'a2', ok: false }] }, now);
    expect(s.progress).toEqual({});
    expect(lessonStatus(units, s.progress, 'tu-a')).toBe('current');
    expect(lessonStatus(units, s.progress, 'tu2-a')).toBe('locked');
    expect(Object.keys(s.reviews).sort()).toEqual(['a1', 'a2']);
    expect(s.game.xp).toBe(30);
  });
  it('testing out of a later unit leaves the earlier one as it was; the lessons then open in order again', () => {
    const s = finishTestOut(EMPTY_STATE, second, { stars: 1, passed: true, xp: 10, results: [] }, now);
    expect(unitStatus(units, s.progress, 'tu2')).toBe('done');
    expect(unitStatus(units, s.progress, 'tu')).toBe('open');
    expect(lessonStatus(units, s.progress, 'tu-a')).toBe('current');
    expect(allLessons(units).filter(l => s.progress[l.id] !== undefined).map(l => l.id)).toEqual(['tu2-a', 'tu2-b']);
  });
  it('a real unit: a pass finishes all its lessons and opens the first lesson of the next unit', () => {
    const [u1, u2] = REAL_PATH;
    const s = finishTestOut(EMPTY_STATE, u1, { stars: 1, passed: true, xp: 100, results: [] }, now);
    expect(unitStatus(REAL_PATH, s.progress, u1.id)).toBe('done');
    expect(lessonStatus(REAL_PATH, s.progress, u2.lessons[0].id)).toBe('current');
  });
});
