import type {
  WcagReport,
  WcagKpi,
  ConformanceLevelData,
  PourPrincipleData,
  ProjectScore,
  EvaluatedCriterion,
  WcagPrincipleRaw,
  ScoreStatus,
} from './types';
import { POUR_PRINCIPLE_KEYS, MIN_FAILED_THRESHOLD } from './constants';

/** Extract a human-readable project name from sourceDirectory or artifact_name */
export function getProjectName(report?: WcagReport | null): string {
  if (!report) return 'Project';
  const artifactName = report.reportMetadata?.artifact_name;
  if (artifactName) return artifactName;
  const sourceDirectory = report.reportMetadata?.sourceDirectory ?? '';
  const last = sourceDirectory.split(/[\\/]/).filter(Boolean).pop() ?? '';
  return last
    .replace(/\s*\d+\s*$/, '')
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase()) || 'Project';
}

/** Format a pass rate number to a clean display percentage (e.g. 100%, 99.91%) */
export const fmtRate = (num: number, maxDecimals: number = 2): string => {
  if (isNaN(num)) return '0%';
  return (
    new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxDecimals,
    }).format(num) + '%'
  );
};

/** Natural sort comparator for WCAG criteria IDs (e.g. 1.1.1 < 1.3.1 < 2.1.1) */
export function compareCriteriaId(idA?: string, idB?: string): number {
  if (!idA && !idB) return 0;
  if (!idA) return -1;
  if (!idB) return 1;
  const parts = (id: string) => id.split('.').map((segment) => {
    const num = Number(segment);
    return isNaN(num) ? segment : num;
  });
  const partsA = parts(idA);
  const partsB = parts(idB);
  for (let index = 0; index < Math.max(partsA.length, partsB.length); index++) {
    const segmentA = partsA[index];
    const segmentB = partsB[index];
    if (segmentA === undefined) return -1;
    if (segmentB === undefined) return 1;
    if (typeof segmentA === 'number' && typeof segmentB === 'number') {
      const diff = segmentA - segmentB;
      if (diff !== 0) return diff;
    } else {
      const cmp = String(segmentA).localeCompare(String(segmentB));
      if (cmp !== 0) return cmp;
    }
  }
  return 0;
}

/** Compute overall compliance rate consistently from report metadata or summary fallback */
export function computeOverallRate(report?: WcagReport | null): {
  rate: number;
  hasEvaluations: boolean;
} {
  const totalPassed = report?.reportMetadata?.totalPassed ?? 0;
  const totalFailed = report?.reportMetadata?.totalFailed ?? 0;
  const totalChecked = totalPassed + totalFailed;
  if (totalChecked > 0) {
    return { rate: (totalPassed / totalChecked) * 100, hasEvaluations: true };
  }
  const summaryPassRate = report?.summary?.passRate;
  if (typeof summaryPassRate === 'number' && !isNaN(summaryPassRate)) {
    return { rate: summaryPassRate, hasEvaluations: true };
  }
  return { rate: 0, hasEvaluations: false };
}

/** Determine semantic status for conformance levels and overall score */
export function getScoreStatus(rate: number, totalChecked: number = 1): ScoreStatus {
  if (totalChecked <= 0) return 'neutral';
  if (rate >= 75) return 'pass';
  if (rate >= 50) return 'warning';
  return 'fail';
}

/** Build the 4 top KPI stat cards */
export function buildKpis(report?: WcagReport | null): WcagKpi[] {
  if (!report) return [];
  const totalFailed = report.reportMetadata?.totalFailed ?? 0;
  const criticalIssuesCount = report.summary?.criticalIssuesCount ?? 0;
  const pagesScanned = report.filesAnalyzed?.length ?? 0;
  const { rate } = computeOverallRate(report);

  return [
    {
      label: 'Overall',
      value: fmtRate(rate),
      caption: 'WCAG Score',
      tone: 'info',
      highlight: true,
    },
    {
      label: 'Scanned',
      value: pagesScanned,
      caption: 'Pages Analyzed',
      tone: 'purple',
    },
    {
      label: 'Issues',
      value: totalFailed,
      caption: 'Total Issues Found',
      tone: totalFailed > 0 ? 'warning' : 'pass',
    },
    {
      label: 'Critical',
      value: criticalIssuesCount,
      caption: 'Critical Issues',
      tone: criticalIssuesCount > 0 ? 'fail' : 'pass',
    },
  ];
}

/** Aggregate passed/failed counts per conformance level across ALL principles */
export function buildConformanceLevels(report?: WcagReport | null): ConformanceLevelData[] {
  const counts: Record<string, { passed: number; failed: number }> = {
    A: { passed: 0, failed: 0 },
    AA: { passed: 0, failed: 0 },
    AAA: { passed: 0, failed: 0 },
  };

  if (report?.pourBreakdown) {
    for (const key of POUR_PRINCIPLE_KEYS) {
      const principle = report.pourBreakdown[key];
      if (!principle) continue;
      for (const criterion of principle.criteria ?? []) {
        const level = criterion?.level;
        if (!level || !counts[level]) continue;
        for (const evidenceItem of criterion.evidence ?? []) {
          if (evidenceItem?.status === 'Passed') counts[level].passed++;
          else if (evidenceItem?.status === 'Failed') counts[level].failed++;
        }
      }
    }
  }

  return (['A', 'AA', 'AAA'] as const).map((level) => {
    const { passed, failed } = counts[level];
    const total = passed + failed;
    return { level, passed, failed, rate: total > 0 ? (passed / total) * 100 : 0 };
  });
}

/** Build POUR principles data for radar + issue summary grid */
export function buildPourPrinciples(report?: WcagReport | null): PourPrincipleData[] {
  return POUR_PRINCIPLE_KEYS.map((key) => {
    const principle: WcagPrincipleRaw | undefined = report?.pourBreakdown?.[key];
    const passed = principle?.summary?.passed ?? 0;
    const failed = principle?.summary?.failed ?? 0;
    const total = passed + failed;
    const score = total > 0 ? (passed / total) * 100 : 0;
    return {
      key,
      label: principle?.principleName ?? key.charAt(0).toUpperCase() + key.slice(1),
      score,
      issues: failed,
    };
  });
}

/** Derive project-level scores from conformance data + per-level breakdowns */
export function buildProjectScore(
  report?: WcagReport | null,
  conformanceLevels: ConformanceLevelData[] = [],
): ProjectScore {
  const projectName = getProjectName(report);
  const { rate: overall, hasEvaluations } = computeOverallRate(report);

  const getRate = (level: 'A' | 'AA' | 'AAA'): number | null => {
    const data = conformanceLevels.find((item) => item.level === level);
    if (!data || (data.passed === 0 && data.failed === 0)) return null;
    return data.rate;
  };

  return {
    name: projectName,
    overall,
    hasEvaluations,
    levelA: getRate('A'),
    levelAA: getRate('AA'),
    levelAAA: getRate('AAA'),
  };
}

/** Flatten all evaluated criteria (passed > 0 || failed > 0) into a sorted list */
export function buildEvaluatedCriteria(report?: WcagReport | null): EvaluatedCriterion[] {
  const projectName = getProjectName(report);
  const result: EvaluatedCriterion[] = [];

  if (report?.pourBreakdown) {
    for (const key of POUR_PRINCIPLE_KEYS) {
      const principle = report.pourBreakdown[key];
      if (!principle) continue;
      for (const criterion of principle.criteria ?? []) {
        if (!criterion) continue;
        const evidence = criterion.evidence ?? [];
        let passed = 0;
        let failed = 0;
        for (const item of evidence) {
          if (item?.status === 'Passed') passed++;
          else if (item?.status === 'Failed') failed++;
        }
        // Only include criteria that were actually evaluated (have passed or failed)
        if (passed === 0 && failed === 0) continue;

        const isFailed =
          failed > 0 &&
          (passed === 0 || failed >= passed || failed >= MIN_FAILED_THRESHOLD);

        result.push({
          id: criterion.id ?? '',
          name: criterion.name ?? '',
          level: criterion.level ?? 'A',
          description: criterion.description ?? '',
          passed,
          failed,
          principleKey: key,
          principleName: principle.principleName ?? key,
          evidence,
          projectName,
          overallStatus: isFailed ? 'Failed' : 'Passed',
        });
      }
    }
  }

  return result.sort((first, second) => compareCriteriaId(first.id, second.id));
}

/** Format a file path to show only the last 3 segments for readability */
export function formatFilePath(filePath?: string): string {
  if (!filePath) return '';
  const parts = filePath.replace(/\\/g, '/').split('/').filter(Boolean);
  return parts.slice(-3).join('/');
}
