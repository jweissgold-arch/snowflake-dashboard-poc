"use client"

import { useEffect, useState } from "react"
import { AppSidebar, type Tab } from "@/components/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ThemeToggle } from "@/components/theme-toggle"
import { ConnectionBanner } from "@/components/connection-banner"
import { AppStoreProvider, useAppStore, type AppRole } from "@/store"
import { getSocket } from "@/lib/socket"
import OverviewPage from "@/pages/overview/page"
import DataExplorerPage from "@/pages/data-explorer/page"

function AppContent() {
  const { state, dispatch } = useAppStore()
  const [activeTab, setActiveTab] = useState<Tab>("explorer")

  // Listen for the server:connected event to get user + role
  useEffect(() => {
    const socket = getSocket()
    const handler = (data: { user?: string; role?: string }) => {
      if (data?.user && data?.role) {
        dispatch({ type: "SET_USER", user: data.user, role: data.role as AppRole })
        if (data.role === "executive") {
          setActiveTab("overview")
        }
      }
    }
    socket.on("server:connected", handler)
    return () => {
      socket.off("server:connected", handler)
    }
  }, [dispatch])

  // If analyst tries to view overview, redirect to explorer
  useEffect(() => {
    if (state.role === "analyst" && activeTab === "overview") {
      setActiveTab("explorer")
    }
  }, [state.role, activeTab])

  const tabLabel: Record<Tab, string> = {
    overview: "Overview",
    explorer: "Data Explorer",
  }

  return (
    <div
      className="min-h-screen bg-background text-foreground font-sans antialiased"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <SidebarProvider>
        <AppSidebar activeTab={activeTab} onTabChange={setActiveTab} appRole={state.role} />
        <SidebarInset className="h-full flex flex-col overflow-hidden min-h-0">
          <ConnectionBanner />
          <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4 bg-background sticky top-0 z-50 min-w-0 overflow-x-hidden">
            <div className="flex items-center gap-2 min-w-0">
              <SidebarTrigger className="-ml-1 shrink-0" />
              <Separator orientation="vertical" className="mr-2 h-4 shrink-0" />
              <div className="font-semibold truncate">{tabLabel[activeTab]}</div>
            </div>
            <div className="flex items-center shrink-0">
              <ThemeToggle />
            </div>
          </header>

          <main className="flex flex-1 flex-col gap-4 p-4 overflow-y-auto overflow-x-hidden min-w-0 min-h-0 h-full">
            {activeTab === "overview" ? <OverviewPage /> : <DataExplorerPage />}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}

export default function App() {
  return (
    <AppStoreProvider>
      <AppContent />
    </AppStoreProvider>
  )
}
