import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useTasks } from '../hooks/useTasks'
import { Icon } from '../components/Icon'
import { TaskModal } from '../components/TaskModal'
import { Toast } from '../components/Toast'
import type { Task, TaskInput } from '../types/task'

function isOverdue(task: Task) {
  return task.status !== 'done' && Boolean(task.due_date) && new Date(`${task.due_date}T23:59:59`) < new Date()
}

function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (value === 0) { setShown(0); return }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) { setShown(value); return }
    let frame = 0
    const started = performance.now()
    const animate = (now: number) => {
      const progress = Math.min((now - started) / 350, 1)
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <>{shown}</>
}

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const { tasks, loading, error, createTask } = useTasks()
  const [createOpen, setCreateOpen] = useState(false)
  const [toast, setToast] = useState('')

  const name = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'there'
  const total = tasks.length
  const completed = tasks.filter((task) => task.status === 'done').length
  const inProgress = tasks.filter((task) => task.status === 'in_progress').length
  const overdue = tasks.filter(isOverdue).length
  const completion = total ? Math.round((completed / total) * 100) : 0
  const upcoming = [...tasks]
    .filter((task) => task.status !== 'done' && task.due_date)
    .sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)))
    .slice(0, 5)

  async function handleCreate(input: TaskInput) {
    await createTask(input)
    setToast('Task created')
  }

  const cards = [
    { label: 'Total tasks', value: total, icon: 'grid', surface: 'bg-[#E9E8F8]' },
    { label: 'Completed', value: completed, icon: 'check', surface: 'bg-[#8DB9F0]/25' },
    { label: 'In progress', value: inProgress, icon: 'clock', surface: 'bg-[#F5B69E]/25' },
    { label: 'Overdue', value: overdue, icon: 'calendar', surface: 'bg-[#F5B69E]/40' },
  ]

  return (
    <div className="page-enter space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Good day, {String(name)}</h1>
          <p className="mt-2 text-sm text-slate-500">Here&apos;s what deserves your attention today.</p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#8DB9F0] px-4 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:brightness-[0.98]">
          <Icon name="plus" /> Create task
        </button>
      </section>

      {error && <div role="alert" className="rounded-xl border border-[#F5B69E] bg-white px-4 py-3 text-sm text-slate-700">{error}</div>}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {cards.map((card) => (
          <article key={card.label} className="card-enter rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-5">
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${card.surface}`}>
              <Icon name={card.icon} className="h-5 w-5 text-slate-700" />
            </div>
            <p className="mt-5 text-3xl font-semibold tracking-tight text-slate-900">{loading ? '—' : <CountUp value={card.value} />}</p>
            <p className="mt-1 text-sm font-medium text-slate-500">{card.label}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-6">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium text-slate-500">Productivity overview</p><h2 className="mt-1 text-xl font-semibold text-slate-900">{completion}% complete</h2></div>
            <div className="grid h-12 w-12 place-items-center rounded-full" style={{ background: `conic-gradient(#8DB9F0 ${completion}%, #E9E8F8 ${completion}% 100%)` }}>
              <div className="h-9 w-9 rounded-full bg-white" />
            </div>
          </div>
          <div className="mt-7 h-3 overflow-hidden rounded-full bg-[#E9E8F8]">
            <div className="progress-enter h-full rounded-full bg-[#8DB9F0]" style={{ width: `${completion}%` }} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#E9E8F8]/60 p-4"><p className="text-sm text-slate-500">Completed</p><p className="mt-1 text-xl font-semibold">{completed}</p></div>
            <div className="rounded-xl bg-[#F5B69E]/20 p-4"><p className="text-sm text-slate-500">Pending</p><p className="mt-1 text-xl font-semibold">{total - completed}</p></div>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Upcoming</h2>
            <Link to="/tasks" className="text-sm font-semibold text-slate-500 hover:text-slate-900">View all</Link>
          </div>
          {loading ? (
            <div className="mt-4 space-y-3">{[1,2,3].map((item) => <div key={item} className="skeleton h-14 rounded-xl" />)}</div>
          ) : upcoming.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-200 py-8 text-center"><p className="text-sm font-medium text-slate-700">No upcoming deadlines</p><p className="mt-1 text-xs text-slate-400">You&apos;re all caught up.</p></div>
          ) : (
            <div className="mt-4 space-y-2">
              {upcoming.map((task) => (
                <Link key={task.id} to="/tasks" className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-[#E9E8F8]/60">
                  <span className={`h-9 w-1 rounded-full ${task.priority === 'high' ? 'bg-[#F5B69E]' : task.priority === 'medium' ? 'bg-[#8DB9F0]' : 'bg-slate-300'}`} />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{task.title}</p><p className={`mt-0.5 text-xs ${isOverdue(task) ? 'font-semibold text-red-600' : 'text-slate-400'}`}>{isOverdue(task) ? 'Overdue · ' : ''}{new Date(`${task.due_date}T12:00:00`).toLocaleDateString()}</p></div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-medium capitalize text-slate-500">{task.priority}</span>
                </Link>
              ))}
            </div>
          )}
        </article>
      </section>

      <TaskModal open={createOpen} onClose={() => setCreateOpen(false)} onSave={handleCreate} />
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  )
}
