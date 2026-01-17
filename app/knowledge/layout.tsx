import type React from "react"
import { DashboardSidebar } from "@/components/dashboard/sidebar"

export default function KnowledgeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar />
      <main className="flex-1 lg:ml-64">{children}</main>
    </div>
  )
}
