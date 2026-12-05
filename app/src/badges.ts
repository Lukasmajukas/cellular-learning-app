// Badges (T54, the owner's choice in T72): one for every finished unit, and one for the final exam.
// They are worked out from your progress each time, so they need no save-file field: they can't go missing or get out of step.
import { unitStatus, type Progress, type Unit } from './path';

export type Badge = { id: string; kind: 'unit' | 'exam'; label: string; name: string; earned: boolean };

// The final exam is the last lesson of the last unit, when it is a test (the real path's unit 10 checkpoint). A path without one
// (the sample paths) has no exam badge. A test you missed is not saved as finished (T77), so "finished" means "passed";
// the unit 10 "Test out" quiz counts too, because it is a pass-mark quiz of that unit.
export function finalExam(units: Unit[]) {
  const last = units.at(-1)?.lessons.at(-1);
  return last?.test ? last : undefined;
}

export function badges(units: Unit[], progress: Progress): Badge[] {
  const list: Badge[] = units.map((u, i) => ({ id: `badge-${u.id}`, kind: 'unit', label: `Unit ${i + 1}`, name: u.title, earned: unitStatus(units, progress, u.id) === 'done' }));
  const exam = finalExam(units);
  if (exam) list.push({ id: 'badge-exam', kind: 'exam', label: 'Final exam', name: exam.title, earned: progress[exam.id] !== undefined });
  return list;
}
