import { ChannelCard } from './channel-card'
import type { Channel } from '@/lib/types'

interface ChannelGridProps {
  channels: Channel[]
  title?: string
  showCount?: boolean
}

export function ChannelGrid({ channels, title, showCount = false }: ChannelGridProps) {
  if (channels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <span className="text-2xl">📺</span>
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Каналы не найдены</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          Попробуйте изменить параметры поиска или выбрать другую категорию
        </p>
      </div>
    )
  }

  return (
    <section className="py-6">
      {title && (
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-foreground">{title}</h2>
          {showCount && (
            <span className="text-sm text-muted-foreground">
              {channels.length} {getChannelWord(channels.length)}
            </span>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {channels.map((channel) => (
          <ChannelCard key={channel.id} channel={channel} />
        ))}
      </div>
    </section>
  )
}

function getChannelWord(count: number): string {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100

  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
    return 'каналов'
  }

  if (lastDigit === 1) {
    return 'канал'
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return 'канала'
  }

  return 'каналов'
}
