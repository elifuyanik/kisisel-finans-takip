import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  formatAmountInput,
  formatChange,
  formatCurrency,
  formatDay,
  formatMonth,
  formatMonthName,
  formatPercent,
  isValidDate,
  monthOf,
  parseAmount,
  shiftMonth,
  toISODate,
} from '../src/lib/format.ts'

describe('tutar yazımı', () => {
  test('boşluk, ₺ ve eksi işaretiyle okur', () => {
    assert.equal(parseAmount('₺1.000'), 1000)
    assert.equal(parseAmount('1 250,50 ₺'), 1250.5)
    assert.equal(parseAmount('-12,50'), -12.5)
    assert.equal(parseAmount('999.999.999,99'), 999999999.99)
  })
  test('yanlış gruplama ve yarım yazımı reddeder', () => {
    for (const bad of ['12.34,5', '1,000.50', '1.250,', '1250.', '--5', '+5', '1..250', '   ']) {
      assert.equal(parseAmount(bad), null, bad)
    }
  })
  test('forma yazılan tutar aynı değere geri okunur', () => {
    assert.equal(formatAmountInput(1250.5), '1250,5')
    for (const value of [0.01, 12, 1250.5, 999999999.99]) {
      assert.equal(parseAmount(formatAmountInput(value)), value)
    }
  })
  test('para birimini Türkçe biçimler', () => {
    assert.equal(formatCurrency(1250.5), '₺1.250,50')
    assert.equal(formatCurrency(0), '₺0,00')
    assert.match(formatCurrency(-5), /^-₺5,00$/)
  })
})

describe('oran biçimi', () => {
  test('çok küçük pozitif oran sıfır görünmez', () => {
    assert.equal(formatPercent(0), '%0')
    assert.equal(formatPercent(0.0001), '<%0,1')
    assert.equal(formatPercent(0.001), '%0,1')
    assert.equal(formatPercent(1), '%100')
  })
  test('kısaltma sınırı', () => {
    assert.equal(formatChange(9.99), '%999')
    assert.equal(formatChange(10), '%999+')
    assert.equal(formatChange(-10), '%999+')
  })
})

describe('tarih biçimi ve sınırları', () => {
  test('yerel tarihi sıfır dolgulu yazar', () => {
    assert.equal(toISODate(new Date(2026, 0, 5, 0, 0)), '2026-01-05')
    assert.equal(toISODate(new Date(2026, 11, 31, 23, 59)), '2026-12-31')
  })
  test('alt ve üst sınır dahil, dışı geçersiz', () => {
    assert.equal(isValidDate('1900-01-01'), true)
    assert.equal(isValidDate('2100-12-31'), true)
    assert.equal(isValidDate('1899-12-31'), false)
    assert.equal(isValidDate('2101-01-01'), false)
  })
  test('bozuk biçim ve taşan gün/ay geçersiz', () => {
    const bad = ['', '2026-1-5', '05.01.2026', '2026-13-01', '2026-00-10', '2026-04-31', '2026-01-00']
    for (const iso of [...bad, '2026-01-05T00:00', '2100-02-29']) {
      assert.equal(isValidDate(iso), false, iso)
    }
  })
  test('Türkçe gün ve ay adları', () => {
    assert.equal(formatDay('2026-01-01'), '1 Ocak')
    assert.equal(formatMonth('2026-11'), 'Kasım 2026')
    assert.equal(formatMonthName('2026-08'), 'Ağustos')
  })
  test('birden çok yıl boyunca ay kaydırır', () => {
    assert.equal(shiftMonth('2026-11', 0), '2026-11')
    assert.equal(shiftMonth('2026-11', -23), '2024-12')
    assert.equal(shiftMonth('2026-11', 14), '2028-01')
    assert.equal(monthOf('2026-12-31'), '2026-12')
  })
})
