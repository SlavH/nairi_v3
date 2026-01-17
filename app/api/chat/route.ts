import { consumeStream, convertToModelMessages, streamText, type UIMessage } from "ai"
import { createClient } from "@/lib/supabase/server"
import { AI_PROVIDERS, getNextFallbackProvider, calculateConfidenceScore } from "@/lib/ai/providers"
import { getSystemPrompt } from "@/lib/ai/system-prompts"

export const maxDuration = 60

interface ChatRequest {
  messages: UIMessage[]
  conversationId?: string
  mode?: "default" | "debate" | "reasoning" | "tutor" | "creator"
  preferredProvider?: string
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { messages, conversationId, mode = "default", preferredProvider }: ChatRequest = await req.json()

  const prompt = convertToModelMessages(messages)
  const lastUserMessage = messages.filter((m) => m.role === "user").pop()

  const currentTier = 1
  let provider = preferredProvider
    ? AI_PROVIDERS.find((p) => p.id === preferredProvider)
    : AI_PROVIDERS.find((p) => p.tier === currentTier)

  if (!provider) {
    provider = AI_PROVIDERS[0] // Default fallback
  }

  const systemPrompt = getSystemPrompt(mode)

  async function attemptStream(providerConfig: typeof provider) {
    try {
      return streamText({
        model: providerConfig!.model,
        system: systemPrompt,
        prompt,
        abortSignal: req.signal,
        maxTokens: 4096,
      })
    } catch (error) {
      // Try fallback provider
      const fallback = getNextFallbackProvider(providerConfig!.tier)
      if (fallback) {
        console.log(`[v0] Falling back from ${providerConfig!.name} to ${fallback.name}`)
        return attemptStream(fallback)
      }
      throw error
    }
  }

  const result = await attemptStream(provider)

  // Save messages to database
  if (conversationId && lastUserMessage) {
    await supabase.from("messages").insert({
      conversation_id: conversationId,
      user_id: user.id,
      role: "user",
      content:
        typeof lastUserMessage.content === "string" ? lastUserMessage.content : JSON.stringify(lastUserMessage.content),
    })

    await supabase.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId)
  }

  return result.toUIMessageStreamResponse({
    onFinish: async ({ text, isAborted }) => {
      if (isAborted || !conversationId) return

      const confidence = calculateConfidenceScore(text, false, true)

      await supabase.from("messages").insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: "assistant",
        content: text,
        metadata: {
          provider: provider!.id,
          mode,
          confidence: confidence.overall,
        },
      })
    },
    consumeSseStream: consumeStream,
  })
}
