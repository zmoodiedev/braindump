import { getTodayTasks, getStaleTasks, getCompletedTodayCount } from '@/lib/db/tasks'
import TodayTaskList from '@/components/TodayTaskList'
import QuickAddTask from '@/components/QuickAddTask'
import SuggestTodayStrip from '@/components/SuggestTodayStrip'

function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export default async function TodayPage() {
  const [tasks, staleTasks, doneCount] = await Promise.all([
    getTodayTasks(),
    getStaleTasks(),
    getCompletedTodayCount(),
  ])

  return (
    <div style={{ padding: '0 16px' }}>
      {/* Header */}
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
          Today
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-tertiary)' }}>
            {formatDate()}
          </p>
          {doneCount > 0 && (
            <span
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--color-success)',
                background: 'var(--color-success-glow)',
                padding: '2px 8px',
                borderRadius: '20px',
              }}
            >
              🔥 {doneCount} done
            </span>
          )}
        </div>
      </header>

      {/* Your Focus section */}
      <section>
        <h2
          style={{
            margin: '0 0 14px',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--color-text-tertiary)',
          }}
        >
          Your Focus
        </h2>

        <SuggestTodayStrip />

        <TodayTaskList tasks={tasks} staleTasks={staleTasks} />

        <div style={{ marginTop: '4px' }}>
          <QuickAddTask pinToToday={true} />
        </div>
      </section>
    </div>
  )
}
