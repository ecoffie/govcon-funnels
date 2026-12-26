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

  it('no page says we helped thousands of businesses or contractors', () => {
    expect(matching(/(helped|helping|working with) thousands of/i)).toEqual([]);
  });

  it('no page says we taught thousands of businesses', () => {
    // The 2025 count is community members, not students.
    expect(matching(/(teaching|taught|trained) thousands of/i)).toEqual([]);
  });

  it('the Pipeline CRM page gives no unconfirmed CRM prices', () => {
    // Salesforce's own page listed Starter Suite at $25 per user a month on 2026-12-26.
    // Pipedrive's page could not be read, so no Pipedrive price is given.
    const page = read(path.join('app', 'features', 'pipeline-crm', 'page.tsx'));
    const row = page.split('\n').find((l) => l.includes("feature: 'Price per month'")) ?? '';
    expect(row.match(/\$\d+/g)).toEqual(['$25', '$149']);
  });

  it('the Pipeline CRM page does not say Pro includes 3 users', () => {
    // The number and its label sit on separate lines at the top of the page.
    const page = read(path.join('app', 'features', 'pipeline-crm', 'page.tsx'));
    expect(page).not.toMatch(/>3<\/div>\s*<div[^>]*>Users included/i);
    expect(page).toMatch(/>1<\/div>\s*<div[^>]*>User on Pro/);
  });

  it('no page gives the old Mindy Team price or plan limits', () => {
    // Team is $249 for 2 users up to $599 for 5. Pro is 1 user (Eric, 2026-12-26).
    // /pricing and /mi-free redirect, so nobody sees them.
    const redirected = [path.join('app', 'pricing', 'page.tsx'), path.join('app', 'mi-free', 'page.tsx')];
    const old = matching(/\$499\b|highPrice: '499'|includes 3 users|includes unlimited users/);
    expect(old.filter((f) => !redirected.includes(f))).toEqual([]);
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
