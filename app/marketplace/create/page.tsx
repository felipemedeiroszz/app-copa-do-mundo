import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CreateListingPage } from './create-listing-page'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  // Fetch user's stickers with duplicates
  const { data: userStickers } = await supabase
    .from('user_stickers')
    .select('*, player:players(*, team:teams(*))')
    .eq('user_id', user.id)
    .gt('quantity', 0)
    .order('acquired_at', { ascending: false })
  
  // Filter to only show duplicates (quantity > 1) or all stickers
  const duplicates = userStickers?.filter(s => s.quantity > 1) || []
  
  return (
    <CreateListingPage 
      userId={user.id}
      userStickers={userStickers || []}
      duplicates={duplicates}
    />
  )
}
