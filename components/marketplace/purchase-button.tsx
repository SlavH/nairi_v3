"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

interface Agent {
  id: string
  name: string
  price_cents: number
  is_free: boolean
}

export function PurchaseButton({ agent, userId }: { agent: Agent; userId: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handlePurchase = async () => {
    setIsLoading(true)

    if (agent.is_free) {
      // Just add to user_agents for free agents
      const supabase = createClient()
      const { error } = await supabase.from("user_agents").insert({
        user_id: userId,
        agent_id: agent.id,
      })

      if (!error) {
        router.refresh()
      }
    } else {
      // Redirect to Stripe checkout for paid agents
      router.push(`/checkout/${agent.id}`)
    }

    setIsLoading(false)
  }

  return (
    <Button
      onClick={handlePurchase}
      disabled={isLoading}
      className="w-full bg-gradient-to-r from-[#e052a0] to-[#00c9c8] text-white hover:opacity-90"
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Processing...
        </>
      ) : agent.is_free ? (
        "Get Free Agent"
      ) : (
        `Purchase for $${(agent.price_cents / 100).toFixed(2)}`
      )}
    </Button>
  )
}
