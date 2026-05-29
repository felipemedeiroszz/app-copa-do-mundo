'use client'

import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { CollectionStats, Profile } from '@/lib/types'
import { getXPProgress } from '@/lib/types'
import { TrendingUp, Award, Star } from 'lucide-react'

interface CollectionProgressProps {
  stats: CollectionStats
  label?: string
  showDetails?: boolean
  className?: string
}

export function CollectionProgress({ 
  stats, 
  label = 'Progresso do Álbum',
  showDetails = true,
  className 
}: CollectionProgressProps) {
  return (
    <Card className={cn('glass-card', className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="font-bold">{label}</span>
          <span className="text-2xl font-black text-primary">
            {stats.percentage.toFixed(1)}%
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Custom progress bar */}
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${Math.min(stats.percentage, 100)}%` }}
          />
        </div>
        
        {showDetails && (
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-muted/50 p-3 border border-white/5">
              <p className="text-xl font-black text-success">{stats.owned}</p>
              <p className="text-[10px] text-muted-foreground font-semibold">Coladas</p>
            </div>
            <div className="rounded-2xl bg-muted/50 p-3 border border-white/5">
              <p className="text-xl font-black text-white">{stats.missing}</p>
              <p className="text-[10px] text-muted-foreground font-semibold">Faltando</p>
            </div>
            <div className="rounded-2xl bg-muted/50 p-3 border border-white/5">
              <p className="text-xl font-black text-accent">{stats.duplicates}</p>
              <p className="text-[10px] text-muted-foreground font-semibold">Repetidas</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface UserStatsCardProps {
  profile: Profile
  className?: string
}

export function UserStatsCard({ profile, className }: UserStatsCardProps) {
  const xpProgress = getXPProgress(profile.xp)
  
  return (
    <Card className={cn('glass-card', className)}>
      <CardContent className="p-5">
        <div className="flex items-center gap-5">
          {/* Avatar and Level */}
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 border-2 border-primary/30">
              {profile.avatar_url ? (
                <img 
                  src={profile.avatar_url} 
                  alt={profile.username}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <span className="text-3xl font-black text-primary">
                  {profile.username.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-yellow-400 text-xs font-black text-accent-foreground shadow-[0_0_15px_var(--color-accent)/40] border-2 border-white/10">
              {profile.level}
            </div>
          </div>
          
          {/* User info */}
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black">{profile.username}</h3>
              {profile.is_verified && (
                <Award className="h-4.5 w-4.5 text-primary fill-primary/20" />
              )}
            </div>
            
            {/* XP Progress */}
            <div className="mt-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold">
                <span>Nível {profile.level}</span>
                <span>{profile.xp} / {xpProgress.next} XP</span>
              </div>
              <div className="mt-1 progress-bar h-2">
                <div 
                  className="progress-fill"
                  style={{ width: `${Math.min(xpProgress.progress, 100)}%` }}
                />
              </div>
            </div>
            
            {/* Rating */}
            <div className="mt-3 flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-accent text-accent shadow-[0_0_8px_var(--color-accent)/40]" />
              <span className="text-sm font-bold">{profile.rating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground font-medium">
                ({profile.total_ratings} avaliações)
              </span>
            </div>
          </div>
        </div>
        
        {/* Quick stats */}
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
          <div className="text-center rounded-2xl bg-muted/40 p-3">
            <p className="text-xl font-black text-primary">{profile.total_stickers}</p>
            <p className="text-[10px] text-muted-foreground font-semibold">Figurinhas</p>
          </div>
          <div className="text-center rounded-2xl bg-muted/40 p-3">
            <p className="text-xl font-black text-success">{profile.total_trades}</p>
            <p className="text-[10px] text-muted-foreground font-semibold">Trocas</p>
          </div>
          <div className="text-center rounded-2xl bg-muted/40 p-3">
            <p className="text-xl font-black text-accent">{profile.total_sales}</p>
            <p className="text-[10px] text-muted-foreground font-semibold">Vendas</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface StatBadgeProps {
  icon: React.ReactNode
  value: string | number
  label: string
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
  className?: string
}

export function StatBadge({ icon, value, label, trend, trendValue, className }: StatBadgeProps) {
  return (
    <div className={cn('flex items-center gap-3 rounded-2xl bg-card p-4 glass-card', className)}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary border border-primary/30 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
        {icon}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-black">{value}</span>
          {trend && trendValue && (
            <span className={cn(
              'flex items-center text-xs font-bold',
              trend === 'up' && 'text-success',
              trend === 'down' && 'text-destructive',
              trend === 'neutral' && 'text-muted-foreground'
            )}>
              {trend === 'up' && <TrendingUp className="mr-0.5 h-3.5 w-3.5" />}
              {trendValue}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground font-semibold">{label}</p>
      </div>
    </div>
  )
}
