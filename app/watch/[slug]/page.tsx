import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { VideoPlayer } from '@/components/video-player'
import { ShareButton } from '@/components/share-button'
import { getChannelBySlug, getAllChannels } from '@/lib/api'
import { ArrowLeft } from 'lucide-react'

export const revalidate = 300

interface WatchPageProps {
  params: Promise<{ slug: string }>
}

// Generate metadata for SEO
export async function generateMetadata({ params }: WatchPageProps): Promise<Metadata> {
  const { slug } = await params
  const channel = await getChannelBySlug(slug)

  if (!channel) {
    return {
      title: 'Канал не найден',
    }
  }

  const title = `${channel.name} — смотреть онлайн бесплатно`
  const description = `Смотрите телеканал ${channel.name} онлайн бесплатно в прямом эфире. ${channel.category} — качественная трансляция без регистрации.`

  return {
    title,
    description,
    keywords: [channel.name, 'смотреть онлайн', 'прямой эфир', channel.category, 'ТВ бесплатно', 'онлайн ТВ'],
    openGraph: {
      title: `${channel.name} | Smotrim-net`,
      description,
      type: 'video.other',
      images: channel.logo ? [{ url: channel.logo, alt: channel.name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${channel.name} — смотреть онлайн`,
      description,
    },
    alternates: {
      canonical: `https://smotrim-net.vercel.app/watch/${slug}`,
    },
  }
}

// Generate static paths for popular channels
export async function generateStaticParams() {
  const channels = await getAllChannels()
  return channels.slice(0, 50).map((channel) => ({
    slug: channel.slug,
  }))
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { slug } = await params
  const channel = await getChannelBySlug(slug)

  if (!channel) {
    notFound()
  }

  // Get related channels from same category
  const allChannels = await getAllChannels()
  const relatedChannels = allChannels
    .filter(ch => ch.category === channel.category && ch.id !== channel.id)
    .slice(0, 4)

  // JSON-LD structured data for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: channel.name,
    description: channel.description || `Смотрите ${channel.name} онлайн бесплатно`,
    thumbnailUrl: channel.logo,
    uploadDate: new Date().toISOString(),
    publication: {
      '@type': 'BroadcastEvent',
      isLiveBroadcast: true,
      startDate: new Date().toISOString(),
    },
    contentUrl: channel.embedUrl || channel.streamUrl,
    embedUrl: channel.embedUrl,
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* JSON-LD for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-6">
          {/* Back Button */}
          <Link
            href="/channels"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Назад к каналам
          </Link>

          {/* Video Player Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Player */}
            <div className="lg:col-span-2">
              <VideoPlayer channel={channel} />

              {/* Channel Info */}
              <div className="mt-6 p-6 rounded-xl border border-border bg-card">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {channel.logo ? (
                      <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden shrink-0">
                        <img
                          src={channel.logo}
                          alt={channel.name}
                          className="w-full h-full object-contain p-2"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <span className="text-2xl font-bold text-muted-foreground">
                          {channel.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <h1 className="text-2xl font-bold text-foreground">{channel.name}</h1>
                      <p className="text-muted-foreground">{channel.category}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <ShareButton 
                      title={channel.name}
                      text={`Смотрите ${channel.name} онлайн на Smotrim-net`}
                    />
                  </div>
                </div>

                {/* Description */}
                <p className="mt-4 text-muted-foreground">
                  {channel.description || `Смотрите телеканал ${channel.name} в прямом эфире бесплатно и без регистрации. Качественная трансляция в HD качестве.`}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
                    {channel.category}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
                    {channel.source === 'streamlivetv' ? 'StreamLIVETV' : 'IPTV.org'}
                  </span>
                  {channel.country && (
                    <span className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
                      {channel.country}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Sidebar - Related Channels */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Похожие каналы
              </h2>
              <div className="flex flex-col gap-4">
                {relatedChannels.map((relatedChannel) => (
                  <Link
                    key={relatedChannel.id}
                    href={`/watch/${relatedChannel.slug}`}
                    className="group flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:border-primary/50 transition-all"
                  >
                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                      {relatedChannel.logo ? (
                        <img
                          src={relatedChannel.logo}
                          alt={relatedChannel.name}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <span className="text-lg font-bold text-muted-foreground">
                          {relatedChannel.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
                        {relatedChannel.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">{relatedChannel.category}</p>
                    </div>
                    <div className="shrink-0">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                    </div>
                  </Link>
                ))}
              </div>

              {/* View All in Category */}
              <Link
                href={`/channels?category=${channel.category.toLowerCase()}`}
                className="block mt-4 text-center text-sm text-primary hover:text-primary/80 transition-colors"
              >
                Все каналы категории {channel.category}
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
