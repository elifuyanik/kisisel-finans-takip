import { Sparkles, TriangleAlert, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CategoryPieChart } from './components/CategoryPieChart.tsx'
import { MonthPicker } from './components/MonthPicker.tsx'
import { Header } from './components/shell/Header.tsx'
import { Sidebar } from './components/shell/Sidebar.tsx'
import { SummaryCards } from './components/SummaryCards.tsx'
import { TransactionForm } from './components/TransactionForm.tsx'
import { TransactionList } from './components/TransactionList.tsx'
import { ConfirmDialog } from './components/ui/ConfirmDialog.tsx'
import { Dialog } from './components/ui/Dialog.tsx'
import { Toast, type ToastMessage } from './components/ui/Toast.tsx'
import { useActiveSection } from './hooks/useActiveSection.ts'
import { useSidebarCollapsed } from './hooks/useSidebarCollapsed.ts'
import { useTheme } from './hooks/useTheme.ts'
import { useToday } from './hooks/useToday.ts'
import { useTransactions } from './hooks/useTransactions.ts'
import { cn } from './lib/cn.ts'
import { formatCurrency, formatMonth, monthOf, shiftMonth } from './lib/format.ts'
import { SECTION_IDS } from './lib/sections.ts'
import { createSeedData } from './lib/seed.ts'
import { monthlySeries, summarize, transactionsInMonth } from './lib/stats.ts'
import type { Transaction, TransactionDraft, TransactionType } from './types.ts'

const LEAVE_MS = 220
const TREND_MONTHS = 6

export default function App() {
  const { transactions, error, dismissError, add, update, remove, replaceAll } = useTransactions()
  const { preference, setPreference } = useTheme()
  const { collapsed, toggleCollapsed } = useSidebarCollapsed()
  const { active, goTo } = useActiveSection(SECTION_IDS)
  const today = useToday()
  const currentMonth = monthOf(today)
  const [month, setMonth] = useState(currentMonth)
  const [chartType, setChartType] = useState<TransactionType>('expense')
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [deleting, setDeleting] = useState<Transaction | null>(null)
  const [leavingId, setLeavingId] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const listHeading = useRef<HTMLHeadingElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const visible = transactionsInMonth(transactions, month)
  const summary = summarize(visible)
  const defaultDate = month === currentMonth ? today : `${month}-01`

  const notify = useCallback((text: string) => setToast({ id: Date.now(), text }), [])
  const clearToast = useCallback(() => setToast(null), [])

  // "/" tuşu görünür arama alanına odaklanır.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement
      if (target.closest('input, textarea, select, dialog, [contenteditable=true]')) return
      event.preventDefault()
      const inputs = [...document.querySelectorAll<HTMLInputElement>('input[data-search]')]
      inputs.find((input) => input.offsetParent !== null)?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function newTransaction() {
    goTo('yeni-islem')
    document
      .querySelector<HTMLInputElement>('#yeni-islem [data-field="title"]')
      ?.focus({ preventScroll: true })
  }

  /** Kayıt seçili ayın dışına düşerse kullanıcıya hangi aya gittiğini söyle. */
  const withMonth = (text: string, draft: TransactionDraft) =>
    monthOf(draft.date) === month ? text : `${text} (${formatMonth(monthOf(draft.date))})`

  function confirmDelete() {
    if (!deleting) return
    const { id } = deleting
    setDeleting(null)
    setLeavingId(id)
    window.setTimeout(() => {
      remove(id)
      setLeavingId(null)
      notify('İşlem silindi')
      listHeading.current?.focus({ preventScroll: true })
    }, LEAVE_MS)
  }

  const sidebarProps = { active, month, summary, count: visible.length }

  return (
    <div className="flex min-h-dvh">
      <aside
        aria-label="Kenar çubuğu"
        className={cn(
          'sticky top-0 h-dvh shrink-0 border-r border-line bg-panel transition-[width] duration-[260ms] ease-[cubic-bezier(0.32,0.72,0,1)] max-lg:hidden',
          collapsed ? 'w-16' : 'w-62',
        )}
      >
        <Sidebar
          {...sidebarProps}
          mode="rail"
          collapsed={collapsed}
          onNavigate={goTo}
          onToggleCollapsed={toggleCollapsed}
        />
      </aside>

      <div className="min-w-0 flex-1">
        <Header
          query={query}
          onQueryChange={setQuery}
          searchRef={searchRef}
          onOpenMenu={() => setMenuOpen(true)}
          onNewTransaction={newTransaction}
          theme={preference}
          onThemeChange={setPreference}
        />

        <main className="mx-auto max-w-7xl space-y-3 px-4 pt-5 pb-16 sm:space-y-4 sm:px-6 sm:pt-6">
          <section id="ozet" tabIndex={-1} className="scroll-mt-20 space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div>
                <h1 className="text-2xl leading-tight font-semibold tracking-tight">Genel Bakış</h1>
                <p className="mt-1 text-[0.8125rem] text-muted">
                  <span className="inline-block capitalize-first">{formatMonth(month)}</span> ·{' '}
                  {formatMonth(shiftMonth(month, -1))} ile karşılaştırmalı
                </p>
              </div>
              <MonthPicker month={month} currentMonth={currentMonth} onChange={setMonth} />
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-3 rounded-card bg-expense-soft p-4 text-sm font-medium">
                <TriangleAlert aria-hidden className="size-5 shrink-0 text-expense" />
                <p className="min-w-0 flex-1 break-words">{error}</p>
                <button type="button" className="icon-btn -m-1.5" aria-label="Uyarıyı kapat" onClick={dismissError}>
                  <X aria-hidden className="size-4" />
                </button>
              </div>
            )}

            {transactions.length === 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-dashed border-line-strong bg-surface p-4">
                <div>
                  <p className="text-sm font-semibold">Kesen henüz boş</p>
                  <p className="section-sub">İlk işlemini ekle ya da paneli örnek verilerle dene.</p>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    replaceAll(createSeedData(month))
                    notify('Örnek veriler yüklendi')
                  }}
                >
                  <Sparkles aria-hidden className="size-4" />
                  Örnek veri yükle
                </button>
              </div>
            )}

            <SummaryCards series={monthlySeries(transactions, month, TREND_MONTHS)} />
          </section>

          {/* Mobilde sıra: özet → form → grafik → liste */}
          <div className="grid gap-3 sm:gap-4 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <section
              id="yeni-islem"
              tabIndex={-1}
              aria-labelledby="form-title"
              className="card scroll-mt-18 p-4 sm:p-5 xl:col-start-2 xl:row-start-1"
            >
              <h2 id="form-title" className="section-title">Yeni İşlem</h2>
              <p className="section-sub mb-4">Gelir ya da gider kaydı ekle</p>
              <TransactionForm
                defaultDate={defaultDate}
                submitLabel="Ekle"
                onSubmit={(draft) => {
                  add(draft)
                  setChartType(draft.type)
                  notify(withMonth(`${formatCurrency(draft.amount)} eklendi`, draft))
                }}
              />
            </section>
            <div className="min-w-0 xl:col-start-1 xl:row-start-1">
              <CategoryPieChart transactions={visible} type={chartType} onTypeChange={setChartType} />
            </div>
          </div>

          <TransactionList
            transactions={visible}
            month={month}
            query={query}
            onQueryChange={setQuery}
            leavingId={leavingId}
            headingRef={listHeading}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        </main>
      </div>

      {menuOpen && (
        <Dialog title="Menü" drawer onClose={() => setMenuOpen(false)}>
          <Sidebar
            {...sidebarProps}
            mode="drawer"
            collapsed={false}
            onClose={() => setMenuOpen(false)}
            onNavigate={(id) => {
              setMenuOpen(false)
              // Diyalog kapanıp odağı geri verdikten sonra hedefe git.
              window.setTimeout(() => goTo(id), 0)
            }}
          />
        </Dialog>
      )}

      {editing && (
        <Dialog title="İşlemi düzenle" onClose={() => setEditing(null)}>
          <TransactionForm
            initial={editing}
            defaultDate={defaultDate}
            submitLabel="Kaydet"
            onCancel={() => setEditing(null)}
            onSubmit={(draft) => {
              update(editing.id, draft)
              setEditing(null)
              notify(withMonth('Değişiklikler kaydedildi', draft))
            }}
          />
        </Dialog>
      )}

      {deleting && (
        <ConfirmDialog
          title="İşlem silinsin mi?"
          message={`"${deleting.title}" (${formatCurrency(deleting.amount)}) kalıcı olarak silinecek.`}
          confirmLabel="Sil"
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}

      <Toast toast={toast} onDone={clearToast} />
    </div>
  )
}
