import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Star,
  Sparkles,
  Search,
  Code,
  PenTool,
  BarChart3,
  Share2,
  Headphones,
  DollarSign,
  FileText,
} from "lucide-react"
import Link from "next/link"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  search: Search,
  code: Code,
  "pen-tool": PenTool,
  "bar-chart": BarChart3,
  "share-2": Share2,
  headphones: Headphones,
  "dollar-sign": DollarSign,
  "file-text": FileText,
}

export default async function MarketplacePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: agents } = await supabase.from("agents").select("*").order("is_featured", { ascending: false })

  const { data: userAgents } = await supabase.from("user_agents").select("agent_id").eq("user_id", user!.id)

  const ownedAgentIds = new Set(userAgents?.map((ua) => ua.agent_id) || [])

  const featuredAgents = agents?.filter((a) => a.is_featured) || []
  const allAgents = agents || []

  const categories = [...new Set(agents?.map((a) => a.category) || [])]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">AI Agent Marketplace</h1>
        <p className="text-muted-foreground mt-1">Discover and unlock powerful AI agents for your workflow.</p>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        <Button variant="default" size="sm" className="bg-gradient-to-r from-[#e052a0] to-[#00c9c8] text-white">
          All
        </Button>
        {categories.map((cat) => (
          <Button key={cat} variant="outline" size="sm" className="bg-transparent">
            {cat}
          </Button>
        ))}
      </div>

      {/* Featured Agents */}
      {featuredAgents.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-[#e052a0]" />
            <h2 className="text-xl font-semibold text-foreground">Featured Agents</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredAgents.map((agent) => {
              const IconComponent = iconMap[agent.icon] || Search
              const isOwned = ownedAgentIds.has(agent.id) || agent.is_free

              return (
                <Card
                  key={agent.id}
                  className="bg-gradient-to-br from-card to-card/50 border-border/50 hover:border-[#00c9c8]/50 transition-all group"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-r from-[#e052a0] to-[#00c9c8] flex items-center justify-center">
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      {agent.is_free ? (
                        <Badge className="bg-[#00c9c8]/20 text-[#00c9c8] border-0">Free</Badge>
                      ) : (
                        <Badge variant="outline" className="border-[#e052a0]/50 text-[#e052a0]">
                          ${(agent.price_cents / 100).toFixed(2)}
                        </Badge>
                      )}
                    </div>

                    <h3 className="font-semibold text-foreground text-lg">{agent.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{agent.description}</p>

                    <div className="flex flex-wrap gap-1 mt-3">
                      {agent.capabilities?.slice(0, 3).map((cap: string) => (
                        <span key={cap} className="text-xs px-2 py-0.5 rounded-full bg-accent text-muted-foreground">
                          {cap}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm text-foreground">{agent.rating || "N/A"}</span>
                        <span className="text-xs text-muted-foreground ml-1">({agent.usage_count} uses)</span>
                      </div>

                      {isOwned ? (
                        <Button asChild size="sm" variant="outline" className="bg-transparent">
                          <Link href="/chat">Use Agent</Link>
                        </Button>
                      ) : (
                        <Button asChild size="sm" className="bg-gradient-to-r from-[#e052a0] to-[#00c9c8] text-white">
                          <Link href={`/marketplace/${agent.id}`}>Get Agent</Link>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* All Agents */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">All Agents</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {allAgents.map((agent) => {
            const IconComponent = iconMap[agent.icon] || Search
            const isOwned = ownedAgentIds.has(agent.id) || agent.is_free

            return (
              <Card key={agent.id} className="bg-card/50 border-border/50 hover:border-[#00c9c8]/50 transition-all">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-[#e052a0]/20 to-[#00c9c8]/20 flex items-center justify-center shrink-0">
                      <IconComponent className="h-5 w-5 text-[#00c9c8]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-medium text-foreground truncate">{agent.name}</h3>
                        {agent.is_free ? (
                          <Badge className="bg-[#00c9c8]/20 text-[#00c9c8] border-0 text-xs shrink-0">Free</Badge>
                        ) : (
                          <span className="text-sm font-medium text-[#e052a0] shrink-0">
                            ${(agent.price_cents / 100).toFixed(0)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{agent.description}</p>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-xs text-muted-foreground">{agent.category}</span>
                        {isOwned ? (
                          <Button asChild size="sm" variant="ghost" className="h-7 text-xs">
                            <Link href="/chat">Use</Link>
                          </Button>
                        ) : (
                          <Button
                            asChild
                            size="sm"
                            className="h-7 text-xs bg-[#e052a0] text-white hover:bg-[#e052a0]/90"
                          >
                            <Link href={`/marketplace/${agent.id}`}>Get</Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
