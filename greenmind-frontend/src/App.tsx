import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Toaster } from "sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { LoginForm } from "@/components/login-form"
import { useAuth } from "@/hooks/useAuth"
import { ProtectedRoute } from "@/components/ProtectedRoute"
import DashboardPage from "@/pages/dashboard/admin/DashboardPage"
import UsersPage from "@/pages/dashboard/admin/UsersPage"
import CategoriesPage from "@/pages/dashboard/admin/CategoriesPage"
import MissionsPage from "@/pages/dashboard/admin/MissionsPage"
import QuizzesPage from "@/pages/dashboard/admin/QuizzesPage"
import TipsPage from "@/pages/dashboard/admin/TipsPage"
import "./index.css"

function App() {
  const { loading: authLoading, isAuthenticated, login } = useAuth()

  const handleLogin = (values: { email: string; password: string }) => {
    return login(values.email, values.password)
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <TooltipProvider delayDuration={0}>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate to="/admin" replace />
              ) : (
                <div className="min-h-screen bg-background">
                  <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-4 py-12">
                    <div className="text-center space-y-2">
                      <h1 className="text-3xl font-bold tracking-tight text-foreground">
                        GreenMind Admin
                      </h1>
                      <p className="text-sm text-muted-foreground">
                        Connectez-vous pour gérer utilisateurs, missions, quiz et astuces.
                      </p>
                    </div>
                    <LoginForm
                      className="w-full max-w-md"
                      onSubmit={handleLogin}
                    />
                  </div>
                </div>
              )
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <ProtectedRoute>
                <CategoriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/missions"
            element={
              <ProtectedRoute>
                <MissionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/quizzes"
            element={
              <ProtectedRoute>
                <QuizzesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/tips"
            element={
              <ProtectedRoute>
                <TipsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  )
}

export default App
