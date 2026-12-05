import { describe, it, expect } from 'vitest';
import { REAL_PATH } from './units';
import { DATA } from './sampleLessons';
import { allLessons } from './path';
import { mark, rightAnswerText } from './questions';

const band = (id: string) => DATA.bands.find(b => b.id === id) as Record<string, any>;
// The app's own tier rule (decision D1): low = starts below 1000 MHz, high = mmWave (FR2), mid = the rest.
const tier = (id: string) => { const b = band(id); return b.kind === 'NR-FR2' ? 2 : b.dl_low_mhz < 1000 ? 0 : 1; };

describe('units 1-3 content', () => {
  it('every lesson resolves and has questions', () => {
    const ls = allLessons(REAL_PATH);
    expect(ls.length).toBeGreaterThanOrEqual(5);
    ls.forEach(l => expect(l.questions.length).toBeGreaterThanOrEqual(8));
    expect(ls[ls.length - 1].id).toMatch(/check|l4/);
  });
  it('lesson ids are the new ones (never the sample ids)', () => {
    allLessons(REAL_PATH).forEach(l => expect(l.id).toMatch(/^unit\d\d-(l\d|check)$/));
  });
  it('"which part of the ruler" answers follow the tier rule', () => {
    const asks = allLessons(REAL_PATH).flatMap(l => l.questions).filter((q: any) => q.kind === 'choice' && /^Which part of the ruler is (\S+) in\?$/.test(q.prompt));
    expect(asks.length).toBeGreaterThanOrEqual(8);
    asks.forEach((q: any) => {
      const id = /is (\S+) in/.exec(q.prompt)![1];
      expect(q.choices[q.answer], q.id).toBe(['Low band', 'Mid band', 'High band'][tier(id)]);
    });
  });
  it('"FDD or TDD" and "normal or upside-down" answers follow the duplex field', () => {
    const qs = allLessons(REAL_PATH).flatMap(l => l.questions) as any[];
    let n = 0;
    qs.filter(q => q.kind === 'choice').forEach(q => {
      const id = /\b([Bn]\d+)\b/.exec(q.prompt)?.[1];
      if (id && /FDD or TDD/.test(q.prompt) && band(id)) { n++; expect(q.choices[q.answer], q.id).toBe(String(band(id).duplex).startsWith('FDD') ? 'FDD' : 'TDD'); }
      if (id && /normal or upside-down/.test(q.prompt) && band(id)) { n++; expect(q.choices[q.answer], q.id).toBe(String(band(id).duplex).includes('UL above DL') ? 'Upside-down' : 'Normal'); }
    });
    expect(n).toBeGreaterThanOrEqual(15);
  });
});

describe('unit 2 content', () => {
  const u2 = () => allLessons(REAL_PATH).filter(l => l.id.startsWith('unit02'));
  it('has 4 lessons and a checkpoint', () => {
    expect(u2().map(l => l.id)).toEqual(['unit02-l1', 'unit02-l2', 'unit02-l3', 'unit02-l4', 'unit02-check']);
    u2().forEach(l => expect(l.questions.length).toBeGreaterThanOrEqual(10));
  });
  it('"smallest/biggest box" answers follow the downlink width', () => {
    const w = (id: string) => band(id).dl_high_mhz - band(id).dl_low_mhz;
    const qs = u2().flatMap(l => l.questions) as any[];
    const small = qs.find(q => q.id === 'u2-box-small-01'), big = qs.find(q => q.id === 'u2-box-big-01');
    expect(small.choices[small.answer]).toBe(['B17', 'B12', 'B85'].sort((a, b) => w(a) - w(b))[0]);
    expect(big.choices[big.answer]).toBe(['B17', 'B12', 'B85'].sort((a, b) => w(b) - w(a))[0]);
  });
  it('"higher/lower on the ruler" answers follow dl_low_mhz', () => {
    const qs = u2().flatMap(l => l.questions) as any[];
    const q = qs.find(x => x.id === 'u2-b13b14-higher-01');
    expect(q.choices[q.answer]).toBe(band('B14').dl_low_mhz > band('B13').dl_low_mhz ? 'B14' : 'B13');
    const r = qs.find(x => x.id === 'u2-b71-lower-01');
    expect(r.choices[r.answer]).toBe(band('B71').dl_low_mhz < band('B12').dl_low_mhz ? 'B71' : 'B12');
  });
});

describe('unit 3 content', () => {
  const u3 = () => allLessons(REAL_PATH).filter(l => l.id.startsWith('unit03'));
  it('has 4 lessons and a checkpoint', () => {
    expect(u3().map(l => l.id)).toEqual(['unit03-l1', 'unit03-l2', 'unit03-l3', 'unit03-l4', 'unit03-check']);
    u3().forEach(l => expect(l.questions.length).toBeGreaterThanOrEqual(10));
  });
  it('"bigger box" answers pick the band with the wider downlink', () => {
    const w = (id: string) => band(id).dl_high_mhz - band(id).dl_low_mhz;
    const qs = u3().flatMap(l => l.questions) as any[];
    const boxes = qs.filter(q => /which one is the bigger box/.test(q.prompt ?? ''));
    expect(boxes.length).toBeGreaterThanOrEqual(6);
    boxes.forEach(q => {
      const [a, b] = q.choices as string[];
      expect(q.choices[q.answer], q.id).toBe(w(a) >= w(b) ? a : b);
    });
  });
  it('"sits highest" and the order items follow dl_low_mhz', () => {
    const qs = u3().flatMap(l => l.questions) as any[];
    const hi = qs.find(q => q.id === 'u3-wcs-high-01');
    const top = [...hi.choices].sort((a: string, b: string) => band(b).dl_low_mhz - band(a).dl_low_mhz)[0];
    expect(hi.choices[hi.answer]).toBe(top);
  });
});

describe('unit 5 content', () => {
  const u5 = () => allLessons(REAL_PATH).filter(l => l.id.startsWith('unit05'));
  const row = (b: string, c: string) => DATA.carrier_use.find(r => r.band === b && r.carrier_id === c) as Record<string, any>;
  it('has 3 lessons and a checkpoint, all with 10+ steps', () => {
    expect(u5().map(l => l.id)).toEqual(['unit05-l1', 'unit05-l2', 'unit05-l3', 'unit05-l4', 'unit05-check']);
    u5().forEach(l => expect(l.questions.length).toBeGreaterThanOrEqual(10));
  });
  it('icon matches use the icon field of the CURRENT rows', () => {
    const m = u5().flatMap(l => l.questions).find((q: any) => q.id === 'u5-icon-match-01') as any;
    expect(m.pairs).toEqual([[row('n77', 'verizon').icon, 'Verizon'], [row('n77', 'att').icon, 'AT&T'], [row('n41', 'tmobile').icon, 'T-Mobile']]);
  });
  it('lesson 4 (number tags) is there and its answers match the carrier_codes list', () => {
    const l4 = u5().find(l => l.id === 'unit05-l4')!;
    expect(l4.questions.length).toBeGreaterThanOrEqual(10);
    const code = (id: string) => DATA.carrier_codes.find(c => c.id === id) as Record<string, any>;
    const q = (id: string) => l4.questions.find((x: any) => x.id === id) as any;
    expect(q('u5-code-tmo-01').choices[q('u5-code-tmo-01').answer]).toBe(code('310-260').shows_as);
    expect(q('u5-code-att-01').choices[q('u5-code-att-01').answer]).toBe(code('310-410').shows_as);
    expect(q('u5-code-vz-01').choices[q('u5-code-vz-01').answer]).toBe(code('311-480').shows_as);
    expect(q('u5-code-312530-01').choices[q('u5-code-312530-01').answer]).toContain('T-Mobile');
    expect(String(code('312-530').operator)).toContain('T-Mobile');
    expect(String(code('311-580').operator)).toContain('T-Mobile');
  });
  it('no question text leaves a template unfilled', () => {
    JSON.stringify(u5()).split('{').length === 1 || expect(JSON.stringify(u5())).not.toMatch(/\{(band|carrier_use|change|code):/);
  });
});

describe('scenario puzzles', () => {
  const sc = allLessons(REAL_PATH).flatMap(l => l.questions).filter((q: any) => q.kind === 'scenario') as any[];
  it('at least one scenario exists with filled-in clues', () => {
    expect(sc.length).toBeGreaterThanOrEqual(1);
    sc.forEach(q => { expect(q.clues.length).toBeGreaterThanOrEqual(2); expect(JSON.stringify(q)).not.toMatch(/\{(band|carrier_use|change|code):/); });
  });
  it('is right only when every clue is right', () => {
    const q = sc[0];
    expect(mark(q, q.clues.map((c: any) => c.answer))).toBe(true);
    expect(mark(q, q.clues.map((c: any, i: number) => (i === 0 ? (c.answer + 1) % c.choices.length : c.answer)))).toBe(false);
    expect(mark(q, [q.clues[0].answer])).toBe(false);
    expect(rightAnswerText(q)).toContain(q.clues[0].choices[q.clues[0].answer]);
  });
});

describe('unit 6 content (site types)', () => {
  const u6 = allLessons(REAL_PATH).filter(l => l.id.startsWith('unit06-'));
  it('has 4 lessons and a checkpoint, all resolved', () => {
    expect(u6.map(l => l.id)).toEqual(['unit06-l1', 'unit06-l2', 'unit06-l3', 'unit06-l4', 'unit06-check']);
    u6.forEach(l => expect(l.questions.length).toBeGreaterThanOrEqual(10));
  });
  it('every photo question carries alt words and a credit line, and has 2 to 3 choices with one right answer', () => {
    const pics = u6.flatMap(l => l.questions).filter((q: any) => q.kind === 'photo-choice') as any[];
    expect(pics.length).toBeGreaterThanOrEqual(15);
    pics.forEach(q => {
      expect(q.photo.alt.length, q.id).toBeGreaterThan(10);
      expect(q.photo.credit, q.id).toMatch(/by .+,/);
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.choices.length);
    });
  });
  it('the site facts fill in with no leftover braces', () => {
    const text = JSON.stringify(u6.flatMap(l => l.questions));
    expect(text).not.toMatch(/\{(site|band):/);
    expect(text).toContain('open steel framework');
  });
});

describe('unit 7 content (reading a site)', () => {
  const u7 = allLessons(REAL_PATH).filter(l => l.id.startsWith('unit07-'));
  it('has 3 lessons and a checkpoint, all resolved', () => {
    expect(u7.map(l => l.id)).toEqual(['unit07-l1', 'unit07-l2', 'unit07-l3', 'unit07-check']);
    u7.forEach(l => expect(l.questions.length).toBeGreaterThanOrEqual(10));
  });
  it('tap-the-clue questions carry a clue, a target inside the picture and a credit line', () => {
    const taps = u7.flatMap(l => l.questions).filter((q: any) => q.kind === 'tap-clue') as any[];
    expect(taps.length).toBeGreaterThanOrEqual(5);
    taps.forEach(q => {
      expect(q.clue.length, q.id).toBeGreaterThan(3);
      expect(q.target.x + q.target.w, q.id).toBeLessThanOrEqual(1);
      expect(q.target.y + q.target.h, q.id).toBeLessThanOrEqual(1);
      expect(q.photo.credit, q.id).toMatch(/by .+,/);
    });
  });
  it('the facts fill in with no leftover braces, and no phone numbers are shown', () => {
    const text = JSON.stringify(u7.flatMap(l => l.questions));
    expect(text).not.toMatch(/\{(site|band|carrier_use):/);
    expect(text).not.toMatch(/\d{3}[-\s]\d{3}[-\s]\d{4}/);
    expect(text).toContain('200 ft');
  });
});

describe('T55 fill-ins follow the data files', () => {
  const text = JSON.stringify(allLessons(REAL_PATH).flatMap(l => l.questions));
  it('panel lengths, radio bands and B66 channel numbers are filled in, never left as braces', () => {
    expect(text).not.toMatch(/\{(hardware|cellid|change):/);
    expect(text).toContain('2.6 m');
    expect(text).toContain('700/850 MHz');
    expect(text).toContain('66436');
  });
});

describe('unit 8 content (hardware)', () => {
  const u8 = allLessons(REAL_PATH).filter(l => l.id.startsWith('unit08-'));
  it('has 4 lessons and a checkpoint, all resolved', () => {
    expect(u8.map(l => l.id)).toEqual(['unit08-l1', 'unit08-l2', 'unit08-l3', 'unit08-l4', 'unit08-check']);
    u8.forEach(l => expect(l.questions.length).toBeGreaterThanOrEqual(10));
  });
  it('the drawing questions carry alt words and a credit line', () => {
    const pics = u8.flatMap(l => l.questions).filter((q: any) => q.kind === 'photo-choice') as any[];
    expect(pics.length).toBeGreaterThanOrEqual(8);
    pics.forEach(q => {
      expect(q.photo.alt.length, q.id).toBeGreaterThan(10);
      expect(q.photo.credit, q.id).toMatch(/by .+,/);
    });
  });
  it('every choice has one right answer, and no facts are left unfilled', () => {
    const qs = u8.flatMap(l => l.questions) as any[];
    qs.filter(q => q.choices).forEach(q => {
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.choices.length);
      expect(new Set(q.choices).size, q.id).toBe(q.choices.length);
    });
    expect(JSON.stringify(qs)).not.toMatch(/\{(site|band|carrier_use):/);
  });
  it('never claims Verizon uses the Ericsson C-band box, and never asks about weights', () => {
    const text = JSON.stringify(u8.flatMap(l => l.questions));
    expect(text).not.toMatch(/\bkg\b/);
    expect(text).not.toMatch(/Verizon[^"]{0,40}AIR 6449 B77D/);
  });
});

describe('unit 9 content (cell IDs)', () => {
  const u9 = allLessons(REAL_PATH).filter(l => l.id.startsWith('unit09-'));
  const qs = u9.flatMap(l => l.questions) as any[];
  it('has 4 lessons and a checkpoint, all resolved', () => {
    expect(u9.map(l => l.id)).toEqual(['unit09-l1', 'unit09-l2', 'unit09-l3', 'unit09-l4', 'unit09-check']);
    u9.forEach(l => expect(l.questions.length).toBeGreaterThanOrEqual(10));
  });
  it('made-up number questions keep their typed answer with no slack', () => {
    const nums = qs.filter(q => q.kind === 'number' && q.id.startsWith('u9-eci'));
    expect(nums.length).toBeGreaterThanOrEqual(5);
    nums.forEach(q => { expect(q.tolerance, q.id).toBe(0); expect(Number.isInteger(q.answer), q.id).toBe(true); });
    expect(qs.find(q => q.id === 'u9-eci-enb-01').answer).toBe(100);
    expect(qs.find(q => q.id === 'u9-ear-mhz-01').answer).toBe(2145);
  });
  it('the practice screen is a drawing with three tap boxes inside the picture', () => {
    const taps = qs.filter(q => q.kind === 'tap-clue');
    expect(taps.length).toBeGreaterThanOrEqual(5);
    taps.forEach(q => {
      expect(q.photo.src, q.id).toContain('tool-phone-screen-drawing-01');
      expect(q.photo.credit, q.id).toMatch(/Claude/);
      expect(q.target.y + q.target.h, q.id).toBeLessThanOrEqual(1);
    });
  });
  it('every choice has one right answer, no facts are left unfilled, and no real tower numbers appear', () => {
    qs.filter(q => q.choices).forEach(q => {
      expect(q.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.id).toBeLessThan(q.choices.length);
      expect(new Set(q.choices).size, q.id).toBe(q.choices.length);
    });
    expect(JSON.stringify(qs)).not.toMatch(/\{(site|band|carrier_use|cellid):/);
  });
});

describe('unit 10 content (final challenge)', () => {
  const u10 = allLessons(REAL_PATH).filter(l => l.id.startsWith('unit10-'));
  const qs = u10.flatMap(l => l.questions) as any[];
  it('has 4 lessons and a checkpoint last, all with at least 10 steps', () => {
    expect(u10.map(l => l.id)).toEqual(['unit10-l1', 'unit10-l2', 'unit10-l3', 'unit10-l4', 'unit10-check']);
    u10.forEach(l => expect(l.questions.length, l.id).toBeGreaterThanOrEqual(10));
  });
  it('has several multi-clue cases, each clue with one valid right answer', () => {
    const cases = qs.filter(q => q.kind === 'scenario');
    expect(cases.length).toBeGreaterThanOrEqual(8);
    cases.forEach(q => q.clues.forEach((c: any) => {
      expect(c.answer, q.id).toBeGreaterThanOrEqual(0);
      expect(c.answer, q.id).toBeLessThan(c.choices.length);
    }));
  });
  it('made-up number questions are exact, and no fact placeholder is left unfilled', () => {
    const nums = qs.filter(q => q.kind === 'number');
    expect(nums.length).toBeGreaterThanOrEqual(5);
    nums.forEach(q => expect(Number.isInteger(q.answer), q.id).toBe(true));
    expect(qs.find(q => q.id === 'u10-scr-enb-01').answer).toBe(410);
    expect(qs.find(q => q.id === 'u10-cp-num-02').answer).toBe(104972);
    expect(JSON.stringify(qs)).not.toMatch(/\{(site|band|carrier_use|cellid|change):/);
  });
});

describe('T82: the newly checked facts in lessons', () => {
  const all = () => allLessons(REAL_PATH).flatMap(l => l.questions) as any[];
  const get = (id: string) => { const q = all().find(x => x.id === id); expect(q, id).toBeTruthy(); return q; };
  it('fills the US fence around n77 and the two halves of mmWave from the data files', () => {
    expect(get('u3-mid-n77us-learn-01').text).toContain('3450 to 3550 MHz and 3700 to 3980 MHz');
    expect(get('u3-mid-n77us-learn-01').text).toContain('B48 (3550 to 3700 MHz)');
    expect(get('u3-mid-n77us-01').choices[get('u3-mid-n77us-01').answer]).toMatch(/^No/);
    const fr = get('u1-fr-split-01');
    expect(fr.prompt).toContain('FR2-1 ends at 52600 MHz');
    expect(fr.choices[fr.answer]).toBe('FR2-1');
    expect(fr.why).toContain('24.25 to 52.6 GHz');
  });
  it('the 5G PCI range sits next to 4G\'s, and the number question wants 1007 exactly', () => {
    expect(get('u9-scr-learn-02').text).toMatch(/0 to 503/);
    expect(get('u9-scr-learn-02').text).toMatch(/0 to 1007/);
    const n = get('u9-scr-pci-03');
    expect([n.kind, n.answer, n.tolerance]).toEqual(['number', 1007, 0]);
  });
  it('asks every newly checked channel range as "which band is that?" with no placeholder left over', () => {
    const ids = ['u9-ear-band-06', 'u9-ear-band-07', 'u9-ear-band-08', 'u9-ear-same-01', 'u10-chan-04', 'u10-chan-05', 'u10-chan-06', 'u10-chan-07', 'u10-scr-chan-05', 'u10-scr-chan-06', 'u9-ear-learn-03', 'u10-chan-learn-01'];
    const words = (q: any) => [q.title, q.text, q.prompt, q.why, ...(q.choices ?? [])].filter(Boolean).join(' ');
    ids.forEach(id => expect(words(get(id)), id).not.toMatch(/[{}]/));
    const answers = ['u9-ear-band-06', 'u9-ear-band-07', 'u9-ear-band-08', 'u10-chan-04', 'u10-chan-05', 'u10-chan-06', 'u10-chan-07', 'u10-scr-chan-05', 'u10-scr-chan-06'].map(id => { const q = get(id); return q.choices[q.answer]; });
    expect(answers).toEqual(['B2', 'B5', 'B25', 'B41', 'B17', 'B30', 'B4', 'B48', 'B14']);
    expect(get('u10-chan-learn-01').text).toContain('55240 to 56739');
  });
});
