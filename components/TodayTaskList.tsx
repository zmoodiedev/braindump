'use client'

import { useState } from 'react'
import TaskCard from './TaskCard'
import StaleTaskBanner from './StaleTaskBanner'
import type { TaskWithProject } from '@/lib/supabase/types'

const MAX_VISIBLE = 7

export default function TodayTaskList({
  tasks,
  staleTasks,
}: {
  tasks: TaskWithProject[]
  staleTasks: TaskWithProject[]
}) {
  const [expanded, setExpanded] = useState(false)

  const visible    = expanded ? tasks : tasks.slice(0, MAX_VISIBLE)
  const hiddenCount = Math.max(0, tasks.length - MAX_VISIBLE)

  return (
    <>
      {staleTasks.length > 0 && (
        <StaleTaskBanner count={staleTasks.length} tasks={staleTasks} />
      )}

      {tasks.length === 0 ? (
        <EmptyToday />
      ) : (
        <>
          {visible.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}

          {!expanded && hiddenCount > 0 && (
            <button
              onClick={() => setExpanded(true)}
              style={{
                width: '100%',
                padding: '10px',
                background: 'none',
                border: '1px dashed var(--color-border)',
                borderRadius: '10px',
                cursor: 'pointer',
                color: 'var(--color-text-tertiary)',
                fontSize: '13px',
                marginBottom: '8px',
                transition: 'border-color var(--duration-fast) ease, color var(--duration-fast) ease',
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--color-border-glow)'
                ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-secondary)'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--color-border)'
                ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--color-text-tertiary)'
              }}
            >
              and {hiddenCount} more
            </button>
          )}
        </>
      )}
    </>
  )
}

function EmptyToday() {
  return (
    <div
      style={{
        padding: '32px 20px',
        textAlign: 'center',
        borderRadius: '16px',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        marginBottom: '12px',
      }}
    >
      <div style={{ fontSize: '40px', marginBottom: '12px' }}>🧠</div>
      <p
        style={{
          margin: 0,
          fontSize: '15px',
          color: 'var(--color-text-secondary)',
          lineHeight: 1.6,
        }}
      >
        Nothing on deck.
        <br />
        <span style={{ color: 'var(--color-text-tertiary)', fontSize: '13px' }}>
          Tap the ⚡ button to do a brain dump.
        </span>
      </p>
    </div>
  )
}
