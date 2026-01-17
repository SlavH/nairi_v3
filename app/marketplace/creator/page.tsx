import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CreatorDashboard } from "@/components/marketplace/creator-dashboard"

export default async function CreatorPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch creator's agents
  const { data: agents } = await supabase
    .from("agents")
    .select("*")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false })

  // Calculate stats (in real app, this would come from a separate analytics table)
  const publishedAgents = agents?.filter((a) => a.is_published) || []
  const totalEarnings = publishedAgents.reduce((sum, a) => sum + (a.total_earnings || 0), 0)
  const totalSales = publishedAgents.reduce((sum, a) => sum + (a.sales_count || 0), 0)
  const totalUsers = publishedAgents.reduce((sum, a) => sum + (a.usage_count || 0), 0)
  const avgRating =
    publishedAgents.length > 0
      ? publishedAgents.reduce((sum, a) => sum + (a.rating || 0), 0) / publishedAgents.length
      : 0

  const stats = {
    totalEarnings,
    totalSales,
    totalUsers,
    averageRating: avgRating,
    earningsChange: 12, // Mock data
    salesChange: 8, // Mock data
  }

  return <CreatorDashboard agents={agents || []} stats={stats} />
}
