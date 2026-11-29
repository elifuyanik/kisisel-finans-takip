import type { MonthKey } from '../types.ts'

const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 })
const monthName = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
const monthOnly = new Intl.DateTimeFormat('tr-TR', { month: 'long' })
const dayName = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' })
const amountInput = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2, useGrouping: false })

export const MAX_AMOUNT = 999_999_999.99
export const MIN_DATE = '1900-01-01'
export const MAX_DATE = '2100-12-31'

export const formatCurrency = (value: number): string => currency.format(value)

/** `ratio` 0–1 arasındadır. */
export const formatPercent = (ratio: number): string =>
  ratio > 0 && ratio < 0.001 ? `<${percent.format(0.001)}` : percent.format(ratio)

export const formatAmountInput = (value: number): string => amountInput.format(value)

const pad = (n: number) => String(n).padStart(2, '0')

/** Yerel saat dilimine göre YYYY-MM-DD (toISOString UTC'ye kaydırır). */
export const toISODate = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const isValidDate = (iso: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(iso) &&
  iso >= MIN_DATE &&
  iso <= MAX_DATE &&
  toISODate(parseISODate(iso)) === iso

export const formatDay = (iso: string): string => dayName.format(parseISODate(iso))

export const monthOf = (isoDate: string): MonthKey => isoDate.slice(0, 7)

export const formatMonth = (month: MonthKey): string =>
  monthName.format(parseISODate(`${month}-01`))

export const formatMonthName = (month: MonthKey): string =>
  monthOnly.format(parseISODate(`${month}-01`))

/** Değişim oranının büyüklüğü; çok büyük sıçramalar "%999+" olarak kısaltılır. */
export const formatChange = (ratio: number): string =>
  Math.abs(ratio) > 9.99 ? `${percent.format(9.99)}+` : formatPercent(Math.abs(ratio))

export function shiftMonth(month: MonthKey, delta: number): MonthKey {
  const [y, m] = month.split('-').map(Number)
  return monthOf(toISODate(new Date(y, m - 1 + delta, 1)))
}

/**
 * Türkçe tutar girişini sayıya çevirir: "1.250,50", "1250,5", "1250.50", "1.250".
 * Anlaşılamayan girişte `null` döner.
 */
export function parseAmount(input: string): number | null {
  const text = input.replace(/[\s₺]/g, '')
  let normalized: string
  if (/^-?(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(text)) {
    normalized = text.replace(/\./g, '').replace(',', '.')
  } else if (/^-?\d+\.\d{1,2}$/.test(text)) {
    normalized = text
  } else {
    return null
  }
  return Number(normalized)
}
