import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { FileText, Eye } from 'lucide-react';
import { cn } from '../../../lib/utils';
import SectionCard from '../../shared/SectionCard';
import {
  STATUS_FILTERS,
  LEVEL_FILTERS,
  CRITERIA_PAGE_SIZE,
  LEVEL_BADGE_CLASSES,
  LEVEL_BADGE_FALLBACK_CLASS,
} from '../constants';
import type { EvaluatedCriterion, StatusFilter, LevelFilter } from '../types';
import { FilterPills } from '../../shared/FilterPills';
import Pagination from './Pagination';
import StatusLabel from './StatusLabel';

interface Props {
  criteria: EvaluatedCriterion[];
  onViewCriterion: (criterion: EvaluatedCriterion) => void;
}

const CriteriaStatusTable: React.FC<Props> = ({ criteria, onViewCriterion }) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Reset to page 1 when filters or input criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [criteria, statusFilter, levelFilter]);

  const filteredCriteria = useMemo<EvaluatedCriterion[]>(() => {
    return criteria.filter((criterion) => {
      const statusOk =
        statusFilter === 'all' ||
        (statusFilter === 'Passed' ? criterion.passed > 0 : criterion.failed > 0);
      const levelOk = levelFilter === 'all' || criterion.level === levelFilter;
      return statusOk && levelOk;
    });
  }, [criteria, statusFilter, levelFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCriteria.length / CRITERIA_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCriteria = useMemo<EvaluatedCriterion[]>(() => {
    const start = (safePage - 1) * CRITERIA_PAGE_SIZE;
    return filteredCriteria.slice(start, start + CRITERIA_PAGE_SIZE);
  }, [filteredCriteria, safePage]);

  const handleStatusFilter = useCallback((key: StatusFilter) => {
    setStatusFilter(key);
    setCurrentPage(1);
  }, []);

  const handleLevelFilter = useCallback((key: LevelFilter) => {
    setLevelFilter(key);
    setCurrentPage(1);
  }, []);

  // Build filter buttons in the header right slot
  const filterSlot = (
    <div className="flex items-center gap-3 flex-wrap">
      <FilterPills
        options={STATUS_FILTERS}
        activeKey={statusFilter}
        onChange={handleStatusFilter}
        activeColor="orange"
      />
      <FilterPills
        options={LEVEL_FILTERS}
        activeKey={levelFilter}
        onChange={handleLevelFilter}
        activeColor="indigo"
        minWidthClass="min-w-[32px] text-center"
      />
    </div>
  );

  return (
    <SectionCard
      title="Success Criteria Status"
      icon={<FileText size={20} className="text-indigo-500" aria-hidden="true" />}
      right={filterSlot}
    >
      {/* Table: naturally sized, no artificial height locks */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm table-fixed">
          <thead>
            <tr className="border-b border-gray-100 text-xs font-semibold text-gray-600 uppercase tracking-wide">
              <th className="text-left pb-3 pr-4 w-20 whitespace-nowrap align-middle">Criteria</th>
              <th className="text-left pb-3 pr-4 w-52 whitespace-nowrap align-middle">Name</th>
              <th className="text-left pb-3 pr-4 w-16 whitespace-nowrap align-middle">Level</th>
              <th className="text-left pb-3 pr-6 w-32 min-w-[128px] whitespace-nowrap align-middle">Status</th>
              <th className="text-left pb-3 pr-6 align-middle">Description</th>
              <th className="text-left pb-3 pr-4 w-36 whitespace-nowrap align-middle">Artifacts</th>
              <th className="text-center pb-3 w-16 whitespace-nowrap align-middle">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginatedCriteria.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-500 text-sm">
                  No criteria match the selected filters.
                </td>
              </tr>
            ) : (
              paginatedCriteria.map((criterion) => (
                <tr key={criterion.id} className="hover:bg-gray-50/50 transition-colors">
                  {/* Criteria ID */}
                  <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-gray-700 whitespace-nowrap align-middle">
                    {criterion.id}
                  </td>
                  {/* Name */}
                  <td className="py-3.5 pr-4 font-medium text-gray-800 leading-snug align-middle">
                    {criterion.name}
                  </td>
                  {/* Level badge */}
                  <td className="py-3.5 pr-4 whitespace-nowrap align-middle">
                    <span
                      className={cn(
                        'text-xs font-semibold px-2 py-0.5 rounded-full inline-flex items-center justify-center min-w-[24px]',
                        LEVEL_BADGE_CLASSES[criterion.level] ?? LEVEL_BADGE_FALLBACK_CLASS,
                      )}
                    >
                      {criterion.level}
                    </span>
                  </td>
                  {/* Status: stacked when 'all', single filtered status when 'Passed' or 'Failed' */}
                  <td className="py-3.5 pr-6 w-32 min-w-[128px] whitespace-nowrap align-middle">
                    <div className="flex flex-col items-start gap-1 whitespace-nowrap">
                      {(statusFilter === 'all' ? criterion.passed > 0 : statusFilter === 'Passed') && (
                        <StatusLabel status="pass" label={`Passed (${criterion.passed})`} />
                      )}
                      {(statusFilter === 'all' ? criterion.failed > 0 : statusFilter === 'Failed') && (
                        <StatusLabel status="fail" label={`Failed (${criterion.failed})`} />
                      )}
                    </div>
                  </td>
                  {/* Description — fluid, takes remaining space */}
                  <td className="py-3.5 pr-6 text-gray-600 text-xs leading-relaxed align-middle">
                    <span className="line-clamp-2">{criterion.description}</span>
                  </td>
                  {/* Artifacts */}
                  <td className="py-3.5 pr-4 whitespace-nowrap align-middle">
                    <span className="text-xs text-gray-600 truncate block max-w-[130px]" title={criterion.projectName}>
                      {criterion.projectName}
                    </span>
                  </td>
                  {/* Action */}
                  <td className="py-3.5 text-center align-middle">
                    <button
                      type="button"
                      onClick={() => onViewCriterion(criterion)}
                      className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      aria-label={`View details for criterion ${criterion.id}`}
                    >
                      <Eye size={16} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination footer */}
      <Pagination
        currentPage={safePage}
        totalItems={filteredCriteria.length}
        pageSize={CRITERIA_PAGE_SIZE}
        itemLabel="criteria"
        onPageChange={setCurrentPage}
      />
    </SectionCard>
  );
};

export default CriteriaStatusTable;
