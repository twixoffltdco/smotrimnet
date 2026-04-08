import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Home, Search, Tv } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center">
          {/* Icon */}
          <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6">
            <Tv className="h-12 w-12 text-muted-foreground" />
          </div>

          {/* Error Code */}
          <h1 className="text-6xl font-bold text-foreground mb-4">404</h1>

          {/* Message */}
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Страница не найдена
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            К сожалению, запрошенная страница не существует. Возможно, канал был удалён или ссылка устарела.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              <Home className="h-5 w-5" />
              На главную
            </Link>
            <Link 
              href="/channels"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-secondary text-secondary-foreground font-medium hover:bg-accent transition-colors"
            >
              <Search className="h-5 w-5" />
              Все каналы
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
