import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
  Mission,
  Quiz,
  Tip,
  Category,
} from "@/types"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api"
const AUTH_TOKEN_KEY = "greenmind_auth_token"

export const getAuthToken = () => {
  if (typeof localStorage === "undefined") return null
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export const setAuthToken = (token: string | null) => {
  if (typeof localStorage === "undefined") return
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token)
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY)
  }
}

export async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers,
    ...options,
  })

  if (!response.ok) {
    let message = `Erreur API (${response.status})`
    try {
      const data = await response.json()
      message = data.message || data.error || message
    } catch (e) {
      // ignore parse errors
    }
    throw new Error(message)
  }

  if (response.status === 204) {
    return {} as T
  }
  return response.json()
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiCall<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload: RegisterPayload) =>
    apiCall<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
}

export const userApi = {
  getProfile: () => apiCall<User>("/users/profile"),
  getAll: () => apiCall<User[]>("/users"),
  delete: (id: number) => apiCall<void>(`/users/${id}`, { method: "DELETE" }),
}

export const missionApi = {
  getAllMissions: () => apiCall<Mission[]>("/missions"),
  create: (payload: {
    title: string
    description: string
    categoryId: number
    duration: number
    points: number
    co2Impact: number
    difficulty: string
  }) =>
    apiCall<Mission>("/missions", { method: "POST", body: JSON.stringify(payload) }),
  update: (
    id: number,
    payload: {
      title: string
      description: string
      categoryId: number
      duration: number
      points: number
      co2Impact: number
      difficulty: string
    },
  ) => apiCall<Mission>(`/missions/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  delete: (id: number) => apiCall<void>(`/missions/${id}`, { method: "DELETE" }),
}

export const quizApi = {
  getAllQuizzes: () => apiCall<Quiz[]>("/quizzes"),
  create: (payload: {
    title: string
    categoryId: number
    difficulty: string
    rewardPoints: number
    co2Impact: number
    questions: {
      content: string
      responses: string[]
      correctResponse: string
    }[]
  }) => apiCall<Quiz>("/quizzes", { method: "POST", body: JSON.stringify(payload) }),
  update: (
    id: number,
    payload: {
      title: string
      categoryId: number
      difficulty: string
      rewardPoints: number
      co2Impact: number
      questions: {
        content: string
        responses: string[]
        correctResponse: string
      }[]
    },
  ) => apiCall<Quiz>(`/quizzes/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  delete: (id: number) => apiCall<void>(`/quizzes/${id}`, { method: "DELETE" }),
}

export const tipsApi = {
  getAllTips: () => apiCall<Tip[]>("/tips"),
  create: (payload: { title: string; categoryId: number; description: string }) =>
    apiCall<Tip>("/tips", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: number, payload: { title: string; categoryId: number; description: string }) =>
    apiCall<Tip>(`/tips/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  delete: (id: number) => apiCall<void>(`/tips/${id}`, { method: "DELETE" }),
}

export const categoryApi = {
  getAll: () => apiCall<Category[]>("/categories"),
  create: (payload: { name: string }) =>
    apiCall<Category>("/categories", { method: "POST", body: JSON.stringify(payload) }),
  delete: (id: number) => apiCall<void>(`/categories/${id}`, { method: "DELETE" }),
}

export const statsApi = {
  getDashboardStats: () =>
    apiCall<{ userPoints: number; globalCO2Reduced: number; weeklyData: { day: string; points: number; co2: number }[] }>(
      "/stats/dashboard",
    ),
}

// Re-export types for convenience
export type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
  Mission,
  Quiz,
  Tip,
  Category,
}

