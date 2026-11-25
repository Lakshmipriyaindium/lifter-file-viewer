import React, { useMemo, useState, useCallback } from 'react';
import type { EvaluatedCriterion, WcagReport } from './types';
import {
  buildKpis,
  buildConformanceLevels,
  buildPourPrinciples,
  buildProjectScore,
  buildEvaluatedCriteria,
} from './utils';
import WcagSummaryCards from './components/WcagSummaryCards';
import ConformanceLevelsCard from './components/ConformanceLevelsCard';
import PourPrinciplesCard from './components/PourPrinciplesCard';
import ProjectScoresCard from './components/ProjectScoresCard';
import CriteriaStatusTable from './components/CriteriaStatusTable';
import CriterionDetailModal from './components/CriterionDetailModal';

interface Props {
  data: WcagReport | null | undefined;
}

const WcagAccessibilityViewer: React.FC<Props> = ({ data }) => {
  const [selectedCriterion, setSelectedCriterion] = useState<EvaluatedCriterion | null>(null);

  // ── Memoized computations (cached until data changes) ──────────────────────
  const kpis = useMemo(() => (data ? buildKpis(data) : []), [data]);
  const conformanceLevels = useMemo(() => (data ? buildConformanceLevels(data) : []), [data]);
  const pourPrinciples = useMemo(() => (data ? buildPourPrinciples(data) : []), [data]);
  const projectScore = useMemo(
    () => (data ? buildProjectScore(data, conformanceLevels) : null),
    [data, conformanceLevels],
  );
  const evaluatedCriteria = useMemo(() => (data ? buildEvaluatedCriteria(data) : []), [data]);

  const handleViewCriterion = useCallback((criterion: EvaluatedCriterion) => {
    setSelectedCriterion(criterion);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedCriterion(null);
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p className="text-gray-500 text-sm">No WCAG report data available.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      {/* Title */}
      <div className="flex items-center gap-2">
        <span className="text-2xl" aria-hidden="true">♿</span>
        <h1 className="text-xl font-bold text-gray-900">WCAG Accessibility Compliance</h1>
      </div>

      {/* KPI Cards */}
      <WcagSummaryCards kpis={kpis} />

      {/* Middle: 3-column grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        <ConformanceLevelsCard levels={conformanceLevels} />
        <PourPrinciplesCard principles={pourPrinciples} />
        {projectScore && <ProjectScoresCard score={projectScore} />}
      </div>

      {/* Criteria table */}
      <CriteriaStatusTable
        criteria={evaluatedCriteria}
        onViewCriterion={handleViewCriterion}
      />

      {/* Detail modal */}
      {selectedCriterion && (
        <CriterionDetailModal
          key={selectedCriterion.id}
          criterion={selectedCriterion}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default WcagAccessibilityViewer;
