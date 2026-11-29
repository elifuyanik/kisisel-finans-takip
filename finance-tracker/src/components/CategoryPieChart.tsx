import { ChartPie } from 'lucide-react'
import { useState } from 'react'
import { TYPE_LABEL, categoryColor, findCategory } from '../lib/categories.ts'
import { cn } from '../lib/cn.ts'
import { formatCurrency, formatPercent } from '../lib/format.ts'
import { categoryTotals } from '../lib/stats.ts'
import type { Transaction, TransactionType } from '../types.ts'
import { CategoryIcon } from './CategoryIcon.tsx'
import { DonutChart, type DonutSlice } from './ui/chart-donut.tsx'
import { SegmentedControl } from './ui/SegmentedControl.tsx'

interface Props {
  transactions: Transaction[]
  type: TransactionType
  onTypeChange: (type: TransactionType) => void
}

function Breakdown({ slices, total, type }: { slices: DonutSlice[]; total: number; type: TransactionType }) {
  const [active, setActive] = useState<number | null>(null)
  const max = slices[0].value
  return (
    <div className="mt-5 flex flex-1 flex-col items-center justify-center gap-6 @xl:flex-row @xl:gap-8">
      <DonutChart
        className="shrink-0"
        title={`${TYPE_LABEL[type]} dağılımı`}
        data={slices}
        total={total}
        totalLabel={`Toplam ${TYPE_LABEL[type]}`}
        active={active}
        onActiveChange={setActive}
      />
      <ul aria-label={`${TYPE_LABEL[type]} kategorileri`} className="w-full min-w-0">
        {slices.map((slice, i) => (
          <li
            key={slice.id}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            className={cn(
              'rounded-control px-2 py-1.5 transition',
              active === i && 'bg-sunken',
              active !== null && active !== i && 'opacity-50',
            )}
          >
            <div className="flex flex-wrap items-center gap-x-2 text-[0.8125rem]">
              <CategoryIcon id={slice.id} className="size-4 shrink-0" />
              <span className="min-w-20 flex-1 truncate font-medium">{slice.label}</span>
              <span className="ml-auto flex items-center gap-2 tabular-nums">
                <span className="font-semibold">{formatCurrency(slice.value)}</span>
                <span className="w-12 shrink-0 text-right text-muted">{formatPercent(slice.ratio)}</span>
              </span>
            </div>
            {/* Pay çubuğu: en büyük kategoriye göre ölçekli. */}
            <div aria-hidden className="mt-1.5 h-1 overflow-hidden rounded-full bg-sunken">
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{ width: `${(slice.value / max) * 100}%`, background: slice.color }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function CategoryPieChart({ transactions, type, onTypeChange }: Props) {
  const { total, items } = categoryTotals(transactions, type)
  const slices: DonutSlice[] = items.map((item) => ({
    id: item.category,
    label: findCategory(item.category)?.label ?? item.category,
    value: item.total,
    ratio: item.ratio,
    color: categoryColor(item.category),
  }))

  return (
    <section
      id="dagilim"
      tabIndex={-1}
      aria-labelledby="chart-title"
      className="card @container flex h-full scroll-mt-18 flex-col p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="chart-title" className="section-title">Kategori Dağılımı</h2>
          <p className="section-sub">
            {slices.length > 0 ? `${slices.length} kategori` : 'Seçili ayın kategorileri'}
          </p>
        </div>
        <SegmentedControl
          legend="Grafikte gösterilecek tür"
          value={type}
          onChange={onTypeChange}
          className="w-40"
          segments={[
            { value: 'expense', label: TYPE_LABEL.expense, activeClass: 'text-expense' },
            { value: 'income', label: TYPE_LABEL.income, activeClass: 'text-income' },
          ]}
        />
      </div>

      {slices.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="grid size-40 place-items-center rounded-full border-[1.25rem] border-sunken">
            <ChartPie aria-hidden className="size-8 text-line-strong" />
          </div>
          <p className="mt-5 text-sm font-semibold">
            Bu ay henüz {type === 'expense' ? 'gider' : 'gelir'} eklemedin
          </p>
          <p className="section-sub">İlk kaydı eklediğinde dağılım burada belirir.</p>
        </div>
      ) : (
        // Ay veya tür değişince etkin dilim sıfırlanır ve süpürme animasyonu yeniden oynar.
        <Breakdown key={`${type}-${transactions[0]?.date.slice(0, 7)}`} slices={slices} total={total} type={type} />
      )}
    </section>
  )
}
