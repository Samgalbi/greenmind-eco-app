import { useState, useEffect } from "react"
import { userApi, missionApi, quizApi, tipsApi, statsApi } from "@/lib/api"

export interface DashboardStats {
  totalUsers: number
  totalMissions: number
  totalQuizzes: number
  totalTips: number
  globalCO2Reduced: number
  userPoints: number
}

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalMissions: 0,
    totalQuizzes: 0,
    totalTips: 0,
    globalCO2Reduced: 0,
    userPoints: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        const [users, missions, quizzes, tips, dashboardStats] = await Promise.all([
          userApi.getAll().catch(() => []),
          missionApi.getAllMissions().catch(() => []),
          quizApi.getAllQuizzes().catch(() => []),
          tipsApi.getAllTips().catch(() => []),
          statsApi.getDashboardStats().catch(() => ({ userPoints: 0, globalCO2Reduced: 0, weeklyData: [] })),
        ])

        setStats({
          totalUsers: Array.isArray(users) ? users.length : 0,
          totalMissions: Array.isArray(missions) ? missions.length : 0,
          totalQuizzes: Array.isArray(quizzes) ? quizzes.length : 0,
          totalTips: Array.isArray(tips) ? tips.length : 0,
          globalCO2Reduced: dashboardStats?.globalCO2Reduced || 0,
          userPoints: dashboardStats?.userPoints || 0,
        })
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors du chargement des statistiques")
        console.error("Error fetching dashboard stats:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return { stats, loading, error }
}

