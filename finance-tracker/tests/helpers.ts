import type { Transaction } from '../src/types.ts'

let seq = 0
export const tx = (patch: Partial<Transaction> = {}): Transaction => ({
  id: String(++seq),
  type: 'expense',
  title: 'Test',
  amount: 10,
  category: 'market',
  date: '2026-11-10',
  createdAt: '2026-11-10T10:00:00.000Z',
  ...patch,
})

export function memoryStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  }
}
