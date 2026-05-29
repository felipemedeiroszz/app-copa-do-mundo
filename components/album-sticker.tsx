'use client'

import Image from 'next/image'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { getStickerImagePath, getStickerCode, getAvailableCountries } from '@/lib/album-images'
import { Sparkles, Lock, Plus } from 'lucide-react'

interface AlbumStickerProps {
  countryCode: string
  stickerNumber: number
  isOwned: boolean
  quantity?: number
  extras?: number
  isPasted?: boolean
  isUnlocked?: boolean
  onClick?: () => void
  className?: string
}

export function AlbumSticker({
  countryCode,
  stickerNumber,
  isOwned,
  quantity = 0,
  extras = 0,
  isPasted = false,
  isUnlocked = false,
  onClick,
  className,
}: AlbumStickerProps) {
  const [imageError, setImageError] = useState(false)
  const [showUnlockAnimation, setShowUnlockAnimation] = useState(false)
  const imagePath = getStickerImagePath(countryCode, stickerNumber)
  const stickerCode = getStickerCode(countryCode, stickerNumber)

  // Trigger unlock animation when isUnlocked changes to true
  useEffect(() => {
    if (isUnlocked) {
      setShowUnlockAnimation(true)
      const timer = setTimeout(() => setShowUnlockAnimation(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [isUnlocked])

  return (
    <div
      className={cn(
        'relative aspect-[3/4] cursor-pointer transition-all duration-300 hover:scale-105',
        !isOwned && 'opacity-50',
        showUnlockAnimation && 'animate-pulse shadow-[0_0_30px_var(--color-primary)]/50',
        className
      )}
      onClick={onClick}
    >
      {/* Sticker Code */}
      <div className="absolute top-1 left-1 z-10">
        <div className="text-[8px] font-bold text-white bg-black/50 backdrop-blur-sm px-1.5 py-0.5 rounded">
          {stickerCode}
        </div>
      </div>

      {/* Pasted Indicator */}
      {isOwned && isPasted && (
        <div className="absolute top-1 right-1 z-10">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-success shadow-[0_0_10px_var(--color-success)]">
            <Sparkles className="h-3 w-3 text-success-foreground" />
          </div>
        </div>
      )}

      {/* Extras Indicator */}
      {isOwned && extras > 0 && (
        <div className="absolute bottom-1 right-1 z-10">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary shadow-[0_0_10px_var(--color-primary)]">
            <Plus className="h-3 w-3 text-primary-foreground" />
          </div>
        </div>
      )}

      {/* Lock Icon for Unowned */}
      {!isOwned && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
          <Lock className="h-6 w-6 text-white/40" />
        </div>
      )}

      {/* Sticker Image */}
      <div className="relative h-full w-full">
        {imageError ? (
          // Fallback placeholder
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted/50">
            <span className="text-xl font-bold text-muted-foreground">
              {stickerNumber}
            </span>
          </div>
        ) : (
          <Image
            src={imagePath}
            alt={`Sticker ${stickerNumber}`}
            fill
            className={cn(
              'object-contain p-1 transition-all duration-500',
              !isOwned && 'grayscale brightness-75',
              isOwned && showUnlockAnimation && 'grayscale-0 brightness-100'
            )}
            onError={() => setImageError(true)}
            sizes="(max-width: 768px) 80px, 96px"
          />
        )}
      </div>

      {/* Glow Effect for Unlocked */}
      {showUnlockAnimation && (
        <div className="absolute inset-0 bg-primary/20 animate-pulse rounded" />
      )}
    </div>
  )
}

interface AlbumGridProps {
  countryCode: string
  stickerCount: number
  ownedStickers: Set<number>
  stickerQuantities: Map<number, { quantity: number; extras: number }>
  pastedStickers: Set<number>
  recentlyUnlocked?: number | null
  onStickerClick?: (stickerNumber: number) => void
  className?: string
}

export function AlbumGrid({
  countryCode,
  stickerCount,
  ownedStickers,
  stickerQuantities,
  pastedStickers,
  recentlyUnlocked = null,
  onStickerClick,
  className,
}: AlbumGridProps) {
  const country = getAvailableCountries().find(c => c.code === countryCode)
  const skipStickers = country?.skipStickers || []
  
  return (
    <div className={cn('grid grid-cols-3 gap-1 sm:gap-2', className)}>
      {Array.from({ length: stickerCount }, (_, i) => i + 1)
        .filter(num => !skipStickers.includes(num))
        .map((stickerNumber) => {
        const quantities = stickerQuantities.get(stickerNumber) || { quantity: 0, extras: 0 }
        return (
          <AlbumSticker
            key={stickerNumber}
            countryCode={countryCode}
            stickerNumber={stickerNumber}
            isOwned={ownedStickers.has(stickerNumber)}
            quantity={quantities.quantity}
            extras={quantities.extras}
            isPasted={pastedStickers.has(stickerNumber)}
            isUnlocked={recentlyUnlocked === stickerNumber}
            onClick={() => onStickerClick?.(stickerNumber)}
          />
        )
      })}
    </div>
  )
}
