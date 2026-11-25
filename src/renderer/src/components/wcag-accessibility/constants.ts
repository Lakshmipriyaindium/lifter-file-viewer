import type {
  StatusFilter,
  LevelFilter,
  EvidenceFilter,
  WcagCriterion,
  ScoreStatus,
  KpiTone,
} from './types';

export const POUR_PRINCIPLE_KEYS = ['perceivable', 'operable', 'understandable', 'robust'] as const;

export const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'Passed', label: 'Passed' },
  { key: 'Failed', label: 'Failed' },
];

export const LEVEL_FILTERS: { key: LevelFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'A', label: 'A' },
  { key: 'AA', label: 'AA' },
  { key: 'AAA', label: 'AAA' },
];

export const CRITERIA_PAGE_SIZE = 8;
export const EVIDENCE_PAGE_SIZE = 10;

export const LEVEL_BADGE_CLASSES: Record<WcagCriterion['level'], string> = {
  A: 'bg-green-100 text-green-700 border border-green-200',
  AA: 'bg-blue-100 text-blue-700 border border-blue-200',
  AAA: 'bg-purple-100 text-purple-700 border border-purple-200',
};

export const LEVEL_BADGE_FALLBACK_CLASS = 'bg-gray-100 text-gray-700 border border-gray-200';

export const SCORE_TEXT_CLASSES: Record<ScoreStatus, string> = {
  neutral: 'text-gray-500',
  pass: 'text-green-700',
  warning: 'text-amber-800',
  fail: 'text-red-700',
};

export const KPI_TONE_CLASSES: Record<KpiTone, string> = {
  info: 'text-blue-600',
  purple: 'text-purple-600',
  pass: 'text-green-700',
  warning: 'text-orange-600',
  fail: 'text-red-600',
};

export const EVIDENCE_FILTERS: { key: EvidenceFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'Passed', label: 'Passed' },
  { key: 'Failed', label: 'Failed' },
];

export const MIN_FAILED_THRESHOLD = 6;

export const POUR_RADAR_COLOR = '#6366f1'; // indigo-500
