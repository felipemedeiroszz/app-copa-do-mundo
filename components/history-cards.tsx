'use client'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { Transaction, TradeProposal, TradeItem } from '@/lib/types'
import { RARITY_CONFIG } from '@/lib/types'
import { splitTradeItems } from '@/lib/trade-service'
import { ArrowLeftRight, ShoppingBag, CheckCircle2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

function TradeItemsList({ items, label }: { items: TradeItem[]; label: string }) {
  if (items.length === 0) return null
  return (
    <div>
      <p className="text-[10px] font-medium text-muted-foreground uppercase mb-1">{label}</p>
      <div className="flex flex-wrap gap-1">
        {items.map(item => (
          <Badge key={item.id} variant="secondary" className="text-[10px] gap-1 bg-white/5 border-white/10">
            {item.player?.sticker_number}
            <span className="opacity-80">{item.player?.name}</span>
            {item.quantity > 1 && <span>x{item.quantity}</span>}
          </Badge>
        ))}
      </div>
    </div>
  )
}

export function PurchaseHistoryCard({
  transaction,
  userId,
}: {
  transaction: Transaction
  userId: string
}) {
  const isBuyer = transaction.buyer_id === userId
  const other = isBuyer ? transaction.seller : transaction.buyer
  const player = transaction.player
  const rarity = player ? RARITY_CONFIG[player.rarity] : null
  const date = transaction.code_confirmed_at || transaction.created_at

  return (
    <Card className="overflow-hidden border-white/10 bg-card">
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-black border border-primary/20">
            {player?.image_url ? (
              <img src={player.image_url} alt="" className="h-12 w-12 object-contain" />
            ) : (
              <span className="text-sm font-bold text-muted-foreground">
                {player?.sticker_number}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm truncate text-white">{player?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {isBuyer ? 'Compra' : 'Venda'} · @{other?.username}
                </p>
              </div>
              <Badge className="shrink-0 gap-1 bg-primary/15 text-primary border-primary/30">
                <CheckCircle2 className="h-3 w-3" />
                Concluída
              </Badge>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {rarity && player?.rarity !== 'comum' && (
                <Badge className={`text-[9px] ${rarity.color}`}>{rarity.label}</Badge>
              )}
              <span className="text-sm font-bold text-accent">
                R$ {Number(transaction.total_price).toFixed(2)}
              </span>
              <span className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(date), { addSuffix: true, locale: ptBR })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function TradeHistoryCard({
  trade,
  userId,
}: {
  trade: TradeProposal & { trade_items?: TradeItem[] }
  userId: string
}) {
  const isProposer = trade.proposer_id === userId
  const other = isProposer ? trade.receiver : trade.proposer
  const { offered, requested } = splitTradeItems(trade)
  const myItems = isProposer ? offered : requested
  const theirItems = isProposer ? requested : offered

  return (
    <Card className="overflow-hidden border-white/10 bg-card">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 font-bold text-primary text-sm">
              {other?.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">@{other?.username}</p>
              <p className="text-[10px] text-muted-foreground">
                {formatDistanceToNow(new Date(trade.updated_at), {
                  addSuffix: true,
                  locale: ptBR,
                })}
              </p>
            </div>
          </div>
          <Badge className="gap-1 bg-primary/10 text-primary border-primary/30">
            <ArrowLeftRight className="h-3 w-3" />
            Troca
          </Badge>
        </div>
        <TradeItemsList items={myItems} label="Você deu" />
        <TradeItemsList items={theirItems} label="Você recebeu" />
      </CardContent>
    </Card>
  )
}

export function EmptyHistory({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof ShoppingBag
  title: string
  description: string
}) {
  return (
    <Card className="border-dashed border-white/10">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <Icon className="mb-4 h-12 w-12 text-muted-foreground" />
        <p className="font-medium text-white">{title}</p>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  )
}
