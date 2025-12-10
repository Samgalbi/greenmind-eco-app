import { useState, useEffect } from "react"
import { toast } from "sonner"
import { authApi, userApi, setAuthToken, getAuthToken } from "@/lib/api"
import type { User } from "@/types"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login({ email, password })
      if (!response.token) {
        throw new Error("Token manquant dans la réponse")
      }
      setAuthToken(response.token)
      const profile = await userApi.getProfile()
      setUser(profile)
      setIsAuthenticated(true)
      toast.success("Connexion réussie")
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur de connexion"
      toast.error(message)
      throw err
    }
  }

  const logout = () => {
    setAuthToken(null)
    setUser(null)
    setIsAuthenticated(false)
    toast.success("Déconnexion réussie")
  }

  useEffect(() => {
    const restoreSession = async () => {
      // Check if token exists before trying to restore session
      const token = getAuthToken()
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const profile = await userApi.getProfile()
        setUser(profile)
        setIsAuthenticated(true)
      } catch (err) {
        // Token invalid or expired, clear it
        setAuthToken(null)
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }
    restoreSession()
  }, [])

  return { user, loading, isAuthenticated, login, logout }
}

