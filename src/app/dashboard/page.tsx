import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: forms } = await supabase
    .from('forms')
    .select('*')
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })

  const formIds = (forms ?? []).map(f => f.id)
  const responseCounts: Record<string, number> = {}

  if (formIds.length > 0) {
    const { data: counts } = await supabase
      .from('responses')
      .select('form_id')
      .in('form_id', formIds)
    for (const row of counts ?? []) {
      responseCounts[row.form_id] = (responseCounts[row.form_id] ?? 0) + 1
    }
  }

  const formsWithCounts = (forms ?? []).map(f => ({
    ...f,
    response_count: responseCounts[f.id] ?? 0,
  }))

  return <DashboardClient forms={formsWithCounts} userId={user.id} />
}
