import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfilePage } from './profile-page'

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
  
  // Fetch user stats
  const { data: userStickers } = await supabase
    .from('user_stickers')
    .select('*')
    .eq('user_id', user.id)
  
  const { count: totalPlayers } = await supabase
    .from('players')
    .select('*', { count: 'exact', head: true })
  
  // Fetch recent reviews
  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, reviewer:profiles!reviews_reviewer_id_fkey(*)')
    .eq('reviewed_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)
  
  // Calculate collection stats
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
  
  return (
    <ProfilePage 
      profile={profile}
      collectionStats={collectionStats}
      reviews={reviews || []}
      email={user.email || ''}
    />
  )
}
