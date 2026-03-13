export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'waiting' | 'someday'
export type TaskPriority = 'high' | 'medium' | 'low'

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string
          user_id: string
          name: string
          color: string | null
          emoji: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          color?: string | null
          emoji?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          color?: string | null
          emoji?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          id: string
          user_id: string
          project_id: string | null
          title: string
          notes: string | null
          status: TaskStatus
          priority: TaskPriority
          estimated_mins: number | null
          due_date: string | null
          waiting_on: string | null
          is_today: boolean
          last_surfaced: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          project_id?: string | null
          title: string
          notes?: string | null
          status?: TaskStatus
          priority?: TaskPriority
          estimated_mins?: number | null
          due_date?: string | null
          waiting_on?: string | null
          is_today?: boolean
          last_surfaced?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          project_id?: string | null
          title?: string
          notes?: string | null
          status?: TaskStatus
          priority?: TaskPriority
          estimated_mins?: number | null
          due_date?: string | null
          waiting_on?: string | null
          is_today?: boolean
          last_surfaced?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'tasks_project_id_fkey'
            columns: ['project_id']
            isOneToOne: false
            referencedRelation: 'projects'
            referencedColumns: ['id']
          }
        ]
      }
      dumps: {
        Row: {
          id: string
          user_id: string
          raw_text: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          raw_text: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          raw_text?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}

// Convenience aliases for Row types
export type Project = Database['public']['Tables']['projects']['Row']
export type Task = Database['public']['Tables']['tasks']['Row']
export type Dump = Database['public']['Tables']['dumps']['Row']

// Insert/Update aliases
export type ProjectInsert = Database['public']['Tables']['projects']['Insert']
export type TaskInsert = Database['public']['Tables']['tasks']['Insert']
export type DumpInsert = Database['public']['Tables']['dumps']['Insert']
export type ProjectUpdate = Database['public']['Tables']['projects']['Update']
export type TaskUpdate = Database['public']['Tables']['tasks']['Update']

// Task with project joined
export type TaskWithProject = Task & {
  project: Pick<Project, 'id' | 'name' | 'color' | 'emoji'> | null
}
