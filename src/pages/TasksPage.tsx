import { useMemo, useState } from 'react'
import { useTasks } from '../hooks/useTasks'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import { TaskModal } from '../components/TaskModal'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Toast } from '../components/Toast'
import type { Task, TaskInput, TaskPriority, TaskStatus } from '../types/task'

const columns: { status: TaskStatus; title: string }[] = [
  { status: 'todo', title: 'To Do' },
  { status: 'in_progress', title: 'In Progress' },
  { status: 'done', title: 'Done' },
]

function isOverdue(task: Task) {
  return task.status !== 'done' && Boolean(task.due_date) && new Date(`${task.due_date}T23:59:59`) < new Date()
}

export default function TasksPage() {
  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasks()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'all' | TaskStatus>('all')
  const [priority, setPriority] = useState<'all' | TaskPriority>('all')
  const [sort, setSort] = useState<'created' | 'due'>('created')
  const [modalOpen, setModalOpen] = useState(false)
  const [modalStatus, setModalStatus] = useState<TaskStatus>('todo')
  const [editing, setEditing] = useState<Task | null>(null)
  const [details, setDetails] = useState<Task | null>(null)
  const [deleting, setDeleting] = useState<Task | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [dragging, setDragging] = useState<string | null>(null)
  const [toast, setToast] = useState('')

  const visible = useMemo(() => {
    const filtered = tasks.filter((task) =>
      task.title.toLowerCase().includes(search.toLowerCase().trim()) &&
      (status === 'all' || task.status === status) &&
      (priority === 'all' || task.priority === priority),
    )
    return [...filtered].sort((a, b) => sort === 'due'
      ? (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')
      : b.created_at.localeCompare(a.created_at))
  }, [tasks, search, status, priority, sort])

  function openCreate(taskStatus: TaskStatus = 'todo') {
    setEditing(null)
    setModalStatus(taskStatus)
    setModalOpen(true)
  }

  function openEdit(task: Task) {
    setDetails(null)
    setEditing(task)
    setModalStatus(task.status)
    setModalOpen(true)
  }

  async function saveTask(input: TaskInput) {
    if (editing) {
      await updateTask(editing.id, input)
      setToast('Task updated')
    } else {
      await createTask(input)
      setToast('Task created')
    }
  }

  async function moveTask(taskId: string, nextStatus: TaskStatus) {
    const task = tasks.find((item) => item.id === taskId)
    if (!task || task.status === nextStatus) return
    try {
      await updateTask(taskId, { status: nextStatus })
      setToast(`Moved to ${columns.find((column) => column.status === nextStatus)?.title}`)
    } catch (requestError) {
      setToast(requestError instanceof Error ? requestError.message : 'Could not move task')
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await deleteTask(deleting.id)
      setDeleting(null)
      setDetails(null)
      setToast('Task deleted')
    } catch (requestError) {
      setToast(requestError instanceof Error ? requestError.message : 'Could not delete task')
    } finally {
      setDeleteBusy(false)
    }
  }

  function clearFilters() {
    setSearch('')
    setStatus('all')
    setPriority('all')
    setSort('created')
  }

  return (
    <div className="page-enter">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-3xl font-semibold tracking-tight text-slate-900">My Tasks</h1><p className="mt-2 text-sm text-slate-500">Plan, prioritize, and keep work moving.</p></div>
        <button type="button" onClick={() => openCreate()} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#8DB9F0] px-4 text-sm font-semibold text-slate-900 hover:brightness-[0.98]"><Icon name="plus" /> Create task</button>
      </section>

      <section className="mt-6 grid gap-3 rounded-2xl border border-slate-100 bg-white p-3 md:grid-cols-[minmax(180px,1fr)_150px_150px_150px_auto]">
        <label className="relative">
          <Icon name="search" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-[#8DB9F0]" />
        </label>
        <select value={status} onChange={(event) => setStatus(event.target.value as 'all' | TaskStatus)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm outline-none">
          <option value="all">All statuses</option><option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option>
        </select>
        <select value={priority} onChange={(event) => setPriority(event.target.value as 'all' | TaskPriority)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm outline-none">
          <option value="all">All priorities</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value as 'created' | 'due')} className="h-10 rounded-xl border border-slate-200 px-3 text-sm outline-none">
          <option value="created">Newest first</option><option value="due">Due date</option>
        </select>
        <button type="button" onClick={clearFilters} className="h-10 rounded-xl px-3 text-sm font-semibold text-slate-500 hover:bg-[#E9E8F8]/60">Clear</button>
      </section>

      {error && <div role="alert" className="mt-4 rounded-xl border border-[#F5B69E] bg-white px-4 py-3 text-sm">{error}</div>}

      {loading ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">{[1,2,3].map((column) => <div key={column} className="space-y-3 rounded-2xl bg-white p-3"><div className="skeleton h-8 rounded-lg" /><div className="skeleton h-32 rounded-xl" /></div>)}</div>
      ) : (
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          {columns.map((column) => {
            const columnTasks = visible.filter((task) => task.status === column.status)
            return (
              <div
                key={column.status}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => { event.preventDefault(); if (dragging) void moveTask(dragging, column.status); setDragging(null) }}
                className={`min-h-[420px] rounded-2xl border p-3 transition ${dragging ? 'border-[#8DB9F0]/60 bg-[#E9E8F8]/30' : 'border-slate-100 bg-[#E9E8F8]/35'}`}
              >
                <div className="flex h-11 items-center justify-between px-1">
                  <div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${column.status === 'todo' ? 'bg-slate-400' : column.status === 'in_progress' ? 'bg-[#8DB9F0]' : 'bg-[#F5B69E]'}`} /><h2 className="font-semibold text-slate-800">{column.title}</h2><span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-500">{columnTasks.length}</span></div>
                  <button type="button" onClick={() => openCreate(column.status)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-white" aria-label={`Add task to ${column.title}`}><Icon name="plus" className="h-4 w-4" /></button>
                </div>
                <div className="space-y-3">
                  {columnTasks.map((task) => (
                    <article
                      key={task.id}
                      draggable
                      onDragStart={(event) => { setDragging(task.id); event.dataTransfer.effectAllowed = 'move' }}
                      onDragEnd={() => setDragging(null)}
                      onClick={() => setDetails(task)}
                      className={`task-card cursor-pointer rounded-xl border border-slate-100 bg-white p-4 shadow-[0_5px_20px_rgba(15,23,42,0.04)] ${dragging === task.id ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0"><p className="text-sm font-semibold leading-5 text-slate-900">{task.title}</p>{task.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{task.description}</p>}</div>
                        <button type="button" onClick={(event) => { event.stopPropagation(); openEdit(task) }} className="rounded-md px-1 text-lg leading-none text-slate-400 hover:text-slate-700" aria-label="Edit task">•••</button>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {task.category && <span className="rounded-full bg-[#E9E8F8] px-2 py-1 text-[11px] font-medium text-slate-600">{task.category}</span>}
                        <span className={`rounded-full px-2 py-1 text-[11px] font-semibold capitalize ${task.priority === 'high' ? 'bg-[#F5B69E]/35 text-slate-700' : task.priority === 'medium' ? 'bg-[#8DB9F0]/25 text-slate-700' : 'bg-slate-100 text-slate-500'}`}>{task.priority}</span>
                        {task.due_date && <span className={`ml-auto text-[11px] ${isOverdue(task) ? 'font-semibold text-red-600' : 'text-slate-400'}`}>{isOverdue(task) ? 'Overdue · ' : ''}{new Date(`${task.due_date}T12:00:00`).toLocaleDateString()}</span>}
                      </div>
                    </article>
                  ))}
                  {columnTasks.length === 0 && <button type="button" onClick={() => openCreate(column.status)} className="w-full rounded-xl border border-dashed border-slate-300 py-8 text-sm text-slate-400 hover:border-[#8DB9F0] hover:text-slate-600">Add a task</button>}
                </div>
              </div>
            )
          })}
        </section>
      )}

      <TaskModal open={modalOpen} task={editing} initialStatus={modalStatus} onClose={() => setModalOpen(false)} onSave={saveTask} />
      <Modal open={Boolean(details)} title="Task details" onClose={() => setDetails(null)}>
        {details && (
          <div className="p-5 sm:p-6">
            <h3 className="text-xl font-semibold text-slate-900">{details.title}</h3>
            {details.description ? <p className="mt-3 text-sm leading-6 text-slate-600">{details.description}</p> : <p className="mt-3 text-sm italic text-slate-400">No description</p>}
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-[#E9E8F8]/50 p-3"><p className="text-xs text-slate-400">Status</p><p className="mt-1 font-semibold capitalize">{details.status.replace('_', ' ')}</p></div>
              <div className="rounded-xl bg-[#E9E8F8]/50 p-3"><p className="text-xs text-slate-400">Priority</p><p className="mt-1 font-semibold capitalize">{details.priority}</p></div>
              <div className="rounded-xl bg-[#E9E8F8]/50 p-3"><p className="text-xs text-slate-400">Due date</p><p className="mt-1 font-semibold">{details.due_date ? new Date(`${details.due_date}T12:00:00`).toLocaleDateString() : 'No date'}</p></div>
              <div className="rounded-xl bg-[#E9E8F8]/50 p-3"><p className="text-xs text-slate-400">Created</p><p className="mt-1 font-semibold">{new Date(details.created_at).toLocaleDateString()}</p></div>
            </div>
            <div className="mt-6 flex justify-between">
              <button type="button" onClick={() => setDeleting(details)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"><Icon name="trash" className="h-4 w-4" />Delete</button>
              <button type="button" onClick={() => openEdit(details)} className="rounded-xl bg-[#8DB9F0] px-4 py-2.5 text-sm font-semibold text-slate-900">Edit task</button>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={Boolean(deleting)} title="Delete task?" description="This action cannot be undone." onCancel={() => setDeleting(null)} onConfirm={() => void confirmDelete()} busy={deleteBusy} />
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
