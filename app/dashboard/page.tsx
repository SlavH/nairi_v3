import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { MessageSquare, Store, Zap, TrendingUp, Clock, Bot } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user!.id).single()

  const { data: conversations } = await supabase
    .from("conversations")
    .select("*")
    .eq("user_id", user!.id)
    .order("updated_at", { ascending: false })
    .limit(5)

  const { data: userAgents } = await supabase.from("user_agents").select("*, agents(*)").eq("user_id", user!.id)

  const { data: freeAgents } = await supabase.from("agents").select("*").eq("is_free", true).limit(3)

  const stats = [
    {
      title: "Tokens Balance",
      value: profile?.tokens_balance ?? 100,
      icon: Zap,
      change: "+10 today",
      color: "from-[#e052a0] to-[#ff6b9d]",
    },
    {
      title: "Active Agents",
      value: (userAgents?.length ?? 0) + (freeAgents?.length ?? 0),
      icon: Bot,
      change: `${freeAgents?.length ?? 0} free`,
      color: "from-[#00c9c8] to-[#4fd1c5]",
    },
    {
      title: "Conversations",
      value: conversations?.length ?? 0,
      icon: MessageSquare,
      change: "This week",
      color: "from-[#8b5cf6] to-[#a78bfa]",
    },
    {
      title: "Usage Time",
      value: "2.5h",
      icon: Clock,
      change: "This month",
      color: "from-[#f59e0b] to-[#fbbf24]",
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {profile?.full_name?.split(" ")[0] || "User"}
        </h1>
        <p className="text-muted-foreground mt-1">Here&apos;s what&apos;s happening with your AI agents today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-card/50 border-border/50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-foreground">Quick Actions</CardTitle>
            <CardDescription>Start working with your AI agents</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="w-full justify-start bg-gradient-to-r from-[#e052a0] to-[#00c9c8] text-white">
              <Link href="/chat">
                <MessageSquare className="h-4 w-4 mr-2" />
                Start New Conversation
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start bg-transparent">
              <Link href="/marketplace">
                <Store className="h-4 w-4 mr-2" />
                Browse Marketplace
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start bg-transparent">
              <Link href="/dashboard/billing">
                <TrendingUp className="h-4 w-4 mr-2" />
                Upgrade Plan
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Conversations */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-foreground">Recent Conversations</CardTitle>
            <CardDescription>Your latest AI interactions</CardDescription>
          </CardHeader>
          <CardContent>
            {conversations && conversations.length > 0 ? (
              <div className="space-y-3">
                {conversations.map((conv) => (
                  <Link
                    key={conv.id}
                    href={`/chat/${conv.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-[#e052a0]/20 to-[#00c9c8]/20 flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-[#00c9c8]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{conv.title}</p>
                      <p className="text-xs text-muted-foreground">{new Date(conv.updated_at).toLocaleDateString()}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/50" />
                <p className="text-muted-foreground mt-2">No conversations yet</p>
                <Button asChild className="mt-4 bg-transparent" variant="outline">
                  <Link href="/chat">Start Chatting</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Available Agents */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Your Agents</CardTitle>
              <CardDescription>AI agents available for you to use</CardDescription>
            </div>
            <Button asChild variant="outline">
              <Link href="/marketplace">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {freeAgents?.map((agent) => (
              <div
                key={agent.id}
                className="p-4 rounded-xl border border-border/50 bg-background/50 hover:border-[#00c9c8]/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-[#e052a0] to-[#00c9c8] flex items-center justify-center text-white font-bold">
                    {agent.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{agent.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{agent.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#00c9c8]/20 text-[#00c9c8]">Free</span>
                      <span className="text-xs text-muted-foreground">{agent.category}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
