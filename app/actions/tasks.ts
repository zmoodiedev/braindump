'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import {
  completeTask,
  toggleToday,
  deleteTask,
  createTask,
  updateTask,
  snoozeTask,
  createManyTasks,
} from '@/lib/db/tasks'
import { getOrCreateProject } from '@/lib/db/projects'
import type { TaskPriority, TaskStatus } from '@/lib/supabase/types'
import type { ParsedTask } from '@/lib/types'

function revalidateTaskPaths() {
  revalidatePath('/today')
  revalidatePath('/all')
}

export async function completeTaskAction(id: string) {
  await completeTask(id)
  revalidateTaskPaths()
}

export async function toggleTodayAction(id: string, isToday: boolean) {
  await toggleToday(id, isToday)
  revalidateTaskPaths()
}

export async function deleteTaskAction(id: string) {
  await deleteTask(id)
  revalidateTaskPaths()
}

export async function snoozeTaskAction(id: string) {
  await snoozeTask(id)
  revalidateTaskPaths()
}

export async function updateTaskTitleAction(id: string, title: string) {
  if (!title.trim()) return
  await updateTask(id, { title: title.trim() })
  revalidateTaskPaths()
}

export async function createQuickTaskAction(formData: FormData) {
  const title = formData.get('title') as string
  const projectName = formData.get('project') as string | null
  const priority = ((formData.get('priority') as string) || 'medium') as TaskPriority
  const pinToToday = formData.get('is_today') === 'true'

  if (!title?.trim()) return

  let project_id: string | null = null
  if (projectName?.trim()) {
    const project = await getOrCreateProject(projectName.trim())
    project_id = project.id
  }

  await createTask({
    title: title.trim(),
    priority,
    project_id,
    is_today: pinToToday,
  })

  revalidateTaskPaths()
}

export async function confirmParsedTasksAction(tasks: ParsedTask[]) {
  if (!tasks.length) return

  // Resolve all unique project names to IDs (batch to avoid duplicate creates)
  const projectNames = [...new Set(tasks.map((t) => t.project).filter(Boolean))]
  const projectMap = new Map<string, string>()

  for (const name of projectNames) {
    if (name && name !== 'Inbox') {
      const project = await getOrCreateProject(name)
      projectMap.set(name, project.id)
    }
  }

  const taskRows = tasks.map((t) => ({
    title: t.title,
    notes: t.notes ?? undefined,
    project_id: t.project && t.project !== 'Inbox' ? (projectMap.get(t.project) ?? null) : null,
    priority: t.priority as TaskPriority,
    estimated_mins: t.estimated_mins || undefined,
    status: t.status as TaskStatus,
    waiting_on: t.waiting_on ?? undefined,
    due_date: t.due_date ?? undefined,
    is_today: false,
  }))

  await createManyTasks(taskRows)
  revalidateTaskPaths()
  redirect('/today')
}
