export function Toast({ message, type = 'success', onClose }: { message: string; type?: 'success' | 'error'; onClose: () => void }) {
  if (!message) return null
  return (
    <div className={`toast-enter fixed bottom-5 right-5 z-[70] max-w-[calc(100vw-40px)] rounded-xl border px-4 py-3 text-sm shadow-xl ${
      type === 'success' ? 'border-[#8DB9F0] bg-white text-slate-800' : 'border-[#F5B69E] bg-white text-slate-800'
    }`}>
      <div className="flex items-center gap-3">
        <span className={`h-2.5 w-2.5 rounded-full ${type === 'success' ? 'bg-[#8DB9F0]' : 'bg-[#F5B69E]'}`} />
        <span>{message}</span>
        <button type="button" onClick={onClose} className="ml-2 text-slate-400 hover:text-slate-700" aria-label="Dismiss">×</button>
      </div>
    </div>
  )
}
