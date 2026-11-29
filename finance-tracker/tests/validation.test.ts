import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { type FormValues, validateForm } from '../src/lib/validation.ts'

const valid: FormValues = {
  type: 'expense',
  title: 'Market',
  amount: '10',
  category: 'market',
  date: '2026-11-01',
  note: '',
}
const errorsOf = (patch: Partial<FormValues>) => {
  const result = validateForm({ ...valid, ...patch })
  assert.ok(!result.ok, JSON.stringify(patch))
  return result.errors
}

describe('form sınır durumları', () => {
  test('boş formda dört alan da hata verir', () => {
    assert.deepEqual(errorsOf({ title: '', amount: '  ', category: '', date: '' }), {
      title: 'Başlık zorunlu.',
      amount: 'Tutar zorunlu.',
      category: 'Bir kategori seç.',
      date: 'Tarih zorunlu.',
    })
  })
  test('tutar hatasının nedeni mesajda ayrışır', () => {
    assert.match(errorsOf({ amount: 'on lira' }).amount!, /Geçerli bir tutar/)
    assert.match(errorsOf({ amount: '0,00' }).amount!, /büyük olmalı/)
    assert.match(errorsOf({ amount: '1.000.000.000' }).amount!, /en fazla/)
  })
  test('en küçük ve en büyük tutar kabul edilir', () => {
    for (const amount of ['0,01', '999.999.999,99']) {
      assert.equal(validateForm({ ...valid, amount }).ok, true, amount)
    }
  })
  test('olmayan tarih reddedilir, artık gün kabul edilir', () => {
    assert.equal(errorsOf({ date: '2026-02-29' }).date, 'Geçerli bir tarih seç.')
    assert.equal(validateForm({ ...valid, date: '2028-02-29' }).ok, true)
  })
  test('not kırpılarak taslağa eklenir', () => {
    const result = validateForm({ ...valid, note: '  nakit  ' })
    assert.ok(result.ok)
    assert.equal(result.draft.note, 'nakit')
  })
  test('gelir türünde gelir kategorisi geçerlidir', () => {
    assert.equal(validateForm({ ...valid, type: 'income', category: 'maas' }).ok, true)
  })
})
