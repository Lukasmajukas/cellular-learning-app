import { describe, it, expect } from 'vitest';
import { REAL_PATH } from './units';
import { SAMPLE_PATH, SAMPLE_TEST_PATH, allLessons, lessonStatus } from './path';
import { finishLesson } from './finish';
import { EMPTY_STATE } from './storage';
import { passMark, outcome } from './lesson';
import { scoredCount, startRun } from './session';
import { completeMoment, beaconLine, BEACON_LINES } from './questionScreen';

// T77: a pass mark for tests. Only a unit's checkpoint and the final exam need it; ordinary lessons always open the next one.
const now = new Date(2026, 11, 1);
describe('which lessons are tests (T77)', () => {
  it('in the real path, the last lesson of every unit is a test and no other lesson is', () => {
    for (const u of REAL_PATH) {
      u.lessons.forEach((l, i) => expect(!!l.test, `${l.id}`).toBe(i === u.lessons.length - 1));
      expect(u.lessons.at(-1)!.id.endsWith('-check')).toBe(true);
    }
    expect(REAL_PATH).toHaveLength(10);
  });
  it('the sample paths have no tests, except the one test lesson in the tiny test path', () => {
    expect(allLessons(SAMPLE_PATH).some(l => l.test)).toBe(false);
    expect(allLessons(SAMPLE_TEST_PATH).filter(l => l.test).map(l => l.id)).toEqual(['ut-test']);
  });
  it('every real test needs a pass mark you can reach and that is above half, after the learn cards are left out', () => {
    for (const l of allLessons(REAL_PATH).filter(l => l.test)) {
      const total = scoredCount(startRun(l.questions));
      expect(total, l.id).toBeGreaterThanOrEqual(10);
      expect(passMark(total), l.id).toBeLessThanOrEqual(total);
      expect(passMark(total) / total, l.id).toBeGreaterThanOrEqual(0.7);
    }
  });
});

describe('finishing a test (T77)', () => {
  const units = SAMPLE_TEST_PATH;
  const play = (id: string, test: boolean, right: number, total: number, p = EMPTY_STATE) => {
    const o = outcome(test, right, total);
    return finishLesson(p, id, { stars: o.stars, passed: o.passed, xp: 20, results: [{ id: 'q1', ok: right > 0 }] }, now);
  };
  it('an ordinary lesson with 0 right still opens the next one (the owner chose: ordinary lessons are kind)', () => {
    const s = play('ut-l1', false, 0, 3);
    expect(s.progress['ut-l1']).toBe(1);
    expect(lessonStatus(units, s.progress, 'ut-test')).toBe('current');
  });
  it('a test that misses the mark does not open the next lesson and is not marked finished', () => {
    const before = play('ut-l1', false, 3, 3);
    const s = play('ut-test', true, 2, 3, before);
    expect(s.progress['ut-test']).toBeUndefined();
    expect(lessonStatus(units, s.progress, 'ut-test')).toBe('current');
    expect(lessonStatus(units, s.progress, 'ut-l3')).toBe('locked');
  });
  it('a missed test still keeps what you practised: review dates, XP and the streak', () => {
    const s = play('ut-test', true, 1, 3);
    expect(s.reviews.q1).toBeDefined();
    expect(s.game.xp).toBe(20);
    expect(s.game.streak).toBe(1);
  });
  it('a test that reaches the mark opens the next lesson', () => {
    const s = play('ut-test', true, 3, 3, play('ut-l1', false, 3, 3));
    expect(s.progress['ut-test']).toBe(3);
    expect(lessonStatus(units, s.progress, 'ut-l3')).toBe('current');
  });
  it('passing later after a miss works, and a later miss never takes a passed test away', () => {
    let s = play('ut-l1', false, 3, 3);
    s = play('ut-test', true, 0, 3, s); expect(s.progress['ut-test']).toBeUndefined();
    s = play('ut-test', true, 3, 3, s); expect(s.progress['ut-test']).toBe(3);
    s = play('ut-test', true, 0, 3, s); expect(s.progress['ut-test']).toBe(3);
  });
  it('a result with no "passed" (every older caller, the daily review) counts as passed', () => {
    const s = finishLesson(EMPTY_STATE, 'ut-l1', { stars: 2, xp: 10, results: [] }, now);
    expect(s.progress['ut-l1']).toBe(2);
  });
});

describe("Beacon's line on a missed test (T77)", () => {
  it('is its own kind line, and never one of the cheering ones', () => {
    expect(completeMoment(0, 0, false)).toBe('retry');
    expect(completeMoment(3, 0, true)).toBe('perfect');
    for (const t of BEACON_LINES.retry) { expect(t.split(' ').length).toBeLessThanOrEqual(8); expect(beaconLine('retry', t)).toBeTruthy(); }
  });
});
