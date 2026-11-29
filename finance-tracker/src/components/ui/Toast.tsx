import { CircleCheck } from 'lucide-react'
import { useEffect } from 'react'

export interface ToastMessage {
  id: number
  text: string
}

export function Toast({ toast, onDone }: { toast: ToastMessage | null; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(onDone, 3200)
    return () => window.clearTimeout(timer)
  }, [toast, onDone])

  // Canlı bölge her zaman DOM'da durur; ekran okuyucular yeni mesajı duyurur.
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:justify-end"
    >
      {toast && (
        <p
          key={toast.id}
          className="toast flex items-center gap-2 rounded-control bg-ink px-4 py-3 text-sm font-semibold text-canvas shadow-overlay"
        >
          <CircleCheck aria-hidden className="size-4 shrink-0" />
          {toast.text}
        </p>
      )}
    </div>
  )
}
