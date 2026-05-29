'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { TopNav, BottomNav } from '@/components/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { UserSticker } from '@/lib/types'
import { RARITY_CONFIG } from '@/lib/types'
import { getPlayerStickerImagePath } from '@/lib/album-images'
import { 
  ArrowLeft,
  Plus,
  Minus,
  DollarSign,
  Package,
  Check,
  Sparkles,
  TrendingUp,
} from 'lucide-react'

interface CreateListingPageProps {
  userId: string
  userStickers: UserSticker[]
  duplicates: UserSticker[]
}

export function CreateListingPage({ userId, userStickers, duplicates }: CreateListingPageProps) {
  const router = useRouter()
  const supabase = createClient()
  
  const [selectedSticker, setSelectedSticker] = useState<UserSticker | null>(null)
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showOnlyDuplicates, setShowOnlyDuplicates] = useState(true)
  
  const availableStickers = showOnlyDuplicates ? duplicates : userStickers
  
  const handleCreateListing = async () => {
    if (!selectedSticker) {
      toast.error('Selecione uma figurinha')
      return
    }
    
    if (!price || parseFloat(price) <= 0) {
      toast.error('Digite um preço válido')
      return
    }
    
    if (quantity < 1 || quantity > selectedSticker.quantity) {
      toast.error(`Quantidade inválida. Você tem ${selectedSticker.quantity} disponível(is)`)
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const { error } = await supabase
        .from('listings')
        .insert({
          seller_id: userId,
          player_id: selectedSticker.player_id,
          quantity,
          price: parseFloat(price),
          description: description || null,
          status: 'active',
        })
      
      if (error) throw error
      
      toast.success('Anúncio criado com sucesso!')
      router.push('/marketplace')
    } catch (error) {
      console.error('Error creating listing:', error)
      toast.error('Erro ao criar anúncio. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }
  
  const suggestedPrices = selectedSticker ? [
    selectedSticker.player?.rarity === 'lendaria' ? 50 : 
    selectedSticker.player?.rarity === 'ouro' ? 15 : 
    selectedSticker.player?.rarity === 'prata' ? 8 : 
    selectedSticker.player?.rarity === 'bronze' ? 4 : 2,
    (selectedSticker.player?.rarity === 'lendaria' ? 50 : 
    selectedSticker.player?.rarity === 'ouro' ? 15 : 
    selectedSticker.player?.rarity === 'prata' ? 8 : 
    selectedSticker.player?.rarity === 'bronze' ? 4 : 2) * 0.8,
    (selectedSticker.player?.rarity === 'lendaria' ? 50 : 
    selectedSticker.player?.rarity === 'ouro' ? 15 : 
    selectedSticker.player?.rarity === 'prata' ? 8 : 
    selectedSticker.player?.rarity === 'bronze' ? 4 : 2) * 1.2,
  ] : []
  
  return (
    <div className="min-h-screen pb-20">
      <TopNav />
      
      <main className="mx-auto max-w-lg space-y-4 p-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-primary">
              Criar Anúncio
            </h1>
            <p className="text-sm text-muted-foreground">
              Venda suas figurinhas duplicadas
            </p>
          </div>
        </div>
        
        {/* Toggle filter */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Mostrar apenas duplicadas</span>
          <Button
            variant={showOnlyDuplicates ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowOnlyDuplicates(!showOnlyDuplicates)}
          >
            {showOnlyDuplicates ? 'Sim' : 'Não'}
          </Button>
        </div>
        
        {/* Sticker Selection */}
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="h-5 w-5" />
              Selecionar Figurinha
            </CardTitle>
          </CardHeader>
          <CardContent>
            {availableStickers.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">
                  {showOnlyDuplicates 
                    ? 'Você não tem figurinhas duplicadas'
                    : 'Você não tem figurinhas disponíveis'
                  }
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                {availableStickers.map((sticker) => {
                  const player = sticker.player
                  const rarityConfig = player ? RARITY_CONFIG[player.rarity] : null
                  const isSelected = selectedSticker?.id === sticker.id
                  const stickerImagePath = player ? getPlayerStickerImagePath(player) : ''
                  
                  return (
                    <StickerButton
                      key={sticker.id}
                      sticker={sticker}
                      isSelected={isSelected}
                      onClick={() => {
                        setSelectedSticker(sticker)
                        setQuantity(1)
                      }}
                    />
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Listing Details */}
        {selectedSticker && (
          <Card className="border-primary/20 shadow-[0_0_30px_var(--color-primary)]/5">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Detalhes do Anúncio
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Selected Sticker Info */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-card">
                  {selectedSticker.player ? (
                    <Image 
                      src={getPlayerStickerImagePath(selectedSticker.player)} 
                      alt={selectedSticker.player.name}
                      width={56}
                      height={56}
                      className="h-14 w-14 object-contain"
                    />
                  ) : (
                    <span className="text-xl font-bold text-muted-foreground">
                      {selectedSticker.player?.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{selectedSticker.player?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedSticker.player?.team?.name} • {selectedSticker.player?.sticker_number}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Disponível: {selectedSticker.quantity}
                  </p>
                </div>
              </div>
              
              {/* Price */}
              <div className="space-y-2">
                <Label>Preço (R$)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="pl-9"
                  />
                </div>
                
                {/* Suggested prices */}
                {suggestedPrices.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs text-muted-foreground">Sugerido:</span>
                    {suggestedPrices.map((suggestedPrice, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => setPrice(suggestedPrice.toFixed(2))}
                        className="h-7 text-xs"
                      >
                        R$ {suggestedPrice.toFixed(2)}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Quantity */}
              <div className="space-y-2">
                <Label>Quantidade</Label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    type="number"
                    min="1"
                    max={selectedSticker.quantity}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.min(selectedSticker.quantity, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-20 text-center"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(selectedSticker.quantity, quantity + 1))}
                    disabled={quantity >= selectedSticker.quantity}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    / {selectedSticker.quantity} disponível(is)
                  </span>
                </div>
              </div>
              
              {/* Description */}
              <div className="space-y-2">
                <Label>Descrição (opcional)</Label>
                <Textarea
                  placeholder="Descreva o estado da figurinha, se tem algum detalhe especial..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {description.length}/500
                </p>
              </div>
              
              {/* Submit */}
              <Button
                onClick={handleCreateListing}
                disabled={isSubmitting}
                className="w-full gap-2 shadow-[0_0_20px_var(--color-primary)]/20"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    Criando...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Criar Anúncio
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
      
      <BottomNav />
    </div>
  )
}

function StickerButton({ 
  sticker, 
  isSelected, 
  onClick 
}: { 
  sticker: UserSticker, 
  isSelected: boolean, 
  onClick: () => void 
}) {
  const [imageError, setImageError] = useState(false)
  const player = sticker.player
  const rarityConfig = player ? RARITY_CONFIG[player.rarity] : null
  const stickerImagePath = player ? getPlayerStickerImagePath(player) : ''
  
  return (
    <button
      onClick={onClick}
      className={`
        relative p-2 rounded-lg border-2 transition-all
        ${isSelected 
          ? 'border-primary bg-primary/10 shadow-[0_0_20px_var(--color-primary)]/20' 
          : 'border-border hover:border-primary/50 bg-card'
        }
      `}
    >
      <Badge 
        variant="outline" 
        className="absolute left-1 top-1 text-[8px] px-1 py-0 h-5"
      >
        {player?.sticker_number}
      </Badge>
      
      <div className="mt-4 flex h-16 items-center justify-center">
        {player && !imageError ? (
          <Image 
            src={stickerImagePath} 
            alt={player.name}
            width={56}
            height={56}
            className="h-14 w-14 object-contain"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <span className="text-lg font-bold text-muted-foreground">
              {player?.name.charAt(0)}
            </span>
          </div>
        )}
      </div>
      
      <p className="mt-1 text-[10px] font-medium truncate text-center">
        {player?.name}
      </p>
      
      {rarityConfig && player?.rarity !== 'comum' && (
        <Badge 
          className={`mt-1 w-full justify-center text-[8px] ${rarityConfig.color}`}
        >
          {rarityConfig.label}
        </Badge>
      )}
      
      {sticker.quantity > 1 && (
        <Badge className="absolute -bottom-1 -right-1 h-5 min-w-5 px-1 text-[9px] rounded-full bg-primary">
          x{sticker.quantity}
        </Badge>
      )}
      
      {isSelected && (
        <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
          <Check className="h-3 w-3 text-primary-foreground" />
        </div>
      )}
    </button>
  )
}
