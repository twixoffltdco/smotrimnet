import Link from 'next/link'
import { Tv } from 'lucide-react'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Tv className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold text-foreground">Smotrim-net</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md">
              Смотрите лучшие телеканалы онлайн бесплатно в прямом эфире. 
              Новости, спорт, кино, развлечения и многое другое без регистрации.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Навигация</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Главная
              </Link>
              <Link href="/channels" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Все каналы
              </Link>
              <Link href="/categories" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Категории
              </Link>
            </nav>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Категории</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/category/общие" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Общие
              </Link>
              <Link href="/category/новости" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Новости
              </Link>
              <Link href="/category/спорт" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Спорт
              </Link>
              <Link href="/category/фильмы" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Фильмы
              </Link>
            </nav>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} Smotrim-net. Все права защищены.
          </p>
          <p className="text-xs text-muted-foreground">
            Данные предоставлены StreamLIVETV и IPTV.org
          </p>
        </div>
      </div>
    </footer>
  )
}
