import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Three claims came off the site in December 2026 because nothing supported them (Eric, 2026-12-26).
 * GovTribe's own pricing page listed $1,900 a year for one seat on 2026-12-25, not $1,350.
 */
const SRC = path.resolve(__dirname, '../..');
const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter(
  (f) => /\.tsx?$/.test(f) && !f.includes('__tests__'),
);
const read = (f: string) => readFileSync(path.join(SRC, f), 'utf8');
const matching = (re: RegExp, only: RegExp = /./) =>
  files.filter((f) => only.test(read(f)) && re.test(read(f)));

describe('unsupported claims stay off the site', () => {
  it('no page says thousands of small businesses joined', () => {
    expect(matching(/join thousands of small businesses/i)).toEqual([]);
  });

  it('no page says thousands of contractors learned to win', () => {
    // A member count supports a community line, not a claim about results.
    expect(matching(/thousands of contractors who have learned to win/i)).toEqual([]);
  });

  it('no page gives the old GovTribe prices', () => {
    expect(matching(/\$1,350|\$112\b|\$333\/|\$99\+/, /govtribe/i)).toEqual([]);
  });

  it('no page gives a Bloomberg Government price', () => {
    expect(matching(/\$7,500|\$14,000|\$625|\$1,167|\$10K\/year/, /bloomberg/i)).toEqual([]);
    // "$50M" on that page is a company size, not a price.
    const page = read(path.join('app', 'compare', 'bloomberg-government', 'page.tsx'));
    const prices = page.match(/\$\d[\d,]*(?![\d,]*M\b)/g) ?? [];
    expect(prices.filter((p) => !['$0', '$149', '$249'].includes(p))).toEqual([]);
  });
});
