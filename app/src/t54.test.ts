import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { EMPTY_GAME, recordDay, repairStreak, bestStreak, bestDayXp, type Game } from './gamify';
import { badges, finalExam } from './badges';
import { REAL_PATH } from './units';
import { SAMPLE_PATH, SAMPLE_TEST_PATH, allLessons, type Progress } from './path';
import { finishLesson, finishTestOut } from './finish';
import { EMPTY_STATE } from './storage';
import type { LessonResult } from './LessonPlayer';
const { normalize, createStore } = createRequire(import.meta.url)('../electron/store.cjs');

// T54: personal bests (longest streak, best day of XP) and badges (each finished unit, the final exam).
const day = (n: number, h = 12) => new Date(2026, 11, n, h);

describe('personal bests (T54)', () => {
  it('start at zero', () => { expect(bestStreak(EMPTY_GAME)).toBe(0); expect(bestDayXp(EMPTY_GAME)).toBe(0); });
  it('the longest streak keeps the high even after the streak breaks', () => {
    let g: Game = EMPTY_GAME;
    for (let d = 1; d <= 4; d++) g = recordDay(g, 10, day(d));
    expect(g.streak).toBe(4); expect(bestStreak(g)).toBe(4);
    g = recordDay(g, 10, day(20)); // a long gap: the streak starts again at 1
    expect(g.streak).toBe(1); expect(bestStreak(g)).toBe(4);
    g = recordDay(g, 10, day(21)); expect(bestStreak(g)).toBe(4);
  });
  it('a freeze or a repair that carries the streak on counts towards the best', () => {
    let g: Game = EMPTY_GAME;
    for (let d = 1; d <= 7; d++) g = recordDay(g, 10, day(d)); // 7 days earns a freeze
    g = recordDay(g, 10, day(9)); // day 8 missed, the freeze covers it
    expect(g.streak).toBe(8); expect(bestStreak(g)).toBe(8);
    // a broken streak that is repaired: the repaired number (the old one plus today) is what the best shows
    let h: Game = EMPTY_GAME;
    for (let d = 1; d <= 3; d++) h = recordDay(h, 10, day(d));
    h = recordDay(h, 10, day(6)); // 2 days missed: broken, streak 1, lost 3
    h = repairStreak(h, day(6)); expect(h.streak).toBe(4);
    expect(bestStreak(h)).toBe(4);
  });
  it('the best day of XP is the biggest total of one day, not one lesson', () => {
    let g: Game = EMPTY_GAME;
    g = recordDay(g, 30, day(1, 9)); g = recordDay(g, 40, day(1, 15)); // day 1: 70
    g = recordDay(g, 50, day(2)); // day 2: 50
    expect(g.xpToday).toBe(50); expect(bestDayXp(g)).toBe(70);
    g = recordDay(g, 40, day(2, 20)); // day 2: 90
    expect(bestDayXp(g)).toBe(90);
    g = recordDay(g, 5, day(3)); expect(bestDayXp(g)).toBe(90);
  });
  it('a save from before T54 (no best fields) starts with the right numbers', () => {
    const old: Game = { ...EMPTY_GAME, streak: 6, lastDay: '2026-12-02', xp: 400, xpToday: 120, xpDay: '2026-12-02', lost: 9, lostDay: '2026-11-20' };
    expect(bestStreak(old)).toBe(9); expect(bestDayXp(old)).toBe(120);
    const next = recordDay(old, 10, day(3));
    expect(next.bestStreak).toBe(9); expect(next.bestDayXp).toBe(120);
  });
  it('a finished review, lesson and test-out all raise the bests (they all go through recordDay)', () => {
    const r = { xp: 70, stars: 3, results: [], passed: true } as unknown as LessonResult;
    const a = finishLesson(EMPTY_STATE, 'u1-l1', r, day(1));
    expect(bestStreak(a.game)).toBe(1); expect(bestDayXp(a.game)).toBe(70);
    const b = finishTestOut(a, SAMPLE_PATH[0], r, day(2));
    expect(bestStreak(b.game)).toBe(2); expect(bestDayXp(b.game)).toBe(70);
  });
  it('the save file keeps the best fields, and leaves them out when a save has none (nothing about older saves changes)', () => {
    const kept = normalize({ game: { ...EMPTY_GAME, bestStreak: 12, bestDayXp: 340 } }).game;
    expect(kept.bestStreak).toBe(12); expect(kept.bestDayXp).toBe(340);
    const none = normalize({ game: { ...EMPTY_GAME } }).game;
    expect('bestStreak' in none).toBe(false); expect('bestDayXp' in none).toBe(false);
    const bad = normalize({ game: { ...EMPTY_GAME, bestStreak: -3, bestDayXp: 'lots' } }).game;
    expect('bestStreak' in bad).toBe(false); expect('bestDayXp' in bad).toBe(false);
    expect(normalize(null).game).toEqual(EMPTY_GAME);
  });
  it('the bests survive saving to the real save file and loading it again', () => {
    const dir = mkdtempSync(join(tmpdir(), 'cell-t54-'));
    const st = createStore(dir, () => new Date(2026, 11, 5));
    let g: Game = EMPTY_GAME;
    for (let d = 1; d <= 5; d++) g = recordDay(g, 20, day(d));
    g = recordDay(g, 90, day(5, 18));
    st.save({ game: g });
    const back = createStore(dir, () => new Date(2026, 11, 5)).load().state.game;
    expect(bestStreak(back)).toBe(5); expect(bestDayXp(back)).toBe(110);
  });
});

describe('badges (T54)', () => {
  const finishAll = (units: typeof REAL_PATH, upTo: number): Progress =>
    Object.fromEntries(allLessons(units).slice(0, upTo).map(l => [l.id, 1]));
  it('the real path has one badge for each of its 10 units and one for the final exam, none earned at the start', () => {
    const b = badges(REAL_PATH, {});
    expect(b).toHaveLength(11);
    expect(b.filter(x => x.kind === 'unit').map(x => x.label)).toEqual(REAL_PATH.map((_, i) => `Unit ${i + 1}`));
    expect(b.at(-1)).toMatchObject({ kind: 'exam', label: 'Final exam', earned: false });
    expect(b.some(x => x.earned)).toBe(false);
  });
  it('a unit badge is earned only when every lesson of that unit is finished', () => {
    const first = REAL_PATH[0].lessons;
    const almost = Object.fromEntries(first.slice(0, -1).map(l => [l.id, 2]));
    expect(badges(REAL_PATH, almost)[0].earned).toBe(false);
    const all = Object.fromEntries(first.map(l => [l.id, 2]));
    const b = badges(REAL_PATH, all);
    expect(b[0].earned).toBe(true); expect(b[1].earned).toBe(false);
  });
  it('the final exam badge is earned by finishing the last lesson of the last unit, and not before', () => {
    const lessons = allLessons(REAL_PATH);
    const exam = finalExam(REAL_PATH)!;
    expect(exam.id).toBe(lessons.at(-1)!.id); expect(exam.id.endsWith('-check')).toBe(true);
    expect(badges(REAL_PATH, finishAll(REAL_PATH, lessons.length - 1)).at(-1)!.earned).toBe(false);
    const done = badges(REAL_PATH, finishAll(REAL_PATH, lessons.length));
    expect(done.at(-1)!.earned).toBe(true); expect(done.every(x => x.earned)).toBe(true);
  });
  it('a missed test is not saved as finished, so it earns no badge (the pass mark from T77 decides)', () => {
    const t = SAMPLE_TEST_PATH[0];
    const missed = finishLesson(EMPTY_STATE, 'ut-test', { xp: 0, stars: 0, results: [], passed: false } as unknown as LessonResult, day(1));
    expect(missed.progress['ut-test']).toBeUndefined();
    expect(badges([t], missed.progress)[0].earned).toBe(false);
  });
  it('a path with no final exam (the sample paths) shows unit badges only', () => {
    expect(finalExam(SAMPLE_PATH)).toBeUndefined();
    expect(badges(SAMPLE_PATH, {}).map(b => b.kind)).toEqual(['unit', 'unit']);
  });
  it('a badge has plain words: a label, the unit name, and a state', () => {
    for (const b of badges(REAL_PATH, {})) { expect(b.label.length).toBeGreaterThan(0); expect(b.name.length).toBeGreaterThan(0); }
  });
});
