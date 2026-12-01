import { _electron as electron, test, expect, type Page } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// T75: the progress bar's tip is round and bulges OUTWARD, like the end of a pill, at every value, in Night and Day.
// Before, the cover that slides off the bar had rounded left corners, so its round end bit a dark dent into the fill's tip
// (and near full it looked like a dark blob stuck on the end). The test takes a real picture of the example bar on the
// blocks page and looks at the pixels: for the rows from the top of the bar to the middle, the lit part must reach further
// right the nearer the row is to the middle (round out), and the middle row must reach clearly further than the top and
// bottom rows. A dent makes the middle row reach LESS far than the top and bottom rows, so it fails.
const launch = async (look: 'night' | 'day') => {
  const dir = mkdtempSync(join(tmpdir(), 'cell-e2e-'));
  writeFileSync(join(dir, 'save.json'), JSON.stringify({ version: 1, progress: {}, reviews: {}, seenChanges: [],
    settings: { sounds: false, reduceMotion: false, showFps: false, dailyGoal: 1, look } }));
  const app = await electron.launch({ args: ['.', '--no-sandbox'], env: { ...process.env, CELL_SAMPLE_PATH: '1', CELL_DATA_DIR: dir } });
  const w = await app.firstWindow();
  await w.evaluate(() => { location.hash = '#blocks'; location.reload(); });
  await w.getByTestId('blocks').waitFor();
  return { app, w };
};

// For every row of the bar: how far right the lit (fill-coloured) part reaches, in pixels from the bar's left edge.
// Reads the real screenshot, so what is measured is what is drawn.
async function reach(w: Page, testId: string) {
  const bar = w.getByTestId(testId);
  await bar.scrollIntoViewIfNeeded();
  const png = (await bar.screenshot({ scale: 'css', animations: 'disabled' })).toString('base64');
  return w.evaluate(async png => {
    const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const g = cv.getContext('2d')!; g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, cv.width, cv.height).data;
    const probe = document.createElement('div'); probe.style.background = 'var(--track)'; document.body.append(probe);
    const [tr, tg, tb] = getComputedStyle(probe).backgroundColor.match(/\d+/g)!.map(Number); probe.remove();
    // The pixel at the very corner is outside the bar's round end: that is the card behind it. A pixel is "lit" (fill) when
    // it is neither the track colour nor the card colour. From inside the fill (past the left round end) each row is
    // scanned right until the first pixel that is not lit; that is how far the fill reaches in that row.
    const px = (x: number, y: number) => { const i = (y * cv.width + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    const far = (a: number[], b: number[]) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 60;
    const card = px(0, 0), track = [tr, tg, tb];
    const rows: number[] = [];
    for (let y = 0; y < cv.height; y++) {
      let x = Math.ceil(cv.height);
      while (x < cv.width && far(px(x, y), track) && far(px(x, y), card)) x++;
      rows.push(x);
    }
    return { rows, width: cv.width, height: cv.height };
  }, png);
}

// The tip is round out: from the second row down to the middle the reach grows (or stays), then it shrinks (or stays) to the
// second-to-last row, and the middle reaches at least 1 px further than those rows (a half circle 10 px tall gives about 1.4
// px there). The very top and bottom rows are left out: the bar sits at a fraction of a pixel, so they are half card colour.
function expectRoundTip(r: { rows: number[]; height: number }, what: string) {
  const { rows, height: h } = r, mid = Math.floor(h / 2), tip = Math.max(rows[mid - 1], rows[mid]);
  const up = rows.slice(1, mid + 1), down = rows.slice(mid - 1, h - 1);
  const msg = `${what}: reach per row = ${rows.join(' ')}`;
  expect(up.every((v, i) => i === 0 || v >= up[i - 1] - 0.5), msg).toBe(true);
  expect(down.every((v, i) => i === 0 || v <= down[i - 1] + 0.5), msg).toBe(true);
  expect(tip - rows[1], msg).toBeGreaterThanOrEqual(1);
  expect(tip - rows[h - 2], msg).toBeGreaterThanOrEqual(1);
  return tip;
}

for (const look of ['night', 'day'] as const) {
  test(`the progress bar's tip is round and bulges outward at 8%, 33%, 67%, 92% and full (${look})`, async () => {
    const { app, w } = await launch(look);
    expect(await w.evaluate(() => document.documentElement.dataset.look)).toBe(look);
    const more = w.getByTestId('block-progress-more'), bar = w.getByTestId('block-progress');
    // The example bar starts at 42% and steps +25% each press: 67, 92, 100, then back to 8, 33.
    const seen: string[] = [];
    for (const [want, full] of [['42', false], ['67', false], ['92', false], ['100', true], ['8', false], ['33', false]] as const) {
      if (want !== '42') await more.click();
      await expect(bar).toHaveAttribute('data-value', want);
      await w.waitForTimeout(1200); // the spring has settled
      const r = await reach(w, 'block-progress');
      seen.push(`${want}%: ${r.rows.join(' ')}`);
      if (full) {
        // Full means full: every row reaches the end of the track (the bar's own round end trims the corners), no blob.
        expect(expectRoundTip(r, '100%'), `100%: ${r.rows.join(' ')}`).toBeGreaterThanOrEqual(r.width - 1);
      } else {
        const tip = expectRoundTip(r, `${want}%`);
        // And the tip really is at the value (within a couple of pixels), so nothing was clipped or pushed.
        expect(Math.abs(tip - (r.width * Number(want)) / 100), `${want}%: ${r.rows.join(' ')}`).toBeLessThanOrEqual(2.5);
      }
    }
    console.log(`  ${look}: ${seen.join(' | ')}`);
    await bar.screenshot({ path: `test-results/t75-tip-${look}.png` });
    await app.close();
  });
}
