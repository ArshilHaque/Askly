import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import RespondentView from './RespondentView'

export default async function FormPage({ params }: { params: { slug: string } }) {
  const { slug } = params
  const supabase = await createClient()

  const { data: form } = await supabase
    .from('forms').select('*').eq('slug', slug).is('deleted_at', null).single()

  if (!form) notFound()
  if (form.status !== 'live') notFound()

  const { data: questions } = await supabase
    .from('questions').select('*').eq('form_id', form.id).order('order_index', { ascending: true })

  return <RespondentView form={form} questions={questions ?? []} />
}
