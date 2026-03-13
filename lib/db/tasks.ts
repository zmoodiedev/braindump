import { createClient } from '@/lib/supabase/server'
import type { Task, TaskInsert, TaskUpdate, TaskWithProject } from '@/lib/supabase/types'

// Callers never supply user_id — it's always pulled from the auth session
type TaskCreate = Omit<TaskInsert, 'user_id'>

// Priority sort order — Supabase can't sort enum semantically
const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 }

function sortByPriority<T extends { priority: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1)
  )
}

// ─── Read ────────────────────────────────────────────────────────────────────

/** Count of tasks completed since midnight today */
export async function getCompletedTodayCount(): Promise<number> {
  const supabase = await createClient()
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)

  const { count, error } = await supabase
    .from('tasks')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'done')
    .gte('updated_at', todayStart.toISOString())

  if (error) throw error
  return count ?? 0
}

/** Tasks pinned to Today, excluding completed ones */
export async function getTodayTasks(): Promise<TaskWithProject[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tasks')
    .select('*, project:projects(id, name, color, emoji)')
    .eq('is_today', true)
    .neq('status', 'done')
    .order('created_at', { ascending: true })

  if (error) throw error
  return sortByPriority((data ?? []) as TaskWithProject[])
}

/** All tasks with their project, grouped by status and sorted by priority */
export async function getAllTasks(): Promise<TaskWithProject[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tasks')
    .select('*, project:projects(id, name, color, emoji)')
    .order('created_at', { ascending: false })

  if (error) throw error
  return sortByPriority((data ?? []) as TaskWithProject[])
}

/** Tasks not touched in 7+ days that aren't done */
export async function getStaleTasks(): Promise<TaskWithProject[]> {
  const supabase = await createClient()
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('tasks')
    .select('*, project:projects(id, name, color, emoji)')
    .neq('status', 'done')
    .lt('updated_at', sevenDaysAgo)
    .order('updated_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as TaskWithProject[]
}

/** Single task by ID */
export async function getTaskById(id: string): Promise<TaskWithProject | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tasks')
    .select('*, project:projects(id, name, color, emoji)')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // not found
    throw error
  }
  return data as TaskWithProject
}

// ─── Write ───────────────────────────────────────────────────────────────────

export async function createTask(taskData: TaskCreate): Promise<Task> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('tasks')
    .insert({ ...taskData, user_id: user.id })
    .select()
    .single()

  if (error) throw error
  return data as Task
}

/** Batch insert — used after AI parse confirmation */
export async function createManyTasks(tasks: TaskCreate[]): Promise<Task[]> {
  if (tasks.length === 0) return []

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const rows = tasks.map((t) => ({ ...t, user_id: user.id }))

  const { data, error } = await supabase
    .from('tasks')
    .insert(rows)
    .select()

  if (error) throw error
  return (data ?? []) as Task[]
}

export async function updateTask(id: string, updates: TaskUpdate): Promise<Task> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Task
}

export async function deleteTask(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

/** Mark task complete */
export async function completeTask(id: string): Promise<Task> {
  return updateTask(id, { status: 'done' })
}

/** Toggle the is_today pin */
export async function toggleToday(id: string, isToday: boolean): Promise<Task> {
  return updateTask(id, { is_today: isToday })
}

/**
 * Snooze: touching last_surfaced triggers the updated_at trigger,
 * resetting the staleness clock for ~7 days.
 */
export async function snoozeTask(id: string): Promise<Task> {
  return updateTask(id, { last_surfaced: new Date().toISOString() })
}
