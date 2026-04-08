'use client'

import { useState, useRef, useEffect } from 'react'
import { AlertCircle, Loader2, Radio, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react'
import type { Channel } from '@/lib/types'
import Hls from 'hls.js'

interface VideoPlayerProps {
  channel: Channel
}

export function VideoPlayer({ channel }: VideoPlayerProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleLoad = () => {
    setIsLoading(false)
  }

  const handleError = () => {
    setIsLoading(false)
    setHasError(true)
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted
      setIsMuted(!isMuted)
    }
  }

  const toggleFullscreen = async () => {
    if (!containerRef.current) return

    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen()
      setIsFullscreen(true)
    } else {
      await document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  // HLS.js support for IPTV streams
  useEffect(() => {
    if (channel.source === 'iptv' && channel.streamUrl && videoRef.current) {
      const video = videoRef.current
      
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        })
        
        hls.loadSource(channel.streamUrl)
        hls.attachMedia(video)
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setIsLoading(false)
          video.play().catch(() => {})
        })
        
        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            setHasError(true)
            setIsLoading(false)
          }
        })
        
        return () => {
          hls.destroy()
        }
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Native HLS support (Safari)
        video.src = channel.streamUrl
        video.addEventListener('loadedmetadata', () => {
          setIsLoading(false)
          video.play().catch(() => {})
        })
      }
    }
  }, [channel.source, channel.streamUrl])

  // Use embed URL for StreamLIVETV channels
  if (channel.source === 'streamlivetv' && channel.embedUrl) {
    return (
      <div ref={containerRef} className="relative w-full aspect-video bg-black rounded-xl overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Загрузка трансляции...</p>
            </div>
          </div>
        )}
        
        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
            <div className="flex flex-col items-center gap-4 text-center p-4">
              <AlertCircle className="h-12 w-12 text-destructive" />
              <p className="text-foreground font-medium">Не удалось загрузить трансляцию</p>
              <p className="text-sm text-muted-foreground">Попробуйте обновить страницу или выбрать другой канал</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Обновить страницу
              </button>
            </div>
          </div>
        )}

        <iframe
          src={channel.embedUrl}
          title={`Смотреть ${channel.name} онлайн`}
          className="absolute inset-0 w-full h-full"
          allowFullScreen
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          onLoad={handleLoad}
          onError={handleError}
        />

        {/* Live Badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium z-20">
          <Radio className="h-4 w-4 animate-pulse-live" />
          <span>В ЭФИРЕ</span>
        </div>
      </div>
    )
  }

  // Use HLS player for IPTV channels with stream URL
  if (channel.source === 'iptv' && channel.streamUrl) {
    return (
      <div ref={containerRef} className="relative w-full aspect-video bg-black rounded-xl overflow-hidden group">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Загрузка трансляции...</p>
            </div>
          </div>
        )}

        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
            <div className="flex flex-col items-center gap-4 text-center p-4">
              <AlertCircle className="h-12 w-12 text-destructive" />
              <p className="text-foreground font-medium">Не удалось загрузить трансляцию</p>
              <p className="text-sm text-muted-foreground">Попробуйте обновить страницу или выбрать другой канал</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Обновить страницу
              </button>
            </div>
          </div>
        )}

        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full"
          controls
          autoPlay
          playsInline
          muted={isMuted}
          onLoadedData={handleLoad}
          onError={handleError}
        />

        {/* Live Badge */}
        <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-medium z-20">
          <Radio className="h-4 w-4 animate-pulse-live" />
          <span>В ЭФИРЕ</span>
        </div>

        {/* Custom Controls Overlay */}
        <div className="absolute bottom-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
          <button
            onClick={toggleMute}
            className="p-2 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors"
            aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors"
            aria-label={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
          >
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </button>
        </div>
      </div>
    )
  }

  // Fallback for channels without stream
  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 text-center p-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-foreground font-medium">Трансляция недоступна</p>
        <p className="text-sm text-muted-foreground">В данный момент трансляция этого канала недоступна</p>
      </div>
    </div>
  )
}
