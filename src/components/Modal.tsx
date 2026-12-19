import { useEffect, type ReactNode } from 'react'
import { Icon } from './Icon'

export function Modal({ open, title, onClose, children, size = 'max-w-xl' }: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  size?: string
}) {
  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#210635]/75 p-0 sm:items-center sm:p-5" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`modal-enter max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-[#F5D5E0]/10 bg-[#420D4B] shadow-2xl sm:rounded-2xl ${size}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#F5D5E0]/10 bg-[#420D4B] px-5 py-4 sm:px-6">
          <h2 className="text-lg font-medium text-[#F5D5E0]">{title}</h2>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-[#F5D5E0]/70 hover:bg-[#7B337E] hover:text-[#F5D5E0]" aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
