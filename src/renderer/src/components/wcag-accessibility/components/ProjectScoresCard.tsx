import React from 'react';
import { Building2 } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';
import { cn } from '../../../lib/utils';
import {
  LEVEL_BADGE_CLASSES,
  LEVEL_BADGE_FALLBACK_CLASS,
  SCORE_TEXT_CLASSES,
} from '../constants';
import type { ProjectScore, WcagCriterion } from '../types';
import { fmtRate, getScoreStatus } from '../utils';

interface Props {
  score: ProjectScore;
}

const levelPills: {
  label: string;
  key: keyof Pick<ProjectScore, 'levelA' | 'levelAA' | 'levelAAA'>;
  level: WcagCriterion['level'];
}[] = [
  { label: 'A', key: 'levelA', level: 'A' },
  { label: 'AA', key: 'levelAA', level: 'AA' },
  { label: 'AAA', key: 'levelAAA', level: 'AAA' },
];

const ProjectScoresCard: React.FC<Props> = ({ score }) => {
  const overallStatus = getScoreStatus(score.overall, score.hasEvaluations ? 1 : 0);

  return (
    <SectionCard
      title="Project Scores"
      icon={<Building2 size={20} className="text-indigo-500" aria-hidden="true" />}
      className="h-full"
    >
      <div className="bg-gray-50/80 border border-gray-100 rounded-xl p-4 space-y-3">
        {/* Project row */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-gray-800 min-w-0 truncate" title={score.name}>
            {score.name}
          </span>
          <span className={cn('shrink-0 text-lg font-bold', SCORE_TEXT_CLASSES[overallStatus])}>
            {fmtRate(score.overall)}
          </span>
        </div>
        {/* Level pills */}
        <div className="flex flex-wrap gap-2">
          {levelPills.map(({ label, key, level }) => {
            const val = score[key];
            return (
              <span
                key={level}
                className={cn(
                  'text-xs font-semibold px-2.5 py-1 rounded-full',
                  LEVEL_BADGE_CLASSES[level] ?? LEVEL_BADGE_FALLBACK_CLASS,
                )}
              >
                {label}: {val != null ? fmtRate(val) : '—'}
              </span>
            );
          })}
        </div>
      </div>
    </SectionCard>
  );
};

export default ProjectScoresCard;
