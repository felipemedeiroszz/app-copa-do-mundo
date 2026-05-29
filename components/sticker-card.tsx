'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { RARITY_CONFIG, type Player } from '@/lib/types'
import { getPlayerStickerImagePath } from '@/lib/album-images'
import { Check, Star } from 'lucide-react'

interface StickerCardProps {
  player: Player
  owned?: boolean
  quantity?: number
  isPasted?: boolean
  showTeam?: boolean
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  className?: string
}

export function StickerCard({
  player,
  owned = false,
  quantity = 0,
  isPasted = false,
  showTeam = true,
  size = 'md',
  onClick,
  className,
}: StickerCardProps) {
  const [imageError, setImageError] = useState(false)
  const rarityConfig = RARITY_CONFIG[player.rarity]
  
  const sizeClasses = {
    sm: 'w-20 h-28',
    md: 'w-28 h-40',
    lg: 'w-36 h-52',
  }
  
  const imageSizes = {
    sm: 48,
    md: 72,
    lg: 96,
  }

  const getRarityClass = () => {
    switch (player.rarity) {
      case 'comum': return 'rarity-common'
      case 'bronze': return 'rarity-bronze'
      case 'prata': return 'rarity-silver'
      case 'ouro': return 'rarity-gold'
      case 'lendaria': return 'rarity-legendary'
      default: return 'rarity-common'
    }
  }

  const stickerImagePath = getPlayerStickerImagePath(player)

  return (
    <Card
      className={cn(
        'sticker-card relative flex flex-col items-center justify-between p-2 cursor-pointer select-none',
        getRarityClass(),
        sizeClasses[size],
        !owned && 'opacity-40 grayscale',
        className
      )}
      onClick={onClick}
    >
      {/* Sticker number */}
      <div className="absolute left-2 top-2 flex h-6 w-10 items-center justify-center rounded-xl bg-black/40 backdrop-blur-sm text-[10px] font-bold border border-white/10">
        {player.sticker_number}
      </div>
      
      {/* Rarity badge */}
      {player.rarity !== 'comum' && (
        <Badge 
          className={cn(
            'absolute right-2 top-2 px-2 py-0.5 text-[9px] font-bold rounded-full',
            rarityConfig.color
          )}
        >
          {player.rarity === 'lendaria' && <Star className="mr-0.5 h-2.5 w-2.5 fill-current" />}
          {rarityConfig.label}
        </Badge>
      )}
      
      {/* Player image */}
      <div className="relative mt-6 flex flex-1 items-center justify-center">
        {!imageError ? (
          <Image
            src={stickerImagePath}
            alt={player.name}
            width={imageSizes[size]}
            height={imageSizes[size]}
            className="object-contain drop-shadow-lg"
            onError={() => setImageError(true)}
          />
        ) : (
          <div 
            className={cn(
              'flex items-center justify-center rounded-full bg-muted/50 border border-white/10',
              size === 'sm' && 'h-10 w-10',
              size === 'md' && 'h-14 w-14',
              size === 'lg' && 'h-20 w-20',
            )}
          >
            <span className="text-lg font-bold text-muted-foreground">
              {player.name.charAt(0)}
            </span>
          </div>
        )}
        
        {/* Owned indicator */}
        {owned && isPasted && (
          <div className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-success shadow-[0_0_10px_var(--color-success)]">
            <Check className="h-3.5 w-3.5 text-success-foreground" />
          </div>
        )}
      </div>
      
      {/* Player info */}
      <div className="mt-1 w-full text-center">
        <p className={cn(
          'truncate font-bold leading-tight',
          size === 'sm' && 'text-[9px]',
          size === 'md' && 'text-[11px]',
          size === 'lg' && 'text-sm',
        )}>
          {player.name}
        </p>
        {showTeam && player.team && (
          <p className={cn(
            'truncate text-muted-foreground font-medium',
            size === 'sm' && 'text-[8px]',
            size === 'md' && 'text-[9px]',
            size === 'lg' && 'text-xs',
          )}>
            {player.team.name}
          </p>
        )}
      </div>
      
      {/* Quantity badge */}
      {quantity > 1 && (
        <Badge 
          className="absolute -bottom-2 -right-2 h-6 min-w-6 px-1.5 text-[10px] font-bold rounded-full bg-primary text-primary-foreground shadow-[0_0_10px_var(--color-primary)]"
        >
          x{quantity}
        </Badge>
      )}
    </Card>
  )
}

interface StickerGridProps {
  children: React.ReactNode
  columns?: 3 | 4 | 5
  className?: string
}

export function StickerGrid({ children, columns = 4, className }: StickerGridProps) {
  return (
    <div 
      className={cn(
        'grid gap-3',
        columns === 3 && 'grid-cols-3',
        columns === 4 && 'grid-cols-4',
        columns === 5 && 'grid-cols-5',
        className
      )}
    >
      {children}
    </div>
  )
}
