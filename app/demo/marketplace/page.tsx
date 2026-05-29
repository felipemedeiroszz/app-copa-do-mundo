'use client'

import { MarketplacePage } from '@/app/marketplace/marketplace-page'
import { mockListings, mockTeams, mockProfile } from '@/lib/mock-data'

export default function DemoMarketplacePage() {
  return (
    <MarketplacePage
      listings={mockListings}
      teams={mockTeams}
      wishlistIds={new Set()}
      purchaseHistory={[]}
      userId={mockProfile.id}
    />
  )
}
