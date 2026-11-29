import { Monitor, Moon, Sun } from 'lucide-react'
import type { ThemePreference } from '../hooks/useTheme.ts'
import { SegmentedControl } from './ui/SegmentedControl.tsx'

interface Props {
  preference: ThemePreference
  onChange: (preference: ThemePreference) => void
}

export function ThemeToggle({ preference, onChange }: Props) {
  return (
    <SegmentedControl
      legend="Tema"
      value={preference}
      className="theme-toggle"
      onChange={onChange}
      segments={[
        { value: 'light', ariaLabel: 'Açık tema', label: <Sun aria-hidden className="size-4" /> },
        { value: 'system', ariaLabel: 'Sistem teması', label: <Monitor aria-hidden className="size-4" /> },
        { value: 'dark', ariaLabel: 'Koyu tema', label: <Moon aria-hidden className="size-4" /> },
      ]}
    />
  )
}
