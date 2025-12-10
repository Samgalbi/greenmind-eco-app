import { apiCall } from "@/lib/api"
import type { Tip } from "@/types"

export interface CreateTipRequest {
  title: string
  description: string
  categoryId: number
}

export interface UpdateTipRequest {
  title: string
  description: string
  categoryId: number
}

export const tipService = {
  async getAllTips(): Promise<Tip[]> {
    return apiCall<Tip[]>("/tips")
  },

  async getTipById(id: number): Promise<Tip> {
    return apiCall<Tip>(`/tips/${id}`)
  },

  async createTip(data: CreateTipRequest): Promise<Tip> {
    return apiCall<Tip>("/tips", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  async updateTip(id: number, data: UpdateTipRequest): Promise<Tip> {
    return apiCall<Tip>(`/tips/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  async deleteTip(id: number): Promise<void> {
    return apiCall<void>(`/tips/${id}`, {
      method: "DELETE",
    })
  },
}

