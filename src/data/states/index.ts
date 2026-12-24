import statesRaw from './states.json';
import type { StateContractData } from './types';

export type {
  SourceAttribution,
  AgencySpendingRecord,
  SubAgencySpendingRecord,
  NaicsSpendingRecord,
  HubzoneCountyRecord,
  HubzoneQctCountySummary,
  HubzoneQdaCountyRecord,
  HubzoneQdaTractCountySummary,
  HubzoneGovernorCountyRecord,
  HubzoneStateData,
  StateVendorPortal,
  StateCertificationProgram,
  ApexAcceleratorOffice,
  MatchingGuideLink,
  StateContractData,
} from './types';

export const allStateContracts: StateContractData[] = statesRaw as StateContractData[];

export const STATE_SLUGS = allStateContracts.map((s) => s.slug);

export function getStateContractBySlug(slug: string): StateContractData | undefined {
  return allStateContracts.find((s) => s.slug === slug);
}

export function formatExactDollars(dollars: number): string {
  if (dollars >= 1_000_000_000) {
    return `$${(dollars / 1_000_000_000).toFixed(2)}B`;
  }
  if (dollars >= 1_000_000) {
    return `$${(dollars / 1_000_000).toFixed(1)}M`;
  }
  if (dollars >= 1_000) {
    return `$${(dollars / 1_000).toFixed(0)}K`;
  }
  return `$${Math.round(dollars).toLocaleString('en-US')}`;
}
