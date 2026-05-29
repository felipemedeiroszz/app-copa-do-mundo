export interface Profile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  city: string | null
  state: string | null
  country: string
  bio: string | null
  rating: number
  total_ratings: number
  level: number
  xp: number
  total_stickers: number
  total_trades: number
  total_sales: number
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface Team {
  id: string
  name: string
  code: string
  group_letter: string | null
  flag_url: string | null
  is_host: boolean
  created_at: string
}

export interface Player {
  id: string
  team_id: string
  name: string
  position: string | null
  shirt_number: number | null
  sticker_number: string
  rarity: 'comum' | 'bronze' | 'prata' | 'ouro' | 'lendaria'
  image_url: string | null
  created_at: string
  team?: Team
}

export interface UserSticker {
  id: string
  user_id: string
  player_id: string
  quantity: number
  is_pasted: boolean
  acquired_at: string
  player?: Player
}

export interface Listing {
  id: string
  seller_id: string
  player_id: string
  quantity: number
  price: number
  description: string | null
  status: 'active' | 'sold' | 'cancelled'
  created_at: string
  updated_at: string
  seller?: Profile
  player?: Player
}

export interface TradeProposal {
  id: string
  proposer_id: string
  receiver_id: string
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled'
  message: string | null
  created_at: string
  updated_at: string
  proposer?: Profile
  receiver?: Profile
  offered_items?: TradeItem[]
  requested_items?: TradeItem[]
}

export interface TradeItem {
  id: string
  trade_id: string
  player_id: string
  offered_by: string
  quantity: number
  player?: Player
}

export interface Transaction {
  id: string
  buyer_id: string
  seller_id: string
  listing_id: string | null
  player_id: string | null
  quantity: number
  total_price: number
  status: 'pending' | 'awaiting_code' | 'code_sent' | 'completed' | 'cancelled' | 'disputed'
  sale_code: string | null
  code_confirmed_at: string | null
  created_at: string
  buyer?: Profile
  seller?: Profile
  player?: Player
}

export interface Review {
  id: string
  reviewer_id: string
  reviewed_id: string
  transaction_id: string
  rating: number
  comment: string | null
  created_at: string
  reviewer?: Profile
}

export interface Conversation {
  id: string
  participant_1: string
  participant_2: string
  listing_id: string | null
  transaction_id: string | null
  status: 'active' | 'completed' | 'cancelled'
  last_message_at: string
  created_at: string
  other_user?: Profile
  last_message?: Message
  listing?: Listing
  transaction?: Transaction
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string | null
  message_type: 'text' | 'product_card' | 'system' | 'sale_code'
  message_data: Record<string, unknown> | null
  is_read: boolean
  created_at: string
  sender?: Profile
}

export interface Notification {
  id: string
  user_id: string
  type: 'trade_received' | 'trade_accepted' | 'trade_rejected' | 'sale' | 'message' | 'review' | 'system'
  title: string
  message: string | null
  data: Record<string, unknown> | null
  is_read: boolean
  created_at: string
}

export interface WishlistItem {
  id: string
  user_id: string
  player_id: string
  created_at: string
  player?: Player
}

// Stats types
export interface CollectionStats {
  total: number
  owned: number
  missing: number
  duplicates: number
  percentage: number
}

export interface TeamCollectionStats extends CollectionStats {
  team: Team
}

// Rarity config
export const RARITY_CONFIG = {
  comum: {
    label: 'Comum',
    color: 'bg-white/10 text-white border border-white/20',
    borderColor: 'border-white/20',
  },
  bronze: {
    label: 'Bronze',
    color: 'bg-accent/20 text-accent border border-accent/40',
    borderColor: 'border-accent/40',
  },
  prata: {
    label: 'Prata',
    color: 'bg-white/20 text-white border border-white/30',
    borderColor: 'border-white/30',
  },
  ouro: {
    label: 'Ouro',
    color: 'bg-accent text-accent-foreground border border-accent',
    borderColor: 'border-accent',
  },
  lendaria: {
    label: 'Lendária',
    color: 'bg-primary text-primary-foreground border border-primary',
    borderColor: 'border-primary',
  },
} as const

// Position translations
export const POSITION_LABELS: Record<string, string> = {
  GK: 'Goleiro',
  DEF: 'Defensor',
  MID: 'Meio-campo',
  FWD: 'Atacante',
}

// Level thresholds
export const LEVEL_XP_THRESHOLDS = [
  0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500,
  5500, 6600, 7800, 9100, 10500, 12000, 13600, 15300, 17100, 19000,
]

export function getLevelFromXP(xp: number): number {
  for (let i = LEVEL_XP_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_XP_THRESHOLDS[i]) {
      return i + 1
    }
  }
  return 1
}

export function getXPProgress(xp: number): { current: number; next: number; progress: number } {
  const level = getLevelFromXP(xp)
  const currentThreshold = LEVEL_XP_THRESHOLDS[level - 1] || 0
  const nextThreshold = LEVEL_XP_THRESHOLDS[level] || currentThreshold + 1000
  const progress = ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100
  return { current: currentThreshold, next: nextThreshold, progress }
}
