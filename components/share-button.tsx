'use client'

import { Share2 } from 'lucide-react'

interface ShareButtonProps {
  title: string
  text: string
}

export function ShareButton({ title, text }: ShareButtonProps) {
  const handleShare = async () => {
    if (typeof window !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url: window.location.href,
        })
      } catch (error) {
        // User cancelled or share failed
        console.log('Share cancelled or failed')
      }
    } else {
      // Fallback: copy to clipboard
      if (typeof window !== 'undefined') {
        try {
          await navigator.clipboard.writeText(window.location.href)
          alert('Ссылка скопирована в буфер обмена!')
        } catch {
          // Clipboard API not available
        }
      }
    }
  }

  return (
    <button
      onClick={handleShare}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium hover:bg-accent transition-colors"
    >
      <Share2 className="h-4 w-4" />
      Поделиться
    </button>
  )
}
