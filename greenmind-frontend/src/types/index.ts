// Types et interfaces pour l'application GreenMind Admin

export interface User {
  id: number
  name: string
  email: string
  points: number
  level: number
  co2Reduced: number
  role?: string
  createdAt?: string
}

export interface Category {
  id: number
  name: string
  description?: string
}

export interface Mission {
  id: number
  title: string
  description: string
  category?: Category
  categoryId?: number
  duration: number
  points: number
  co2Impact: number
  difficulty: string
}

export interface Quiz {
  id: number
  title: string
  category?: Category
  categoryId?: number
  difficulty: string
  rewardPoints: number
  co2Impact: number
  questions?: Question[]
}

export interface Question {
  id: number
  content: string
  responses: string[]
  correctResponse: string
}

export interface Tip {
  id: number
  title: string
  description: string
  content?: string
  category?: Category
  categoryId?: number
  likes: number
  createdAt?: string
}

export interface AuthResponse {
  token?: string
  email: string
  emailVerified: boolean
  message: string
  role?: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  surname?: string
  address?: string
}

export interface MissionFormData {
  title: string
  description: string
  categoryId: number
  duration: number
  points: number
  co2Impact: number
  difficulty: string
}

export interface QuizFormData {
  title: string
  categoryId: number
  difficulty: string
  rewardPoints: number
  co2Impact: number
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correct: string
}

export interface TipFormData {
  title: string
  description: string
  categoryId: number
}

