import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { TaskWithProject } from '@/lib/supabase/types'

export const maxDuration = 30

const anthropic = new Anthropic()

const SYSTEM_PROMPT = `You are helping an ADHD user decide what to focus on today. Given a list of their pending tasks, pick 3–5 that they should tackle today.

Prioritise:
- High priority tasks
- Tasks with due dates that are close
- A mix: at least one quick win (≤30 min) alongside deeper work
- Tasks that have been sitting untouched for a long time (stale)

Avoid picking too many long tasks — ADHD brains need visible wins.

Return ONLY a JSON array of task IDs (strings). No explanation, no markdown. Example: ["id1","id2","id3"]`

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Fetch active non-today tasks with project info
    const { data, error } = await supabase
      .from('tasks')
      .select('*, project:projects(id, name, color, emoji)')
      .eq('user_id', user.id)
      .eq('is_today', false)
      .neq('status', 'done')
      .order('priority', { ascending: true })
      .limit(50)

    if (error) throw error
    const candidates = (data ?? []) as TaskWithProject[]

    if (candidates.length < 2) {
      return NextResponse.json({ suggestions: [] })
    }

    // Build a compact task list for Claude
    const taskList = candidates.map((t) => ({
      id:             t.id,
      title:          t.title,
      priority:       t.priority,
      status:         t.status,
      project:        t.project?.name ?? 'Inbox',
      estimated_mins: t.estimated_mins,
      due_date:       t.due_date,
      last_updated:   t.updated_at,
    }))

    const stream = anthropic.messages.stream({
      model:      'claude-opus-4-6',
      max_tokens: 512,
      thinking:   { type: 'adaptive' },
      system:     SYSTEM_PROMPT,
      messages:   [{ role: 'user', content: JSON.stringify(taskList) }],
    })

    const message = await stream.finalMessage()

    const textBlock = message.content.find((b) => b.type === 'text')
    if (!textBlock || textBlock.type !== 'text') {
      return NextResponse.json({ suggestions: [] })
    }

    let raw = textBlock.text.trim()
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()

    const ids = JSON.parse(raw) as string[]
    if (!Array.isArray(ids)) return NextResponse.json({ suggestions: [] })

    // Return the full task objects in suggested order
    const suggestions = ids
      .map((id) => candidates.find((t) => t.id === id))
      .filter((t): t is TaskWithProject => !!t)
      .slice(0, 5)

    return NextResponse.json({ suggestions })
  } catch (err) {
    console.error('[suggest-today]', err)
    return NextResponse.json({ error: 'Failed to get suggestions' }, { status: 500 })
  }
}
