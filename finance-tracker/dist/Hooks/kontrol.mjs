// Elle çalıştırma:  node kontrol.mjs hizli | tam
import { kontrolEt } from './lib/kontroller.mjs'
import { DEPO, engelVar, raporMetni, UYGULAMA } from './lib/ortak.mjs'

const tur = process.argv[2] ?? 'tam'
if (!['hizli', 'tam'].includes(tur)) {
  console.error('Kullanım: node kontrol.mjs hizli | tam')
  process.exit(2)
}

const baslangic = Date.now()
const bulgular = kontrolEt({
  kok: DEPO,
  uygulama: UYGULAMA,
  tur,
  ilerleme: (ad) => console.log(`• ${ad}`),
})

if (bulgular.length) console.log(`\n${raporMetni(bulgular)}`)
const sure = ((Date.now() - baslangic) / 1000).toFixed(1)
const engelli = engelVar(bulgular)
console.log(`\n${engelli ? '✖ Kontrol başarısız' : '✔ Kontrol başarılı'} (${tur}, ${sure} sn)`)
process.exit(engelli ? 1 : 0)
