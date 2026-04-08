import { Metadata } from 'next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ChannelGrid } from '@/components/channel-grid'
import { CategoryFilter } from '@/components/category-filter'
import { getAllChannels, getCategories, getChannelsByCategory } from '@/lib/api'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Все телеканалы',
  description: 'Полный список всех доступных телеканалов для онлайн просмотра. Выберите канал и начните смотреть бесплатно в HD качестве.',
  openGraph: {
    title: 'Все телеканалы | Smotrim-net',
    description: 'Полный список всех доступных телеканалов для онлайн просмотра.',
  }
}

interface ChannelsPageProps {
  searchParams: Promise<{ category?: string }>
}

export default async function ChannelsPage({ searchParams }: ChannelsPageProps) {
  const params = await searchParams
  const currentCategory = params.category || 'all'
  
  const [channels, categories] = await Promise.all([
    getChannelsByCategory(currentCategory),
    getCategories()
  ])

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Все телеканалы
            </h1>
            <p className="text-muted-foreground">
              Выберите канал и начните смотреть бесплатно
            </p>
          </div>

          {/* Category Filter */}
          <div className="mb-8">
            <CategoryFilter 
              categories={categories} 
              currentCategory={currentCategory}
            />
          </div>

          {/* Channels Grid */}
          <ChannelGrid 
            channels={channels} 
            showCount 
          />
        </div>
      </main>

      <Footer />
    </div>
  )
}
