import { apiCall } from "@/lib/api"
import type { Mission } from "@/types"

export interface CreateMissionRequest {
  title: string
  description: string
  categoryId: number
  duration: number
  points: number
  co2Impact: number
  difficulty: "FACILE" | "MOYENNE" | "DIFFICILE"
}

export interface UpdateMissionRequest {
  title: string
  description: string
  categoryId: number
  duration: number
  points: number
  co2Impact: number
  difficulty: "FACILE" | "MOYENNE" | "DIFFICILE"
}

export const missionService = {
  async getAllMissions(): Promise<Mission[]> {
    return apiCall<Mission[]>("/missions")
  },

  async getMissionById(id: number): Promise<Mission> {
    return apiCall<Mission>(`/missions/${id}`)
  },

  async createMission(data: CreateMissionRequest): Promise<Mission> {
    return apiCall<Mission>("/missions", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  async updateMission(id: number, data: UpdateMissionRequest): Promise<Mission> {
    return apiCall<Mission>(`/missions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  },

  async deleteMission(id: number): Promise<void> {
    return apiCall<void>(`/missions/${id}`, {
      method: "DELETE",
    })
  },
}

