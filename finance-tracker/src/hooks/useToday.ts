import { useEffect, useState } from 'react'
import { toISODate } from '../lib/format.ts'

const now = () => toISODate(new Date())

/** Bugünün tarihi; sekme gece yarısını aşarak açık kalırsa güncellenir. */
export function useToday(): string {
  const [today, setToday] = useState(now)
  useEffect(() => {
    const timer = window.setInterval(() => setToday(now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  return today
}
