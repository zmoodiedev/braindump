'use client'

import { useState, useMemo } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import TaskCard from './TaskCard'
import QuickAddTask from './QuickAddTask'
import type { TaskWithProject } from '@/lib/supabase/types'

type Filter = 'active' | 'todo' | 'waiting' | 'someday' | 'done'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'active',  label: 'Active'  },
  { id: 'todo',    label: 'To Do'   },
  { id: 'waiting', label: 'Waiting' },
  { id: 'someday', label: 'Someday' },
  { id: 'done',    label: 'Done'    },
]

const SEVEN_DAYS_AGO = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

function isTaskStale(task: TaskWithProject) {
  return task.status !== 'done' && new Date(task.updated_at) < SEVEN_DAYS_AGO
}

export default function AllView({ initialTasks }: { initialTasks: TaskWithProject[] }) {
  const [filter, setFilter]           = useState<Filter>('active')
  const [doneExpanded, setDoneExpanded] = useState(false)

  const staleIds = useMemo(
    () => new Set(initialTasks.filter(isTaskStale).map((t) => t.id)),
    [initialTasks]
  )

  const activeTasks = useMemo(
    () => initialTasks.filter((t) => t.status !== 'done'),
    [initialTasks]
  )

  const doneTasks = useMemo(
    () => initialTasks.filter((t) => t.status === 'done'),
    [initialTasks]
  )

  const filtered = useMemo(() => {
    if (filter === 'active') return activeTasks
    if (filter === 'done')   return doneTasks
    return initialTasks.filter((t) => t.status === filter)
  }, [initialTasks, activeTasks, doneTasks, filter])

  // Group by project
  const grouped = useMemo(() => {
    const map = new Map<string, { label: string; color: string; tasks: TaskWithProject[] }>()
    for (const task of filtered) {
      const key   = task.project_id ?? '__none__'
      const label = task.project?.name ?? 'No Project'
      const color = task.project?.color ?? 'var(--color-text-tertiary)'
      if (!map.has(key)) map.set(key, { label, color, tasks: [] })
      map.get(key)!.tasks.push(task)
    }
    const entries = [...map.entries()]
    return [
      ...entries.filter(([k]) => k !== '__none__'),
      ...entries.filter(([k]) => k === '__none__'),
    ]
  }, [filtered])

  return (
    <>
      {/* Filter bar */}
      <div
        style={{
          display: 'flex',
          gap: '6px',
          marginBottom: '24px',
          overflowX: 'auto',
          paddingBottom: '2px',
          scrollbarWidth: 'none',
        }}
      >
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid',
              borderColor: filter === id ? 'var(--color-accent)' : 'var(--color-border)',
              background: filter === id ? 'var(--color-accent-glow)' : 'transparent',
              color: filter === id ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all var(--duration-fast) ease',
              fontFamily: 'var(--font-body)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Task groups */}
      {grouped.length === 0 ? (
        <EmptyAll filter={filter} />
      ) : (
        grouped.map(([key, group]) => (
          <section key={key} style={{ marginBottom: '28px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                marginBottom: '10px',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: group.color,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'var(--color-text-tertiary)',
                }}
              >
                {group.label}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', opacity: 0.6 }}>
                {group.tasks.length}
              </span>
            </div>

            {group.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                isStale={staleIds.has(task.id)}
              />
            ))}
          </section>
        ))
      )}

      {/* Completed tasks collapsible (shown in active filter) */}
      {filter === 'active' && doneTasks.length > 0 && (
        <div style={{ marginTop: '8px', marginBottom: '16px' }}>
          <button
            onClick={() => setDoneExpanded((v) => !v)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 0',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-tertiary)',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}
          >
            {doneExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
            {doneTasks.length} completed
          </button>

          {doneExpanded && (
            <div style={{ marginTop: '8px', opacity: 0.65 }}>
              {doneTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick add */}
      {filter !== 'done' && (
        <div style={{ marginTop: '4px' }}>
          <QuickAddTask pinToToday={false} />
        </div>
      )}
    </>
  )
}

function EmptyAll({ filter }: { filter: Filter }) {
  const messages: Record<Filter, { emoji: string; text: string }> = {
    active:  { emoji: '✨', text: 'Clean slate. Your brain will fill this up soon enough.' },
    todo:    { emoji: '📋', text: 'Nothing to do. Enjoy it while it lasts.' },
    waiting: { emoji: '☕', text: 'No tasks waiting on anyone right now.' },
    someday: { emoji: '🌈', text: 'No someday/maybe items. Very decisive of you.' },
    done:    { emoji: '🎉', text: "Nothing completed yet — but you're just getting started." },
  }
  const { emoji, text } = messages[filter]
  return (
    <div
      style={{
        padding: '40px 20px',
        textAlign: 'center',
        borderRadius: '16px',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      <div style={{ fontSize: '40px', marginBottom: '12px' }}>{emoji}</div>
      <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
        {text}
      </p>
    </div>
  )
}
