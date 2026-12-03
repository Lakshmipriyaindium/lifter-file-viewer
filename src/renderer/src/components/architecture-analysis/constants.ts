import type { ChecklistFilter } from './types';
export { STATUS_STYLES, getStatusStyle, type StatusStyle } from '../shared/statusStyles';

export const CHECKLIST_FILTERS: { key: ChecklistFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'fail', label: 'Failed' },
  { key: 'warning', label: 'Warnings' },
  { key: 'pass', label: 'Passed' },
];

export const CHECKLIST_PREVIEW_COUNT = 8;
export const READINESS_SCROLL_MAX_H = 'max-h-[520px]';
export const DIAGRAM_HEIGHT = 'h-[520px]';
export const SCORE_THRESHOLDS = { good: 70, fair: 40 };
