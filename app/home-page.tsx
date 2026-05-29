'use client'

import Link from 'next/link'
import { TopNav, BottomNav } from '@/components/navigation'
import { PageHero } from '@/components/page-hero'
import { CollectionProgress } from '@/components/stats-display'
import { StickerCard, StickerGrid } from '@/components/sticker-card'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { Profile, CollectionStats, Listing, TradeProposal, UserSticker } from '@/lib/types'
import { getXPProgress } from '@/lib/types'
import {
  ArrowRight,
  BookOpen,
  ShoppingBag,
  ArrowLeftRight,
  TrendingUp,
  MessageCircle,
  Target,
  Zap,
  Trophy,
  Star,
  Home,
} from 'lucide-react'

interface HomePageProps {
  profile: Profile | null
  collectionStats: CollectionStats
  recentListings: Listing[]
  pendingTrades: TradeProposal[]
  duplicates: UserSticker[]
}

const quickActions = [
  { href: '/album', icon: BookOpen, label: 'Álbum', desc: 'Coleção' },
  { href: '/marketplace', icon: ShoppingBag, label: 'Comprar', desc: 'Loja' },
  { href: '/trades', icon: ArrowLeftRight, label: 'Trocar', desc: 'Trocas' },
  { href: '/messages', icon: MessageCircle, label: 'Chat', desc: 'Negociar' },
]

export function HomePage({
  profile,
  collectionStats,
  recentListings,
  pendingTrades,
  duplicates,
}: HomePageProps) {
  const xp = profile ? getXPProgress(profile.xp) : null

  return (
    <div className="min-h-screen pb-24">
      <TopNav />

      <main className="mx-auto max-w-lg space-y-4 p-4">
        <PageHero
          title={profile ? `Olá, @${profile.username}` : 'Início'}
          subtitle="Sua central de coleção Copa 2026"
          icon={Home}
          accent="green"
        />

        {profile && (
          <Card className="border-primary/20 bg-black overflow-hidden">
            <CardContent className="p-4">
              <div className="flex gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-xl font-black text-primary ring-1 ring-primary/30">
                  {profile.username.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className="bg-accent text-accent-foreground border-0">
                      Nv. {profile.level}
                    </Badge>
                    <div className="flex items-center gap-1 text-accent">
                      <Star className="h-3.5 w-3.5 fill-accent" />
                      <span className="text-sm font-bold">{profile.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Trophy className="h-3 w-3 text-primary" />
                      {profile.total_trades} trocas
                    </span>
                  </div>
                  {xp && (
                    <div className="mt-3">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>XP {profile.xp}</span>
                        <span>{xp.progress.toFixed(0)}%</span>
                      </div>
                      <Progress value={xp.progress} className="h-1.5 bg-white/10" />
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Coladas', value: collectionStats.owned, icon: Target },
            { label: 'Faltam', value: collectionStats.missing, icon: Zap },
            { label: 'Repetidas', value: collectionStats.duplicates, icon: TrendingUp },
            { label: 'Total', value: collectionStats.total, icon: BookOpen },
          ].map(stat => (
            <Card key={stat.label} className="border-white/10 bg-card">
              <CardContent className="flex flex-col items-center p-2.5 text-center">
                <stat.icon className="h-4 w-4 mb-1 text-primary" />
                <p className="text-base font-bold">{stat.value}</p>
                <p className="text-[9px] text-muted-foreground font-medium">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <CollectionProgress stats={collectionStats} />

        <div className="grid grid-cols-2 gap-2">
          {quickActions.map(action => (
            <Link key={action.href} href={action.href}>
              <Card className="h-full border-white/10 bg-card hover:border-primary transition-colors active:scale-[0.98]">
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <action.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-white">{action.label}</p>
                    <p className="text-[11px] text-muted-foreground">{action.desc}</p>
                  </div>
                  {action.href === '/trades' && pendingTrades.length > 0 && (
                    <Badge className="ml-auto bg-accent text-accent-foreground border-0 h-6 min-w-6">
                      {pendingTrades.length}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {pendingTrades.length > 0 && (
          <Card className="border-primary/20">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <h3 className="font-semibold text-sm flex items-center gap-2 text-primary">
                <ArrowLeftRight className="h-4 w-4" />
                Propostas pendentes
              </h3>
              <Link href="/trades">
                <Button variant="ghost" size="sm" className="h-8 text-xs">
                  Ver todas <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
            <CardContent className="p-2 space-y-1">
              {pendingTrades.map(trade => (
                <Link key={trade.id} href="/trades">
                  <div className="flex items-center gap-3 rounded-lg p-3 hover:bg-white/5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 font-bold text-primary">
                      {trade.proposer?.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">@{trade.proposer?.username}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {trade.message || 'Nova proposta'}
                      </p>
                    </div>
                    <Badge className="bg-accent text-accent-foreground border-0 shrink-0">Nova</Badge>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        {duplicates.length > 0 && (
          <Card className="border-white/10">
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Repetidas
              </h3>
              <Link href="/album">
                <Button variant="ghost" size="sm" className="h-8 text-xs">
                  Ver álbum
                </Button>
              </Link>
            </div>
            <CardContent className="pb-4">
              <StickerGrid columns={5}>
                {duplicates.slice(0, 5).map(
                  sticker =>
                    sticker.player && (
                      <StickerCard
                        key={sticker.id}
                        player={sticker.player}
                        owned
                        quantity={sticker.quantity - 1}
                        size="sm"
                      />
                    )
                )}
              </StickerGrid>
            </CardContent>
          </Card>
        )}

        {recentListings.length > 0 && (
          <Card className="border-white/10">
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-accent" />
                Marketplace
              </h3>
              <Link href="/marketplace">
                <Button variant="ghost" size="sm" className="h-8 text-xs">
                  Ver mais
                </Button>
              </Link>
            </div>
            <CardContent className="space-y-2 pb-4">
              {recentListings.slice(0, 4).map(listing => (
                <Link key={listing.id} href="/marketplace">
                  <div className="flex items-center gap-3 rounded-lg border border-white/5 p-3 hover:border-primary/30">
                    <div className="flex h-11 w-9 shrink-0 items-center justify-center rounded bg-black text-xs font-bold ring-1 ring-white/10">
                      {listing.player?.sticker_number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{listing.player?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        @{listing.seller?.username}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-accent shrink-0">
                      R$ {listing.price.toFixed(2)}
                    </p>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
