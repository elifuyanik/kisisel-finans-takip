import { type ReactNode, useId, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/cn.ts'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  size?: 'sm' | 'md'
  /** Soldan açılan gezinme paneli; başlık yalnızca ekran okuyucular içindir. */
  drawer?: boolean
}

/** Yerel <dialog>: odak tuzağı, Esc ve odağın geri dönmesi tarayıcıdan gelir. */
export function Dialog({ title, onClose, children, size = 'md', drawer }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={cn(
        'dialog border-line bg-surface p-0 text-ink shadow-overlay',
        drawer
          ? 'drawer m-0 h-dvh max-h-none w-72 max-w-[85vw] border-r bg-panel'
          : cn('m-auto w-[calc(100%-2rem)] rounded-card border', size === 'sm' ? 'max-w-sm' : 'max-w-lg'),
      )}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClose={() => {
        // StrictMode'un kapat-aç döngüsünde diyalog hâlâ açıktır.
        if (!ref.current?.open) onClose()
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={drawer ? 'h-full' : 'p-5 sm:p-6'}>
        <h2 id={titleId} className={drawer ? 'sr-only' : 'mb-4 text-lg font-semibold tracking-tight'}>
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
