import { useCallback, useEffect, useRef, useState } from 'react'

/** Kaydırma konumuna göre etkin bölümü izler. `goTo` bölüme kaydırıp odaklar. */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0])
  // Tıklamayla başlayan kaydırma sırasında seçim ara bölümlere sıçramasın.
  const lockedUntil = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      if (Date.now() < lockedUntil.current) return
      const page = document.documentElement
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= page.scrollHeight - 2
      let current = ids[0]
      let currentTop = -Infinity
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= 120 && top > currentTop) {
          current = id
          currentTop = top
        }
      }
      setActive(atBottom ? ids[ids.length - 1] : current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ids])

  const goTo = useCallback((id: string) => {
    const section = document.getElementById(id)
    if (!section) return
    lockedUntil.current = Date.now() + 900
    setActive(id)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    section.focus({ preventScroll: true })
  }, [])

  return { active, goTo }
}
