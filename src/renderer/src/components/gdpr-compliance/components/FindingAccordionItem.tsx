import React, { useId, useState } from 'react';
import { ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { cn } from '../../../lib/utils';
import {
  DEFAULT_GDPR_SEVERITY,
  GDPR_SEVERITY_STYLES,
  LOCATIONS_PREVIEW_COUNT,
  SCROLL_MAX_HEIGHTS,
} from '../constants';
import { buildShortLabel, formatShortFilePath } from '../utils';
import type { GdprEnrichedFinding } from '../types';

interface Props {
  finding: GdprEnrichedFinding;
  /** When true, renders an "Art. X" badge alongside the severity badge (used in ComplianceIssuesModal) */
  showArticlePill?: boolean;
}

/**
 * Expandable accordion item shared by both GDPR modals.
 * Collapsed: severity badge (+ optional Art. pill) + issue title + chevron.
 * Expanded: evidence, recommendation, risk, locations list.
 */
const FindingAccordionItem: React.FC<Props> = ({ finding, showArticlePill = false }) => {
  const [expanded, setExpanded] = useState(false);
  const [showAllLocations, setShowAllLocations] = useState(false);
  const panelId = useId();

  const style = GDPR_SEVERITY_STYLES[finding.severity] ?? GDPR_SEVERITY_STYLES[DEFAULT_GDPR_SEVERITY];
  const locations = finding.locations ?? [];
  const visibleLocations = showAllLocations
    ? locations
    : locations.slice(0, LOCATIONS_PREVIEW_COUNT);

  return (
    <div
      className={cn(
        'rounded-xl border transition-all duration-200',
        expanded ? style.rowTint : 'bg-white border-gray-100',
      )}
    >
      {/* ── Collapsed header (always visible; column tracks align rows cleanly) ── */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className={cn(
          'w-full grid items-center gap-3 px-4 py-3 text-left',
          showArticlePill
            ? 'grid-cols-[minmax(72px,auto)_minmax(72px,auto)_minmax(0,1fr)_auto]'
            : 'grid-cols-[minmax(72px,auto)_minmax(0,1fr)_auto]',
        )}
        aria-expanded={expanded}
        aria-controls={panelId}
      >
        {/* Severity badge (centered inside aligned column) */}
        <span className="flex justify-center">
          <span
            className={cn(
              'text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap',
              style.badge,
            )}
          >
            {style.label}
          </span>
        </span>

        {/* Optional article pill (centered inside aligned column) */}
        {showArticlePill && (
          <span className="flex justify-center">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200 whitespace-nowrap">
              {buildShortLabel(finding.article)}
            </span>
          </span>
        )}

        {/* Issue title */}
        <span className="min-w-0 text-sm font-semibold text-gray-800 truncate" title={finding.issue}>
          {finding.issue}
        </span>

        {/* Chevron */}
        <span className="text-gray-400" aria-hidden="true">
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </span>
      </button>

      {/* ── Expanded body ── */}
      {expanded && (
        <div id={panelId} className="px-4 pb-4 space-y-3 border-t border-gray-100/60">
          {/* Evidence */}
          <div className="pt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
              Evidence
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">{finding.evidence}</p>
          </div>

          {/* Recommendation */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
              Recommendation
            </p>
            <p className="text-sm text-gray-700 leading-relaxed">{finding.recommendation}</p>
          </div>

          {/* Risk (optional — present in results[].findings) */}
          {finding.risk && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                Risk
              </p>
              <p className="text-sm text-amber-800 leading-relaxed bg-amber-50/60 rounded-lg px-3 py-2 border border-amber-100">
                {finding.risk}
              </p>
            </div>
          )}

          {/* Locations */}
          {locations.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1.5 flex items-center gap-1">
                <MapPin size={11} aria-hidden="true" />
                Locations ({locations.length})
              </p>
              <div
                className={cn(
                  'space-y-1 overflow-y-auto overscroll-contain pr-1',
                  SCROLL_MAX_HEIGHTS.locations,
                )}
              >
                {visibleLocations.map((location, index) => (
                  <div
                    key={`${location.file_path}-${location.line_range}-${index}`}
                    className="flex items-center gap-2 text-xs bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-100"
                  >
                    <span className="font-mono text-gray-600 truncate flex-1" title={location.file_path}>
                      {formatShortFilePath(location.file_path)}
                    </span>
                    <span className="shrink-0 font-mono text-gray-400">
                      {location.line_range ? `L${location.line_range}` : '—'}
                    </span>
                  </div>
                ))}
              </div>

              {/* "Show all / Show less" toggle */}
              {locations.length > LOCATIONS_PREVIEW_COUNT && (
                <button
                  type="button"
                  onClick={() => setShowAllLocations((prev) => !prev)}
                  className="mt-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {showAllLocations
                    ? 'Show less'
                    : `Show all ${locations.length} locations`}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FindingAccordionItem;
