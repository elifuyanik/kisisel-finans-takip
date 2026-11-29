import { Dialog } from './Dialog.tsx'

interface Props {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: Props) {
  return (
    <Dialog title={title} onClose={onCancel} size="sm">
      <p className="text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        {/* Yıkıcı işlemde varsayılan odak "Vazgeç" üzerindedir. */}
        <button type="button" className="btn btn-ghost" onClick={onCancel} autoFocus>
          Vazgeç
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  )
}
