import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({
  currentPage,
  totalPages,
  total,
  pageSize,
  startItem,
  endItem,
  onPageChange,
  onPageSizeChange,
}) {
  if (total === 0) return null

  const btnClass = "inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] disabled:opacity-40 transition-colors"

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[var(--text-muted)]">
      <div>
        Affichage de <span className="font-medium text-[var(--text-primary)]">{startItem}</span> a{' '}
        <span className="font-medium text-[var(--text-primary)]">{endItem}</span> sur{' '}
        <span className="font-medium text-[var(--text-primary)]">{total}</span> resultats
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          className="input-field w-28"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          <option value={10}>10 / page</option>
          <option value={20}>20 / page</option>
          <option value={50}>50 / page</option>
        </select>

        <button type="button" onClick={() => onPageChange(1)} disabled={currentPage === 1} className={btnClass}>
          Premier
        </button>

        <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className={btnClass}>
          <ChevronLeft className="w-4 h-4" />
          Precedent
        </button>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-[var(--text-secondary)]">
          Page <span className="font-semibold text-[var(--text-primary)]">{currentPage}</span> / {totalPages}
        </div>

        <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} className={btnClass}>
          Suivant
          <ChevronRight className="w-4 h-4" />
        </button>

        <button type="button" onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages} className={btnClass}>
          Dernier
        </button>
      </div>
    </div>
  )
}
