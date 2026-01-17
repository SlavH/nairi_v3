"use client"

import type React from "react"
import Image from "next/image"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Send, Bot, User, Loader2, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { useEffect, useRef, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { ChatModeSelector, type ChatMode } from "./chat-mode-selector"
import { ConfidenceIndicator } from "./confidence-indicator"

interface Message {
  id: string
  conversation_id: string
  user_id: string
  role: string
  content: string
  created_at: string
  metadata?: {
    confidence?: number
    provider?: string
    mode?: string
  }
}

interface Conversation {
  id: string
  title: string
  user_id: string
}

export function ChatInterface({
  conversation,
  initialMessages,
  userId,
}: {
  conversation: Conversation
  initialMessages: Message[]
  userId: string
}) {
  const router = useRouter()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [input, setInput] = useState("")
  const [chatMode, setChatMode] = useState<ChatMode>("default")

  const formattedInitialMessages = initialMessages.map((m) => ({
    id: m.id,
    role: m.role as "user" | "assistant",
    content: m.content,
  }))

  const { messages, sendMessage, status, error, reload } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { conversationId: conversation.id, mode: chatMode },
    }),
    initialMessages: formattedInitialMessages,
  })

  const isLoading = status === "in_progress"

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const updateTitle = async () => {
      if (messages.length === 1 && messages[0].role === "user" && conversation.title === "New Conversation") {
        const supabase = createClient()
        const firstMessage = messages[0].content
        const title = typeof firstMessage === "string" ? firstMessage.slice(0, 50) : "New Conversation"
        await supabase.from("conversations").update({ title }).eq("id", conversation.id)
        router.refresh()
      }
    }
    updateTitle()
  }, [messages, conversation.id, conversation.title, router])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const getMessageMetadata = (msgId: string) => {
    const initialMsg = initialMessages.find((m) => m.id === msgId)
    return initialMsg?.metadata
  }

  return (
    <div className="flex-1 flex flex-col h-screen">
      {/* Header */}
      <header className="h-14 border-b border-border bg-card/50 backdrop-blur flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-3 ml-12 lg:ml-0">
          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-[#e052a0] to-[#00c9c8] flex items-center justify-center">
            <Bot className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="font-medium text-foreground text-sm truncate max-w-[200px] sm:max-w-none">
              {conversation.title}
            </h1>
            <p className="text-xs text-muted-foreground">Nairi Assistant</p>
          </div>
        </div>
        <ChatModeSelector mode={chatMode} onModeChange={setChatMode} />
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-4">
              <Image
                src="/images/nairi-logo-header.png"
                alt="Nairi"
                width={60}
                height={60}
                className="mx-auto opacity-50"
                unoptimized
              />
              <p className="text-muted-foreground">Start a conversation with Nairi</p>
              <p className="text-xs text-muted-foreground">
                Current mode: <span className="font-medium capitalize">{chatMode}</span>
              </p>
            </div>
          </div>
        )}

        {messages.map((message, index) => {
          const metadata = getMessageMetadata(message.id)
          return (
            <div
              key={message.id}
              className={cn("flex gap-3 max-w-3xl", message.role === "user" ? "ml-auto flex-row-reverse" : "")}
            >
              <div
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                  message.role === "user"
                    ? "bg-gradient-to-r from-[#e052a0] to-[#00c9c8]"
                    : "bg-gradient-to-r from-[#00c9c8] to-[#4fd1c5]",
                )}
              >
                {message.role === "user" ? (
                  <User className="h-4 w-4 text-white" />
                ) : (
                  <Bot className="h-4 w-4 text-white" />
                )}
              </div>

              <div className="flex flex-col gap-1">
                <div
                  className={cn(
                    "rounded-2xl px-4 py-3 max-w-[85%]",
                    message.role === "user"
                      ? "bg-gradient-to-r from-[#e052a0] to-[#00c9c8] text-white"
                      : "bg-card border border-border text-foreground",
                  )}
                >
                  {message.parts?.map((part, i) => {
                    if (part.type === "text") {
                      return (
                        <div key={i} className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                          {part.text}
                        </div>
                      )
                    }
                    return null
                  }) || (
                    <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                      {typeof message.content === "string" ? message.content : ""}
                    </div>
                  )}
                </div>
                {message.role === "assistant" && metadata?.confidence && (
                  <div className="flex items-center gap-2 px-2">
                    <ConfidenceIndicator confidence={metadata.confidence} showLabel />
                    {metadata.provider && (
                      <span className="text-xs text-muted-foreground">via {metadata.provider}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {isLoading && messages[messages.length - 1]?.role === "user" && (
          <div className="flex gap-3 max-w-3xl">
            <div className="h-8 w-8 rounded-full bg-gradient-to-r from-[#00c9c8] to-[#4fd1c5] flex items-center justify-center">
              <Bot className="h-4 w-4 text-white" />
            </div>
            <div className="bg-card border border-border rounded-2xl px-4 py-3">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}

        {error && (
          <div className="text-center space-y-2 max-w-md mx-auto">
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3">Error: {error.message}</div>
            <Button variant="outline" size="sm" onClick={() => reload()} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Retry
            </Button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border bg-card/50 backdrop-blur p-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Type your message... (${chatMode} mode)`}
              className="min-h-[60px] max-h-[200px] pr-14 resize-none bg-background"
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 bottom-2 bg-gradient-to-r from-[#e052a0] to-[#00c9c8] text-white hover:opacity-90"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </form>
      </div>
    </div>
  )
}
