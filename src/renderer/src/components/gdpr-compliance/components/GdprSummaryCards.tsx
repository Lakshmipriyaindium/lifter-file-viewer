import React from 'react';
import { Shield } from 'lucide-react';
import StatCard from '../../shared/StatCard';
import { GDPR_CHECK_CARDS, KPI_OVERALL_CARD } from '../constants';
import { normaliseScore } from '../utils';
import type { GdprSummaryCardProps } from '../types';

const GdprSummaryCards: React.FC<GdprSummaryCardProps> = ({
  overallScore,
  compliant,
  nonCompliant,
  partiallyCompliant,
}) => {
  const counts = { compliant, nonCompliant, partiallyCompliant };
  const safeOverallScore = normaliseScore(overallScore);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Overall score — mint green card */}
      <StatCard
        label={KPI_OVERALL_CARD.label}
        value={`${safeOverallScore}%`}
        caption={KPI_OVERALL_CARD.caption}
        icon={<Shield size={16} className={KPI_OVERALL_CARD.valueClassName} aria-hidden="true" />}
        className={KPI_OVERALL_CARD.cardClassName}
        valueClassName={KPI_OVERALL_CARD.valueClassName}
        captionClassName={KPI_OVERALL_CARD.captionClassName}
      />

      {GDPR_CHECK_CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <StatCard
            key={card.key}
            label={card.label}
            value={counts[card.key]}
            caption={card.caption}
            icon={<Icon size={16} className={card.labelClassName} aria-hidden="true" />}
            labelClassName={card.labelClassName}
          />
        );
      })}
    </div>
  );
};

export default GdprSummaryCards;
