import * as React from "react"
import { Link, useLocation } from "react-router-dom"
import {
  LayoutDashboardIcon,
  FolderTreeIcon,
  TargetIcon,
  BookOpenIcon,
  LightbulbIcon,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useAuth } from "@/hooks/useAuth"

const DEFAULT_AVATAR_URL = "https://res.cloudinary.com/dhljrahke/image/upload/v1763300610/avatar_desfsl.jpg"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { logout, user } = useAuth()
  const location = useLocation()

  const navMain = [
    {
      title: "Dashboard",
      url: "/admin",
      icon: LayoutDashboardIcon,
    },
    {
      title: "Catégories",
      url: "/admin/categories",
      icon: FolderTreeIcon,
    },
    {
      title: "Missions",
      url: "/admin/missions",
      icon: TargetIcon,
    },
    {
      title: "Quiz",
      url: "/admin/quizzes",
      icon: BookOpenIcon,
    },
    {
      title: "Astuces",
      url: "/admin/tips",
      icon: LightbulbIcon,
    },
  ]

  const userData = {
    name: user?.name || "Admin",
    email: user?.email || "",
    avatar: DEFAULT_AVATAR_URL,
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link to="/admin">
                <span className="text-base font-semibold">GreenMind Admin</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} onLogout={logout} />
      </SidebarFooter>
    </Sidebar>
  )
}

