import React from 'react';
import { cn } from '../../lib/utils';

export interface FilterPillOption<T extends string> {
  key: T;
  label: string;
  /** Optional class applied to this pill when it IS active (overrides activeColor) */
  activeClassName?: string;
  /** Optional class applied to this pill when it is inactive */
  className?: string;
}

export interface FilterPillsProps<T extends string> {
  options: readonly FilterPillOption<T>[];
  activeKey: T;
  onChange: (key: T) => void;
  activeColor: 'orange' | 'indigo' | 'dark';
  minWidthClass?: string;
}

const ACTIVE_COLOR_CLASSES: Record<FilterPillsProps<string>['activeColor'], string> = {
  orange: 'bg-orange-600 text-white border-orange-600 shadow-sm',
  indigo: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
  dark: 'bg-slate-900 text-white border-slate-900 shadow-sm',
};

/** Reusable accessible filter pill group — shared across WCAG, GDPR and future viewers */
export const FilterPills = <T extends string>({
  options,
  activeKey,
  onChange,
  activeColor,
  minWidthClass,
}: FilterPillsProps<T>) => {
  const defaultActiveClass = ACTIVE_COLOR_CLASSES[activeColor];

  return (
    <div className="flex items-center gap-1.5 text-xs font-semibold flex-wrap">
      {options.map(({ key, label, activeClassName, className: inactiveClassName }) => {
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
                ? (activeClassName ?? defaultActiveClass)
                : (inactiveClassName ?? 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300'),
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};
