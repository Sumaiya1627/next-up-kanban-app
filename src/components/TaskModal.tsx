import { useEffect, useState, type FormEvent } from 'react'
import type { Task, TaskInput, TaskPriority, TaskStatus } from '../types/task'
import { Modal } from './Modal'

function getSaveErrorInfo(error: unknown) {
  const fields = error !== null && typeof error === 'object'
    ? error as Record<string, unknown>
    : {}
  const message = typeof fields.message === 'string'
    ? fields.message
    : error instanceof Error
      ? error.message
      : String(error)
  const code = typeof fields.code === 'string' ? fields.code : ''
  const details = typeof fields.details === 'string' ? fields.details : ''
  const hint = typeof fields.hint === 'string' ? fields.hint : ''

  return { message, code, details, hint }
}

export function TaskModal({ open, task, initialStatus, onClose, onSave }: {
  open: boolean
  task?: Task | null
  initialStatus?: TaskStatus
  onClose: () => void
  onSave: (input: TaskInput) => Promise<void>
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>(initialStatus ?? 'todo')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setTitle(task?.title ?? '')
    setDescription(task?.description ?? '')
    setStatus(task?.status ?? initialStatus ?? 'todo')
    setPriority(task?.priority ?? 'medium')
    setDueDate(task?.due_date ?? '')
    setCategory(task?.category ?? '')
    setError('')
  }, [open, task, initialStatus])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (title.trim().length < 2) {
      setError('Enter a task title with at least 2 characters.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave({ title, description, status, priority, due_date: dueDate, category })
      onClose()
    } catch (requestError) {
      const errorInfo = getSaveErrorInfo(requestError)
      console.error('[TaskModal] Task save failed', errorInfo)
      setError([
        errorInfo.message || 'Could not save the task.',
        errorInfo.code && `Code: ${errorInfo.code}`,
        errorInfo.details && `Details: ${errorInfo.details}`,
        errorInfo.hint && `Hint: ${errorInfo.hint}`,
      ].filter(Boolean).join('\n'))
    } finally {
      setSaving(false)
    }
  }

  const field = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[#8DB9F0] focus:ring-4 focus:ring-[#8DB9F0]/15'

  return (
    <Modal open={open} title={task ? 'Edit task' : 'Create task'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5 p-5 sm:p-6">
        {error && <div role="alert" className="whitespace-pre-line rounded-xl border border-[#F5B69E] bg-[#F5B69E]/15 px-4 py-3 text-sm text-slate-800">{error}</div>}
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Task title</span>
          <input className={field} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to be done?" autoFocus />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Description</span>
          <textarea className={`${field} min-h-24 resize-y`} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add context or a short checklist..." />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Status</span>
            <select className={field} value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)}>
              <option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Priority</span>
            <select className={field} value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Due date</span>
            <input type="date" className={field} value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
            <input className={field} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Personal, Work..." />
          </label>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-xl bg-[#8DB9F0] px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm hover:brightness-[0.97] disabled:opacity-60">
            {saving ? 'Saving...' : task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
