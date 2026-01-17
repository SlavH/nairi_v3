import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Image from "next/image"
import { MessageSquare, Sparkles, Code, Search } from "lucide-react"

export default async function ChatPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Create a new conversation and redirect
  const { data: newConversation } = await supabase
    .from("conversations")
    .insert({
      user_id: user.id,
      title: "New Conversation",
    })
    .select()
    .single()

  if (newConversation) {
    redirect(`/chat/${newConversation.id}`)
  }

  return (
    <div className="flex-1 flex items-center justify-center p-6">
      <div className="max-w-2xl text-center space-y-8">
        <Image
          src="/images/nairi-logo-header.png"
          alt="Nairi"
          width={100}
          height={100}
          className="mx-auto"
          unoptimized
        />
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#e052a0] to-[#00c9c8] bg-clip-text text-transparent">
            Welcome to Nairi Chat
          </h1>
          <p className="text-muted-foreground mt-2">Your intelligent AI companion ready to help with any task.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { icon: Sparkles, title: "Creative Writing", desc: "Stories, poems, content" },
            { icon: Code, title: "Code Assistance", desc: "Debug, explain, optimize" },
            { icon: Search, title: "Research", desc: "Analysis and summaries" },
            { icon: MessageSquare, title: "Conversation", desc: "Chat about anything" },
          ].map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl border border-border/50 bg-card/50 text-left hover:border-[#00c9c8]/50 transition-colors"
            >
              <item.icon className="h-6 w-6 text-[#00c9c8] mb-2" />
              <h3 className="font-medium text-foreground">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
