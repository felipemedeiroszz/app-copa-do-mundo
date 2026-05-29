// Dados de exemplo para desenvolvimento e testes
import type { User, Profile, Team, Player, UserSticker, Listing, TradeProposal, Duplicate, Notification } from './types'
import { COUNTRY_ALBUMS, getStickerImagePath } from './album-images'

// Mock Profile (matches the Profile interface in types.ts)
export const MOCK_PROFILE: Profile = {
  id: 'user-1',
  username: 'joao_da_silva',
  full_name: 'João da Silva',
  avatar_url: 'https://i.pravatar.cc/150?u=joao',
  city: 'São Paulo',
  state: 'SP',
  country: 'BR',
  bio: 'Colecionador de figurinhas desde 2022! 🏆',
  rating: 4.8,
  total_ratings: 234,
  level: 5,
  xp: 850,
  total_stickers: 242,
  total_trades: 45,
  total_sales: 12,
  is_verified: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

// Compatibility alias (keeping MOCK_USER for now)
export const MOCK_USER: any = MOCK_PROFILE

// Compatibility aliases
export const mockProfile = MOCK_PROFILE

// Equipes
export const MOCK_TEAMS: Team[] = COUNTRY_ALBUMS.map(album => ({
  id: `team-${album.code.toLowerCase()}`,
  code: album.code,
  name: album.name,
  flag_url: album.flag_url,
  players: [],
}))

// Compatibility alias
export const mockTeams = MOCK_TEAMS

function generatePlayersForTeam(team: Team, count: number, skipNumbers: number[] = []): Player[] {
  const numbers = Array.from({ length: count }, (_, i) => i + 1)
    .filter(num => !skipNumbers.includes(num))

  return numbers.map(num => {
    const prefix = team.code.toLowerCase()
    // Deterministic rarity for consistent mock data
    const rarities: Array<'comum' | 'bronze' | 'prata' | 'ouro' | 'lendaria'> = ['comum', 'comum', 'comum', 'comum', 'comum', 'bronze', 'bronze', 'prata', 'ouro', 'lendaria']
    const rarity = rarities[(num % rarities.length)]
    return {
      id: `player-${team.code}-${num}`,
      team_id: team.id,
      name: `${team.name} - ${num}`,
      sticker_number: `${prefix}${num}`,
      image_url: getStickerImagePath(team.code, num),
      team: team,
      position: 'FW',
      rarity: rarity,
      shirt_number: null,
      created_at: new Date().toISOString(),
    }
  })
}

export const MOCK_PLAYERS: Player[] = MOCK_TEAMS.flatMap(team => {
  const album = COUNTRY_ALBUMS.find(a => a.code === team.code)
  if (!album) return []
  return generatePlayersForTeam(team, album.stickerCount, album.skipStickers)
})

// Compatibility alias
export const playersWithTeams = MOCK_PLAYERS

export const MOCK_USER_STICKERS: UserSticker[] = []
const pastedStickers: Set<string> = new Set()

// Simple deterministic function for consistent mock data
function getQuantity(i: number, isPasted: boolean): number {
  if (i < 10) return 3
  if (i % 5 === 0) return 3
  if (i % 3 === 0) return 2
  return 1
}

MOCK_PLAYERS.forEach((player, idx) => {
  if (idx % 3 === 0) {
    const isPasted = idx % 6 === 0
    const quantity = getQuantity(idx, isPasted)
    MOCK_USER_STICKERS.push({
      id: `us-${player.id}`,
      user_id: MOCK_PROFILE.id,
      player_id: player.id,
      quantity: quantity,
      is_pasted: isPasted,
      acquired_at: new Date().toISOString(),
      player: player,
    })
    if (isPasted) pastedStickers.add(player.id)
  }
})

// Compatibility alias
export const mockUserStickers = MOCK_USER_STICKERS

// Mock Seller Profile
const MOCK_SELLER: Profile = {
  id: 'user-2',
  username: 'maria_figurinhas',
  full_name: 'Maria Santos',
  avatar_url: 'https://i.pravatar.cc/150?u=maria',
  city: 'Rio de Janeiro',
  state: 'RJ',
  country: 'BR',
  bio: 'Vendo figurinhas duplicadas!',
  rating: 4.9,
  total_ratings: 156,
  level: 7,
  xp: 1200,
  total_stickers: 320,
  total_trades: 78,
  total_sales: 34,
  is_verified: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

export const MOCK_LISTINGS: Listing[] = [
  {
    id: 'list-1',
    seller_id: 'user-2',
    player_id: MOCK_PLAYERS[0].id,
    price: 5.00,
    condition: 'new',
    description: 'Figurinha em perfeitas condições!',
    status: 'available',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    seller: MOCK_SELLER,
    player: MOCK_PLAYERS[0],
  },
  {
    id: 'list-2',
    seller_id: 'user-3',
    player_id: MOCK_PLAYERS[10].id,
    price: 3.50,
    condition: 'used',
    description: 'Figurinha um pouco amassada, mas boa!',
    status: 'available',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    seller: {
      ...MOCK_SELLER,
      id: 'user-3',
      username: 'carlos_collector',
    },
    player: MOCK_PLAYERS[10],
  },
]

// Compatibility alias
export const mockListings = MOCK_LISTINGS

export const MOCK_TRADE_PROPOSALS: TradeProposal[] = [
  {
    id: 'tp-1',
    proposer_id: 'user-4',
    receiver_id: MOCK_PROFILE.id,
    status: 'pending',
    message: 'Quero trocar essa figurinha!',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    proposer: {
      ...MOCK_SELLER,
      id: 'user-4',
      username: 'pedro_fc',
    },
  },
]

// Compatibility alias
export const mockTradeProposals = MOCK_TRADE_PROPOSALS

// Duplicates (as UserSticker[] with player info
export const MOCK_DUPLICATE_STICKERS: UserSticker[] = MOCK_USER_STICKERS
  .filter(us => us.quantity > 1)
  .map(us => ({
    ...us,
    player: MOCK_PLAYERS.find(p => p.id === us.player_id),
  }))
  .filter(us => us.player) as UserSticker[]

// Compatibility alias
export const mockDuplicates = MOCK_DUPLICATE_STICKERS

export const getCollectionStats = () => {
  const total = MOCK_PLAYERS.length
  const owned = MOCK_USER_STICKERS.filter(us => us.is_pasted).length
  const duplicates = MOCK_USER_STICKERS.reduce((sum, us) => sum + Math.max(0, us.quantity - 1), 0)
  
  return { total, owned, missing: total - owned, duplicates, percentage: (owned / total) * 100 }
}

// Compatibility alias
export const mockCollectionStats = getCollectionStats()

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    user_id: MOCK_PROFILE.id,
    type: 'trade_proposal',
    title: 'Nova proposta de troca!',
    message: 'Pedro quer trocar uma figurinha com você',
    is_read: false,
    created_at: new Date(Date.now() - 3600000).toISOString(), // 1h ago
  },
  {
    id: 'notif-2',
    user_id: MOCK_PROFILE.id,
    type: 'listing_sold',
    title: 'Figurinha vendida!',
    message: 'Você vendeu a figurinha BRA1!',
    is_read: true,
    created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
  },
]

export const MOCK_NOTIFICATIONS = mockNotifications
