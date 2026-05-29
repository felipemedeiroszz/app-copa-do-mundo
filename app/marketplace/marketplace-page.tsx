'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TopNav, BottomNav } from '@/components/navigation'
import { PageHero } from '@/components/page-hero'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PurchaseHistoryCard, EmptyHistory } from '@/components/history-cards'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { createClient } from '@/lib/supabase/client'
import { openOrCreatePurchaseChat } from '@/lib/marketplace-chat'
import { toast } from 'sonner'
import type { Listing, Team, Transaction } from '@/lib/types'
import { RARITY_CONFIG } from '@/lib/types'
import { getPlayerStickerImagePath } from '@/lib/album-images'
import { 
  Search, 
  Filter,
  Heart,
  HeartOff,
  Star,
  ShoppingCart,
  SlidersHorizontal,
  Plus,
  ArrowUpDown,
  X,
  Sparkles,
  TrendingUp,
  Clock,
  History,
  Store,
} from 'lucide-react'

interface MarketplacePageProps {
  listings: Listing[]
  teams: Team[]
  wishlistIds: Set<string>
  purchaseHistory: Transaction[]
  userId: string
}

type SortOption = 'recent' | 'price_asc' | 'price_desc' | 'rarity' | 'popular'
type ViewMode = 'grid' | 'list'

export function MarketplacePage({ 
  listings, 
  teams, 
  wishlistIds: initialWishlist,
  purchaseHistory,
  userId 
}: MarketplacePageProps) {
  const [wishlistIds, setWishlistIds] = useState(initialWishlist)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [selectedTeam, setSelectedTeam] = useState<string>('all')
  const [selectedRarity, setSelectedRarity] = useState<string>('all')
  const [sortBy, setSortBy] = useState<SortOption>('recent')
  const [showFilters, setShowFilters] = useState(false)
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100])
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [isLoading, setIsLoading] = useState(false)
  
  const supabase = createClient()

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Calculate max price
  const maxPrice = useMemo(() => {
    if (listings.length === 0) return 100
    return Math.max(...listings.map(l => l.price))
  }, [listings])

  useEffect(() => {
    setPriceRange([0, maxPrice])
  }, [maxPrice])
  
  // Filter and sort listings
  const filteredListings = useMemo(() => {
    let filtered = listings
    
    // Search filter
    if (debouncedQuery) {
      const query = debouncedQuery.toLowerCase()
      filtered = filtered.filter(l => 
        l.player?.name.toLowerCase().includes(query) ||
        l.player?.sticker_number.toLowerCase().includes(query) ||
        l.player?.team?.name.toLowerCase().includes(query) ||
        l.seller?.username.toLowerCase().includes(query)
      )
    }
    
    // Team filter
    if (selectedTeam !== 'all') {
      filtered = filtered.filter(l => l.player?.team_id === selectedTeam)
    }
    
    // Rarity filter
    if (selectedRarity !== 'all') {
      filtered = filtered.filter(l => l.player?.rarity === selectedRarity)
    }
    
    // Price range filter
    filtered = filtered.filter(l => l.price >= priceRange[0] && l.price <= priceRange[1])
    
    // Sort
    switch (sortBy) {
      case 'price_asc':
        filtered = [...filtered].sort((a, b) => a.price - b.price)
        break
      case 'price_desc':
        filtered = [...filtered].sort((a, b) => b.price - a.price)
        break
      case 'rarity':
        const rarityOrder = { lendaria: 0, ouro: 1, prata: 2, bronze: 3, comum: 4 }
        filtered = [...filtered].sort((a, b) => 
          (rarityOrder[a.player?.rarity || 'comum'] || 4) - (rarityOrder[b.player?.rarity || 'comum'] || 4)
        )
        break
      case 'popular':
        filtered = [...filtered].sort((a, b) => b.seller!.rating - a.seller!.rating)
        break
      default:
        // recent - already sorted by created_at desc
        break
    }
    
    return filtered
  }, [listings, debouncedQuery, selectedTeam, selectedRarity, sortBy, priceRange])
  
  // Toggle wishlist
  const toggleWishlist = useCallback(async (playerId: string) => {
    const isInWishlist = wishlistIds.has(playerId)
    
    // Optimistic update
    setWishlistIds(prev => {
      const newSet = new Set(prev)
      if (isInWishlist) {
        newSet.delete(playerId)
      } else {
        newSet.add(playerId)
      }
      return newSet
    })
    
    if (isInWishlist) {
      const { error } = await supabase
        .from('wishlist')
        .delete()
        .eq('user_id', userId)
        .eq('player_id', playerId)
      
      if (error) {
        toast.error('Erro ao remover dos favoritos')
        // Revert on error
        setWishlistIds(prev => new Set([...prev, playerId]))
        return
      }
      toast.success('Removido dos favoritos')
    } else {
      const { error } = await supabase
        .from('wishlist')
        .insert({ user_id: userId, player_id: playerId })
      
      if (error) {
        toast.error('Erro ao adicionar aos favoritos')
        // Revert on error
        setWishlistIds(prev => {
          const newSet = new Set(prev)
          newSet.delete(playerId)
          return newSet
        })
        return
      }
      toast.success('Adicionado aos favoritos!')
    }
  }, [wishlistIds, userId, supabase])

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('')
    setSelectedTeam('all')
    setSelectedRarity('all')
    setSortBy('recent')
    setPriceRange([0, maxPrice])
  }

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return searchQuery || selectedTeam !== 'all' || selectedRarity !== 'all' || sortBy !== 'recent' || priceRange[0] > 0 || priceRange[1] < maxPrice
  }, [searchQuery, selectedTeam, selectedRarity, sortBy, priceRange, maxPrice])
  
  return (
    <div className="min-h-screen pb-20">
      <TopNav />
      
      <main className="mx-auto max-w-lg space-y-4 p-4">
        <PageHero
          title="Marketplace"
          subtitle={`${filteredListings.length} anúncio${filteredListings.length !== 1 ? 's' : ''} disponível${filteredListings.length !== 1 ? 's' : ''}`}
          icon={ShoppingCart}
          accent="yellow"
          action={
            <Link href="/marketplace/create">
              <Button size="sm" className="gap-1.5 shadow-[0_0_16px_rgba(245,158,11,0.25)]">
                <Plus className="h-4 w-4" />
                Anunciar
              </Button>
            </Link>
          }
        />

        <Tabs defaultValue="listings" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-10 p-1 bg-muted/30">
            <TabsTrigger value="listings" className="gap-1.5 data-[state=active]:bg-background">
              <Store className="h-4 w-4" />
              Anúncios
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-1.5 data-[state=active]:bg-background">
              <History className="h-4 w-4" />
              Histórico
              {purchaseHistory.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                  {purchaseHistory.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="history" className="mt-4 space-y-3">
            {purchaseHistory.length === 0 ? (
              <EmptyHistory
                icon={ShoppingCart}
                title="Nenhuma compra ou venda concluída"
                description="Negociações finalizadas aparecerão aqui"
              />
            ) : (
              purchaseHistory.map(tx => (
                <PurchaseHistoryCard key={tx.id} transaction={tx} userId={userId} />
              ))
            )}
          </TabsContent>

          <TabsContent value="listings" className="mt-4 space-y-4">
        
        {/* Search */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por jogador, número, time..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-11 border-primary/20 focus:border-primary/50 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            className={showFilters ? 'bg-primary/10 border-primary/50' : 'border-primary/20'}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Filters */}
        {showFilters && (
          <Card className="border-primary/20 shadow-[0_0_30px_var(--color-primary)]/5">
            <CardContent className="space-y-4 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Filtros</h3>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-7 text-xs"
                  >
                    <X className="mr-1 h-3 w-3" />
                    Limpar
                  </Button>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Time</label>
                  <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Todos os times" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os times</SelectItem>
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Raridade</label>
                  <Select value={selectedRarity} onValueChange={setSelectedRarity}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      <SelectItem value="comum">Comum</SelectItem>
                      <SelectItem value="bronze">Bronze</SelectItem>
                      <SelectItem value="prata">Prata</SelectItem>
                      <SelectItem value="ouro">Ouro</SelectItem>
                      <SelectItem value="lendaria">Lendária</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                  Faixa de preço: R$ {priceRange[0].toFixed(2)} - R$ {priceRange[1].toFixed(2)}
                </label>
                <Slider
                  value={priceRange}
                  onValueChange={(v) => setPriceRange(v as [number, number])}
                  max={maxPrice}
                  step={1}
                  className="pt-2"
                />
              </div>
              
              <div>
                <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Ordenar por</label>
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Mais recentes
                      </div>
                    </SelectItem>
                    <SelectItem value="price_asc">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 rotate-180" />
                        Menor preço
                      </div>
                    </SelectItem>
                    <SelectItem value="price_desc">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Maior preço
                      </div>
                    </SelectItem>
                    <SelectItem value="rarity">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Raridade
                      </div>
                    </SelectItem>
                    <SelectItem value="popular">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        Mais populares
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Active filters badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2">
            {searchQuery && (
              <Badge variant="secondary" className="gap-1">
                "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="ml-1 hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {selectedTeam !== 'all' && (
              <Badge variant="secondary" className="gap-1">
                {teams.find(t => t.id === selectedTeam)?.name}
                <button onClick={() => setSelectedTeam('all')} className="ml-1 hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {selectedRarity !== 'all' && (
              <Badge variant="secondary" className="gap-1">
                {RARITY_CONFIG[selectedRarity as keyof typeof RARITY_CONFIG]?.label}
                <button onClick={() => setSelectedRarity('all')} className="ml-1 hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {(priceRange[0] > 0 || priceRange[1] < maxPrice) && (
              <Badge variant="secondary" className="gap-1">
                R$ {priceRange[0]} - R$ {priceRange[1]}
                <button onClick={() => setPriceRange([0, maxPrice])} className="ml-1 hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        )}
        
        {/* Listings */}
        {filteredListings.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 rounded-full bg-muted/50 p-4">
                <ShoppingCart className="h-12 w-12 text-muted-foreground" />
              </div>
              <p className="text-lg font-semibold">Nenhum anúncio encontrado</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {hasActiveFilters 
                  ? 'Tente ajustar os filtros para ver mais resultados'
                  : 'Volte mais tarde para ver novas figurinhas'
                }
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="mt-4"
                >
                  Limpar filtros
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                isInWishlist={wishlistIds.has(listing.player_id)}
                onToggleWishlist={() => toggleWishlist(listing.player_id)}
                isOwnListing={listing.seller_id === userId}
              />
            ))}
          </div>
        )}
          </TabsContent>
        </Tabs>
      </main>
      
      <BottomNav />
    </div>
  )
}

interface ListingCardProps {
  listing: Listing
  isInWishlist: boolean
  onToggleWishlist: () => void
  isOwnListing: boolean
}

function ListingCard({ listing, isInWishlist, onToggleWishlist, isOwnListing }: ListingCardProps) {
  const player = listing.player
  const seller = listing.seller
  const rarityConfig = player ? RARITY_CONFIG[player.rarity] : null
  const [isBuying, setIsBuying] = useState(false)
  const [imageError, setImageError] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const handleBuy = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (isBuying || isOwnListing) return
    
    setIsBuying(true)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error('Faça login para continuar')
        return
      }

      const { conversationId } = await openOrCreatePurchaseChat(
        supabase,
        user.id,
        listing
      )

      router.push(`/messages/${conversationId}`)
    } catch (error) {
      console.error('Error initiating purchase:', error)
      toast.error('Erro ao iniciar compra')
    } finally {
      setIsBuying(false)
    }
  }
  
  const stickerImagePath = player ? getPlayerStickerImagePath(player) : ''
  
  return (
    <Card className="group overflow-hidden border-white/10 bg-card transition-all hover:border-primary hover:shadow-[0_8px_32px_rgba(34,197,94,0.1)]">
      <CardContent className="p-0">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative flex gap-0">
            <div className="flex w-[100px] shrink-0 flex-col items-center justify-center border-r border-white/5 bg-black/20 p-3">
              <Badge variant="outline" className="mb-2 text-[10px] font-bold border-white/10">
                #{player?.sticker_number}
              </Badge>
              <div className="flex h-[72px] w-[72px] items-center justify-center">
                {player && !imageError ? (
                  <Image
                    src={stickerImagePath}
                    alt=""
                    width={64}
                    height={64}
                    className="h-16 w-16 object-contain drop-shadow-lg"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <span className="text-lg font-bold text-muted-foreground">
                    {player?.sticker_number}
                  </span>
                )}
              </div>
              {rarityConfig && player?.rarity !== 'comum' && (
                <Badge className={`mt-2 text-[8px] px-1.5 border-0 ${rarityConfig.color}`}>
                  {rarityConfig.label}
                </Badge>
              )}
            </div>

            <div className="flex flex-1 flex-col p-4 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{player?.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {player?.team?.flag_url && (
                      <img src={player.team.flag_url} alt="" className="h-3.5 w-5 rounded object-cover" />
                    )}
                    <span className="text-xs text-muted-foreground truncate">
                      {player?.team?.name}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation()
                    onToggleWishlist()
                  }}
                  className="shrink-0 rounded-lg p-2 hover:bg-muted/50"
                >
                  {isInWishlist ? (
                    <Heart className="h-4 w-4 fill-accent text-accent" />
                  ) : (
                    <Heart className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
              </div>

              {listing.description && (
                <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{listing.description}</p>
              )}

              <div className="mt-auto pt-3 flex items-end justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">
                    {seller?.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">@{seller?.username}</p>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Star className="h-2.5 w-2.5 fill-accent text-accent" />
                      {seller?.rating.toFixed(1)}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-black text-accent">R$ {listing.price.toFixed(2)}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {listing.quantity > 1 ? `${listing.quantity} un.` : '1 un.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {!isOwnListing ? (
          <div className="border-t border-white/5 p-3 bg-black/10">
            <Button
              onClick={handleBuy}
              disabled={isBuying}
              className="w-full h-10 btn-accent font-bold"
            >
              {isBuying ? (
                'Abrindo chat...'
              ) : (
                <>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Comprar
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="border-t border-primary/20 bg-primary/5 px-4 py-2.5 text-center">
            <span className="text-xs font-semibold text-primary">Seu anúncio</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
