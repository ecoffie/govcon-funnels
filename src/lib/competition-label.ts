/**
 * Competition labels for the expiring-contracts tool.
 *
 * USASpending's award search does not include bid counts or extent-competed,
 * so those awards have no competitionLevel. A missing level is "not reported".
 * It must not fall through to "High Competition" — that badge is only for an
 * explicit `high` value.
 */

export type CompetitionLevel = 'sole_source' | 'low' | 'medium' | 'high';
export type CompetitionTone = CompetitionLevel | 'unknown';

export function competitionTone(level: string | null | undefined): CompetitionTone {
  if (level === 'sole_source' || level === 'low' || level === 'medium' || level === 'high') {
    return level;
  }
  return 'unknown';
}

export function competitionLabel(level: string | null | undefined): string {
  switch (competitionTone(level)) {
    case 'sole_source':
      return 'Sole Source';
    case 'low':
      return 'Low Competition';
    case 'medium':
      return 'Medium';
    case 'high':
      return 'High Competition';
    default:
      return 'Not reported';
  }
}

export function summarizeReportedCompetition(
  contracts: Array<{ competitionLevel?: string | null }>,
): {
  competitionReported: boolean;
  soleSourceCount: number | null;
  lowCompetitionCount: number | null;
} {
  const reported = contracts.some((c) => competitionTone(c.competitionLevel) !== 'unknown');
  if (!reported) {
    return { competitionReported: false, soleSourceCount: null, lowCompetitionCount: null };
  }
  return {
    competitionReported: true,
    soleSourceCount: contracts.filter((c) => c.competitionLevel === 'sole_source').length,
    lowCompetitionCount: contracts.filter((c) => c.competitionLevel === 'low').length,
  };
}
