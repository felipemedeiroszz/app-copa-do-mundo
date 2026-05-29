'use client'

import { CreateListingPage } from '@/app/marketplace/create/create-listing-page'
import { mockUserStickers, mockDuplicates, mockProfile } from '@/lib/mock-data'

export default function DemoCreateListingPage() {
  return (
    <CreateListingPage 
      userId={mockProfile.id}
      userStickers={mockUserStickers}
      duplicates={mockDuplicates}
    />
  )
}
