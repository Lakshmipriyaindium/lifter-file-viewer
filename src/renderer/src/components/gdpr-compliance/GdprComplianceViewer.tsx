import React, { useMemo, useState, useCallback } from 'react';
import { Shield } from 'lucide-react';
import type { GdprReport, GdprModalType } from './types';
import { GDPR_LABELS } from './constants';
import {
  getArtifactName,
  buildGdprKpis,
  buildEnrichedGdprData,
  resolveArtifactOptions,
} from './utils';
import GdprSummaryCards from './components/GdprSummaryCards';
import ArticleComplianceCard from './components/ArticleComplianceCard';
import DataSubjectRightsCard from './components/DataSubjectRightsCard';
import OpenComplianceIssuesCard from './components/OpenComplianceIssuesCard';
import ArticleComplianceModal from './components/ArticleComplianceModal';
import ComplianceIssuesModal from './components/ComplianceIssuesModal';

interface Props {
  data: GdprReport | null | undefined;
}

const EMPTY_KPIS = { overallScore: 0, compliant: 0, nonCompliant: 0, partiallyCompliant: 0 };
const EMPTY_ENRICHED = {
  articles: [],
  issues: [],
  issueSummary: { total: 0, critical: 0, high: 0, medium: 0, low: 0 },
};

const GdprComplianceViewer: React.FC<Props> = ({ data }) => {
  const [activeModal, setActiveModal] = useState<GdprModalType>(null);

  // ── Memoised derivations (recalculated only when relevant report slices change) ──
  const artifactName = useMemo(() => getArtifactName(data?.project_path), [data?.project_path]);

  const kpis = useMemo(() => (data ? buildGdprKpis(data) : EMPTY_KPIS), [data]);

  const { articles, issues, issueSummary } = useMemo(
    () => (data ? buildEnrichedGdprData(data) : EMPTY_ENRICHED),
    [data],
  );

  const artifacts = useMemo(
    () =>
      resolveArtifactOptions(data?.artifacts, artifactName, [
        ...issues,
        ...articles.flatMap((article) => article.findings),
      ]),
    [data?.artifacts, artifactName, issues, articles],
  );

  const rights = useMemo(
    () => (Array.isArray(data?.dataSubjectRights) ? data.dataSubjectRights : []),
    [data?.dataSubjectRights],
  );

  // ── Stable callbacks ────────────────────────────────────────────────────────
  const handleCloseModal = useCallback(() => setActiveModal(null), []);
  const handleOpenArticles = useCallback(() => setActiveModal('articles'), []);
  const handleOpenIssues = useCallback(() => setActiveModal('issues'), []);

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p className="text-gray-500 text-sm">{GDPR_LABELS.emptyReport}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex items-center gap-2">
        <Shield size={22} className="text-emerald-600 shrink-0" aria-hidden="true" />
        <h1 className="text-xl font-bold text-gray-900">{GDPR_LABELS.pageTitle}</h1>
      </div>

      {/* ── Summary KPI cards ── */}
      <GdprSummaryCards {...kpis} />

      {/* ── 2-column grid: Article compliance + Data Subject Rights ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ArticleComplianceCard
          articles={articles}
          onViewDetails={handleOpenArticles}
        />
        <DataSubjectRightsCard
          rights={rights}
          artifactName={artifactName}
        />
      </div>

      {/* ── Full-width Open Compliance Issues ── */}
      <OpenComplianceIssuesCard
        issues={issues}
        artifactName={artifactName}
        onViewDetails={handleOpenIssues}
      />

      {/* ── Active modal (single state, one modal at a time) ── */}
      {activeModal === 'articles' && (
        <ArticleComplianceModal
          articles={articles}
          artifactName={artifactName}
          artifacts={artifacts}
          onClose={handleCloseModal}
        />
      )}
      {activeModal === 'issues' && (
        <ComplianceIssuesModal
          issues={issues}
          issueSummary={issueSummary}
          artifactName={artifactName}
          artifacts={artifacts}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default GdprComplianceViewer;
