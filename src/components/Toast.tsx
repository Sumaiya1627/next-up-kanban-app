export function Toast({ message, type = 'success', onClose }: { message: string; type?: 'success' | 'error'; onClose: () => void }) {
  if (!message) return null
  return (
    <div className={`toast-enter fixed bottom-5 right-5 z-[70] max-w-[calc(100vw-40px)] rounded-xl border px-4 py-3 text-sm shadow-xl ${
      type === 'success' ? 'border-[#6667AB] bg-[#420D4B] text-[#F5D5E0]' : 'border-[#7B337E] bg-[#420D4B] text-[#F5D5E0]'
    }`}>
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${type === 'success' ? 'bg-[#6667AB]' : 'bg-[#7B337E]'}`} />
        <span>{message}</span>
        <button type="button" onClick={onClose} className="ml-2 text-[#F5D5E0]/60 hover:text-[#F5D5E0]" aria-label="Dismiss">×</button>
      </div>
    </div>
  )
}
