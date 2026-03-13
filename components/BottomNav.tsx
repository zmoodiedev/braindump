'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, LayoutList, Zap } from 'lucide-react'

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
      }}
    >
      {/* Dump button — floats above the nav */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          // Raise the button so it sits above the nav bar
          marginBottom: '-4px',
          position: 'relative',
          zIndex: 51,
        }}
      >
        <Link
          href="/dump"
          className="dump-btn-pulse tap-feedback"
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'var(--gradient-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            textDecoration: 'none',
          }}
          aria-label="Brain dump"
        >
          <Zap size={22} fill="currentColor" />
        </Link>
      </div>

      {/* Nav bar */}
      <nav
        className="glass"
        style={{
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          paddingBottom: 'env(safe-area-inset-bottom)',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <NavTab href="/today" label="Today" active={pathname === '/today'}>
          <CalendarDays size={20} />
        </NavTab>

        {/* Center spacer for the dump button */}
        <div style={{ flex: 1 }} />

        <NavTab href="/all" label="All" active={pathname === '/all'}>
          <LayoutList size={20} />
        </NavTab>
      </nav>
    </div>
  )
}

function NavTab({
  href,
  label,
  active,
  children,
}: {
  href: string
  label: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '3px',
        textDecoration: 'none',
        color: active ? 'var(--color-accent)' : 'var(--color-text-tertiary)',
        transition: 'color var(--duration-fast) ease',
        position: 'relative',
        paddingTop: '6px',
      }}
    >
      {/* Active indicator dot */}
      {active && (
        <span
          style={{
            position: 'absolute',
            top: '4px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            background: 'var(--color-accent)',
          }}
        />
      )}
      {children}
      <span style={{ fontSize: '10px', fontWeight: 500, letterSpacing: '0.03em' }}>
        {label}
      </span>
    </Link>
  )
}
