import { ArrowRight, CirclePlus, DatabaseZap, EyeOff, HardDrive, type LucideIcon, Plus, ScanEye, Target, UserX } from 'lucide-react'
import { Reveal } from './Reveal.tsx'
import { APP_URL } from './config.ts'
import { Logo } from './Logo.tsx'

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: CirclePlus, title: 'Kaydet', text: 'Başlık, tutar, kategori ve tarih yeterli. İstersen kısa bir not ekle.' },
  { icon: ScanEye, title: 'Gör', text: 'Özet kartları ve grafik, seçtiğin aya göre anında güncellenir.' },
  { icon: Target, title: 'Karar ver', text: 'En çok payı alan kategoriyi bul, gelirinin ne kadarını harcadığını izle.' },
]

export function Steps() {
  return (
    <section aria-labelledby="adimlar" className="container-site py-16 sm:py-24">
      <Reveal>
        <h2 id="adimlar" className="display max-w-xl text-[clamp(2rem,4.5vw,3rem)]">Üç adımda ayın netleşsin.</h2>
      </Reveal>
      <ol className="mt-12 grid gap-8 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <Reveal delay={i * 0.1}>
              <div className="flex items-center gap-4">
                <span className="display grid size-12 place-items-center rounded-2xl bg-accent text-xl text-accent-ink">{i + 1}</span>
                <span aria-hidden className="h-px flex-1 bg-line" />
                <step.icon aria-hidden className="size-5 text-muted" />
              </div>
              <h3 className="display mt-5 text-xl">{step.title}</h3>
              <p className="mt-2 text-sm text-pretty text-muted">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}

const PRIVACY: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: UserX, title: 'Hesap yok', text: 'Kayıt, e-posta ya da şifre istemez. Paneli aç ve kullan.' },
  { icon: HardDrive, title: 'Yerel saklama', text: 'İşlemlerin bu tarayıcının yerel depolamasında (localStorage) durur.' },
  { icon: EyeOff, title: 'Veri gönderimi yok', text: 'Uygulamada sunucu, harici API ya da analitik aracı bulunmaz.' },
  { icon: DatabaseZap, title: 'Bozulmaya karşı yedek', text: 'Kayıtlı veri okunamazsa üzerine yazılmadan önce yedeklenir ve uyarılırsın.' },
]

export function Privacy() {
  return (
    <section id="gizlilik" className="container-site pb-16 sm:pb-24">
      <Reveal>
        <div className="rounded-[1.75rem] bg-[#17163a] px-6 py-12 text-white sm:px-12 sm:py-16">
          <p className="text-sm font-semibold text-[#b7b3ff]">Gizlilik</p>
          <h2 className="display mt-3 max-w-2xl text-[clamp(2rem,4.5vw,3rem)]">Paranın kaydı sende kalır.</h2>
          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {PRIVACY.map((item) => (
              <li key={item.title}>
                <item.icon aria-hidden className="size-6 text-[#b7b3ff]" />
                <h3 className="mt-3 font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm text-pretty text-white/70">{item.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 border-t border-white/15 pt-6 text-sm text-pretty text-white/70">
            <strong className="text-white">Bilmen gereken:</strong> Veriler başka cihazlara eşitlenmez. Tarayıcı
            verilerini temizlersen kayıtların silinir; şu an dışa aktarma özelliği yoktur.
          </p>
        </div>
      </Reveal>
    </section>
  )
}

const QUESTIONS: [string, string][] = [
  ['Verilerim nerede saklanıyor?', 'Yalnızca kullandığın tarayıcının yerel depolamasında. Farklı bir tarayıcıda ya da cihazda panel boş açılır.'],
  ['Tarayıcıyı kapatırsam kayıtlar silinir mi?', 'Hayır, sayfayı yenilesen ya da tarayıcıyı kapatsan da kalır. Ancak site verilerini temizlersen silinir; gizli pencerede girilenler pencere kapanınca kaybolur.'],
  ['Banka hesabımı bağlayabilir miyim?', 'Hayır. Kese banka entegrasyonu içermez; işlemleri kendin girersin.'],
  ['Hangi para birimleri destekleniyor?', 'Şimdilik yalnızca Türk lirası (₺).'],
  ['Telefonda kullanılabiliyor mu?', 'Arayüz telefon, tablet ve masaüstü ekranlarına uyum sağlar. Ayrı bir mobil uygulaması yoktur.'],
  ['Nasıl denerim?', 'Paneli aç ve "Örnek veri yükle" düğmesine bas. Beğendiğin zaman örnek kayıtları silip kendi işlemlerini ekleyebilirsin.'],
]

export function Faq() {
  return (
    <section id="sss" className="container-site grid gap-10 pb-16 sm:pb-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <Reveal>
        <p className="text-sm font-semibold text-accent">Sorular</p>
        <h2 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">Merak edilenler</h2>
      </Reveal>
      <Reveal>
        <div className="divide-y divide-line border-y border-line">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="faq group">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-semibold">
                {question}
                <Plus aria-hidden className="faq-icon size-5 shrink-0 text-muted transition-[rotate]" />
              </summary>
              <p className="-mt-1 pr-9 pb-5 text-sm text-pretty text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  )
}

export function Closing() {
  return (
    <section aria-labelledby="basla" className="relative isolate overflow-hidden border-t border-line py-20 text-center sm:py-28">
      <div aria-hidden className="hero-backdrop" />
      <Reveal className="container-site">
        <h2 id="basla" className="display mx-auto max-w-2xl text-[clamp(2.25rem,5.5vw,3.75rem)]">Bu ayın hesabını bugün tut.</h2>
        <p className="mx-auto mt-4 max-w-md text-muted">İlk işlemini eklemek bir dakikadan kısa sürer.</p>
        <a href={APP_URL} className="btn btn-primary mt-8 min-h-12 px-7 text-[0.9375rem]">
          Paneli aç
          <ArrowRight aria-hidden className="size-4" />
        </a>
      </Reveal>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-panel">
      <div className="container-site flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-muted">
        <Logo />
        <p>Arayüzde 21st.dev topluluk bileşenlerinden uyarlamalar kullanılmıştır.</p>
        <a href="#ust" className="font-medium hover:text-ink">Başa dön ↑</a>
      </div>
    </footer>
  )
}
