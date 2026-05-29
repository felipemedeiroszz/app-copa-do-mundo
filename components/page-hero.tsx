import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

interface PageHeroProps {
  title: string
  subtitle?: string
  icon?: LucideIcon
  accent?: 'green' | 'yellow'
  action?: React.ReactNode
  className?: string
}

const accents = {
  green: 'from-primary/15 via-transparent to-transparent border-primary/25',
  yellow: 'from-accent/10 via-transparent to-transparent border-accent/25',
}

const iconAccents = {
  green: 'bg-primary/15 text-primary ring-primary/40',
  yellow: 'bg-accent/15 text-accent ring-accent/40',
}

export function PageHero({
  title,
  subtitle,
  icon: Icon,
  accent = 'green',
  action,
  className,
}: PageHeroProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5',
        accents[accent],
        className
      )}
    >
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex gap-4 min-w-0">
          {Icon && (
            <div
              className={cn(
                'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1',
                iconAccents[accent]
              )}
            >
              <Icon className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl text-white">{title}</h1>
            {subtitle && (
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{subtitle}</p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  )
}
