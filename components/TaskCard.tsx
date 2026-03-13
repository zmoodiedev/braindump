'use client'

import { useState, useEffect, useRef } from 'react'
import { Star, Clock, MoreHorizontal, Moon, Trash2, Pencil } from 'lucide-react'
import {
  completeTaskAction,
  toggleTodayAction,
  deleteTaskAction,
  snoozeTaskAction,
  updateTaskTitleAction,
} from '@/app/actions/tasks'
import type { TaskWithProject } from '@/lib/supabase/types'
import ConfettiBurst from './ConfettiBurst'

function playCompletionSound() {
  try {
    const ctx   = new AudioContext()
    const notes = [523, 659, 784] // C5 → E5 → G5 ascending arpeggio
    notes.forEach((freq, i) => {
      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type          = 'sine'
      osc.frequency.value = freq
      const t = ctx.currentTime + i * 0.09
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
      osc.start(t)
      osc.stop(t + 0.28)
    })
  } catch {
    // AudioContext unavailable — skip
  }
}

const PRIORITY_COLOR: Record<string, string> = {
  high:   '#f87171',
  medium: '#f59e0b',
  low:    '#4ade80',
}
const PRIORITY_GLOW: Record<string, string> = {
  high:   'rgba(248, 113, 113, 0.10)',
  medium: 'rgba(245, 158, 11,  0.10)',
  low:    'rgba(74,  222, 128, 0.10)',
}

type Phase = 'idle' | 'completing' | 'collapsing' | 'gone'

export default function TaskCard({
  task,
  isStale = false,
}: {
  task: TaskWithProject
  isStale?: boolean
}) {
  const [phase, setPhase]           = useState<Phase>('idle')
  const [menuOpen, setMenuOpen]     = useState(false)
  const [pinned, setPinned]         = useState(task.is_today)
  const [height, setHeight]         = useState<number | undefined>(undefined)
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState(task.title)
  const [burstPos, setBurstPos]     = useState<[number, number] | null>(null)
  const cardRef     = useRef<HTMLDivElement>(null)
  const menuRef     = useRef<HTMLDivElement>(null)
  const titleRef    = useRef<HTMLInputElement>(null)
  const checkboxRef = useRef<HTMLButtonElement>(null)

  const borderColor = isStale
    ? 'var(--color-warning)'
    : (PRIORITY_COLOR[task.priority] ?? PRIORITY_COLOR.medium)
  const glowColor = isStale
    ? 'rgba(245, 158, 11, 0.10)'
    : (PRIORITY_GLOW[task.priority] ?? PRIORITY_GLOW.medium)

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return
    function handler(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

  async function handleComplete() {
    if (phase !== 'idle') return

    // Capture checkbox centre for confetti origin
    if (checkboxRef.current) {
      const r = checkboxRef.current.getBoundingClientRect()
      setBurstPos([r.left + r.width / 2, r.top + r.height / 2])
    }

    navigator.vibrate?.(50)
    playCompletionSound()

    setPhase('completing')
    await completeTaskAction(task.id)
    if (cardRef.current) setHeight(cardRef.current.getBoundingClientRect().height)
    setTimeout(() => setPhase('collapsing'), 800)
    setTimeout(() => setPhase('gone'), 1300)
  }

  async function handleTogglePin() {
    const next = !pinned
    setPinned(next)
    await toggleTodayAction(task.id, next)
  }

  async function handleDelete() {
    if (cardRef.current) setHeight(cardRef.current.getBoundingClientRect().height)
    setMenuOpen(false)
    setPhase('collapsing')
    await deleteTaskAction(task.id)
    setTimeout(() => setPhase('gone'), 400)
  }

  async function handleSnooze() {
    setMenuOpen(false)
    if (cardRef.current) setHeight(cardRef.current.getBoundingClientRect().height)
    setPhase('collapsing')
    await snoozeTaskAction(task.id)
    setTimeout(() => setPhase('gone'), 400)
  }

  function startEditing() {
    if (phase !== 'idle') return
    setEditingTitle(true)
    setTimeout(() => titleRef.current?.select(), 30)
  }

  async function saveTitle() {
    setEditingTitle(false)
    const trimmed = titleDraft.trim()
    if (!trimmed) { setTitleDraft(task.title); return }
    if (trimmed === task.title) return
    await updateTaskTitleAction(task.id, trimmed)
  }

  function cancelEdit() {
    setTitleDraft(task.title)
    setEditingTitle(false)
  }

  if (phase === 'gone') return null

  // Render confetti burst via portal when completing
  const burst = burstPos ? (
    <ConfettiBurst
      x={burstPos[0]}
      y={burstPos[1]}
      onDone={() => setBurstPos(null)}
    />
  ) : null

  const isCollapsing = phase === 'collapsing'
  const isCompleting = phase === 'completing'

  return (
    <>
    {burst}
    <div
      style={{
        height:       isCollapsing ? 0 : height ?? 'auto',
        overflow:     isCollapsing ? 'hidden' : 'visible',
        opacity:      isCollapsing ? 0 : 1,
        marginBottom: isCollapsing ? 0 : undefined,
        transition:   isCollapsing
          ? 'height 400ms var(--ease-out-expo), opacity 300ms ease, margin 400ms ease'
          : undefined,
      }}
    >
      <div
        ref={cardRef}
        className="card-enter"
        style={{
          background: isCompleting
            ? `linear-gradient(90deg, var(--color-success-glow) 0%, var(--color-surface) 50%)`
            : `linear-gradient(90deg, ${glowColor} 0%, transparent 35%), var(--color-surface)`,
          borderLeft: `3px solid ${borderColor}`,
          borderRadius: '12px',
          padding: '14px 14px 14px 16px',
          marginBottom: '8px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
          opacity:   isCompleting ? 0.65 : 1,
          transform: isCompleting ? 'scale(0.99)' : 'scale(1)',
          transition: 'background 300ms ease, opacity 500ms ease, transform 200ms ease',
          position: 'relative',
        }}
      >
        {/* Stale dot indicator */}
        {isStale && (
          <span
            title="Not touched in a while"
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--color-warning)',
              opacity: 0.6,
            }}
          />
        )}

        {/* Checkbox */}
        <button
          ref={checkboxRef}
          onClick={handleComplete}
          disabled={phase !== 'idle'}
          style={{
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            border: isCompleting
              ? '2px solid var(--color-success)'
              : `2px solid ${borderColor}`,
            background: isCompleting ? 'var(--color-success)' : 'transparent',
            flexShrink: 0,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: '1px',
            transition: 'all 150ms var(--ease-spring)',
            transform: isCompleting ? 'scale(1.3)' : 'scale(1)',
          }}
          aria-label="Mark complete"
        >
          {isCompleting && (
            <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
              <path
                d="M1 4L4 7.5L10 1"
                stroke="#0c0c10"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Title — editable on click */}
          <div
            style={{
              margin: 0,
              fontSize: '15px',
              lineHeight: '1.5',
              fontWeight: 500,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {editingTitle ? (
              <input
                ref={titleRef}
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={saveTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); saveTitle() }
                  if (e.key === 'Escape') cancelEdit()
                }}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--color-text-primary)',
                  fontSize: '15px',
                  fontWeight: 500,
                  fontFamily: 'inherit',
                  padding: 0,
                  lineHeight: '1.5',
                }}
              />
            ) : (
              <span
                onClick={startEditing}
                style={{
                  display: 'block',
                  color: isCompleting
                    ? 'var(--color-text-secondary)'
                    : 'var(--color-text-primary)',
                  cursor: 'text',
                }}
              >
                {titleDraft}
                {isCompleting && (
                  <span
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: '50%',
                      height: '1.5px',
                      width: '100%',
                      background: 'var(--color-text-secondary)',
                      animation: 'strikethrough 300ms ease-out forwards',
                      transformOrigin: 'left center',
                    }}
                  />
                )}
              </span>
            )}
          </div>

          {/* Meta row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginTop: '6px',
              flexWrap: 'wrap',
            }}
          >
            {task.project && (
              <ProjectBadge
                name={task.project.name}
                color={task.project.color ?? '#7c6dfa'}
              />
            )}
            {task.estimated_mins && (
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '12px',
                  color: 'var(--color-text-tertiary)',
                }}
              >
                <Clock size={11} />
                {task.estimated_mins}m
              </span>
            )}
            {task.waiting_on && <WaitingBadge person={task.waiting_on} />}
          </div>
        </div>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
            flexShrink: 0,
            // Push actions right to not overlap with stale dot
            paddingRight: isStale ? '10px' : '0',
          }}
        >
          {/* Edit (shown when idle and not in menu) */}
          {!editingTitle && (
            <button
              onClick={startEditing}
              style={{
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-text-tertiary)',
                borderRadius: '8px',
                opacity: 0,
                transition: 'opacity var(--duration-fast) ease',
              }}
              className="edit-btn"
              aria-label="Edit title"
            >
              <Pencil size={13} />
            </button>
          )}

          {/* Pin to today */}
          <button
            onClick={handleTogglePin}
            style={{
              width: '30px',
              height: '30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: pinned ? 'var(--color-warning)' : 'var(--color-text-tertiary)',
              transition: 'color var(--duration-fast) ease',
              borderRadius: '8px',
            }}
            aria-label={pinned ? 'Remove from Today' : 'Pin to Today'}
          >
            <Star size={15} fill={pinned ? 'currentColor' : 'none'} />
          </button>

          {/* More menu */}
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              style={{
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: menuOpen ? 'var(--color-surface-high)' : 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-text-tertiary)',
                borderRadius: '8px',
                transition: 'background var(--duration-fast) ease',
              }}
              aria-label="More options"
            >
              <MoreHorizontal size={15} />
            </button>

            {menuOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  zIndex: 20,
                  background: 'var(--color-surface-high)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '10px',
                  padding: '4px',
                  minWidth: '140px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  animation: 'card-enter 150ms var(--ease-out-expo) both',
                }}
              >
                <MenuButton icon={<Moon size={14} />} label="Snooze" onClick={handleSnooze} />
                <MenuButton icon={<Trash2 size={14} />} label="Delete" onClick={handleDelete} danger />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

function MenuButton({
  icon, label, onClick, danger,
}: {
  icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 10px',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: danger ? 'var(--color-danger)' : 'var(--color-text-secondary)',
        fontSize: '13px',
        borderRadius: '7px',
        textAlign: 'left',
        transition: 'background var(--duration-instant) ease',
      }}
      onMouseEnter={(e) => {
        ;(e.currentTarget as HTMLButtonElement).style.background = danger
          ? 'rgba(248,113,113,0.1)'
          : 'var(--color-border)'
      }}
      onMouseLeave={(e) => {
        ;(e.currentTarget as HTMLButtonElement).style.background = 'none'
      }}
    >
      {icon}
      {label}
    </button>
  )
}

export function ProjectBadge({ name, color }: { name: string; color: string }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '2px 7px',
        borderRadius: '20px',
        fontSize: '11px',
        fontWeight: 500,
        background: `${color}22`,
        color,
        letterSpacing: '0.01em',
      }}
    >
      <span
        style={{ width: '5px', height: '5px', borderRadius: '50%', background: color, flexShrink: 0 }}
      />
      {name}
    </span>
  )
}

function WaitingBadge({ person }: { person: string }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '2px 7px',
        borderRadius: '20px',
        fontSize: '11px',
        fontWeight: 500,
        background: 'rgba(96, 165, 250, 0.12)',
        color: 'var(--color-waiting)',
      }}
    >
      ⏳ {person}
    </span>
  )
}
