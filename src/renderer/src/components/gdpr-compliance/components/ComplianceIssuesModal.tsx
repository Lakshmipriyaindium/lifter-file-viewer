import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  CircleAlert,
  ShieldEllipsis,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react';
import GdprModalShell from './GdprModalShell';
import FindingAccordionItem from './FindingAccordionItem';
import ModalStatBox from './ModalStatBox';
import ArtifactFilterSelect from './ArtifactFilterSelect';
import { FilterPills } from '../../shared/FilterPills';
import type { FilterPillOption } from '../../shared/FilterPills';
import {
  GDPR_LABELS,
  GDPR_SEVERITY_ORDER,
  GDPR_SEVERITY_STYLES,
  GDPR_SEVERITY_SUMMARY_KEY,
  MODAL_HEADER_CLASSES,
} from '../constants';
import {
  deduplicateFindingsByIssue,
  formatComplianceIssuesSubtitle,
  matchesArtifactFilter,
  resolveArtifactOptions,
  sortFindingsBySeverity,
  summarizeFindings,
} from '../utils';
import type { GdprEnrichedFinding, GdprIssueSummary, GdprSeverity } from '../types';

type SeverityFilter = 'ALL' | GdprSeverity;

const SEVERITY_KPI_ICONS: Record<GdprSeverity, LucideIcon> = {
  CRITICAL: CircleAlert,
  HIGH: AlertTriangle,
  MEDIUM: ShieldEllipsis,
  LOW: CheckCircle2,
};

interface Props {
  issues: GdprEnrichedFinding[];
  issueSummary: GdprIssueSummary;
  artifactName: string;
  /** Optional list of artifact names when aggregating multiple reports */
  artifacts?: string[];
  onClose: () => void;
}

const ComplianceIssuesModal: React.FC<Props> = ({
  issues,
  issueSummary,
  artifactName,
  artifacts,
  onClose,
}) => {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL');
  const [selectedArtifact, setSelectedArtifact] = useState<string>(
    GDPR_LABELS.allArtifactsValue,
  );

  const artifactOptions = useMemo(
    () => resolveArtifactOptions(artifacts, artifactName, issues),
    [artifacts, artifactName, issues],
  );

  const artifactIssues = useMemo(
    () => issues.filter((issue) => matchesArtifactFilter(issue, selectedArtifact)),
    [issues, selectedArtifact],
  );

  const groupedFindings = useMemo(
    () => sortFindingsBySeverity(deduplicateFindingsByIssue(artifactIssues)),
    [artifactIssues],
  );

  const findingsSummary = useMemo(
    () => summarizeFindings(groupedFindings),
    [groupedFindings],
  );

  const totalIssuesCount = issues.length;
  const artifactCount = artifactOptions.length;
  const distinctFindingsCount = groupedFindings.length;

  // Build filter pill options using the deduplicated findings counts
  const filterOptions = useMemo<readonly FilterPillOption<SeverityFilter>[]>(
    () => [
      { key: 'ALL', label: `All (${findingsSummary.total})` },
      ...GDPR_SEVERITY_ORDER.map((severity) => ({
        key: severity,
        label: `${GDPR_SEVERITY_STYLES[severity].label} (${findingsSummary[GDPR_SEVERITY_SUMMARY_KEY[severity]]})`,
        activeClassName: GDPR_SEVERITY_STYLES[severity].pillActive,
      })),
    ],
    [findingsSummary],
  );

  const filteredFindings = useMemo(
    () =>
      severityFilter === 'ALL'
        ? groupedFindings
        : groupedFindings.filter((finding) => finding.severity === severityFilter),
    [groupedFindings, severityFilter],
  );

  const subtitle = useMemo(
    () => formatComplianceIssuesSubtitle(issues, issueSummary),
    [issues, issueSummary],
  );

  return (
    <GdprModalShell
      headerClassName={MODAL_HEADER_CLASSES.issues}
      icon={<AlertTriangle size={22} className="text-white" />}
      title={GDPR_LABELS.issuesCardTitle}
      subtitle={subtitle}
      onClose={onClose}
    >
      {/* ── 5 KPI stat boxes (total raw counts across all open issues) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <ModalStatBox
          icon={AlertTriangle}
          label="Total Issues"
          value={issueSummary.total}
          valueClassName="text-gray-600"
        />
        {GDPR_SEVERITY_ORDER.map((severity) => (
          <ModalStatBox
            key={severity}
            icon={SEVERITY_KPI_ICONS[severity]}
            label={GDPR_SEVERITY_STYLES[severity].label}
            value={issueSummary[GDPR_SEVERITY_SUMMARY_KEY[severity]]}
            valueClassName={GDPR_SEVERITY_STYLES[severity].text}
          />
        ))}
      </div>

      {/* ── Amber summary callout ── */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-800 leading-relaxed">
        <span className="font-semibold">
          {totalIssuesCount} open compliance {totalIssuesCount === 1 ? 'issue' : 'issues'}
        </span>{' '}
        tracked across {artifactCount} {artifactCount === 1 ? 'artifact' : 'artifacts'}. The{' '}
        {distinctFindingsCount} {distinctFindingsCount === 1 ? 'finding' : 'findings'} below{' '}
        {distinctFindingsCount === 1
          ? 'represents a distinct issue type per article'
          : 'represent distinct issue types per article'}
        ; each may affect multiple file locations.
      </div>

      {/* ── Filter pills + artifact dropdown + count ── */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <FilterPills
          options={filterOptions}
          activeKey={severityFilter}
          onChange={setSeverityFilter}
          activeColor="dark"
        />
        <div className="flex items-center gap-3 shrink-0">
          <ArtifactFilterSelect
            value={selectedArtifact}
            options={artifactOptions}
            onChange={setSelectedArtifact}
            ariaLabel="Filter issues by artifact"
          />
          <span className="text-xs text-gray-500">
            Showing {filteredFindings.length}{' '}
            {filteredFindings.length === 1 ? 'finding' : 'findings'}
          </span>
        </div>
      </div>

      {/* ── Findings accordion ── */}
      {filteredFindings.length > 0 ? (
        <div className="space-y-2">
          {filteredFindings.map((finding) => (
            <FindingAccordionItem key={finding.id} finding={finding} showArticlePill={true} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-400 text-center py-8">
          No issues for the selected filters.
        </p>
      )}
    </GdprModalShell>
  );
};

export default ComplianceIssuesModal;
