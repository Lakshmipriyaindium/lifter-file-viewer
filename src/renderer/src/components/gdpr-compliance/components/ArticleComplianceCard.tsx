import React from 'react';
import { FileText } from 'lucide-react';
import { cn } from '../../../lib/utils';
import SectionCard from '../../shared/SectionCard';
import ViewDetailsButton from './ViewDetailsButton';
import {
  ARTICLE_STATUS_FALLBACK_ICON,
  ARTICLE_STATUS_FALLBACK_ICON_CLASS,
  GDPR_ARTICLE_STATUS_STYLES,
  GDPR_LABELS,
  SCORE_PILL_CLASSES,
} from '../constants';
import { getScoreStatus, normaliseArticleStatus } from '../utils';
import type { GdprEnrichedArticle } from '../types';

interface Props {
  articles: GdprEnrichedArticle[];
  onViewDetails: () => void;
}

const ArticleComplianceCard: React.FC<Props> = ({ articles, onViewDetails }) => (
  <SectionCard
    icon={<FileText size={18} className="text-green-600" aria-hidden="true" />}
    title={GDPR_LABELS.articleCardTitle}
    right={
      <ViewDetailsButton
        onClick={onViewDetails}
        disabled={articles.length === 0}
      />
    }
  >
    {articles.length === 0 ? (
      <p className="py-6 text-center text-sm text-gray-400">{GDPR_LABELS.emptyArticles}</p>
    ) : (
      /* 2×N display-only tiles — non-interactive, greyish */
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1 auto-rows-fr">
        {articles.map((article, index) => {
          const canonicalStatus = normaliseArticleStatus(article.status);
          const statusStyle = canonicalStatus
            ? GDPR_ARTICLE_STATUS_STYLES[canonicalStatus]
            : null;
          const StatusIcon = statusStyle?.icon ?? ARTICLE_STATUS_FALLBACK_ICON;
          const iconClass = statusStyle?.iconClass ?? ARTICLE_STATUS_FALLBACK_ICON_CLASS;
          const scoreStatus = getScoreStatus(article.complianceScore);
          const scorePillClass = SCORE_PILL_CLASSES[scoreStatus];

          return (
            <div
              key={`${article.article}-${index}`}
              className="bg-gray-50/80 border border-gray-100 rounded-xl p-3.5 flex items-center gap-3"
            >
              <StatusIcon size={14} className={cn('shrink-0', iconClass)} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-gray-800 truncate">{article.article}</p>
                <p className="text-xs text-gray-500 truncate">{article.principle}</p>
              </div>
              <span
                className={cn(
                  'shrink-0 text-xs font-bold px-2 py-0.5 rounded-full',
                  scorePillClass,
                )}
              >
                {article.complianceScore}%
              </span>
            </div>
          );
        })}
      </div>
    )}
  </SectionCard>
);

export default ArticleComplianceCard;
