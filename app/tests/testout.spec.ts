import { _electron as electron, test, expect, type Page } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SAMPLE } from '../src/lesson';
import { sideways } from './helpers';

// T78: a "Test out" quiz per unit, tried in the real app. Passing it counts the whole unit as done; missing it loses nothing.
// The tiny test path (CELL_SAMPLE_PATH=test) is one unit of three lessons, and its quiz is the three sample questions
// (they need all 3 right the first time: the pass mark of 3 questions is 3).
const launch = async (samplePath: string) => {
  const dir = mkdtempSync(join(tmpdir(), 'cell-e2e-'));
  writeFileSync(join(dir, 'save.json'), JSON.stringify({ version: 1, progress: {},
    settings: { sounds: false, reduceMotion: false, showFps: false, dailyGoal: 2, look: 'night' } }));
  const app = await electron.launch({ args: ['.', '--no-sandbox'], env: { ...process.env, CELL_SAMPLE_PATH: samplePath, CELL_DATA_DIR: dir } });
  const w = await app.firstWindow(); await w.getByTestId('path-count').waitFor();
  const errors: string[] = []; w.on('pageerror', e => errors.push(String(e)));
  return { app, w, errors };
};
// Answers the question on screen from the sample answer key (the quiz mixes the order), then goes on.
const answer = async (w: Page, ok: boolean) => {
  await w.locator('[data-testid^=choice-]:not([disabled])').first().waitFor();
  const prompt = await w.getByTestId('prompt').textContent(), q = SAMPLE.find(x => x.prompt === prompt)!;
  await w.getByTestId(`choice-${ok ? q.answer : q.choices.findIndex((_, k) => k !== q.answer)}`).click();
  await w.getByTestId('next').click(); await w.getByTestId('verdict').waitFor({ state: 'detached' });
};
const play = async (w: Page, rightFirst: boolean[]) => {
  for (const ok of rightFirst) await answer(w, ok);
  for (const ok of rightFirst) if (!ok) await answer(w, true);
  await w.getByTestId('done').waitFor();
};
const status = (w: Page, id: string) => expect(w.getByTestId(`lesson-${id}`));

test('missing a Test out loses nothing; passing it counts the whole unit as done', async () => {
  test.setTimeout(120_000);
  const { app, w, errors } = await launch('test');
  await expect(w.getByTestId('banner-ut')).toHaveAttribute('data-status', 'open');
  await expect(w.getByTestId('testout-ut')).toHaveText('Test out');
  await status(w, 'ut-l1').toHaveAttribute('data-status', 'current');
  await status(w, 'ut-test').toBeDisabled();
  await w.waitForTimeout(1200); await w.screenshot({ path: 'test-results/t78-path.png' });

  // Miss one of three first time: 2 of 3 is under the mark of 3.
  await w.getByTestId('testout-ut').click();
  await play(w, [false, true, true]);
  await expect(w.getByTestId('done')).toHaveText('Not quite there yet');
  const note = w.getByTestId('test-note');
  await expect(note).toHaveAttribute('data-passed', 'false');
  await expect(note).toContainText('You need 3 of 3 right the first time to count this whole unit as done');
  await expect(note).toContainText('Nothing is lost');
  await expect(w.getByTestId('stars')).toHaveAttribute('data-count', '0');
  await expect(w.getByTestId('again')).toHaveAttribute('data-primary', 'true');
  await w.getByTestId('finish').click(); await w.getByTestId('screen-path').waitFor();
  await status(w, 'ut-l1').toHaveAttribute('data-status', 'current');      // nothing changed on the path
  await status(w, 'ut-test').toBeDisabled();
  await expect(w.getByTestId('banner-ut')).toHaveAttribute('data-status', 'open');
  await expect(w.getByTestId('path-count')).toContainText('0 of 3 lessons done');
  await expect(w.getByTestId('testout-ut')).toBeVisible();                 // and you can try again

  // Try again, all three right the first time.
  await w.getByTestId('testout-ut').click();
  await play(w, [true, true, true]);
  await expect(w.getByTestId('done')).toHaveText('Test passed!');
  await expect(w.getByTestId('test-note')).toHaveAttribute('data-passed', 'true');
  await expect(w.getByTestId('test-note')).toContainText('The whole unit counts as done');
  await expect(w.getByTestId('stars')).toHaveAttribute('data-count', '3');
  await expect(w.locator('[data-testid=signal-burst]')).toHaveCount(1);
  await w.waitForTimeout(1800); await w.screenshot({ path: 'test-results/t78-passed.png' });
  await w.getByTestId('finish').click(); await w.getByTestId('screen-path').waitFor();
  await expect(w.getByTestId('banner-ut')).toHaveAttribute('data-status', 'done');
  for (const id of ['ut-l1', 'ut-test', 'ut-l3']) {
    await status(w, id).toHaveAttribute('data-status', 'done');
    await expect(w.getByTestId(`stars-${id}`)).toHaveAttribute('data-count', '1');   // a skipped lesson gets 1 star
  }
  await expect(w.getByTestId('path-count')).toContainText('3 of 3 lessons done');
  await expect(w.getByTestId('testout-ut')).toHaveCount(0);                // a done unit has no Test out
  expect(errors).toEqual([]);
  await app.close();
});

test('on the real path every unit has a Test out button; one opens a ten-question quiz, and leaving it loses nothing', async () => {
  test.setTimeout(120_000);
  const { app, w, errors } = await launch('');
  await expect(w.locator('[data-testid^=testout-]')).toHaveCount(10);
  // Narrow window: the button fits (nothing sideways).
  await app.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows()[0].setContentSize(360, 640); });
  await w.waitForTimeout(300);
  expect(await sideways(w)).toBe(0);
  const b = (await w.getByTestId('testout-unit01').boundingBox())!, vw = await w.evaluate(() => document.documentElement.clientWidth);
  expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.width).toBeLessThanOrEqual(vw);
  await w.getByTestId('testout-unit03').click();
  await expect(w.getByTestId('prompt')).toBeVisible();
  await expect(w.getByTestId('learn-card')).toHaveCount(0);                 // no hints: only questions
  await expect(w.getByTestId('lesson-count')).toHaveAttribute('aria-label', 'Question 1 of 10');
  await w.getByTestId('quit').click(); await w.getByTestId('screen-path').waitFor();
  await expect(w.getByTestId('path-count')).toContainText('0 of ');
  await expect(w.getByTestId('banner-unit03')).toHaveAttribute('data-status', 'locked');
  expect(errors).toEqual([]);
  await app.close();
});
