'use client'

import { MessagesPage } from '@/app/messages/messages-page'
import { mockConversations, mockProfile } from '@/lib/mock-data'

export default function DemoMessagesPage() {
  return (
    <MessagesPage
      conversations={mockConversations}
      userId={mockProfile.id}
    />
  )
}
