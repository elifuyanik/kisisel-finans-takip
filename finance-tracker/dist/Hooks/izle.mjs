// Sürekli kontrol: dosyaları elle düzenlerken her kayıttan sonra hızlı kontrol çalışır.
import { watch } from 'node:fs'
import { kontrolEt } from './lib/kontroller.mjs'
import { DEPO, engelVar, raporMetni, UYGULAMA } from './lib/ortak.mjs'

const IZLENEN = /^(src|tests|tanitim|public)\/|^(index\.html|package(-lock)?\.json|tsconfig\.json|vite\.config\.ts)$/
let zamanlayici

function kontrol(neden) {
  console.log(`\n[${new Date().toLocaleTimeString('tr-TR')}] ${neden}`)
  const bulgular = kontrolEt({ kok: DEPO, uygulama: UYGULAMA, tur: 'hizli' })
  if (bulgular.length) console.log(raporMetni(bulgular))
  console.log(engelVar(bulgular) ? '✖ sorun var' : '✔ temiz')
}

kontrol('ilk kontrol')
watch(UYGULAMA, { recursive: true }, (_, dosya) => {
  if (!dosya || !IZLENEN.test(dosya.replaceAll('\\', '/'))) return
  clearTimeout(zamanlayici)
  zamanlayici = setTimeout(() => kontrol(`${dosya} değişti`), 600)
})
console.log('\nİzleniyor… (durdurmak için Ctrl+C)')
