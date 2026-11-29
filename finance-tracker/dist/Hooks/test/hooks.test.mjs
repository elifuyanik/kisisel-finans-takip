// Hook kurallarının testleri:  npm run hooks:test
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync, readFileSync, realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, before, describe, test } from 'node:test'
import { commitMesajiDenetimleri, dosyaDenetimleri, yasakNeden } from '../lib/guvenlik.mjs'
import { depoDosyalari, temizOrtam, UYGULAMA, DEPO, UYGULAMA_ADI } from '../lib/ortak.mjs'
import { karsilar } from '../lib/surum.mjs'
import {
  dosyaAdiDenetimi, kaynakKuraliDenetimi, nodeDenetimi, temaDenetimi, yolDenetimi, derlemeAyariDenetimi,
} from '../lib/uyumluluk.mjs'

// Sahte anahtar çalışma anında birleştirilir; bu dosyanın kendisi taramaya takılmaz.
const SAHTE_ANAHTAR = ['ghp', 'A'.repeat(36)].join('_')
const dosya = (yol, metin, boyut = metin.length) => ({ yol, boyut, icerik: () => Buffer.from(metin) })
const kurallar = (bulgular) => bulgular.map((b) => b.kural)

const gecici = []
function geciciKlasor() {
  const yol = realpathSync(mkdtempSync(join(tmpdir(), 'kese-test-')))
  gecici.push(yol)
  return yol
}
after(() => gecici.forEach((yol) => rmSync(yol, { recursive: true, force: true })))

function yaz(kok, yol, metin) {
  mkdirSync(dirname(join(kok, yol)), { recursive: true })
  writeFileSync(join(kok, yol), metin)
}

describe('sürüm aralığı', () => {
  const durumlar = [
    ['23.4.0', '>=22.12.0', true],
    ['20.19.0', '>=22.12.0', false],
    ['23.4.0', '^20.19.0 || >=22.12.0', true],
    ['21.0.0', '^20.19.0 || >=22.12.0', false],
    ['23.4.0', '^18.0.0 || ^20.0.0 || >=22.0.0', true],
    ['23.4.0', '^18.18.0 || ^20.9.0 || >=21.1.0', true],
    ['23.4.0', '^22.13.0 || >=24', false],
    ['18.5.0', '>= 18', true],
    ['18.5.0', '18.x', true],
    ['19.0.0', '~18.5', false],
    ['1.5.0', '1 - 2', true],
    ['3.0.0', '*', true],
    ['2.0.0', '<=1', false],
  ]
  for (const [surum, aralik, beklenen] of durumlar) {
    test(`${surum} ∈ ${aralik} → ${beklenen}`, () => assert.equal(karsilar(surum, aralik), beklenen))
  }
})

describe('güvenlik kuralları', () => {
  test('anahtar bulunur ve değeri çıktıya yazılmaz', () => {
    const [bulgu] = dosyaDenetimleri([dosya('src/a.ts', `const t = '${SAHTE_ANAHTAR}'`)])
    assert.equal(bulgu.kural, 'G-01')
    assert.ok(!bulgu.mesaj.includes(SAHTE_ANAHTAR))
  })

  test('örnek yer tutucu atlanır, yanındaki gerçek anahtar yakalanır', () => {
    const ornek = `token: "${['ghp', 'your_github_token'].join('_')}"`
    assert.deepEqual(dosyaDenetimleri([dosya('a.md', ornek)]), [])
    assert.deepEqual(kurallar(dosyaDenetimleri([dosya('a.md', `${ornek} ${SAHTE_ANAHTAR}`)])), ['G-01'])
  })

  test('yasak yollar', () => {
    for (const yol of ['.env', 'a/.env.local', 'x.pem', 'finance-tracker/build/index.html',
      'finance-tracker/dist/assets/a.js', 'finance-tracker/node_modules/x/i.js', '.claude/settings.local.json']) {
      assert.ok(yasakNeden(yol), yol)
    }
    for (const yol of ['.env.example', 'finance-tracker/dist/Hooks/kur.sh', '.claude/settings.json']) {
      assert.equal(yasakNeden(yol), null, yol)
    }
  })

  test('büyük dosya engellenir, içeriği okunmaz', () => {
    const buyuk = { yol: 'video.mp4', boyut: 60 * 1024 * 1024, icerik: () => assert.fail('okunmamalı') }
    assert.deepEqual(kurallar(dosyaDenetimleri([buyuk])), ['G-03'])
  })

  test('birleştirme çakışması', () => {
    assert.deepEqual(kurallar(dosyaDenetimleri([dosya('a.ts', '<<<<<<< HEAD\nx\n')])), ['G-04'])
    assert.deepEqual(dosyaDenetimleri([dosya('a.md', 'Başlık\n=======\n')]), [])
  })

  test('commit mesajı', () => {
    const sonuc = commitMesajiDenetimleri([
      { sha: 'a'.repeat(40), mesaj: 'WIP deneme' },
      { sha: 'b'.repeat(40), mesaj: 'düzelt' },
      { sha: 'c'.repeat(40), mesaj: 'Panele ay seçici eklendi' },
    ])
    assert.deepEqual(sonuc.map((b) => b.duzey), ['engel', 'uyari'])
  })
})

describe('uyumluluk kuralları', () => {
  function sahteProje(dosyalar) {
    const kok = geciciKlasor()
    for (const [yol, metin] of Object.entries(dosyalar)) yaz(kok, yol, metin)
    return kok
  }

  test('yanlış harf büyüklüğüyle içe aktarma', () => {
    const kok = sahteProje({
      'src/App.tsx': "import x from './lib/Format.ts'\nimport y from './lib/format.ts'\n",
      'src/lib/format.ts': 'export default 1\n',
    })
    const sonuc = yolDenetimi(kok)
    assert.deepEqual(kurallar(sonuc), ['U-06'])
    assert.match(sonuc[0].mesaj, /Format\.ts/)
  })

  test('olmayan public dosyası', () => {
    const kok = sahteProje({
      'src/App.tsx': 'export const a = <img src="/Logo.svg" />\n',
      'public/logo.svg': '<svg/>',
    })
    assert.deepEqual(kurallar(yolDenetimi(kok)), ['U-06'])
  })

  test('yasak çağrılar; yorumlar sayılmaz', () => {
    const kok = sahteProje({
      'src/a.ts': "// fetch('x') burada yorum\nwindow.confirm('Sil?')\nfetch('/x')\nlocalStorage.getItem('a')\n",
      'index.html': '<script src="https://ornek.com/a.js"></script>\n<a href="https://ornek.com">bağlantı</a>\n',
    })
    assert.deepEqual(kurallar(kaynakKuraliDenetimi(kok)).sort(), ['U-11', 'U-11', 'U-12', 'U-13'])
  })

  test('eksik tema token\'ı ve kategori rengi', () => {
    const kok = sahteProje({
      'src/index.css': ":root {\n  --a: 1;\n  --cat-market: red;\n}\n:root[data-theme='dark'] {\n  --cat-market: red;\n}\n",
      'src/lib/categories.ts': "{ id: 'market' }, { id: 'kira' }",
    })
    assert.deepEqual(kurallar(temaDenetimi(kok)), ['U-10', 'U-10'])
  })

  test('engines test komutuyla çelişirse', () => {
    const paket = { engines: { node: '>=20.19.0' }, scripts: { test: 'node --experimental-strip-types --test' } }
    const kok = sahteProje({ 'package.json': JSON.stringify(paket) })
    assert.deepEqual(kurallar(nodeDenetimi(kok, '23.4.0')), ['U-03'])
  })

  test('dist/ çıktı klasörü olamaz', () => {
    assert.equal(derlemeAyariDenetimi(sahteProje({ 'vite.config.ts': "outDir: 'dist'" })).length, 1)
    assert.equal(derlemeAyariDenetimi(sahteProje({ 'vite.config.ts': 'export default {}' })).length, 1)
    assert.equal(derlemeAyariDenetimi(sahteProje({ 'vite.config.ts': "outDir: 'build'" })).length, 0)
  })

  test('yalnızca harf farkı olan dosya adları', () => {
    assert.equal(dosyaAdiDenetimi(['a/B.ts', 'a/b.ts'])[0].duzey, 'engel')
  })
})

// Gerçek projenin kopyasıyla, yerel bir "uzak depo"ya gerçek push.
describe('pre-push (uçtan uca)', { timeout: 300_000 }, () => {
  let depo
  const git = (...a) =>
    execFileSync('git', a, { cwd: depo, env: temizOrtam(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  const push = (...a) => spawnSync('git', ['push', 'origin', ...a], { cwd: depo, env: temizOrtam(), encoding: 'utf8' })
  const commit = (mesaj) => {
    git('add', '-A')
    git('commit', '-q', '-m', mesaj)
  }

  before(() => {
    const kok = geciciKlasor()
    depo = join(kok, 'depo')
    for (const yol of depoDosyalari(DEPO)) {
      if (!yol.startsWith(`${UYGULAMA_ADI}/`) && !yol.startsWith('.git')) continue
      mkdirSync(dirname(join(depo, yol)), { recursive: true })
      cpSync(join(DEPO, yol), join(depo, yol))
    }
    symlinkSync(join(UYGULAMA, 'node_modules'), join(depo, UYGULAMA_ADI, 'node_modules'), 'dir')
    execFileSync('git', ['init', '-q', '--bare', join(kok, 'uzak.git')], { env: temizOrtam() })
    execFileSync('git', ['init', '-q', '-b', 'main', depo], { env: temizOrtam() })
    git('config', 'user.name', 'Test')
    git('config', 'user.email', 'test@example.invalid')
    git('config', 'commit.gpgsign', 'false')
    git('remote', 'add', 'origin', join(kok, 'uzak.git'))
    const kurulum = spawnSync('sh', [join(depo, UYGULAMA_ADI, 'dist/Hooks/kur.sh')], { env: temizOrtam(), encoding: 'utf8' })
    assert.equal(kurulum.status, 0, kurulum.stderr)
    // node_modules sembolik bağlantısı "node_modules/" kalıbına uymayabilir; commit'e girmesin.
    writeFileSync(join(depo, '.git/info/exclude'), 'node_modules\n')
    commit('Proje başlangıç sürümü')
  })

  test('temiz proje push edilir', () => {
    const sonuc = push('main')
    assert.equal(sonuc.status, 0, sonuc.stderr + sonuc.stdout)
  })

  test('sonradan silinen anahtar bile engellenir', () => {
    git('switch', '-q', '-c', 'anahtar')
    yaz(depo, 'not.txt', `${SAHTE_ANAHTAR}\n`)
    commit('Geçici not dosyası eklendi')
    rmSync(join(depo, 'not.txt'))
    commit('Geçici not dosyası silindi')
    const sonuc = push('anahtar')
    assert.notEqual(sonuc.status, 0)
    assert.match(sonuc.stderr, /G-01/)
    git('switch', '-q', 'main')
  })

  test('bozuk kod commit edilmişse, çalışma klasörü düzeltilse de engellenir', () => {
    git('switch', '-q', '-c', 'bozuk')
    const yol = join(depo, UYGULAMA_ADI, 'src/types.ts')
    const asil = readFileSync(yol, 'utf8')
    writeFileSync(yol, `${asil}\nexport const hata: number = 'metin'\n`)
    commit('Tip hatası içeren değişiklik')
    writeFileSync(yol, asil)
    const sonuc = push('bozuk')
    assert.notEqual(sonuc.status, 0)
    assert.match(sonuc.stderr, /U-17/)
    git('restore', '.')
    git('switch', '-q', 'main')
  })

  test('main dalına zorla push engellenir', () => {
    git('commit', '-q', '--amend', '-m', 'Geçmiş yeniden yazıldı')
    const sonuc = push('--force', 'main')
    assert.notEqual(sonuc.status, 0)
    assert.match(sonuc.stderr, /G-05/)
  })

  test('main dalı silinemez', () => {
    const sonuc = push('--delete', 'main')
    assert.notEqual(sonuc.status, 0)
    assert.match(sonuc.stderr, /G-05/)
  })
})
