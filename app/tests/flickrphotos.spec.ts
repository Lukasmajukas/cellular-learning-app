import { _electron as electron, test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
// Plays the three real lessons that got questions for the four Flickr photos (T35, Dec 10):
// unit 6 lesson 1 (two lattice photos and a tap), unit 6 lesson 3 (a small-cell close-up) and unit 7 lesson 2
// (a tap on the radio-wave sign, and a picture question). Checks each new question really shows, its picture loads
// with a credit line, and that tapping the right spot on the two tap questions is marked right (a green dot).
const UNITS_1_5 = ['unit01', 'unit02', 'unit03', 'unit04', 'unit05'].flatMap(u => ['l1', 'l2', 'l3', 'l4', 'check'].map(l => `${u}-${l}`));

// Where to tap, as fractions of the picture, for each tap question (the middle of the question's target box).
const TAPS: Record<string, [number, number]> = {
  'Tap the lattice tower.': [0.66, 0.625],
  'This small cell has a sign with a radio-wave symbol on its pole.': [0.455, 0.885],
};

async function launch(done: string[]) {
  const dir = mkdtempSync(join(tmpdir(), 'cell-e2e-'));
  const progress: Record<string, number> = {};
  for (const id of done) progress[id] = 3;
  writeFileSync(join(dir, 'save.json'), JSON.stringify({ version: 1, progress }));
  const app = await electron.launch({ args: ['.', '--no-sandbox'], env: { ...process.env, CELL_SAMPLE_PATH: '', CELL_DATA_DIR: dir } });
  const w = await app.firstWindow();
  const errors: string[] = [];
  w.on('pageerror', e => errors.push(String(e)));
  return { app, w, errors };
}

// Plays a lesson to its end. Returns each question's prompt -> the picture file it showed (if any), and how each tap went.
async function play(w: Page, id: string) {
  await expect(w.getByTestId(`lesson-${id}`)).toBeEnabled();
  await w.getByTestId(`lesson-${id}`).scrollIntoViewIfNeeded();
  await w.getByTestId(`lesson-${id}`).click();
  const shown = new Map<string, string>(), taps = new Map<string, string>();
  const done = w.getByTestId('done'), next = w.getByTestId('next'), learn = w.getByTestId('learn-ok');
  const choice = w.locator('[data-testid^=choice-]:not([disabled])'), left = w.locator('[data-testid^=match-left-]');
  const tapPhoto = w.locator('[data-testid=photo][role=button]');
  const prompt = w.getByTestId('prompt');
  for (let step = 0; step < 150; step++) {
    await done.or(next).or(learn).or(choice).or(left).or(tapPhoto).first().waitFor();
    if (await done.isVisible()) return { shown, taps };
    if (await next.isVisible()) { await next.click({ timeout: 3000 }).catch(() => {}); await w.waitForTimeout(250); continue; }
    if (await learn.isVisible()) { await learn.click({ timeout: 3000 }).catch(() => {}); await w.waitForTimeout(250); continue; }
    if (await left.count()) {
      const n = await left.count();
      for (let i = 0; i < n; i++) { await w.getByTestId(`match-left-${i}`).click(); await w.getByTestId(`match-right-${i}`).click(); }
      await w.getByTestId('check').click(); continue;
    }
    const text = (await prompt.innerText()).trim();
    const photo = w.getByTestId('photo');
    if (await photo.count()) {
      const img = photo.locator('img');
      await expect(img).toBeVisible();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
      shown.set(text, (await img.getAttribute('src'))!.split('/').pop()!);
      expect((await w.getByTestId('photo-credit').innerText()).trim()).not.toBe('');
    }
    if (await tapPhoto.count()) {
      const key = Object.keys(TAPS).find(k => text.startsWith(k));
      const box = (await photo.boundingBox())!;
      const [fx, fy] = key ? TAPS[key] : [0.5, 0.5];
      await w.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
      await expect(w.getByTestId('tap-dot')).toBeVisible();
      taps.set(text, (await w.getByTestId('tap-dot').getAttribute('data-ok'))!);
      continue;
    }
    if (await choice.count()) { await choice.first().click(); continue; }
  }
  throw new Error('lesson never ended');
}

test('unit 6 lesson 1: the two real lattice photos and the lattice tap show, load and mark a right tap', async () => {
  test.setTimeout(240_000);
  const { app, w, errors } = await launch(UNITS_1_5);
  const { shown, taps } = await play(w, 'unit06-l1');
  const files = [...shown.entries()];
  expect(files.some(([p, f]) => p.startsWith('What type of tower is in this photo?') && f.startsWith('site-lattice-01'))).toBe(true);
  expect(files.some(([p, f]) => p.startsWith('What type of towers are these two?') && f.startsWith('site-lattice-02'))).toBe(true);
  expect(taps.get([...taps.keys()].find(k => k.startsWith('Tap the lattice tower.'))!)).toBe('true');
  expect(errors).toEqual([]);
  await app.close();
});

test('unit 6 lesson 3: the new small-cell close-up shows and loads', async () => {
  test.setTimeout(240_000);
  const { app, w, errors } = await launch(UNITS_1_5.concat(['unit06-l1', 'unit06-l2']));
  const { shown } = await play(w, 'unit06-l3');
  expect([...shown.entries()].some(([p, f]) => p.startsWith('Which site type is fitted to the top of this street pole?') && f.startsWith('small-cell-pole-07'))).toBe(true);
  expect(errors).toEqual([]);
  await app.close();
});

test('unit 7 lesson 2: the radio-wave sign tap and its picture question show, load and mark a right tap', async () => {
  test.setTimeout(240_000);
  const earlier = UNITS_1_5.concat(['unit06-l1', 'unit06-l2', 'unit06-l3', 'unit06-l4', 'unit06-check', 'unit07-l1']);
  const { app, w, errors } = await launch(earlier);
  const { shown, taps } = await play(w, 'unit07-l2');
  expect([...shown.entries()].some(([p, f]) => p.startsWith('What is the small blue sign on this pole for?') && f.startsWith('small-cell-pole-06'))).toBe(true);
  const key = [...taps.keys()].find(k => k.startsWith('This small cell has a sign with a radio-wave symbol'))!;
  expect(taps.get(key)).toBe('true');
  expect(errors).toEqual([]);
  await app.close();
});
