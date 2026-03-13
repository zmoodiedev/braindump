'use client'

import { useState, useTransition } from 'react'
import { ArrowRight, X, Clock, ChevronDown } from 'lucide-react'
import { confirmParsedTasksAction } from '@/app/actions/tasks'
import type { ParsedTask } from '@/lib/types'

const PRIORITY_OPTIONS: { value: ParsedTask['priority']; label: string; color: string }[] = [
  { value: 'high',   label: 'High',   color: 'var(--color-priority-high)'   },
  { value: 'medium', label: 'Med',    color: 'var(--color-priority-medium)' },
  { value: 'low',    label: 'Low',    color: 'var(--color-priority-low)'    },
]

const STATUS_OPTIONS: { value: ParsedTask['status']; label: string }[] = [
  { value: 'todo',    label: 'To Do'   },
  { value: 'waiting', label: 'Waiting' },
  { value: 'someday', label: 'Someday' },
]

const TIME_OPTIONS = [15, 30, 45, 60, 90, 120, 180, 240]

function formatTime(mins: number) {
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

function ParsedTaskCard({
  task,
  index,
  onUpdate,
  onRemove,
}: {
  task: ParsedTask
  index: number
  onUpdate: (updates: Partial<ParsedTask>) => void
  onRemove: () => void
}) {
  const [titleEditing, setTitleEditing] = useState(false)
  const [titleDraft, setTitleDraft] = useState(task.title)
  const [showTimeMenu, setShowTimeMenu] = useState(false)
  const [showStatusMenu, setShowStatusMenu] = useState(false)

  function commitTitle() {
    const trimmed = titleDraft.trim()
    if (trimmed) onUpdate({ title: trimmed })
    else setTitleDraft(task.title)
    setTitleEditing(false)
  }

  const priorityInfo = PRIORITY_OPTIONS.find((p) => p.value === task.priority)!
  const statusInfo   = STATUS_OPTIONS.find((s)   => s.value === task.status)!

  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderLeft: `3px solid ${priorityInfo.color}`,
        borderRadius: '12px',
        padding: '12px 14px',
        marginBottom: '8px',
        animation: `card-enter var(--duration-normal) var(--ease-out-expo) ${index * 60}ms both`,
        position: 'relative',
        zIndex: showTimeMenu || showStatusMenu ? 10 : 1,
      }}
    >
      {/* Remove button */}
      <button
        onClick={onRemove}
        style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--color-text-tertiary)',
          borderRadius: '50%',
          transition: 'color var(--duration-fast) ease, background var(--duration-fast) ease',
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget
          el.style.color = 'var(--color-danger)'
          el.style.background = 'rgba(248, 113, 113, 0.1)'
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget
          el.style.color = 'var(--color-text-tertiary)'
          el.style.background = 'none'
        }}
        aria-label="Remove task"
      >
        <X size={13} />
      </button>

      {/* Title */}
      {titleEditing ? (
        <input
          autoFocus
          value={titleDraft}
          onChange={(e) => setTitleDraft(e.target.value)}
          onBlur={commitTitle}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitTitle()
            if (e.key === 'Escape') { setTitleDraft(task.title); setTitleEditing(false) }
          }}
          style={{
            width: '100%',
            background: 'var(--color-surface-high)',
            border: '1px solid var(--color-border-glow)',
            borderRadius: '6px',
            color: 'var(--color-text-primary)',
            fontSize: '14px',
            fontWeight: 500,
            fontFamily: 'var(--font-body)',
            padding: '4px 8px',
            marginBottom: '8px',
            outline: 'none',
            paddingRight: '32px',
          }}
        />
      ) : (
        <p
          onClick={() => setTitleEditing(true)}
          style={{
            margin: '0 28px 8px 0',
            fontSize: '14px',
            fontWeight: 500,
            color: 'var(--color-text-primary)',
            lineHeight: 1.4,
            cursor: 'text',
          }}
        >
          {task.title}
        </p>
      )}

      {/* Project tag */}
      {task.project && task.project !== 'Inbox' && (
        <span
          style={{
            display: 'inline-block',
            fontSize: '11px',
            color: 'var(--color-accent)',
            background: 'var(--color-accent-glow)',
            borderRadius: '4px',
            padding: '1px 6px',
            marginBottom: '8px',
            fontWeight: 500,
          }}
        >
          {task.project}
        </span>
      )}

      {/* Chips row */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Priority */}
        <div style={{ display: 'flex', gap: '2px' }}>
          {PRIORITY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onUpdate({ priority: opt.value })}
              style={{
                padding: '3px 8px',
                borderRadius: '6px',
                border: '1px solid',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'var(--font-body)',
                transition: 'all var(--duration-fast) ease',
                borderColor: task.priority === opt.value ? opt.color : 'var(--color-border)',
                background: task.priority === opt.value ? `${opt.color}22` : 'transparent',
                color: task.priority === opt.value ? opt.color : 'var(--color-text-tertiary)',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Time estimate */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => { setShowTimeMenu(!showTimeMenu); setShowStatusMenu(false) }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              padding: '3px 8px',
              borderRadius: '6px',
              border: '1px solid var(--color-border)',
              background: 'transparent',
              color: 'var(--color-text-secondary)',
              fontSize: '11px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
            }}
          >
            <Clock size={10} />
            {formatTime(task.estimated_mins)}
            <ChevronDown size={10} />
          </button>
          {showTimeMenu && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                marginTop: '4px',
                background: 'var(--color-surface-high)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                padding: '4px',
                zIndex: 10,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '2px',
                minWidth: '100px',
              }}
            >
              {TIME_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  onClick={() => { onUpdate({ estimated_mins: mins }); setShowTimeMenu(false) }}
                  style={{
                    padding: '5px 8px',
                    background: task.estimated_mins === mins ? 'var(--color-accent-glow)' : 'transparent',
                    border: 'none',
                    borderRadius: '5px',
                    color: task.estimated_mins === mins ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                    fontSize: '11px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                    textAlign: 'center',
                  }}
                >
                  {formatTime(mins)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => { setShowStatusMenu(!showStatusMenu); setShowTimeMenu(false) }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              padding: '3px 8px',
              borderRadius: '6px',
              border: '1px solid',
              borderColor: task.status === 'todo' ? 'var(--color-border)' : task.status === 'waiting' ? 'var(--color-waiting)' : 'var(--color-someday)',
              background: task.status === 'todo' ? 'transparent' : task.status === 'waiting' ? 'rgba(96, 165, 250, 0.1)' : 'rgba(148, 163, 184, 0.1)',
              color: task.status === 'todo' ? 'var(--color-text-secondary)' : task.status === 'waiting' ? 'var(--color-waiting)' : 'var(--color-someday)',
              fontSize: '11px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
            }}
          >
            {statusInfo.label}
            <ChevronDown size={10} />
          </button>
          {showStatusMenu && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                marginTop: '4px',
                background: 'var(--color-surface-high)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                padding: '4px',
                zIndex: 10,
                minWidth: '100px',
              }}
            >
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { onUpdate({ status: opt.value }); setShowStatusMenu(false) }}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '6px 10px',
                    background: task.status === opt.value ? 'var(--color-accent-glow)' : 'transparent',
                    border: 'none',
                    borderRadius: '5px',
                    color: task.status === opt.value ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                    textAlign: 'left',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Waiting on note */}
      {task.status === 'waiting' && task.waiting_on && (
        <p style={{ margin: '6px 0 0', fontSize: '11px', color: 'var(--color-waiting)', opacity: 0.8 }}>
          Waiting on: {task.waiting_on}
        </p>
      )}
    </div>
  )
}

export default function AIParsePreview({
  initialTasks,
  onBack,
}: {
  initialTasks: ParsedTask[]
  onBack: () => void
}) {
  const [tasks, setTasks] = useState<ParsedTask[]>(initialTasks)
  const [isPending, startTransition] = useTransition()

  function updateTask(index: number, updates: Partial<ParsedTask>) {
    setTasks((prev) => prev.map((t, i) => (i === index ? { ...t, ...updates } : t)))
  }

  function removeTask(index: number) {
    setTasks((prev) => prev.filter((_, i) => i !== index))
  }

  function handleConfirm() {
    startTransition(async () => {
      await confirmParsedTasksAction(tasks)
    })
  }

  if (tasks.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '40px', marginBottom: '12px' }}>🗑️</div>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px', marginBottom: '24px' }}>
          All tasks removed.
        </p>
        <button
          onClick={onBack}
          style={{
            padding: '12px 24px',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            color: 'var(--color-text-primary)',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
          }}
        >
          ← Start over
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: '20px',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              color: 'var(--color-text-primary)',
              letterSpacing: '-0.01em',
            }}
          >
            Review tasks
          </h2>
          <p style={{ margin: '3px 0 0', fontSize: '13px', color: 'var(--color-text-tertiary)' }}>
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} extracted — edit or remove before adding
          </p>
        </div>
        <button
          onClick={onBack}
          style={{
            padding: '6px 12px',
            background: 'none',
            border: '1px solid var(--color-border)',
            borderRadius: '8px',
            color: 'var(--color-text-tertiary)',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
          }}
        >
          ← Edit
        </button>
      </div>

      {/* Task list */}
      <div style={{ marginBottom: '16px' }}>
        {tasks.map((task, i) => (
          <ParsedTaskCard
            key={i}
            task={task}
            index={i}
            onUpdate={(updates) => updateTask(i, updates)}
            onRemove={() => removeTask(i)}
          />
        ))}
      </div>

      {/* Confirm CTA */}
      <button
        onClick={handleConfirm}
        disabled={isPending}
        style={{
          width: '100%',
          height: '52px',
          background: isPending ? 'var(--color-surface-high)' : 'var(--gradient-accent)',
          border: 'none',
          borderRadius: '14px',
          cursor: isPending ? 'default' : 'pointer',
          color: isPending ? 'var(--color-text-tertiary)' : '#fff',
          fontSize: '15px',
          fontWeight: 600,
          fontFamily: 'var(--font-body)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          transition: 'opacity var(--duration-fast) ease',
          opacity: isPending ? 0.6 : 1,
        }}
      >
        {isPending ? (
          'Adding tasks…'
        ) : (
          <>
            Add {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </div>
  )
}
