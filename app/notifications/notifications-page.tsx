'use client'

import { useState, useMemo } from 'react'
import { TopNav, BottomNav } from '@/components/navigation'
import { PageHero } from '@/components/page-hero'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Notification } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  Bell,
  ArrowLeftRight,
  ShoppingBag,
  MessageCircle,
  Star,
  AlertCircle,
  Check,
  CheckCheck,
  Inbox,
} from 'lucide-react'
import { formatDistanceToNow, isToday, isYesterday } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface NotificationsPageProps {
  notifications: Notification[]
  userId: string
}

const notificationConfig = {
  trade_received: { icon: ArrowLeftRight, style: 'border-primary/30 bg-primary/5' },
  trade_accepted: { icon: Check, style: 'border-primary/40 bg-primary/10' },
  trade_rejected: { icon: AlertCircle, style: 'border-white/20 bg-white/5' },
  sale: { icon: ShoppingBag, style: 'border-accent/30 bg-accent/5' },
  message: { icon: MessageCircle, style: 'border-primary/25 bg-primary/5' },
  review: { icon: Star, style: 'border-accent/35 bg-accent/8' },
  system: { icon: Bell, style: 'border-white/15 bg-white/5' },
} as const

function groupLabel(date: Date): string {
  if (isToday(date)) return 'Hoje'
  if (isYesterday(date)) return 'Ontem'
  return 'Anteriores'
}

export function NotificationsPage({
  notifications: initialNotifications,
  userId,
}: NotificationsPageProps) {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [isMarkingAll, setIsMarkingAll] = useState(false)
  const supabase = createClient()

  const unreadCount = notifications.filter(n => !n.is_read).length

  const filtered = useMemo(() => {
    return filter === 'unread' ? notifications.filter(n => !n.is_read) : notifications
  }, [notifications, filter])

  const grouped = useMemo(() => {
    const groups: Record<string, Notification[]> = {}
    filtered.forEach(n => {
      const key = groupLabel(new Date(n.created_at))
      if (!groups[key]) groups[key] = []
      groups[key].push(n)
    })
    return groups
  }, [filtered])

  const markAsRead = async (notificationId: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', notificationId)
    setNotifications(prev =>
      prev.map(n => (n.id === notificationId ? { ...n, is_read: true } : n))
    )
  }

  const markAllAsRead = async () => {
    setIsMarkingAll(true)
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false)

    if (error) {
      toast.error('Erro ao marcar notificações')
      setIsMarkingAll(false)
      return
    }

    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
    toast.success('Todas marcadas como lidas')
    setIsMarkingAll(false)
  }

  return (
    <div className="min-h-screen pb-24">
      <TopNav />

      <main className="mx-auto max-w-lg space-y-4 p-4">
        <PageHero
          title="Notificações"
          subtitle={
            unreadCount > 0
              ? `${unreadCount} não lida${unreadCount !== 1 ? 's' : ''}`
              : 'Tudo em dia'
          }
          icon={Bell}
          accent="green"
          action={
            unreadCount > 0 ? (
              <Button
                variant="outline"
                size="sm"
                onClick={markAllAsRead}
                disabled={isMarkingAll}
                className="border-primary/40"
              >
                <CheckCheck className="mr-1 h-4 w-4" />
                Ler todas
              </Button>
            ) : undefined
          }
        />

        <Tabs value={filter} onValueChange={v => setFilter(v as 'all' | 'unread')}>
          <TabsList className="grid w-full grid-cols-2 h-10 bg-white/5">
            <TabsTrigger value="all">Todas</TabsTrigger>
            <TabsTrigger value="unread" className="gap-1.5">
              Não lidas
              {unreadCount > 0 && (
                <Badge className="h-5 min-w-5 px-1 bg-accent text-accent-foreground border-0">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value={filter} className="mt-4 space-y-6">
            {filtered.length === 0 ? (
              <Card className="border-dashed border-white/10">
                <CardContent className="flex flex-col items-center py-14 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/25">
                    <Inbox className="h-7 w-7 text-primary" />
                  </div>
                  <p className="font-semibold text-white">
                    {filter === 'unread' ? 'Nenhuma não lida' : 'Nenhuma notificação'}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground max-w-xs">
                    Trocas, vendas e mensagens aparecerão aqui
                  </p>
                </CardContent>
              </Card>
            ) : (
              Object.entries(grouped).map(([label, items]) => (
                <section key={label}>
                  <h3 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </h3>
                  <div className="space-y-2">
                    {items.map(notification => {
                      const config =
                        notificationConfig[notification.type] ?? notificationConfig.system
                      const Icon = config.icon

                      return (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() => !notification.is_read && markAsRead(notification.id)}
                          className={cn(
                            'w-full text-left rounded-xl border transition-all',
                            config.style,
                            !notification.is_read && 'ring-1 ring-primary/30'
                          )}
                        >
                          <div className="flex gap-3 p-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/50 text-primary">
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold leading-snug text-white">
                                  {notification.title}
                                </p>
                                {!notification.is_read && (
                                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                                )}
                              </div>
                              {notification.message && (
                                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                                  {notification.message}
                                </p>
                              )}
                              <p className="mt-2 text-[11px] text-muted-foreground">
                                {formatDistanceToNow(new Date(notification.created_at), {
                                  addSuffix: true,
                                  locale: ptBR,
                                })}
                              </p>
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </section>
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>

      <BottomNav />
    </div>
  )
}
