// StreamLIVETV API Channel
export interface StreamLiveTVChannel {
  id: string
  name: string
  slug: string
  logo?: string
  category?: string
  description?: string
  country?: string
  language?: string
  website?: string
  owner?: string
  created_at?: string
  updated_at?: string
}

// IPTV.org API Channel
export interface IPTVChannel {
  id: string
  name: string
  alt_names?: string[]
  network?: string
  owners?: string[]
  country: string
  subdivision?: string
  city?: string
  broadcast_area?: string[]
  languages?: string[]
  categories?: string[]
  is_nsfw?: boolean
  launched?: string
  closed?: string
  replaced_by?: string
  website?: string
  logo?: string
}

// IPTV.org Stream
export interface IPTVStream {
  channel: string
  url: string
  http_referrer?: string
  user_agent?: string
}

// Unified Channel type for the app
export interface Channel {
  id: string
  name: string
  slug: string
  logo?: string
  category: string
  description?: string
  country?: string
  language?: string
  source: 'streamlivetv' | 'iptv'
  streamUrl?: string
  embedUrl?: string
  isLive?: boolean
}

// Category type
export interface Category {
  id: string
  name: string
  slug: string
  icon?: string
  count: number
}

// API Response types
export interface ChannelsResponse {
  channels: Channel[]
  total: number
  categories: Category[]
}
