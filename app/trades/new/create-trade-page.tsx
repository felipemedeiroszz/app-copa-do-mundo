'use client'

import { useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { TopNav, BottomNav } from '@/components/navigation'
import { PageHero } from '@/components/page-hero'
import { StickerCard, StickerGrid } from '@/components/sticker-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { createTradeProposal } from '@/lib/trade-service'
import { toast } from 'sonner'
import type { Player, Profile, UserSticker, WishlistItem } from '@/lib/types'
import {
  ArrowLeft,
  ArrowLeftRight,
  Search,
  User,
  Plus,
  Minus,
  Send,
  Heart,
  Package,
} from 'lucide-react'

interface SelectedItem {
  player_id: string
  quantity: number
  player?: Player
}

interface CreateTradePageProps {
  userId: string
  userStickers: UserSticker[]
  wishlist: WishlistItem[]
  players: Player[]
}

export function CreateTradePage({
  userId,
  userStickers,
  wishlist,
  players,
}: CreateTradePageProps) {
  const router = useRouter()
  const supabase = createClient()

  const [receiverQuery, setReceiverQuery] = useState('')
  const [receiverResults, setReceiverResults] = useState<Profile[]>([])
  const [selectedReceiver, setSelectedReceiver] = useState<Profile | null>(null)
  const [isSearching, setIsSearching] = useState(false)

  const [offered, setOffered] = useState<SelectedItem[]>([])
  const [requested, setRequested] = useState<SelectedItem[]>([])
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [offerSearch, setOfferSearch] = useState('')
  const [requestSearch, setRequestSearch] = useState('')
  const [requestTab, setRequestTab] = useState<'wishlist' | 'all'>('wishlist')

  const tradableStickers = useMemo(
    () => userStickers.filter(s => s.player && s.quantity > 0),
    [userStickers]
  )

  const filteredOfferStickers = useMemo(() => {
    if (!offerSearch.trim()) return tradableStickers
    const q = offerSearch.toLowerCase()
    return tradableStickers.filter(
      s =>
        s.player?.name.toLowerCase().includes(q) ||
        s.player?.sticker_number.toLowerCase().includes(q) ||
        s.player?.team?.name.toLowerCase().includes(q)
    )
  }, [tradableStickers, offerSearch])

  const wishlistPlayers = useMemo(
    () => wishlist.map(w => w.player).filter(Boolean) as Player[],
    [wishlist]
  )

  const filteredRequestPlayers = useMemo(() => {
    const source = requestTab === 'wishlist' ? wishlistPlayers : players
    if (!requestSearch.trim()) return source.slice(0, 60)
    const q = requestSearch.toLowerCase()
    return source
      .filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.sticker_number.toLowerCase().includes(q) ||
          p.team?.name.toLowerCase().includes(q)
      )
      .slice(0, 60)
  }, [requestTab, wishlistPlayers, players, requestSearch])

  const searchReceivers = useCallback(async () => {
    const q = receiverQuery.trim()
    if (q.length < 2) {
      setReceiverResults([])
      return
    }
    setIsSearching(true)
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', `%${q}%`)
      .neq('id', userId)
      .limit(8)
    setReceiverResults(data || [])
    setIsSearching(false)
  }, [receiverQuery, userId, supabase])

  const getOfferedQty = (playerId: string) =>
    offered.find(o => o.player_id === playerId)?.quantity ?? 0

  const getRequestedQty = (playerId: string) =>
    requested.find(r => r.player_id === playerId)?.quantity ?? 0

  const getMaxOffer = (sticker: UserSticker) => {
    const used = getOfferedQty(sticker.player_id)
    return sticker.quantity - used
  }

  const adjustOffered = (sticker: UserSticker, delta: number) => {
    const max = sticker.quantity
    setOffered(prev => {
      const existing = prev.find(o => o.player_id === sticker.player_id)
      const current = existing?.quantity ?? 0
      const next = Math.max(0, Math.min(max, current + delta))
      if (next === 0) {
        return prev.filter(o => o.player_id !== sticker.player_id)
      }
      if (existing) {
        return prev.map(o =>
          o.player_id === sticker.player_id ? { ...o, quantity: next } : o
        )
      }
      return [
        ...prev,
        { player_id: sticker.player_id, quantity: next, player: sticker.player },
      ]
    })
  }

  const adjustRequested = (player: Player, delta: number) => {
    setRequested(prev => {
      const existing = prev.find(r => r.player_id === player.id)
      const current = existing?.quantity ?? 0
      const next = Math.max(0, Math.min(5, current + delta))
      if (next === 0) {
        return prev.filter(r => r.player_id !== player.id)
      }
      if (existing) {
        return prev.map(r =>
          r.player_id === player.id ? { ...r, quantity: next } : r
        )
      }
      return [...prev, { player_id: player.id, quantity: next, player }]
    })
  }

  const handleSubmit = async () => {
    if (!selectedReceiver) {
      toast.error('Selecione o colecionador para trocar')
      return
    }
    if (offered.length === 0 || requested.length === 0) {
      toast.error('Adicione figurinhas em ambos os lados da troca')
      return
    }

    setIsSubmitting(true)
    try {
      await createTradeProposal(supabase, {
        proposerId: userId,
        receiverId: selectedReceiver.id,
        offered: offered.map(o => ({ player_id: o.player_id, quantity: o.quantity })),
        requested: requested.map(r => ({ player_id: r.player_id, quantity: r.quantity })),
        message,
      })
      toast.success('Proposta enviada!')
      router.push('/trades')
    } catch (err) {
      console.error(err)
      toast.error(err instanceof Error ? err.message : 'Erro ao enviar proposta')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen pb-24">
      <TopNav />

      <main className="mx-auto max-w-lg space-y-4 p-4">
        <Button variant="ghost" size="sm" className="-ml-2 mb-1" onClick={() => router.back()}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Voltar
        </Button>
        <PageHero
          title="Nova Troca"
          subtitle="Monte sua proposta e envie a outro colecionador"
          icon={ArrowLeftRight}
          accent="green"
        />

        {/* Destinatário */}
        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-primary" />
              Trocar com
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedReceiver ? (
              <div className="flex items-center justify-between rounded-xl bg-primary/10 p-3 ring-1 ring-primary/20">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 font-bold text-primary">
                    {selectedReceiver.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">@{selectedReceiver.username}</p>
                    <p className="text-xs text-muted-foreground">
                      Nível {selectedReceiver.level}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedReceiver(null)}
                >
                  Alterar
                </Button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por @username..."
                      value={receiverQuery}
                      onChange={e => setReceiverQuery(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && searchReceivers()}
                      className="pl-9"
                    />
                  </div>
                  <Button onClick={searchReceivers} disabled={isSearching}>
                    Buscar
                  </Button>
                </div>
                {receiverResults.length > 0 && (
                  <div className="space-y-1">
                    {receiverResults.map(profile => (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => {
                          setSelectedReceiver(profile)
                          setReceiverResults([])
                        }}
                        className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted font-bold text-sm">
                          {profile.username.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">@{profile.username}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Ofereço */}
        <Card className="border-primary/25">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Package className="h-4 w-4 text-primary" />
              Você oferece
              {offered.length > 0 && (
                <Badge variant="secondary" className="ml-auto">
                  {offered.reduce((s, o) => s + o.quantity, 0)} un.
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Buscar na sua coleção..."
              value={offerSearch}
              onChange={e => setOfferSearch(e.target.value)}
            />
            {filteredOfferStickers.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-4">
                Nenhuma figurinha disponível para oferecer
              </p>
            ) : (
              <StickerGrid columns={4}>
                {filteredOfferStickers.map(sticker => {
                  if (!sticker.player) return null
                  const qty = getOfferedQty(sticker.player_id)
                  return (
                    <div key={sticker.id} className="relative">
                      <StickerCard
                        player={sticker.player}
                        owned
                        quantity={sticker.quantity}
                        size="sm"
                        className={qty > 0 ? 'ring-2 ring-primary' : ''}
                      />
                      <div className="mt-1 flex items-center justify-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          disabled={qty === 0}
                          onClick={() => adjustOffered(sticker, -1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-6 text-center text-xs font-bold">{qty}</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          disabled={getMaxOffer(sticker) <= 0}
                          onClick={() => adjustOffered(sticker, 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </StickerGrid>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 ring-2 ring-primary/40">
            <ArrowLeftRight className="h-5 w-5 text-primary" />
          </div>
        </div>

        {/* Solicito */}
        <Card className="border-accent/25">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Heart className="h-4 w-4 text-accent" />
              Você quer receber
              {requested.length > 0 && (
                <Badge variant="secondary" className="ml-auto">
                  {requested.reduce((s, r) => s + r.quantity, 0)} un.
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={requestTab === 'wishlist' ? 'default' : 'outline'}
                onClick={() => setRequestTab('wishlist')}
              >
                Favoritas
              </Button>
              <Button
                type="button"
                size="sm"
                variant={requestTab === 'all' ? 'default' : 'outline'}
                onClick={() => setRequestTab('all')}
              >
                Catálogo
              </Button>
            </div>
            <Input
              placeholder="Buscar figurinha..."
              value={requestSearch}
              onChange={e => setRequestSearch(e.target.value)}
            />
            <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
              {filteredRequestPlayers.map(player => {
                const qty = getRequestedQty(player.id)
                return (
                  <div
                    key={player.id}
                    className={`flex items-center justify-between rounded-lg border p-2 transition-colors ${
                      qty > 0 ? 'border-accent/50 bg-accent/5' : 'border-border'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge variant="outline" className="shrink-0 text-[10px]">
                        {player.sticker_number}
                      </Badge>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{player.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {player.team?.name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        disabled={qty === 0}
                        onClick={() => adjustRequested(player, -1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-5 text-center text-xs font-bold">{qty}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => adjustRequested(player, 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <Label className="text-sm text-muted-foreground">Mensagem (opcional)</Label>
            <Textarea
              placeholder="Ex: Tenho repetida, aceita trocar?"
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={2}
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Button
          className="w-full h-12 btn-neon"
          disabled={isSubmitting || !selectedReceiver}
          onClick={handleSubmit}
        >
          <Send className="mr-2 h-4 w-4" />
          {isSubmitting ? 'Enviando...' : 'Enviar Proposta'}
        </Button>
      </main>

      <BottomNav />
    </div>
  )
}
