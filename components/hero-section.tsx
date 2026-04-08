import { Play, Tv, Wifi } from 'lucide-react'
import Link from 'next/link'

interface HeroSectionProps {
  totalChannels: number
}

export function HeroSection({ totalChannels }: HeroSectionProps) {
  return (
    <section className="relative py-16 md:py-24 overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            <Wifi className="h-4 w-4" />
            <span>{totalChannels}+ каналов в прямом эфире</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
            Смотрите ТВ онлайн{' '}
            <span className="text-primary">бесплатно</span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Лучшие телеканалы мира в прямом эфире. Новости, спорт, кино, развлечения — всё в одном месте без регистрации и рекламы.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/channels" 
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              <Play className="h-5 w-5" />
              Смотреть сейчас
            </Link>
            <Link 
              href="/categories" 
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-secondary text-secondary-foreground font-medium hover:bg-accent transition-colors"
            >
              <Tv className="h-5 w-5" />
              Выбрать категорию
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
          <div className="text-center p-4 rounded-xl bg-card border border-border">
            <div className="text-3xl font-bold text-foreground mb-1">{totalChannels}+</div>
            <div className="text-sm text-muted-foreground">Каналов</div>
          </div>
          <div className="text-center p-4 rounded-xl bg-card border border-border">
            <div className="text-3xl font-bold text-foreground mb-1">24/7</div>
            <div className="text-sm text-muted-foreground">Онлайн</div>
          </div>
          <div className="text-center p-4 rounded-xl bg-card border border-border">
            <div className="text-3xl font-bold text-foreground mb-1">HD</div>
            <div className="text-sm text-muted-foreground">Качество</div>
          </div>
          <div className="text-center p-4 rounded-xl bg-card border border-border">
            <div className="text-3xl font-bold text-foreground mb-1">0₽</div>
            <div className="text-sm text-muted-foreground">Бесплатно</div>
          </div>
        </div>
      </div>
    </section>
  )
}
