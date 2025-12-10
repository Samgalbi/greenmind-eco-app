import { apiCall } from "@/lib/api"
import type { Quiz } from "@/types"

export interface QuestionRequest {
  content: string
  responses: string[]
  correctResponse: string
}

export interface CreateQuizRequest {
  title: string
  categoryId: number
  difficulty: "FACILE" | "MOYENNE" | "DIFFICILE"
  rewardPoints: number
  co2Impact: number
  questions: QuestionRequest[]
}

export interface UpdateQuizRequest {
  title: string
  categoryId: number
  difficulty: "FACILE" | "MOYENNE" | "DIFFICILE"
  rewardPoints: number
  co2Impact: number
  questions: QuestionRequest[]
}

export const quizService = {
  async getAllQuizzes(): Promise<Quiz[]> {
    return apiCall<Quiz[]>("/quizzes")
  },

  async getQuizById(id: number): Promise<Quiz> {
    return apiCall<Quiz>(`/quizzes/${id}`)
  },

  async createQuiz(data: CreateQuizRequest): Promise<Quiz> {
    return apiCall<Quiz>("/quizzes", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  async updateQuiz(id: number, data: UpdateQuizRequest): Promise<Quiz> {
    return apiCall<Quiz>(`/quizzes/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  async deleteQuiz(id: number): Promise<void> {
    return apiCall<void>(`/quizzes/${id}`, {
      method: "DELETE",
    })
  },
}

