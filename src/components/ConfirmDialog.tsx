import { Modal } from './Modal'

export function ConfirmDialog({ open, title, description, confirmLabel = 'Delete', onCancel, onConfirm, busy = false }: {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  onCancel: () => void
  onConfirm: () => void
  busy?: boolean
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel} size="max-w-md">
      <div className="p-5 sm:p-6">
        <p className="text-sm leading-6 text-slate-600">{description}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={busy} className="rounded-xl bg-[#F5B69E] px-4 py-2.5 text-sm font-semibold text-slate-900 disabled:opacity-60">
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
