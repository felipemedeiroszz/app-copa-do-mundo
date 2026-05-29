'use client'

import { NotificationsPage } from '@/app/notifications/notifications-page'
import { mockNotifications, mockProfile } from '@/lib/mock-data'

export default function DemoNotificationsPage() {
  return (
    <NotificationsPage
      notifications={mockNotifications}
      userId={mockProfile.id}
    />
  )
}
