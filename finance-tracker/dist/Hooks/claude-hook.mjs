// Claude Code hook'ları (.claude/settings.json).
//   sonrasi : her dosya değişikliğinden sonra hızlı kontrol
//   bitis   : Claude işini bitirirken, proje değiştiyse tam kontrol
// Çıkış kodu 2: stderr'deki rapor Claude'a geri bildirilir.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { kontrolEt } from './lib/kontroller.mjs'
import { DEPO, depoDosyalari, dosyaVar, engelVar, raporMetni, UYGULAMA } from './lib/ortak.mjs'

const mod = process.argv[2]
const DURUM = join(UYGULAMA, 'node_modules/.cache/kese-hooks.json')

function girdiOku() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'))
  } catch {
    return {}
  }
}

/** Uygulamayı etkileyen dosyaların parmak izi. */
function parmakIzi() {
  const ozet = createHash('sha256')
  for (const yol of depoDosyalari(DEPO).sort()) {
    const { size, mtimeMs } = statSync(join(DEPO, yol))
    ozet.update(`${yol}\0${size}\0${mtimeMs}\n`)
  }
  return ozet.digest('hex')
}

function sonBasarili() {
  try {
    return JSON.parse(readFileSync(DURUM, 'utf8')).iz
  } catch {
    return null
  }
}

const girdi = girdiOku()

if (mod === 'sonrasi') {
  const dosya = girdi.tool_input?.file_path ?? girdi.tool_input?.notebook_path
  if (dosya) {
    const goreli = relative(UYGULAMA.normalize('NFC'), resolve(dosya).normalize('NFC'))
    const disarida = goreli.startsWith('..') || isAbsolute(goreli)
    // Belge değişikliği, derleme ve bağımlılık klasörleri hızlı kontrol gerektirmez.
    if (disarida || /^(node_modules|build)\//.test(goreli) || goreli.endsWith('.md')) process.exit(0)
  }
  const bulgular = kontrolEt({ kok: DEPO, uygulama: UYGULAMA, tur: 'hizli' })
  if (engelVar(bulgular)) {
    console.error(`Hızlı kontrol sorun buldu (çok dosyalı bir değişikliğin ara adımıysa tamamlayınca düzelmeli):\n\n${raporMetni(bulgular)}`)
    process.exit(2)
  }
} else if (mod === 'bitis') {
  if (!dosyaVar(join(UYGULAMA, 'package.json'))) process.exit(0)
  const iz = parmakIzi()
  if (iz === sonBasarili()) process.exit(0)

  const bulgular = kontrolEt({ kok: DEPO, uygulama: UYGULAMA, tur: 'tam' })
  if (!engelVar(bulgular)) {
    mkdirSync(dirname(DURUM), { recursive: true })
    writeFileSync(DURUM, JSON.stringify({ iz, zaman: new Date().toISOString() }))
  } else if (girdi.stop_hook_active) {
    // İkinci turda hâlâ hata varsa sonsuz döngüye girme; kullanıcıya bildir.
    console.log(JSON.stringify({ systemMessage: `Tam kontrol hâlâ başarısız:\n${raporMetni(bulgular)}` }))
  } else {
    console.error(`İşi bitirmeden önce tam kontroldeki sorunları gider:\n\n${raporMetni(bulgular)}`)
    process.exit(2)
  }
} else {
  console.error('Kullanım: node claude-hook.mjs sonrasi | bitis')
  process.exit(1)
}
