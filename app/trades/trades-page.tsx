'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { TopNav, BottomNav } from '@/components/navigation'
import { PageHero } from '@/components/page-hero'
import { StickerCard, StickerGrid } from '@/components/sticker-card'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { createClient } from '@/lib/supabase/client'
import { acceptTradeProposal, splitTradeItems } from '@/lib/trade-service'
import { TradeHistoryCard, EmptyHistory } from '@/components/history-cards'
import { toast } from 'sonner'
import type { TradeProposal, TradeItem, UserSticker, WishlistItem } from '@/lib/types'
import { getPlayerStickerImagePath } from '@/lib/album-images'
import { 
  ArrowLeftRight,
  Inbox,
  Send,
  Check,
  X,
  Clock,
  Heart,
  Repeat,
  Plus,
  ArrowRight,
  History,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface TradesPageProps {
  receivedTrades: (TradeProposal & { trade_items?: TradeItem[] })[]
  sentTrades: (TradeProposal & { trade_items?: TradeItem[] })[]
  tradeHistory: (TradeProposal & { trade_items?: TradeItem[] })[]
  duplicates: UserSticker[]
  wishlist: WishlistItem[]
  userId: string
}

export function TradesPage({ 
  receivedTrades: initialReceived, 
  sentTrades: initialSent,
  tradeHistory,
  duplicates,
  wishlist,
  userId 
}: TradesPageProps) {
  const [receivedTrades, setReceivedTrades] = useState(initialReceived)
  const [sentTrades, setSentTrades] = useState(initialSent)
  const [history, setHistory] = useState(tradeHistory)
  const [isProcessing, setIsProcessing] = useState<string | null>(null)
  
  const supabase = createClient()
  
  const pendingReceived = receivedTrades.filter(t => t.status === 'pending')
  const pendingSent = sentTrades.filter(t => t.status === 'pending')
  
  const handleAcceptTrade = async (tradeId: string) => {
    setIsProcessing(tradeId)
    try {
      await acceptTradeProposal(supabase, tradeId, userId)
      const accepted = receivedTrades.find(t => t.id === tradeId)
      setReceivedTrades(prev => prev.filter(t => t.id !== tradeId))
      if (accepted) {
        setHistory(prev => [
          { ...accepted, status: 'accepted' as const, updated_at: new Date().toISOString() },
          ...prev,
        ])
      }
      toast.success('Troca concluída! Figurinhas transferidas.')
    } catch (err) {
      console.error(err)
      toast.error(err instanceof Error ? err.message : 'Erro ao aceitar troca')
    } finally {
      setIsProcessing(null)
    }
  }
  
  const handleRejectTrade = async (tradeId: string) => {
    setIsProcessing(tradeId)
    
    const { error } = await supabase
      .from('trade_proposals')
      .update({ status: 'rejected', updated_at: new Date().toISOString() })
      .eq('id', tradeId)
    
    if (error) {
      toast.error('Erro ao recusar troca')
      setIsProcessing(null)
      return
    }
    
    setReceivedTrades(prev => 
      prev.map(t => t.id === tradeId ? { ...t, status: 'rejected' as const } : t)
    )
    toast.success('Troca recusada')
    setIsProcessing(null)
  }
  
  const handleCancelTrade = async (tradeId: string) => {
    setIsProcessing(tradeId)
    
    const { error } = await supabase
      .from('trade_proposals')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', tradeId)
    
    if (error) {
      toast.error('Erro ao cancelar troca')
      setIsProcessing(null)
      return
    }
    
    setSentTrades(prev => 
      prev.map(t => t.id === tradeId ? { ...t, status: 'cancelled' as const } : t)
    )
    toast.success('Troca cancelada')
    setIsProcessing(null)
  }
  
  return (
    <div className="min-h-screen pb-20">
      <TopNav />
      
      <main className="mx-auto max-w-lg space-y-4 p-4">
        <PageHero
          title="Central de Trocas"
          subtitle={`${pendingReceived.length + pendingSent.length} proposta${pendingReceived.length + pendingSent.length !== 1 ? 's' : ''} ativa${pendingReceived.length + pendingSent.length !== 1 ? 's' : ''}`}
          icon={ArrowLeftRight}
          accent="green"
          action={
            <Link href="/trades/new">
              <Button size="sm" className="btn-neon">
                <Plus className="mr-1 h-4 w-4" />
                Nova
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Repetidas', value: duplicates.length, icon: Repeat, color: 'text-primary' },
            { label: 'Desejadas', value: wishlist.length, icon: Heart, color: 'text-accent' },
            { label: 'Histórico', value: history.length, icon: History, color: 'text-white' },
          ].map(s => (
            <Card key={s.label} className="border-white/5 bg-card/50">
              <CardContent className="flex flex-col items-center p-3 text-center">
                <s.icon className={`h-4 w-4 mb-1 ${s.color}`} />
                <p className="text-lg font-bold">{s.value}</p>
                <p className="text-[9px] text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="received" className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-10 p-1 bg-muted/30">
            <TabsTrigger value="received" className="gap-1 text-xs sm:text-sm">
              <Inbox className="h-4 w-4 shrink-0" />
              Recebidas
              {pendingReceived.length > 0 && (
                <Badge className="ml-0.5 h-5 px-1.5">{pendingReceived.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="sent" className="gap-1 text-xs sm:text-sm">
              <Send className="h-4 w-4 shrink-0" />
              Enviadas
              {pendingSent.length > 0 && (
                <Badge variant="secondary" className="ml-0.5 h-5 px-1.5">{pendingSent.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-1 text-xs sm:text-sm">
              <History className="h-4 w-4 shrink-0" />
              Histórico
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="received" className="mt-4 space-y-3">
            {receivedTrades.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Inbox className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="font-medium">Nenhuma proposta recebida</p>
                  <p className="text-sm text-muted-foreground">
                    Quando alguém te enviar uma proposta de troca, ela aparecerá aqui
                  </p>
                </CardContent>
              </Card>
            ) : (
              receivedTrades.map((trade) => (
                <TradeCard
                  key={trade.id}
                  trade={trade}
                  type="received"
                  isProcessing={isProcessing === trade.id}
                  onAccept={() => handleAcceptTrade(trade.id)}
                  onReject={() => handleRejectTrade(trade.id)}
                />
              ))
            )}
          </TabsContent>
          
          <TabsContent value="sent" className="mt-4 space-y-3">
            {sentTrades.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Send className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="font-medium">Nenhuma proposta enviada</p>
                  <p className="text-sm text-muted-foreground">
                    Envie propostas de troca para outros colecionadores
                  </p>
                  <Link href="/trades/new">
                    <Button className="mt-4" size="sm">
                      Criar Proposta
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              sentTrades.map((trade) => (
                <TradeCard
                  key={trade.id}
                  trade={trade}
                  type="sent"
                  isProcessing={isProcessing === trade.id}
                  onCancel={() => handleCancelTrade(trade.id)}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-4 space-y-3">
            {history.length === 0 ? (
              <EmptyHistory
                icon={ArrowLeftRight}
                title="Nenhuma troca realizada"
                description="Trocas aceitas aparecerão aqui no histórico"
              />
            ) : (
              history.map(trade => (
                <TradeHistoryCard key={trade.id} trade={trade} userId={userId} />
              ))
            )}
          </TabsContent>
        </Tabs>
        
        {/* My Duplicates Preview */}
        {duplicates.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Repeat className="h-4 w-4 text-success" />
                Minhas Repetidas
              </CardTitle>
              <Link href="/album?filter=duplicates">
                <Button variant="ghost" size="sm" className="h-8 text-xs">
                  Ver todas <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <StickerGrid columns={5}>
                {duplicates.slice(0, 5).map((sticker) => (
                  sticker.player && (
                    <StickerCard
                      key={sticker.id}
                      player={sticker.player}
                      owned={true}
                      quantity={sticker.quantity - 1}
                      size="sm"
                    />
                  )
                ))}
              </StickerGrid>
            </CardContent>
          </Card>
        )}
      </main>
      
      <BottomNav />
    </div>
  )
}

interface TradeCardProps {
  trade: TradeProposal & { trade_items?: TradeItem[] }
  type: 'received' | 'sent'
  isProcessing: boolean
  onAccept?: () => void
  onReject?: () => void
  onCancel?: () => void
}

function TradeCard({ trade, type, isProcessing, onAccept, onReject, onCancel }: TradeCardProps) {
  const otherUser = type === 'received' ? trade.proposer : trade.receiver
  const { offered: offeredItems, requested: requestedItems } = splitTradeItems(trade)
  
  const statusConfig = {
    pending: { label: 'Pendente', color: 'bg-accent/20 text-accent border border-accent/30', icon: Clock },
    accepted: { label: 'Aceita', color: 'bg-primary text-primary-foreground', icon: Check },
    rejected: { label: 'Recusada', color: 'bg-white/10 text-white border border-white/20', icon: X },
    cancelled: { label: 'Cancelada', color: 'bg-muted text-muted-foreground', icon: X },
  }
  
  const status = statusConfig[trade.status]
  const StatusIcon = status.icon
  
  return (
    <Card className="overflow-hidden border-white/5 bg-card/60">
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-white/10 bg-black/50 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 font-bold text-primary">
              {otherUser?.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold">@{otherUser?.username}</p>
              <p className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(trade.created_at), {
                  addSuffix: true,
                  locale: ptBR,
                })}
              </p>
            </div>
          </div>
          <Badge className={`${status.color} border-0`}>
            <StatusIcon className="mr-1 h-3 w-3" />
            {status.label}
          </Badge>
        </div>
        
        <div className="p-4 space-y-3">
          <div>
            <p className="mb-2 text-xs font-medium text-primary">
              {type === 'received' ? 'Oferece a você:' : 'Você ofereceu:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {offeredItems.map(item =>
                item.player ? (
                  <div key={item.id} className="flex items-center gap-1 rounded-lg bg-primary/10 px-2 py-1 ring-1 ring-primary/25">
                    <Image
                      src={getPlayerStickerImagePath(item.player)}
                      alt={item.player.name}
                      width={24}
                      height={24}
                      className="h-6 w-6 object-contain"
                    />
                    <Badge variant="outline" className="h-5 px-1 text-[10px]">
                      {item.player.sticker_number}
                    </Badge>
                    <span className="text-xs">{item.player.name}</span>
                    {item.quantity > 1 && (
                      <span className="text-[10px] text-muted-foreground">x{item.quantity}</span>
                    )}
                  </div>
                ) : null
              )}
            </div>
          </div>

          {requestedItems.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-accent">
                {type === 'received' ? 'Quer de você:' : 'Você pediu:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {requestedItems.map(item =>
                  item.player ? (
                    <div key={item.id} className="flex items-center gap-1 rounded-lg bg-accent/10 px-2 py-1 ring-1 ring-accent/25">
                      <Image
                        src={getPlayerStickerImagePath(item.player)}
                        alt={item.player.name}
                        width={24}
                        height={24}
                        className="h-6 w-6 object-contain"
                      />
                      <Badge variant="outline" className="h-5 px-1 text-[10px]">
                        {item.player.sticker_number}
                      </Badge>
                      <span className="text-xs">{item.player.name}</span>
                      {item.quantity > 1 && (
                        <span className="text-[10px] text-muted-foreground">x{item.quantity}</span>
                      )}
                    </div>
                  ) : null
                )}
              </div>
            </div>
          )}
          
          {trade.message && (
            <p className="mt-3 rounded-lg bg-muted/30 p-2 text-xs text-muted-foreground">
              {`"${trade.message}"`}
            </p>
          )}
        </div>
        
        {/* Actions */}
        {trade.status === 'pending' && (
          <div className="flex gap-2 border-t border-white/5 bg-black/20 p-3">
            {type === 'received' ? (
              <>
                <Button
                  className="flex-1 btn-neon"
                  size="sm"
                  onClick={onAccept}
                  disabled={isProcessing}
                >
                  <Check className="mr-1 h-4 w-4" />
                  Aceitar
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-white/10"
                  size="sm"
                  onClick={onReject}
                  disabled={isProcessing}
                >
                  <X className="mr-1 h-4 w-4" />
                  Recusar
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                className="w-full border-white/10"
                size="sm"
                onClick={onCancel}
                disabled={isProcessing}
              >
                <X className="mr-1 h-4 w-4" />
                Cancelar Proposta
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
