import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  ChartNoAxesColumn,
  AlertTriangle,
  Logs,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import GdprModalShell from './GdprModalShell';
import FindingAccordionItem from './FindingAccordionItem';
import ModalStatBox from './ModalStatBox';
import ArtifactFilterSelect from './ArtifactFilterSelect';
import ProgressBar from '../../shared/ProgressBar';
import {
  formatArticleListSubtitle,
  getScoreStatus,
  matchesArtifactFilter,
  normaliseArticleStatus,
  normaliseScore,
  resolveArtifactOptions,
} from '../utils';
import {
  ARTICLE_STATUS_FALLBACK_PILL_CLASS,
  GDPR_ARTICLE_STATUS_STYLES,
  GDPR_LABELS,
  MODAL_HEADER_CLASSES,
  SCORE_TEXT_CLASSES,
} from '../constants';
import type { GdprEnrichedArticle } from '../types';

interface Props {
  articles: GdprEnrichedArticle[];
  artifactName: string;
  artifacts?: string[];
  onClose: () => void;
}

const ArticleComplianceModal: React.FC<Props> = ({
  articles,
  artifactName,
  artifacts,
  onClose,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [selectedArtifact, setSelectedArtifact] = useState<string>(
    GDPR_LABELS.allArtifactsValue,
  );

  const safeSelectedIdx = selectedIdx < articles.length ? selectedIdx : 0;
  const selected = articles[safeSelectedIdx];

  const artifactOptions = useMemo(
    () =>
      resolveArtifactOptions(
        artifacts,
        artifactName,
        articles.flatMap((article) => article.findings),
      ),
    [artifacts, artifactName, articles],
  );

  const filteredFindings = useMemo(
    () =>
      selected
        ? selected.findings.filter((finding) => matchesArtifactFilter(finding, selectedArtifact))
        : [],
    [selected, selectedArtifact],
  );

  const subtitle = useMemo(() => formatArticleListSubtitle(articles), [articles]);

  if (!selected) {
    return (
      <GdprModalShell
        headerClassName={MODAL_HEADER_CLASSES.articles}
        icon={<ClipboardCheck size={22} className="text-white" />}
        title={GDPR_LABELS.articleCardTitle}
        subtitle={subtitle}
        onClose={onClose}
      >
        <p className="text-sm text-gray-400 text-center py-8">
          {GDPR_LABELS.emptyArticles}
        </p>
      </GdprModalShell>
    );
  }

  // ── KPI calculations ──
  const avgScore = articles.length
    ? Math.round(
      articles.reduce((sum, article) => sum + normaliseScore(article.complianceScore), 0) /
      articles.length,
    )
    : 0;
  const avgScoreStatus = getScoreStatus(avgScore);
  const avgScoreColorClass = SCORE_TEXT_CLASSES[avgScoreStatus];
  const totalFindings = articles.reduce((sum, article) => sum + article.findings.length, 0);

  // ── Selected article derived (score & status evaluated independently) ──
  const scoreStatus = getScoreStatus(selected.complianceScore);
  const scoreTextClass = SCORE_TEXT_CLASSES[scoreStatus];
  const canonicalStatus = normaliseArticleStatus(selected.status);
  const statusPillClass = canonicalStatus
    ? GDPR_ARTICLE_STATUS_STYLES[canonicalStatus].pillClass
    : ARTICLE_STATUS_FALLBACK_PILL_CLASS;
  const selectedArtifacts = resolveArtifactOptions(
    selected.artifacts,
    artifactName,
    selected.findings,
  );
  const evaluatedArtifacts =
    selectedArtifacts.length > 0 ? selectedArtifacts : artifactOptions;
  const evaluatedArtifactCount = evaluatedArtifacts.length;

  return (
    <GdprModalShell
      headerClassName={MODAL_HEADER_CLASSES.articles}
      icon={<ClipboardCheck size={22} className="text-white" />}
      title={GDPR_LABELS.articleCardTitle}
      subtitle={subtitle}
      onClose={onClose}
    >
      {/* ── 4 KPI stat boxes ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <ModalStatBox
          icon={ClipboardCheck}
          label="Articles"
          value={articles.length}
          valueClassName="text-indigo-600"
          className="py-2 px-4"
        />
        <ModalStatBox
          icon={ChartNoAxesColumn}
          label="Avg. Score"
          value={`${avgScore}%`}
          valueClassName={avgScoreColorClass}
          className="py-2 px-4"
        />
        <ModalStatBox
          icon={AlertTriangle}
          label="Total Findings"
          value={totalFindings}
          valueClassName="text-orange-500"
          className="py-2 px-4"
        />
        <ModalStatBox
          icon={Logs}
          label="Artifacts"
          value={artifactOptions.length}
          valueClassName="text-blue-500"
          className="py-2 px-4"
        />
      </div>

      {/* ── Article tabs (JSON order) ── */}
      <div
        role="tablist"
        aria-label="GDPR articles"
        className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1 overflow-x-auto"
      >
        {articles.map((article, index) => {
          const isSelected = index === safeSelectedIdx;
          return (
            <button
              key={`${article.article}-${index}`}
              id={`gdpr-article-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="gdpr-article-tabpanel"
              onClick={() => setSelectedIdx(index)}
              className={cn(
                'flex-1 min-w-fit px-3 py-1.5 rounded-lg text-xs border whitespace-nowrap inline-flex items-baseline justify-center gap-1 transition-all duration-150',
                isSelected
                  ? 'bg-white text-gray-900 font-bold border-gray-200/80 shadow-sm'
                  : 'bg-transparent text-gray-600 font-semibold border-transparent hover:text-gray-900 hover:bg-white/50',
              )}
            >
              <span>{article.shortLabel}</span>
              <span
                className={cn(
                  'text-[10px] font-medium',
                  isSelected ? 'text-orange-600' : 'text-gray-400',
                )}
              >
                {article.complianceScore}%
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Selected article panel ── */}
      <div
        id="gdpr-article-tabpanel"
        role="tabpanel"
        aria-labelledby={`gdpr-article-tab-${safeSelectedIdx}`}
        className="space-y-5"
      >
        <div className="bg-gray-50/70 border border-gray-200 rounded-xl p-4 space-y-3">
          {/* Title — principle + score + metadata */}
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base font-bold text-gray-900">
                {selected.article} — {selected.principle}
              </h3>
              <span className={cn('text-base font-bold shrink-0', scoreTextClass)}>
                {selected.complianceScore}%
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {selected.findings.length}{' '}
              {selected.findings.length === 1 ? 'finding' : 'findings'} ·{' '}
              {evaluatedArtifactCount}{' '}
              {evaluatedArtifactCount === 1 ? 'artifact' : 'artifacts'} evaluated
            </p>
          </div>

          {/* Progress bar */}
          <ProgressBar value={selected.complianceScore} status={scoreStatus} />

          {/* Evaluated artifact score card(s) */}
          {evaluatedArtifacts.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {evaluatedArtifacts.map((name) => (
                <div
                  key={name}
                  className="bg-white border border-gray-200/80 rounded-xl px-3.5 py-2.5 w-full sm:w-fit sm:min-w-[220px]"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="text-xs font-semibold text-gray-800">{name}</p>
                    <span className={cn('text-xs font-bold shrink-0', scoreTextClass)}>
                      {selected.complianceScore}%
                    </span>
                  </div>
                  <span
                    className={cn(
                      'inline-block mt-2 text-[11px] font-semibold px-2 py-0.5 rounded-full border',
                      statusPillClass,
                    )}
                  >
                    {selected.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Findings accordion ── */}
        {selected.findings.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <AlertTriangle size={14} className="text-gray-400 shrink-0" aria-hidden="true" />
                <span>Findings ({filteredFindings.length})</span>
              </div>
              <ArtifactFilterSelect
                value={selectedArtifact}
                options={artifactOptions}
                onChange={setSelectedArtifact}
                ariaLabel="Filter findings by artifact"
              />
            </div>
            {filteredFindings.length > 0 ? (
              filteredFindings.map((finding) => (
                <FindingAccordionItem key={finding.id} finding={finding} showArticlePill={false} />
              ))
            ) : (
              <p className="text-sm text-gray-400 text-center py-6">
                No findings for the selected artifact.
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-6">
            No findings for this article.
          </p>
        )}
      </div>
    </GdprModalShell>
  );
};

export default ArticleComplianceModal;
