import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatMonth, shiftMonth } from '../lib/format.ts'
import type { MonthKey } from '../types.ts'

interface Props {
  month: MonthKey
  currentMonth: MonthKey
  onChange: (month: MonthKey) => void
}

export function MonthPicker({ month, currentMonth, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      {month !== currentMonth && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(currentMonth)}>
          Bu ay
        </button>
      )}
      <div className="flex items-center rounded-control border border-line bg-surface p-0.5 shadow-raised">
        <button
          type="button"
          className="icon-btn"
          aria-label="Önceki ay"
          disabled={month <= '1900-01'}
          onClick={() => onChange(shiftMonth(month, -1))}
        >
          <ChevronLeft aria-hidden className="size-4" />
        </button>
        <span aria-live="polite" className="w-32 text-center text-[0.8125rem] font-semibold capitalize tabular-nums">
          {formatMonth(month)}
        </span>
        <button
          type="button"
          className="icon-btn"
          aria-label="Sonraki ay"
          disabled={month >= '2100-12'}
          onClick={() => onChange(shiftMonth(month, 1))}
        >
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  )
}
