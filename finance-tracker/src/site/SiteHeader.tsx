import { ArrowRight, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { ThemeToggle } from '../components/ThemeToggle.tsx'
import { Dialog } from '../components/ui/Dialog.tsx'
import type { ThemePreference } from '../hooks/useTheme.ts'
import { APP_URL } from './config.ts'
import { Logo } from './Logo.tsx'

const LINKS = [
  { id: 'ozellikler', label: 'Özellikler' },
  { id: 'demo', label: 'Canlı demo' },
  { id: 'gizlilik', label: 'Gizlilik' },
  { id: 'sss', label: 'Sorular' },
]

export function SiteHeader({ theme, onThemeChange }: { theme: ThemePreference; onThemeChange: (t: ThemePreference) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/80 backdrop-blur-md">
      <div className="container-site flex h-16 items-center gap-3">
        <a href="#ust" aria-label="Kese, sayfa başı">
          <Logo />
        </a>
        <nav aria-label="Sayfa bölümleri" className="ml-8 hidden gap-1 lg:flex">
          {LINKS.map((link) => (
            <a key={link.id} href={`#${link.id}`} className="rounded-control px-3 py-2 text-sm font-medium text-muted transition hover:bg-sunken hover:text-ink">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="max-sm:hidden">
            <ThemeToggle preference={theme} onChange={onThemeChange} />
          </div>
          <a href={APP_URL} className="btn btn-primary btn-sm">
            Paneli aç
            <ArrowRight aria-hidden className="size-4 max-[24rem]:hidden" />
          </a>
          <button type="button" className="icon-btn lg:hidden" aria-label="Menüyü aç" onClick={() => setOpen(true)}>
            <Menu aria-hidden className="size-5" />
          </button>
        </div>
      </div>

      {open && (
        <Dialog title="Menü" drawer onClose={() => setOpen(false)}>
          <div className="flex h-full flex-col p-4">
            <div className="flex items-center justify-between">
              <Logo />
              <button type="button" className="icon-btn" aria-label="Menüyü kapat" onClick={() => setOpen(false)} autoFocus>
                <X aria-hidden className="size-4" />
              </button>
            </div>
            <nav aria-label="Sayfa bölümleri" className="mt-6 flex flex-col gap-1">
              {LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className="rounded-control px-3 py-2.5 font-medium hover:bg-sunken"
                  onClick={(e) => {
                    e.preventDefault()
                    setOpen(false)
                    // Diyalog kapanıp sayfa kilidi kalktıktan sonra kaydır.
                    window.setTimeout(() => {
                      window.location.hash = link.id
                      document.getElementById(link.id)?.scrollIntoView()
                    }, 0)
                  }}
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-auto">
              <ThemeToggle preference={theme} onChange={onThemeChange} />
            </div>
          </div>
        </Dialog>
      )}
    </header>
  )
}
