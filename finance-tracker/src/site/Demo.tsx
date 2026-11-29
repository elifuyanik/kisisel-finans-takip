import { useState } from 'react'
import { CategoryPieChart } from '../components/CategoryPieChart.tsx'
import { SummaryCards } from '../components/SummaryCards.tsx'
import { SegmentedControl } from '../components/ui/SegmentedControl.tsx'
import { formatMonthName } from '../lib/format.ts'
import { createSeedData } from '../lib/seed.ts'
import { monthlySeries, transactionsInMonth } from '../lib/stats.ts'
import type { MonthKey, TransactionType } from '../types.ts'
import { Reveal } from './Reveal.tsx'

const MONTHS: MonthKey[] = ['2026-09', '2026-10', '2026-11']

export function Demo() {
  // Bellekte örnek veri: panelin localStorage'ına dokunulmaz.
  const [data] = useState(() => createSeedData('2026-11', new Date(2026, 10, 30)))
  const [month, setMonth] = useState<MonthKey>('2026-11')
  const [type, setType] = useState<TransactionType>('expense')

  return (
    <section id="demo" className="border-y border-line bg-panel py-16 sm:py-24">
      <div className="container-site">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-accent">Canlı demo</p>
            <h2 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">Panelin gerçek parçalarıyla oyna.</h2>
            <p className="mt-4 text-pretty text-muted">
              Ayı değiştir, grafiğin üzerinde gezin. Buradaki rakamlar örnektir ve hiçbir yere kaydedilmez.
            </p>
          </div>
          <SegmentedControl
            legend="Demo ayı"
            value={month}
            onChange={setMonth}
            className="w-full sm:w-72"
            segments={MONTHS.map((m) => ({ value: m, label: <span className="capitalize">{formatMonthName(m)}</span> }))}
          />
        </Reveal>
        <Reveal className="mt-10 space-y-4">
          {/* Örnek veri üç ay; karşılaştırma için en az iki aylık seri gerekir. */}
          <SummaryCards series={monthlySeries(data, month, Math.max(2, MONTHS.indexOf(month) + 1))} />
          <CategoryPieChart transactions={transactionsInMonth(data, month)} type={type} onTypeChange={setType} />
        </Reveal>
      </div>
    </section>
  )
}
