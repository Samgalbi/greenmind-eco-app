import { apiCall } from "@/lib/api"
import type { Category } from "@/types"

export interface CreateCategoryRequest {
  name: string
}

export interface UpdateCategoryRequest {
  name: string
}

export const categoryService = {
  async getAllCategories(): Promise<Category[]> {
    return apiCall<Category[]>("/categories")
  },

  async getCategoryById(id: number): Promise<Category> {
    return apiCall<Category>(`/categories/${id}`)
  },

  async createCategory(data: CreateCategoryRequest): Promise<Category> {
    return apiCall<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  async updateCategory(id: number, data: UpdateCategoryRequest): Promise<Category> {
    return apiCall<Category>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  async deleteCategory(id: number): Promise<void> {
    return apiCall<void>(`/categories/${id}`, {
      method: "DELETE",
    })
  },
}

