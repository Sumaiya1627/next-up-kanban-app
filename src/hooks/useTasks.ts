import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthContext'
import type { Task, TaskInput } from '../types/task'

export function useTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!user) return
    setLoading(true)
    setError('')
    const { data, error: requestError } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (requestError) setError(requestError.message)
    else setTasks((data ?? []) as Task[])
    setLoading(false)
  }, [user])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (!user) return
    const channel = supabase
      .channel(`tasks-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${user.id}` }, () => {
        void refresh()
      })
      .subscribe()
    return () => {
      void supabase.removeChannel(channel)
    }
  }, [refresh, user])

  const createTask = useCallback(async (input: TaskInput) => {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    if (sessionError) throw sessionError
    if (!session?.user) throw new Error('No authenticated Supabase session is available. Sign in again and retry.')
    if (!user || session.user.id !== user.id) {
      throw new Error('The active Supabase session does not match the signed-in user. Refresh and sign in again.')
    }

    const payload = {
      user_id: session.user.id,
      title: input.title.trim(),
      description: input.description.trim() || null,
      status: input.status,
      priority: input.priority,
      due_date: input.due_date || null,
      category: input.category.trim() || null,
    }

    console.debug('[tasks] Inserting task', {
      sessionExists: true,
      userId: payload.user_id,
      userIdMatchesAuthContext: payload.user_id === user.id,
      columns: Object.keys(payload),
      status: payload.status,
      priority: payload.priority,
    })

    const insertTask = () => supabase
      .from('tasks')
      .insert(payload)
      .select('*')
      .single()

    let result = await insertTask()
    if (result.error && /jwt expired/i.test(result.error.message)) {
      console.warn('[tasks] Supabase rejected an expired JWT; refreshing the session and retrying once.')
      const { data: refreshedData, error: refreshError } = await supabase.auth.refreshSession()
      if (refreshError) {
        console.error('[tasks] Could not refresh the expired session', {
          message: refreshError.message,
          code: refreshError.code,
        })
        throw refreshError
      }
      if (!refreshedData.session?.user) {
        throw new Error('Your session expired and could not be refreshed. Sign in again before creating a task.')
      }
      if (refreshedData.session.user.id !== payload.user_id) {
        throw new Error('The active user changed while refreshing the session. Sign in again before creating a task.')
      }
      result = await insertTask()
    }

    const { data, error: requestError } = result
    if (requestError) {
      console.error('[tasks] Supabase task insert failed', {
        message: requestError.message,
        code: requestError.code,
        details: requestError.details,
        hint: requestError.hint,
      })
      throw requestError
    }
    setTasks((current) => [data as Task, ...current])
    return data as Task
  }, [user])

  const updateTask = useCallback(async (id: string, updates: Partial<TaskInput>) => {
    if (!user) throw new Error('You must be signed in.')
    const payload: Record<string, unknown> = {}
    if (updates.title !== undefined) payload.title = updates.title.trim()
    if (updates.description !== undefined) payload.description = updates.description.trim() || null
    if (updates.status !== undefined) payload.status = updates.status
    if (updates.priority !== undefined) payload.priority = updates.priority
    if (updates.due_date !== undefined) payload.due_date = updates.due_date || null
    if (updates.category !== undefined) payload.category = updates.category.trim() || null
    payload.updated_at = new Date().toISOString()

    const { data, error: requestError } = await supabase
      .from('tasks')
      .update(payload)
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')
      .single()
    if (requestError) throw requestError
    setTasks((current) => current.map((task) => task.id === id ? data as Task : task))
  }, [user])

  const deleteTask = useCallback(async (id: string) => {
    if (!user) throw new Error('You must be signed in.')
    const { error: requestError } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    if (requestError) throw requestError
    setTasks((current) => current.filter((task) => task.id !== id))
  }, [user])

  return { tasks, loading, error, refresh, createTask, updateTask, deleteTask }
}
