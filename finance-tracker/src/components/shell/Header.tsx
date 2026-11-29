// 21st.dev "Dashboard Shell" (yazar: isaiahbjork) üst çubuğundan uyarlandı.
import { Menu, Plus, Search } from 'lucide-react'
import type { Ref } from 'react'
import type { ThemePreference } from '../../hooks/useTheme.ts'
import { ThemeToggle } from '../ThemeToggle.tsx'

interface Props {
  query: string
  onQueryChange: (query: string) => void
  searchRef: Ref<HTMLInputElement>
  onOpenMenu: () => void
  onNewTransaction: () => void
  theme: ThemePreference
  onThemeChange: (theme: ThemePreference) => void
}

export function Header({
  query,
  onQueryChange,
  searchRef,
  onOpenMenu,
  onNewTransaction,
  theme,
  onThemeChange,
}: Props) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-canvas/85 px-4 backdrop-blur-md sm:px-6">
      <button type="button" className="icon-btn -ml-2 lg:hidden" aria-label="Menüyü aç" onClick={onOpenMenu}>
        <Menu aria-hidden className="size-[1.125rem]" />
      </button>
      <nav aria-label="Konum" className="min-w-0">
        <ol className="flex items-center gap-1.5 text-[0.8125rem]">
          <li className="text-muted max-sm:hidden">Kese</li>
          <li aria-hidden className="text-line-strong max-sm:hidden">/</li>
          <li aria-current="page" className="truncate font-semibold">Panel</li>
        </ol>
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <label className="relative flex items-center max-md:hidden">
          <span className="sr-only">İşlemlerde ara</span>
          <Search aria-hidden className="pointer-events-none absolute left-2.5 size-[0.9375rem] text-muted" />
          <input
            ref={searchRef}
            data-search
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onQueryChange('')
              if (e.key === 'Enter') document.getElementById('islemler')?.scrollIntoView({ block: 'start' })
            }}
            placeholder="İşlemlerde ara"
            className="input input-sm peer w-52 pr-8 pl-8 transition-[width] focus:w-64"
          />
          <kbd aria-hidden className="pointer-events-none absolute right-2 rounded-[0.3125rem] border border-line bg-sunken px-1.5 font-sans text-[0.6875rem] text-muted peer-focus:opacity-0">
            /
          </kbd>
        </label>
        <ThemeToggle preference={theme} onChange={onThemeChange} />
        <button type="button" className="btn btn-primary btn-sm" onClick={onNewTransaction}>
          <Plus aria-hidden className="size-4" />
          <span className="max-sm:sr-only">Yeni işlem</span>
        </button>
      </div>
    </header>
  )
}
