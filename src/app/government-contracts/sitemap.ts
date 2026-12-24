import type { MetadataRoute } from 'next';
import { allStateContracts } from '@/data/states';
import { assertStateDataIntegrity, evaluateAllStateGates } from '@/lib/state-contracts-gate';
import { SITE_URL } from '@/lib/seo';

/**
 * Separate sitemap for the /government-contracts state-page family
 * (served at /government-contracts/sitemap.xml).
 * Only states that pass the quality gate are included; failing states remain
 * noindex and stay out of this sitemap.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  assertStateDataIntegrity(allStateContracts);
  const gates = evaluateAllStateGates();
  const passingSlugs = new Set(gates.filter((g) => g.passed).map((g) => g.slug));

  const latestChecked =
    allStateContracts[0]?.federalSpending.source.checkedDate ?? new Date().toISOString().slice(0, 10);

  const hubEntry: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/government-contracts`,
      lastModified: latestChecked,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];

  const stateEntries: MetadataRoute.Sitemap = allStateContracts
    .filter((state) => passingSlugs.has(state.slug))
    .map((state) => ({
      url: `${SITE_URL}/government-contracts/${state.slug}`,
      lastModified: state.federalSpending.source.checkedDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    }));

  return [...hubEntry, ...stateEntries];
}
