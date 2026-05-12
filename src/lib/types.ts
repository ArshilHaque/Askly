export type QuestionType =
  | 'short_text'
  | 'long_text'
  | 'multiple_choice'
  | 'email'
  | 'number'
  | 'rating'
  | 'yes_no'

export interface Form {
  id: string
  user_id: string
  title: string
  slug: string
  created_at: string
  design?: Record<string, unknown> | null
}

export interface Question {
  id: string
  form_id: string
  type: QuestionType
  title: string
  description: string
  required: boolean
  order_index: number
  options: string[]
}

export interface Response {
  id: string
  form_id: string
  submitted_at: string
}

export interface Answer {
  id: string
  response_id: string
  question_id: string
  value: string
}
