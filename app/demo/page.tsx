import { HomePage } from '@/app/home-page'
import { 
  mockProfile, 
  mockCollectionStats, 
  mockListings, 
  mockTradeProposals, 
  mockDuplicates 
} from '@/lib/mock-data'

export default function DemoPage() {
  return (
    <HomePage
      profile={mockProfile}
      collectionStats={mockCollectionStats}
      recentListings={mockListings.slice(0, 5)}
      pendingTrades={mockTradeProposals}
      duplicates={mockDuplicates}
    />
  )
}
