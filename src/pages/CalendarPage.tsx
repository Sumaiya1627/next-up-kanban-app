import { useMemo, useState } from 'react'
import { useTasks } from '../hooks/useTasks'
import { Modal } from '../components/Modal'
import { Icon } from '../components/Icon'
import type { Task } from '../types/task'

export default function CalendarPage() {
  const { tasks, loading, error } = useTasks()
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selected, setSelected] = useState<Task | null>(null)

  const cells = useMemo(() => {
    const year = month.getFullYear()
    const monthIndex = month.getMonth()
    const first = new Date(year, monthIndex, 1)
    const start = new Date(year, monthIndex, 1 - first.getDay())
    return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index))
  }, [month])

  function changeMonth(amount: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1))
  }

  return (
    <div className="page-enter">
      <section className="flex items-end justify-between gap-4"><div><h1 className="text-3xl font-semibold tracking-tight text-slate-900">Calendar</h1><p className="mt-2 text-sm text-slate-500">Deadlines and due dates at a glance.</p></div></section>
      {error && <div role="alert" className="mt-5 rounded-xl border border-[#F5B69E] bg-white px-4 py-3 text-sm">{error}</div>}
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-100 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
          <h2 className="text-lg font-semibold text-slate-900">{month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h2>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))} className="hidden h-9 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 sm:block">Today</button>
            <button type="button" onClick={() => changeMonth(-1)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600" aria-label="Previous month"><Icon name="arrow" className="h-4 w-4 rotate-180" /></button>
            <button type="button" onClick={() => changeMonth(1)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600" aria-label="Next month"><Icon name="arrow" className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="grid grid-cols-7 border-b border-slate-100 bg-[#E9E8F8]/30">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((day) => <div key={day} className="py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400">{day}</div>)}
        </div>
        {loading ? (
          <div className="grid h-[420px] place-items-center text-sm text-slate-400">Loading calendar...</div>
        ) : (
          <div className="grid grid-cols-7">
            {cells.map((date) => {
              const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
              const dayTasks = tasks.filter((task) => task.due_date === key)
              const today = key === `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`
              return (
                <div key={key} className={`min-h-[92px] border-b border-r border-slate-100 p-1.5 sm:min-h-[120px] sm:p-2 ${date.getMonth() !== month.getMonth() ? 'bg-slate-50/50 text-slate-300' : ''}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${today ? 'bg-[#8DB9F0] font-bold text-slate-900' : 'text-slate-500'}`}>{date.getDate()}</span>
                  <div className="mt-1 space-y-1">
                    {dayTasks.slice(0, 3).map((task) => (
                      <button type="button" key={task.id} onClick={() => setSelected(task)} className={`block w-full truncate rounded-md px-1.5 py-1 text-left text-[10px] font-semibold sm:text-xs ${task.priority === 'high' ? 'bg-[#F5B69E]/45 text-slate-800' : 'bg-[#8DB9F0]/30 text-slate-700'}`}>
                        {task.title}
                      </button>
                    ))}
                    {dayTasks.length > 3 && <p className="text-[10px] text-slate-400">+{dayTasks.length - 3} more</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
      <Modal open={Boolean(selected)} title="Task details" onClose={() => setSelected(null)}>
        {selected && <div className="p-5 sm:p-6"><h3 className="text-lg font-semibold">{selected.title}</h3>{selected.description && <p className="mt-2 text-sm leading-6 text-slate-600">{selected.description}</p>}<div className="mt-5 flex gap-2"><span className="rounded-full bg-[#E9E8F8] px-3 py-1 text-xs font-semibold capitalize">{selected.status.replace('_', ' ')}</span><span className="rounded-full bg-[#F5B69E]/30 px-3 py-1 text-xs font-semibold capitalize">{selected.priority}</span></div></div>}
      </Modal>
    </div>
  )
}
