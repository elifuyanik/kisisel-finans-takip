import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { BACKUP_KEY, STORAGE_KEY, loadTransactions, saveTransactions } from '../src/lib/storage.ts'
import { memoryStore, tx } from './helpers.ts'

const fail = () => {
  throw new Error('SecurityError')
}
const stored = (raw: string) => memoryStore({ [STORAGE_KEY]: raw })

describe('saklama sınır durumları', () => {
  test('hiç kayıt yoksa boş ve hatasız', () => {
    const store = memoryStore()
    assert.deepEqual(loadTransactions(store), { transactions: [], error: null })
    assert.equal(store.data.size, 0)
  })
  test('boş liste kaydedilip okunur', () => {
    const store = memoryStore()
    assert.equal(saveTransactions([], store), null)
    assert.deepEqual(loadTransactions(store), { transactions: [], error: null })
    assert.equal(store.data.has(BACKUP_KEY), false)
  })
  test('dizi olmayan veri yedeklenir ve ana kayıt korunur', () => {
    for (const raw of ['', '{}', 'null', '5', '"metin"', '[1,']) {
      const store = stored(raw)
      const result = loadTransactions(store)
      assert.deepEqual(result.transactions, [], raw)
      assert.match(result.error!, /bozuk/, raw)
      assert.equal(store.data.get(BACKUP_KEY), raw)
      assert.equal(store.data.get(STORAGE_KEY), raw)
    }
  })
  test('alanı bozuk her kayıt atlanır', () => {
    const base = tx()
    const broken: unknown[] = [
      { ...base, id: 1 },
      { ...base, type: 'transfer' },
      { ...base, title: null },
      { ...base, amount: '10' },
      { ...base, amount: 0 },
      { ...base, category: 'yok' },
      { ...base, category: 'maas' },
      { ...base, date: '2026-02-30' },
      { ...base, note: 5 },
      { ...base, createdAt: undefined },
      'metin',
      [],
    ]
    for (const record of broken) {
      const result = loadTransactions(stored(JSON.stringify([record])))
      assert.deepEqual(result.transactions, [], JSON.stringify(record))
      assert.match(result.error!, /^1 geçersiz/)
    }
  })
  test('sonsuza taşan tutar atlanır', () => {
    const raw = JSON.stringify([tx()]).replace('"amount":10', '"amount":1e999')
    assert.deepEqual(loadTransactions(stored(raw)).transactions, [])
  })
  test('yedek yazılamazsa kullanıcı uyarılır, sağlam kayıtlar okunur', () => {
    const good = tx()
    const store = { getItem: () => JSON.stringify([good, null]), setItem: fail }
    const result = loadTransactions(store)
    assert.deepEqual(result.transactions, [good])
    assert.match(result.error!, /yedeklenemedi/)
  })
  test('okuma engelliyse hata mesajı döner', () => {
    const result = loadTransactions({ getItem: fail, setItem: fail })
    assert.deepEqual(result.transactions, [])
    assert.match(result.error!, /erişilemiyor/)
  })
  test('tarayıcı depolaması yoksa istisna fırlatmaz', () => {
    assert.match(loadTransactions().error!, /erişilemiyor/)
    assert.match(saveTransactions([tx()])!, /kaydedilemedi/)
  })
})
