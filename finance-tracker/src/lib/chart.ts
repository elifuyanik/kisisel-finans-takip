// 21st.dev "Donut Chart" bileşeninin kayıt bağımlılıkları (chart-donut-utils) için yerel karşılıklar.

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Ok tuşları / Home / End / Esc → yeni etkin dilim. İlgisiz tuşta `undefined`. */
export function stepIndex(key: string, active: number | null, length: number): number | null | undefined {
  if (length === 0) return undefined
  if (key === 'ArrowRight' || key === 'ArrowDown') return active === null ? 0 : (active + 1) % length
  if (key === 'ArrowLeft' || key === 'ArrowUp')
    return active === null ? length - 1 : (active - 1 + length) % length
  if (key === 'Home') return 0
  if (key === 'End') return length - 1
  if (key === 'Escape') return null
  return undefined
}
