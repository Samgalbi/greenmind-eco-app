import { apiCall } from "@/lib/api"
import type { User } from "@/types"

export interface CreateUserRequest {
  name: string
  email: string
  password: string
  role: "USER" | "ADMIN"
}

export interface UpdateUserRequest {
  name?: string
  email?: string
  password?: string
  role?: "USER" | "ADMIN"
  points?: number
}

export const userService = {
  async getAllUsers(): Promise<User[]> {
    return apiCall<User[]>("/users")
  },

  async getUserById(id: number): Promise<User> {
    return apiCall<User>(`/users/${id}`)
  },

  async createUser(data: CreateUserRequest): Promise<User> {
    return apiCall<User>("/users", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  async updateUser(id: number, data: UpdateUserRequest): Promise<User> {
    return apiCall<User>(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  async deleteUser(id: number): Promise<void> {
    return apiCall<void>(`/users/${id}`, {
      method: "DELETE",
    })
  },
}

