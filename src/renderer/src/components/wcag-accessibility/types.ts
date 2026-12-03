// Raw JSON types
export interface WcagEvidenceItem {
  file: string;
  line: number;
  code: string;
  status: 'Passed' | 'Failed' | 'Not Applicable';
  remarks: string;
}

export interface WcagCriterion {
  id: string;
  name: string;
  level: 'A' | 'AA' | 'AAA';
  description: string;
  evidence: WcagEvidenceItem[];
}

export interface WcagPrincipleRaw {
  principleId: string;
  principleName: string;
  summary: { totalCriteria: number; passed: number; failed: number; notApplicable: number };
  criteria: WcagCriterion[];
}

export interface WcagReportMetadata {
  generatedAt: string;
  agentVersion: string;
  sourceDirectory: string;
  artifact_id: string | null;
  artifact_name: string | null;
  wcagVersion: string;
  conformanceLevels: string[];
  totalCriteriaEvaluated: number;
  totalPassed: number;
  totalFailed: number;
  totalNotApplicable: number;
}

export interface WcagSummary {
  overallStatus: string;
  passRate: number;
  criticalIssuesCount: number;
}

export interface WcagFileAnalyzed {
  path: string;
  type: string;
  criteriaEvaluated: string[];
}

export interface WcagReport {
  reportMetadata: WcagReportMetadata;
  summary: WcagSummary;
  pourBreakdown: {
    perceivable: WcagPrincipleRaw;
    operable: WcagPrincipleRaw;
    understandable: WcagPrincipleRaw;
    robust: WcagPrincipleRaw;
  };
  filesAnalyzed: WcagFileAnalyzed[];
  configurationUsed: { wcagVersion: string; conformanceLevels: string[]; criteriaCount: number };
}

// Computed/derived types for UI
export type ScoreStatus = 'neutral' | 'pass' | 'warning' | 'fail';
export type KpiTone = 'info' | 'purple' | 'pass' | 'warning' | 'fail';

export interface WcagKpi {
  label: string;
  value: string | number;
  caption: string;
  tone: KpiTone;
  highlight?: boolean;
}

export interface ConformanceLevelData {
  level: 'A' | 'AA' | 'AAA';
  passed: number;
  failed: number;
  rate: number; // 0-100
}

export interface PourPrincipleData {
  key: 'perceivable' | 'operable' | 'understandable' | 'robust';
  label: string;
  score: number;    // 0-100 for radar
  issues: number;   // failed count
}

export interface ProjectScore {
  name: string;
  overall: number;
  hasEvaluations: boolean;
  levelA: number | null;
  levelAA: number | null;
  levelAAA: number | null;
}

export interface EvaluatedCriterion {
  id: string;
  name: string;
  level: 'A' | 'AA' | 'AAA';
  description: string;
  passed: number;
  failed: number;
  principleKey: 'perceivable' | 'operable' | 'understandable' | 'robust';
  principleName: string;
  evidence: WcagEvidenceItem[];
  projectName: string;
  /** Failed when failed > 0 and (passed === 0, failed >= passed, or failed >= MIN_FAILED_THRESHOLD) */
  overallStatus: 'Passed' | 'Failed';
}

// Filter types
export type StatusFilter = 'all' | 'Passed' | 'Failed';
export type LevelFilter = 'all' | 'A' | 'AA' | 'AAA';
export type EvidenceFilter = 'all' | 'Passed' | 'Failed';
