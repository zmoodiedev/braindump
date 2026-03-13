'use client'

import { useEffect, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'

const COLORS = [
  '#7c6dfa', '#a78bfa', '#c084fc', // purples
  '#60a5fa', '#4ade80', '#f59e0b', // blue, green, amber
  '#f87171', '#fb923c', '#38bdf8', // red, orange, sky
]

const PARTICLES = Array.from({ length: 12 }, (_, i) => {
  const angle    = (i / 12) * Math.PI * 2
  const distance = 38 + (i % 3) * 14
  return {
    color: COLORS[i % COLORS.length],
    dx:    Math.cos(angle) * distance,
    dy:    Math.sin(angle) * distance,
    size:  5 + (i % 3) * 2,
    delay: i * 18,
  }
})

export default function ConfettiBurst({
  x,
  y,
  onDone,
}: {
  x: number
  y: number
  onDone: () => void
}) {
  useEffect(() => {
    const t = setTimeout(onDone, 750)
    return () => clearTimeout(t)
  }, [onDone])

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9999 }}>
      {PARTICLES.map((p, i) => (
        <div
          key={i}
          style={{
            position:     'absolute',
            left:         x - p.size / 2,
            top:          y - p.size / 2,
            width:        p.size,
            height:       p.size,
            borderRadius: '50%',
            background:   p.color,
            animation:    `particle-burst 600ms ease-out ${p.delay}ms both`,
            '--dx':        `${p.dx}px`,
            '--dy':        `${p.dy}px`,
          } as CSSProperties}
        />
      ))}
    </div>,
    document.body
  )
}
