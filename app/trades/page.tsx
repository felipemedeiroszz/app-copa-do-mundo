import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TradesPage } from './trades-page'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  const tradeSelect = `
    *,
    proposer:profiles!trade_proposals_proposer_id_fkey(*),
    receiver:profiles!trade_proposals_receiver_id_fkey(*),
    trade_items(*, player:players(*, team:teams(*)))
  `

  const { data: receivedTrades } = await supabase
    .from('trade_proposals')
    .select(tradeSelect)
    .eq('receiver_id', user.id)
    .neq('status', 'accepted')
    .order('created_at', { ascending: false })

  const { data: sentTrades } = await supabase
    .from('trade_proposals')
    .select(tradeSelect)
    .eq('proposer_id', user.id)
    .neq('status', 'accepted')
    .order('created_at', { ascending: false })

  const { data: tradeHistory } = await supabase
    .from('trade_proposals')
    .select(tradeSelect)
    .eq('status', 'accepted')
    .or(`proposer_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order('updated_at', { ascending: false })
    .limit(50)
  
  // Fetch user's duplicates for trading
  const { data: duplicates } = await supabase
    .from('user_stickers')
    .select('*, player:players(*, team:teams(*))')
    .eq('user_id', user.id)
    .gt('quantity', 1)
  
  // Fetch user's wishlist
  const { data: wishlist } = await supabase
    .from('wishlist')
    .select('*, player:players(*, team:teams(*))')
    .eq('user_id', user.id)
  
  return (
    <TradesPage 
      receivedTrades={receivedTrades || []}
      sentTrades={sentTrades || []}
      tradeHistory={tradeHistory || []}
      duplicates={duplicates || []}
      wishlist={wishlist || []}
      userId={user.id}
    />
  )
}
