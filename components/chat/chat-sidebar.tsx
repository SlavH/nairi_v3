"use client"

import type React from "react"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import Image from "next/image"
import { Plus, MessageSquare, Home, Trash2, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface Conversation {
  id: string
  title: string
  updated_at: string
}

interface Agent {
  id: string
  name: string
  description: string
  category: string
}

export function ChatSidebar({
  conversations,
  agents,
  userId,
}: {
  conversations: Conversation[]
  agents: Agent[]
  userId: string
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  const createNewConversation = async () => {
    setIsCreating(true)
    const supabase = createClient()

    const { data, error } = await supabase
      .from("conversations")
      .insert({
        user_id: userId,
        title: "New Conversation",
      })
      .select()
      .single()

    if (data && !error) {
      router.push(`/chat/${data.id}`)
      router.refresh()
    }
    setIsCreating(false)
    setIsOpen(false)
  }

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const supabase = createClient()
    await supabase.from("conversations").delete().eq("id", id)
    router.refresh()

    if (pathname === `/chat/${id}`) {
      router.push("/chat")
    }
  }

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsOpen(false)} />}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 w-72 bg-card border-r border-border flex flex-col transition-transform duration-300",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="flex items-center gap-2">
              <Image src="/images/nairi-logo-header.png" alt="Nairi" width={32} height={32} unoptimized />
              <span className="text-lg font-bold bg-gradient-to-r from-[#e052a0] to-[#00c9c8] bg-clip-text text-transparent">
                Nairi Chat
              </span>
            </Link>
            <Button asChild variant="ghost" size="icon">
              <Link href="/dashboard">
                <Home className="h-5 w-5" />
              </Link>
            </Button>
          </div>

          <Button
            onClick={createNewConversation}
            disabled={isCreating}
            className="w-full bg-gradient-to-r from-[#e052a0] to-[#00c9c8] text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            {isCreating ? "Creating..." : "New Chat"}
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Recent Conversations */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Conversations</h3>
            <div className="space-y-1">
              {conversations.length > 0 ? (
                conversations.map((conv) => (
                  <Link
                    key={conv.id}
                    href={`/chat/${conv.id}`}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors group",
                      pathname === `/chat/${conv.id}`
                        ? "bg-gradient-to-r from-[#e052a0]/20 to-[#00c9c8]/20 text-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" />
                    <span className="truncate flex-1">{conv.title}</span>
                    <button
                      onClick={(e) => deleteConversation(conv.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-opacity"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-muted-foreground px-3 py-2">No conversations yet</p>
              )}
            </div>
          </div>

          {/* Available Agents */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Free Agents</h3>
            <div className="space-y-1">
              {agents.slice(0, 5).map((agent) => (
                <div
                  key={agent.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground"
                >
                  <div className="h-6 w-6 rounded bg-gradient-to-r from-[#e052a0]/30 to-[#00c9c8]/30 flex items-center justify-center text-xs font-medium text-foreground">
                    {agent.name[0]}
                  </div>
                  <span className="truncate">{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <Button asChild variant="outline" className="w-full bg-transparent">
            <Link href="/marketplace">Browse More Agents</Link>
          </Button>
        </div>
      </aside>
    </>
  )
}
