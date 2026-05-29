import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { MessagesPage } from './messages-page'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  // Fetch conversations with last message and related data
  const { data: conversations } = await supabase
    .from('conversations')
    .select(`
      *,
      participant_1_profile:profiles!conversations_participant_1_fkey(*),
      participant_2_profile:profiles!conversations_participant_2_fkey(*),
      listing:listings(*, player:players(*, team:teams(*)), seller:profiles(*)),
      transaction:transactions(*, buyer:profiles(*), seller:profiles(*)),
      messages(*)
    `)
    .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
    .order('last_message_at', { ascending: false })
  
  // Process conversations to get other user and last message
  const processedConversations = conversations?.map((conv: any) => {
    const otherUser = conv.participant_1 === user.id 
      ? conv.participant_2_profile 
      : conv.participant_1_profile
    
    const sortedMessages = conv.messages?.sort((a: { created_at: string }, b: { created_at: string }) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    const lastMessage = sortedMessages?.[0]
    const unreadCount = conv.messages?.filter((m: { is_read: boolean; sender_id: string }) => 
      !m.is_read && m.sender_id !== user.id
    ).length || 0
    
    return {
      ...conv,
      other_user: otherUser,
      last_message: lastMessage,
      unread_count: unreadCount,
      listing: conv.listing,
      transaction: conv.transaction,
    }
  }) || []
  
  return (
    <MessagesPage 
      conversations={processedConversations}
      userId={user.id}
    />
  )
}
