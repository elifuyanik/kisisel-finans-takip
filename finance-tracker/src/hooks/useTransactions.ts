import { useCallback, useEffect, useRef, useState } from 'react'
import { STORAGE_KEY, loadTransactions, saveTransactions } from '../lib/storage.ts'
import type { Transaction, TransactionDraft } from '../types.ts'

export function useTransactions() {
  const [initial] = useState(() => loadTransactions())
  const [transactions, setTransactions] = useState(initial.transactions)
  const [error, setError] = useState(initial.error)
  // Depodan yeni okunan liste geri yazılmaz; bozuk veri kullanıcı değişiklik yapmadan ezilmez.
  const loaded = useRef(initial.transactions)

  useEffect(() => {
    if (transactions === loaded.current) return
    const saveError = saveTransactions(transactions)
    // Yazma sonucu ancak dış sisteme (localStorage) yazıldıktan sonra bilinir.
    // oxlint-disable-next-line react/set-state-in-effect
    if (saveError) setError(saveError)
  }, [transactions])

  // Başka sekmede yapılan değişiklikleri al; sekmeler birbirinin verisini ezmesin.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return
      const next = loadTransactions()
      loaded.current = next.transactions
      setTransactions(next.transactions)
      setError(next.error)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const add = useCallback((draft: TransactionDraft) => {
    const created: Transaction = {
      ...draft,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    setTransactions((list) => [...list, created])
  }, [])

  const update = useCallback((id: string, draft: TransactionDraft) => {
    setTransactions((list) =>
      list.map((t) => (t.id === id ? { ...draft, id, createdAt: t.createdAt } : t)),
    )
  }, [])

  const remove = useCallback((id: string) => {
    setTransactions((list) => list.filter((t) => t.id !== id))
  }, [])

  const dismissError = useCallback(() => setError(null), [])

  return { transactions, error, dismissError, add, update, remove, replaceAll: setTransactions }
}
