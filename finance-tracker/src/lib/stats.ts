import type { MonthKey, Transaction, TransactionType } from '../types.ts'
import { findCategory } from './categories.ts'
import { monthOf, shiftMonth } from './format.ts'

// Kayan nokta hatası birikmesin diye toplamlar kuruş (tam sayı) üzerinden alınır.
const toKurus = (amount: number) => Math.round(amount * 100)

export function transactionsInMonth(list: readonly Transaction[], month: MonthKey): Transaction[] {
  return list
    .filter((t) => monthOf(t.date) === month)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
}

export interface Summary {
  income: number
  expense: number
  balance: number
}

export function summarize(list: readonly Transaction[]): Summary {
  let income = 0
  let expense = 0
  for (const t of list) {
    if (t.type === 'income') income += toKurus(t.amount)
    else expense += toKurus(t.amount)
  }
  return { income: income / 100, expense: expense / 100, balance: (income - expense) / 100 }
}

export interface CategoryTotal {
  category: string
  total: number
  ratio: number // 0–1
}

/** Yalnızca 0'dan büyük kategoriler, tutara göre azalan sırada. */
export function categoryTotals(
  list: readonly Transaction[],
  type: TransactionType,
): { total: number; items: CategoryTotal[] } {
  const sums = new Map<string, number>()
  for (const t of list) {
    if (t.type === type) sums.set(t.category, (sums.get(t.category) ?? 0) + toKurus(t.amount))
  }
  const total = [...sums.values()].reduce((a, b) => a + b, 0)
  const items = [...sums]
    .filter(([, sum]) => sum > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([category, sum]) => ({ category, total: sum / 100, ratio: sum / total }))
  return { total: total / 100, items }
}

export interface MonthSummary extends Summary {
  month: MonthKey
}

/** Seçili ay sonda olacak şekilde, eskiden yeniye `count` aylık özet. */
export function monthlySeries(
  list: readonly Transaction[],
  month: MonthKey,
  count = 6,
): MonthSummary[] {
  return Array.from({ length: count }, (_, i) => {
    const key = shiftMonth(month, i - count + 1)
    return { month: key, ...summarize(list.filter((t) => monthOf(t.date) === key)) }
  })
}

/** Önceki değere göre oransal değişim; önceki 0 ise karşılaştırma yoktur. */
export function percentChange(current: number, previous: number): number | null {
  return previous === 0 ? null : (current - previous) / Math.abs(previous)
}

export type TypeFilter = TransactionType | 'all'
export type SortKey = 'date' | 'title' | 'amount'
export interface Sort {
  key: SortKey
  dir: 'asc' | 'desc'
}

const fold = (text: string) => text.toLocaleLowerCase('tr-TR')

/** Başlık, not ve kategori adında Türkçe büyük/küçük harfe duyarsız arama. */
export function searchTransactions(list: readonly Transaction[], query: string): Transaction[] {
  const needle = fold(query.trim())
  if (!needle) return [...list]
  return list.filter((t) =>
    fold(`${t.title}\n${t.note ?? ''}\n${findCategory(t.category)?.label ?? ''}`).includes(needle),
  )
}

export function sortTransactions(list: readonly Transaction[], sort: Sort): Transaction[] {
  const direction = sort.dir === 'asc' ? 1 : -1
  const newestFirst = (a: Transaction, b: Transaction) =>
    b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  return [...list].sort((a, b) => {
    if (sort.key === 'date') return -newestFirst(a, b) * direction
    const compared =
      sort.key === 'amount' ? a.amount - b.amount : a.title.localeCompare(b.title, 'tr-TR')
    return compared * direction || newestFirst(a, b)
  })
}
