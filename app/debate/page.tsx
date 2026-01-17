import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DebateInterface } from "@/components/debate/debate-interface"

export default async function DebatePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's debate sessions
  const { data: sessions } = await supabase
    .from("debate_sessions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(10)

  return <DebateInterface sessions={sessions || []} userId={user.id} />
}
