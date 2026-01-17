"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Play } from "lucide-react"
import { useTranslation } from "@/lib/i18n/context"

interface DemoModalProps {
  isOpen: boolean
  onClose: () => void
}

export function DemoModal({ isOpen, onClose }: DemoModalProps) {
  const t = useTranslation()

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl bg-background border-border">
        <DialogHeader>
          <DialogTitle className="gradient-text">{t.demoModal.title}</DialogTitle>
          <DialogDescription>{t.demoModal.description}</DialogDescription>
        </DialogHeader>

        <div className="aspect-video bg-muted rounded-lg overflow-hidden relative mt-4">
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-r from-[#e879f9] to-[#22d3ee] flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
              <Play className="w-8 h-8 text-background ml-1" />
            </div>
            <p className="mt-4 text-muted-foreground">{t.demoModal.demoVideoComingSoon}</p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent pointer-events-none" />
        </div>

        <div className="grid grid-cols-3 gap-4 mt-4">
          {[
            { title: t.demoModal.videos.presentations, duration: "2:34" },
            { title: t.demoModal.videos.websites, duration: "3:12" },
            { title: t.demoModal.videos.reports, duration: "1:58" },
          ].map((video) => (
            <div
              key={video.title}
              className="p-3 rounded-lg bg-muted/50 border border-border hover:border-[#e879f9]/50 cursor-pointer transition-colors"
            >
              <div className="aspect-video bg-muted rounded mb-2 flex items-center justify-center">
                <Play className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium truncate">{video.title}</p>
              <p className="text-xs text-muted-foreground">{video.duration}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
