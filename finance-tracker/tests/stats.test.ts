import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  categoryTotals,
  monthlySeries,
  percentChange,
  searchTransactions,
  sortTransactions,
  summarize,
  transactionsInMonth,
} from '../src/lib/stats.ts'
import { tx } from './helpers.ts'

const early = tx({ title: 'Erken', createdAt: '2026-11-10T08:00:00.000Z' })
const late = tx({ title: 'Geç', createdAt: '2026-11-10T20:00:00.000Z' })

describe('ay filtresi ve özet', () => {
  test('aynı gündekiler en son eklenenden başlar, girdi değişmez', () => {
    const list = [early, late]
    assert.deepEqual(transactionsInMonth(list, '2026-11'), [late, early])
    assert.deepEqual(list, [early, late])
  })
  test('yıl sınırında aylar karışmaz', () => {
    const list = [tx({ date: '2025-12-31' }), tx({ date: '2026-01-01' }), tx({ date: '2026-12-15' })]
    assert.deepEqual(transactionsInMonth(list, '2025-12'), [list[0]])
    assert.deepEqual(transactionsInMonth(list, '2026-01'), [list[1]])
  })
  test('boş listede sıfır özet', () => {
    assert.deepEqual(transactionsInMonth([], '2026-11'), [])
    assert.deepEqual(summarize([]), { income: 0, expense: 0, balance: 0 })
  })
  test('gider geliri aşınca bakiye negatif ve kuruşu tam', () => {
    const list = [tx({ type: 'income', category: 'maas', amount: 0.1 }), tx({ amount: 0.3 })]
    assert.deepEqual(summarize(list), { income: 0.1, expense: 0.3, balance: -0.2 })
  })
  test('kategori toplamı diğer türü saymaz, oranlar 1 eder', () => {
    const list = [
      tx({ amount: 1 }),
      tx({ category: 'kira', amount: 2 }),
      tx({ type: 'income', category: 'maas', amount: 500 }),
    ]
    const { total, items } = categoryTotals(list, 'expense')
    assert.equal(total, 3)
    assert.equal(items.reduce((sum, i) => sum + i.ratio, 0), 1)
    assert.deepEqual(categoryTotals(list, 'income').items, [{ category: 'maas', total: 500, ratio: 1 }])
  })
})

describe('trend', () => {
  test('varsayılan 6 ay yıl sınırını geçer', () => {
    const series = monthlySeries([], '2026-02')
    assert.deepEqual(
      series.map((m) => m.month),
      ['2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02'],
    )
    assert.ok(series.every((m) => m.income === 0 && m.expense === 0 && m.balance === 0))
  })
  test('aralık dışındaki aylar seriye katılmaz', () => {
    const list = [tx({ date: '2026-12-01' }), tx({ date: '2026-09-30' })]
    assert.deepEqual(monthlySeries(list, '2026-11', 2).map((m) => m.expense), [0, 0])
  })
  test('düşüş negatif oran verir; 0 tabanında null', () => {
    assert.equal(percentChange(0, 100), -1)
    assert.equal(percentChange(-150, -100), -0.5)
    assert.equal(percentChange(0, 0), null)
  })
})

describe('arama ve sıralama', () => {
  test('eşleşme ve boş sorgu yeni dizi döner', () => {
    const list = [tx({ category: 'ulasim' }), tx()]
    assert.notEqual(searchTransactions(list, ''), list)
    assert.deepEqual(searchTransactions(list, ' ULAŞIM '), [list[0]])
    assert.deepEqual(searchTransactions([], 'x'), [])
  })
  test('tarih artan sıralamada eskiden yeniye', () => {
    const old = tx({ date: '2025-12-31' })
    const list = [late, old, early]
    assert.deepEqual(sortTransactions(list, { key: 'date', dir: 'asc' }), [old, early, late])
    assert.deepEqual(list, [late, old, early])
  })
  test('eşit tutarda her iki yönde de en yeni önde', () => {
    for (const dir of ['asc', 'desc'] as const) {
      assert.deepEqual(sortTransactions([early, late], { key: 'amount', dir }), [late, early], dir)
    }
  })
  test('başlıklar Türkçe alfabeye göre dizilir', () => {
    const list = ['Şeker', 'İncir', 'Dut', 'Çilek', 'Ispanak', 'Süt', 'Ceviz'].map((title) =>
      tx({ title }),
    )
    const expected = ['Ceviz', 'Çilek', 'Dut', 'Ispanak', 'İncir', 'Süt', 'Şeker']
    assert.deepEqual(sortTransactions(list, { key: 'title', dir: 'asc' }).map((t) => t.title), expected)
    assert.deepEqual(
      sortTransactions(list, { key: 'title', dir: 'desc' }).map((t) => t.title),
      expected.toReversed(),
    )
  })
})
