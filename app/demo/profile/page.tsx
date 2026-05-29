'use client'

import { ProfilePage } from '@/app/profile/profile-page'
import { mockProfile, mockCollectionStats } from '@/lib/mock-data'
import type { Review } from '@/lib/types'

export default function DemoProfilePage() {
  return (
    <ProfilePage
      profile={mockProfile}
      collectionStats={mockCollectionStats}
      reviews={[] as Review[]}
      email="demo@example.com"
    />
  )
}
