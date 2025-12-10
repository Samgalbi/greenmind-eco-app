import { useState, useEffect } from "react"
import { toast } from "sonner"
import { userApi, missionApi, quizApi, tipsApi, categoryApi } from "@/lib/api"
import type { User, Mission, Quiz, Tip, Category } from "@/types"

export function useAdminData(isAuthenticated: boolean) {
  const [users, setUsers] = useState<User[]>([])
  const [missions, setMissions] = useState<Mission[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [tips, setTips] = useState<Tip[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }

    try {
      const [usersRes, missionsRes, quizzesRes, tipsRes, categoriesRes] =
        await Promise.all([
          userApi.getAll(),
          missionApi.getAllMissions(),
          quizApi.getAllQuizzes(),
          tipsApi.getAllTips(),
          categoryApi.getAll(),
        ])
      setUsers(usersRes)
      setMissions(missionsRes)
      setQuizzes(quizzesRes)
      setTips(tipsRes)
      setCategories(categoriesRes)
    } catch (err) {
      console.error(err)
      const errorMessage = err instanceof Error ? err.message : "Erreur inconnue"
      if (errorMessage.includes("403")) {
        toast.error("Accès refusé. Veuillez vous reconnecter.")
      } else {
        toast.error("Impossible de charger les données admin")
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchData()
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated])

  return {
    users,
    missions,
    quizzes,
    tips,
    categories,
    loading,
    setUsers,
    setMissions,
    setQuizzes,
    setTips,
    setCategories,
    refetch: fetchData,
  }
}

