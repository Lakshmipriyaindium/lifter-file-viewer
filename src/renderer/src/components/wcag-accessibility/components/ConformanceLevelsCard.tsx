import React from 'react';
import { Target } from 'lucide-react';
import SectionCard from '../../shared/SectionCard';
import ProgressBar from '../../shared/ProgressBar';
import { cn } from '../../../lib/utils';
import { SCORE_TEXT_CLASSES } from '../constants';
import { fmtRate, getScoreStatus } from '../utils';
import type { ConformanceLevelData } from '../types';
import StatusLabel from './StatusLabel';

interface Props {
  levels: ConformanceLevelData[];
}

const ConformanceLevelsCard: React.FC<Props> = ({ levels }) => (
  <SectionCard
    title="Conformance Levels"
    icon={<Target size={20} className="text-blue-500" aria-hidden="true" />}
    className="h-full"
  >
    <div className="space-y-3">
      {levels.map(({ level, passed, failed, rate }) => {
        const status = getScoreStatus(rate, passed + failed);
        return (
          <div
            key={level}
            className="bg-gray-50/80 border border-gray-100 rounded-xl p-3.5 space-y-2"
          >
            {/* Row header */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800">Level {level}</span>
              </div>
              <span className={cn('font-bold', SCORE_TEXT_CLASSES[status])}>{fmtRate(rate)}</span>
            </div>
            {/* Passed/Failed counts */}
            <div className="flex items-center justify-between text-xs text-gray-600">
              <StatusLabel status="pass" label={`${passed.toLocaleString()} Passed`} className="font-normal" />
              <StatusLabel status="fail" label={`${failed.toLocaleString()} Failed`} className="font-normal" />
            </div>
            {/* Progress bar */}
            <ProgressBar value={rate} status={status} />
          </div>
        );
      })}
    </div>
  </SectionCard>
);

export default ConformanceLevelsCard;
