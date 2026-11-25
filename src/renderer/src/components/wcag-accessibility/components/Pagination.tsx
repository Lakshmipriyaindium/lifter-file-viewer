import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
  className?: string;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  itemLabel,
  onPageChange,
  className,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const visiblePages = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }
    if (safePage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (safePage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', safePage - 1, safePage, safePage + 1, '...', totalPages];
  }, [totalPages, safePage]);

  if (totalItems === 0) return null;

  const startIndex = (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalItems);

  return (
    <div
      className={cn(
        'flex items-center justify-between flex-wrap gap-2 mt-4 pt-3 border-t border-gray-100 text-sm text-gray-600',
        className,
      )}
    >
      <span className="text-xs">
        Showing {startIndex} to {endIndex} of {totalItems} {itemLabel}
      </span>

      {totalPages > 1 && (
        <nav aria-label={`${itemLabel} pagination`} className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            disabled={safePage === 1}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft size={12} aria-hidden="true" />
            <span>Prev</span>
          </button>
          {visiblePages.map((page, idx) =>
            typeof page === 'number' ? (
              <button
                key={page}
                type="button"
                aria-label={`Page ${page}`}
                aria-current={safePage === page ? 'page' : undefined}
                onClick={() => onPageChange(page)}
                className={cn(
                  'min-w-[28px] h-7 px-2 text-xs font-medium rounded-md border transition-all duration-150',
                  safePage === page
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-200',
                )}
              >
                {page}
              </button>
            ) : (
              <span key={`ellipsis-${idx}`} className="px-1 text-xs text-gray-500 select-none" aria-hidden="true">
                ...
              </span>
            ),
          )}
          <button
            type="button"
            aria-label="Next page"
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            disabled={safePage === totalPages}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
          >
            <span>Next</span>
            <ChevronRight size={12} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
};

export default Pagination;
