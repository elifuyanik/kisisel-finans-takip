// 21st.dev "Dashboard Shell" (yazar: isaiahbjork) kenar çubuğundan uyarlandı.
import {
  ArrowLeftRight,
  ChartPie,
  CirclePlus,
  LayoutDashboard,
  type LucideIcon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  X,
} from 'lucide-react'
import { cn } from '../../lib/cn.ts'
import { formatMonth, formatPercent } from '../../lib/format.ts'
import { type SectionId, SECTIONS } from '../../lib/sections.ts'
import type { Summary } from '../../lib/stats.ts'
import type { MonthKey } from '../../types.ts'

const ICONS: Record<SectionId, LucideIcon> = {
  ozet: LayoutDashboard,
  dagilim: ChartPie,
  'yeni-islem': CirclePlus,
  islemler: ArrowLeftRight,
}

interface Props {
  mode: 'rail' | 'drawer'
  collapsed: boolean
  active: string
  month: MonthKey
  summary: Summary
  count: number
  onNavigate: (id: string) => void
  onToggleCollapsed?: () => void
  onClose?: () => void
}

function BudgetMeter({ month, summary }: { month: MonthKey; summary: Summary }) {
  const { income, expense } = summary
  const ratio = income > 0 ? expense / income : expense > 0 ? 1 : 0
  const over = expense > income
  const text =
    income > 0
      ? `Gelirin ${formatPercent(ratio)} kadarı harcandı`
      : expense > 0
        ? 'Bu ay gelir kaydı yok'
        : 'Bu ay henüz hareket yok'
  return (
    <div className="rounded-card border border-line bg-surface p-3 shadow-raised">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-semibold">Harcama oranı</span>
        <span className="text-muted capitalize-first">{formatMonth(month)}</span>
      </div>
      <div
        role="meter"
        aria-label="Gelirin harcanan kısmı"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(Math.min(ratio, 1) * 100)}
        aria-valuetext={text}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken"
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-500', over ? 'bg-expense' : 'bg-accent')}
          style={{ width: `${Math.min(ratio, 1) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-xs leading-snug text-muted">{text}</p>
    </div>
  )
}

export function Sidebar({
  mode,
  collapsed,
  active,
  month,
  summary,
  count,
  onNavigate,
  onToggleCollapsed,
  onClose,
}: Props) {
  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-14 shrink-0 items-center gap-2.5 border-b border-line', collapsed ? 'justify-center px-2' : 'px-4')}>
        <img src="/favicon.svg" alt="" className="size-8" />
        {!collapsed && (
          <span className="min-w-0 flex-1">
            <span className="block text-sm leading-tight font-semibold">Kese</span>
            <span className="block truncate text-xs leading-tight text-muted">Kişisel finans</span>
          </span>
        )}
        {mode === 'drawer' && (
          <button type="button" className="icon-btn" aria-label="Menüyü kapat" onClick={onClose} autoFocus>
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>

      <nav aria-label="Panel bölümleri" className={cn('flex-1 overflow-y-auto py-3', collapsed ? 'px-2' : 'px-3')}>
        <ul className="flex flex-col gap-0.5">
          {SECTIONS.map((item) => {
            const current = item.id === active
            const Icon = ICONS[item.id]
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigate(item.id)
                  }}
                  aria-current={current ? 'location' : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    'group relative flex h-9 items-center gap-2.5 rounded-control border text-[0.8438rem] transition-colors',
                    collapsed ? 'justify-center' : 'px-2.5',
                    current
                      ? 'border-line bg-surface font-semibold shadow-raised'
                      : 'border-transparent text-muted hover:bg-sunken hover:text-ink',
                  )}
                >
                  {current && (
                    <span aria-hidden className={cn('absolute top-2 h-5 w-[3px] rounded-r-full bg-accent', collapsed ? '-left-[9px]' : '-left-[13px]')} />
                  )}
                  <Icon aria-hidden className={cn('size-[1.0625rem] shrink-0', current && 'text-accent')} />
                  {collapsed ? (
                    <span className="sr-only">{item.label}</span>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.id === 'islemler' && count > 0 && (
                        <span className="rounded-md bg-sunken px-1.5 py-px text-[0.6875rem] text-muted tabular-nums">
                          {count}
                        </span>
                      )}
                    </>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className={cn('shrink-0 space-y-2.5 border-t border-line', collapsed ? 'p-2' : 'p-3')}>
        {!collapsed && (
          <>
            <BudgetMeter month={month} summary={summary} />
            <p className="flex items-start gap-2 px-1 text-xs leading-snug text-muted">
              <ShieldCheck aria-hidden className="mt-px size-3.5 shrink-0" />
              Veriler yalnızca bu tarayıcıda saklanır.
            </p>
          </>
        )}
        {mode === 'rail' && (
          <button
            type="button"
            className={cn('icon-btn', collapsed ? 'mx-auto' : 'w-full! grid-flow-col justify-start gap-2 px-2.5 text-xs font-medium')}
            onClick={onToggleCollapsed}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Kenar çubuğunu genişlet' : 'Kenar çubuğunu daralt'}
          >
            {collapsed ? <PanelLeftOpen aria-hidden className="size-4" /> : <PanelLeftClose aria-hidden className="size-4" />}
            {!collapsed && <span aria-hidden>Daralt</span>}
          </button>
        )}
      </div>
    </div>
  )
}
