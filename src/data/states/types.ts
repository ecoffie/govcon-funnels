export interface SourceAttribution {
  sourceName: string;
  sourceUrl: string;
  period: string;
  checkedDate: string; // YYYY-MM-DD
}

export interface AgencySpendingRecord {
  rank: number;
  name: string;
  code: string;
  dollars: number;
  awardCount: number;
}

export interface SubAgencySpendingRecord {
  rank: number;
  name: string;
  code: string;
  dollars: number;
}

export interface NaicsSpendingRecord {
  rank: number;
  code: string;
  name: string;
  dollars: number;
}

export interface HubzoneCountyRecord {
  county: string;
  fips: string;
  basis: string;
  addedJuly2023: boolean;
}

export interface HubzoneQctCountySummary {
  county: string;
  tractCount: number;
}

export interface HubzoneQdaCountyRecord {
  county: string;
  fips: string;
  incident: string;
  expires: string;
}

export interface HubzoneQdaTractCountySummary {
  county: string;
  tractCount: number;
  incident: string;
  expires: string;
}

export interface HubzoneGovernorCountyRecord {
  county: string;
  approved: string;
  expires: string;
}

export interface HubzoneStateData {
  qnmcCountyCount: number;
  qnmcCounties: HubzoneCountyRecord[];
  qctTractCount: number;
  qctCountyCount: number;
  topQctCounties: HubzoneQctCountySummary[];
  qdaCountyCount: number;
  qdaCounties: HubzoneQdaCountyRecord[];
  qdaTractCount: number;
  qdaTractCounties: HubzoneQdaTractCountySummary[];
  governorDesignatedCounties: HubzoneGovernorCountyRecord[];
  governorDesignatedTractCount: number;
  governorDesignatedTractCounties: HubzoneQctCountySummary[];
  indianLandsCount: number;
  indianLands: string[];
  nextScheduledMajorUpdate: string;
  sbaCycleNote: string;
  source: SourceAttribution;
  indianLandsSource?: SourceAttribution;
}

export interface StateVendorPortal {
  portalName: string;
  agencyName: string;
  registrationUrl: string;
  bidBoardName?: string;
  bidBoardUrl?: string;
  registrationDetails: string;
  source: SourceAttribution;
}

export interface StateCertificationProgram {
  name: string;
  acronym?: string;
  category: 'Small' | 'Minority' | 'Women' | 'Veteran' | 'Disadvantaged' | 'Multi-Category';
  administeringAgency: string;
  summary: string;
  officialUrl: string;
  source: SourceAttribution;
}

export interface ApexAcceleratorOffice {
  name: string;
  location: string;
  hostOrCoverage?: string;
  url: string;
  source: SourceAttribution;
}

export interface MatchingGuideLink {
  slug: string;
  title: string;
  reason: string;
}

export interface StateContractData {
  slug: string;
  code: string;
  name: string;
  countyTerm: 'County' | 'Parish';
  twoSentenceAnswer: string;
  federalSpending: {
    fiscalYear: number;
    totalDollars: number;
    totalAwards: number;
    largestBuyer: string;
    largestBuyerDollars: number;
    largestBuyerAwards: number;
    largestBuyerSharePct: number;
    topAgencies: AgencySpendingRecord[];
    topSubAgencies: SubAgencySpendingRecord[];
    topNaics: NaicsSpendingRecord[];
    stateBuyerNote: string;
    source: SourceAttribution;
  };
  samRegistration: {
    portalUrl: string;
    summary: string;
    source: SourceAttribution;
  };
  vendorPortal: StateVendorPortal;
  hubzone: HubzoneStateData;
  certifications: {
    overview: string;
    programs: StateCertificationProgram[];
    source: SourceAttribution;
  };
  apexAccelerators: {
    overview: string;
    nationalDirectoryUrl: string;
    stateProgramUrl?: string;
    offices: ApexAcceleratorOffice[];
    source: SourceAttribution;
  };
  mindyTopContractorsUrl: string;
  matchingGuides: MatchingGuideLink[];
}
