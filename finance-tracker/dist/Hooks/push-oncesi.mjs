// Git "pre-push" denetimi. Çalışma klasörünü değil, gerçekten gönderilecek commit'leri denetler.
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { commitMesajiDenetimleri, dosyaDenetimleri } from './lib/guvenlik.mjs'
import { kontrolEt } from './lib/kontroller.mjs'
import {
  calistir, DEPO, dosyaVar, engel, engelVar, git, raporMetni, uyari, UYGULAMA, UYGULAMA_ADI,
} from './lib/ortak.mjs'

const KORUMALI = new Set(['refs/heads/main', 'refs/heads/master'])
const BOS = /^0+$/
const uzak = process.argv[2] ?? 'origin'

function zorunlu(argumanlar, secenekler) {
  const sonuc = git(argumanlar, secenekler)
  if (sonuc.kod !== 0) throw new Error(`git ${argumanlar[0]} başarısız: ${sonuc.hata.trim()}`)
  return sonuc.cikti
}

const commitVarMi = (sha) => git(['cat-file', '-e', `${sha}^{commit}`]).kod === 0

/** Uzakta henüz bulunmayan commit'ler. */
function yeniCommitler(yerel, uzakSha) {
  const haric = [`--remotes=${uzak}`]
  if (!BOS.test(uzakSha) && commitVarMi(uzakSha)) haric.push(uzakSha)
  return zorunlu(['rev-list', yerel, '--not', ...haric]).split('\n').filter(Boolean)
}

/** Gönderilen her commit'te eklenen/değişen dosyalar (sonradan silinenler de geçmişte kalır). */
function degisenDosyalar(commitler) {
  if (!commitler.length) return []
  const cikti = zorunlu(
    ['diff-tree', '--stdin', '--root', '-r', '-m', '-z', '--no-commit-id', '--no-renames', '--diff-filter=AMT'],
    { input: commitler.join('\n') + '\n' },
  )
  const alanlar = cikti.split('\0')
  const dosyalar = new Map()
  for (let i = 0; i + 1 < alanlar.length; i++) {
    if (!alanlar[i].startsWith(':')) continue
    const [, mod, , sha] = alanlar[i].split(' ')
    const yol = alanlar[++i]
    if (mod !== '160000') dosyalar.set(`${sha}\0${yol}`, { sha, yol })
  }
  return [...dosyalar.values()].map(({ sha, yol }) => ({
    yol,
    boyut: Number(zorunlu(['cat-file', '-s', sha]).trim()),
    icerik: () => zorunlu(['cat-file', 'blob', sha], { encoding: 'buffer' }),
  }))
}

/** Commit'in içeriğini geçici klasöre açıp tam kontrolü orada çalıştırır. */
function icerikKontrolu(sha) {
  const gecici = realpathSync(mkdtempSync(join(tmpdir(), 'kese-push-')))
  try {
    const arsiv = join(gecici, '.arsiv.tar')
    const hedef = join(gecici, 'depo')
    zorunlu(['archive', '--format=tar', '-o', arsiv, sha])
    calistir('mkdir', [hedef])
    const acma = calistir('tar', ['-xf', arsiv, '-C', hedef])
    if (acma.kod !== 0) throw new Error(`arşiv açılamadı: ${acma.hata}`)

    const uygulama = join(hedef, UYGULAMA_ADI)
    if (!dosyaVar(join(uygulama, 'package.json'))) {
      return [uyari('G-07', `${sha.slice(0, 7)} içinde ${UYGULAMA_ADI}/package.json yok; uygulama kontrolleri atlandı.`)]
    }
    const moduller = join(UYGULAMA, 'node_modules')
    if (existsSync(moduller)) symlinkSync(moduller, join(uygulama, 'node_modules'), 'dir')

    const yollar = zorunlu(['ls-tree', '-r', '-z', '--name-only', sha]).split('\0').filter(Boolean)
    return kontrolEt({
      kok: hedef,
      uygulama,
      tur: 'tam',
      yollar,
      ilerleme: (ad) => console.log(`  • ${ad}`),
    })
  } finally {
    rmSync(gecici, { recursive: true, force: true })
  }
}

function denetle(girdi) {
  const bulgular = []
  const uclar = new Set()
  const commitler = new Set()

  for (const satir of girdi.split('\n').filter(Boolean)) {
    const [, yerel, uzakRef, uzakSha] = satir.split(' ')
    if (BOS.test(yerel)) {
      if (KORUMALI.has(uzakRef)) bulgular.push(engel('G-05', `${uzakRef} dalı silinemez.`))
      continue
    }
    if (KORUMALI.has(uzakRef) && !BOS.test(uzakSha)) {
      const ileriSarma = commitVarMi(uzakSha) && git(['merge-base', '--is-ancestor', uzakSha, yerel]).kod === 0
      if (!ileriSarma) {
        bulgular.push(engel('G-05', `${uzakRef} dalına zorla (force) ya da geride kalmış push yapılamaz.`))
      }
    }
    uclar.add(zorunlu(['rev-parse', `${yerel}^{commit}`]).trim())
    for (const sha of yeniCommitler(yerel, uzakSha)) commitler.add(sha)
  }
  if (!uclar.size) return bulgular

  console.log(`• ${commitler.size} yeni commit inceleniyor`)
  const liste = [...commitler]
  bulgular.push(
    ...commitMesajiDenetimleri(
      liste.map((sha) => ({ sha, mesaj: zorunlu(['log', '-1', '--format=%B', sha]) })),
    ),
    ...dosyaDenetimleri(degisenDosyalar(liste), { cakisma: false }),
  )

  // Anahtar ya da yasak dosya varsa uzun süren adımları çalıştırmaya gerek yok.
  if (engelVar(bulgular)) return bulgular

  if (git(['status', '--porcelain']).cikti.trim()) {
    bulgular.push(uyari('G-08', "Commit edilmemiş değişiklikler var; bu push'a dahil değiller."))
  }
  for (const sha of uclar) {
    console.log(`• ${sha.slice(0, 7)} içeriği kontrol ediliyor`)
    bulgular.push(...icerikKontrolu(sha))
  }
  return bulgular
}

console.log(`\nPush öncesi kontrol (${uzak}) — ${DEPO}`)
let bulgular
try {
  bulgular = denetle(readFileSync(0, 'utf8'))
} catch (hata) {
  bulgular = [engel('G-07', `Kontrol tamamlanamadı: ${hata.message}`)]
}

// Aynı bulgu birden çok kontrolden gelebilir.
bulgular = [...new Map(bulgular.map((b) => [`${b.kural}${b.mesaj}`, b])).values()]
if (bulgular.length) console.error(`\n${raporMetni(bulgular)}`)
if (engelVar(bulgular)) {
  console.error('\n✖ Push durduruldu.')
  process.exit(1)
}
console.log("\n✔ Kontroller geçti, push devam ediyor.")
