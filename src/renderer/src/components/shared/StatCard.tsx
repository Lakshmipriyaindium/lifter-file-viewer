import React from 'react';
import { cn } from '../../lib/utils';
import type { StatCardProps } from './types';

const StatCard: React.FC<StatCardProps & { children?: React.ReactNode }> = ({
  label,
  value,
  caption,
  valueClassName,
  className,
  children,
  header,
  icon,
  labelClassName,
  captionClassName,
}) => (
  <div className={cn('bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col', className)}>
    {header ?? (
      icon ? (
        <div className="flex items-center justify-between gap-2">
          <span className="shrink-0">{icon}</span>
          <span className={cn('text-xs font-semibold uppercase tracking-wide text-gray-500 text-right', labelClassName)}>
            {label}
          </span>
        </div>
      ) : (
        <span className={cn('text-xs font-semibold uppercase tracking-wide text-gray-500', labelClassName)}>
          {label}
        </span>
      )
    )}
    {children ?? <span className={cn('text-4xl font-bold mt-2', valueClassName)}>{value}</span>}
    <span className={cn('text-xs text-gray-500 mt-1', captionClassName)}>{caption}</span>
  </div>
);

export default StatCard;
