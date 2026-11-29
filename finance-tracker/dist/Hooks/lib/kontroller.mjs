// Hızlı ve tam kontrolün adımları.
import { statSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dosyaDenetimleri } from './guvenlik.mjs'
import { calistir, depoDosyalari, dosyaVar, engel, engelVar } from './ortak.mjs'
import { derlemeCiktisiDenetimi, uyumlulukDenetimleri } from './uyumluluk.mjs'

const ADIMLAR = {
  typecheck: ['U-17', 'Tip kontrolü'],
  lint: ['U-18', 'Lint'],
  test: ['U-19', 'Testler'],
  build: ['U-16', 'Derleme'],
}

export function npmAdimi(uygulama, betik) {
  const [kural, ad] = ADIMLAR[betik]
  const { kod, cikti, hata } = calistir('npm', ['run', '--silent', betik], { cwd: uygulama, timeout: 180_000 })
  if (kod === 0) return []
  const son = `${cikti}\n${hata}`.trim().split('\n').slice(-30).join('\n')
  return [engel(kural, `${ad} başarısız (npm run ${betik}):\n${son}`)]
}

/**
 * Çalışma klasöründeki (ya da push için çıkarılmış) projeyi denetler.
 * @param {{kok: string, uygulama: string, tur: 'hizli'|'tam', yollar?: string[], ilerleme?: (ad: string) => void}} ayar
 */
export function kontrolEt({ kok, uygulama, tur, yollar = depoDosyalari(kok), ilerleme = () => {} }) {
  const tamKontrol = tur === 'tam'
  if (!dosyaVar(join(uygulama, 'node_modules/.package-lock.json'))) {
    return [engel('U-05', 'Bağımlılıklar kurulu değil: finance-tracker içinde "npm install" çalıştır.')]
  }

  ilerleme('uyumluluk kuralları')
  const bulgular = uyumlulukDenetimleri(uygulama, kok, yollar, { tamKontrol })

  if (tamKontrol) {
    ilerleme('güvenlik kuralları')
    bulgular.push(
      ...dosyaDenetimleri(
        yollar
          .filter((yol) => dosyaVar(join(kok, yol)))
          .map((yol) => ({
            yol,
            boyut: statSync(join(kok, yol)).size,
            icerik: () => readFileSync(join(kok, yol)),
          })),
      ),
    )
  }

  for (const betik of tamKontrol ? ['typecheck', 'lint', 'test', 'build'] : ['typecheck', 'lint']) {
    ilerleme(ADIMLAR[betik][1].toLocaleLowerCase('tr'))
    const sonuc = npmAdimi(uygulama, betik)
    bulgular.push(...sonuc)
    if (betik === 'build' && !engelVar(sonuc)) bulgular.push(...derlemeCiktisiDenetimi(uygulama))
  }
  return bulgular
}
