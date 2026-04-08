import Link from 'next/link'
import Image from 'next/image'
import { Play, Radio } from 'lucide-react'
import type { Channel } from '@/lib/types'

interface ChannelCardProps {
  channel: Channel
}

export function ChannelCard({ channel }: ChannelCardProps) {
  return (
    <Link 
      href={`/watch/${channel.slug}`}
      className="group relative flex flex-col rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
    >
      {/* Thumbnail Area */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {channel.logo ? (
          <Image
            src={channel.logo}
            alt={channel.name}
            fill
            className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary">
            <span className="text-3xl font-bold text-muted-foreground">
              {channel.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        
        {/* Play Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary text-primary-foreground">
            <Play className="h-6 w-6 fill-current" />
          </div>
        </div>

        {/* Live Badge */}
        {channel.isLive && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-md bg-red-600 text-white text-xs font-medium">
            <Radio className="h-3 w-3 animate-pulse-live" />
            <span>LIVE</span>
          </div>
        )}

        {/* Source Badge */}
        <div className="absolute top-2 right-2 px-2 py-1 rounded-md bg-background/80 text-xs font-medium text-muted-foreground">
          {channel.source === 'streamlivetv' ? 'StreamLIVE' : 'IPTV'}
        </div>
      </div>

      {/* Info Area */}
      <div className="flex flex-col gap-1 p-4">
        <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {channel.name}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-1">
          {channel.category}
        </p>
      </div>
    </Link>
  )
}
