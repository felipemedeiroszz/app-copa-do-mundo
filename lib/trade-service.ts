import type { SupabaseClient } from '@supabase/supabase-js'
import type { TradeItem, TradeProposal } from '@/lib/types'

export interface TradeItemInput {
  player_id: string
  quantity: number
}

export interface CreateTradeInput {
  proposerId: string
  receiverId: string
  offered: TradeItemInput[]
  requested: TradeItemInput[]
  message?: string
}

export function splitTradeItems(trade: TradeProposal & { trade_items?: TradeItem[] }) {
  const items = trade.trade_items ?? trade.offered_items ?? []
  const offered = items.filter(i => i.offered_by === trade.proposer_id)
  const requested = items.filter(i => i.offered_by === trade.receiver_id)
  return { offered, requested }
}

async function getStickerQuantity(
  supabase: SupabaseClient,
  userId: string,
  playerId: string
): Promise<number> {
  const { data } = await supabase
    .from('user_stickers')
    .select('quantity')
    .eq('user_id', userId)
    .eq('player_id', playerId)
    .maybeSingle()
  return data?.quantity ?? 0
}

async function transferSticker(
  supabase: SupabaseClient,
  fromUserId: string,
  toUserId: string,
  playerId: string,
  quantity: number
) {
  const { data: senderRow } = await supabase
    .from('user_stickers')
    .select('id, quantity')
    .eq('user_id', fromUserId)
    .eq('player_id', playerId)
    .maybeSingle()

  if (!senderRow || senderRow.quantity < quantity) {
    throw new Error('Quantidade insuficiente de figurinhas para concluir a troca')
  }

  if (senderRow.quantity === quantity) {
    const { error } = await supabase.from('user_stickers').delete().eq('id', senderRow.id)
    if (error) throw error
  } else {
    const { error } = await supabase
      .from('user_stickers')
      .update({ quantity: senderRow.quantity - quantity })
      .eq('id', senderRow.id)
    if (error) throw error
  }

  const { data: receiverRow } = await supabase
    .from('user_stickers')
    .select('id, quantity')
    .eq('user_id', toUserId)
    .eq('player_id', playerId)
    .maybeSingle()

  if (receiverRow) {
    const { error } = await supabase
      .from('user_stickers')
      .update({ quantity: receiverRow.quantity + quantity })
      .eq('id', receiverRow.id)
    if (error) throw error
  } else {
    const { error } = await supabase.from('user_stickers').insert({
      user_id: toUserId,
      player_id: playerId,
      quantity,
    })
    if (error) throw error
  }
}

async function validateTradeInventory(
  supabase: SupabaseClient,
  trade: TradeProposal & { trade_items?: TradeItem[] }
) {
  const { offered, requested } = splitTradeItems(trade)

  for (const item of offered) {
    const qty = await getStickerQuantity(supabase, trade.proposer_id, item.player_id)
    if (qty < item.quantity) {
      throw new Error('O proponente não possui todas as figurinhas oferecidas')
    }
  }

  for (const item of requested) {
    const qty = await getStickerQuantity(supabase, trade.receiver_id, item.player_id)
    if (qty < item.quantity) {
      throw new Error('Você não possui todas as figurinhas solicitadas na proposta')
    }
  }
}

export async function createTradeProposal(
  supabase: SupabaseClient,
  input: CreateTradeInput
): Promise<string> {
  const { proposerId, receiverId, offered, requested, message } = input

  if (proposerId === receiverId) {
    throw new Error('Não é possível trocar consigo mesmo')
  }
  if (offered.length === 0) {
    throw new Error('Selecione ao menos uma figurinha para oferecer')
  }
  if (requested.length === 0) {
    throw new Error('Selecione ao menos uma figurinha que deseja receber')
  }

  for (const item of offered) {
    const qty = await getStickerQuantity(supabase, proposerId, item.player_id)
    if (qty < item.quantity) {
      throw new Error('Você não possui quantidade suficiente de uma das figurinhas oferecidas')
    }
  }

  const { data: trade, error: tradeError } = await supabase
    .from('trade_proposals')
    .insert({
      proposer_id: proposerId,
      receiver_id: receiverId,
      message: message?.trim() || null,
      status: 'pending',
    })
    .select('id')
    .single()

  if (tradeError) throw tradeError

  const rows = [
    ...offered.map(item => ({
      trade_id: trade.id,
      player_id: item.player_id,
      offered_by: proposerId,
      quantity: item.quantity,
    })),
    ...requested.map(item => ({
      trade_id: trade.id,
      player_id: item.player_id,
      offered_by: receiverId,
      quantity: item.quantity,
    })),
  ]

  const { error: itemsError } = await supabase.from('trade_items').insert(rows)
  if (itemsError) {
    await supabase.from('trade_proposals').delete().eq('id', trade.id)
    throw itemsError
  }

  await supabase.from('notifications').insert({
    user_id: receiverId,
    type: 'trade_received',
    title: 'Nova proposta de troca',
    message: 'Você recebeu uma nova proposta de troca',
    data: { trade_id: trade.id },
  })

  return trade.id
}

export async function acceptTradeProposal(
  supabase: SupabaseClient,
  tradeId: string,
  actingUserId: string
) {
  const { data: trade, error } = await supabase
    .from('trade_proposals')
    .select('*, trade_items(*)')
    .eq('id', tradeId)
    .single()

  if (error || !trade) throw new Error('Proposta não encontrada')
  if (trade.status !== 'pending') throw new Error('Esta proposta já foi respondida')
  if (trade.receiver_id !== actingUserId) {
    throw new Error('Apenas o destinatário pode aceitar a troca')
  }

  await validateTradeInventory(supabase, trade)

  const { offered, requested } = splitTradeItems(trade)

  for (const item of offered) {
    await transferSticker(supabase, trade.proposer_id, trade.receiver_id, item.player_id, item.quantity)
  }
  for (const item of requested) {
    await transferSticker(supabase, trade.receiver_id, trade.proposer_id, item.player_id, item.quantity)
  }

  const { error: updateError } = await supabase
    .from('trade_proposals')
    .update({ status: 'accepted', updated_at: new Date().toISOString() })
    .eq('id', tradeId)

  if (updateError) throw updateError

  const bumpTrades = async (userId: string) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('total_trades')
      .eq('id', userId)
      .single()
    if (profile) {
      await supabase
        .from('profiles')
        .update({ total_trades: (profile.total_trades ?? 0) + 1 })
        .eq('id', userId)
    }
  }

  await Promise.all([bumpTrades(trade.proposer_id), bumpTrades(trade.receiver_id)])

  await supabase.from('notifications').insert({
    user_id: trade.proposer_id,
    type: 'trade_accepted',
    title: 'Troca aceita!',
    message: 'Sua proposta de troca foi aceita',
    data: { trade_id: tradeId },
  })
}
