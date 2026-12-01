// Sample questions only. These are NOT real band facts: the real ones come from content/ later.
import type { Choice } from './questions';
export type Question = { id: string; prompt: string; choices: string[]; answer: number };
export const SAMPLE: Question[] = [
  { id: 'demo-1', prompt: 'Sample: which is a lower-frequency "reach far" kind of band?', choices: ['Low-band', 'High-band'], answer: 0 },
  { id: 'demo-2', prompt: 'Sample: a tower has 3 sectors. How many "faces" is that?', choices: ['1', '3', '6'], answer: 1 },
  { id: 'demo-3', prompt: 'Sample: which word means one channel for up and down, by time?', choices: ['FDD', 'TDD'], answer: 1 },
];
export const SAMPLE_ITEMS: Choice[] = SAMPLE.map(q => ({ ...q, kind: 'choice' as const }));
export const isCorrect = (q: Question, i: number) => q.answer === i;
export const stars = (right: number, total: number) => (right === total ? 3 : right >= total - 1 ? 2 : 1);

// The pass mark (T77, the owner's choice in T72). Ordinary lessons are kind: they always open the next one, however many
// you get right. Only a "test" (a unit's checkpoint, or the final exam, which is the last checkpoint of all) needs about
// 7 of 10 right the first time to open what comes next. Miss it and nothing is lost: you try again, no penalty.
// Whole numbers only: 10 * 0.7 is 7.000000000000001 in a computer's decimals, which would round up to 8.
export const passMark = (total: number) => Math.ceil((total * 7) / 10);

// What a finished lesson means. `test`: is it a checkpoint or the final exam? A test you didn't pass earns no stars and
// doesn't open the next lesson; every other lesson passes always.
export function outcome(test: boolean, right: number, total: number) {
  const need = passMark(total), passed = !test || right >= need;
  return { passed, need, stars: passed ? stars(right, total) : 0 };
}
