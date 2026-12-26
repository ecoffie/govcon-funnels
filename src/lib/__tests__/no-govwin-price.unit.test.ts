import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The site gave several conflicting GovWin prices, from $6,000 to $119,000 a year, and none was
 * confirmed. Pages say "Contact Deltek" and make no savings claim that depends on a GovWin price.
 * (Eric, December 2026.)
 */
const APP = path.resolve(__dirname, '../../app');
const files = readdirSync(APP, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'));
const read = (f: string) => readFileSync(path.join(APP, f), 'utf8');
const covering = files.filter((f) => /govwin|deltek/i.test(read(f)));

/** Remove Mindy's own prices and any amount labelled as another tool's. */
const withoutOtherPrices = (line: string) =>
  line
    .replace(/\$(0|149|249|499|1,788)(?![\d,.K])/g, '')
    .replace(/(govtribe|samGov): '[^']*'/g, '');

describe('GovWin prices', () => {
  it('scans the pages that mention GovWin', () => {
    expect(covering).toContain(path.join('migration', 'govwin', 'page.tsx'));
    expect(covering.length).toBeGreaterThan(15);
  });

  it.each(covering)('%s gives no GovWin price', (file) => {
    const src = read(file);
    const priced = src
      .split('\n')
      .filter((l) => /govwin|deltek/i.test(l) && /\$\d/.test(withoutOtherPrices(l)));
    expect(priced).toEqual([]);
    expect(src).not.toMatch(/\$(12|13|25)K|119K|119,000|\$25,000\/year|\$23K|\$6,000\+/);
    expect(src).not.toMatch(/\d+% (less|savings|of the cost)|fraction of the (cost|price)/i);
  });

  it('table rows that split the name and the price are covered too', () => {
    // /partners kept "$200+" because the GovWin label sat in the header, on another line.
    for (const f of files.filter((x) => /Price per user/.test(read(x)))) {
      const src = read(f);
      const row = src.slice(src.indexOf('Price per user')).split(/<\/tr>|\n\];/)[0];
      const others = (row.match(/\$\d[\d,]*/g) ?? []).filter((p) => p !== '$149');
      expect([f, others.filter((p) => p !== '$1,900')]).toEqual([f, []]);
    }
  });

  it.each(['compare/deltek', 'migration/govwin'])('/%s shows only Mindy prices', (page) => {
    const prices = read(path.join(page, 'page.tsx')).match(/\$\d[\d,]*/g) ?? [];
    const mindy = ['$0', '$149', '$249', '$499'];
    expect(prices.filter((p) => !mindy.includes(p))).toEqual([]);
  });
});
