import { describe, it, expect } from 'vitest';
import { SAMPLE, isCorrect, stars } from './lesson';
describe('lesson', () => {
  it('has 3 questions with valid answers', () => {
    expect(SAMPLE).toHaveLength(3);
    SAMPLE.forEach(q => expect(q.answer).toBeLessThan(q.choices.length));
  });
  it('checks answers', () => { expect(isCorrect(SAMPLE[0], 0)).toBe(true); expect(isCorrect(SAMPLE[0], 1)).toBe(false); });
  it('gives stars', () => { expect(stars(3, 3)).toBe(3); expect(stars(2, 3)).toBe(2); expect(stars(0, 3)).toBe(1); });
});

// T77: the pass mark. Ordinary lessons always pass; a test (checkpoint or final exam) needs about 7 of 10 right the first time.
import { passMark, outcome } from './lesson';
describe('the pass mark (T77)', () => {
  it('is 7 of 10, in whole numbers (10 * 0.7 must not round up to 8)', () => {
    expect(passMark(10)).toBe(7);
    expect(passMark(3)).toBe(3);   // 2.1 rounds up: the three sample questions need all three
    expect(passMark(14)).toBe(10); // 9.8 rounds up: the real checkpoints need a bit over 7 in 10, never under
    expect(passMark(15)).toBe(11); // 10.5
    expect(passMark(20)).toBe(14);
  });
  it('never asks for more than every question, and always more than half', () => {
    for (let n = 1; n <= 40; n++) { expect(passMark(n)).toBeLessThanOrEqual(n); expect(passMark(n)).toBeGreaterThan(n / 2); }
  });
  it('lets an ordinary lesson through however few you get right, with the usual stars', () => {
    expect(outcome(false, 0, 10)).toEqual({ passed: true, need: 7, stars: 1 });
    expect(outcome(false, 10, 10).stars).toBe(3);
  });
  it('a test needs the mark: 6 of 10 does not pass and earns no stars, 7 of 10 passes', () => {
    expect(outcome(true, 6, 10)).toEqual({ passed: false, need: 7, stars: 0 });
    expect(outcome(true, 7, 10)).toEqual({ passed: true, need: 7, stars: 1 });
    expect(outcome(true, 9, 10).stars).toBe(2);
    expect(outcome(true, 10, 10).stars).toBe(3);
  });
});
