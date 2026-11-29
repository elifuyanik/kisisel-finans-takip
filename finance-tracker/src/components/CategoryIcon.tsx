import {
  Banknote,
  BriefcaseBusiness,
  Bus,
  CircleDollarSign,
  Clapperboard,
  Ellipsis,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  type LucideIcon,
  Receipt,
  ShoppingBag,
  ShoppingBasket,
  TrendingUp,
  Utensils,
} from 'lucide-react'
import { categoryColor } from '../lib/categories.ts'

const ICONS: Record<string, LucideIcon> = {
  market: ShoppingBasket,
  kira: House,
  faturalar: Receipt,
  ulasim: Bus,
  'yeme-icme': Utensils,
  saglik: HeartPulse,
  eglence: Clapperboard,
  alisveris: ShoppingBag,
  egitim: GraduationCap,
  'diger-gider': Ellipsis,
  maas: Banknote,
  'ek-gelir': BriefcaseBusiness,
  yatirim: TrendingUp,
  hediye: Gift,
  'diger-gelir': CircleDollarSign,
}

export function CategoryIcon({ id, className = 'size-4' }: { id: string; className?: string }) {
  const Icon = ICONS[id] ?? Ellipsis
  return <Icon aria-hidden className={className} style={{ color: categoryColor(id) }} />
}

export function CategoryBadge({ id }: { id: string }) {
  return (
    <span
      className="grid size-9 shrink-0 place-items-center rounded-control"
      style={{ background: `color-mix(in oklab, ${categoryColor(id)} 14%, transparent)` }}
    >
      <CategoryIcon id={id} className="size-[1.0625rem]" />
    </span>
  )
}
