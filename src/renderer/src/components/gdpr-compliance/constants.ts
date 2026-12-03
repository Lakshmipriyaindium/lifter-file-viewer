import { CheckCircle2, XCircle, AlertTriangle, type LucideIcon } from 'lucide-react';
import type {
  GdprArticleStatus,
  GdprCheckCardConfig,
  GdprCheckKey,
  GdprScoreStatus,
  GdprSeverity,
} from './types';

// ─────────────────────────────────────────────────────────────────────────────
// Severity colour palette & ordering
// ─────────────────────────────────────────────────────────────────────────────

export interface GdprSeverityStyle {
  label: string;      // Title-case display label
  badge: string;      // pill bg + text + border
  text: string;       // plain severity text colour
  rowTint: string;    // row background tint
  pillActive: string; // filter-pill active state
}

export const GDPR_SEVERITY_ORDER: readonly GdprSeverity[] = [
  'CRITICAL',
  'HIGH',
  'MEDIUM',
  'LOW',
];

export const DEFAULT_GDPR_SEVERITY: GdprSeverity = 'MEDIUM';
export const FALLBACK_SEVERITY_RANK = 99;

export const GDPR_SEVERITY_RANK: Record<GdprSeverity, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export const GDPR_SEVERITY_STYLES: Record<GdprSeverity, GdprSeverityStyle> = {
  CRITICAL: {
    label: 'Critical',
    badge: 'bg-red-50 text-red-600 border border-red-200',
    text: 'text-red-600',
    rowTint: 'bg-red-50/50 border-red-200/70',
    pillActive: 'bg-red-600 text-white border-red-600 shadow-sm',
  },
  HIGH: {
    label: 'High',
    badge: 'bg-orange-50 text-orange-600 border border-orange-300',
    text: 'text-orange-600',
    rowTint: 'bg-orange-50/65 border-orange-300/70',
    pillActive: 'bg-orange-600 text-white border-orange-600 shadow-sm',
  },
  MEDIUM: {
    label: 'Medium',
    badge: 'bg-yellow-50 text-yellow-600 border border-yellow-300',
    text: 'text-yellow-600',
    rowTint: 'bg-yellow-50/70 border-yellow-300/80',
    pillActive: 'bg-yellow-500 text-white border-yellow-500 shadow-sm',
  },
  LOW: {
    label: 'Low',
    badge: 'bg-gray-100 text-gray-600 border border-gray-200',
    text: 'text-gray-600',
    rowTint: 'bg-gray-50/80 border-gray-200/70',
    pillActive: 'bg-gray-600 text-white border-gray-600 shadow-sm',
  },
};

export const GDPR_SEVERITY_SUMMARY_KEY: Record<
  GdprSeverity,
  'critical' | 'high' | 'medium' | 'low'
> = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
};

// ─────────────────────────────────────────────────────────────────────────────
// Score threshold → ProgressBar status & pills
// ─────────────────────────────────────────────────────────────────────────────

/** Score thresholds matching the shared ProgressBar status palette */
export const SCORE_PASS_THRESHOLD = 75;
export const SCORE_WARNING_THRESHOLD = 50;

export const SCORE_PILL_CLASSES: Record<GdprScoreStatus, string> = {
  pass: 'bg-green-50 text-green-700 border border-green-200',
  warning: 'bg-amber-50 text-amber-700 border border-amber-200',
  fail: 'bg-red-50 text-red-600 border border-red-200',
};

export const SCORE_TEXT_CLASSES: Record<GdprScoreStatus, string> = {
  pass: 'text-green-600',
  warning: 'text-amber-600',
  fail: 'text-red-600',
};

// ─────────────────────────────────────────────────────────────────────────────
// Unified Article Compliance Status metadata (single source of truth)
// ─────────────────────────────────────────────────────────────────────────────

export interface GdprArticleStatusStyle {
  key: GdprCheckKey;
  label: string;
  caption: string;
  icon: LucideIcon;
  iconClass: string;
  pillClass: string;
}

export const GDPR_ARTICLE_STATUS_STYLES: Record<GdprArticleStatus, GdprArticleStatusStyle> = {
  COMPLIANT: {
    key: 'compliant',
    label: 'Compliant',
    caption: 'Total compliant checks',
    icon: CheckCircle2,
    iconClass: 'text-green-600',
    pillClass: SCORE_PILL_CLASSES.pass,
  },
  'NON-COMPLIANT': {
    key: 'nonCompliant',
    label: 'Non-Compliant',
    caption: 'Total non-compliant checks',
    icon: XCircle,
    iconClass: 'text-red-500',
    pillClass: SCORE_PILL_CLASSES.fail,
  },
  'PARTIALLY COMPLIANT': {
    key: 'partiallyCompliant',
    label: 'Partially Compliant',
    caption: 'Total partially compliant checks',
    icon: AlertTriangle,
    iconClass: 'text-amber-500',
    pillClass: SCORE_PILL_CLASSES.warning,
  },
};

export const ARTICLE_STATUS_FALLBACK_ICON = AlertTriangle;
export const ARTICLE_STATUS_FALLBACK_ICON_CLASS = 'text-gray-400';
export const ARTICLE_STATUS_FALLBACK_PILL_CLASS = 'bg-gray-100 text-gray-600 border border-gray-200';

export const ARTICLE_STATUS_ICON_CLASS: Record<string, string> = {
  COMPLIANT: GDPR_ARTICLE_STATUS_STYLES.COMPLIANT.iconClass,
  'PARTIALLY COMPLIANT': GDPR_ARTICLE_STATUS_STYLES['PARTIALLY COMPLIANT'].iconClass,
  'NON-COMPLIANT': GDPR_ARTICLE_STATUS_STYLES['NON-COMPLIANT'].iconClass,
};

export const ARTICLE_STATUS_PILL_CLASSES: Record<string, string> = {
  COMPLIANT: GDPR_ARTICLE_STATUS_STYLES.COMPLIANT.pillClass,
  'PARTIALLY COMPLIANT': GDPR_ARTICLE_STATUS_STYLES['PARTIALLY COMPLIANT'].pillClass,
  'NON-COMPLIANT': GDPR_ARTICLE_STATUS_STYLES['NON-COMPLIANT'].pillClass,
};

// ─────────────────────────────────────────────────────────────────────────────
// KPI card tokens
// ─────────────────────────────────────────────────────────────────────────────

export const KPI_OVERALL_CARD_CLASS = 'bg-emerald-50/80 border-emerald-200';
export const KPI_OVERALL_VALUE_CLASS = 'text-emerald-600';
export const KPI_OVERALL_CAPTION_CLASS = 'text-emerald-700';

export const KPI_OVERALL_CARD = {
  label: 'Overall Score',
  caption: 'GDPR Score',
  cardClassName: KPI_OVERALL_CARD_CLASS,
  valueClassName: KPI_OVERALL_VALUE_CLASS,
  captionClassName: KPI_OVERALL_CAPTION_CLASS,
} as const;

export const KPI_HEADER_COLORS: Record<GdprCheckKey, string> = {
  compliant: GDPR_ARTICLE_STATUS_STYLES.COMPLIANT.iconClass,
  nonCompliant: GDPR_ARTICLE_STATUS_STYLES['NON-COMPLIANT'].iconClass,
  partiallyCompliant: GDPR_ARTICLE_STATUS_STYLES['PARTIALLY COMPLIANT'].iconClass,
};

export const GDPR_CHECK_CARDS: readonly GdprCheckCardConfig[] = (
  ['COMPLIANT', 'NON-COMPLIANT', 'PARTIALLY COMPLIANT'] as const
).map((status) => {
  const config = GDPR_ARTICLE_STATUS_STYLES[status];
  return {
    key: config.key,
    label: config.label,
    caption: config.caption,
    labelClassName: config.iconClass,
    icon: config.icon,
  };
});

// ─────────────────────────────────────────────────────────────────────────────
// Layout, formatting, and modal theme constants
// ─────────────────────────────────────────────────────────────────────────────

/** Max locations shown before "Show all N" collapse trigger */
export const LOCATIONS_PREVIEW_COUNT = 3;

/** Path segments retained when compacting long file paths */
export const COMPACT_PATH_SEGMENTS = 2;

/** Fallback artifact/project display label when project_path is unavailable */
export const DEFAULT_ARTIFACT_NAME = 'Project';

/** Scroll container max-heights */
export const SCROLL_MAX_HEIGHTS = {
  rights: 'max-h-[260px]',
  issues: 'max-h-[300px]',
  locations: 'max-h-[200px]',
} as const;

/** Modal header colour bands */
export const MODAL_HEADER_CLASSES = {
  articles: 'bg-gradient-to-r from-indigo-600 to-violet-600',
  issues: 'bg-red-600',
} as const;

/** Static UI copy used across GDPR viewer components */
export const GDPR_LABELS = {
  pageTitle: 'GDPR Data Protection Compliance',
  emptyReport: 'No GDPR report data available.',
  articleCardTitle: 'GDPR Article Compliance',
  emptyArticles: 'No article compliance results found.',
  rightsCardTitle: 'Data Subject Rights',
  emptyRights: 'No data subject rights records found.',
  issuesCardTitle: 'Open Compliance Issues',
  emptyIssues: 'No open compliance issues found.',
  viewDetails: 'View Details >',
  allArtifactsValue: 'all',
  allArtifactsLabel: 'All Artifacts',
} as const;
