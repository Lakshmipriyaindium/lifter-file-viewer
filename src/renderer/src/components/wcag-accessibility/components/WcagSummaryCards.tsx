import React from 'react';
import StatCard from '../../shared/StatCard';
import { KPI_TONE_CLASSES } from '../constants';
import type { WcagKpi } from '../types';

interface Props {
  kpis: WcagKpi[];
}

const WcagSummaryCards: React.FC<Props> = ({ kpis }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {kpis.map((kpi) => (
      <StatCard
        key={kpi.label}
        label={kpi.label}
        value={kpi.value}
        caption={kpi.caption}
        valueClassName={KPI_TONE_CLASSES[kpi.tone]}
        className={kpi.highlight ? 'bg-blue-100/80 border-blue-200/80' : undefined}
      />
    ))}
  </div>
);

export default WcagSummaryCards;
