'use client'

import { TradesPage } from '@/app/trades/trades-page'
import { mockTradeProposals, mockProfile, mockDuplicates } from '@/lib/mock-data'
import type { WishlistItem } from '@/lib/types'

export default function DemoTradesPage() {
  return (
    <TradesPage
      receivedTrades={mockTradeProposals}
      sentTrades={[]}
      tradeHistory={[]}
      duplicates={mockDuplicates}
      wishlist={[] as WishlistItem[]}
      userId={mockProfile.id}
    />
  )
}
