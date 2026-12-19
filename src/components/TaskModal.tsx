import { useEffect, useState, type FormEvent } from 'react'
import type { Task, TaskInput, TaskPriority, TaskStatus } from '../types/task'
import { getTaskErrorMessage } from '../lib/taskErrors'
import { Modal } from './Modal'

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
    if (title.trim().length > 200 || description.length > 10000 || category.trim().length > 250) {
      setError('Keep the title under 200 characters, description under 10,000, and category under 250.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave({ title, description, status, priority, due_date: dueDate, category })
      onClose()
    } catch (requestError) {
      setError(getTaskErrorMessage(requestError, 'save'))
    } finally {
      setSaving(false)
    }
  }

  const field = 'w-full rounded-xl border border-[#F5D5E0]/15 bg-[#210635] px-3.5 py-3 text-sm text-[#F5D5E0] outline-none transition placeholder:text-[#F5D5E0]/40 focus:border-[#6667AB]'

  return (
    <Modal open={open} title={task ? 'Edit task' : 'Create task'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5 p-5 sm:p-6">
        {error && <div role="alert" className="whitespace-pre-line rounded-xl border border-[#F5D5E0]/20 bg-[#7B337E] px-4 py-3 text-sm text-[#F5D5E0]">{error}</div>}
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Task title</span>
          <input maxLength={200} className={field} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to be done?" autoFocus />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Description</span>
          <textarea maxLength={10000} className={`${field} min-h-24 resize-y`} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add context or a short checklist..." />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Status</span>
            <select className={field} value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)}>
              <option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Priority</span>
            <select className={field} value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Due date</span>
            <input type="date" className={field} value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#F5D5E0]">Category</span>
            <input maxLength={250} className={field} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Personal, Work..." />
          </label>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-[#F5D5E0]/15 px-4 py-2.5 text-sm font-semibold text-[#F5D5E0] hover:bg-[#7B337E]">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-xl bg-[#6667AB] px-4 py-2.5 text-sm font-semibold text-[#210635] transition hover:bg-[#F5D5E0] disabled:opacity-60">
            {saving ? 'Saving...' : task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
