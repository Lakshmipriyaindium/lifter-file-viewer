import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '../../../lib/utils';
import SectionCard from '../../shared/SectionCard';
import ViewDetailsButton from './ViewDetailsButton';
import {
  DEFAULT_GDPR_SEVERITY,
  GDPR_LABELS,
  GDPR_SEVERITY_STYLES,
  SCROLL_MAX_HEIGHTS,
} from '../constants';
import type { GdprEnrichedFinding } from '../types';

interface Props {
  issues: GdprEnrichedFinding[];
  artifactName: string;
  onViewDetails: () => void;
}

interface IssueRowProps {
  finding: GdprEnrichedFinding;
  artifactName: string;
}

/** Single open compliance issue row with severity text, issue summary, and article metadata. */
const ComplianceIssueRow: React.FC<IssueRowProps> = ({ finding, artifactName }) => {
  // Fallback protects against unexpected severity values in external report payloads.
  const style = GDPR_SEVERITY_STYLES[finding.severity] ?? GDPR_SEVERITY_STYLES[DEFAULT_GDPR_SEVERITY];
  const displayArtifact = finding.artifact || artifactName;

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 rounded-xl border p-3',
        style.rowTint,
      )}
    >
      <div className="min-w-0 flex-1 space-y-0.5">
        <span className={cn('block text-xs font-semibold uppercase tracking-wide', style.text)}>
          {finding.severity}
        </span>
        <p className="text-sm font-semibold text-gray-800 truncate" title={finding.issue}>
          {finding.issue}
        </p>
        <p className="text-xs text-gray-500 truncate" title={finding.principle}>
          {finding.principle}
        </p>
      </div>

      <div className="shrink-0 max-w-[45%] text-right space-y-0.5">
        <span className="block text-xs font-medium text-gray-500 truncate" title={finding.article}>
          {finding.article}
        </span>
        <p className="text-sm text-gray-600 truncate" title={displayArtifact}>
          {displayArtifact}
        </p>
      </div>
    </div>
  );
};

const OpenComplianceIssuesCard: React.FC<Props> = ({ issues, artifactName, onViewDetails }) => (
  <SectionCard
    icon={<AlertTriangle size={18} className="text-orange-500" aria-hidden="true" />}
    title={GDPR_LABELS.issuesCardTitle}
    right={
      <ViewDetailsButton
        onClick={onViewDetails}
        disabled={issues.length === 0}
      />
    }
  >
    {issues.length === 0 ? (
      <p className="py-6 text-center text-sm text-gray-400">{GDPR_LABELS.emptyIssues}</p>
    ) : (
      <div className={cn(SCROLL_MAX_HEIGHTS.issues, 'overflow-y-auto overscroll-contain pr-1 space-y-2')}>
        {issues.map((issue) => (
          <ComplianceIssueRow key={issue.id} finding={issue} artifactName={artifactName} />
        ))}
      </div>
    )}
  </SectionCard>
);

export default OpenComplianceIssuesCard;
