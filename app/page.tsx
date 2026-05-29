import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { HomePage } from './home-page'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  // Fetch user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()
  
  // Fetch collection stats
  const { data: userStickers } = await supabase
    .from('user_stickers')
    .select('*, player:players(*)')
    .eq('user_id', user.id)
  
  // Fetch total players count
  const { count: totalPlayers } = await supabase
    .from('players')
    .select('*', { count: 'exact', head: true })
  
  // Calculate stats
  const ownedCount = userStickers?.filter(s => s.is_pasted).length || 0
  const duplicatesCount = userStickers?.reduce((acc, s) => acc + Math.max(0, s.quantity - 1), 0) || 0
  const totalCount = totalPlayers || 0
  
  const collectionStats = {
    total: totalCount,
    owned: ownedCount,
    missing: totalCount - ownedCount,
    duplicates: duplicatesCount,
    percentage: totalCount > 0 ? (ownedCount / totalCount) * 100 : 0,
  }
  
  // Fetch recent listings
  const { data: recentListings } = await supabase
    .from('listings')
    .select('*, seller:profiles(*), player:players(*, team:teams(*))')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(6)
  
  // Fetch pending trades
  const { data: pendingTrades } = await supabase
    .from('trade_proposals')
    .select('*, proposer:profiles(*)')
    .eq('receiver_id', user.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(3)
  
  return (
    <HomePage 
      profile={profile}
      collectionStats={collectionStats}
      recentListings={recentListings || []}
      pendingTrades={pendingTrades || []}
      duplicates={userStickers?.filter(s => s.quantity > 1) || []}
    />
  )
}
