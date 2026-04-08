import { NextResponse } from 'next/server'
import { getAllChannels, getCategories, searchChannels, getChannelsByCategory } from '@/lib/api'

export const revalidate = 300 // 5 minutes

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q')
  const category = searchParams.get('category')

  try {
    let channels
    
    if (query) {
      channels = await searchChannels(query)
    } else if (category) {
      channels = await getChannelsByCategory(category)
    } else {
      channels = await getAllChannels()
    }

    const categories = await getCategories()

    return NextResponse.json({
      channels,
      total: channels.length,
      categories,
    })
  } catch (error) {
    console.error('Error fetching channels:', error)
    return NextResponse.json(
      { error: 'Failed to fetch channels' },
      { status: 500 }
    )
  }
}
