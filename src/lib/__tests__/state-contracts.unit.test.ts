import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { allStateContracts, STATE_SLUGS, type StateContractData } from '@/data/states';
import {
  assertStateDataIntegrity,
  countGuideBacklinks,
  evaluateAllStateGates,
  evaluateStateQualityGate,
} from '@/lib/state-contracts-gate';
import stateSitemap from '@/app/government-contracts/sitemap';
import rootSitemap from '@/app/sitemap';

const EXPECTED_STATES = [
  'florida',
  'texas',
  'georgia',
  'virginia',
  'maryland',
  'california',
  'ohio',
  'alabama',
  'colorado',
  'louisiana',
];

function cloneState(state: StateContractData): StateContractData {
  return JSON.parse(JSON.stringify(state)) as StateContractData;
}

describe('State Government Contracts Data Integrity (Build-Blocking)', () => {
  it('contains all 10 required states', () => {
    expect(STATE_SLUGS).toEqual(EXPECTED_STATES);
    expect(allStateContracts).toHaveLength(10);
  });

  it('passes full data integrity validation across all 10 states', () => {
    expect(() => assertStateDataIntegrity(allStateContracts)).not.toThrow();
  });

  it('fails the build when any required section is empty', () => {
    const emptyAnswer = cloneState(allStateContracts[0]);
    emptyAnswer.twoSentenceAnswer = '   ';
    expect(() => assertStateDataIntegrity([emptyAnswer])).toThrow(/twoSentenceAnswer/i);

    const emptyAgencies = cloneState(allStateContracts[0]);
    emptyAgencies.federalSpending.topAgencies = [];
    expect(() => assertStateDataIntegrity([emptyAgencies])).toThrow(/topAgencies/i);

    const emptyHubzone = cloneState(allStateContracts[0]);
    emptyHubzone.hubzone.qnmcCounties = [];
    emptyHubzone.hubzone.topQctCounties = [];
    expect(() => assertStateDataIntegrity([emptyHubzone])).toThrow(/hubzone/i);

    const emptyCerts = cloneState(allStateContracts[0]);
    emptyCerts.certifications.programs = [];
    expect(() => assertStateDataIntegrity([emptyCerts])).toThrow(/certifications/i);

    const emptyApex = cloneState(allStateContracts[0]);
    emptyApex.apexAccelerators.offices = [];
    expect(() => assertStateDataIntegrity([emptyApex])).toThrow(/apexAccelerators/i);

    const emptyPortal = cloneState(allStateContracts[0]);
    emptyPortal.vendorPortal.portalName = '';
    expect(() => assertStateDataIntegrity([emptyPortal])).toThrow(/vendorPortal/i);
  });

  it('fails the build when any source checkedDate is missing or malformed', () => {
    const missingFederalDate = cloneState(allStateContracts[0]);
    missingFederalDate.federalSpending.source.checkedDate = '';
    expect(() => assertStateDataIntegrity([missingFederalDate])).toThrow(/federalSpending\.source/i);

    const badHubzoneDate = cloneState(allStateContracts[1]);
    badHubzoneDate.hubzone.source.checkedDate = '12/24/2026';
    expect(() => assertStateDataIntegrity([badHubzoneDate])).toThrow(/hubzone\.source/i);

    const missingCertDate = cloneState(allStateContracts[2]);
    missingCertDate.certifications.programs[0].source.checkedDate = '';
    expect(() => assertStateDataIntegrity([missingCertDate])).toThrow(/certifications\.programs\[0\]\.source/i);

    const missingApexDate = cloneState(allStateContracts[3]);
    missingApexDate.apexAccelerators.offices[0].source.checkedDate = '';
    expect(() => assertStateDataIntegrity([missingApexDate])).toThrow(/apexAccelerators\.offices\[0\]\.source/i);
  });
});

describe('State Page Quality Gate, Sitemap & Crawl Rules', () => {
  it('verifies every state meets >=25 records, >=200 unique words, name-swap, source dates, and >=3 guide backlinks', () => {
    const gates = evaluateAllStateGates();
    expect(gates).toHaveLength(10);

    for (const gate of gates) {
      expect(gate.allSourcesDated, `${gate.slug} sources dated`).toBe(true);
      expect(gate.recordCount, `${gate.slug} records`).toBeGreaterThanOrEqual(25);
      expect(gate.uniqueWordCount, `${gate.slug} unique words`).toBeGreaterThanOrEqual(200);
      expect(gate.nameSwapPassed, `${gate.slug} name-swap`).toBe(true);
      expect(gate.guideBacklinks, `${gate.slug} guide backlinks`).toBeGreaterThanOrEqual(3);
      expect(gate.passed, `${gate.slug} failed: ${gate.reasons.join('; ')}`).toBe(true);
    }
  });

  it('marks a failing state page as noindex/failed when backlinks or records drop below threshold', () => {
    const gateLowBacklinks = evaluateStateQualityGate(allStateContracts[0], allStateContracts, 2);
    expect(gateLowBacklinks.passed).toBe(false);
    expect(gateLowBacklinks.reasons.join(' ')).toMatch(/related guides/i);
  });

  it('publishes passing state pages in a separate sitemap file and keeps them out of root sitemap.xml', () => {
    const separateEntries = stateSitemap();
    const separateUrls = separateEntries.map((e) => e.url);

    expect(separateUrls).toContain('https://govcongiants.com/government-contracts');
    for (const slug of EXPECTED_STATES) {
      expect(separateUrls).toContain(`https://govcongiants.com/government-contracts/${slug}`);
      expect(countGuideBacklinks(slug)).toBeGreaterThanOrEqual(3);
    }

    const mainEntries = rootSitemap();
    const mainUrls = mainEntries.map((e) => e.url);
    expect(mainUrls.some((u) => u.includes('/government-contracts'))).toBe(false);
  });

  it('contains zero external fetch calls inside the state page route components (static build-time data only)', () => {
    const rootDir = process.cwd();
    const hubSource = fs.readFileSync(
      path.join(rootDir, 'src/app/government-contracts/page.tsx'),
      'utf8'
    );
    const stateSource = fs.readFileSync(
      path.join(rootDir, 'src/app/government-contracts/[state]/page.tsx'),
      'utf8'
    );

    expect(hubSource).not.toMatch(/\bfetch\s*\(/);
    expect(stateSource).not.toMatch(/\bfetch\s*\(/);
    expect(stateSource).toContain('HubzoneCheckWidget');
    expect(stateSource).toContain('/guides/hubzone-certification');
  });
});
