import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import BuilderClient from './BuilderClient'

export default async function BuilderPage({ params }: { params: { formId: string } }) {
  const { formId } = params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: form } = await supabase
    .from('forms').select('*').eq('id', formId).eq('user_id', user.id).single()
  if (!form) redirect('/dashboard')

  const { data: questions } = await supabase
    .from('questions').select('*').eq('form_id', formId).order('order_index', { ascending: true })

  return <BuilderClient form={form} initialQuestions={questions ?? []} />
}
