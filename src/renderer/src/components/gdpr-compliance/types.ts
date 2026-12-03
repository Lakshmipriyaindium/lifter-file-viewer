import type { LucideIcon } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Raw JSON types — mirrors gdpr_report_*.json exactly
// ─────────────────────────────────────────────────────────────────────────────

export interface GdprLocation {
  file_path: string;
  line_range: string;
}

export interface GdprFindingRaw {
  issue: string;
  evidence: string;
  locations?: GdprLocation[];
  recommendation: string;
  risk?: string;
  artifact?: string;
}

export interface GdprArticleResultRaw {
  article: string;
  principle: string;
  compliance_score: number;
  status: string;
  findings?: GdprFindingRaw[];
  confidence?: string;
  artifact?: string;
}

export interface GdprDataSubjectRight {
  right: string;
  implemented: boolean;
  automationLevel?: number;
  avgResponseTime?: string;
  requests?: number;
  recommendations?: string[];
}

export interface GdprOpenIssueRaw {
  severity: string;
  issue: string;
  article: string;
  principle: string;
  evidence: string;
  locations?: GdprLocation[];
  recommendation: string;
  artifact?: string;
}

export interface GdprReport {
  project_path?: string;
  artifacts?: string[];
  timestamp?: string;
  overall_score?: number;
  results?: GdprArticleResultRaw[];
  dataSubjectRights?: GdprDataSubjectRight[];
  openComplianceIssues?: GdprOpenIssueRaw[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Derived / UI types
// ─────────────────────────────────────────────────────────────────────────────

/** Canonical severity levels used throughout the GDPR viewer */
export type GdprSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

/** Canonical GDPR article compliance statuses */
export type GdprArticleStatus = 'COMPLIANT' | 'PARTIALLY COMPLIANT' | 'NON-COMPLIANT';

/** Semantic score status used by ProgressBar, score text, and score pills */
export type GdprScoreStatus = 'pass' | 'warning' | 'fail';

/** @deprecated Prefer GdprScoreStatus */
export type GdprProgressStatus = GdprScoreStatus;

/** Active modal discriminated union */
export type GdprModalType = 'articles' | 'issues' | null;

/**
 * Unified finding — merges data from results[].findings (has risk)
 * and openComplianceIssues (has severity) via cross-matching in utils.ts
 */
export interface GdprEnrichedFinding {
  id: string;
  article: string;
  principle: string;
  severity: GdprSeverity;
  issue: string;
  evidence: string;
  locations: GdprLocation[];
  recommendation: string;
  risk?: string;
  artifact?: string;
  artifacts?: string[];
}

/** Article with pre-computed display label and enriched findings */
export interface GdprEnrichedArticle {
  article: string;
  /** Short tab label e.g. "Art. 5" */
  shortLabel: string;
  principle: string;
  complianceScore: number;
  status: string;
  findings: GdprEnrichedFinding[];
  artifacts: string[];
}

/** Counts for the ComplianceIssuesModal filter pills */
export interface GdprIssueSummary {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface GdprSummaryCardProps {
  overallScore: number;
  compliant: number;
  nonCompliant: number;
  partiallyCompliant: number;
}

/** Keys for the three compliance-check summary cards */
export type GdprCheckKey = 'compliant' | 'nonCompliant' | 'partiallyCompliant';

/** Static descriptor for a GDPR compliance-check summary card */
export interface GdprCheckCardConfig {
  key: GdprCheckKey;
  label: string;
  caption: string;
  labelClassName: string;
  icon: LucideIcon;
}
