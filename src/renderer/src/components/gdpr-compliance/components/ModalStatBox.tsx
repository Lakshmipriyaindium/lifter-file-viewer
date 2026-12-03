import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface ModalStatBoxProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  valueClassName?: string;
  className?: string;
}

/** Shared KPI stat box used inside GDPR detail modals */
const ModalStatBox: React.FC<ModalStatBoxProps> = ({
  icon: Icon,
  label,
  value,
  valueClassName = 'text-gray-800',
  className,
}) => (
  <div
    className={cn(
      'bg-gray-50 rounded-xl border border-gray-100 p-3 flex flex-col items-center text-center',
      className,
    )}
  >
    <Icon size={15} className="text-gray-400 mb-1" aria-hidden="true" />
    <span className={cn('block text-xl font-bold leading-tight', valueClassName)}>{value}</span>
    <span className="block text-xs text-gray-500 mt-0.5 leading-tight">{label}</span>
  </div>
);

export default ModalStatBox;
