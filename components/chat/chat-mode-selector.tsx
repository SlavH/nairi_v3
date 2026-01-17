"use client"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MessageSquare, Scale, Brain, GraduationCap, Sparkles, ChevronDown } from "lucide-react"

export type ChatMode = "default" | "debate" | "reasoning" | "tutor" | "creator"

interface ChatModeSelectorProps {
  mode: ChatMode
  onModeChange: (mode: ChatMode) => void
}

const modes = [
  {
    id: "default" as ChatMode,
    label: "Chat",
    icon: MessageSquare,
    description: "General conversation",
  },
  {
    id: "debate" as ChatMode,
    label: "Debate",
    icon: Scale,
    description: "Explore multiple perspectives",
  },
  {
    id: "reasoning" as ChatMode,
    label: "Reasoning",
    icon: Brain,
    description: "Step-by-step analysis",
  },
  {
    id: "tutor" as ChatMode,
    label: "Tutor",
    icon: GraduationCap,
    description: "Learn with guidance",
  },
  {
    id: "creator" as ChatMode,
    label: "Creator",
    icon: Sparkles,
    description: "Creative assistance",
  },
]

export function ChatModeSelector({ mode, onModeChange }: ChatModeSelectorProps) {
  const currentMode = modes.find((m) => m.id === mode) || modes[0]
  const Icon = currentMode.icon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 bg-transparent">
          <Icon className="h-4 w-4" />
          {currentMode.label}
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {modes.map((m) => {
          const ModeIcon = m.icon
          return (
            <DropdownMenuItem key={m.id} onClick={() => onModeChange(m.id)} className="flex items-center gap-3 py-2">
              <ModeIcon className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">{m.label}</p>
                <p className="text-xs text-muted-foreground">{m.description}</p>
              </div>
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
