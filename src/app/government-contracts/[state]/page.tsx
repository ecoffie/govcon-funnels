import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  allStateContracts,
  getStateContractBySlug,
  formatExactDollars,
  type SourceAttribution,
} from '@/data/states';
import {
  assertStateDataIntegrity,
  countGuideBacklinks,
  evaluateStateQualityGate,
} from '@/lib/state-contracts-gate';
import { generateSeo, breadcrumbJsonLd, SITE_URL } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import HubzoneCheckWidget from '@/components/HubzoneCheckWidget';

type Props = { params: Promise<{ state: string }> };

export async function generateStaticParams() {
  // Build-blocking guard: fails `next build` if any state page has an empty section
  // or a missing/invalid source attribution date.
  assertStateDataIntegrity(allStateContracts);
  return allStateContracts.map((s) => ({ state: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state: slug } = await params;
  const state = getStateContractBySlug(slug);
  if (!state) return {};

  const gate = evaluateStateQualityGate(
    state,
    allStateContracts,
    countGuideBacklinks(state.slug)
  );

  const title = `Government Contracts in ${state.name}: Where to Register, HUBZone Counties and Who Buys`;
  const description = `${state.twoSentenceAnswer} Includes ${state.vendorPortal.portalName} registration, ${state.hubzone.qnmcCountyCount} SBA HUBZone ${
    state.countyTerm === 'Parish' ? 'parishes' : 'counties'
  }, state certifications, and ${state.apexAccelerators.offices.length} APEX Accelerator offices.`;

  return generateSeo({
    title,
    description: description.slice(0, 160),
    path: `/government-contracts/${state.slug}`,
    keywords: [
      `government contracts in ${state.name}`,
      `${state.name} government contracting`,
      `${state.vendorPortal.portalName}`,
      `${state.name} HUBZone ${state.countyTerm === 'Parish' ? 'parishes' : 'counties'}`,
      `${state.name} APEX Accelerator`,
      `${state.name} small business certification`,
    ],
    noIndex: !gate.passed,
  });
}

function SourceBadge({ source }: { source: SourceAttribution }) {
  return (
    <p className="text-xs text-slate-500 mt-3">
      Source:{' '}
      <a
        href={source.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-green-400 hover:underline"
      >
        {source.sourceName}
      </a>{' '}
      · Period: {source.period} · Checked: {source.checkedDate}
    </p>
  );
}

export default async function StateGovernmentContractsPage({ params }: Props) {
  const { state: slug } = await params;
  const state = getStateContractBySlug(slug);
  if (!state) notFound();

  // Enforce integrity on every render as well.
  assertStateDataIntegrity([state]);

  const pluralCounty = state.countyTerm === 'Parish' ? 'Parishes' : 'Counties';
  const pluralCountyLower = pluralCounty.toLowerCase();

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Government Contracts by State', url: '/government-contracts' },
    { name: state.name, url: `/government-contracts/${state.slug}` },
  ];

  const initialQnmcLimit = 24;
  const initialQnmc = state.hubzone.qnmcCounties.slice(0, initialQnmcLimit);
  const remainingQnmc = state.hubzone.qnmcCounties.slice(initialQnmcLimit);

  const initialQctLimit = 15;
  const initialQct = state.hubzone.topQctCounties.slice(0, initialQctLimit);
  const remainingQct = state.hubzone.topQctCounties.slice(initialQctLimit);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200">
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `Government Contracts in ${state.name}: Where to Register, HUBZone Counties and Who Buys`,
          description: state.twoSentenceAnswer,
          url: `${SITE_URL}/government-contracts/${state.slug}`,
          dateModified: state.federalSpending.source.checkedDate,
          about: {
            '@type': 'State',
            name: state.name,
          },
        }}
      />

      {/* 1. Hero & Two-Sentence Direct Answer */}
      <section className="pt-20 pb-12 px-6 bg-gradient-to-b from-slate-900 to-slate-950 border-b border-slate-800/80">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400 mb-5">
            <Link href="/government-contracts" className="text-green-400 hover:underline">
              ← All State Guides
            </Link>
            <span>/</span>
            <span>{state.name}</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Government Contracts in {state.name}: Where to Register, HUBZone {pluralCounty} and Who Buys
          </h1>

          {/* Direct Two-Sentence Answer */}
          <div className="bg-slate-900 border border-green-500/30 rounded-2xl p-6 mb-6">
            <p className="text-lg md:text-xl text-slate-100 leading-relaxed">
              {state.twoSentenceAnswer}
            </p>
            <SourceBadge source={state.federalSpending.source} />
          </div>

          {/* At-a-Glance Snapshot */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
              <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">FY2026 Federal Total</p>
              <p className="text-2xl font-bold text-green-400">
                {formatExactDollars(state.federalSpending.totalDollars)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {state.federalSpending.totalAwards.toLocaleString('en-US')} awards
              </p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
              <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">Largest Federal Buyer</p>
              <p className="text-base font-bold text-white leading-snug">
                {state.federalSpending.largestBuyer}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {formatExactDollars(state.federalSpending.largestBuyerDollars)} ({state.federalSpending.largestBuyerSharePct}%)
              </p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
              <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">HUBZone QNMC {pluralCounty}</p>
              <p className="text-2xl font-bold text-white">{state.hubzone.qnmcCountyCount}</p>
              <p className="text-xs text-slate-500 mt-1">
                + {state.hubzone.qctTractCount.toLocaleString('en-US')} QCT tracts
              </p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
              <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">APEX Accelerators</p>
              <p className="text-2xl font-bold text-white">{state.apexAccelerators.offices.length}</p>
              <p className="text-xs text-slate-500 mt-1">No-cost local counseling</p>
            </div>
          </div>

          {/* Section Jump Links */}
          <nav aria-label="Page sections" className="mt-8 flex flex-wrap gap-2 text-sm">
            {[
              { id: 'register', label: 'Where to Register' },
              { id: 'hubzone', label: `HUBZone ${pluralCounty}` },
              { id: 'buyers', label: 'Top 10 Federal Buyers' },
              { id: 'certifications', label: `${state.name} Certifications` },
              { id: 'apex', label: 'APEX Accelerators' },
              { id: 'next-steps', label: 'Top Contractors & Guides' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 hover:border-green-500/50 text-slate-300 hover:text-white transition"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 py-12 space-y-16">
        {/* 2. Where to Register */}
        <section id="register" className="scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
            Where to Register for Government Contracts in {state.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Federal SAM.gov */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 mb-3">
                  Federal Registration (Required)
                </span>
                <h3 className="text-xl font-bold text-white mb-2">SAM.gov (System for Award Management)</h3>
                <p className="text-slate-300 text-sm leading-relaxed mb-4">
                  {state.samRegistration.summary}
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={state.samRegistration.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-semibold rounded-lg transition"
                  >
                    Register on SAM.gov ↗
                  </a>
                  <Link
                    href="/guides/sam-gov-registration"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition"
                  >
                    SAM.gov Walkthrough →
                  </Link>
                </div>
              </div>
              <SourceBadge source={state.samRegistration.source} />
            </div>

            {/* State Vendor Portal */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-green-500/15 text-green-300 border border-green-500/30 mb-3">
                  Official {state.name} State Portal
                </span>
                <h3 className="text-xl font-bold text-white mb-1">{state.vendorPortal.portalName}</h3>
                <p className="text-xs text-slate-400 mb-3">{state.vendorPortal.agencyName}</p>
                <p className="text-slate-300 text-sm leading-relaxed mb-4">
                  {state.vendorPortal.registrationDetails}
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={state.vendorPortal.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-semibold rounded-lg transition"
                  >
                    Open {state.name} Vendor Portal ↗
                  </a>
                  {state.vendorPortal.bidBoardUrl &&
                    state.vendorPortal.bidBoardUrl !== state.vendorPortal.registrationUrl && (
                      <a
                        href={state.vendorPortal.bidBoardUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition"
                      >
                        {state.vendorPortal.bidBoardName || 'Bid Board'} ↗
                      </a>
                    )}
                </div>
              </div>
              <SourceBadge source={state.vendorPortal.source} />
            </div>
          </div>
        </section>

        {/* 3. HUBZone Counties & Areas + Live Checker */}
        <section id="hubzone" className="scroll-mt-24">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              {state.name} HUBZone {pluralCounty} and Designated Areas
            </h2>
            <Link
              href="/guides/hubzone-certification"
              className="text-sm text-green-400 hover:underline font-medium"
            >
              Full HUBZone Certification Guide &amp; Official Map Rules →
            </Link>
          </div>

          <p className="text-slate-300 leading-relaxed mb-4">
            SBA data shows <strong className="text-white">{state.hubzone.qnmcCountyCount} Qualified Non-Metropolitan {pluralCounty} (QNMCs)</strong>{' '}
            and <strong className="text-white">{state.hubzone.qctTractCount.toLocaleString('en-US')} Qualified Census Tracts (QCTs)</strong>{' '}
            spread across <strong className="text-white">{state.hubzone.qctCountyCount} {pluralCountyLower}</strong> in {state.name}
            {state.hubzone.qdaCountyCount > 0 || state.hubzone.qdaTractCount > 0
              ? `, plus ${state.hubzone.qdaCountyCount} Qualified Disaster Area (QDA) ${
                  state.hubzone.qdaCountyCount === 1 ? state.countyTerm.toLowerCase() : pluralCountyLower
                } and ${state.hubzone.qdaTractCount.toLocaleString('en-US')} QDA tracts`
              : ''}
            {state.hubzone.governorDesignatedCounties.length > 0 || state.hubzone.governorDesignatedTractCount > 0
              ? `, ${state.hubzone.governorDesignatedCounties.length} Governor-Designated ${pluralCountyLower} and ${state.hubzone.governorDesignatedTractCount} Governor-Designated tracts`
              : ''}
            {state.hubzone.indianLandsCount > 0
              ? `, and ${state.hubzone.indianLandsCount} SBA Qualified Indian Land area${state.hubzone.indianLandsCount === 1 ? '' : 's'}`
              : ''}
            .
          </p>

          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-8 text-sm text-amber-100">
            <strong className="text-amber-300">SBA Map Schedule (Next Major Update: {state.hubzone.nextScheduledMajorUpdate}):</strong>{' '}
            {state.hubzone.sbaCycleNote} For full eligibility rules and the official HUBZone map walkthrough, see our{' '}
            <Link href="/guides/hubzone-certification" className="text-green-400 underline">
              HUBZone certification guide
            </Link>
            .
          </div>

          {/* Live Address Checker (only external call on user submit) */}
          <div className="mb-10">
            <h3 className="text-lg font-semibold text-white mb-3 text-center">
              Check a {state.name} Office or Employee Address
            </h3>
            <HubzoneCheckWidget />
          </div>

          {/* QNMC Counties Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
            <h3 className="text-xl font-bold text-white mb-2">
              Qualified Non-Metropolitan {pluralCounty} (QNMCs) in {state.name} ({state.hubzone.qnmcCountyCount})
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              Every address inside a Qualified Non-Metropolitan {state.countyTerm} qualifies as a HUBZone location through{' '}
              {state.hubzone.nextScheduledMajorUpdate}.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-sm">
              {initialQnmc.map((c) => (
                <div
                  key={c.fips}
                  className="bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2 flex flex-col"
                >
                  <span className="text-white font-medium">{c.county}</span>
                  <span className="text-xs text-slate-400">
                    FIPS {c.fips} · {c.basis}
                    {c.addedJuly2023 ? ' · Added July 2023' : ''}
                  </span>
                </div>
              ))}
            </div>
            {remainingQnmc.length > 0 && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-green-400 hover:underline font-medium">
                  Show all {remainingQnmc.length} remaining QNMC {pluralCountyLower} in {state.name}
                </summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-sm mt-3">
                  {remainingQnmc.map((c) => (
                    <div
                      key={c.fips}
                      className="bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2 flex flex-col"
                    >
                      <span className="text-white font-medium">{c.county}</span>
                      <span className="text-xs text-slate-400">
                        FIPS {c.fips} · {c.basis}
                        {c.addedJuly2023 ? ' · Added July 2023' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}
            <SourceBadge source={state.hubzone.source} />
          </div>

          {/* QCT Counties Breakdown */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
            <h3 className="text-xl font-bold text-white mb-2">
              Qualified Census Tracts (QCTs) by {state.countyTerm} ({state.hubzone.qctTractCount.toLocaleString('en-US')} Tracts Across {state.hubzone.qctCountyCount} {pluralCounty})
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              In metropolitan and urban {pluralCountyLower}, HUBZone eligibility applies tract-by-tract rather than across the whole{' '}
              {state.countyTerm.toLowerCase()}. Verify exact street addresses before signing a lease.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-sm">
              {initialQct.map((c) => (
                <div
                  key={c.county}
                  className="bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                >
                  <span className="text-slate-200">{c.county}</span>
                  <span className="text-xs font-mono text-green-400 shrink-0">
                    {c.tractCount} tract{c.tractCount === 1 ? '' : 's'}
                  </span>
                </div>
              ))}
            </div>
            {remainingQct.length > 0 && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-green-400 hover:underline font-medium">
                  Show all {remainingQct.length} additional {pluralCountyLower} with Qualified Census Tracts
                </summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-sm mt-3">
                  {remainingQct.map((c) => (
                    <div
                      key={c.county}
                      className="bg-slate-950/70 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-slate-200">{c.county}</span>
                      <span className="text-xs font-mono text-green-400 shrink-0">
                        {c.tractCount} tract{c.tractCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}
            <SourceBadge source={state.hubzone.source} />
          </div>

          {/* Conditional Special HUBZone Area Types (QDA, Governor-Designated, Indian Lands) */}
          {(state.hubzone.qdaCounties.length > 0 ||
            state.hubzone.qdaTractCounties.length > 0 ||
            state.hubzone.governorDesignatedCounties.length > 0 ||
            state.hubzone.governorDesignatedTractCounties.length > 0 ||
            state.hubzone.indianLands.length > 0) && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
              <h3 className="text-xl font-bold text-white">
                Additional SBA HUBZone Designations in {state.name}
              </h3>

              {(state.hubzone.qdaCounties.length > 0 || state.hubzone.qdaTractCounties.length > 0) && (
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-amber-400 mb-2">
                    Qualified Disaster Areas (QDA — Time-Limited)
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-300">
                    {state.hubzone.qdaCounties.map((q) => (
                      <li key={q.fips}>
                        <strong className="text-white">{q.county}</strong> (whole {state.countyTerm.toLowerCase()}) —{' '}
                        {q.incident} · expires {q.expires}
                      </li>
                    ))}
                    {state.hubzone.qdaTractCounties.slice(0, 10).map((q) => (
                      <li key={`${q.county}-${q.incident}`}>
                        <strong className="text-white">{q.county}</strong> ({q.tractCount} QDA tract
                        {q.tractCount === 1 ? '' : 's'}) — {q.incident} · expires {q.expires}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(state.hubzone.governorDesignatedCounties.length > 0 ||
                state.hubzone.governorDesignatedTractCounties.length > 0) && (
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-blue-400 mb-2">
                    Governor-Designated Covered Areas
                  </h4>
                  {state.hubzone.governorDesignatedCounties.length > 0 && (
                    <p className="text-sm text-slate-300 mb-2">
                      <strong className="text-white">
                        {state.hubzone.governorDesignatedCounties.length} {pluralCountyLower}:
                      </strong>{' '}
                      {state.hubzone.governorDesignatedCounties.map((g) => g.county).join(', ')}
                    </p>
                  )}
                  {state.hubzone.governorDesignatedTractCounties.length > 0 && (
                    <p className="text-sm text-slate-300">
                      <strong className="text-white">
                        {state.hubzone.governorDesignatedTractCount} designated tracts across:
                      </strong>{' '}
                      {state.hubzone.governorDesignatedTractCounties
                        .slice(0, 12)
                        .map((g) => `${g.county} (${g.tractCount})`)
                        .join(', ')}
                    </p>
                  )}
                </div>
              )}

              {state.hubzone.indianLands.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-green-400 mb-2">
                    SBA Qualified Indian Lands ({state.hubzone.indianLandsCount})
                  </h4>
                  <p className="text-sm text-slate-300">
                    {state.hubzone.indianLands.slice(0, 20).join(', ')}
                    {state.hubzone.indianLands.length > 20
                      ? ` — plus ${state.hubzone.indianLands.length - 20} additional federally recognized areas in the July 2023 SBA Qualified Indian Lands file.`
                      : '.'}
                  </p>
                  {state.hubzone.indianLandsSource && (
                    <SourceBadge source={state.hubzone.indianLandsSource} />
                  )}
                </div>
              )}
              <SourceBadge source={state.hubzone.source} />
            </div>
          )}
        </section>

        {/* 4. Top 10 Federal Buying Agencies + Sub-Agencies + Top NAICS */}
        <section id="buyers" className="scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            Top 10 Federal Buying Agencies in {state.name} (FY2026)
          </h2>
          <p className="text-slate-300 leading-relaxed mb-6">
            {state.federalSpending.stateBuyerNote}
          </p>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden mb-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-800/70 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Awarding Agency</th>
                    <th className="px-4 py-3 text-right">FY2026 Obligated</th>
                    <th className="px-4 py-3 text-right">Award Count</th>
                    <th className="px-4 py-3 text-right">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm">
                  {state.federalSpending.topAgencies.map((ag) => {
                    const pct = ((ag.dollars / state.federalSpending.totalDollars) * 100).toFixed(1);
                    return (
                      <tr key={ag.name} className="hover:bg-slate-800/30">
                        <td className="px-4 py-3 font-mono text-slate-500">{ag.rank}</td>
                        <td className="px-4 py-3 font-medium text-white">{ag.name}</td>
                        <td className="px-4 py-3 text-right font-mono text-green-400">
                          {formatExactDollars(ag.dollars)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-300">
                          {ag.awardCount.toLocaleString('en-US')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-400">{pct}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sub-Agencies & Top NAICS side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-lg font-bold text-white mb-3">
                Top Buying Sub-Agencies in {state.name} (FY2026)
              </h3>
              <ul className="space-y-2.5 text-sm">
                {state.federalSpending.topSubAgencies.map((sa) => (
                  <li key={`${sa.rank}-${sa.name}`} className="flex items-baseline justify-between gap-3">
                    <span className="text-slate-200">
                      <span className="font-mono text-slate-500 mr-2">{sa.rank}.</span>
                      {sa.name}
                    </span>
                    <span className="font-mono text-green-400 shrink-0">
                      {formatExactDollars(sa.dollars)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-lg font-bold text-white mb-3">
                Top NAICS Industries Performed in {state.name} (FY2026)
              </h3>
              <ul className="space-y-2.5 text-sm">
                {state.federalSpending.topNaics.map((n) => (
                  <li key={`${n.rank}-${n.code}`} className="flex items-baseline justify-between gap-3">
                    <span className="text-slate-200">
                      <span className="font-mono text-green-400 mr-1.5">{n.code}</span>
                      {n.name}
                    </span>
                    <span className="font-mono text-slate-300 shrink-0">
                      {formatExactDollars(n.dollars)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <SourceBadge source={state.federalSpending.source} />
        </section>

        {/* 5. State Small, Minority, Women & Veteran Certifications */}
        <section id="certifications" className="scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            {state.name} Small, Minority, Women &amp; Veteran Business Certifications
          </h2>
          <p className="text-slate-300 leading-relaxed mb-6">{state.certifications.overview}</p>

          <div className="space-y-4">
            {state.certifications.programs.map((prog) => (
              <div
                key={prog.name}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 className="text-lg font-bold text-white">{prog.name}</h3>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-800 text-green-400 border border-slate-700">
                    {prog.category}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mb-3">{prog.administeringAgency}</p>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">{prog.summary}</p>
                <a
                  href={prog.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-green-400 hover:text-green-300 font-semibold"
                >
                  Official {state.name} Program Page ↗
                </a>
                <SourceBadge source={prog.source} />
              </div>
            ))}
          </div>
        </section>

        {/* 6. State APEX Accelerators */}
        <section id="apex" className="scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            {state.name} APEX Accelerators (Free Government Contracting Counseling)
          </h2>
          <p className="text-slate-300 leading-relaxed mb-5">{state.apexAccelerators.overview}</p>

          <div className="flex flex-wrap gap-3 mb-6">
            <a
              href={state.apexAccelerators.nationalDirectoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm font-semibold rounded-lg transition"
            >
              Official APEX Accelerators Locator ↗
            </a>
            {state.apexAccelerators.stateProgramUrl && (
              <a
                href={state.apexAccelerators.stateProgramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition"
              >
                {state.name} APEX Program Site ↗
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.apexAccelerators.offices.map((office) => (
              <div
                key={`${office.name}-${office.location}`}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-base font-bold text-white mb-1">{office.name}</h3>
                  <p className="text-sm text-green-400 mb-2">{office.location}</p>
                  {office.hostOrCoverage && (
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">
                      {office.hostOrCoverage}
                    </p>
                  )}
                </div>
                <a
                  href={office.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-slate-300 hover:text-green-400 underline underline-offset-4"
                >
                  View Directory / Office Page ↗
                </a>
              </div>
            ))}
          </div>

          <SourceBadge source={state.apexAccelerators.source} />
        </section>

        {/* 7. One Link to Mindy Top Contractors + Matching Guides */}
        <section id="next-steps" className="scroll-mt-24 space-y-8">
          <div className="bg-gradient-to-br from-green-900/30 to-slate-900 border border-green-500/30 rounded-2xl p-7">
            <h2 className="text-2xl font-bold text-white mb-2">
              Want to See Who Wins Contracts in {state.name}?
            </h2>
            <p className="text-slate-300 mb-5">
              This guide covers where to register, HUBZone {pluralCountyLower}, and which federal agencies buy in{' '}
              {state.name}. To research top prime contractors and teaming partners already winning work in {state.name},
              view the live state contractor rankings on Mindy.
            </p>
            <a
              href={state.mindyTopContractorsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-xl transition"
            >
              Top Federal Contractors in {state.name} on Mindy ↗
            </a>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white mb-4">
              Recommended GovCon Guides for {state.name} Contractors
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.matchingGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="bg-slate-900 border border-slate-800 hover:border-green-500/40 rounded-xl p-5 transition group"
                >
                  <h3 className="text-white font-semibold group-hover:text-green-400 transition mb-1.5">
                    {guide.title} →
                  </h3>
                  <p className="text-sm text-slate-400">{guide.reason}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Hub & Other States */}
          <div className="pt-8 border-t border-slate-800">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Explore Other State Contracting Guides
            </h3>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/government-contracts"
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-green-500/40 text-green-400 text-sm font-medium hover:bg-slate-800 transition"
              >
                All 10 States Hub
              </Link>
              {allStateContracts
                .filter((other) => other.slug !== state.slug)
                .map((other) => (
                  <Link
                    key={other.slug}
                    href={`/government-contracts/${other.slug}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-sm transition"
                  >
                    {other.name}
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
