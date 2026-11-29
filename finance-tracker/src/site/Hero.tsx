import { ArrowDown, ArrowRight, Check } from 'lucide-react'
import { motion } from 'motion/react'
import { APP_URL } from './config.ts'

const POINTS = ['Hesap gerekmez', 'Veriler tarayıcında kalır', 'Türkçe ve ₺']

function Shot({ name, width, height, alt, className }: { name: 'desktop' | 'mobile'; width: number; height: number; alt: string; className?: string }) {
  return (
    <>
      {(['light', 'dark'] as const).map((theme) => (
        <img
          key={theme}
          src={`/tanitim/panel-${name}-${theme}.jpg`}
          width={width}
          height={height}
          alt={alt}
          loading="lazy"
          className={`only-${theme} h-auto w-full ${className ?? ''}`}
        />
      ))}
    </>
  )
}

export function Hero() {
  return (
    <section id="ust" className="relative isolate overflow-hidden pt-14 pb-16 sm:pt-24 sm:pb-24">
      <div aria-hidden className="hero-backdrop" />
      <div className="container-site text-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted shadow-raised">
            <span aria-hidden className="size-1.5 rounded-full bg-income" />
            Tarayıcıda çalışan kişisel finans paneli
          </p>
          <h1 className="display mx-auto mt-6 max-w-4xl text-[clamp(2.5rem,7.5vw,5rem)]">
            Paran nereye gidiyor, <span className="text-highlight">tek bakışta</span> gör.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-pretty text-muted sm:text-lg">
            Kese ile gelir ve giderlerini saniyeler içinde kaydet; ayın özetini, kategori dağılımını ve
            değişimini tek ekranda izle.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={APP_URL} className="btn btn-primary min-h-12 px-6 text-[0.9375rem]">
              Paneli aç
              <ArrowRight aria-hidden className="size-4" />
            </a>
            <a href="#demo" className="btn btn-ghost min-h-12 px-6 text-[0.9375rem]">
              Canlı demoyu dene
              <ArrowDown aria-hidden className="size-4" />
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <Check aria-hidden className="size-4 text-income" />
                {point}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          className="relative mx-auto mt-14 max-w-5xl sm:mt-20 sm:pr-6"
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.23, 1, 0.32, 1] }}
        >
          <div className="frame max-sm:hidden">
            <div aria-hidden className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
              <span className="size-2.5 rounded-full bg-line-strong" />
            </div>
            <Shot name="desktop" width={2160} height={1350} alt="Kese panelinin masaüstü görünümü: özet kartları, kategori grafiği ve işlem formu" />
          </div>
          {/* Telefon görünümü: dar ekranda tek başına, geniş ekranda köşede. */}
          <div className="frame mx-auto w-full max-w-72 rounded-[2rem]! border-4! sm:absolute sm:-right-1 sm:-bottom-10 sm:w-44 lg:w-52">
            <Shot name="mobile" width={780} height={1600} alt="Kese panelinin telefon görünümü" />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
