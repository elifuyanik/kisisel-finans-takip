import type { TransactionType } from '../types.ts'

export interface Category {
  id: string
  label: string
  type: TransactionType
}

export const CATEGORIES: readonly Category[] = [
  { id: 'market', label: 'Market', type: 'expense' },
  { id: 'kira', label: 'Kira', type: 'expense' },
  { id: 'faturalar', label: 'Faturalar', type: 'expense' },
  { id: 'ulasim', label: 'Ulaşım', type: 'expense' },
  { id: 'yeme-icme', label: 'Yeme-İçme', type: 'expense' },
  { id: 'saglik', label: 'Sağlık', type: 'expense' },
  { id: 'eglence', label: 'Eğlence', type: 'expense' },
  { id: 'alisveris', label: 'Alışveriş', type: 'expense' },
  { id: 'egitim', label: 'Eğitim', type: 'expense' },
  { id: 'diger-gider', label: 'Diğer', type: 'expense' },
  { id: 'maas', label: 'Maaş', type: 'income' },
  { id: 'ek-gelir', label: 'Ek Gelir', type: 'income' },
  { id: 'yatirim', label: 'Yatırım', type: 'income' },
  { id: 'hediye', label: 'Hediye', type: 'income' },
  { id: 'diger-gelir', label: 'Diğer', type: 'income' },
]

export function categoriesFor(type: TransactionType): Category[] {
  return CATEGORIES.filter((c) => c.type === type)
}

export function findCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id)
}

/** Renkler index.css içinde açık/koyu tema için ayrı tanımlıdır. */
export function categoryColor(id: string): string {
  return `var(--cat-${id})`
}

export const TYPE_LABEL: Record<TransactionType, string> = {
  income: 'Gelir',
  expense: 'Gider',
}
