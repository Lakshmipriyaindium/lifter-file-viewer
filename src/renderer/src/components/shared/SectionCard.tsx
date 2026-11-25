import React from 'react';
import { cn } from '../../lib/utils';

interface Props {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

const SectionCard: React.FC<Props> = ({ icon, title, subtitle, right, className, children }) => (
  <section className={cn('bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col', className)}>
    <div className="flex items-start justify-between gap-4 mb-4">
      <div>
        <div className="flex items-center gap-2">
          {icon && <span className="shrink-0">{icon}</span>}
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        </div>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
    {children}
  </section>
);

export default SectionCard;
