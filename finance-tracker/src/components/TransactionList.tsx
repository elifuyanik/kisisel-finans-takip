// Süzme, sıralama ve sayfalama düzeni 21st.dev "Dashboard Shell" (yazar: isaiahbjork)
// içindeki OrdersTable'dan uyarlandı.
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  ReceiptText,
  Search,
  SearchX,
  Trash2,
} from 'lucide-react'
import { type Ref, useState } from 'react'
import { TYPE_LABEL, findCategory } from '../lib/categories.ts'
import { cn } from '../lib/cn.ts'
import { formatCurrency, formatDay, formatMonth } from '../lib/format.ts'
import { type Sort, type SortKey, type TypeFilter, searchTransactions, sortTransactions } from '../lib/stats.ts'
import type { MonthKey, Transaction } from '../types.ts'
import { CategoryBadge } from './CategoryIcon.tsx'

const PAGE_SIZE = 8
const FILTERS: { value: TypeFilter; label: string; dot?: string }[] = [
  { value: 'all', label: 'Tümü' },
  { value: 'income', label: TYPE_LABEL.income, dot: 'bg-income' },
  { value: 'expense', label: TYPE_LABEL.expense, dot: 'bg-expense' },
]

interface Props {
  /** Seçili ayın işlemleri. */
  transactions: Transaction[]
  month: MonthKey
  query: string
  onQueryChange: (query: string) => void
  leavingId: string | null
  headingRef: Ref<HTMLHeadingElement>
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

export function TransactionList({
  transactions,
  month,
  query,
  onQueryChange,
  leavingId,
  headingRef,
  onEdit,
  onDelete,
}: Props) {
  const [filter, setFilter] = useState<TypeFilter>('all')
  const [sort, setSort] = useState<Sort>({ key: 'date', dir: 'desc' })
  const [page, setPage] = useState(0)

  const matches = searchTransactions(transactions, query)
  const rows = sortTransactions(
    matches.filter((t) => filter === 'all' || t.type === filter),
    sort,
  )
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const current = Math.min(page, pages - 1)
  const visible = rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)

  // Sonuç kümesi değişince ilk sayfaya dön.
  const shape = `${month}|${filter}|${query}|${sort.key}|${sort.dir}`
  const [lastShape, setLastShape] = useState(shape)
  if (lastShape !== shape) {
    setLastShape(shape)
    setPage(0)
  }

  const header = (key: SortKey, label: string, className?: string) => {
    const sorted = sort.key === key
    const Icon = !sorted ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown
    return (
      <th
        scope="col"
        aria-sort={sorted ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
        className={cn('px-3 font-medium', className)}
      >
        <button
          type="button"
          className={cn(
            'inline-flex h-9 cursor-pointer items-center gap-1 rounded-md transition-colors hover:text-ink',
            sorted && 'text-ink',
          )}
          onClick={() => setSort({ key, dir: sorted && sort.dir === 'desc' ? 'asc' : 'desc' })}
        >
          {label}
          <Icon aria-hidden className={cn('size-3', !sorted && 'opacity-50')} />
        </button>
      </th>
    )
  }

  return (
    <section
      id="islemler"
      tabIndex={-1}
      aria-labelledby="list-title"
      className="card @container scroll-mt-18 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
        <div>
          <h2 id="list-title" ref={headingRef} tabIndex={-1} className="section-title">
            Son İşlemler
          </h2>
          <p className="section-sub tabular-nums">
            {rows.length === transactions.length
              ? `${transactions.length} kayıt`
              : `${rows.length} / ${transactions.length} kayıt`}
          </p>
        </div>
        <div role="group" aria-label="Türe göre süz" className="flex flex-wrap items-center gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors',
                filter === f.value
                  ? 'border-line-strong bg-sunken text-ink'
                  : 'border-transparent text-muted hover:bg-sunken hover:text-ink',
              )}
            >
              {f.dot && <span aria-hidden className={cn('size-1.5 rounded-full', f.dot)} />}
              {f.label}
              <span className="text-muted tabular-nums">
                {f.value === 'all' ? matches.length : matches.filter((t) => t.type === f.value).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <label className="relative flex items-center">
          <span className="sr-only">İşlemlerde ara</span>
          <Search aria-hidden className="pointer-events-none absolute left-2.5 size-[0.9375rem] text-muted" />
          <input
            data-search
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="İşlemlerde ara"
            className="input input-sm pl-8"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center border-t border-line px-4 py-12 text-center">
          {transactions.length === 0 ? (
            <>
              <ReceiptText aria-hidden className="size-9 text-line-strong" />
              <p className="mt-3 text-sm font-semibold capitalize-first">{formatMonth(month)} için kayıt yok</p>
              <p className="section-sub">Formdan bir gelir ya da gider eklediğinde burada görünür.</p>
            </>
          ) : (
            <>
              <SearchX aria-hidden className="size-9 text-line-strong" />
              <p className="mt-3 text-sm font-semibold">Eşleşen işlem yok</p>
              <p className="section-sub">Başka bir arama dene ya da süzgeçleri temizle.</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm mt-3"
                onClick={() => {
                  setFilter('all')
                  onQueryChange('')
                }}
              >
                Süzgeçleri temizle
              </button>
            </>
          )}
        </div>
      ) : (
        <table className="w-full table-fixed border-collapse text-[0.8125rem]">
          <caption className="sr-only">Seçili ayın işlemleri, sütun başlıklarıyla sıralanabilir</caption>
          <thead>
            <tr className="border-y border-line bg-panel text-left text-xs text-muted">
              {header('title', 'İşlem', 'sm:pl-5')}
              <th scope="col" className="hidden w-40 px-3 font-medium @3xl:table-cell">Kategori</th>
              {header('date', 'Tarih', 'hidden w-36 @xl:table-cell')}
              {header('amount', 'Tutar', 'hidden w-40 text-right @xl:table-cell')}
              <th scope="col" className="w-12 px-2 @xl:w-24">
                <span className="sr-only">Eylemler</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((t) => {
              const category = findCategory(t.category)?.label
              const income = t.type === 'income'
              const amount = (
                <>
                  <span className="sr-only">{TYPE_LABEL[t.type]}: </span>
                  {income ? '+' : '−'}
                  {formatCurrency(t.amount)}
                </>
              )
              return (
                <tr
                  key={t.id}
                  onClick={() => onEdit(t)}
                  className={cn(
                    'row cursor-pointer border-b border-line transition-colors last:border-b-0 hover:bg-panel',
                    leavingId === t.id && 'row-leaving',
                  )}
                >
                  <td className="px-3 py-2.5 sm:pl-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <CategoryBadge id={t.category} />
                      <div className="min-w-0 flex-1">
                        {/* Satır tıklaması fare içindir; klavye bu düğmeyi kullanır. */}
                        <button type="button" className="block max-w-full cursor-pointer truncate text-left font-semibold">
                          {t.title}
                        </button>
                        <p className="truncate text-xs text-muted">
                          <span className="@xl:hidden">{formatDay(t.date)} · </span>
                          <span className="@3xl:hidden">{category}</span>
                          {t.note && <span className="@max-3xl:before:content-['_·_']">{t.note}</span>}
                        </p>
                        <p className={cn('font-semibold tabular-nums @xl:hidden', income ? 'text-income' : 'text-expense')}>
                          {amount}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden truncate px-3 text-muted @3xl:table-cell">{category}</td>
                  <td className="hidden px-3 text-muted tabular-nums @xl:table-cell">{formatDay(t.date)}</td>
                  <td className={cn('hidden px-3 text-right text-sm font-semibold whitespace-nowrap tabular-nums @xl:table-cell', income ? 'text-income' : 'text-expense')}>
                    {amount}
                  </td>
                  <td className="px-2" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end">
                      <button type="button" className="icon-btn @max-xl:hidden" aria-label={`Düzenle: ${t.title}`} onClick={() => onEdit(t)}>
                        <Pencil aria-hidden className="size-[0.9375rem]" />
                      </button>
                      <button type="button" className="icon-btn hover:text-expense" aria-label={`Sil: ${t.title}`} onClick={() => onDelete(t)}>
                        <Trash2 aria-hidden className="size-[0.9375rem]" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {rows.length > PAGE_SIZE && (
        <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-xs text-muted sm:px-5">
          <span className="tabular-nums">
            {current * PAGE_SIZE + 1}–{Math.min(rows.length, (current + 1) * PAGE_SIZE)} / {rows.length}
          </span>
          <div className="flex items-center gap-1">
            <button type="button" className="icon-btn" aria-label="Önceki sayfa" disabled={current === 0} onClick={() => setPage(current - 1)}>
              <ChevronLeft aria-hidden className="size-4" />
            </button>
            <span aria-live="polite" className="min-w-12 text-center tabular-nums">
              <span className="sr-only">Sayfa </span>
              {current + 1} / {pages}
            </span>
            <button type="button" className="icon-btn" aria-label="Sonraki sayfa" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
