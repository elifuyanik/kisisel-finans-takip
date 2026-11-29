import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { CATEGORIES } from '../src/lib/categories.ts'
import { formatChange, isValidDate, parseAmount, shiftMonth } from '../src/lib/format.ts'
import { createSeedData } from '../src/lib/seed.ts'
import {
  categoryTotals,
  monthlySeries,
  percentChange,
  searchTransactions,
  sortTransactions,
  summarize,
  transactionsInMonth,
} from '../src/lib/stats.ts'
import {
  BACKUP_KEY,
  STORAGE_KEY,
  loadTransactions,
  saveTransactions,
} from '../src/lib/storage.ts'
import { type FormValues, validateForm } from '../src/lib/validation.ts'
import { memoryStore, tx } from './helpers.ts'

describe('parseAmount', () => {
  test('Türkçe ve noktalı yazımları okur', () => {
    assert.equal(parseAmount('1.250,50'), 1250.5)
    assert.equal(parseAmount('1250,5'), 1250.5)
    assert.equal(parseAmount('1250.50'), 1250.5)
    assert.equal(parseAmount('1.250'), 1250)
    assert.equal(parseAmount('1.234.567'), 1234567)
    assert.equal(parseAmount(' ₺ 99 '), 99)
  })
  test('belirsiz girişi reddeder', () => {
    for (const bad of ['', 'abc', '1,2,3', '12,345', '1e5', '1.25.0', ',5']) {
      assert.equal(parseAmount(bad), null, bad)
    }
  })
})

describe('tarih yardımcıları', () => {
  test('yıl sınırında ay kaydırır', () => {
    assert.equal(shiftMonth('2026-01', -1), '2025-12')
    assert.equal(shiftMonth('2026-12', 1), '2027-01')
  })
  test('büyük değişim oranlarını kısaltır', () => {
    assert.equal(formatChange(-0.125), '%12,5')
    assert.equal(formatChange(16276), '%999+')
  })
  test('olmayan tarihleri reddeder', () => {
    assert.equal(isValidDate('2028-02-29'), true)
    assert.equal(isValidDate('2026-02-29'), false)
    assert.equal(isValidDate('0002-01-01'), false)
  })
})

describe('hesaplamalar', () => {
  const list = [
    tx({ amount: 0.1 }),
    tx({ amount: 0.2 }),
    tx({ category: 'kira', amount: 0.7, date: '2026-11-20' }),
    tx({ type: 'income', category: 'maas', amount: 100 }),
    tx({ amount: 999, date: '2026-10-31' }),
  ]
  const november = transactionsInMonth(list, '2026-11')

  test('ay filtresi ve azalan tarih sırası', () => {
    assert.equal(november.length, 4)
    assert.equal(november[0].date, '2026-11-20')
  })
  test('özet kayan nokta hatası biriktirmez', () => {
    assert.deepEqual(summarize(november), { income: 100, expense: 1, balance: 99 })
  })
  test('kategori toplamları tutara göre azalan', () => {
    const { total, items } = categoryTotals(november, 'expense')
    assert.equal(total, 1)
    assert.deepEqual(items, [
      { category: 'kira', total: 0.7, ratio: 0.7 },
      { category: 'market', total: 0.3, ratio: 0.3 },
    ])
  })
  test('boş listede boş sonuç', () => {
    assert.deepEqual(categoryTotals([], 'income'), { total: 0, items: [] })
  })
})

describe('form doğrulama', () => {
  const valid: FormValues = {
    type: 'expense',
    title: ' Market ',
    amount: '12,50',
    category: 'market',
    date: '2026-11-01',
    note: '  ',
  }
  test('geçerli girişi temizleyip döner', () => {
    const result = validateForm(valid)
    assert.ok(result.ok)
    assert.deepEqual(result.draft, {
      type: 'expense',
      title: 'Market',
      amount: 12.5,
      category: 'market',
      date: '2026-11-01',
    })
  })
  test('boş başlık, sıfır ve negatif tutar reddedilir', () => {
    for (const patch of [{ title: '   ' }, { amount: '0' }, { amount: '-5' }, { date: '' }]) {
      assert.equal(validateForm({ ...valid, ...patch }).ok, false, JSON.stringify(patch))
    }
  })
  test('türe uymayan kategori reddedilir', () => {
    assert.equal(validateForm({ ...valid, type: 'income' }).ok, false)
  })
})

describe('saklama', () => {
  test('kaydedileni geri okur', () => {
    const store = memoryStore()
    const list = [tx()]
    assert.equal(saveTransactions(list, store), null)
    assert.deepEqual(loadTransactions(store), { transactions: list, error: null })
  })
  test('bozuk JSON yedeklenir', () => {
    const store = memoryStore({ [STORAGE_KEY]: '{bozuk' })
    const result = loadTransactions(store)
    assert.deepEqual(result.transactions, [])
    assert.ok(result.error)
    assert.equal(store.data.get(BACKUP_KEY), '{bozuk')
  })
  test('geçersiz kayıtlar atlanır, sağlamlar kalır', () => {
    const good = tx()
    const raw = JSON.stringify([good, { id: 'x' }, tx({ amount: -1 }), null])
    const result = loadTransactions(memoryStore({ [STORAGE_KEY]: raw }))
    assert.deepEqual(result.transactions, [good])
    assert.match(result.error!, /^3 geçersiz/)
  })
  test('dolu depolama hata mesajı döndürür', () => {
    const store = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    assert.ok(saveTransactions([tx()], store))
  })
})

test('örnek veri geçerlidir, tüm türleri içerir ve ileri tarihli değildir', () => {
  const now = new Date(2026, 10, 5)
  const seed = createSeedData('2026-11', now)
  const store = memoryStore({ [STORAGE_KEY]: JSON.stringify(seed) })
  assert.equal(loadTransactions(store).transactions.length, seed.length)
  assert.ok(seed.every((t) => t.date <= '2026-11-05'))
  assert.ok(seed.every((t) => CATEGORIES.some((c) => c.id === t.category && c.type === t.type)))
  assert.equal(new Set(seed.map((t) => t.date.slice(0, 7))).size, 3)
})

describe('trend, arama ve sıralama', () => {
  const list = [
    tx({ title: 'İnternet', amount: 50, date: '2026-11-03', category: 'faturalar' }),
    tx({ title: 'Çay', amount: 5, date: '2026-11-09', note: 'ofis için' }),
    tx({ title: 'Armut', amount: 20, date: '2026-09-01' }),
  ]

  test('aylık seri boş ayları sıfırla doldurur', () => {
    const series = monthlySeries(list, '2026-11', 4)
    assert.deepEqual(series.map((m) => m.month), ['2026-08', '2026-09', '2026-10', '2026-11'])
    assert.deepEqual(series.map((m) => m.expense), [0, 20, 0, 55])
  })
  test('değişim oranı; önceki 0 ise null, negatif tabanda yön korunur', () => {
    assert.equal(percentChange(150, 100), 0.5)
    assert.equal(percentChange(50, 0), null)
    assert.equal(percentChange(100, -100), 2)
  })
  test('arama Türkçe harflere duyarsızdır, not ve kategoriyi de tarar', () => {
    assert.equal(searchTransactions(list, 'internet')[0].title, 'İnternet')
    assert.equal(searchTransactions(list, 'İNTERNET').length, 1)
    assert.equal(searchTransactions(list, 'OFİS')[0].title, 'Çay')
    assert.equal(searchTransactions(list, 'fatura').length, 1)
    assert.equal(searchTransactions(list, '  ').length, 3)
    assert.equal(searchTransactions(list, 'yok').length, 0)
  })
  test('sütuna göre sıralar', () => {
    const titles = (key: 'date' | 'title' | 'amount', dir: 'asc' | 'desc') =>
      sortTransactions(list, { key, dir }).map((t) => t.title)
    assert.deepEqual(titles('date', 'desc'), ['Çay', 'İnternet', 'Armut'])
    assert.deepEqual(titles('amount', 'asc'), ['Çay', 'Armut', 'İnternet'])
    assert.deepEqual(titles('title', 'asc'), ['Armut', 'Çay', 'İnternet'])
  })
})
