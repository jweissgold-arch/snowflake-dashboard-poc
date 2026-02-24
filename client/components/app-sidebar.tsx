"use client"

import { useState, useEffect } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { LayoutDashboard, Database } from "lucide-react"
import { getCurrentUser } from "@/lib/socket"
import { logout } from "@/lib/session"
import type { AppRole } from "@/store"

export type Tab = "overview" | "explorer"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
  appRole: AppRole | null
}

export function AppSidebar({ activeTab, onTabChange, appRole, ...props }: AppSidebarProps) {
  const [username, setUsername] = useState<string | null>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (user) setUsername(user)

    const interval = setInterval(() => {
      const user = getCurrentUser()
      if (user && user !== username) setUsername(user)
    }, 500)

    return () => clearInterval(interval)
  }, [username])

  const getUserInitials = (name: string | null): string => {
    if (!name) return "?"
    const parts = name.split(" ")
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  const isExecutive = appRole === "executive"

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            DB
          </div>
          <div className="flex flex-col gap-0.5 leading-none">
            <span className="font-semibold">Dashboard</span>
            <span className="text-xs text-muted-foreground">POC</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {isExecutive && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={activeTab === "overview"}
                    onClick={() => onTabChange("overview")}
                  >
                    <LayoutDashboard />
                    <span>Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activeTab === "explorer"}
                  onClick={() => onTabChange("explorer")}
                >
                  <Database />
                  <span>Data Explorer</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-3 w-full px-4 py-3 border-t text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground font-medium text-sm">
                {getUserInitials(username)}
              </div>
              <div className="flex flex-col gap-0.5 leading-none min-w-0 flex-1">
                <span className="text-sm font-medium truncate">
                  {username || "Loading..."}
                </span>
                <span className="text-xs text-muted-foreground capitalize">
                  {appRole || "connecting..."}
                </span>
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-52">
            <div className="space-y-2">
              <Button variant="ghost" className="w-full justify-start" onClick={logout}>
                Logout
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </SidebarFooter>
    </Sidebar>
  )
}
