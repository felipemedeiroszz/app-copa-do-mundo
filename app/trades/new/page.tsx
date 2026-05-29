import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CreateTradePage } from './create-trade-page'

export default async function NewTradePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: userStickers } = await supabase
    .from('user_stickers')
    .select('*, player:players(*, team:teams(*))')
    .eq('user_id', user.id)
    .gt('quantity', 0)
    .order('quantity', { ascending: false })

  const { data: wishlist } = await supabase
    .from('wishlist')
    .select('*, player:players(*, team:teams(*))')
    .eq('user_id', user.id)

  const { data: players } = await supabase
    .from('players')
    .select('*, team:teams(*)')
    .order('sticker_number', { ascending: true })

  return (
    <CreateTradePage
      userId={user.id}
      userStickers={userStickers || []}
      wishlist={wishlist || []}
      players={players || []}
    />
  )
}
