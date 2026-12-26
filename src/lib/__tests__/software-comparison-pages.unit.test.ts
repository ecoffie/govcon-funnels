import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';

/**
 * The software comparison pages sell Mindy. In December 2026 they still called the product
 * "GovCon Giants", promised unlimited seats on a one-user plan, showed the old $499 Team price,
 * and sent "pricing" clicks to /pricing, which redirects to the coaching page.
 * Six pages also carried three customer quotes each with no name and no source. They were removed;
 * a quote may only return with a named person who agreed to it.
 */
const APP = path.resolve(__dirname, '../../app');
const slugs = readdirSync(path.join(APP, 'compare'));
const PAGES = [
  ...slugs.map((s) => `compare/${s}`),
  'best-government-contracting-software',
];

const source = (page: string) =>
  readFileSync(path.join(APP, page, 'page.tsx'), 'utf8');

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

  it.each(PAGES)('/%s carries no unsourced customer quotes', (page) => {
    expect(source(page)).not.toMatch(/testimonial|<blockquote|What (Users|Switchers|BD Teams|\w+ Users) Say/i);
  });

  it.each(PAGES)('/%s makes no percentage or multiple claims about a competitor', (page) => {
    // "80% of the features", "2% of the cost" and "10x more data" had nothing behind them.
    expect(source(page)).not.toMatch(/\d+% (of|lower|less|cheaper|fewer|more)\b|\d+x more|fraction of the cost/i);
  });

  it('GovWin has no price on either page that covers it', () => {
    // One page said $6,000+ and the other $12,000 to $119,000. Neither could be confirmed.
    const deltek = source('compare/deltek');
    const prices = deltek.match(/\$\d[\d,]*/g) ?? [];
    expect([...new Set(prices)].sort()).toEqual(['$0', '$149', '$249']); // Mindy's own plans
    expect(deltek).toContain('Our team has used GovWin.');

    const ranking = source('best-government-contracting-software');
    const entry = ranking.slice(ranking.indexOf("name: 'GovWin IQ (Deltek)'"), ranking.indexOf("name: 'GovTribe'"));
    expect(entry).toContain("pricing: 'Contact Deltek'");
    expect(entry).not.toMatch(/\$\d/);
    expect(ranking).not.toContain('119,000');
  });

  it('the ranking page claims use of only the five outside tools the team has used', () => {
    // Confirmed by Eric, December 2026. Add a tool here only after someone on the team has used it.
    const src = source('best-government-contracting-software').replace(/\s+/g, ' ');
    expect(src).toContain(
      'Our team has used GovWin IQ, GovTribe, HigherGov, EZGovOpps and SAM.gov. ' +
        'We compared the other six outside tools from publicly available information.',
    );
    expect(src).not.toMatch(/hands-on experience|each tool through demos|We reviewed/i);
    // Mindy + five used + six compared = every tool on the page.
    expect(src.match(/ rank: \d+,/g)).toHaveLength(1 + 5 + 6);
  });

  it('the ranking page names Mindy and says who makes it', () => {
    const src = source('best-government-contracting-software');
    expect(src).toContain("name: 'Mindy (by GovCon Giants)'");
    expect(src).toContain('is made by GovCon Giants');
    expect(src).not.toContain('sweetspot.io');
  });
});
