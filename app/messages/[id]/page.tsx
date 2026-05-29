import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ChatConversation } from '@/app/messages/[id]/chat-conversation'

export default async function ChatPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }
  
  // Fetch conversation with all related data
  const { data: conversation, error } = await supabase
    .from('conversations')
    .select(`
      *,
      participant_1_profile:profiles!conversations_participant_1_fkey(*),
      participant_2_profile:profiles!conversations_participant_2_fkey(*),
      listing:listings(*, player:players(*, team:teams(*)), seller:profiles(*)),
      transaction:transactions(*, buyer:profiles(*), seller:profiles(*), player:players(*, team:teams(*))),
      messages(*, sender:profiles(*))
    `)
    .eq('id', params.id)
    .single()
  
  if (error || !conversation) {
    redirect('/messages')
  }
  
  // Check if user is a participant
  if (conversation.participant_1 !== user.id && conversation.participant_2 !== user.id) {
    redirect('/messages')
  }
  
  // Get the other user
  const otherUser = conversation.participant_1 === user.id 
    ? conversation.participant_2_profile 
    : conversation.participant_1_profile
  
  // Sort messages by created_at
  const sortedMessages = conversation.messages?.sort((a: { created_at: string }, b: { created_at: string }) => 
    new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  ) || []
  
  // Mark messages as read
  if (sortedMessages.some((m: { sender_id: string; is_read: boolean }) => m.sender_id !== user.id && !m.is_read)) {
    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', params.id)
      .neq('sender_id', user.id)
  }

  let hasReviewed = false
  if (conversation.transaction?.id) {
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('transaction_id', conversation.transaction.id)
      .eq('reviewer_id', user.id)
      .maybeSingle()
    hasReviewed = !!existingReview
  }
  
  return (
    <ChatConversation
      conversation={{
        ...conversation,
        other_user: otherUser,
        messages: sortedMessages,
      }}
      userId={user.id}
      initialHasReviewed={hasReviewed}
    />
  )
}
