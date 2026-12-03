import React from 'react';
import { cn } from '../../../lib/utils';

export interface FilterPillsProps<T extends string> {
  options: readonly { key: T; label: string }[];
  activeKey: T;
  onChange: (key: T) => void;
  activeColor: 'orange' | 'indigo';
  minWidthClass?: string;
}

const ACTIVE_COLOR_CLASSES: Record<FilterPillsProps<string>['activeColor'], string> = {
  orange: 'bg-orange-600 text-white border-orange-600 shadow-sm',
  indigo: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
};

/** Reusable accessible filter pill group */
export const FilterPills = <T extends string>({
  options,
  activeKey,
  onChange,
  activeColor,
  minWidthClass,
}: FilterPillsProps<T>) => {
  const activeClass = ACTIVE_COLOR_CLASSES[activeColor];

  return (
    <div className="flex items-center gap-1.5 text-xs font-semibold">
      {options.map(({ key, label }) => {
        const isActive = activeKey === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(key)}
            className={cn(
              'px-3 py-1.5 rounded-lg border transition-all duration-150',
              minWidthClass,
              isActive
                ? activeClass
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300',
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};
