import type { SupabaseClient } from '@supabase/supabase-js'
import type { Listing } from '@/lib/types'

export interface OpenPurchaseChatResult {
  conversationId: string
  isNewConversation: boolean
  productCardSent: boolean
}

function buildProductCardData(listing: Listing) {
  return {
    listing_id: listing.id,
    player: listing.player,
    price: listing.price,
    seller: listing.seller,
    status: listing.status,
    quantity: listing.quantity,
  }
}

/**
 * Abre ou reutiliza a conversa de negociação para um anúncio.
 * Garante: uma conversa por comprador+vendedor+anúncio, transação vinculada,
 * e envio automático do card do produto apenas na primeira vez.
 */
export async function openOrCreatePurchaseChat(
  supabase: SupabaseClient,
  buyerId: string,
  listing: Listing
): Promise<OpenPurchaseChatResult> {
  if (buyerId === listing.seller_id) {
    throw new Error('Não é possível comprar seu próprio anúncio')
  }

  const now = new Date().toISOString()

  // Busca conversa existente (comprador sempre em participant_1 ao criar)
  const { data: existingConv } = await supabase
    .from('conversations')
    .select('id, transaction_id')
    .eq('listing_id', listing.id)
    .or(
      `and(participant_1.eq.${buyerId},participant_2.eq.${listing.seller_id}),and(participant_1.eq.${listing.seller_id},participant_2.eq.${buyerId})`
    )
    .maybeSingle()

  let conversationId = existingConv?.id
  let isNewConversation = false
  let transactionId = existingConv?.transaction_id ?? null

  if (!conversationId) {
    const { data: newConv, error: convError } = await supabase
      .from('conversations')
      .insert({
        participant_1: buyerId,
        participant_2: listing.seller_id,
        listing_id: listing.id,
      })
      .select('id')
      .single()

    if (convError) throw convError
    conversationId = newConv.id
    isNewConversation = true
  }

  if (!transactionId) {
    const { data: existingTx } = await supabase
      .from('transactions')
      .select('id')
      .eq('listing_id', listing.id)
      .eq('buyer_id', buyerId)
      .eq('seller_id', listing.seller_id)
      .in('status', ['pending', 'awaiting_code', 'code_sent', 'completed'])
      .maybeSingle()

    if (existingTx?.id) {
      transactionId = existingTx.id
    } else {
      const { data: newTx, error: txError } = await supabase
        .from('transactions')
        .insert({
          buyer_id: buyerId,
          seller_id: listing.seller_id,
          listing_id: listing.id,
          player_id: listing.player_id,
          quantity: listing.quantity,
          total_price: listing.price,
          status: 'pending',
        })
        .select('id')
        .single()

      if (txError) throw txError
      transactionId = newTx.id
    }

    await supabase
      .from('conversations')
      .update({ transaction_id: transactionId })
      .eq('id', conversationId)
  }

  const { data: existingCards } = await supabase
    .from('messages')
    .select('id')
    .eq('conversation_id', conversationId)
    .eq('message_type', 'product_card')
    .limit(1)

  let productCardSent = (existingCards?.length ?? 0) > 0

  if (!productCardSent) {
    const { error: msgError } = await supabase.from('messages').insert({
      conversation_id: conversationId,
      sender_id: buyerId,
      message_type: 'product_card',
      message_data: buildProductCardData(listing),
    })

    if (msgError) throw msgError
    productCardSent = true

    await supabase
      .from('conversations')
      .update({ last_message_at: now })
      .eq('id', conversationId)
  } else if (isNewConversation) {
    await supabase
      .from('conversations')
      .update({ last_message_at: now })
      .eq('id', conversationId)
  }

  return {
    conversationId,
    isNewConversation,
    productCardSent,
  }
}

export function getNegotiationStatus(
  transactionStatus?: string,
  listingStatus?: string
): { label: string; variant: 'negotiating' | 'code_sent' | 'completed' | 'sold' | 'cancelled' } {
  if (transactionStatus === 'completed') {
    return { label: 'Venda concluída', variant: 'completed' }
  }
  if (transactionStatus === 'code_sent') {
    return { label: 'Aguardando confirmação', variant: 'code_sent' }
  }
  if (transactionStatus === 'pending' || transactionStatus === 'awaiting_code') {
    return { label: 'Negociando', variant: 'negotiating' }
  }
  if (listingStatus === 'sold') {
    return { label: 'Vendido', variant: 'sold' }
  }
  if (listingStatus === 'cancelled') {
    return { label: 'Cancelado', variant: 'cancelled' }
  }
  return { label: 'Disponível', variant: 'negotiating' }
}
