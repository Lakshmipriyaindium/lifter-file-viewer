import React from 'react';
import { UserCheck, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '../../../lib/utils';
import SectionCard from '../../shared/SectionCard';
import { GDPR_LABELS, KPI_HEADER_COLORS, SCROLL_MAX_HEIGHTS } from '../constants';
import type { GdprDataSubjectRight } from '../types';

interface Props {
  rights: GdprDataSubjectRight[];
  artifactName: string;
}

const DataSubjectRightsCard: React.FC<Props> = ({ rights, artifactName }) => (
  <SectionCard
    icon={<UserCheck size={18} className="text-blue-500" aria-hidden="true" />}
    title={GDPR_LABELS.rightsCardTitle}
  >
    {rights.length === 0 ? (
      <p className="py-6 text-center text-sm text-gray-400">{GDPR_LABELS.emptyRights}</p>
    ) : (
      <div className={cn(SCROLL_MAX_HEIGHTS.rights, 'overflow-y-auto overscroll-contain pr-1 space-y-2.5')}>
        {rights.map((rightItem, index) => (
          <div
            key={`${rightItem.right}-${index}`}
            className="rounded-xl border border-gray-100 bg-gray-50/60 p-3 space-y-1.5"
          >
            {/* Top row: status icon + right title | requests count */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="shrink-0" aria-hidden="true">
                  {rightItem.implemented ? (
                    <CheckCircle2 size={15} className={KPI_HEADER_COLORS.compliant} />
                  ) : (
                    <XCircle size={15} className={KPI_HEADER_COLORS.nonCompliant} />
                  )}
                </span>
                <p className="text-sm font-medium text-gray-800 truncate">{rightItem.right}</p>
              </div>
              <span className="text-xs text-gray-400 shrink-0">
                {rightItem.requests != null ? `${rightItem.requests} requests` : 'N/A'}
              </span>
            </div>

            {/* Bottom row: automation + response | artifact name */}
            <div className="flex items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-gray-500">
                <span>Automation: {rightItem.automationLevel ?? 0}%</span>
                <span>Response: {rightItem.avgResponseTime || '—'}</span>
              </div>
              <span className="text-gray-600 truncate max-w-[45%]" title={artifactName}>
                {artifactName}
              </span>
            </div>
          </div>
        ))}
      </div>
    )}
  </SectionCard>
);

export default DataSubjectRightsCard;
