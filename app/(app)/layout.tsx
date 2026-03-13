import BottomNav from '@/components/BottomNav'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100dvh' }}>
      <main
        style={{
          // Pad below content so it's never hidden behind the fixed nav + dump button
          paddingBottom: 'calc(80px + env(safe-area-inset-bottom))',
          maxWidth: '640px',
          margin: '0 auto',
        }}
      >
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
