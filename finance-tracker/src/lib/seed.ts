import type { MonthKey, Transaction, TransactionType } from '../types.ts'
import { shiftMonth, toISODate } from './format.ts'

type Row = [day: number, type: TransactionType, category: string, title: string, amount: number]

const ROWS: Row[] = [
  [1, 'income', 'maas', 'Aylık maaş', 52000],
  [2, 'expense', 'kira', 'Ev kirası', 18500],
  [3, 'expense', 'market', 'Haftalık market alışverişi', 1840.75],
  [5, 'expense', 'faturalar', 'Elektrik faturası', 685.4],
  [6, 'expense', 'ulasim', 'Toplu taşıma kartı', 750],
  [8, 'expense', 'yeme-icme', 'Arkadaşlarla akşam yemeği', 920],
  [9, 'income', 'ek-gelir', 'Serbest çalışma ödemesi', 7500],
  [11, 'expense', 'market', 'Manav ve market', 1265.2],
  [13, 'expense', 'faturalar', 'İnternet ve telefon', 540],
  [15, 'expense', 'saglik', 'Eczane', 385.9],
  [17, 'expense', 'eglence', 'Sinema ve konser bileti', 1100],
  [19, 'expense', 'egitim', 'Çevrim içi kurs', 899],
  [21, 'income', 'yatirim', 'Mevduat getirisi', 1320.5],
  [22, 'expense', 'alisveris', 'Kışlık mont', 3250],
  [24, 'expense', 'diger-gider', 'Evcil hayvan maması', 610],
]

/**
 * Verilen ay ve önceki iki ay için örnek kayıtlar. Bugünden ileri tarihli kayıt üretmez:
 * gelecek bir ay verilirse içinde bulunulan ay esas alınır.
 */
export function createSeedData(month: MonthKey, now = new Date()): Transaction[] {
  const today = toISODate(now)
  const currentMonth = today.slice(0, 7)
  const base = month > currentMonth ? currentMonth : month
  return [0, -1, -2].flatMap((offset) => {
    const target = shiftMonth(base, offset)
    return ROWS.map(([day, type, category, title, amount], index): Transaction => {
      const planned = `${target}-${String(day).padStart(2, '0')}`
      const isCurrentMonth = target === today.slice(0, 7)
      // Geçmiş aylarda tutarlar birebir aynı görünmesin.
      const factor = category === 'maas' || category === 'kira' ? 1 : 1 + offset * 0.07 * ((index % 3) - 1)
      return {
        id: crypto.randomUUID(),
        type,
        category,
        title,
        amount: Math.round(amount * factor * 100) / 100,
        date: isCurrentMonth && planned > today ? today : planned,
        createdAt: new Date(now.getTime() + index).toISOString(),
      }
    })
  })
}
