import { createClient } from '@/lib/supabase/server'
import type { Dump } from '@/lib/supabase/types'

export async function createDump(rawText: string): Promise<Dump> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('dumps')
    .insert({ raw_text: rawText, user_id: user.id })
    .select()
    .single()

  if (error) throw error
  return data as Dump
}

export async function getRecentDumps(limit = 10): Promise<Dump[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('dumps')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return (data ?? []) as Dump[]
}
