// Projenin uyumluluk denetimleri (U kuralları).
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { calistir, dosyaVar, engel, gez, oku, okuJson, uyari } from './ortak.mjs'
import { karsilar, karsilastir } from './surum.mjs'

export const DEPOLAMA_ANAHTARI = 'finance-tracker:transactions:v1'
const KOD = /\.(tsx?|css|html)$/

/** Uygulamanın tarayıcıya giden kaynak dosyaları. */
function kaynaklar(uygulama) {
  return [
    ...gez(join(uygulama, 'src')),
    ...gez(join(uygulama, 'tanitim')),
    join(uygulama, 'index.html'),
  ].filter((yol) => KOD.test(yol) && dosyaVar(yol))
}

const kisaYol = (uygulama, yol) => relative(uygulama, yol).split(sep).join('/')
const satirNo = (metin, konum) => metin.slice(0, konum).split('\n').length

/** Yorumları boşaltır; satır numaraları korunur. */
function yorumsuz(metin) {
  const bosalt = (parca) => parca.replace(/[^\n]/g, ' ')
  return metin
    .replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, bosalt)
    .replace(/(^|[^:\\"'`])(\/\/[^\n]*)/g, (_, once, yorum) => once + bosalt(yorum))
}

// ---------- U-01 … U-05: Node sürümü ve bağımlılıklar ----------

export function nodeDenetimi(uygulama, surum = process.versions.node) {
  const bulgular = []
  const paket = okuJson(join(uygulama, 'package.json'))
  const aralik = paket.engines?.node
  if (!aralik) return [engel('U-01', 'package.json içinde "engines.node" tanımlı değil.')]
  if (!karsilar(surum, aralik)) {
    bulgular.push(engel('U-01', `Node ${surum} desteklenmiyor; gereken: ${aralik}.`))
  }

  // Test komutundaki bayrak, izin verilen en eski sürümde de bulunmalı.
  if (paket.scripts?.test?.includes('--experimental-strip-types')) {
    const adaylar = ['18.20.0', '20.19.0', '20.99.0', '21.99.0', '22.0.0', '22.5.99']
    const eski = adaylar.find((v) => karsilar(v, aralik) && karsilastir(v, '22.6.0') < 0)
    if (eski) {
      bulgular.push(
        engel('U-03', `engines "${aralik}" Node ${eski} sürümüne izin veriyor ama testler en az 22.6 ister.`),
      )
    }
  }
  return bulgular
}

export function bagimlilikEngineDenetimi(uygulama, surum = process.versions.node) {
  const kilit = join(uygulama, 'package-lock.json')
  if (!dosyaVar(kilit)) return []
  const bulgular = []
  for (const [yol, bilgi] of Object.entries(okuJson(kilit).packages ?? {})) {
    const aralik = bilgi.engines?.node
    // Kurulu olmayan (başka platforma ait) paketler atlanır.
    if (!yol || !aralik || !dosyaVar(join(uygulama, yol, 'package.json'))) continue
    if (!karsilar(surum, aralik)) {
      bulgular.push(uyari('U-02', `${yol.replace(/^.*node_modules\//, '')} Node ${aralik} istiyor (kurulu: ${surum}).`))
    }
  }
  return bulgular
}

export function kilitDosyasiDenetimi(uygulama) {
  const bulgular = []
  for (const diger of ['yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'bun.lock']) {
    if (dosyaVar(join(uygulama, diger))) {
      bulgular.push(engel('U-04', `${diger} bulundu; proje yalnızca npm (package-lock.json) kullanır.`))
    }
  }
  const kilit = join(uygulama, 'package-lock.json')
  if (!dosyaVar(kilit)) return [...bulgular, engel('U-04', 'package-lock.json yok.')]

  const paket = okuJson(join(uygulama, 'package.json'))
  const kok = okuJson(kilit).packages?.[''] ?? {}
  for (const alan of ['dependencies', 'devDependencies', 'engines']) {
    const sirala = (nesne) => JSON.stringify(Object.entries(nesne ?? {}).sort())
    if (sirala(paket[alan]) !== sirala(kok[alan])) {
      bulgular.push(engel('U-04', `package.json ile package-lock.json "${alan}" alanında uyuşmuyor.`))
    }
  }
  return bulgular
}

/** Kilit dosyasındaki sürümler gerçekten kurulu mu? */
export function kurulumDenetimi(uygulama) {
  const kilit = join(uygulama, 'package-lock.json')
  const kurulu = join(uygulama, 'node_modules/.package-lock.json')
  if (!dosyaVar(kilit) || !dosyaVar(kurulu)) return []
  const paketler = okuJson(kurulu).packages ?? {}
  const farklar = Object.entries(okuJson(kilit).packages ?? {})
    // Seçmeli paketler (başka platformlara ait olanlar) kurulu olmayabilir.
    .filter(([yol, b]) => yol && !(b.optional && !paketler[yol]) && paketler[yol]?.version !== b.version)
    .map(([yol, b]) => `${yol.replace(/^.*node_modules\//, '')}@${b.version}`)
  return farklar.length
    ? [engel('U-05', `Kurulu paketler kilit dosyasıyla uyuşmuyor ("npm install" çalıştır): ${farklar.slice(0, 6).join(', ')}`)]
    : []
}

export function npmAgaciDenetimi(uygulama) {
  // Push denetiminin geçici klasöründe node_modules bir bağlantıdır; npm ls orada yanıltır.
  if (lstatSync(join(uygulama, 'node_modules'), { throwIfNoEntry: false })?.isSymbolicLink()) return []
  const { cikti, kod, hata } = calistir('npm', ['ls', '--all', '--json'], { cwd: uygulama })
  let sorunlar
  try {
    sorunlar = JSON.parse(cikti).problems ?? []
  } catch {
    return [engel('U-05', `"npm ls" çalıştırılamadı: ${hata.trim().split('\n')[0]}`)]
  }
  // "extraneous" yalnızca fazladan kurulu pakettir; derlemeyi etkilemez.
  const onemli = sorunlar.filter((s) => !s.startsWith('extraneous'))
  if (onemli.length === 0 && (kod === 0 || sorunlar.length > 0)) return []
  if (onemli.length === 0) return [engel('U-05', '"npm ls" hata verdi.')]
  return onemli.slice(0, 8).map((s) => engel('U-05', s.replace(uygulama, '.')))
}

// ---------- U-06: büyük/küçük harf ----------

/** Yolun her parçası diskte birebir aynı yazımla var mı? (macOS fark etmez, Linux eder.) */
export function tamYazimlaVar(kok, hedef) {
  const parcalar = relative(kok, hedef).split(sep)
  let klasor = kok
  for (const parca of parcalar) {
    let girdiler
    try {
      girdiler = readdirSync(klasor)
    } catch {
      return false
    }
    if (!girdiler.some((g) => g.normalize('NFC') === parca.normalize('NFC'))) return false
    klasor = join(klasor, parca)
  }
  return true
}

export function yolDenetimi(uygulama) {
  const bulgular = []
  const herkese = gez(join(uygulama, 'public')).map((y) => '/' + kisaYol(join(uygulama, 'public'), y))
  const iceAktarma =
    /(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s+(?:url\()?)["'](\.{1,2}\/[^"'?#]+)[^"']*["']/g
  const varlik = /["'`](\/(?!\/)[^"'`\s)]*\.(?:png|jpe?g|svg|webp|gif|ico|woff2?|tsx?|css))["'`]/g

  const dosyalar = [...kaynaklar(uygulama), ...gez(join(uygulama, 'tests'))]
  for (const dosya of dosyalar) {
    const metin = yorumsuz(oku(dosya))
    const ad = kisaYol(uygulama, dosya)

    for (const eslesme of metin.matchAll(iceAktarma)) {
      const hedef = resolve(dirname(dosya), eslesme[1])
      const adaylar = extname(hedef)
        ? [hedef]
        : ['.ts', '.tsx', '.js', '/index.ts', '/index.tsx'].map((ek) => hedef + ek)
      if (!adaylar.some((aday) => tamYazimlaVar(uygulama, aday))) {
        bulgular.push(
          engel('U-06', `${ad}:${satirNo(metin, eslesme.index)}: "${eslesme[1]}" bu yazımla bulunamadı.`),
        )
      }
    }

    for (const eslesme of metin.matchAll(varlik)) {
      const yol = eslesme[1]
      let bulundu
      if (yol.includes('${')) {
        const desen = yol
          .split(/\$\{[^}]*\}/)
          .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
          .join('[^/]+')
        bulundu = herkese.some((h) => new RegExp(`^${desen}$`).test(h))
      } else if (yol.startsWith('/src/')) {
        bulundu = tamYazimlaVar(uygulama, join(uygulama, yol))
      } else {
        bulundu = herkese.includes(yol)
      }
      if (!bulundu) {
        bulgular.push(engel('U-06', `${ad}:${satirNo(metin, eslesme.index)}: "${yol}" dosyası yok.`))
      }
    }
  }
  return bulgular
}

// ---------- U-07, U-08: dosya adları ve satır sonları ----------

export function dosyaAdiDenetimi(yollar) {
  const bulgular = []
  const gorulen = new Map()
  for (const yol of yollar) {
    const anahtar = yol.normalize('NFC').toLowerCase()
    if (gorulen.has(anahtar)) {
      bulgular.push(engel('U-07', `Yalnızca harf büyüklüğü farklı iki dosya: ${gorulen.get(anahtar)} ve ${yol}.`))
    }
    gorulen.set(anahtar, yol)
    const parcalar = yol.split('/')
    if (parcalar.some((p) => /[<>:"|?*\\]/.test(p) || /[. ]$/.test(p) || /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(p))) {
      bulgular.push(engel('U-07', `${yol}: Windows'ta açılamayan dosya adı.`))
    } else if (/[^\x20-\x7e]| /.test(yol)) {
      bulgular.push(uyari('U-07', `${yol}: adda boşluk veya ASCII dışı karakter var.`))
    }
  }
  return bulgular
}

export function satirSonuDenetimi(kok, yollar) {
  const bulgular = []
  for (const yol of yollar) {
    const kabuk = /\.sh$|(^|\/)Hooks\/git\/[^/]+$/.test(yol)
    if (!kabuk && !/\.(tsx?|mjs|js|json|css|html|md|svg|ya?ml)$/.test(yol)) continue
    if (!readFileSync(join(kok, yol)).includes('\r\n')) continue
    const mesaj = `${yol}: Windows satır sonu (CRLF) içeriyor.`
    bulgular.push(kabuk ? engel('U-08', mesaj) : uyari('U-08', mesaj))
  }
  return bulgular
}

// ---------- U-09 … U-15: projeye özgü kurallar ----------

export function depolamaAnahtariDenetimi(uygulama) {
  const yol = join(uygulama, 'src/lib/storage.ts')
  if (!dosyaVar(yol)) return [engel('U-09', 'src/lib/storage.ts bulunamadı.')]
  return oku(yol).includes(`'${DEPOLAMA_ANAHTARI}'`)
    ? []
    : [engel('U-09', `Depolama anahtarı "${DEPOLAMA_ANAHTARI}" değişmiş; kayıtlı veriler görünmez olur.`)]
}

function tokenlar(css, secici) {
  const bas = css.indexOf(`${secici} {`)
  if (bas === -1) return null
  const blok = css.slice(bas, css.indexOf('\n}', bas))
  return new Set([...blok.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))
}

export function temaDenetimi(uygulama) {
  const css = yorumsuz(oku(join(uygulama, 'src/index.css')))
  const acik = tokenlar(css, ':root')
  const koyu = tokenlar(css, ":root[data-theme='dark']")
  if (!acik || !koyu) return [engel('U-10', 'index.css içinde açık veya koyu tema bloğu bulunamadı.')]

  const bulgular = []
  for (const t of acik) if (!koyu.has(t)) bulgular.push(engel('U-10', `${t} koyu temada tanımlı değil.`))
  for (const t of koyu) if (!acik.has(t)) bulgular.push(engel('U-10', `${t} açık temada tanımlı değil.`))

  const kategoriler = oku(join(uygulama, 'src/lib/categories.ts'))
  for (const [, id] of kategoriler.matchAll(/\bid:\s*'([a-z0-9-]+)'/g)) {
    if (!acik.has(`--cat-${id}`) && !koyu.has(`--cat-${id}`)) {
      bulgular.push(engel('U-10', `"${id}" kategorisinin rengi (--cat-${id}) tanımlı değil.`))
    }
  }
  return bulgular
}

const YASAKLAR = [
  ['U-11', /\bfetch\s*\(|\bnew\s+(XMLHttpRequest|WebSocket|EventSource)\b|\bsendBeacon\s*\(/, 'ağ isteği'],
  ['U-11', /<(script|img|iframe)\b[^>]*\bsrc\s*=\s*["'](https?:)?\/\//i, 'dış kaynaktan yüklenen öğe'],
  ['U-11', /<link\b(?=[^>]*\brel\s*=\s*["'](stylesheet|preload|preconnect|modulepreload))[^>]*\bhref\s*=\s*["'](https?:)?\/\//i, 'dış stil/ön yükleme bağlantısı'],
  ['U-11', /(@import\s+(url\()?|url\()\s*["']?(https?:)?\/\/[a-z0-9]/i, 'dış CSS kaynağı'],
  ['U-12', /\b(window|globalThis)\.(confirm|alert|prompt)\s*\(|(?<![.\w])(alert|prompt)\s*\(/, 'tarayıcı iletişim kutusu'],
]

export function kaynakKuraliDenetimi(uygulama) {
  const bulgular = []
  const uuid = []
  for (const dosya of kaynaklar(uygulama)) {
    const metin = yorumsuz(oku(dosya))
    const ad = kisaYol(uygulama, dosya)
    metin.split('\n').forEach((satir, i) => {
      for (const [kural, desen, tur] of YASAKLAR) {
        if (desen.test(satir)) bulgular.push(engel(kural, `${ad}:${i + 1}: ${tur} kullanılamaz.`))
      }
    })
    if (/\blocalStorage\.\w+/.test(metin) && !/\btry\s*\{/.test(metin)) {
      bulgular.push(engel('U-13', `${ad}: localStorage try/catch olmadan kullanılıyor.`))
    }
    if (/\.randomUUID\s*\(/.test(metin)) uuid.push(basename(dosya))
  }
  if (uuid.length) {
    bulgular.push(
      uyari('U-14', `crypto.randomUUID (${uuid.join(', ')}) yalnızca HTTPS veya localhost adresinde çalışır.`),
    )
  }
  return bulgular
}

export function derlemeAyariDenetimi(uygulama) {
  const bulgular = []
  const vite = yorumsuz(oku(join(uygulama, 'vite.config.ts')))
  const cikti = vite.match(/\boutDir\s*:\s*['"]([^'"]+)['"]/)?.[1]
  if (!cikti || /^(\.\/)?dist(\/|$)/.test(cikti)) {
    bulgular.push(engel('U-15', 'vite.config.ts "outDir" dist/ olamaz: derleme dist/Hooks klasörünü siler.'))
  }
  return bulgular
}

export function derlemeCiktisiDenetimi(uygulama) {
  return ['build/index.html', 'build/tanitim/index.html']
    .filter((yol) => !dosyaVar(join(uygulama, yol)))
    .map((yol) => engel('U-16', `Derleme çıktısında ${yol} yok.`))
}

/**
 * @param {string} uygulama  finance-tracker klasörü
 * @param {string} kok       depo kökü
 * @param {string[]} yollar  köke göre depo dosyaları
 */
export function uyumlulukDenetimleri(uygulama, kok, yollar, { tamKontrol = false } = {}) {
  const adimlar = [
    () => nodeDenetimi(uygulama),
    () => kilitDosyasiDenetimi(uygulama),
    () => yolDenetimi(uygulama),
    () => dosyaAdiDenetimi(yollar),
    () => satirSonuDenetimi(kok, yollar),
    () => depolamaAnahtariDenetimi(uygulama),
    () => temaDenetimi(uygulama),
    () => kaynakKuraliDenetimi(uygulama),
    () => derlemeAyariDenetimi(uygulama),
    ...(tamKontrol
      ? [
          () => bagimlilikEngineDenetimi(uygulama),
          () => kurulumDenetimi(uygulama),
          () => npmAgaciDenetimi(uygulama),
        ]
      : []),
  ]
  return adimlar.flatMap((adim) => {
    try {
      return adim()
    } catch (hata) {
      return [engel('U-00', `Denetim çalışamadı: ${hata.message}`)]
    }
  })
}
