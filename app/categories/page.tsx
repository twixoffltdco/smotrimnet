import { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { getCategories } from '@/lib/api'
import { 
  Tv, 
  Newspaper, 
  Trophy, 
  Film, 
  Music, 
  Baby, 
  BookOpen, 
  Laugh,
  Globe,
  Clapperboard
} from 'lucide-react'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Категории каналов',
  description: 'Выберите категорию телеканалов: новости, спорт, фильмы, музыка, детские и развлекательные каналы.',
  openGraph: {
    title: 'Категории каналов | Smotrim-net',
    description: 'Выберите категорию телеканалов для онлайн просмотра.',
  }
}

const categoryIcons: Record<string, React.ReactNode> = {
  'все-каналы': <Tv className="h-8 w-8" />,
  'общие': <Globe className="h-8 w-8" />,
  'новости': <Newspaper className="h-8 w-8" />,
  'спорт': <Trophy className="h-8 w-8" />,
  'фильмы': <Film className="h-8 w-8" />,
  'сериалы': <Clapperboard className="h-8 w-8" />,
  'музыка': <Music className="h-8 w-8" />,
  'детские': <Baby className="h-8 w-8" />,
  'познавательные': <BookOpen className="h-8 w-8" />,
  'развлекательные': <Laugh className="h-8 w-8" />,
}

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Категории каналов
            </h1>
            <p className="text-muted-foreground">
              Выберите категорию для просмотра каналов
            </p>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={category.slug === 'all' ? '/channels' : `/channels?category=${category.slug}`}
                className="group flex flex-col items-center justify-center gap-4 p-8 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
              >
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                  {categoryIcons[category.slug] || <Tv className="h-8 w-8" />}
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {category.name}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {category.count} {getChannelWord(category.count)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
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
