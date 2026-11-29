export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string // crypto.randomUUID()
  type: TransactionType
  title: string
  amount: number // her zaman pozitif; işareti `type` belirler
  category: string // kategori id'si
  date: string // YYYY-MM-DD
  note?: string
  createdAt: string // ISO datetime
}

/** Formdan gelen, henüz kimliği olmayan işlem. */
export type TransactionDraft = Omit<Transaction, 'id' | 'createdAt'>

/** YYYY-MM */
export type MonthKey = string
