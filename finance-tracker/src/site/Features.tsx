import { ArrowRight, ChartPie, Keyboard, type LucideIcon, Search, SunMoon, TrendingUp, Zap } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { ThemeToggle } from '../components/ThemeToggle.tsx'
import { DonutChart } from '../components/ui/chart-donut.tsx'
import { Sparkline } from '../components/ui/Sparkline.tsx'
import type { ThemePreference } from '../hooks/useTheme.ts'
import { categoryColor, findCategory } from '../lib/categories.ts'
import { cn } from '../lib/cn.ts'
import { formatCurrency, formatPercent, parseAmount } from '../lib/format.ts'
import { Reveal } from './Reveal.tsx'

const SAMPLE: [string, number][] = [
  ['kira', 18500],
  ['market', 6200],
  ['faturalar', 3100],
  ['ulasim', 2200],
  ['eglence', 1800],
]
const TOTAL = SAMPLE.reduce((sum, [, v]) => sum + v, 0)
const SLICES = SAMPLE.map(([id, value]) => ({
  id,
  label: findCategory(id)!.label,
  value,
  ratio: value / TOTAL,
  color: categoryColor(id),
}))

function MiniDonut() {
  const [active, setActive] = useState<number | null>(null)
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-10">
      <DonutChart
        title="Örnek gider dağılımı"
        size={210}
        thickness={26}
        data={SLICES}
        total={TOTAL}
        totalLabel="Örnek ay"
        active={active}
        onActiveChange={setActive}
      />
      <ul className="w-full max-w-56 text-sm">
        {SLICES.map((s, i) => (
          <li
            key={s.id}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            className={cn('flex items-center gap-2 rounded-control px-2 py-1.5', active === i && 'bg-sunken')}
          >
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: s.color }} />
            <span className="flex-1 font-medium">{s.label}</span>
            <span className="text-muted tabular-nums">{formatPercent(s.ratio)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Feature({ icon: Icon, title, text, children, className, delay }: { icon: LucideIcon; title: string; text: string; children: ReactNode; className?: string; delay?: number }) {
  return (
    <Reveal className={className} delay={delay}>
      <article className="card flex h-full flex-col p-5 sm:p-7">
        <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent">
          <Icon aria-hidden className="size-5" />
        </span>
        <h3 className="display mt-4 text-xl">{title}</h3>
        <p className="mt-2 text-sm text-pretty text-muted">{text}</p>
        <div className="mt-6 flex flex-1 flex-col justify-end">{children}</div>
      </article>
    </Reveal>
  )
}

const AMOUNT_EXAMPLES = ['1.250,50', '1250,5', '1250.50']

export function Features({ theme, onThemeChange }: { theme: ThemePreference; onThemeChange: (t: ThemePreference) => void }) {
  return (
    <section id="ozellikler" className="container-site py-16 sm:py-24">
      <Reveal className="max-w-2xl">
        <p className="text-sm font-semibold text-accent">Özellikler</p>
        <h2 className="display mt-3 text-[clamp(2rem,4.5vw,3rem)]">Takip etmek, harcamaktan kolay olsun.</h2>
        <p className="mt-4 text-pretty text-muted">
          Gereksiz ayar yok. Kaydını gir, gerisini panel hesaplasın.
        </p>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6">
        <Feature
          className="md:col-span-6 lg:col-span-4"
          icon={ChartPie}
          title="Dağılımı anında gör"
          text="Gider ya da gelirini kategorilere göre incele. Bir dilime gel; tutarı ve payı ortada belirsin."
        >
          <MiniDonut />
        </Feature>
        <Feature
          className="md:col-span-3 lg:col-span-2"
          delay={0.08}
          icon={TrendingUp}
          title="Değişimi izle"
          text="Her özet kartı önceki ayla farkı ve son altı ayın eğilimini gösterir."
        >
          <div className="rounded-card border border-line bg-panel p-4">
            <p className="text-xs text-muted">Örnek: toplam gider</p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
              <p className="text-2xl font-semibold tracking-tight tabular-nums">{formatCurrency(31800)}</p>
              <span className="text-income">
                <Sparkline values={[38200, 36900, 37400, 34800, 35100, 31800]} />
              </span>
            </div>
            <p className="mt-2 inline-block rounded-md bg-income-soft px-1.5 py-0.5 text-xs font-medium text-income">
              ↓ {formatPercent(0.094)} azalış
            </p>
          </div>
        </Feature>
        <Feature
          className="md:col-span-3 lg:col-span-2"
          icon={Zap}
          title="Hızlı kayıt"
          text="Tutarı alıştığın gibi yaz. Virgül de nokta da anlaşılır."
        >
          <ul className="space-y-2">
            {AMOUNT_EXAMPLES.map((input) => (
              <li key={input} className="flex items-center gap-3 rounded-control border border-line bg-panel px-3 py-2 text-sm tabular-nums">
                <code className="flex-1 font-sans text-muted">{input}</code>
                <ArrowRight aria-label="şöyle okunur" className="size-3.5 text-muted" />
                <strong>{formatCurrency(parseAmount(input)!)}</strong>
              </li>
            ))}
          </ul>
        </Feature>
        <Feature
          className="md:col-span-3 lg:col-span-2"
          delay={0.08}
          icon={Search}
          title="Bul, süz, sırala"
          text="Başlık, not ya da kategoriyle ara; gelir ve gideri ayır; tutara veya tarihe göre diz."
        >
          <div className="flex items-center gap-2 rounded-control border border-line bg-panel px-3 py-2.5 text-sm text-muted">
            <Search aria-hidden className="size-4" />
            <span className="flex-1">İşlemlerde ara</span>
            <span aria-hidden className="kbd h-6! min-w-6! text-xs!">/</span>
          </div>
        </Feature>
        <Feature
          className="md:col-span-3 lg:col-span-2"
          delay={0.16}
          icon={Keyboard}
          title="Klavyeyle kullan"
          text="Her işlem fare olmadan yapılabilir; odak her zaman görünür."
        >
          <dl className="space-y-2 text-sm">
            {[
              ['Aramaya git', ['/']],
              ['Dilimleri gez', ['←', '→']],
              ['Pencereyi kapat', ['Esc']],
            ].map(([label, keys]) => (
              <div key={label as string} className="flex items-center justify-between gap-3">
                <dt className="text-muted">{label}</dt>
                <dd className="flex gap-1">
                  {(keys as string[]).map((k) => (
                    <kbd key={k} className="kbd font-sans">{k}</kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Feature>
        <Reveal className="md:col-span-6">
          <article className="card flex flex-wrap items-center gap-5 p-6 sm:p-7">
            <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent">
              <SunMoon aria-hidden className="size-5" />
            </span>
            <div className="min-w-56 flex-1">
              <h3 className="display text-xl">Gece de gündüz de rahat</h3>
              <p className="mt-1 text-sm text-muted">Açık, koyu ya da sistem teması. Seçimin panelde de geçerli olur; hemen dene.</p>
            </div>
            <ThemeToggle preference={theme} onChange={onThemeChange} />
          </article>
        </Reveal>
      </div>
    </section>
  )
}
