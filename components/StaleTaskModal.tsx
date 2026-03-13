'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import TaskCard from './TaskCard'
import type { TaskWithProject } from '@/lib/supabase/types'

export default function StaleTaskModal({
  tasks,
  onClose,
}: {
  tasks: TaskWithProject[]
  onClose: () => void
}) {
  const [closing, setClosing] = useState(false)

  // Trap body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  function handleClose() {
    setClosing(true)
    setTimeout(onClose, 320)
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      {/* Backdrop */}
      <div
        onClick={handleClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          opacity: closing ? 0 : 1,
          transition: 'opacity 320ms ease',
        }}
      />

      {/* Sheet */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          background: 'var(--color-surface)',
          borderRadius: '20px 20px 0 0',
          borderTop: '1px solid var(--color-border)',
          maxHeight: '85dvh',
          display: 'flex',
          flexDirection: 'column',
          transform: closing ? 'translateY(100%)' : 'translateY(0)',
          transition: 'transform 320ms var(--ease-out-expo)',
          animation: closing ? 'none' : 'sheet-up 320ms var(--ease-out-expo) both',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {/* Handle bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: '12px 0 4px',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '4px',
              borderRadius: '2px',
              background: 'var(--color-border)',
            }}
          />
        </div>

        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 20px 16px',
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: '18px',
                fontWeight: 700,
                fontFamily: 'var(--font-display)',
                color: 'var(--color-text-primary)',
                letterSpacing: '-0.01em',
              }}
            >
              Tasks you&apos;ve let sit
            </h2>
            <p
              style={{
                margin: '3px 0 0',
                fontSize: '13px',
                color: 'var(--color-text-tertiary)',
              }}
            >
              Complete, snooze, or delete to clear them out
            </p>
          </div>
          <button
            onClick={handleClose}
            style={{
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--color-surface-high)',
              border: 'none',
              borderRadius: '50%',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
            }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Task list */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '0 16px',
            WebkitOverflowScrolling: 'touch' as React.CSSProperties['WebkitOverflowScrolling'],
          }}
        >
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} isStale />
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 20px 8px' }}>
          <button
            onClick={handleClose}
            style={{
              width: '100%',
              height: '48px',
              background: 'var(--gradient-accent)',
              border: 'none',
              borderRadius: '14px',
              cursor: 'pointer',
              color: '#fff',
              fontSize: '15px',
              fontWeight: 600,
              fontFamily: 'var(--font-body)',
            }}
          >
            Done reviewing
          </button>
        </div>
      </div>
    </div>
  )
}
