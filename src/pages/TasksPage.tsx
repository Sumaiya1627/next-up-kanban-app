import { useMemo, useState } from 'react'
import { useTasks } from '../hooks/useTasks'
import { getTaskErrorMessage } from '../lib/taskErrors'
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
  const [viewMode, setViewMode] = useState<'board' | 'all'>('board')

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
      setToast(getTaskErrorMessage(requestError, 'move'))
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
      setToast(getTaskErrorMessage(requestError, 'delete'))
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
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5D5E0]/60">Task workspace</p><h1 className="mt-1 text-3xl font-medium tracking-tight text-[#F5D5E0]">My Tasks</h1><p className="mt-2 text-sm text-[#F5D5E0]/70">Plan, prioritize, and keep work moving.</p></div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-xl border border-[#F5D5E0]/10 bg-[#420D4B] p-1">
            <button type="button" onClick={() => setViewMode('board')} className={`h-9 rounded-lg px-3 text-sm font-semibold transition ${viewMode === 'board' ? 'bg-[#6667AB] text-[#210635]' : 'text-[#F5D5E0]/70'}`}>Board</button>
            <button type="button" onClick={() => setViewMode('all')} className={`h-9 rounded-lg px-3 text-sm font-semibold transition ${viewMode === 'all' ? 'bg-[#F5D5E0] text-[#420D4B]' : 'text-[#F5D5E0]/70'}`}>All Tasks</button>
          </div>
          <button type="button" onClick={() => openCreate()} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#6667AB] px-4 text-sm font-semibold text-[#210635] transition hover:bg-[#F5D5E0]"><Icon name="plus" /> Create task</button>
        </div>
      </section>

      <section className="mt-6 grid gap-3 rounded-2xl border border-[#F5D5E0]/10 bg-[#420D4B]/95 p-3 md:grid-cols-[minmax(180px,1fr)_150px_150px_150px_auto]">
        <label className="relative">
          <Icon name="search" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F5D5E0]/60" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." className="h-10 w-full rounded-xl border border-[#F5D5E0]/15 bg-[#210635] pl-9 pr-3 text-sm text-[#F5D5E0] outline-none placeholder:text-[#F5D5E0]/50 focus:border-[#6667AB]" />
        </label>
        <select value={status} onChange={(event) => setStatus(event.target.value as 'all' | TaskStatus)} className="h-10 rounded-xl border border-[#F5D5E0]/15 bg-[#210635] px-3 text-sm text-[#F5D5E0] outline-none">
          <option value="all">All statuses</option><option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option>
        </select>
        <select value={priority} onChange={(event) => setPriority(event.target.value as 'all' | TaskPriority)} className="h-10 rounded-xl border border-[#F5D5E0]/15 bg-[#210635] px-3 text-sm text-[#F5D5E0] outline-none">
          <option value="all">All priorities</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value as 'created' | 'due')} className="h-10 rounded-xl border border-[#F5D5E0]/15 bg-[#210635] px-3 text-sm text-[#F5D5E0] outline-none">
          <option value="created">Newest first</option><option value="due">Due date</option>
        </select>
        <button type="button" onClick={clearFilters} className="h-10 rounded-xl px-3 text-sm font-semibold text-[#F5D5E0]/70 hover:bg-[#7B337E] hover:text-[#F5D5E0]">Clear</button>
      </section>

      {error && <div role="alert" className="mt-4 rounded-xl border border-[#F5D5E0]/20 bg-[#420D4B] px-4 py-3 text-sm text-[#F5D5E0]">{error}</div>}

      {viewMode === 'all' && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-[#F5D5E0]/10 bg-[#420D4B]/95">
          <div className="hidden grid-cols-[minmax(240px,1fr)_150px_130px_150px_110px_48px] border-b border-[#F5D5E0]/10 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5D5E0]/60 lg:grid">
            <span>Task</span><span>Status</span><span>Priority</span><span>Due date</span><span>Created</span><span />
          </div>
          {loading ? (
            <div className="space-y-2 p-4">{[1,2,3,4].map((item) => <div key={item} className="skeleton h-16 rounded-xl" />)}</div>
          ) : visible.length === 0 ? (
            <div className="px-5 py-16 text-center"><p className="text-sm font-medium text-[#F5D5E0]">No tasks match these filters.</p><button type="button" onClick={clearFilters} className="mt-3 text-sm font-semibold text-[#6667AB]">Clear filters</button></div>
          ) : (
            <div className="divide-y divide-[#F5D5E0]/10">
              {visible.map((task) => (
                <article key={task.id} className="grid gap-3 px-5 py-4 transition hover:bg-[#7B337E]/55 lg:grid-cols-[minmax(240px,1fr)_150px_130px_150px_110px_48px] lg:items-center">
                  <button type="button" onClick={() => setDetails(task)} className="min-w-0 text-left">
                    <p className="truncate text-sm font-semibold text-[#F5D5E0]">{task.title}</p>
                    <p className="mt-1 line-clamp-1 text-xs text-[#F5D5E0]/60">{task.description || 'No description'}</p>
                  </button>
                  <span className="w-fit rounded-full bg-[#210635] px-2.5 py-1 text-[11px] font-semibold text-[#F5D5E0]">{task.status.replace('_', ' ')}</span>
                  <span className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${task.priority === 'high' ? 'bg-[#420D4B] text-[#F5D5E0]' : task.priority === 'medium' ? 'bg-[#6667AB] text-[#210635]' : 'bg-[#7B337E] text-[#F5D5E0]'}`}>{task.priority}</span>
                  <span className="text-xs text-[#F5D5E0]/70">{task.due_date ? new Date(`${task.due_date}T12:00:00`).toLocaleDateString() : 'No date'}</span>
                  <span className="text-xs text-[#F5D5E0]/60">{new Date(task.created_at).toLocaleDateString()}</span>
                  <div className="flex justify-end gap-1">
                    <button type="button" onClick={() => openEdit(task)} className="grid h-9 w-9 place-items-center rounded-lg text-[#F5D5E0]/70 hover:bg-[#210635] hover:text-[#F5D5E0]" aria-label={`Edit ${task.title}`} title="Edit task">
                      <Icon name="edit" className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => setDeleting(task)} className="grid h-9 w-9 place-items-center rounded-lg text-[#F5D5E0]/70 hover:bg-[#7B337E] hover:text-[#F5D5E0]" aria-label={`Delete ${task.title}`} title="Delete task">
                      <Icon name="trash" className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {viewMode === 'board' && (loading ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">{[1,2,3].map((column) => <div key={column} className="space-y-3 rounded-2xl border border-[#F5D5E0]/10 bg-[#420D4B]/95 p-3"><div className="skeleton h-8 rounded-lg" /><div className="skeleton h-32 rounded-xl" /></div>)}</div>
      ) : (
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          {columns.map((column) => {
            const columnTasks = visible.filter((task) => task.status === column.status)
            return (
              <div
                key={column.status}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => { event.preventDefault(); if (dragging) void moveTask(dragging, column.status); setDragging(null) }}
                className={`min-h-[420px] rounded-2xl border p-3 transition ${dragging ? 'border-[#6667AB] bg-[#420D4B]/70' : 'border-[#F5D5E0]/10 bg-[#420D4B]/80'}`}
              >
                <div className="flex h-11 items-center justify-between px-1">
                  <div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${column.status === 'todo' ? 'bg-[#F5D5E0]' : column.status === 'in_progress' ? 'bg-[#6667AB]' : 'bg-[#7B337E]'}`} /><h2 className="font-medium text-[#F5D5E0]">{column.title}</h2><span className="rounded-full bg-[#210635] px-2 py-0.5 text-xs font-semibold text-[#F5D5E0]">{columnTasks.length}</span></div>
                  <button type="button" onClick={() => openCreate(column.status)} className="grid h-8 w-8 place-items-center rounded-lg text-[#F5D5E0]/70 hover:bg-[#7B337E] hover:text-[#F5D5E0]" aria-label={`Add task to ${column.title}`}><Icon name="plus" className="h-4 w-4" /></button>
                </div>
                <div className="space-y-3">
                  {columnTasks.map((task) => (
                    <article
                      key={task.id}
                      draggable
                      onDragStart={(event) => { setDragging(task.id); event.dataTransfer.effectAllowed = 'move' }}
                      onDragEnd={() => setDragging(null)}
                      onClick={() => setDetails(task)}
                      className={`task-card cursor-pointer rounded-xl border border-[#F5D5E0]/10 bg-[#420D4B] p-4 ${dragging === task.id ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0"><p className="text-sm font-semibold leading-5 text-[#F5D5E0]">{task.title}</p>{task.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#F5D5E0]/60">{task.description}</p>}</div>
                        <div className="flex shrink-0 gap-1">
                          <button type="button" onClick={(event) => { event.stopPropagation(); openEdit(task) }} className="grid h-8 w-8 place-items-center rounded-lg text-[#F5D5E0]/60 hover:bg-[#210635] hover:text-[#F5D5E0]" aria-label={`Edit ${task.title}`} title="Edit task">
                            <Icon name="edit" className="h-4 w-4" />
                          </button>
                          <button type="button" onClick={(event) => { event.stopPropagation(); setDeleting(task) }} className="grid h-8 w-8 place-items-center rounded-lg text-[#F5D5E0]/60 hover:bg-[#7B337E] hover:text-[#F5D5E0]" aria-label={`Delete ${task.title}`} title="Delete task">
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {task.category && <span className="rounded-full bg-[#7B337E] px-2 py-1 text-[11px] font-medium text-[#F5D5E0]">{task.category}</span>}
                        <span className={`rounded-full px-2 py-1 text-[11px] font-semibold capitalize ${task.priority === 'high' ? 'bg-[#420D4B] text-[#F5D5E0]' : task.priority === 'medium' ? 'bg-[#6667AB] text-[#210635]' : 'bg-[#7B337E] text-[#F5D5E0]'}`}>{task.priority}</span>
                        {task.due_date && <span className={`ml-auto text-[11px] ${isOverdue(task) ? 'font-semibold text-[#F5D5E0]' : 'text-[#F5D5E0]/60'}`}>{isOverdue(task) ? 'Overdue · ' : ''}{new Date(`${task.due_date}T12:00:00`).toLocaleDateString()}</span>}
                      </div>
                    </article>
                  ))}
                  {columnTasks.length === 0 && <button type="button" onClick={() => openCreate(column.status)} className="w-full rounded-xl border border-dashed border-[#F5D5E0]/20 py-8 text-sm text-[#F5D5E0]/60 hover:border-[#6667AB] hover:text-[#F5D5E0]">Add a task</button>}
                </div>
              </div>
            )
          })}
        </section>
      ))}

      <TaskModal open={modalOpen} task={editing} initialStatus={modalStatus} onClose={() => setModalOpen(false)} onSave={saveTask} />
      <Modal open={Boolean(details)} title="Task details" onClose={() => setDetails(null)}>
        {details && (
          <div className="p-5 sm:p-6">
            <h3 className="text-xl font-medium text-[#F5D5E0]">{details.title}</h3>
            {details.description ? <p className="mt-3 text-sm leading-6 text-[#F5D5E0]/70">{details.description}</p> : <p className="mt-3 text-sm italic text-[#F5D5E0]/50">No description</p>}
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-[#210635] p-3"><p className="text-xs text-[#F5D5E0]/60">Status</p><p className="mt-1 font-semibold capitalize">{details.status.replace('_', ' ')}</p></div>
              <div className="rounded-xl bg-[#210635] p-3"><p className="text-xs text-[#F5D5E0]/60">Priority</p><p className="mt-1 font-semibold capitalize">{details.priority}</p></div>
              <div className="rounded-xl bg-[#210635] p-3"><p className="text-xs text-[#F5D5E0]/60">Due date</p><p className="mt-1 font-semibold">{details.due_date ? new Date(`${details.due_date}T12:00:00`).toLocaleDateString() : 'No date'}</p></div>
              <div className="rounded-xl bg-[#210635] p-3"><p className="text-xs text-[#F5D5E0]/60">Created</p><p className="mt-1 font-semibold">{new Date(details.created_at).toLocaleDateString()}</p></div>
            </div>
            <div className="mt-6 flex justify-between">
              <button type="button" onClick={() => setDeleting(details)} className="flex items-center gap-2 rounded-xl border border-[#7B337E] px-3 py-2.5 text-sm font-semibold text-[#F5D5E0] hover:bg-[#7B337E]"><Icon name="trash" className="h-4 w-4" />Delete</button>
              <button type="button" onClick={() => openEdit(details)} className="rounded-xl bg-[#6667AB] px-4 py-2.5 text-sm font-semibold text-[#210635]">Edit task</button>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={Boolean(deleting)} title="Delete task?" description="This action cannot be undone." onCancel={() => setDeleting(null)} onConfirm={() => void confirmDelete()} busy={deleteBusy} />
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
