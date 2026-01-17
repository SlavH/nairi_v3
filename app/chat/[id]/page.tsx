import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { ChatInterface } from "@/components/chat/chat-interface"

export default async function ChatConversationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: conversation } = await supabase.from("conversations").select("*").eq("id", id).single()

  if (!conversation || conversation.user_id !== user.id) {
    notFound()
  }

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true })

  return <ChatInterface conversation={conversation} initialMessages={messages || []} userId={user.id} />
}
