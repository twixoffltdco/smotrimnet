import { Metadata } from 'next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ChannelGrid } from '@/components/channel-grid'
import { searchChannels } from '@/lib/api'
import { Search } from 'lucide-react'

export const revalidate = 0 // Don't cache search results

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const params = await searchParams
  const query = params.q || ''

  return {
    title: query ? `Поиск: ${query}` : 'Поиск каналов',
    description: query 
      ? `Результаты поиска телеканалов по запросу "${query}". Найдите и смотрите любимые каналы онлайн бесплатно.`
      : 'Поиск телеканалов для онлайн просмотра. Найдите любой канал и смотрите бесплатно.',
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = params.q || ''
  
  const channels = query ? await searchChannels(query) : []

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              {query ? `Результаты поиска` : 'Поиск каналов'}
            </h1>
            {query && (
              <p className="text-muted-foreground">
                По запросу{' '}
                <span className="font-medium text-foreground">&quot;{query}&quot;</span>
                {' '}найдено {channels.length} {getResultWord(channels.length)}
              </p>
            )}
          </div>

          {/* Search Results */}
          {query ? (
            <ChannelGrid channels={channels} showCount />
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-6">
                <Search className="h-10 w-10 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Введите запрос для поиска
              </h2>
              <p className="text-muted-foreground max-w-md">
                Используйте поле поиска вверху страницы для поиска каналов по названию или категории
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

function getResultWord(count: number): string {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100

  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
    return 'результатов'
  }

  if (lastDigit === 1) {
    return 'результат'
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return 'результата'
  }

  return 'результатов'
}
