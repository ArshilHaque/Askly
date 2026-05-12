export type QuestionType =
  | 'short_text'
  | 'long_text'
  | 'multiple_choice'
  | 'dropdown'
  | 'email'
  | 'number'
  | 'rating'
  | 'yes_no'

export interface Form {
  id: string
  user_id: string
  title: string
  slug: string
  status: 'draft' | 'live'
  created_at: string
  updated_at?: string
  deleted_at?: string | null
  design?: Record<string, unknown> | null
}

export interface QuestionSettings {
  placeholder?: string
  max_length?: number
  min?: number
  max?: number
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
  settings?: QuestionSettings | null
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
