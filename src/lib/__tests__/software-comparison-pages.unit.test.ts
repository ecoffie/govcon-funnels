import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';

/**
 * The software comparison pages sell Mindy. In December 2026 they still called the product
 * "GovCon Giants", promised unlimited seats on a one-user plan, showed the old $499 Team price,
 * and sent "pricing" clicks to /pricing, which redirects to the coaching page.
 * Customer quotes are excluded: their wording belongs to the customer.
 */
const APP = path.resolve(__dirname, '../../app');
const slugs = readdirSync(path.join(APP, 'compare'));
const PAGES = [
  ...slugs.map((s) => `compare/${s}`),
  'best-government-contracting-software',
];

const source = (page: string) =>
  readFileSync(path.join(APP, page, 'page.tsx'), 'utf8')
    .replace(/const testimonials = \[[\s\S]*?\n\];/, '');

describe('software comparison pages', () => {
  it.each(PAGES)('/%s is in the sitemap', async (page) => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toContain(`https://govcongiants.com/${page}`);
  });

  it.each(PAGES)('/%s states current Mindy plan facts', (page) => {
    const src = source(page);
    expect(src).not.toMatch(/unlimited (seats|team members)/i);
    expect(src).not.toContain('$499<');
    expect(src).not.toMatch(/'\$0 ?- ?\$499\/mo'/);
    expect(src).not.toMatch(/3,500\+|317K\+|7,700\+/);
  });

  it.each(PAGES)('/%s sends pricing clicks to Mindy pricing, not the coaching page', (page) => {
    expect(source(page)).not.toContain('href="/pricing"');
  });

  it.each(slugs)('/compare/%s names Mindy as the product', (slug) => {
    const src = source(`compare/${slug}`);
    expect(src).toMatch(/title: 'Mindy vs /);
    expect(src).not.toContain('GovCon Giants');
  });

  it('the ranking page names Mindy and says who makes it', () => {
    const src = source('best-government-contracting-software');
    expect(src).toContain("name: 'Mindy (by GovCon Giants)'");
    expect(src).toContain('is made by GovCon Giants');
    expect(src).not.toContain('sweetspot.io');
  });
});
