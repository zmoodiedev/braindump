'use client'

import { useState } from 'react'
import { X, AlertTriangle } from 'lucide-react'
import StaleTaskModal from './StaleTaskModal'
import type { TaskWithProject } from '@/lib/supabase/types'

export default function StaleTaskBanner({
  count,
  tasks,
}: {
  count: number
  tasks: TaskWithProject[]
}) {
  const [dismissed, setDismissed] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  if (dismissed) return null

  return (
    <>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px 14px',
          borderRadius: '12px',
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.25)',
          marginBottom: '16px',
          animation: 'card-enter 300ms var(--ease-out-expo) both',
        }}
      >
        <AlertTriangle size={16} style={{ color: 'var(--color-warning)', flexShrink: 0 }} />

        <p
          style={{
            flex: 1,
            margin: 0,
            fontSize: '13px',
            lineHeight: 1.5,
            color: 'var(--color-text-secondary)',
          }}
        >
          You have{' '}
          <span style={{ color: 'var(--color-warning)', fontWeight: 600 }}>
            {count} task{count !== 1 ? 's' : ''}
          </span>{' '}
          you haven&apos;t looked at in a while.
        </p>

        <button
          onClick={() => setModalOpen(true)}
          style={{
            padding: '5px 12px',
            background: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: '20px',
            cursor: 'pointer',
            color: 'var(--color-warning)',
            fontSize: '12px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          Review →
        </button>

        <button
          onClick={() => setDismissed(true)}
          style={{
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text-tertiary)',
            borderRadius: '6px',
            flexShrink: 0,
          }}
          aria-label="Dismiss"
        >
          <X size={14} />
        </button>
      </div>

      {modalOpen && (
        <StaleTaskModal
          tasks={tasks}
          onClose={() => {
            setModalOpen(false)
            setDismissed(true)
          }}
        />
      )}
    </>
  )
}
