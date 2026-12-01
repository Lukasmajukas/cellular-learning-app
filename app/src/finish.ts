import { review } from './fsrs';
import { recordDay } from './gamify';
import { recordResult, type Unit } from './path';
import { skipUnit } from './testout';
import type { SaveState } from './storage';
import type { LessonResult } from './LessonPlayer';

// Saves a finished daily review: new review dates, streak and XP. No stars or path progress (it isn't a lesson).
export function finishReview(p: SaveState, r: LessonResult, now = new Date()): SaveState {
  const reviews = { ...p.reviews };
  for (const x of r.results) reviews[x.id] = review(reviews[x.id], x.ok, now.getTime());
  return { ...p, reviews, game: recordDay(p.game, r.xp, now) };
}

export // Saves a finished lesson: stars, review schedule for every question asked, streak and XP.
function finishLesson(p: SaveState, lessonId: string, r: LessonResult, now = new Date()): SaveState {
  const reviews = { ...p.reviews };
  for (const x of r.results) reviews[x.id] = review(reviews[x.id], x.ok, now.getTime());
  // A test that wasn't passed (T77) still keeps what you practised (review dates, streak, XP), but isn't marked finished,
  // so the next lesson stays closed and you can try again.
  const progress = r.passed === false ? p.progress : recordResult(p.progress, lessonId, r.stars);
  return { ...p, progress, reviews, game: recordDay(p.game, r.xp, now) };
}

// Saves a finished "Test out" quiz (T78): the questions asked get review dates, and XP and the streak count, like any lesson.
// Passed: every lesson of the unit that wasn't finished is marked finished with 1 star (`skipUnit`), so the next unit opens.
// Missed (`passed: false`): nothing about the path changes, and nothing is lost.
export function finishTestOut(p: SaveState, unit: Unit, r: LessonResult, now = new Date()): SaveState {
  const reviews = { ...p.reviews };
  for (const x of r.results) reviews[x.id] = review(reviews[x.id], x.ok, now.getTime());
  const progress = r.passed === false ? p.progress : skipUnit(p.progress, unit);
  return { ...p, progress, reviews, game: recordDay(p.game, r.xp, now) };
}
