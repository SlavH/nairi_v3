import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { CreateAgentForm } from "@/components/marketplace/create-agent-form"

export default async function CreateAgentPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Create AI Agent</h1>
        <p className="text-muted-foreground mt-1">Build and publish your own AI agent to the marketplace.</p>
      </div>
      <CreateAgentForm userId={user.id} />
    </div>
  )
}
