import { useCallback, useState } from 'react'

const KEY = 'finance-tracker:sidebar-collapsed'

export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1'
    } catch {
      return false
    }
  })

  const toggleCollapsed = useCallback(() => {
    const next = !collapsed
    setCollapsed(next)
    try {
      localStorage.setItem(KEY, next ? '1' : '0')
    } catch {
      // Tercih saklanamasa da bu oturumda çalışır.
    }
  }, [collapsed])

  return { collapsed, toggleCollapsed }
}
