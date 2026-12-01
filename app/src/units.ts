// The real lessons (written in content/lessons/*.yaml, built into content/lessons.json by content/tools/build_lessons.py).
import lessons from '../../content/lessons.json';
import { resolveLesson, type Def } from './resolve';
import { DATA as BASE } from './sampleLessons';
import type { Unit } from './path';
import type { Data, PhotoRow, Row } from './templates';
// The bands file plus the photo credits list (so lessons can show a photo and its credit).
export const DATA: Data = { ...BASE, photos: (lessons as unknown as { photos?: PhotoRow[] }).photos ?? [], sites: (lessons as unknown as { sites?: Row[] }).sites ?? [],
  hardware: (lessons as unknown as { hardware?: Row[] }).hardware ?? [], cell_ids: (lessons as unknown as { cell_ids?: Row[] }).cell_ids ?? [] };

type Raw = { photos?: PhotoRow[]; units: { id: string; title: string; lessons: { id: string; title: string; questions: Def[] }[] }[] };
export const REAL_PATH: Unit[] = (lessons as unknown as Raw).units.map(u => ({
  id: u.id, title: u.title,
  // A unit's checkpoint is its file ending in -check.yaml (content/tools/build_lessons.py), so its id ends in "-check" (T77).
  lessons: u.lessons.map(l => ({ id: l.id, title: l.title, questions: resolveLesson(l.questions, DATA), test: l.id.endsWith('-check') })),
}));
