import { Channel, Category, StreamLiveTVChannel, IPTVChannel, IPTVStream } from './types'

const STREAMLIVETV_API = 'https://aqeleulwobgamdffkfri.supabase.co/functions/v1/public-channels'
const STREAMLIVETV_EMBED_BASE = 'https://stlivetv.tatnet.app/embed/'
const IPTV_CHANNELS_API = 'https://iptv-org.github.io/api/channels.json'
const IPTV_STREAMS_API = 'https://iptv-org.github.io/api/streams.json'

// Allowed StreamLIVETV owners/sources only (anti-trash filtering)
const ALLOWED_OWNERS = ['oinktech', 'twixoff', 'твканалы', 'tvkanaly']

// Cache for channels
let channelsCache: Channel[] | null = null
let cacheTimestamp: number = 0
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

function sanitizeHttpUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined

  const trimmed = value.trim()
  if (!trimmed) return undefined

  const normalized = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed

  // Allow local/public paths
  if (normalized.startsWith('/')) {
    return normalized
  }

  try {
    const url = new URL(normalized)
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return normalized
    }
  } catch {
    return undefined
  }

  return undefined
}

function resolveStreamLiveTVEmbedUrl(channel: StreamLiveTVChannel): string {
  const directEmbed = sanitizeHttpUrl(
    channel.embedUrl ||
    channel.embed_url ||
    channel.playerUrl ||
    channel.player_url ||
    channel.streamUrl ||
    channel.stream_url ||
    channel.url
  )

  if (directEmbed) {
    return directEmbed
  }

  const idPart = channel.uuid || channel.id || channel.slug || slugify(channel.name)
  return `${STREAMLIVETV_EMBED_BASE}${idPart}`
}

function slugify(text: string | undefined | null): string {
  if (!text) return ''
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9а-яё\s-]/gi, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

function getCategoryFromName(name: string): string {
  const lowerName = name.toLowerCase()
  
  if (lowerName.includes('news') || lowerName.includes('новост')) return 'Новости'
  if (lowerName.includes('sport') || lowerName.includes('спорт') || lowerName.includes('футбол') || lowerName.includes('матч')) return 'Спорт'
  if (lowerName.includes('music') || lowerName.includes('музык') || lowerName.includes('mtv')) return 'Музыка'
  if (lowerName.includes('kids') || lowerName.includes('детск') || lowerName.includes('cartoon') || lowerName.includes('мульт')) return 'Детские'
  if (lowerName.includes('movie') || lowerName.includes('кино') || lowerName.includes('film') || lowerName.includes('фильм')) return 'Фильмы'
  if (lowerName.includes('document') || lowerName.includes('discovery') || lowerName.includes('nat geo') || lowerName.includes('познав')) return 'Познавательные'
  if (lowerName.includes('entertain') || lowerName.includes('развлек') || lowerName.includes('comedy')) return 'Развлекательные'
  
  return 'Общие'
}

function extractIdentityValues(value: unknown): string[] {
  if (!value) return []
  if (typeof value === 'string') return [value.toLowerCase()]
  if (Array.isArray(value)) return value.flatMap(extractIdentityValues)
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>
    return [
      obj.name,
      obj.username,
      obj.slug,
      obj.id,
      obj.source,
      obj.owner,
      obj.channel_owner,
      obj.provider,
    ]
      .filter(Boolean)
      .flatMap(extractIdentityValues)
  }
  return [String(value).toLowerCase()]
}

// Filter function - allow only curated StreamLIVETV providers
function isAllowedChannel(channel: StreamLiveTVChannel): boolean {
  const candidates = [
    ...extractIdentityValues(channel.owner),
    ...extractIdentityValues(channel.author),
    ...extractIdentityValues(channel.source),
    ...extractIdentityValues(channel.username),
    ...extractIdentityValues(channel.name),
    ...extractIdentityValues(channel.slug),
    ...extractIdentityValues(channel.id),
  ]

  return candidates.some((value) =>
    ALLOWED_OWNERS.some((allowed) => value.includes(allowed.toLowerCase()))
  )
}

export async function fetchStreamLiveTVChannels(): Promise<Channel[]> {
  try {
    const response = await fetch(STREAMLIVETV_API, {
      next: { revalidate: 300 }, // Revalidate every 5 minutes
      headers: {
        'Accept': 'application/json',
      }
    })
    
    if (!response.ok) {
      console.error('StreamLIVETV API error:', response.status)
      return []
    }
    
    const rawData = await response.json()
    
    // Handle different API response formats (array or object with data property)
    let data: StreamLiveTVChannel[] = []
    if (Array.isArray(rawData)) {
      data = rawData
    } else if (rawData && typeof rawData === 'object') {
      // Try common object properties that might contain the array
      data = rawData.data || rawData.channels || rawData.items || rawData.results || []
      if (!Array.isArray(data)) {
        // If still not an array, try to extract all values
        data = Object.values(rawData).filter(Array.isArray).flat() as StreamLiveTVChannel[]
      }
    }
    
    if (!Array.isArray(data)) {
      console.error('StreamLIVETV API: unexpected data format', typeof rawData)
      return []
    }
    
    // Filter only curated channels (oinktech/twixoff/твканалы) and ensure name exists.
    // If upstream identity fields changed and strict filter returns empty,
    // fallback to all named channels to avoid losing StreamLIVETV completely.
    const namedChannels = data.filter(ch => ch.name)
    const curatedChannels = namedChannels.filter(isAllowedChannel)
    const filteredData = curatedChannels.length > 0 ? curatedChannels : namedChannels
    
    return filteredData.map((channel): Channel => ({
      id: `stv-${channel.id || channel.slug || slugify(channel.name)}`,
      name: channel.name || 'Unknown Channel',
      slug: channel.slug || slugify(channel.name) || `channel-${channel.id}`,
      logo: sanitizeHttpUrl(channel.logo),
      category: channel.category || getCategoryFromName(channel.name),
      description: channel.description || `Смотрите ${channel.name} онлайн бесплатно в прямом эфире`,
      country: channel.country || 'RU',
      language: channel.language || 'ru',
      source: 'streamlivetv',
      embedUrl: resolveStreamLiveTVEmbedUrl(channel),
      isLive: true
    }))
  } catch (error) {
    console.error('Failed to fetch StreamLIVETV channels:', error)
    return []
  }
}

export async function fetchIPTVChannels(): Promise<Channel[]> {
  try {
    // Use cache: 'no-store' for large files that exceed Next.js cache limit (2MB)
    const [channelsRes, streamsRes] = await Promise.all([
      fetch(IPTV_CHANNELS_API, { cache: 'no-store' }),
      fetch(IPTV_STREAMS_API, { cache: 'no-store' })
    ])
    
    if (!channelsRes.ok || !streamsRes.ok) {
      console.error('IPTV API error')
      return []
    }
    
    const channels: IPTVChannel[] = await channelsRes.json()
    const streams: IPTVStream[] = await streamsRes.json()
    
    // Create a map of streams by channel id
    const streamMap = new Map<string, IPTVStream>()
    streams.forEach(stream => {
      if (!streamMap.has(stream.channel)) {
        streamMap.set(stream.channel, stream)
      }
    })
    
    // Filter Russian channels that have streams and are SFW
    const russianChannels = channels.filter(ch => 
      (ch.country === 'RU' || ch.languages?.includes('rus')) && 
      !ch.is_nsfw && 
      !ch.closed &&
      streamMap.has(ch.id)
    ).slice(0, 100) // Limit to 100 channels
    
    return russianChannels.map((channel): Channel => {
      const stream = streamMap.get(channel.id)
      const category = channel.categories?.[0] || getCategoryFromName(channel.name)
      
      return {
        id: `iptv-${channel.id}`,
        name: channel.name,
        slug: slugify(channel.name),
        logo: sanitizeHttpUrl(channel.logo),
        category: translateCategory(category),
        description: `Смотрите ${channel.name} онлайн бесплатно в высоком качестве`,
        country: channel.country,
        language: channel.languages?.[0] || 'ru',
        source: 'iptv',
        streamUrl: stream?.url,
        isLive: true
      }
    })
  } catch (error) {
    console.error('Failed to fetch IPTV channels:', error)
    return []
  }
}

function translateCategory(category: string): string {
  const translations: Record<string, string> = {
    'general': 'Общие',
    'news': 'Новости',
    'sports': 'Спорт',
    'music': 'Музыка',
    'movies': 'Фильмы',
    'kids': 'Детские',
    'entertainment': 'Развлекательные',
    'documentary': 'Познавательные',
    'education': 'Познавательные',
    'culture': 'Культура',
    'lifestyle': 'Образ жизни',
    'comedy': 'Развлекательные',
    'animation': 'Детские',
    'classic': 'Классика',
    'cooking': 'Кулинария',
    'business': 'Бизнес',
    'travel': 'Путешествия',
    'religious': 'Религиозные',
    'science': 'Научные',
    'shop': 'Магазины',
    'xxx': 'Для взрослых',
    'outdoor': 'Активный отдых',
    'auto': 'Авто',
    'relax': 'Релакс',
    'series': 'Сериалы',
    'weather': 'Погода',
    'legislative': 'Политика'
  }
  
  return translations[category.toLowerCase()] || category
}

export async function getAllChannels(): Promise<Channel[]> {
  const now = Date.now()
  
  if (channelsCache && now - cacheTimestamp < CACHE_DURATION) {
    return channelsCache
  }
  
  const [streamLiveTVChannels, iptvChannels] = await Promise.all([
    fetchStreamLiveTVChannels(),
    fetchIPTVChannels()
  ])
  
  // Keep channels from both sources and ensure unique SEO slugs
  const allChannels = [...streamLiveTVChannels, ...iptvChannels]
  const slugCounter = new Map<string, number>()

  channelsCache = allChannels.map((channel) => {
    const baseSlug = channel.slug || slugify(channel.name) || `channel-${channel.id}`
    const currentCount = slugCounter.get(baseSlug) || 0
    slugCounter.set(baseSlug, currentCount + 1)

    if (currentCount === 0) {
      return { ...channel, slug: baseSlug }
    }

    return {
      ...channel,
      slug: `${baseSlug}-${channel.source}-${currentCount + 1}`,
    }
  })
  cacheTimestamp = now
  
  return channelsCache
}

export async function getChannelBySlug(slug: string): Promise<Channel | null> {
  const channels = await getAllChannels()
  return channels.find(ch => ch.slug === slug) || null
}

export async function getChannelsByCategory(category: string): Promise<Channel[]> {
  const channels = await getAllChannels()
  if (category === 'all' || !category) return channels
  return channels.filter(ch => ch.category.toLowerCase() === category.toLowerCase())
}

export async function getCategories(): Promise<Category[]> {
  const channels = await getAllChannels()
  const categoryMap = new Map<string, number>()
  
  channels.forEach(ch => {
    const count = categoryMap.get(ch.category) || 0
    categoryMap.set(ch.category, count + 1)
  })
  
  const categories: Category[] = [
    { id: 'all', name: 'Все каналы', slug: 'all', count: channels.length }
  ]
  
  categoryMap.forEach((count, name) => {
    categories.push({
      id: slugify(name),
      name,
      slug: slugify(name),
      count
    })
  })
  
  // Sort by count descending
  return categories.sort((a, b) => {
    if (a.slug === 'all') return -1
    if (b.slug === 'all') return 1
    return b.count - a.count
  })
}

export async function searchChannels(query: string): Promise<Channel[]> {
  const channels = await getAllChannels()
  const lowerQuery = query.toLowerCase()
  
  return channels.filter(ch => 
    ch.name.toLowerCase().includes(lowerQuery) ||
    ch.category.toLowerCase().includes(lowerQuery) ||
    ch.description?.toLowerCase().includes(lowerQuery)
  )
}
