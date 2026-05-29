'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { Suspense } from 'react'
import Image from 'next/image'
import { TopNav, BottomNav } from '@/components/navigation'
import { PageHero } from '@/components/page-hero'
import { AlbumGrid } from '@/components/album-sticker'
import { CollectionProgress } from '@/components/stats-display'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Team, Player, UserSticker } from '@/lib/types'
import { getAvailableCountries, getStickerImagePath, getStickerCode, getCountryIconPath, COUNTRY_ALBUMS } from '@/lib/album-images'
import { ArrowLeft, X, Plus, Minus, BookOpen } from 'lucide-react'

interface AlbumPageProps {
  teams: Team[]
  players: Player[]
  userStickersMap: Map<string, UserSticker>
  userId: string
}

function AlbumPageContent({ teams, players, userStickersMap: initialMap, userId }: AlbumPageProps) {
  const [userStickersMap, setUserStickersMap] = useState(initialMap)
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null)
  const [selectedSticker, setSelectedSticker] = useState<{ countryCode: string; stickerNumber: number } | null>(null)
  const [modalIsPasted, setModalIsPasted] = useState(false)
  const [modalExtras, setModalExtras] = useState(0)
  const [isUpdating, setIsUpdating] = useState(false)

  const supabase = createClient()
  const availableCountries = getAvailableCountries()

  const closeCountryPack = useCallback(() => {
    setSelectedCountry(null)
    setSelectedSticker(null)
  }, [])

  useEffect(() => {
    if (!selectedSticker) return
    
    const country = availableCountries.find(c => c.code === selectedSticker.countryCode)
    if (!country) return
    
    const player = players.find(
      (p) =>
        p.team?.code === country.code &&
        (p.sticker_number === `${country.code.toLowerCase()}${selectedSticker.stickerNumber}` || p.sticker_number === `${country.code.toLowerCase()}${selectedSticker.stickerNumber}`)
    )
    const sticker = player ? userStickersMap.get(player.id) : null
    
    setModalIsPasted(sticker?.is_pasted || false)
    const currentQuantity = sticker?.quantity || 0
    setModalExtras(sticker?.is_pasted ? Math.max(0, currentQuantity - 1) : currentQuantity)
  }, [selectedSticker, players, userStickersMap, availableCountries])

  useEffect(() => {
    if (!selectedCountry) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedSticker) {
          setSelectedSticker(null)
        } else {
          closeCountryPack()
        }
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [selectedCountry, selectedSticker, closeCountryPack])

  const stats = useMemo(() => {
    const total = players.length
    const owned = Array.from(userStickersMap.values()).filter(s => s.is_pasted).length
    const duplicates = Array.from(userStickersMap.values()).reduce(
      (acc, s) => acc + Math.max(0, s.quantity - 1),
      0
    )
    return {
      total,
      owned,
      missing: total - owned,
      duplicates,
      percentage: total > 0 ? (owned / total) * 100 : 0,
    }
  }, [players, userStickersMap])

  const handleAlbumStickerClick = (stickerNumber: number) => {
    if (selectedCountry) {
      setSelectedSticker({ countryCode: selectedCountry, stickerNumber })
    }
  }

  const getCountryOwnedStickers = (countryCode: string): Set<number> => {
    const owned = new Set<number>()
    players
      .filter(p => p.team?.code === countryCode)
      .forEach(player => {
        const sticker = userStickersMap.get(player.id)
        if (sticker && sticker.quantity > 0) {
          const num = parseInt(player.sticker_number.replace(/[a-zA-Z]/g, ''))
          if (!isNaN(num)) owned.add(num)
        }
      })
    return owned
  }

  const getCountryStickerQuantities = (countryCode: string) => {
    const quantities = new Map<number, { quantity: number; extras: number }>()
    players
      .filter(p => p.team?.code === countryCode)
      .forEach(player => {
        const sticker = userStickersMap.get(player.id)
        const num = parseInt(player.sticker_number.replace(/[a-zA-Z]/g, ''))
        if (!isNaN(num)) {
          quantities.set(num, {
            quantity: sticker?.quantity ?? 0,
            extras: sticker ? Math.max(0, sticker.quantity - 1) : 0,
          })
        }
      })
    return quantities
  }

  const getCountryPastedStickers = (countryCode: string): Set<number> => {
    const pasted = new Set<number>()
    players
      .filter(p => p.team?.code === countryCode)
      .forEach(player => {
        const sticker = userStickersMap.get(player.id)
        if (sticker?.is_pasted) {
          const num = parseInt(player.sticker_number.replace(/[a-zA-Z]/g, ''))
          if (!isNaN(num)) pasted.add(num)
        }
      })
    return pasted
  }

  const getCountryExtrasCount = (countryCode: string): number => {
    let extras = 0
    players
      .filter(p => p.team?.code === countryCode)
      .forEach(player => {
        const sticker = userStickersMap.get(player.id)
        if (sticker?.quantity > 0) {
          if (sticker.is_pasted) {
            extras += Math.max(0, sticker.quantity - 1)
          } else {
            extras += sticker.quantity
          }
        }
      })
    return extras
  }

  const handleSaveSticker = async () => {
    if (!selectedSticker) return
    setIsUpdating(true)
    try {
      const country = availableCountries.find(c => c.code === selectedSticker.countryCode)
      if (!country) return
      const player = players.find(
        (p) =>
          p.team?.code === country.code &&
          (p.sticker_number === `${country.code.toLowerCase()}${selectedSticker.stickerNumber}` || p.sticker_number === `${country.code.toLowerCase()}${selectedSticker.stickerNumber}`)
      )
      if (!player) return
      const existing = userStickersMap.get(player.id)

      const quantity = modalIsPasted ? modalExtras + 1 : modalExtras

      if (quantity === 0) {
        if (existing) {
          const { error } = await supabase.from('user_stickers').delete().eq('id', existing.id)
          if (error) throw error
          setUserStickersMap(prev => {
            const m = new Map(prev)
            m.delete(player.id)
            return m
          })
        }
      } else if (existing) {
        const { error } = await supabase
          .from('user_stickers')
          .update({ quantity, is_pasted: modalIsPasted })
          .eq('id', existing.id)
        if (error) throw error
        setUserStickersMap(prev => {
          const m = new Map(prev)
          m.set(player.id, { ...existing, quantity, is_pasted: modalIsPasted })
          return m
        })
      } else {
        const { data, error } = await supabase
          .from('user_stickers')
          .insert({ user_id: userId, player_id: player.id, quantity, is_pasted: modalIsPasted })
          .select()
          .single()
        if (error) throw error
        setUserStickersMap(prev => {
          const m = new Map(prev)
          m.set(player.id, data)
          return m
        })
      }
      toast.success('Figurinha atualizada!')
      setSelectedSticker(null)
    } catch {
      toast.error('Erro ao atualizar figurinha')
    } finally {
      setIsUpdating(false)
    }
  }

  const activeCountry = selectedCountry
    ? availableCountries.find(c => c.code === selectedCountry)
    : null

  return (
    <div className="min-h-screen pb-24">
      <TopNav />

      <main className="mx-auto max-w-lg space-y-4 p-4">
        <PageHero
          title="Meu Álbum"
          subtitle={`${stats.owned} de ${stats.total} figurinhas coladas`}
          icon={BookOpen}
          accent="green"
        />

        <CollectionProgress stats={stats} showDetails />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {availableCountries.map(country => {
            const pasted = getCountryPastedStickers(country.code)
            const totalStickers = country.skipStickers 
              ? country.stickerCount - country.skipStickers.length 
              : country.stickerCount
            const iconPath = getCountryIconPath(country.code)
            const isComplete = pasted.size === totalStickers
            const extras = getCountryExtrasCount(country.code)

            return (
              <Card
                key={country.code}
                className={`
                  cursor-pointer transition-all duration-300 ease-out
                  border border-white/10 bg-gradient-to-br from-[#111111] to-[#080808]
                  hover:border-primary/50 hover:-translate-y-1
                  hover:shadow-[0_0_30px_rgba(34,197,94,0.2)]
                  active:translate-y-0 active:shadow-[0_0_15px_rgba(34,197,94,0.1)]
                  relative
                `}
                onClick={() => setSelectedCountry(country.code)}
              >
                <CardContent className="p-4 flex flex-col items-center gap-3">
                  {extras > 0 && (
                    <span className="absolute top-3 right-3 bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 px-2 py-0.5 rounded-full text-[10px] font-bold z-10">
                      +{extras}
                    </span>
                  )}

                  <div className="relative w-full aspect-square max-w-32 mb-1">
                    <Image
                      src={iconPath}
                      alt={country.name}
                      fill
                      className="object-contain drop-shadow-lg"
                      onError={e => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  </div>

                  <div className="text-center w-full flex flex-col gap-1">
                    <h3 className="font-bold text-sm text-white leading-tight">
                      {country.name}
                    </h3>
                    <p
                      className={`text-lg font-black ${
                        isComplete ? 'text-primary' : 'text-white/80'
                      }`}
                    >
                      {pasted.size}/{totalStickers}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </main>

      {/* Pack overlay - tap outside, X, Voltar or Escape to close */}
      {selectedCountry && activeCountry && (
        <div
          className="fixed inset-0 z-[60] flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Álbum ${activeCountry.name}`}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/85 backdrop-blur-sm cursor-default"
            aria-label="Fechar álbum"
            onClick={closeCountryPack}
          />

          <div
            className="relative mt-auto mx-auto w-full max-w-lg max-h-[92vh] flex flex-col rounded-t-2xl border border-primary/20 bg-background shadow-[0_-8px_60px_rgba(34,197,94,0.12)] animate-in slide-in-from-bottom duration-300"
            onClick={e => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-white/10 bg-black px-4 py-3 rounded-t-2xl">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="gap-2 text-white hover:bg-white/10 hover:text-primary"
                onClick={closeCountryPack}
              >
                <ArrowLeft className="h-5 w-5" />
                Voltar
              </Button>
              <div className="text-center min-w-0 flex-1 px-2">
                <p className="font-bold text-sm truncate">{activeCountry.name}</p>
                <p className="text-[10px] text-muted-foreground">
                  {getCountryPastedStickers(activeCountry.code).size}/
                  {activeCountry.skipStickers 
                    ? activeCountry.stickerCount - activeCountry.skipStickers.length 
                    : activeCountry.stickerCount}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 h-10 w-10 text-white hover:bg-primary hover:text-black"
                onClick={closeCountryPack}
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 overscroll-contain">
              <AlbumGrid
                countryCode={activeCountry.code}
                stickerCount={activeCountry.stickerCount}
                ownedStickers={getCountryOwnedStickers(activeCountry.code)}
                stickerQuantities={getCountryStickerQuantities(activeCountry.code)}
                pastedStickers={getCountryPastedStickers(activeCountry.code)}
                onStickerClick={handleAlbumStickerClick}
              />
            </div>
          </div>
        </div>
      )}

      <Dialog
        open={!!selectedSticker}
        onOpenChange={open => {
          if (!open) setSelectedSticker(null)
        }}
      >
        <DialogContent
          className="max-w-sm border-primary/20 bg-[#0a0a0a]"
          onInteractOutside={() => setSelectedSticker(null)}
        >
          <DialogHeader>
            <DialogTitle className="text-white">Editar figurinha</DialogTitle>
          </DialogHeader>

          {selectedSticker &&
            (() => {
              const country = availableCountries.find(c => c.code === selectedSticker.countryCode)
              if (!country) return null
              const player = players.find(
                (p) =>
                  p.team?.code === country.code &&
                  (p.sticker_number === `${country.code.toLowerCase()}${selectedSticker.stickerNumber}` || p.sticker_number === `${country.code.toLowerCase()}${selectedSticker.stickerNumber}`)
              )
              const sticker = player ? userStickersMap.get(player.id) : null
              const imagePath = getStickerImagePath(country.code, selectedSticker.stickerNumber)

              return (
                <div className="space-y-4 py-2">
                  <div className="flex flex-col items-center gap-3">
                    <div className="relative w-32 h-44 rounded-xl border border-white/10 bg-black/50">
                      <Image
                        src={imagePath}
                        alt=""
                        fill
                        className="object-contain p-2"
                        onError={e => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-black text-primary mb-1">
                        {getStickerCode(country.code, selectedSticker.stickerNumber)}
                      </div>
                      <p className="font-medium text-white">{country.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {player?.name || `Figurinha ${selectedSticker.stickerNumber}`}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                      <span className="text-sm font-medium">No álbum</span>
                      <Switch
                        checked={modalIsPasted}
                        onCheckedChange={setModalIsPasted}
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                      <span className="text-sm font-medium">Extras</span>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-9 w-9 border-white/15"
                          onClick={() => setModalExtras(Math.max(0, modalExtras - 1))}
                          disabled={isUpdating}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center font-bold text-lg">{modalExtras}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-9 w-9 border-white/15"
                          onClick={() => setModalExtras(modalExtras + 1)}
                          disabled={isUpdating}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      variant="ghost"
                      onClick={() => setSelectedSticker(null)}
                      disabled={isUpdating}
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleSaveSticker}
                      disabled={isUpdating}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      {isUpdating ? 'Salvando...' : 'Salvar'}
                    </Button>
                  </DialogFooter>
                </div>
              )
            })()}
        </DialogContent>
      </Dialog>

      <BottomNav />
    </div>
  )
}

export function AlbumPage(props: AlbumPageProps) {
  return (
    <Suspense fallback={<div className="p-4 text-center text-muted-foreground">Carregando...</div>}>
      <AlbumPageContent {...props} />
    </Suspense>
  )
}
