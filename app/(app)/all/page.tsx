import { getAllTasks } from '@/lib/db/tasks'
import AllView from '@/components/AllView'

export default async function AllPage() {
  const tasks = await getAllTasks()

  return (
    <div style={{ padding: '0 16px' }}>
      <header style={{ paddingTop: '60px', paddingBottom: '28px' }}>
        <h1
          className="gradient-text"
          style={{
            margin: 0,
            fontSize: 'clamp(32px, 8vw, 42px)',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
          }}
        >
          All Tasks
        </h1>
        <p
          style={{
            margin: '6px 0 0',
            fontSize: '14px',
            color: 'var(--color-text-tertiary)',
          }}
        >
          {tasks.filter((t) => t.status !== 'done').length} remaining
        </p>
      </header>

      <AllView initialTasks={tasks} />
    </div>
  )
}
