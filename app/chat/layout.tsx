import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ChatSidebar } from "@/components/chat/chat-sidebar"

export default async function ChatLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: conversations } = await supabase
    .from("conversations")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })

  const { data: agents } = await supabase.from("agents").select("*").eq("is_free", true)

  return (
    <div className="min-h-screen bg-background flex">
      <ChatSidebar conversations={conversations || []} agents={agents || []} userId={user.id} />
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  )
}
