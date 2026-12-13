export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export type Task = {
  id: string
  user_id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  category: string | null
  created_at: string
  updated_at: string
}

export type TaskInput = {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  due_date: string
  category: string
}
