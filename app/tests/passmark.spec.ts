import { _electron as electron, test, expect, type Page } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SAMPLE } from '../src/lesson';
import { sideways } from './helpers';

// T77: a pass mark for tests, tried in the real app. A checkpoint or the final exam needs about 7 of 10 right the first time
// to open what comes next; an ordinary lesson always opens the next one. The tiny test path (CELL_SAMPLE_PATH=test) has an
// ordinary lesson, a test lesson (3 questions: it needs all 3) and an ordinary lesson after it.
const launch = async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cell-e2e-'));
  writeFileSync(join(dir, 'save.json'), JSON.stringify({ version: 1, progress: {},
    settings: { sounds: false, reduceMotion: false, showFps: false, dailyGoal: 2, look: 'night' } }));
  const app = await electron.launch({ args: ['.', '--no-sandbox'], env: { ...process.env, CELL_SAMPLE_PATH: 'test', CELL_DATA_DIR: dir } });
  const w = await app.firstWindow(); await w.getByTestId('path-count').waitFor();
  const errors: string[] = []; w.on('pageerror', e => errors.push(String(e)));
  return { app, w, errors };
};
// Answers the question on screen from the sample lesson's answer key, then goes on.
const answer = async (w: Page, ok: boolean) => {
  await w.locator('[data-testid^=choice-]:not([disabled])').first().waitFor();
  const prompt = await w.getByTestId('prompt').textContent(), q = SAMPLE.find(x => x.prompt === prompt)!;
  await w.getByTestId(`choice-${ok ? q.answer : q.choices.findIndex((_, k) => k !== q.answer)}`).click();
  await w.getByTestId('next').click(); await w.getByTestId('verdict').waitFor({ state: 'detached' });
};
// Plays a whole lesson: `rightFirst` says whether each of the three first-time answers is right; a miss comes back once, and
// the comeback is answered right.
const play = async (w: Page, rightFirst: boolean[]) => {
  for (const ok of rightFirst) await answer(w, ok);
  for (const ok of rightFirst) if (!ok) await answer(w, true);
  await w.getByTestId('done').waitFor();
};
const open = (w: Page, id: string) => w.getByTestId(`lesson-${id}`).click();
const status = (w: Page, id: string) => expect(w.getByTestId(`lesson-${id}`));

test('an ordinary lesson always opens the next one, even with nothing right the first time', async () => {
  const { app, w, errors } = await launch();
  await open(w, 'ut-l1');
  await play(w, [false, false, false]);
  await expect(w.getByTestId('done')).toHaveText('Lesson complete!');
  await expect(w.getByTestId('test-note')).toHaveCount(0);                        // no pass mark on an ordinary lesson
  await expect(w.getByTestId('stars')).toHaveAttribute('data-count', '1');
  await expect(w.getByTestId('finish')).toHaveAttribute('data-primary', 'true');
  await w.getByTestId('finish').click(); await w.getByTestId('screen-path').waitFor();
  await status(w, 'ut-l1').toHaveAttribute('data-status', 'done');
  await status(w, 'ut-test').toBeEnabled();
  expect(errors).toEqual([]);
  await app.close();
});

test('a test that misses the mark says so kindly, keeps the next lesson closed, and "Try again" is the main button; passing it opens the next lesson', async () => {
  test.setTimeout(120_000);
  const { app, w, errors } = await launch();
  await open(w, 'ut-l1'); await play(w, [true, true, true]); await w.getByTestId('finish').click(); await w.getByTestId('screen-path').waitFor();
  await status(w, 'ut-test').toBeEnabled();

  // Miss one of three first time (and fix it on its comeback): 2 of 3 is under the mark of 3.
  await open(w, 'ut-test'); await play(w, [false, true, true]);
  await expect(w.getByTestId('done')).toHaveText('Not quite there yet');
  const note = w.getByTestId('test-note');
  await expect(note).toHaveAttribute('data-passed', 'false');
  await expect(note).toContainText('You need 3 of 3 right the first time to open what comes next');
  await expect(note).toContainText('You got 2');
  await expect(note).toContainText('Nothing is lost');
  await expect(w.getByTestId('first-time')).toContainText('2 of 3 right the first time');
  await expect(w.getByTestId('stars')).toHaveAttribute('data-count', '0');        // no stars for a test you didn't pass
  await expect(w.locator('[data-star-fill]')).toHaveCount(0);
  await expect(w.locator('[data-testid=signal-burst]')).toHaveCount(0);           // no celebration
  await expect(w.getByTestId('again')).toHaveText('Try again');
  await expect(w.getByTestId('again')).toHaveAttribute('data-primary', 'true');       // the main button now
  await expect(w.getByTestId('finish')).toHaveText('Back to the path');
  await expect(w.getByTestId('finish')).not.toHaveAttribute('data-primary', 'true');  // ... and this is the quiet one
  await expect(w.getByTestId('done-head').locator('svg')).toHaveCount(0);            // no green tick up top: the test isn't finished
  await w.waitForTimeout(1800); await w.screenshot({ path: 'test-results/t77-missed.png' });
  // On the smallest windows the words wrap and the screen may scroll up and down, but never sideways, and both buttons stay whole.
  for (const [W, H] of [[360, 560], [360, 640]] as const) {
    await app.evaluate(({ BrowserWindow }, s) => { BrowserWindow.getAllWindows()[0].setContentSize(s.W, s.H); }, { W, H });
    await w.waitForTimeout(300);
    expect(await sideways(w), `${W} x ${H}`).toBe(0);
    const vw = await w.evaluate(() => document.documentElement.clientWidth);
    for (const id of ['test-note', 'again', 'finish']) {
      const b = (await w.getByTestId(id).boundingBox())!;
      expect(b.x, `${id} at ${W} x ${H}`).toBeGreaterThanOrEqual(0); expect(b.x + b.width, `${id} at ${W} x ${H}`).toBeLessThanOrEqual(vw);
    }
    const doc = await w.evaluate(() => ({ h: document.documentElement.scrollHeight, w: innerHeight }));
    console.log(`  missed test at ${W} x ${H}: page ${doc.h} px tall in a ${doc.w} px window`);
    await w.screenshot({ path: `test-results/t77-missed-${W}x${H}.png` });
  }
  await app.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows()[0].setContentSize(480, 780); });

  // Back to the path: the test is not finished and the lesson after it stays closed.
  await w.getByTestId('finish').click(); await w.getByTestId('screen-path').waitFor();
  await status(w, 'ut-test').toHaveAttribute('data-status', 'current');
  await status(w, 'ut-l3').toBeDisabled();

  // Try again with Enter (the main button) and get all three right first time.
  await open(w, 'ut-test'); await play(w, [false, true, true]);
  await w.keyboard.press('Enter');                                               // "Try again": the lesson starts over
  await expect(w.getByTestId('prompt')).toBeVisible();
  await play(w, [true, true, true]);
  await expect(w.getByTestId('done')).toHaveText('Test passed!');
  await expect(w.getByTestId('test-note')).toHaveAttribute('data-passed', 'true');
  await expect(w.getByTestId('test-note')).toContainText('You needed 3 of 3, and you got 3.');
  await expect(w.getByTestId('stars')).toHaveAttribute('data-count', '3');
  await expect(w.locator('[data-testid=signal-burst]')).toHaveCount(1);
  await expect(w.getByTestId('finish')).toHaveAttribute('data-primary', 'true');      // the usual main button again
  await w.waitForTimeout(1800); await w.screenshot({ path: 'test-results/t77-passed.png' });
  await w.getByTestId('finish').click(); await w.getByTestId('screen-path').waitFor();
  await status(w, 'ut-test').toHaveAttribute('data-status', 'done');
  await status(w, 'ut-l3').toBeEnabled();
  expect(errors).toEqual([]);
  await app.close();
});
