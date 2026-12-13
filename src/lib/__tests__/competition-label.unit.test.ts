import { describe, expect, it } from 'vitest';
import {
  competitionLabel,
  competitionTone,
  summarizeReportedCompetition,
} from '@/lib/competition-label';

describe('competition labels', () => {
  it('does not call a missing level high competition', () => {
    expect(competitionTone(undefined)).toBe('unknown');
    expect(competitionTone(null)).toBe('unknown');
    expect(competitionLabel(undefined)).toBe('Not reported');
  });

  it('keeps an explicit high level as high competition', () => {
    expect(competitionTone('high')).toBe('high');
    expect(competitionLabel('high')).toBe('High Competition');
    expect(competitionLabel('sole_source')).toBe('Sole Source');
    expect(competitionLabel('low')).toBe('Low Competition');
    expect(competitionLabel('medium')).toBe('Medium');
  });

  it('does not report a sole-source count of zero when no award carried a level', () => {
    const summary = summarizeReportedCompetition([
      { competitionLevel: undefined },
      {},
    ]);
    expect(summary).toEqual({
      competitionReported: false,
      soleSourceCount: null,
      lowCompetitionCount: null,
    });
  });

  it('counts sole-source awards only when the feed actually reported competition', () => {
    const summary = summarizeReportedCompetition([
      { competitionLevel: 'sole_source' },
      { competitionLevel: 'high' },
      { competitionLevel: 'low' },
      { competitionLevel: undefined },
    ]);
    expect(summary).toEqual({
      competitionReported: true,
      soleSourceCount: 1,
      lowCompetitionCount: 1,
    });
  });
});
