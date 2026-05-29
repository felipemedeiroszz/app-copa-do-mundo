import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AlbumPage } from './album-page'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  // Fetch all teams
  const { data: teams } = await supabase
    .from('teams')
    .select('*')
    .order('group_letter', { ascending: true })
    .order('name', { ascending: true })
  
  // Fetch all players with their teams
  const { data: players } = await supabase
    .from('players')
    .select('*, team:teams(*)')
    .order('sticker_number', { ascending: true })
  
  // Fetch user's stickers
  const { data: userStickers } = await supabase
    .from('user_stickers')
    .select('*')
    .eq('user_id', user.id)
  
  // Create a map for quick lookup
  const userStickersMap = new Map(
    userStickers?.map(s => [s.player_id, s]) || []
  )
  
  return (
    <AlbumPage 
      teams={teams || []}
      players={players || []}
      userStickersMap={userStickersMap}
      userId={user.id}
    />
  )
}
