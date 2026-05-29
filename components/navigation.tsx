'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Home,
  BookOpen,
  ShoppingBag,
  ArrowLeftRight,
  MessageCircle,
  User,
  Bell,
} from 'lucide-react'

const baseNavItems = [
  { path: '', icon: Home, label: 'Início' },
  { path: '/album', icon: BookOpen, label: 'Álbum' },
  { path: '/marketplace', icon: ShoppingBag, label: 'Comprar' },
  { path: '/trades', icon: ArrowLeftRight, label: 'Trocar' },
  { path: '/messages', icon: MessageCircle, label: 'Chat' },
]

export function BottomNav() {
  const pathname = usePathname()
  const isDemo = pathname.startsWith('/demo')
  const baseRoute = isDemo ? '/demo' : ''

  const navItems = baseNavItems.map(item => ({
    ...item,
    href: item.path === '' ? (isDemo ? '/demo' : '/') : `${baseRoute}${item.path}`,
  }))

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 nav-glow safe-area-bottom">
      <div className="mx-auto max-w-lg px-3 pb-2 pt-2">
        <div className="flex items-stretch justify-between gap-1 rounded-2xl border border-white/10 bg-[#0a0a0a]/95 p-1.5 shadow-[0_0_30px_rgba(34,197,94,0.1)]">
          {navItems.map(item => {
            const normalizedPath = pathname.replace(/\/$/, '')
            const normalizedHref = item.href.replace(/\/$/, '') || '/'
            const isActive =
              normalizedPath === normalizedHref ||
              (normalizedHref !== '/' &&
                normalizedHref !== '/demo' &&
                pathname.startsWith(normalizedHref))

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-2 px-1 transition-all duration-200 min-h-[56px]',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-[0_0_20px_rgba(34,197,94,0.35)]'
                    : 'text-muted-foreground hover:text-white hover:bg-white/5'
                )}
              >
                <item.icon
                  className={cn('h-5 w-5', isActive && 'scale-110')}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className={cn('text-[10px] font-bold leading-none', isActive && 'text-black')}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

interface TopNavProps {
  showNotifications?: boolean
  showProfile?: boolean
}

export function TopNav({ showNotifications = true, showProfile = true }: TopNavProps) {
  const pathname = usePathname()
  const isDemo = pathname.startsWith('/demo')
  const baseRoute = isDemo ? '/demo' : ''
  const [logoError, setLogoError] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-primary/15 bg-black/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-lg items-center justify-between gap-3 px-4">
        <Link href={baseRoute || '/'} className="flex min-w-0 items-center shrink">
          {!logoError ? (
            <img
              src="/logoo.png"
              alt="World Stickers"
              className="h-10 w-auto max-w-[160px] object-contain object-left"
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="text-base font-black text-primary">WS</span>
          )}
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          {showNotifications && (
            <Link
              href={`${baseRoute}/notifications`}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent ring-2 ring-black" />
            </Link>
          )}
          {showProfile && (
            <Link
              href={`${baseRoute}/profile`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
            >
              <User className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
