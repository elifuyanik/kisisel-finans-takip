import type { TransactionDraft, TransactionType } from '../types.ts'
import { findCategory } from './categories.ts'
import { MAX_AMOUNT, formatCurrency, isValidDate, parseAmount } from './format.ts'

export interface FormValues {
  type: TransactionType
  title: string
  amount: string
  category: string
  date: string
  note: string
}

export type FormErrors = Partial<Record<'title' | 'amount' | 'category' | 'date', string>>

export type ValidationResult =
  | { ok: true; draft: TransactionDraft }
  | { ok: false; errors: FormErrors }

export function validateForm(values: FormValues): ValidationResult {
  const errors: FormErrors = {}
  const title = values.title.trim()
  const note = values.note.trim()
  const amount = parseAmount(values.amount)

  if (!title) errors.title = 'Başlık zorunlu.'

  if (!values.amount.trim()) errors.amount = 'Tutar zorunlu.'
  else if (amount === null) errors.amount = 'Geçerli bir tutar yaz (örn. 1.250,50).'
  else if (amount <= 0) errors.amount = "Tutar 0'dan büyük olmalı."
  else if (amount > MAX_AMOUNT) errors.amount = `Tutar en fazla ${formatCurrency(MAX_AMOUNT)} olabilir.`

  if (findCategory(values.category)?.type !== values.type) errors.category = 'Bir kategori seç.'

  if (!values.date) errors.date = 'Tarih zorunlu.'
  else if (!isValidDate(values.date)) errors.date = 'Geçerli bir tarih seç.'

  if (amount === null || Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    draft: {
      type: values.type,
      title,
      amount,
      category: values.category,
      date: values.date,
      ...(note && { note }),
    },
  }
}
