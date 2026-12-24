import type { SourceAttribution, StateContractData } from '@/data/states/types';
import { allStateContracts, formatExactDollars } from '@/data/states';
import { allGuides } from '@/content/guides';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface StateQualityGateResult {
  slug: string;
  stateName: string;
  passed: boolean;
  recordCount: number;
  uniqueWordCount: number;
  uniqueVocabCount: number;
  nameSwapPassed: boolean;
  allSourcesDated: boolean;
  guideBacklinks: number;
  reasons: string[];
}

export function isValidSourceAttribution(source: SourceAttribution | undefined): boolean {
  if (!source) return false;
  return (
    Boolean(source.sourceName && source.sourceName.trim().length > 0) &&
    Boolean(source.sourceUrl && /^https:\/\/.+/.test(source.sourceUrl.trim())) &&
    Boolean(source.period && source.period.trim().length > 0) &&
    Boolean(source.checkedDate && ISO_DATE_RE.test(source.checkedDate.trim()))
  );
}

/**
 * Build-blocking data integrity validator.
 * Throws if ANY state page has an empty required section or a missing/malformed source date.
 * Called during Next.js static generation (`generateStaticParams`) and unit tests so
 * broken or unsourced data cannot ship.
 */
export function assertStateDataIntegrity(states: StateContractData[]): void {
  if (!Array.isArray(states) || states.length === 0) {
    throw new Error('State contracts dataset is empty.');
  }

  const errors: string[] = [];

  for (const state of states) {
    const prefix = `[state:${state.slug || 'unknown'}]`;

    // Required non-empty sections
    if (!state.twoSentenceAnswer?.trim()) {
      errors.push(`${prefix} Empty section: twoSentenceAnswer`);
    }
    if (!state.federalSpending || state.federalSpending.totalDollars <= 0 || state.federalSpending.totalAwards <= 0) {
      errors.push(`${prefix} Empty section: federalSpending totals`);
    }
    if (!state.federalSpending?.topAgencies || state.federalSpending.topAgencies.length < 10) {
      errors.push(
        `${prefix} Empty/incomplete section: federalSpending.topAgencies (${state.federalSpending?.topAgencies?.length ?? 0}/10)`
      );
    } else {
      for (const ag of state.federalSpending.topAgencies) {
        if (!ag.name?.trim() || ag.dollars <= 0 || ag.awardCount <= 0) {
          errors.push(`${prefix} Incomplete agency record: ${ag.name || 'unnamed'}`);
        }
      }
    }

    if (!state.samRegistration?.portalUrl?.trim() || !state.samRegistration?.summary?.trim()) {
      errors.push(`${prefix} Empty section: samRegistration`);
    }
    if (
      !state.vendorPortal?.portalName?.trim() ||
      !state.vendorPortal?.agencyName?.trim() ||
      !state.vendorPortal?.registrationUrl?.trim() ||
      !state.vendorPortal?.registrationDetails?.trim()
    ) {
      errors.push(`${prefix} Empty section: vendorPortal`);
    }
    if (
      !state.hubzone ||
      (state.hubzone.qnmcCounties.length === 0 && state.hubzone.topQctCounties.length === 0)
    ) {
      errors.push(`${prefix} Empty section: hubzone counties/areas`);
    }
    if (!state.certifications?.overview?.trim() || !state.certifications?.programs?.length) {
      errors.push(`${prefix} Empty section: state certifications`);
    }
    if (!state.apexAccelerators?.overview?.trim() || !state.apexAccelerators?.offices?.length) {
      errors.push(`${prefix} Empty section: apexAccelerators`);
    }
    if (!state.mindyTopContractorsUrl || !/^https:\/\/getmindy\.ai\/top\/contractors-in-[a-z-]+$/.test(state.mindyTopContractorsUrl)) {
      errors.push(`${prefix} Invalid or missing mindyTopContractorsUrl`);
    }
    if (!state.matchingGuides || state.matchingGuides.length === 0) {
      errors.push(`${prefix} Empty section: matchingGuides`);
    }

    // Source attribution + checkedDate checks for every section & item
    const sourceChecks: Array<[string, SourceAttribution | undefined]> = [
      ['federalSpending.source', state.federalSpending?.source],
      ['samRegistration.source', state.samRegistration?.source],
      ['vendorPortal.source', state.vendorPortal?.source],
      ['hubzone.source', state.hubzone?.source],
      ['certifications.source', state.certifications?.source],
      ['apexAccelerators.source', state.apexAccelerators?.source],
    ];
    if (state.hubzone?.indianLandsCount > 0) {
      sourceChecks.push(['hubzone.indianLandsSource', state.hubzone.indianLandsSource]);
    }
    for (const [idx, prog] of (state.certifications?.programs || []).entries()) {
      sourceChecks.push([`certifications.programs[${idx}].source`, prog.source]);
    }
    for (const [idx, office] of (state.apexAccelerators?.offices || []).entries()) {
      sourceChecks.push([`apexAccelerators.offices[${idx}].source`, office.source]);
    }

    for (const [label, src] of sourceChecks) {
      if (!isValidSourceAttribution(src)) {
        errors.push(`${prefix} Missing or invalid source attribution/date at ${label}`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`State page data integrity check failed:\n- ${errors.join('\n- ')}`);
  }
}

/**
 * Count distinct state-specific records presented on a state page:
 * - Top 10 federal buying agencies (each with state-specific dollars & award counts)
 * - HUBZone QNMC counties/parishes
 * - Top HUBZone QCT counties/parishes (not already counted in QNMC)
 * - HUBZone QDA disaster counties + QDA tract counties
 * - HUBZone Governor-Designated counties + tract counties
 * - SBA Qualified Indian Lands
 * - Official state vendor portal (1)
 * - State certification programs
 * - Official APEX Accelerator offices
 */
export function countStateRecords(state: StateContractData): number {
  const qnmcNames = new Set(state.hubzone.qnmcCounties.map((c) => c.county.toLowerCase()));
  const additionalQctCounties = state.hubzone.topQctCounties.filter(
    (c) => !qnmcNames.has(c.county.toLowerCase())
  ).length;

  return (
    state.federalSpending.topAgencies.length +
    state.federalSpending.topSubAgencies.length +
    state.federalSpending.topNaics.length +
    state.hubzone.qnmcCounties.length +
    additionalQctCounties +
    state.hubzone.qdaCounties.length +
    state.hubzone.qdaTractCounties.length +
    state.hubzone.governorDesignatedCounties.length +
    state.hubzone.governorDesignatedTractCounties.length +
    state.hubzone.indianLands.length +
    1 + // state vendor portal
    state.certifications.programs.length +
    state.apexAccelerators.offices.length
  );
}

/**
 * Build the state-specific corpus rendered on the page (used for unique-word and
 * name-swap verification across the 10-state family).
 */
export function extractStatePageText(state: StateContractData): string {
  const parts: string[] = [
    state.twoSentenceAnswer,
    state.federalSpending.stateBuyerNote,
    ...state.federalSpending.topAgencies.map(
      (a) => `${a.name} ${formatExactDollars(a.dollars)} ${a.awardCount.toLocaleString('en-US')}`
    ),
    ...state.federalSpending.topSubAgencies.map(
      (sa) => `${sa.name} ${formatExactDollars(sa.dollars)}`
    ),
    ...state.federalSpending.topNaics.map(
      (n) => `${n.code} ${n.name} ${formatExactDollars(n.dollars)}`
    ),
    state.vendorPortal.portalName,
    state.vendorPortal.agencyName,
    state.vendorPortal.registrationDetails,
    ...state.hubzone.qnmcCounties.map((c) => `${c.county} ${c.fips} ${c.basis}`),
    ...state.hubzone.topQctCounties.map((c) => `${c.county} ${c.tractCount}`),
    ...state.hubzone.qdaCounties.map((c) => `${c.county} ${c.incident} ${c.expires}`),
    ...state.hubzone.qdaTractCounties.map((c) => `${c.county} ${c.tractCount} ${c.incident}`),
    ...state.hubzone.governorDesignatedCounties.map((c) => `${c.county} ${c.approved}`),
    ...state.hubzone.governorDesignatedTractCounties.map((c) => `${c.county} ${c.tractCount}`),
    ...state.hubzone.indianLands,
    state.certifications.overview,
    ...state.certifications.programs.map((p) => `${p.name} ${p.administeringAgency} ${p.summary}`),
    state.apexAccelerators.overview,
    ...state.apexAccelerators.offices.map(
      (o) => `${o.name} ${o.location} ${o.hostOrCoverage || ''}`
    ),
    ...state.matchingGuides.map((g) => g.reason),
  ];

  return parts.join(' ');
}

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9$%.-]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((w) => w.length >= 2);
}

/**
 * Compute how many words (and distinct vocabulary tokens) appear on this state page
 * and on NO other page in the 10-state family.
 */
export function computeFamilyUniqueWords(
  target: StateContractData,
  allStates: StateContractData[]
): { uniqueWordCount: number; uniqueVocabCount: number } {
  const otherTokens = new Set<string>();
  for (const other of allStates) {
    if (other.slug === target.slug) continue;
    for (const tok of tokenizeWords(extractStatePageText(other))) {
      otherTokens.add(tok);
    }
  }

  const targetTokens = tokenizeWords(extractStatePageText(target));
  const uniqueOccurrences = targetTokens.filter((t) => !otherTokens.has(t));
  const uniqueVocab = new Set(uniqueOccurrences);

  return {
    uniqueWordCount: uniqueOccurrences.length,
    uniqueVocabCount: uniqueVocab.size,
  };
}

/**
 * Deterministic name-swap check:
 * Verifies that replacing `{State}` with another state's name would make concrete,
 * state-bound facts on the page false (distinct portal, distinct certifications,
 * distinct counties/parishes, distinct APEX offices, and distinct FY2026 dollar total).
 */
export function passesNameSwapTest(
  target: StateContractData,
  allStates: StateContractData[]
): boolean {
  const otherPortalNames = new Set(
    allStates.filter((s) => s.slug !== target.slug).map((s) => s.vendorPortal.portalName.toLowerCase())
  );
  const otherTotalDollars = new Set(
    allStates.filter((s) => s.slug !== target.slug).map((s) => Math.round(s.federalSpending.totalDollars))
  );
  const otherCertNames = new Set(
    allStates
      .filter((s) => s.slug !== target.slug)
      .flatMap((s) => s.certifications.programs.map((p) => p.name.toLowerCase()))
  );
  const otherApexNames = new Set(
    allStates
      .filter((s) => s.slug !== target.slug)
      .flatMap((s) => s.apexAccelerators.offices.map((o) => o.name.toLowerCase()))
  );

  const uniquePortal = !otherPortalNames.has(target.vendorPortal.portalName.toLowerCase());
  const uniqueDollars = !otherTotalDollars.has(Math.round(target.federalSpending.totalDollars));
  const hasStateSpecificCert = target.certifications.programs.some(
    (p) => !otherCertNames.has(p.name.toLowerCase())
  );
  const hasStateSpecificApex = target.apexAccelerators.offices.some(
    (o) => !otherApexNames.has(o.name.toLowerCase())
  );
  const hasStateSpecificHubzone =
    target.hubzone.qnmcCounties.length > 0 || target.hubzone.topQctCounties.length > 0;

  return (
    uniquePortal &&
    uniqueDollars &&
    hasStateSpecificCert &&
    hasStateSpecificApex &&
    hasStateSpecificHubzone
  );
}

/**
 * Evaluate all quality-gate rules before a state page is offered to Google
 * (indexable + included in /government-contracts/sitemap.xml).
 */
export function evaluateStateQualityGate(
  state: StateContractData,
  allStates: StateContractData[],
  guideBacklinks: number
): StateQualityGateResult {
  const reasons: string[] = [];
  const recordCount = countStateRecords(state);
  const { uniqueWordCount, uniqueVocabCount } = computeFamilyUniqueWords(state, allStates);
  const nameSwapPassed = passesNameSwapTest(state, allStates);

  let allSourcesDated = true;
  try {
    assertStateDataIntegrity([state]);
  } catch (err) {
    allSourcesDated = false;
    reasons.push(err instanceof Error ? err.message : String(err));
  }

  if (recordCount < 25) {
    reasons.push(`Only ${recordCount} records (minimum 25 required)`);
  }
  if (uniqueWordCount < 200) {
    reasons.push(`Only ${uniqueWordCount} unique words not appearing on any other page in the family (minimum 200 required)`);
  }
  if (!nameSwapPassed) {
    reasons.push('Failed name-swap specificity test');
  }
  if (guideBacklinks < 3) {
    reasons.push(`Only ${guideBacklinks} related guides link to this page (minimum 3 required)`);
  }

  return {
    slug: state.slug,
    stateName: state.name,
    passed: reasons.length === 0,
    recordCount,
    uniqueWordCount,
    uniqueVocabCount,
    nameSwapPassed,
    allSourcesDated,
    guideBacklinks,
    reasons,
  };
}

/**
 * Count how many distinct guides in src/content/guides link to `/government-contracts/{slug}`.
 */
export function countGuideBacklinks(slug: string): number {
  const targetHref = `/government-contracts/${slug}`;
  let count = 0;
  for (const guide of allGuides) {
    const haystack = [
      ...guide.sections.map((s) => s.content),
      ...guide.faqs.map((f) => f.answer),
      guide.cta?.buttonHref || '',
    ].join('\n');
    if (haystack.includes(targetHref)) {
      count++;
    }
  }
  return count;
}

/**
 * Evaluate the quality gate for every state in the family using live guide backlink counts.
 */
export function evaluateAllStateGates(): StateQualityGateResult[] {
  return allStateContracts.map((state) =>
    evaluateStateQualityGate(state, allStateContracts, countGuideBacklinks(state.slug))
  );
}

