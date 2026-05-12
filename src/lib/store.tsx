'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'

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
  title: string
  slug: string
  createdAt: string
}

export interface Question {
  id: string
  formId: string
  type: QuestionType
  title: string
  description: string
  required: boolean
  orderIndex: number
  options: string[]
}

export interface Response {
  id: string
  formId: string
  submittedAt: string
}

export interface Answer {
  id: string
  responseId: string
  questionId: string
  value: string
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const SEED_FORMS: Form[] = [
  { id: 'form-1', title: 'Customer Feedback Survey', slug: 'customer-feedback', createdAt: '2025-04-10T10:00:00Z' },
  { id: 'form-2', title: 'Product Interest Form', slug: 'product-interest', createdAt: '2025-04-20T14:30:00Z' },
  { id: 'form-3', title: 'Team Pulse Check', slug: 'team-pulse', createdAt: '2025-05-01T09:15:00Z' },
]

const SEED_QUESTIONS: Record<string, Question[]> = {
  'form-1': [
    { id: 'q1-1', formId: 'form-1', type: 'short_text', title: 'What is your name?', description: '', required: true, orderIndex: 0, options: [] },
    { id: 'q1-2', formId: 'form-1', type: 'email', title: 'What is your email address?', description: 'We\'ll only use this to follow up if needed.', required: true, orderIndex: 1, options: [] },
    { id: 'q1-3', formId: 'form-1', type: 'rating', title: 'How would you rate your overall experience?', description: '', required: true, orderIndex: 2, options: [] },
    { id: 'q1-4', formId: 'form-1', type: 'multiple_choice', title: 'Which feature do you use most?', description: '', required: false, orderIndex: 3, options: ['Dashboard', 'Analytics', 'Integrations', 'API'] },
    { id: 'q1-5', formId: 'form-1', type: 'long_text', title: 'Any additional comments or suggestions?', description: 'Be as detailed as you like.', required: false, orderIndex: 4, options: [] },
  ],
  'form-2': [
    { id: 'q2-1', formId: 'form-2', type: 'short_text', title: 'What\'s your first name?', description: '', required: true, orderIndex: 0, options: [] },
    { id: 'q2-2', formId: 'form-2', type: 'multiple_choice', title: 'Which plan are you most interested in?', description: '', required: true, orderIndex: 1, options: ['Starter (Free)', 'Pro ($29/mo)', 'Business ($99/mo)', 'Enterprise'] },
    { id: 'q2-3', formId: 'form-2', type: 'yes_no', title: 'Are you currently using a competing product?', description: '', required: false, orderIndex: 2, options: [] },
    { id: 'q2-4', formId: 'form-2', type: 'number', title: 'How many team members would use this?', description: '', required: false, orderIndex: 3, options: [] },
  ],
  'form-3': [
    { id: 'q3-1', formId: 'form-3', type: 'rating', title: 'How are you feeling this week?', description: '1 = Overwhelmed, 5 = Great', required: true, orderIndex: 0, options: [] },
    { id: 'q3-2', formId: 'form-3', type: 'yes_no', title: 'Are you blocked on anything?', description: '', required: true, orderIndex: 1, options: [] },
    { id: 'q3-3', formId: 'form-3', type: 'long_text', title: 'What\'s your biggest win this week?', description: '', required: false, orderIndex: 2, options: [] },
    { id: 'q3-4', formId: 'form-3', type: 'multiple_choice', title: 'What could we improve as a team?', description: '', required: false, orderIndex: 3, options: ['Communication', 'Processes', 'Tools & tech', 'Culture', 'Work-life balance'] },
  ],
}

const SEED_RESPONSES: Record<string, Response[]> = {
  'form-1': [
    { id: 'r1-1', formId: 'form-1', submittedAt: '2025-05-01T11:20:00Z' },
    { id: 'r1-2', formId: 'form-1', submittedAt: '2025-05-02T14:05:00Z' },
    { id: 'r1-3', formId: 'form-1', submittedAt: '2025-05-03T09:45:00Z' },
  ],
  'form-2': [
    { id: 'r2-1', formId: 'form-2', submittedAt: '2025-05-04T16:30:00Z' },
    { id: 'r2-2', formId: 'form-2', submittedAt: '2025-05-05T10:10:00Z' },
  ],
  'form-3': [],
}

const SEED_ANSWERS: Record<string, Answer[]> = {
  'r1-1': [
    { id: 'a1', responseId: 'r1-1', questionId: 'q1-1', value: 'Alice Johnson' },
    { id: 'a2', responseId: 'r1-1', questionId: 'q1-2', value: 'alice@example.com' },
    { id: 'a3', responseId: 'r1-1', questionId: 'q1-3', value: '5' },
    { id: 'a4', responseId: 'r1-1', questionId: 'q1-4', value: 'Dashboard' },
    { id: 'a5', responseId: 'r1-1', questionId: 'q1-5', value: 'Love the product! Would be great to have more export options.' },
  ],
  'r1-2': [
    { id: 'a6', responseId: 'r1-2', questionId: 'q1-1', value: 'Bob Smith' },
    { id: 'a7', responseId: 'r1-2', questionId: 'q1-2', value: 'bob@company.io' },
    { id: 'a8', responseId: 'r1-2', questionId: 'q1-3', value: '4' },
    { id: 'a9', responseId: 'r1-2', questionId: 'q1-4', value: 'Analytics' },
    { id: 'a10', responseId: 'r1-2', questionId: 'q1-5', value: 'The onboarding could be smoother.' },
  ],
  'r1-3': [
    { id: 'a11', responseId: 'r1-3', questionId: 'q1-1', value: 'Carol White' },
    { id: 'a12', responseId: 'r1-3', questionId: 'q1-2', value: 'carol@startup.co' },
    { id: 'a13', responseId: 'r1-3', questionId: 'q1-3', value: '3' },
    { id: 'a14', responseId: 'r1-3', questionId: 'q1-4', value: 'API' },
    { id: 'a15', responseId: 'r1-3', questionId: 'q1-5', value: '' },
  ],
  'r2-1': [
    { id: 'a16', responseId: 'r2-1', questionId: 'q2-1', value: 'David' },
    { id: 'a17', responseId: 'r2-1', questionId: 'q2-2', value: 'Pro ($29/mo)' },
    { id: 'a18', responseId: 'r2-1', questionId: 'q2-3', value: 'Yes' },
    { id: 'a19', responseId: 'r2-1', questionId: 'q2-4', value: '12' },
  ],
  'r2-2': [
    { id: 'a20', responseId: 'r2-2', questionId: 'q2-1', value: 'Emma' },
    { id: 'a21', responseId: 'r2-2', questionId: 'q2-2', value: 'Business ($99/mo)' },
    { id: 'a22', responseId: 'r2-2', questionId: 'q2-3', value: 'No' },
    { id: 'a23', responseId: 'r2-2', questionId: 'q2-4', value: '45' },
  ],
}

// ─── Store context ─────────────────────────────────────────────────────────────

interface StoreState {
  forms: Form[]
  questions: Record<string, Question[]>
  responses: Record<string, Response[]>
  answers: Record<string, Answer[]>
  createForm: (title: string) => Form
  deleteForm: (id: string) => void
  updateFormTitle: (id: string, title: string) => void
  getForm: (id: string) => Form | undefined
  getFormBySlug: (slug: string) => Form | undefined
  getQuestions: (formId: string) => Question[]
  addQuestion: (formId: string, type: QuestionType) => Question
  updateQuestion: (id: string, changes: Partial<Question>) => void
  deleteQuestion: (id: string) => void
  reorderQuestions: (formId: string, questions: Question[]) => void
  getResponses: (formId: string) => Response[]
  getAnswers: (responseId: string) => Answer[]
  submitResponse: (formId: string, answerMap: Record<string, string>) => void
}

const StoreContext = createContext<StoreState | null>(null)

let idCounter = 1000
function uid() { return `gen-${++idCounter}` }

function slugify(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).slice(2, 6)
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [forms, setForms] = useState<Form[]>(SEED_FORMS)
  const [questions, setQuestions] = useState<Record<string, Question[]>>(SEED_QUESTIONS)
  const [responses, setResponses] = useState<Record<string, Response[]>>(SEED_RESPONSES)
  const [answers, setAnswers] = useState<Record<string, Answer[]>>(SEED_ANSWERS)

  const getForm = useCallback((id: string) => forms.find(f => f.id === id), [forms])
  const getFormBySlug = useCallback((slug: string) => forms.find(f => f.slug === slug), [forms])
  const getQuestions = useCallback((formId: string) => (questions[formId] ?? []).slice().sort((a, b) => a.orderIndex - b.orderIndex), [questions])
  const getResponses = useCallback((formId: string) => responses[formId] ?? [], [responses])
  const getAnswers = useCallback((responseId: string) => answers[responseId] ?? [], [answers])

  const createForm = useCallback((title: string): Form => {
    const form: Form = { id: uid(), title, slug: slugify(title), createdAt: new Date().toISOString() }
    setForms(prev => [form, ...prev])
    setQuestions(prev => ({ ...prev, [form.id]: [] }))
    setResponses(prev => ({ ...prev, [form.id]: [] }))
    return form
  }, [])

  const deleteForm = useCallback((id: string) => {
    setForms(prev => prev.filter(f => f.id !== id))
  }, [])

  const updateFormTitle = useCallback((id: string, title: string) => {
    setForms(prev => prev.map(f => f.id === id ? { ...f, title } : f))
  }, [])

  const addQuestion = useCallback((formId: string, type: QuestionType): Question => {
    const existing = questions[formId] ?? []
    const q: Question = {
      id: uid(),
      formId,
      type,
      title: '',
      description: '',
      required: false,
      orderIndex: existing.length,
      options: type === 'multiple_choice' ? ['Option 1', 'Option 2'] : [],
    }
    setQuestions(prev => ({ ...prev, [formId]: [...(prev[formId] ?? []), q] }))
    return q
  }, [questions])

  const updateQuestion = useCallback((id: string, changes: Partial<Question>) => {
    setQuestions(prev => {
      const updated = { ...prev }
      for (const formId of Object.keys(updated)) {
        updated[formId] = updated[formId].map(q => q.id === id ? { ...q, ...changes } : q)
      }
      return updated
    })
  }, [])

  const deleteQuestion = useCallback((id: string) => {
    setQuestions(prev => {
      const updated = { ...prev }
      for (const formId of Object.keys(updated)) {
        updated[formId] = updated[formId].filter(q => q.id !== id)
      }
      return updated
    })
  }, [])

  const reorderQuestions = useCallback((formId: string, reordered: Question[]) => {
    setQuestions(prev => ({ ...prev, [formId]: reordered }))
  }, [])

  const submitResponse = useCallback((formId: string, answerMap: Record<string, string>) => {
    const responseId = uid()
    const response: Response = { id: responseId, formId, submittedAt: new Date().toISOString() }
    setResponses(prev => ({ ...prev, [formId]: [...(prev[formId] ?? []), response] }))
    const newAnswers: Answer[] = Object.entries(answerMap).map(([questionId, value]) => ({
      id: uid(), responseId, questionId, value,
    }))
    setAnswers(prev => ({ ...prev, [responseId]: newAnswers }))
  }, [])

  return (
    <StoreContext.Provider value={{
      forms, questions, responses, answers,
      createForm, deleteForm, updateFormTitle,
      getForm, getFormBySlug,
      getQuestions, addQuestion, updateQuestion, deleteQuestion, reorderQuestions,
      getResponses, getAnswers, submitResponse,
    }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
