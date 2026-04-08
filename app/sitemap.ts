import { MetadataRoute } from 'next'
import { getAllChannels, getCategories } from '@/lib/api'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://smotrim-net.vercel.app'
  
  const [channels, categories] = await Promise.all([
    getAllChannels(),
    getCategories()
  ])

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/channels`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/categories`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ]

  // Channel pages
  const channelPages: MetadataRoute.Sitemap = channels.map((channel) => ({
    url: `${baseUrl}/watch/${channel.slug}`,
    lastModified: new Date(),
    changeFrequency: 'hourly' as const,
    priority: 0.7,
  }))

  // Category pages
  const categoryPages: MetadataRoute.Sitemap = categories
    .filter(cat => cat.slug !== 'all')
    .map((category) => ({
      url: `${baseUrl}/channels?category=${category.slug}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.6,
    }))

  return [...staticPages, ...channelPages, ...categoryPages]
}
