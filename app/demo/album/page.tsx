'use client'

import { AlbumPage } from '@/app/album/album-page'
import { mockProfile, mockUserStickers, playersWithTeams, mockTeams } from '@/lib/mock-data'

export default function DemoAlbumPage() {
  const userStickersMap = new Map(mockUserStickers.map(s => [s.player_id, s]))
  
  return (
    <AlbumPage
      teams={mockTeams}
      players={playersWithTeams}
      userStickersMap={userStickersMap}
      userId={mockProfile.id}
    />
  )
}
