// Kart düzeni 21st.dev "Dashboard Shell" (yazar: isaiahbjork) KPI kartlarından uyarlandı.
import { ArrowDownLeft, ArrowDownRight, ArrowUpRight, type LucideIcon, Minus, Wallet } from 'lucide-react'
import { cn } from '../lib/cn.ts'
import { formatChange, formatCurrency, formatMonth, formatMonthName } from '../lib/format.ts'
import { type MonthSummary, percentChange } from '../lib/stats.ts'
import { Sparkline } from './ui/Sparkline.tsx'

interface CardProps {
  label: string
  icon: LucideIcon
  iconClass: string
  value: number
  values: number[]
  months: string
  previousMonth: string
  /** Giderde düşüş iyi haberdir. */
  lowerIsBetter?: boolean
  valueClass?: string
  lineClass: string
}

function KpiCard({
  label,
  icon: Icon,
  iconClass,
  value,
  values,
  months,
  previousMonth,
  lowerIsBetter,
  valueClass,
  lineClass,
}: CardProps) {
  const change = percentChange(value, values[values.length - 2])
  const flat = change === null || change === 0
  const up = !flat && change > 0
  const good = !flat && up !== Boolean(lowerIsBetter)
  const Arrow = flat ? Minus : up ? ArrowUpRight : ArrowDownRight

  return (
    <article className="card @container flex flex-col p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-[0.8125rem] font-medium text-muted">
        <span className={cn('grid size-7 place-items-center rounded-lg', iconClass)}>
          <Icon aria-hidden className="size-4" />
        </span>
        {label}
      </h2>
      <p
        data-value
        className={cn(
          'mt-3 text-[clamp(1.25rem,9.5cqi,1.875rem)] leading-tight font-semibold tracking-tight break-words tabular-nums',
          valueClass,
        )}
      >
        {formatCurrency(value)}
      </p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium tabular-nums',
              flat ? 'bg-sunken text-muted' : good ? 'bg-income-soft text-income' : 'bg-expense-soft text-expense',
            )}
          >
            <Arrow aria-hidden className="size-3" />
            {change === null ? 'Yeni' : formatChange(change)}
            {!flat && <span className="sr-only">{up ? 'artış' : 'azalış'}</span>}
          </span>
          <span className="text-muted">
            {change === null ? `${previousMonth}: kayıt yok` : `${previousMonth} ayına göre`}
          </span>
        </p>
        <span className={cn('hidden shrink-0 @[15rem]:block', lineClass)} title={months}>
          <Sparkline values={values} />
        </span>
      </div>
    </article>
  )
}

/** `series` eskiden yeniye sıralıdır; son eleman seçili aydır. */
export function SummaryCards({ series }: { series: MonthSummary[] }) {
  const current = series[series.length - 1]
  const previous = series[series.length - 2]
  const shared = {
    months: `${formatMonth(series[0].month)} – ${formatMonth(current.month)}`,
    previousMonth: formatMonthName(previous.month),
  }
  return (
    <section aria-label="Aylık özet" className="grid gap-3 sm:gap-4 md:grid-cols-3">
      <KpiCard
        {...shared}
        label="Toplam Gelir"
        icon={ArrowDownLeft}
        iconClass="bg-income-soft text-income"
        value={current.income}
        values={series.map((m) => m.income)}
        lineClass="text-income"
      />
      <KpiCard
        {...shared}
        label="Toplam Gider"
        icon={ArrowUpRight}
        iconClass="bg-expense-soft text-expense"
        value={current.expense}
        values={series.map((m) => m.expense)}
        lowerIsBetter
        lineClass="text-expense"
      />
      <KpiCard
        {...shared}
        label="Net Bakiye"
        icon={Wallet}
        iconClass="bg-accent-soft text-accent"
        value={current.balance}
        values={series.map((m) => m.balance)}
        valueClass={current.balance < 0 ? 'text-expense' : undefined}
        lineClass="text-accent"
      />
    </section>
  )
}
