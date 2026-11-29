// Kaynak: 21st.dev — "Donut Chart" (yazar: my), https://21st.dev/@my/components/chart-donut
// Uyarlamalar: Türkçe biçimlendirme, dışarıdan kontrol edilen etkin dilim (açıklama listesiyle
// eşleşme), tooltip yerine ortadaki okuma alanı, tema token'ları.
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useId, useRef } from 'react'
import { cn } from '../../lib/cn.ts'
import { formatCurrency, formatPercent } from '../../lib/format.ts'
import { EASE_OUT, stepIndex } from '../../lib/chart.ts'
import { ChartTable } from './ChartTable.tsx'

export interface DonutSlice {
  id: string
  label: string
  value: number
  ratio: number
  color: string
}

interface DonutChartProps {
  data: DonutSlice[]
  /** Diameter in px. */
  size?: number
  thickness?: number
  totalLabel: string
  total: number
  /** Names the chart for assistive tech and the table view. */
  title: string
  active: number | null
  onActiveChange: (index: number | null) => void
  className?: string
}

const ACTIVE_GROW = 1.06

/** Annular sector from angle a0 to a1 (radians, 0 = 12 o'clock, clockwise). */
function sector(c: number, r0: number, r1: number, a0: number, a1: number): string {
  const pt = (r: number, a: number) => `${c + r * Math.sin(a)},${c - r * Math.cos(a)}`
  const large = a1 - a0 > Math.PI ? 1 : 0
  if (a1 - a0 >= Math.PI * 2 - 1e-6) {
    // A full ring can't be one arc; split it in two halves.
    const mid = a0 + Math.PI
    return `${sector(c, r0, r1, a0, mid)}${sector(c, r0, r1, mid, a1)}`
  }
  const outer = `M${pt(r1, a0)}A${r1},${r1} 0 ${large} 1 ${pt(r1, a1)}`
  return `${outer}L${pt(r0, a1)}A${r0},${r0} 0 ${large} 0 ${pt(r0, a0)}Z`
}

/**
 * Share of a whole as a donut. Slices sweep in clockwise when scrolled into view; hovering or
 * arrowing to a slice lifts it, dims the rest and swaps the center readout from the total to that
 * slice's value and share.
 */
export function DonutChart({
  data,
  size = 240,
  thickness = 28,
  totalLabel,
  total,
  title,
  active,
  onActiveChange,
  className,
}: DonutChartProps) {
  const uid = useId().replace(/:/g, '')
  const reduce = useReducedMotion()
  const viewRef = useRef<HTMLDivElement>(null)
  const inView = useInView(viewRef, { once: true, amount: 0.3 })
  const shown = reduce || inView

  // Leave room inside the box for the active slice to grow.
  const c = size / 2
  const r1 = size / 2 / ACTIVE_GROW - 2
  const r0 = r1 - thickness
  const sum = data.reduce((acc, d) => acc + d.value, 0)

  const angle = (value: number) => (sum ? (value / sum) * Math.PI * 2 : 0)
  const slices = data.map((d, i) => {
    const start = angle(data.slice(0, i).reduce((acc, prev) => acc + prev.value, 0))
    return { ...d, path: sector(c, r0, r1, start, start + angle(d.value)) }
  })

  const current = active === null ? undefined : data[active]
  const center = current
    ? {
        key: current.id,
        value: formatCurrency(current.value),
        label: `${current.label} · ${formatPercent(current.ratio)}`,
      }
    : { key: 'total', value: formatCurrency(total), label: totalLabel }

  // The reveal mask: one stroke as thick as the ring, swept from 12 o'clock with pathLength.
  const maskR = (r1 + r0) / 2
  const maskW = r1 - r0 + 24

  return (
    <div ref={viewRef} className={cn('flex flex-col items-center', className)}>
      <div
        role="group"
        aria-label={`${title}. Dilimleri okumak için ok tuşlarını kullan.`}
        tabIndex={0}
        onKeyDown={(e) => {
          const next = stepIndex(e.key, active, data.length)
          if (next === undefined) return
          e.preventDefault()
          onActiveChange(next)
        }}
        onBlur={() => onActiveChange(null)}
        className="relative rounded-full"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          aria-hidden
          onPointerLeave={() => onActiveChange(null)}
          className="overflow-visible"
        >
          <defs>
            <mask id={`${uid}-sweep`} maskUnits="userSpaceOnUse" x={-size} y={-size} width={size * 3} height={size * 3}>
              <motion.circle
                cx={c}
                cy={c}
                r={maskR}
                fill="none"
                stroke="white"
                strokeWidth={maskW}
                transform={`rotate(-90 ${c} ${c})`}
                initial={{ pathLength: reduce ? 1 : 0 }}
                animate={{ pathLength: shown ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT }}
              />
            </mask>
          </defs>
          <g mask={`url(#${uid}-sweep)`}>
            {slices.map((s, i) => (
              <motion.path
                key={s.id}
                data-slice={s.id}
                d={s.path}
                fill={s.color}
                // A surface-colored stroke separates neighbouring slices.
                stroke="var(--surface)"
                strokeWidth={slices.length > 1 ? 2 : 0}
                strokeLinejoin="round"
                initial={false}
                animate={{
                  scale: active === i && !reduce ? ACTIVE_GROW : 1,
                  opacity: active !== null && active !== i ? 0.35 : 1,
                }}
                transition={{
                  scale: { type: 'spring', stiffness: 420, damping: 28 },
                  opacity: { duration: 0.15 },
                }}
                style={{ transformBox: 'view-box', transformOrigin: `${c}px ${c}px` }}
                onPointerEnter={() => onActiveChange(i)}
              />
            ))}
          </g>
        </svg>

        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={center.key}
              data-readout
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={
                reduce
                  ? { opacity: 0, transition: { duration: 0.1 } }
                  : { opacity: 0, y: -6, filter: 'blur(4px)', transition: { duration: 0.12, ease: EASE_OUT } }
              }
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="flex flex-col items-center px-2 text-center"
              style={{ maxWidth: r0 * 2 }}
            >
              <span
                className={cn(
                  'font-semibold tracking-tight tabular-nums',
                  center.value.length > 12 ? 'text-lg' : 'text-2xl',
                )}
              >
                {center.value}
              </span>
              <span className="max-w-full truncate text-xs text-muted">{center.label}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <ChartTable
        caption={title}
        head={['Kategori', 'Tutar', 'Pay']}
        rows={data.map((d) => [d.label, formatCurrency(d.value), formatPercent(d.ratio)])}
      />
    </div>
  )
}
