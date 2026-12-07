import React, { useMemo, useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X, CheckCircle2, XCircle, Code2 } from 'lucide-react';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTitle,
  DialogDescription,
} from '../../ui/dialog';
import { cn } from '../../../lib/utils';
import { formatFilePath } from '../utils';
import { EVIDENCE_FILTERS, EVIDENCE_PAGE_SIZE } from '../constants';
import type { EvaluatedCriterion, WcagEvidenceItem, EvidenceFilter } from '../types';
import { FilterPills } from '../../shared/FilterPills';
import Pagination from './Pagination';
import StatusLabel from './StatusLabel';

interface Props {
  criterion: EvaluatedCriterion;
  onClose: () => void;
}

const EvidenceCard: React.FC<{ item: WcagEvidenceItem; projectName: string }> = ({ item, projectName }) => {
  const isFailedItem = item.status === 'Failed';
  return (
    <div
      className={cn(
        'rounded-xl border p-4 space-y-2',
        isFailedItem ? 'border-red-100 bg-red-50/40' : 'border-green-100 bg-green-50/40',
      )}
    >
      {/* Top row: status + artifact + line */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <StatusLabel
          status={isFailedItem ? 'fail' : 'pass'}
          label={item.status}
          size={13}
          className="gap-1.5"
        />
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="font-medium text-gray-700">{projectName}</span>
          {item.line != null && <span>Line {item.line}</span>}
        </div>
      </div>
      {/* File path */}
      <p className="text-xs font-mono text-gray-600 truncate" title={item.file}>
        {formatFilePath(item.file)}
      </p>
      {/* Code block */}
      {item.code && (
        <pre className="bg-slate-900 text-slate-100 rounded-lg p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
          {item.code}
        </pre>
      )}
      {/* Remarks */}
      {item.remarks && (
        <p className="text-xs text-gray-700 leading-relaxed">{item.remarks}</p>
      )}
    </div>
  );
};

const CriterionDetailModal: React.FC<Props> = ({ criterion, onClose }) => {
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceFilter>('all');
  const [evidencePage, setEvidencePage] = useState(1);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const evidenceSectionRef = useRef<HTMLDivElement>(null);
  const shouldAlignEvidenceTopRef = useRef(false);

  useEffect(() => {
    setEvidenceFilter('all');
    setEvidencePage(1);
  }, [criterion.id]);

  const relevantEvidence = useMemo<WcagEvidenceItem[]>(
    () => (criterion.evidence ?? []).filter((item) => item?.status !== 'Not Applicable'),
    [criterion.evidence],
  );

  const filteredEvidence = useMemo<WcagEvidenceItem[]>(() => {
    if (evidenceFilter === 'all') return relevantEvidence;
    return relevantEvidence.filter((item) => item?.status === evidenceFilter);
  }, [relevantEvidence, evidenceFilter]);

  const totalRelevant = relevantEvidence.length;
  const totalPages = Math.max(1, Math.ceil(filteredEvidence.length / EVIDENCE_PAGE_SIZE));
  const safePage = Math.min(evidencePage, totalPages);

  const paginatedEvidence = useMemo<WcagEvidenceItem[]>(() => {
    const start = (safePage - 1) * EVIDENCE_PAGE_SIZE;
    return filteredEvidence.slice(start, start + EVIDENCE_PAGE_SIZE);
  }, [filteredEvidence, safePage]);

  const evidenceFilterOptions = useMemo(() => {
    return EVIDENCE_FILTERS.map(({ key, label }) => {
      const count =
        key === 'all'
          ? totalRelevant
          : key === 'Failed'
            ? criterion.failed
            : criterion.passed;
      return {
        key,
        label: `${label} (${count})`,
      };
    });
  }, [totalRelevant, criterion.failed, criterion.passed]);

  const handleEvidenceFilterChange = useCallback((nextFilter: EvidenceFilter) => {
    setEvidenceFilter(nextFilter);
    setEvidencePage(1);
  }, []);

  const handleEvidencePageChange = useCallback((nextPage: number) => {
    shouldAlignEvidenceTopRef.current = true;
    setEvidencePage(nextPage);
  }, []);

  useLayoutEffect(() => {
    if (!shouldAlignEvidenceTopRef.current) return;
    shouldAlignEvidenceTopRef.current = false;
    const container = scrollBodyRef.current;
    const section = evidenceSectionRef.current;
    if (!container || !section) return;
    const delta = section.getBoundingClientRect().top - container.getBoundingClientRect().top;
    if (delta < 0) {
      container.scrollTop += delta - 24;
    }
  }, [safePage]);

  const artifactCount = criterion.projectName ? 1 : 0;
  const isFailed = criterion.overallStatus === 'Failed';

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPortal>
        <DialogOverlay className="bg-black/50" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            scrollBodyRef.current?.focus();
          }}
          onEscapeKeyDown={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          className="fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%] bg-white rounded-2xl shadow-2xl w-[calc(100%-2rem)] max-w-3xl max-h-[90vh] flex flex-col overflow-hidden focus:outline-none"
        >
          {/* ── Header ── */}
          <div className="bg-teal-700 text-white px-6 py-5 flex-shrink-0">
            <div className="flex items-start justify-between gap-4">
              {/* Left: icon + title */}
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'shrink-0 w-10 h-10 rounded-xl flex items-center justify-center',
                    isFailed ? 'bg-red-500/20' : 'bg-green-400/20',
                  )}
                  aria-hidden="true"
                >
                  {isFailed ? (
                    <XCircle size={22} className="text-red-200" />
                  ) : (
                    <CheckCircle2 size={22} className="text-green-200" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <DialogTitle className="text-lg font-bold text-white">
                      {criterion.id} — {criterion.name}
                    </DialogTitle>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/20 text-white">
                      {criterion.level}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/20 text-white">
                      {criterion.principleName}
                    </span>
                  </div>
                  <DialogDescription className="text-teal-100 text-sm mt-1">
                    {criterion.failed}{' '}
                    {criterion.failed === 1 ? 'failure' : 'failures'} ·{' '}
                    {criterion.passed} passed · {artifactCount}{' '}
                    {artifactCount === 1 ? 'artifact' : 'artifacts'}
                  </DialogDescription>
                </div>
              </div>
              {/* Right: Close */}
              <button
                type="button"
                onClick={(event) => {
                  if (event.detail > 0) onClose();
                }}
                className="shrink-0 p-1.5 hover:bg-white/20 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-white/60"
                aria-label="Close modal"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* ── Scrollable body ── */}
          <div ref={scrollBodyRef} tabIndex={-1} className="flex-1 overflow-y-auto p-6 space-y-5 focus:outline-none">
            {/* Success Criterion description */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2 flex items-center gap-1.5">
                <Code2 size={12} aria-hidden="true" />
                Success Criterion
              </p>
              <p className="text-sm text-gray-700 leading-relaxed">{criterion.description}</p>
            </div>

            {/* 5 stat boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Status', value: criterion.overallStatus, cls: isFailed ? 'text-red-600' : 'text-green-700' },
                { label: 'Level', value: criterion.level, cls: 'text-gray-800' },
                { label: 'Failures', value: criterion.failed, cls: 'text-red-600' },
                { label: 'Passed', value: criterion.passed, cls: 'text-green-700' },
                { label: 'Artifacts', value: artifactCount, cls: 'text-blue-600' },
              ].map(({ label, value, cls }) => (
                <div key={label} className="bg-gray-50 rounded-xl border border-gray-100 p-3 text-center">
                  <span className={cn('block text-xl font-bold', cls)}>{value}</span>
                  <span className="block text-xs text-gray-500 mt-0.5">{label}</span>
                </div>
              ))}
            </div>

            {/* Artifact indicator */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Artifact:</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-200">
                {criterion.projectName}
              </span>
            </div>

            {/* Evidence section */}
            <div ref={evidenceSectionRef}>
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <Code2 size={14} aria-hidden="true" />
                  Evidence ({totalRelevant} items)
                </h3>
                {/* Evidence sub-filters */}
                <FilterPills
                  options={evidenceFilterOptions}
                  activeKey={evidenceFilter}
                  onChange={handleEvidenceFilterChange}
                  activeColor="orange"
                />
              </div>

              <div className="space-y-3">
                {paginatedEvidence.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-6">
                    No evidence items for this filter.
                  </p>
                ) : (
                  paginatedEvidence.map((item, idx) => (
                    <EvidenceCard
                      key={`${item.file}-${item.line}-${(safePage - 1) * EVIDENCE_PAGE_SIZE + idx}`}
                      item={item}
                      projectName={criterion.projectName}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* ── Fixed pagination footer ── */}
          {filteredEvidence.length > 0 && (
            <div className="shrink-0 border-t border-gray-100 bg-white px-6 py-3.5">
              <Pagination
                currentPage={safePage}
                totalItems={filteredEvidence.length}
                pageSize={EVIDENCE_PAGE_SIZE}
                itemLabel="evidence items"
                onPageChange={handleEvidencePageChange}
                className="mt-0 pt-0 border-t-0"
              />
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
};

export default CriterionDetailModal;
