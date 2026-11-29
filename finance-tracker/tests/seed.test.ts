import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { createSeedData } from '../src/lib/seed.ts'

const now = new Date(2026, 10, 5)
const today = '2026-11-05'

describe('örnek veri sınır durumları', () => {
  test('ocak ayında önceki yıla geçer', () => {
    const seed = createSeedData('2026-01', now)
    const months = new Set(seed.map((t) => t.date.slice(0, 7)))
    assert.deepEqual([...months], ['2026-01', '2025-12', '2025-11'])
  })
  test('kimlikler benzersiz, maaş ve kira her ay aynı', () => {
    const seed = createSeedData('2026-11', now)
    assert.equal(new Set(seed.map((t) => t.id)).size, seed.length)
    for (const category of ['maas', 'kira']) {
      const amounts = seed.filter((t) => t.category === category).map((t) => t.amount)
      assert.equal(new Set(amounts).size, 1, category)
    }
  })
  test('gelecek ay seçiliyken de ileri tarihli kayıt üretmez', () => {
    const seed = createSeedData('2027-01', now)
    assert.equal(seed.filter((t) => t.date > today).length, 0)
    const months = new Set(seed.map((t) => t.date.slice(0, 7)))
    assert.deepEqual([...months], ['2026-11', '2026-10', '2026-09'])
  })
})
