"use client"

import { Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { User } from "@supabase/supabase-js"

interface Profile {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  subscription_tier: string | null
  tokens_balance: number | null
}

export function DashboardHeader({ user, profile }: { user: User; profile: Profile | null }) {
  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur flex items-center justify-between px-6 lg:px-8">
      <div className="flex-1 max-w-md ml-12 lg:ml-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search agents, conversations..." className="pl-10 bg-background/50" />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-1 right-1 h-2 w-2 bg-[#e052a0] rounded-full" />
        </Button>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#e052a0]/20 to-[#00c9c8]/20">
          <span className="text-xs text-muted-foreground">Plan:</span>
          <span className="text-sm font-medium text-foreground capitalize">{profile?.subscription_tier || "Free"}</span>
        </div>
      </div>
    </header>
  )
}
