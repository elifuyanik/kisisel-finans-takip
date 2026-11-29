// Kayan seçim göstergesi 21st.dev "Dashboard Shell" içindeki RangeControl'den uyarlandı.
import { type ReactNode, useId } from 'react'
import { cn } from '../../lib/cn.ts'

export interface Segment<T extends string> {
  value: T
  label: ReactNode
  /** Yalnızca ikon gösterilen seçeneklerde erişilebilir ad. */
  ariaLabel?: string
  activeClass?: string
}

interface Props<T extends string> {
  legend: string
  value: T
  segments: Segment<T>[]
  onChange: (value: T) => void
  className?: string
}

/** Yerel radio'lar üzerine kurulu; ok tuşlarıyla gezilebilir. Seçenekler eşit genişliktedir. */
export function SegmentedControl<T extends string>({
  legend,
  value,
  segments,
  onChange,
  className,
}: Props<T>) {
  const name = useId()
  const index = segments.findIndex((s) => s.value === value)
  return (
    <fieldset className={cn('rounded-control border border-line bg-sunken p-[3px]', className)}>
      <legend className="sr-only">{legend}</legend>
      <div className="relative grid auto-cols-fr grid-flow-col">
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 rounded-[0.4375rem] border border-line bg-surface shadow-raised transition-transform duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{ width: `${100 / segments.length}%`, transform: `translateX(${index * 100}%)` }}
        />
        {segments.map((segment) => (
          <label key={segment.value} title={segment.ariaLabel} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              className="peer sr-only"
              checked={value === segment.value}
              onChange={() => onChange(segment.value)}
              aria-label={segment.ariaLabel}
            />
            <span
              className={cn(
                'flex min-h-7 items-center justify-center gap-1.5 rounded-[0.4375rem] px-3 text-[0.8125rem] font-medium whitespace-nowrap transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-accent',
                value === segment.value ? (segment.activeClass ?? 'text-ink') : 'text-muted hover:text-ink',
              )}
            >
              {segment.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
