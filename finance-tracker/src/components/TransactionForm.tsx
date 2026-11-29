import { type FormEvent, useId, useState } from 'react'
import { TYPE_LABEL, categoriesFor, categoryColor } from '../lib/categories.ts'
import { MAX_DATE, MIN_DATE, formatAmountInput } from '../lib/format.ts'
import { type FormErrors, type FormValues, validateForm } from '../lib/validation.ts'
import type { Transaction, TransactionDraft } from '../types.ts'
import { CategoryIcon } from './CategoryIcon.tsx'
import { SegmentedControl } from './ui/SegmentedControl.tsx'

interface Props {
  /** Verilirse form düzenleme modunda açılır. */
  initial?: Transaction
  defaultDate: string
  submitLabel: string
  onSubmit: (draft: TransactionDraft) => void
  onCancel?: () => void
}

function initialValues(t?: Transaction): FormValues {
  return {
    type: t?.type ?? 'expense',
    title: t?.title ?? '',
    amount: t ? formatAmountInput(t.amount) : '',
    category: t?.category ?? '',
    // Boş tarih "dokunulmadı" demek; seçili aya göre varsayılan gösterilir.
    date: t?.date ?? '',
    note: t?.note ?? '',
  }
}

export function TransactionForm({ initial, defaultDate, submitLabel, onSubmit, onCancel }: Props) {
  const id = useId()
  const [values, setValues] = useState(() => initialValues(initial))
  const [dateTouched, setDateTouched] = useState(Boolean(initial))
  const [errors, setErrors] = useState<FormErrors>({})
  const date = dateTouched ? values.date : defaultDate

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const result = validateForm({ ...values, date })
    if (!result.ok) {
      setErrors(result.errors)
      const first = (['title', 'amount', 'category', 'date'] as const).find((k) => result.errors[k])
      form.querySelector<HTMLInputElement>(`[data-field="${first}"]`)?.focus()
      return
    }
    onSubmit(result.draft)
    if (!initial) {
      setValues({ ...initialValues(), type: values.type })
      setDateTouched(false)
      setErrors({})
    }
  }

  const field = (key: keyof FormErrors) => ({
    id: `${id}-${key}`,
    'data-field': key,
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `${id}-${key}-error` : undefined,
  })

  const error = (key: keyof FormErrors) =>
    errors[key] && (
      <p id={`${id}-${key}-error`} className="mt-1 text-sm font-medium text-expense">
        {errors[key]}
      </p>
    )

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <SegmentedControl
        legend="Tür"
        value={values.type}
        onChange={(type) => {
          if (type === values.type) return
          setValues((v) => ({ ...v, type, category: '' }))
          setErrors((e) => ({ ...e, category: undefined }))
        }}
        segments={[
          { value: 'expense', label: TYPE_LABEL.expense, activeClass: 'text-expense' },
          { value: 'income', label: TYPE_LABEL.income, activeClass: 'text-income' },
        ]}
      />

      <div>
        <label htmlFor={`${id}-title`} className="label">Başlık</label>
        <input
          {...field('title')}
          className="input"
          value={values.title}
          maxLength={80}
          autoComplete="off"
          placeholder={values.type === 'expense' ? 'örn. Market alışverişi' : 'örn. Kasım maaşı'}
          onChange={(e) => set('title', e.target.value)}
        />
        {error('title')}
      </div>

      <div className="grid gap-4 min-[420px]:grid-cols-2">
        <div>
          <label htmlFor={`${id}-amount`} className="label">Tutar (₺)</label>
          <input
            {...field('amount')}
            className="input font-semibold tabular-nums"
            value={values.amount}
            inputMode="decimal"
            autoComplete="off"
            maxLength={16}
            placeholder="0,00"
            onChange={(e) => set('amount', e.target.value)}
          />
          {error('amount')}
        </div>
        <div>
          <label htmlFor={`${id}-date`} className="label">Tarih</label>
          <input
            {...field('date')}
            className="input tabular-nums"
            type="date"
            min={MIN_DATE}
            max={MAX_DATE}
            value={date}
            onChange={(e) => {
              setDateTouched(true)
              set('date', e.target.value)
            }}
          />
          {error('date')}
        </div>
      </div>

      <fieldset aria-describedby={errors.category ? `${id}-category-error` : undefined}>
        <legend className="label">Kategori</legend>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(7.25rem,1fr))] gap-1.5">
          {categoriesFor(values.type).map((category, index) => {
            const checked = values.category === category.id
            return (
              <label key={category.id} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-category`}
                  className="peer sr-only"
                  data-field={index === 0 ? 'category' : undefined}
                  checked={checked}
                  onChange={() => set('category', category.id)}
                />
                <span
                  className={`flex min-h-9 items-center gap-1.5 rounded-control border px-2 text-[0.8125rem] font-medium whitespace-nowrap transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent active:scale-[0.97] ${
                    checked ? 'text-ink' : 'border-line text-muted hover:border-line-strong hover:text-ink'
                  } ${errors.category ? 'border-expense' : ''}`}
                  style={
                    checked
                      ? {
                          borderColor: categoryColor(category.id),
                          background: `color-mix(in oklab, ${categoryColor(category.id)} 13%, transparent)`,
                          boxShadow: `inset 0 0 0 1px ${categoryColor(category.id)}`,
                        }
                      : undefined
                  }
                >
                  <CategoryIcon id={category.id} className="size-4 shrink-0" />
                  {category.label}
                </span>
              </label>
            )
          })}
        </div>
        {error('category')}
      </fieldset>

      <div>
        <label htmlFor={`${id}-note`} className="label">
          Not <span className="font-normal text-muted">(opsiyonel)</span>
        </label>
        <textarea
          id={`${id}-note`}
          className="input min-h-16 resize-y"
          rows={2}
          maxLength={280}
          value={values.note}
          onChange={(e) => set('note', e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Vazgeç
          </button>
        )}
        <button type="submit" className={`btn btn-primary ${onCancel ? '' : 'w-full'}`}>
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
