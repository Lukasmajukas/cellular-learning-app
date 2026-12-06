import { _electron as electron, test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
// Plays real unit 6 lesson 3 ("Rooftops and small cells") and checks that every picture in it really loads,
// each with a credit line. Includes the two small-cell photos added in T35 (small-cell-pole-04 and -05).
// Units 1 to 5 and unit 6 lessons 1 and 2 are marked done in a made-up save file, so only this lesson is played.
const BEFORE = ['unit01', 'unit02', 'unit03', 'unit04', 'unit05'].flatMap(u => ['l1', 'l2', 'l3', 'l4', 'check'].map(l => `${u}-${l}`))
  .concat(['unit06-l1', 'unit06-l2']);

test('real unit 6 lesson 3 plays to the end and all its pictures load, including the two new small-cell photos', async () => {
  test.setTimeout(240_000);
  const dir = mkdtempSync(join(tmpdir(), 'cell-e2e-'));
  const progress: Record<string, number> = {};
  for (const id of BEFORE) progress[id] = 3;
  writeFileSync(join(dir, 'save.json'), JSON.stringify({ version: 1, progress }));
  const app = await electron.launch({ args: ['.', '--no-sandbox'], env: { ...process.env, CELL_SAMPLE_PATH: '', CELL_DATA_DIR: dir } });
  const w: Page = await app.firstWindow();
  const errors: string[] = [];
  w.on('pageerror', e => errors.push(String(e)));

  await expect(w.getByTestId('lesson-unit06-l3')).toBeEnabled();
  await w.getByTestId('lesson-unit06-l3').scrollIntoViewIfNeeded();
  await w.getByTestId('lesson-unit06-l3').click();

  const pictures = new Map<string, number>(); // picture file name -> width in pixels once loaded
  const done = w.getByTestId('done'), next = w.getByTestId('next'), learn = w.getByTestId('learn-ok');
  const choice = w.locator('[data-testid^=choice-]:not([disabled])'), left = w.locator('[data-testid^=match-left-]');
  let ended = false;
  for (let step = 0; step < 120 && !ended; step++) {
    await done.or(next).or(learn).or(choice).or(left).first().waitFor();
    if (await done.isVisible()) { ended = true; break; }
    if (await next.isVisible()) { await next.click({ timeout: 3000 }).catch(() => {}); await w.waitForTimeout(250); continue; }
    if (await learn.isVisible()) { await learn.click({ timeout: 3000 }).catch(() => {}); await w.waitForTimeout(250); continue; }
    if (await left.count()) {
      const n = await left.count();
      for (let i = 0; i < n; i++) { await w.getByTestId(`match-left-${i}`).click(); await w.getByTestId(`match-right-${i}`).click(); }
      await w.getByTestId('check').click(); continue;
    }
    if (await choice.count()) {
      const photo = w.getByTestId('photo');
      if (await photo.count()) {
        const img = photo.locator('img');
        await expect(img).toBeVisible();
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
        const file = (await img.getAttribute('src'))!.split('/').pop()!;
        pictures.set(file, await img.evaluate((el: HTMLImageElement) => el.naturalWidth));
        expect((await w.getByTestId('photo-credit').innerText()).trim()).not.toBe('');
      }
      await choice.first().click(); continue;
    }
  }
  expect(ended).toBe(true);
  const files = [...pictures.keys()].join(' ');
  expect(files).toContain('small-cell-pole-04');
  expect(files).toContain('small-cell-pole-05');
  expect(errors).toEqual([]);
  await app.close();
});
