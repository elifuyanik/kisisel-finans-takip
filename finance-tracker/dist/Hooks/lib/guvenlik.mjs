// GitHub'a gidecek içerik için denetimler (G kuralları).
import { basename } from 'node:path'
import { engel, uyari } from './ortak.mjs'

export const MB = 1024 * 1024
export const BOYUT_ENGEL = 50 * MB
export const BOYUT_UYARI = 5 * MB

// Desenler bu dosyanın kendisiyle eşleşmeyecek biçimde yazılmıştır.
const GIZLI_DESENLER = [
  ['21st.dev API anahtarı', /21st_sk_[A-Za-z0-9_-]{16,}/],
  ['Anthropic API anahtarı', /sk-ant-[A-Za-z0-9_-]{20,}/],
  ['OpenAI API anahtarı', /\bsk-(?:proj-)?[A-Za-z0-9]{32,}/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9]{36,}/],
  ['GitHub fine-grained token', /\bgithub_pat_[A-Za-z0-9_]{50,}/],
  ['AWS erişim anahtarı', /\bAKIA[0-9A-Z]{16}\b/],
  ['Google API anahtarı', /\bAIza[0-9A-Za-z_-]{35}/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{20,}/],
  ['Özel anahtar', /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
  [
    'Koda yazılmış parola/anahtar',
    /(?:api[_-]?key|secret|token|password|passwd)["']?\s*[:=]\s*["'][A-Za-z0-9_+/=.-]{20,}["']/i,
  ],
]

/** Belgelerdeki "ghp_your_github_token" gibi tamamı küçük harfli örnek değerler. */
const YER_TUTUCU = /(["'])(?:[a-z]{2,5}_)?your(?:_[a-z]+)+\1/g

/** Depoya girmemesi gereken yollar. */
export function yasakNeden(yol) {
  const ad = basename(yol)
  if (/^\.env(\..+)?$/.test(ad) && !/\.(example|sample)$/.test(ad)) return 'ortam değişkeni dosyası'
  if (/\.(pem|key|p12|pfx)$/i.test(ad) || /^id_(rsa|ed25519|ecdsa|dsa)$/.test(ad)) return 'anahtar dosyası'
  if (/(^|\/)node_modules\//.test(yol)) return 'bağımlılık klasörü'
  if (/(^|\/)\.claude\/settings\.local\.json$/.test(yol)) return 'kişisel Claude Code ayarı'
  if (/(^|\/)finance-tracker\/build\//.test(yol)) return 'derleme çıktısı'
  if (/(^|\/)finance-tracker\/dist\/(?!Hooks\/)/.test(yol)) return 'derleme çıktısı (dist/ altında yalnızca Hooks/ olur)'
  if (ad === '.DS_Store') return 'işletim sistemi dosyası'
  return null
}

const ikiliMi = (icerik) => icerik.subarray(0, 8000).includes(0)

/**
 * @param {{yol: string, boyut: number, icerik: () => Buffer}[]} dosyalar
 * @param {{cakisma?: boolean}} secenekler  Çakışma işareti yalnızca güncel içerikte aranır.
 */
export function dosyaDenetimleri(dosyalar, { cakisma = true } = {}) {
  const bulgular = []
  for (const { yol, boyut, icerik } of dosyalar) {
    const neden = yasakNeden(yol)
    if (neden) bulgular.push(engel('G-02', `${yol}: depoya eklenemez (${neden}).`))

    if (boyut > BOYUT_ENGEL) {
      bulgular.push(engel('G-03', `${yol}: ${(boyut / MB).toFixed(1)} MB, sınır ${BOYUT_ENGEL / MB} MB.`))
      continue
    }
    if (boyut > BOYUT_UYARI) bulgular.push(uyari('G-03', `${yol}: ${(boyut / MB).toFixed(1)} MB, büyük dosya.`))

    const veri = icerik()
    if (ikiliMi(veri)) continue
    const satirlar = veri.toString('utf8').split('\n')
    satirlar.forEach((satir, i) => {
      for (const [tur, desen] of GIZLI_DESENLER) {
        if (desen.test(satir.replace(YER_TUTUCU, '$1$1'))) {
          // Anahtarın kendisi çıktıya yazılmaz.
          bulgular.push(engel('G-01', `${yol}:${i + 1}: ${tur} bulundu.`))
          break
        }
      }
      if (cakisma && /^(<{7}|>{7}) /.test(satir)) {
        bulgular.push(engel('G-04', `${yol}:${i + 1}: çözülmemiş birleştirme çakışması.`))
      }
    })
  }
  return bulgular
}

export function commitMesajiDenetimleri(commitler) {
  const bulgular = []
  for (const { sha, mesaj } of commitler) {
    const baslik = mesaj.split('\n')[0].trim()
    const kisa = sha.slice(0, 7)
    if (/^(wip\b|fixup!|squash!|amend!)/i.test(baslik)) {
      bulgular.push(engel('G-06', `${kisa} "${baslik}": yarım iş commit'i push edilemez.`))
    } else if (baslik.length < 10) {
      bulgular.push(uyari('G-06', `${kisa} "${baslik}": commit başlığı çok kısa (en az 10 karakter).`))
    } else if (baslik.length > 72) {
      bulgular.push(uyari('G-06', `${kisa}: commit başlığı 72 karakterden uzun.`))
    }
  }
  return bulgular
}
