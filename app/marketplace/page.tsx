import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { MarketplacePage } from './marketplace-page'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  // Fetch active listings
  const { data: listings } = await supabase
    .from('listings')
    .select('*, seller:profiles(*), player:players(*, team:teams(*))')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
  
  // Fetch all teams for filtering
  const { data: teams } = await supabase
    .from('teams')
    .select('*')
    .order('name', { ascending: true })
  
  // Fetch user's wishlist
  const { data: wishlist } = await supabase
    .from('wishlist')
    .select('player_id')
    .eq('user_id', user.id)
  
  const wishlistIds = new Set(wishlist?.map((w: { player_id: string }) => w.player_id) || [])

  const { data: purchaseHistory } = await supabase
    .from('transactions')
    .select(`
      *,
      buyer:profiles!transactions_buyer_id_fkey(*),
      seller:profiles!transactions_seller_id_fkey(*),
      player:players(*, team:teams(*))
    `)
    .eq('status', 'completed')
    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
    .order('code_confirmed_at', { ascending: false })
    .limit(50)
  
  return (
    <MarketplacePage 
      listings={listings || []}
      teams={teams || []}
      wishlistIds={wishlistIds}
      purchaseHistory={purchaseHistory || []}
      userId={user.id}
    />
  )
}
