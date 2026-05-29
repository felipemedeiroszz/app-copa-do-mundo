'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { getStickerImagePath, getStickerCode, getAvailableCountries } from '@/lib/album-images'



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
  const imagePath = getStickerImagePath(countryCode, stickerNumber)
  const stickerCode = getStickerCode(countryCode, stickerNumber)
  const hasAnySticker = quantity > 0

  return (
    <div
      className={cn(
        'relative aspect-[3/4] cursor-pointer transition-all duration-300 hover:scale-105',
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
              !hasAnySticker && 'grayscale brightness-75',
              hasAnySticker && 'grayscale-0 brightness-100'
            )}
            onError={() => setImageError(true)}
            sizes="(max-width: 768px) 80px, 96px"
          />
        )}
      </div>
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
