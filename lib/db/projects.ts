import { createClient } from '@/lib/supabase/server'
import type { Project, ProjectInsert, ProjectUpdate } from '@/lib/supabase/types'

type ProjectCreate = Omit<ProjectInsert, 'user_id'>

/** Rotating palette for auto-assigning colors to new projects */
const PROJECT_COLOR_PALETTE = [
  '#7c6dfa', // accent purple
  '#60a5fa', // blue
  '#4ade80', // green
  '#f59e0b', // amber
  '#f87171', // red
  '#c084fc', // violet
  '#fb923c', // orange
  '#34d399', // emerald
  '#a78bfa', // lavender
  '#38bdf8', // sky
]

function pickColor(existingColors: string[]): string {
  const unused = PROJECT_COLOR_PALETTE.filter((c) => !existingColors.includes(c))
  if (unused.length > 0) return unused[0]
  // All colors used — cycle back
  return PROJECT_COLOR_PALETTE[existingColors.length % PROJECT_COLOR_PALETTE.length]
}

// ─── Read ────────────────────────────────────────────────────────────────────

export async function getUserProjects(): Promise<Project[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('name', { ascending: true })

  if (error) throw error
  return (data ?? []) as Project[]
}

// ─── Write ───────────────────────────────────────────────────────────────────

export async function createProject(projectData: ProjectCreate): Promise<Project> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('projects')
    .insert({ ...projectData, user_id: user.id })
    .select()
    .single()

  if (error) throw error
  return data as Project
}

export async function updateProject(id: string, updates: ProjectUpdate): Promise<Project> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Project
}

/**
 * Find a project by name (case-insensitive) or create it.
 * Used by the AI parse flow to resolve project names from Claude's output.
 */
export async function getOrCreateProject(name: string, color?: string): Promise<Project> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  // Try to find existing project (case-insensitive)
  const { data: existing } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user.id)
    .ilike('name', name.trim())
    .maybeSingle()

  if (existing) return existing as Project

  // Pick a color if none provided
  const { data: allProjects } = await supabase
    .from('projects')
    .select('color')
    .eq('user_id', user.id)

  const existingColors = (allProjects ?? []).map((p: { color: string | null }) => p.color ?? '')
  const assignedColor = color ?? pickColor(existingColors)

  const { data: created, error } = await supabase
    .from('projects')
    .insert({ name: name.trim(), color: assignedColor, user_id: user.id })
    .select()
    .single()

  if (error) throw error
  return created as Project
}
