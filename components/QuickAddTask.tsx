'use client'

import { useState, useRef } from 'react'
import { Plus, X, ChevronDown } from 'lucide-react'
import { createQuickTaskAction } from '@/app/actions/tasks'

export default function QuickAddTask({ pinToToday = true }: { pinToToday?: boolean }) {
  const [open, setOpen]             = useState(false)
  const [loading, setLoading]       = useState(false)
  const [priority, setPriority]     = useState<'high' | 'medium' | 'low'>('medium')
  const [showPriority, setShowPriority] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const title = (fd.get('title') as string)?.trim()
    if (!title) return

    setLoading(true)
    fd.set('priority', priority)
    fd.set('is_today', String(pinToToday))
    await createQuickTaskAction(fd)
    setLoading(false)
    setOpen(false)
    setPriority('medium')
  }

  if (!open) {
    return (
      <button
        onClick={() => {
          setOpen(true)
          setTimeout(() => inputRef.current?.focus(), 50)
        }}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 14px',
          background: 'none',
          border: '1px dashed var(--color-border)',
          borderRadius: '12px',
          cursor: 'pointer',
          color: 'var(--color-text-tertiary)',
          fontSize: '14px',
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
        <Plus size={16} />
        Add a task
      </button>
    )
  }

  const PRIORITY_COLORS = { high: '#f87171', medium: '#f59e0b', low: '#4ade80' }
  const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border-glow)',
        borderRadius: '12px',
        padding: '14px',
        boxShadow: '0 0 0 3px var(--color-accent-glow)',
        animation: 'card-enter 200ms var(--ease-out-expo) both',
      }}
    >
      <input
        ref={inputRef}
        name="title"
        placeholder="What needs doing?"
        autoComplete="off"
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          outline: 'none',
          color: 'var(--color-text-primary)',
          fontSize: '15px',
          fontFamily: 'var(--font-body)',
          marginBottom: '10px',
        }}
      />

      {/* Optional project name */}
      <input
        name="project"
        placeholder="Project (optional)"
        autoComplete="off"
        style={{
          width: '100%',
          background: 'none',
          border: 'none',
          borderTop: '1px solid var(--color-border)',
          outline: 'none',
          color: 'var(--color-text-secondary)',
          fontSize: '13px',
          fontFamily: 'var(--font-body)',
          padding: '8px 0 0',
          marginBottom: '12px',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Priority picker */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setShowPriority((v) => !v)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 9px',
              background: `${PRIORITY_COLORS[priority]}18`,
              border: `1px solid ${PRIORITY_COLORS[priority]}44`,
              borderRadius: '20px',
              cursor: 'pointer',
              color: PRIORITY_COLORS[priority],
              fontSize: '12px',
              fontWeight: 500,
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: PRIORITY_COLORS[priority],
              }}
            />
            {PRIORITY_LABELS[priority]}
            <ChevronDown size={11} />
          </button>

          {showPriority && (
            <div
              style={{
                position: 'absolute',
                bottom: '100%',
                left: 0,
                marginBottom: '4px',
                background: 'var(--color-surface-high)',
                border: '1px solid var(--color-border)',
                borderRadius: '10px',
                padding: '4px',
                zIndex: 10,
                animation: 'card-enter 150ms var(--ease-out-expo) both',
              }}
            >
              {(['high', 'medium', 'low'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPriority(p)
                    setShowPriority(false)
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 10px',
                    width: '100%',
                    background: p === priority ? 'var(--color-border)' : 'none',
                    border: 'none',
                    borderRadius: '7px',
                    cursor: 'pointer',
                    color: PRIORITY_COLORS[p],
                    fontSize: '12px',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: PRIORITY_COLORS[p],
                    }}
                  />
                  {PRIORITY_LABELS[p]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ flex: 1 }} />

        {/* Cancel */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          style={{
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text-tertiary)',
            borderRadius: '8px',
          }}
        >
          <X size={16} />
        </button>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '7px 16px',
            background: 'var(--gradient-accent)',
            border: 'none',
            borderRadius: '20px',
            cursor: 'pointer',
            color: '#fff',
            fontSize: '13px',
            fontWeight: 600,
            opacity: loading ? 0.6 : 1,
            fontFamily: 'var(--font-body)',
          }}
        >
          {loading ? '…' : 'Add →'}
        </button>
      </div>
    </form>
  )
}
