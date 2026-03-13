export interface ParsedTask {
  title: string
  notes: string | null
  project: string
  priority: 'high' | 'medium' | 'low'
  estimated_mins: number
  status: 'todo' | 'waiting' | 'someday'
  waiting_on: string | null
  due_date: string | null
}
