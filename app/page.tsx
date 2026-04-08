import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { HeroSection } from '@/components/hero-section'
import { ChannelGrid } from '@/components/channel-grid'
import { getAllChannels, getCategories } from '@/lib/api'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export const revalidate = 300 // Revalidate every 5 minutes

export default async function HomePage() {
  const [channels, categories] = await Promise.all([
    getAllChannels(),
    getCategories()
  ])

  // Get featured channels (first 8)
  const featuredChannels = channels.slice(0, 8)

  // Group channels by category for sections
  const channelsByCategory = categories
    .filter(cat => cat.slug !== 'all')
    .slice(0, 4)
    .map(category => ({
      category,
      channels: channels.filter(ch => ch.category === category.name).slice(0, 4)
    }))
    .filter(group => group.channels.length > 0)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <HeroSection totalChannels={channels.length} />

        <div className="container mx-auto px-4 pb-12">
          {/* Featured Channels */}
          <ChannelGrid 
            channels={featuredChannels} 
            title="Популярные каналы" 
            showCount 
          />

          {/* Category Sections */}
          {channelsByCategory.map(({ category, channels: categoryChannels }) => (
            <section key={category.id} className="py-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">{category.name}</h2>
                <Link 
                  href={`/channels?category=${category.slug}`}
                  className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  Все каналы
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {categoryChannels.map((channel) => (
                  <Link
                    key={channel.id}
                    href={`/watch/${channel.slug}`}
                    className="group flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
                  >
                    <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                      {channel.logo ? (
                        <img 
                          src={channel.logo} 
                          alt={channel.name}
                          className="w-full h-full object-contain p-2"
                        />
                      ) : (
                        <span className="text-xl font-bold text-muted-foreground">
                          {channel.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {channel.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">{category.name}</p>
                    </div>
                    <div className="shrink-0">
                      <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" title="В эфире" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}

          {/* View All CTA */}
          <div className="flex justify-center py-8">
            <Link 
              href="/channels"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-secondary text-secondary-foreground font-medium hover:bg-accent transition-colors"
            >
              Смотреть все каналы
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
