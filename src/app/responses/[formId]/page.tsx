import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ResponsesView from './ResponsesView'

export default async function ResponsesPage({ params }: { params: { formId: string } }) {
  const { formId } = params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: form } = await supabase
    .from('forms').select('*').eq('id', formId).eq('user_id', user.id).single()
  if (!form) redirect('/dashboard')

  const { data: questions } = await supabase
    .from('questions').select('*').eq('form_id', formId).order('order_index', { ascending: true })

  const { data: responses } = await supabase
    .from('responses').select('*').eq('form_id', formId).order('submitted_at', { ascending: false })

  const responseIds = (responses ?? []).map(r => r.id)
  let answers: Array<{ response_id: string; question_id: string; value: string }> = []
  if (responseIds.length > 0) {
    const { data } = await supabase
      .from('answers').select('response_id, question_id, value').in('response_id', responseIds)
    answers = data ?? []
  }

  return (
    <ResponsesView
      form={form}
      questions={questions ?? []}
      responses={responses ?? []}
      answers={answers}
    />
  )
}
