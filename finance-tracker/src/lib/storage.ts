import type { Transaction } from '../types.ts'
import { findCategory } from './categories.ts'
import { isValidDate } from './format.ts'

export const STORAGE_KEY = 'finance-tracker:transactions:v1'
/** Okunamayan veri üzerine yazılmadan önce buraya yedeklenir. */
export const BACKUP_KEY = `${STORAGE_KEY}:backup`

type Store = Pick<Storage, 'getItem' | 'setItem'>

export interface LoadResult {
  transactions: Transaction[]
  error: string | null
}

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== 'object' || value === null) return false
  const t = value as Record<string, unknown>
  return (
    typeof t.id === 'string' &&
    (t.type === 'income' || t.type === 'expense') &&
    typeof t.title === 'string' &&
    typeof t.amount === 'number' &&
    Number.isFinite(t.amount) &&
    t.amount > 0 &&
    typeof t.category === 'string' &&
    findCategory(t.category)?.type === t.type &&
    typeof t.date === 'string' &&
    isValidDate(t.date) &&
    (t.note === undefined || typeof t.note === 'string') &&
    typeof t.createdAt === 'string'
  )
}

function backup(store: Store, raw: string): string {
  try {
    store.setItem(BACKUP_KEY, raw)
    return `Orijinal veri tarayıcıda "${BACKUP_KEY}" anahtarına yedeklendi.`
  } catch {
    return 'Orijinal veri yedeklenemedi; yeni bir işlem kaydedersen üzerine yazılır.'
  }
}

export function loadTransactions(store?: Store): LoadResult {
  let target: Store
  let raw: string | null
  try {
    target = store ?? window.localStorage
    raw = target.getItem(STORAGE_KEY)
  } catch {
    return { transactions: [], error: 'Tarayıcı depolamasına erişilemiyor; veriler kalıcı olmayacak.' }
  }
  if (raw === null) return { transactions: [], error: null }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    parsed = null
  }
  if (!Array.isArray(parsed)) {
    return { transactions: [], error: `Kayıtlı veri bozuk, okunamadı. ${backup(target, raw)}` }
  }

  const transactions = parsed.filter(isTransaction)
  const skipped = parsed.length - transactions.length
  return {
    transactions,
    error: skipped > 0 ? `${skipped} geçersiz kayıt atlandı. ${backup(target, raw)}` : null,
  }
}

/** Başarısız olursa (dolu ya da kapalı depolama) hata mesajı döner. */
export function saveTransactions(list: readonly Transaction[], store?: Store): string | null {
  try {
    ;(store ?? window.localStorage).setItem(STORAGE_KEY, JSON.stringify(list))
    return null
  } catch {
    return 'Veriler kaydedilemedi (depolama dolu ya da kapalı). Sayfayı yenilersen son değişiklikler kaybolur.'
  }
}
