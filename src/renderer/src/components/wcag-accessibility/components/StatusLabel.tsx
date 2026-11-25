import React from 'react';
import { cn } from '../../../lib/utils';
import { getStatusStyle } from '../../shared/statusStyles';

interface StatusLabelProps {
  status: 'pass' | 'fail';
  label: string;
  size?: number;
  className?: string;
}

const STATUS_TEXT_TONE: Record<StatusLabelProps['status'], string> = {
  pass: 'text-green-700',
  fail: 'text-red-600',
};

const StatusLabel: React.FC<StatusLabelProps> = ({ status, label, size = 12, className }) => {
  const Icon = getStatusStyle(status).icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap',
        STATUS_TEXT_TONE[status],
        className,
      )}
    >
      <Icon size={size} className="shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

export default StatusLabel;
