import { _electron as electron, test, expect, type ElectronApplication } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sideways } from './helpers';

// T54: "Badges and bests" on the Heatmap tab (the real path). Your longest streak, your best day of XP, one badge for every
// finished unit and one for the final exam. Each badge says "Earned" or "Not yet" in words and in its icon, not only in colour.
const today = () => { const d = new Date(), p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const UNIT1 = ['unit01-l1', 'unit01-l2', 'unit01-l3', 'unit01-l4', 'unit01-check'];
const launch = async (progress: string[], game: object | null, look: 'night' | 'day' = 'night') => {
  const dir = mkdtempSync(join(tmpdir(), 'cell-e2e-'));
  writeFileSync(join(dir, 'save.json'), JSON.stringify({ version: 1, progress: Object.fromEntries(progress.map(id => [id, 2])), reviews: {}, seenChanges: [], welcomed: true,
    settings: { sounds: false, reduceMotion: true, showFps: false, dailyGoal: 1, look }, ...(game ? { game } : {}) }));
  const app = await electron.launch({ args: ['.', '--no-sandbox'], env: { ...process.env, CELL_SAMPLE_PATH: '', CELL_DATA_DIR: dir } });
  const w = await app.firstWindow(); await w.getByTestId('path-count').waitFor();
  await w.getByTestId('tab-heatmap').click(); await w.getByTestId('heatmap').waitFor();
  return { app, w };
};
const size = (app: ElectronApplication, W: number, H: number) =>
  app.evaluate(({ BrowserWindow }, s) => { const b = BrowserWindow.getAllWindows()[0]; b.setContentSize(s.W, s.H); return b.getContentSize(); }, { W, H });
const G = { streak: 3, lastDay: today(), xp: 900, xpToday: 40, xpDay: today(), doneToday: 1, doneDay: today(), freezes: 0, lost: 0, lostDay: '' };

test('a fresh start: zeros, no badge earned, 11 badges (10 units and the final exam), all "Not yet"', async () => {
  const { app, w } = await launch([], null);
  const card = w.getByTestId('records');
  await expect(card).toBeVisible();
  await expect(w.getByTestId('best-streak')).toContainText('0 days');
  await expect(w.getByTestId('best-xp')).toContainText('0 XP');
  await expect(w.getByTestId('badge-count')).toHaveText('0 of 11 badges earned');
  await expect(w.locator('[data-testid^=badge-][data-earned=true]')).toHaveCount(0);
  await expect(w.locator('[data-testid^=badge-][data-earned=false]')).toHaveCount(11);
  await expect(w.getByTestId('badge-exam')).toContainText('Not yet');
  await app.close();
});

test('an old save with a streak and XP already shows them as the bests; a finished unit earns its badge', async () => {
  const { app, w } = await launch(UNIT1, { ...G, streak: 3, lost: 9, lostDay: '2026-01-01', xpToday: 120 });
  await expect(w.getByTestId('best-streak')).toContainText('9 days');   // the streak you lost was a real one
  await expect(w.getByTestId('best-xp')).toContainText('120 XP');
  await expect(w.getByTestId('badge-count')).toHaveText('1 of 11 badges earned');
  const b1 = w.getByTestId('badge-unit01');
  await expect(b1).toHaveAttribute('data-earned', 'true'); await expect(b1).toContainText('Earned');
  await expect(b1.locator('[data-icon=check]')).toHaveCount(1);
  const b2 = w.getByTestId('badge-unit02');
  await expect(b2).toHaveAttribute('data-earned', 'false'); await expect(b2).toContainText('Not yet');
  await expect(b2.locator('[data-icon=lock]')).toHaveCount(1);
  await expect(b1).toHaveAttribute('aria-label', /^Unit 1: earned\./);
  await app.close();
});

test('finishing the last lesson of the last unit earns the final exam badge, with a star', async () => {
  const units = Array.from({ length: 10 }, (_, i) => `unit${String(i + 1).padStart(2, '0')}`);
  const all = units.flatMap(u => [`${u}-l1`, `${u}-l2`, `${u}-l3`, `${u}-l4`, `${u}-check`]);
  const { app, w } = await launch(all, G);
  await expect(w.getByTestId('badge-count')).toHaveText('11 of 11 badges earned');
  const exam = w.getByTestId('badge-exam');
  await expect(exam).toHaveAttribute('data-earned', 'true'); await expect(exam).toContainText('Final exam'); await expect(exam).toContainText('Earned');
  await expect(exam.locator('[data-icon=star]')).toHaveCount(1);
  await app.close();
});

test('phone-narrow 360 x 560, Night and Day: the card fits, nothing scrolls sideways, every word is readable', async () => {
  for (const look of ['night', 'day'] as const) {
    const { app, w } = await launch(UNIT1, { ...G, streak: 128, xp: 12345, xpToday: 9876 }, look);
    await size(app, 360, 560);
    await w.getByTestId('records').scrollIntoViewIfNeeded();
    expect(await sideways(w), look).toBe(0);
    const box = (await w.getByTestId('records').boundingBox())!;
    expect(box.x, look).toBeGreaterThanOrEqual(0); expect(box.x + box.width, look).toBeLessThanOrEqual(360);
    for (const t of await w.locator('[data-testid^=badge-unit], [data-testid=badge-exam]').all()) {
      const r = (await t.boundingBox())!; expect(r.width, look).toBeGreaterThan(100); expect(r.x + r.width, look).toBeLessThanOrEqual(360);
    }
    await w.screenshot({ path: `test-results/t54-records-${look}.png`, fullPage: true });
    await app.close();
  }
});
