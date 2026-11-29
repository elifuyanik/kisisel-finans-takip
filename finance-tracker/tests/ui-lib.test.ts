import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import {
  CATEGORIES,
  categoriesFor,
  categoryColor,
  findCategory,
} from '../src/lib/categories.ts'
import { stepIndex } from '../src/lib/chart.ts'
import { cn } from '../src/lib/cn.ts'
import { SECTIONS, SECTION_IDS } from '../src/lib/sections.ts'

describe('kategoriler', () => {
  test('türe göre ayrılır ve kimlikler benzersizdir', () => {
    assert.ok(categoriesFor('income').every((c) => c.type === 'income'))
    assert.equal(categoriesFor('income').length + categoriesFor('expense').length, CATEGORIES.length)
    assert.equal(new Set(CATEGORIES.map((c) => c.id)).size, CATEGORIES.length)
  })
  test('bilinmeyen kimlik tanımsız döner', () => {
    assert.equal(findCategory('kira')?.label, 'Kira')
    assert.equal(findCategory('yok'), undefined)
  })
  test('her kategorinin rengi açık ve koyu temada tanımlıdır', () => {
    const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8')
    for (const { id } of CATEGORIES) {
      assert.equal(categoryColor(id), `var(--cat-${id})`)
      assert.ok((css.match(new RegExp(`--cat-${id}:`, 'g'))?.length ?? 0) >= 2, id)
    }
  })
})

describe('grafik klavye gezintisi', () => {
  test('oklar dilimler arasında döner', () => {
    assert.equal(stepIndex('ArrowRight', null, 3), 0)
    assert.equal(stepIndex('ArrowDown', 2, 3), 0)
    assert.equal(stepIndex('ArrowLeft', null, 3), 2)
    assert.equal(stepIndex('ArrowUp', 0, 3), 2)
  })
  test('Home, End ve Escape', () => {
    assert.equal(stepIndex('Home', 2, 3), 0)
    assert.equal(stepIndex('End', 0, 3), 2)
    assert.equal(stepIndex('Escape', 1, 3), null)
  })
  test('boş grafik ve ilgisiz tuş yok sayılır', () => {
    assert.equal(stepIndex('ArrowRight', null, 0), undefined)
    assert.equal(stepIndex('Tab', 1, 3), undefined)
  })
})

describe('küçük yardımcılar', () => {
  test('sınıf adlarında boş değerleri atar', () => {
    assert.equal(cn('a', false, null, undefined, '', 'b'), 'a b')
    assert.equal(cn(), '')
  })
  test('bölüm kimlikleri listeyle aynı ve benzersiz', () => {
    assert.deepEqual(SECTION_IDS, SECTIONS.map((s) => s.id))
    assert.equal(new Set(SECTION_IDS).size, SECTIONS.length)
  })
})
