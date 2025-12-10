import { useState, useEffect } from "react"
import { SearchIcon } from "lucide-react"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Input } from "@/components/ui/input"
import { UsersTable } from "@/components/users-table"
import { userService } from "@/services/admin/user.service"
import type { User } from "@/types"
import { toast } from "sonner"

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    let filtered = [...users]

    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (user) =>
          user.name.toLowerCase().includes(query) ||
          user.email.toLowerCase().includes(query)
      )
    }

    setFilteredUsers(filtered)
  }, [searchQuery, users])

  const loadUsers = async () => {
    try {
      setIsLoading(true)
      const data = await userService.getAllUsers()
      setUsers(data)
      setFilteredUsers(data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec du chargement des utilisateurs")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <div className="flex items-center justify-between px-4 lg:px-6">
          <div className="relative flex-1 max-w-sm">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher des utilisateurs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <div className="px-4 lg:px-6">
          {isLoading ? (
            <div className="rounded-lg border p-8 text-center">
              <p className="text-muted-foreground">Chargement...</p>
            </div>
          ) : (
            <UsersTable
              data={filteredUsers}
              onDeleted={(id) => {
                setUsers((prev) => prev.filter((u) => u.id !== id))
                setFilteredUsers((prev) => prev.filter((u) => u.id !== id))
              }}
            />
          )}
        </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

