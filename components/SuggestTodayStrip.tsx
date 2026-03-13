'use client'

import { useState } from 'react'
import { Sparkles, Plus, Check, Loader2 } from 'lucide-react'
import { toggleTodayAction } from '@/app/actions/tasks'
import type { TaskWithProject } from '@/lib/supabase/types'

type SuggestionState = 'idle' | 'loading' | 'loaded' | 'empty' | 'error'

const PRIORITY_COLOR: Record<string, string> = {
  high:   'var(--color-priority-high)',
  medium: 'var(--color-priority-medium)',
  low:    'var(--color-priority-low)',
}

function formatTime(mins: number | null) {
  if (!mins) return null
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

export default function SuggestTodayStrip() {
  const [state, setState]           = useState<SuggestionState>('idle')
  const [suggestions, setSuggestions] = useState<TaskWithProject[]>([])
  const [addedIds, setAddedIds]     = useState<Set<string>>(new Set())
  const [addingId, setAddingId]     = useState<string | null>(null)

  async function loadSuggestions() {
    setState('loading')
    try {
      const res  = await fetch('/api/suggest-today')
      const data = await res.json() as { suggestions?: TaskWithProject[]; error?: string }

      if (!res.ok || data.error) throw new Error(data.error)
      if (!data.suggestions?.length) { setState('empty'); return }

      setSuggestions(data.suggestions)
      setState('loaded')
    } catch {
      setState('error')
    }
  }

  async function handleAdd(task: TaskWithProject) {
    setAddingId(task.id)
    await toggleTodayAction(task.id, true)
    setAddedIds((prev) => new Set(prev).add(task.id))
    setAddingId(null)
  }

  // ── Idle ──────────────────────────────────────────────────────────────────
  if (state === 'idle') {
    return (
      <button
        onClick={loadSuggestions}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
          background: 'var(--color-accent-glow)',
          border: '1px solid var(--color-border-glow)',
          borderRadius: '12px',
          cursor: 'pointer',
          marginBottom: '20px',
          transition: 'background var(--duration-fast) ease',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-accent-glow-strong)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--color-accent-glow)')}
      >
        <Sparkles size={14} color="var(--color-accent)" />
        <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-accent)' }}>
          Let Claude suggest tasks for today
        </span>
      </button>
    )
  }

  // ── Loading ───────────────────────────────────────────────────────────────
  if (state === 'loading') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
          background: 'var(--color-accent-glow)',
          border: '1px solid var(--color-border-glow)',
          borderRadius: '12px',
          marginBottom: '20px',
        }}
      >
        <Loader2 size={14} color="var(--color-accent)" style={{ animation: 'spin 1s linear infinite' }} />
        <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-accent)' }}>
          Claude is thinking…
        </span>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  // ── Empty / Error ─────────────────────────────────────────────────────────
  if (state === 'empty' || state === 'error') {
    return (
      <div
        style={{
          padding: '10px 14px',
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: '12px',
          marginBottom: '20px',
          fontSize: '13px',
          color: 'var(--color-text-tertiary)',
        }}
      >
        {state === 'empty'
          ? 'No suggestions — all your active tasks are already on today, or you have none yet.'
          : 'Couldn\'t load suggestions. '}
        {state === 'error' && (
          <button
            onClick={loadSuggestions}
            style={{ background: 'none', border: 'none', color: 'var(--color-accent)', cursor: 'pointer', fontSize: '13px', padding: 0 }}
          >
            Try again
          </button>
        )}
      </div>
    )
  }

  // ── Loaded ────────────────────────────────────────────────────────────────
  const allAdded = suggestions.every((t) => addedIds.has(t.id))

  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border-glow)',
        borderRadius: '14px',
        marginBottom: '20px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          padding: '10px 14px',
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-accent-glow)',
        }}
      >
        <Sparkles size={13} color="var(--color-accent)" />
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-accent)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          Claude suggests
        </span>
        {allAdded && (
          <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'var(--color-success)' }}>
            All added ✓
          </span>
        )}
      </div>

      {/* Suggestion rows */}
      {suggestions.map((task) => {
        const added   = addedIds.has(task.id)
        const adding  = addingId === task.id
        const timeStr = formatTime(task.estimated_mins)

        return (
          <div
            key={task.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 14px',
              borderBottom: '1px solid var(--color-border)',
              opacity: added ? 0.45 : 1,
              transition: 'opacity var(--duration-normal) ease',
            }}
          >
            {/* Priority dot */}
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: PRIORITY_COLOR[task.priority],
                flexShrink: 0,
              }}
            />

            {/* Title + meta */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  margin: 0,
                  fontSize: '13px',
                  fontWeight: 500,
                  color: 'var(--color-text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  textDecoration: added ? 'line-through' : 'none',
                }}
              >
                {task.title}
              </p>
              {(task.project || timeStr) && (
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                  {[task.project?.name, timeStr].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>

            {/* Add button */}
            <button
              onClick={() => !added && handleAdd(task)}
              disabled={added || adding}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                border: 'none',
                background: added
                  ? 'var(--color-success-glow)'
                  : 'var(--color-accent-glow)',
                color: added ? 'var(--color-success)' : 'var(--color-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: added ? 'default' : 'pointer',
                flexShrink: 0,
                transition: 'all var(--duration-fast) ease',
              }}
            >
              {adding ? (
                <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} />
              ) : added ? (
                <Check size={13} />
              ) : (
                <Plus size={13} />
              )}
            </button>
          </div>
        )
      })}

      {/* Add all footer — only shown while tasks remain */}
      {!allAdded && suggestions.filter((t) => !addedIds.has(t.id)).length > 1 && (
        <button
          onClick={() => suggestions.filter((t) => !addedIds.has(t.id)).forEach(handleAdd)}
          style={{
            width: '100%',
            padding: '10px 14px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--color-accent)',
            fontFamily: 'var(--font-body)',
          }}
        >
          Add all to today
        </button>
      )}
    </div>
  )
}
