// 21st.dev "Dashboard Shell" (yazar: isaiahbjork) içindeki Sparkline ve smoothPath'ten uyarlandı.
import { useId } from 'react'

/** Monotone cubic interpolation, so the curve never overshoots the data. */
function smoothPath(pts: [number, number][]): string {
  const n = pts.length
  if (n < 2) return ''
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i += 1) {
    dx.push(pts[i + 1][0] - pts[i][0])
    slope.push((pts[i + 1][1] - pts[i][1]) / (dx[i] || 1))
  }
  const m: number[] = [slope[0]]
  for (let i = 1; i < n - 1; i += 1) {
    m.push(
      slope[i - 1] * slope[i] <= 0
        ? 0
        : (3 * (dx[i - 1] + dx[i])) /
            ((2 * dx[i] + dx[i - 1]) / slope[i - 1] + (dx[i] + 2 * dx[i - 1]) / slope[i]),
    )
  }
  m.push(slope[n - 2])
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`
  for (let i = 0; i < n - 1; i += 1) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[i + 1]
    const h = dx[i] / 3
    d += ` C ${(x0 + h).toFixed(2)} ${(y0 + m[i] * h).toFixed(2)}, ${(x1 - h).toFixed(2)} ${(y1 - m[i + 1] * h).toFixed(2)}, ${x1.toFixed(2)} ${y1.toFixed(2)}`
  }
  return d
}

/** Çizgi rengi `currentColor`'dan gelir. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const gradient = useId()
  const w = 88
  const h = 36
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pts = values.map((v, i): [number, number] => [
    (i / (values.length - 1)) * (w - 6) + 3,
    // Tüm değerler eşitse çizgi tabanda durur.
    h - 4 - ((v - min) / (max - min || 1)) * (h - 8),
  ])
  const d = smoothPath(pts)
  const last = pts[pts.length - 1]
  return (
    <svg aria-hidden width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className}>
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${last[0]} ${h} L ${pts[0][0]} ${h} Z`} fill={`url(#${gradient})`} />
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="2.75" fill="currentColor" />
    </svg>
  )
}
