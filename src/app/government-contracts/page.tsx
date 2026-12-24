import Link from 'next/link';
import { allStateContracts, formatExactDollars } from '@/data/states';
import { assertStateDataIntegrity, evaluateAllStateGates } from '@/lib/state-contracts-gate';
import { generateSeo, breadcrumbJsonLd, SITE_URL } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';

export const metadata = generateSeo({
  title: 'Government Contracts by State: Registration Portals, HUBZone Counties & Top Buyers',
  description:
    'Start winning federal and state government contracts in 10 key states. Compare FY2026 federal spending by place of performance, official state vendor portals, SBA HUBZone counties, state certifications, and APEX Accelerators.',
  path: '/government-contracts',
  keywords: [
    'government contracts by state',
    'state vendor registration portals',
    'federal contracting by state',
    'state small business certifications',
    'APEX Accelerators by state',
  ],
});

export default function GovernmentContractsHubPage() {
  // Build-blocking integrity guard: fails static build if any state has an empty section or missing source date.
  assertStateDataIntegrity(allStateContracts);

  const gates = new Map(evaluateAllStateGates().map((g) => [g.slug, g]));
  const sortedBySpending = [...allStateContracts].sort(
    (a, b) => b.federalSpending.totalDollars - a.federalSpending.totalDollars
  );

  const totalFamilyDollars = allStateContracts.reduce(
    (sum, s) => sum + s.federalSpending.totalDollars,
    0
  );
  const totalFamilyAwards = allStateContracts.reduce(
    (sum, s) => sum + s.federalSpending.totalAwards,
    0
  );

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Government Contracts by State', url: '/government-contracts' },
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200">
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Government Contracts by State',
          description:
            'State-by-state federal contracting registration portals, SBA HUBZone county lists, FY2026 top federal buying agencies, state certifications, and APEX Accelerators.',
          url: `${SITE_URL}/government-contracts`,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: sortedBySpending.length,
            itemListElement: sortedBySpending.map((st, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              name: `Government Contracts in ${st.name}: Where to Register, HUBZone Counties and Who Buys`,
              url: `${SITE_URL}/government-contracts/${st.slug}`,
            })),
          },
        }}
      />

      {/* Hero */}
      <section className="pt-20 pb-12 px-6 bg-gradient-to-b from-slate-900 to-slate-950 border-b border-slate-800/80">
        <div className="max-w-5xl mx-auto">
          <p className="text-green-400 text-sm font-semibold uppercase tracking-wider mb-3">
            State-by-State Contracting Directory
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-5 leading-tight">
            Government Contracts by State
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-3xl leading-relaxed mb-6">
            In FY2026 (October 1, 2025 through September 30, 2026), federal agencies obligated{' '}
            <strong className="text-white">{formatExactDollars(totalFamilyDollars)}</strong> across{' '}
            <strong className="text-white">{totalFamilyAwards.toLocaleString('en-US')}</strong> prime contract awards
            performed in these 10 states. Pick your state below for the official vendor registration portal, SBA
            HUBZone counties and tracts, top 10 federal buyers, state small-business certifications, and local APEX
            Accelerators.
          </p>
          <p className="text-xs text-slate-500">
            Federal figures source:{' '}
            <a
              href="https://www.usaspending.gov/search"
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-400 hover:underline"
            >
              USAspending.gov
            </a>{' '}
            (Place of Performance, Contract Awards A–D, FY2026: 2025-10-01 to 2026-09-30, checked 2026-12-24). HUBZone
            figures source: SBA HUBZone Map WFS (July 2023 baseline, checked 2026-12-24).
          </p>
        </div>
      </section>

      {/* State Comparison Table */}
      <section className="py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
            Compare All 10 States (FY2026 Federal Contract Performance)
          </h2>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden mb-10">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-800/70 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">State</th>
                    <th className="px-5 py-3.5 text-right">FY2026 Obligated</th>
                    <th className="px-5 py-3.5 text-right">Awards</th>
                    <th className="px-5 py-3.5">Largest Buyer</th>
                    <th className="px-5 py-3.5 text-right">HUBZone QNMC / QCT</th>
                    <th className="px-5 py-3.5">State Vendor Portal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm">
                  {sortedBySpending.map((state) => (
                    <tr key={state.slug} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-4 font-semibold">
                        <Link
                          href={`/government-contracts/${state.slug}`}
                          className="text-green-400 hover:text-green-300 hover:underline"
                        >
                          {state.name} ({state.code})
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-white">
                        {formatExactDollars(state.federalSpending.totalDollars)}
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-slate-300">
                        {state.federalSpending.totalAwards.toLocaleString('en-US')}
                      </td>
                      <td className="px-5 py-4 text-slate-300">
                        {state.federalSpending.largestBuyer} ({state.federalSpending.largestBuyerSharePct}%)
                      </td>
                      <td className="px-5 py-4 text-right text-slate-300 whitespace-nowrap">
                        {state.hubzone.qnmcCountyCount} {state.countyTerm === 'Parish' ? 'parishes' : 'counties'} ·{' '}
                        {state.hubzone.qctTractCount.toLocaleString('en-US')} tracts
                      </td>
                      <td className="px-5 py-4 text-slate-300">{state.vendorPortal.portalName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* State Cards */}
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
            State Contracting Guides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sortedBySpending.map((state) => {
              const gate = gates.get(state.slug);
              return (
                <Link
                  key={state.slug}
                  href={`/government-contracts/${state.slug}`}
                  className="bg-slate-900 border border-slate-800 hover:border-green-500/50 rounded-2xl p-6 transition group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <h3 className="text-xl font-bold text-white group-hover:text-green-400 transition">
                        Government Contracts in {state.name}
                      </h3>
                      <span className="text-xs font-mono px-2.5 py-1 rounded bg-green-500/15 text-green-400 border border-green-500/30">
                        {formatExactDollars(state.federalSpending.totalDollars)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 leading-relaxed mb-4">
                      {state.twoSentenceAnswer}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      Portal: <strong className="text-slate-200">{state.vendorPortal.portalName.split('(')[0].trim()}</strong>
                    </span>
                    <span>
                      {state.apexAccelerators.offices.length} APEX office
                      {state.apexAccelerators.offices.length === 1 ? '' : 's'}
                      {gate ? ` · ${gate.recordCount} records` : ''}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core National Guides */}
      <section className="py-12 px-6 border-t border-slate-800 bg-slate-900/40">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-4">Core Federal Contracting Guides</h2>
          <p className="text-slate-400 mb-6 max-w-2xl">
            Need the national rules behind SAM.gov registration, the official SBA HUBZone map, or federal set-aside
            certifications? Start with these foundational guides.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                href: '/guides/sam-gov-registration',
                title: 'SAM.gov Registration Guide',
                desc: 'Free federal entity registration, UEI, and CAGE code steps.',
              },
              {
                href: '/guides/hubzone-certification',
                title: 'HUBZone Certification & Map',
                desc: 'Official SBA HUBZone map rules, 35% residency, and price preference.',
              },
              {
                href: '/guides/sba-certifications',
                title: 'SBA Certifications Overview',
                desc: 'Compare 8(a), SDVOSB, WOSB, and HUBZone federal programs.',
              },
              {
                href: '/guides/finding-government-contracts',
                title: 'Finding Federal Contracts',
                desc: 'Search SAM.gov, USAspending.gov, and recompete pipelines.',
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="bg-slate-900 border border-slate-800 hover:border-green-500/40 rounded-xl p-5 transition"
              >
                <h3 className="text-white font-semibold mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-400">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
