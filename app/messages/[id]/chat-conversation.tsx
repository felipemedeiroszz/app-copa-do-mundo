'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { TopNav } from '@/components/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Conversation, Message, Listing, Transaction, Profile, Player } from '@/lib/types'
import { RARITY_CONFIG } from '@/lib/types'
import { getNegotiationStatus } from '@/lib/marketplace-chat'
import { 
  ArrowLeft,
  Send,
  Check,
  CheckCheck,
  Star,
  X,
  ShoppingCart,
  Package,
  ShieldCheck,
  Copy,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface ChatConversationProps {
  conversation: Conversation & {
    other_user: Profile
    messages: Message[]
  }
  userId: string
  initialHasReviewed?: boolean
}

export function ChatConversation({ conversation, userId, initialHasReviewed = false }: ChatConversationProps) {
  const router = useRouter()
  const [messages, setMessages] = useState(conversation.messages)
  const [transaction, setTransaction] = useState<Transaction | undefined>(
    conversation.transaction as Transaction | undefined
  )
  const [hasReviewed, setHasReviewed] = useState(initialHasReviewed)
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [showCompleteSaleDialog, setShowCompleteSaleDialog] = useState(false)
  const [showRatingDialog, setShowRatingDialog] = useState(false)
  const [rating, setRating] = useState(0)
  const [ratingComment, setRatingComment] = useState('')
  const [isConfirmingCode, setIsConfirmingCode] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()
  
  const otherUser = conversation.other_user
  const listing = conversation.listing as Listing | undefined
  const isSeller = transaction?.seller_id === userId || listing?.seller_id === userId
  const isBuyer = transaction?.buyer_id === userId
  const canCompleteSale = isSeller && transaction?.status === 'pending'
  const canConfirmReceipt = isBuyer && transaction?.status === 'code_sent'
  const canRate =
    isBuyer &&
    transaction?.status === 'completed' &&
    !!transaction.code_confirmed_at &&
    !hasReviewed

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Real-time subscription for new messages
  useEffect(() => {
    const channel = supabase
      .channel(`messages:${conversation.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversation.id}`,
        },
        async (payload: any) => {
          // Fetch sender profile
          const { data: sender } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', payload.new.sender_id)
            .single()

          setMessages(prev => {
            if (prev.some(m => m.id === payload.new.id)) return prev
            return [...prev, { ...payload.new, sender }]
          })

          // Mark as read if not from me
          if (payload.new.sender_id !== userId) {
            await supabase
              .from('messages')
              .update({ is_read: true })
              .eq('id', payload.new.id)
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversation.id}`,
        },
        (payload: any) => {
          setMessages(prev =>
            prev.map(msg => msg.id === payload.new.id ? { ...msg, ...payload.new } : msg)
          )
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'conversations',
          filter: `id=eq.${conversation.id}`,
        },
        (payload: { new: Conversation }) => {
          if (payload.new.transaction_id && payload.new.transaction_id !== transaction?.id) {
            router.refresh()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [conversation.id, userId, supabase, router, transaction?.id])

  const transactionId = transaction?.id

  useEffect(() => {
    if (!transactionId) return

    const txChannel = supabase
      .channel(`transaction:${transactionId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'transactions',
          filter: `id=eq.${transactionId}`,
        },
        (payload: { new: Transaction }) => {
          setTransaction(prev => (prev ? { ...prev, ...payload.new } : payload.new))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(txChannel)
    }
  }, [transactionId, supabase])

  const sendMessage = async (messageType: 'text' | 'sale_code' | 'system' = 'text', messageData?: Record<string, unknown>) => {
    if (isSending) return
    
    const content = messageType === 'text' ? newMessage.trim() : null
    if (!content && messageType === 'text') return

    setIsSending(true)
    
    try {
      const { data: inserted, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversation.id,
          sender_id: userId,
          content,
          message_type: messageType,
          message_data: messageData,
        })
        .select('*, sender:profiles(*)')
        .single()

      if (error) throw error

      if (inserted) {
        setMessages(prev => {
          if (prev.some(m => m.id === inserted.id)) return prev
          return [...prev, inserted as Message]
        })
      }

      if (messageType === 'text') {
        setNewMessage('')
      }
      
      // Update last_message_at
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversation.id)
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Erro ao enviar mensagem')
    } finally {
      setIsSending(false)
    }
  }

  const handleCompleteSale = async () => {
    if (!transaction) return
    
    try {
      // Generate unique sale code
      const code = `SALE-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      
      // Update transaction
      const { error: updateError } = await supabase
        .from('transactions')
        .update({
          status: 'code_sent',
          sale_code: code,
        })
        .eq('id', transaction.id)

      if (updateError) throw updateError

      setTransaction(prev => prev ? { ...prev, status: 'code_sent', sale_code: code } : prev)

      // Update conversation
      await supabase
        .from('conversations')
        .update({ status: 'active' })
        .eq('id', conversation.id)

      // Send sale code message
      await sendMessage('sale_code', { sale_code: code })

      // Update listing status
      if (listing) {
        await supabase
          .from('listings')
          .update({ status: 'sold' })
          .eq('id', listing.id)
      }

      setShowCompleteSaleDialog(false)
      toast.success('Venda concluída! Código gerado.')
      router.refresh()
    } catch (error) {
      console.error('Error completing sale:', error)
      toast.error('Erro ao concluir venda')
    }
  }

  const handleConfirmCode = async () => {
    if (!transaction) return
    
    setIsConfirmingCode(true)
    
    try {
      const { error } = await supabase
        .from('transactions')
        .update({
          status: 'completed',
          code_confirmed_at: new Date().toISOString(),
        })
        .eq('id', transaction.id)

      if (error) throw error

      setTransaction(prev =>
        prev
          ? {
              ...prev,
              status: 'completed',
              code_confirmed_at: new Date().toISOString(),
            }
          : prev
      )

      await supabase
        .from('conversations')
        .update({ status: 'completed' })
        .eq('id', conversation.id)

      // Send confirmation message
      await sendMessage('system', { type: 'code_confirmed' })

      setShowRatingDialog(true)
      toast.success('Código confirmado! Avalie o vendedor.')
    } catch (error) {
      console.error('Error confirming code:', error)
      toast.error('Erro ao confirmar código')
    } finally {
      setIsConfirmingCode(false)
    }
  }

  const handleSubmitRating = async () => {
    if (!transaction || rating === 0) return

    if (
      transaction.status !== 'completed' ||
      !transaction.code_confirmed_at ||
      transaction.buyer_id !== userId
    ) {
      toast.error('Avaliação disponível apenas após compra concluída')
      return
    }

    if (hasReviewed) {
      toast.error('Você já avaliou esta venda')
      return
    }
    
    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          reviewer_id: userId,
          reviewed_id: transaction.seller_id,
          transaction_id: transaction.id,
          rating,
          comment: ratingComment || null,
        })

      if (error) {
        if (error.code === '23505') {
          toast.error('Você já avaliou esta venda')
          setHasReviewed(true)
          return
        }
        throw error
      }

      setHasReviewed(true)

      // Update seller rating
      const { data: reviews } = await supabase
        .from('reviews')
        .select('rating')
        .eq('reviewed_id', transaction.seller_id)

      if (reviews) {
        const avgRating = reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length
        await supabase
          .from('profiles')
          .update({
            rating: avgRating,
            total_ratings: reviews.length,
          })
          .eq('id', transaction.seller_id)
      }

      setShowRatingDialog(false)
      setRating(0)
      setRatingComment('')
      toast.success('Avaliação enviada com sucesso!')
      router.refresh()
    } catch (error) {
      console.error('Error submitting rating:', error)
      toast.error('Erro ao enviar avaliação')
    }
  }

  return (
    <div className="min-h-screen pb-20">
      <TopNav />
      
      <main className="mx-auto max-w-lg">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-primary/15 bg-black/95 backdrop-blur-xl">
          <div className="flex items-center gap-3 p-3">
            <Link href="/messages">
              <Button variant="ghost" size="icon" className="h-10 w-10 hover:bg-white/10 hover:text-primary">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            
            <div className="flex flex-1 items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30">
                {otherUser?.avatar_url ? (
                  <img 
                    src={otherUser.avatar_url} 
                    alt={otherUser.username}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-bold text-primary">
                    {otherUser?.username.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{otherUser?.username}</h3>
                {transaction && (
                  <Badge
                    variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                    className="text-[10px]"
                  >
                    {getNegotiationStatus(transaction.status, listing?.status).label}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex min-h-[calc(100dvh-11rem)] flex-col overflow-y-auto p-4 space-y-3 bg-black/40">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <MessageCircle className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="font-medium">Inicie a conversa</p>
              <p className="text-sm text-muted-foreground">
                Envie uma mensagem para começar a negociação
              </p>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.sender_id === userId}
                  listing={listing}
                  transaction={transaction}
                  isSeller={isSeller}
                  onConfirmCode={handleConfirmCode}
                  isConfirmingCode={isConfirmingCode}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div className="sticky bottom-0 border-t border-primary/15 bg-black/95 backdrop-blur-xl p-4">
          <div className="flex gap-2">
            <Input
              placeholder="Digite sua mensagem..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
              disabled={isSending}
              className="flex-1"
            />
            <Button
              onClick={() => sendMessage()}
              disabled={isSending || !newMessage.trim()}
              size="icon"
              className="h-10 w-10"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>

          {/* Action buttons */}
          <div className="mt-3 flex gap-2">
            {canCompleteSale && (
              <Button
                onClick={() => setShowCompleteSaleDialog(true)}
                className="flex-1 btn-neon"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Concluir Venda
              </Button>
            )}
            
            {canConfirmReceipt && (
              <Button
                onClick={handleConfirmCode}
                disabled={isConfirmingCode}
                className="flex-1 btn-accent"
              >
                <ShieldCheck className="mr-2 h-4 w-4" />
                {isConfirmingCode ? 'Confirmando...' : 'Confirmar Recebimento'}
              </Button>
            )}

            {canRate && (
              <Button
                onClick={() => setShowRatingDialog(true)}
                className="flex-1 btn-accent"
              >
                <Star className="mr-2 h-4 w-4" />
                Avaliar Vendedor
              </Button>
            )}

            {hasReviewed && transaction?.status === 'completed' && isBuyer && (
              <Badge variant="outline" className="flex-1 justify-center py-2 text-xs">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Avaliação enviada
              </Badge>
            )}
          </div>
        </div>
      </main>

      {/* Complete Sale Dialog */}
      <Dialog open={showCompleteSaleDialog} onOpenChange={setShowCompleteSaleDialog}>
        <DialogContent className="glass-card border-0">
          <DialogHeader>
            <DialogTitle className="text-xl">Concluir Venda</DialogTitle>
            <DialogDescription>
              Ao concluir a venda, um código único será gerado e enviado ao comprador.
              O comprador precisará confirmar o recebimento do código para finalizar a transação.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowCompleteSaleDialog(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCompleteSale}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              <Check className="mr-2 h-4 w-4" />
              Gerar Código
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rating Dialog */}
      <Dialog open={showRatingDialog} onOpenChange={setShowRatingDialog}>
        <DialogContent className="glass-card border-0">
          <DialogHeader>
            <DialogTitle className="text-xl">Avaliar Vendedor</DialogTitle>
            <DialogDescription>
              Avalie sua experiência com {otherUser?.username}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground'
                    }`}
                  />
                </button>
              ))}
            </div>
            
            <Textarea
              placeholder="Conte sobre sua experiência (opcional)"
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              rows={3}
            />
          </div>
          
          <DialogFooter className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowRatingDialog(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmitRating}
              disabled={rating === 0}
              className="flex-1"
            >
              <Star className="mr-2 h-4 w-4" />
              Enviar Avaliação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
  listing?: Listing
  transaction?: Transaction
  isSeller: boolean
  onConfirmCode: () => void
  isConfirmingCode: boolean
}

function MessageBubble({ message, isOwn, listing, transaction, isSeller, onConfirmCode, isConfirmingCode }: MessageBubbleProps) {
  const [copiedCode, setCopiedCode] = useState(false)

  const handleCopyCode = () => {
    const code = message.message_data?.sale_code as string
    if (code) {
      navigator.clipboard.writeText(code)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    }
  }

  if (message.message_type === 'product_card' && message.message_data) {
    return (
      <ProductCardMessage
        data={message.message_data}
        isOwn={isOwn}
        transaction={transaction}
        listing={listing}
      />
    )
  }

  if (message.message_type === 'sale_code' && message.message_data) {
    const code = message.message_data.sale_code as string
    return (
      <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
        <Card className={`max-w-[85%] overflow-hidden ${
          isOwn 
            ? 'bg-primary/15 border-primary/30' 
            : 'bg-white/5 border-white/10'
        }`}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">Código da Venda</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded bg-background px-3 py-2 text-sm font-mono">
                {code}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopyCode}
                className="h-8 w-8"
              >
                {copiedCode ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            {!isSeller && transaction?.status === 'code_sent' && (
              <Button
                onClick={onConfirmCode}
                disabled={isConfirmingCode}
                className="mt-3 w-full btn-accent"
                size="sm"
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {isConfirmingCode ? 'Confirmando...' : 'Confirmar Recebimento'}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (message.message_type === 'system') {
    return (
      <div className="flex justify-center">
        <Badge variant="secondary" className="text-xs">
          {message.message_data?.type === 'code_confirmed' ? 'Código confirmado pelo comprador' : 'Sistema'}
        </Badge>
      </div>
    )
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-2 ${
        isOwn 
          ? 'bg-primary text-primary-foreground' 
          : 'bg-white/10 text-white border border-white/10'
      }`}>
        <p className="text-sm">{message.content}</p>
        <div className="mt-1 flex items-center justify-end gap-1">
          <span className="text-[10px] opacity-70">
            {formatDistanceToNow(new Date(message.created_at), { 
              addSuffix: true,
              locale: ptBR 
            })}
          </span>
          {isOwn && (
            message.is_read ? (
              <CheckCheck className="h-3 w-3" />
            ) : (
              <Check className="h-3 w-3" />
            )
          )}
        </div>
      </div>
    </div>
  )
}

interface ProductCardMessageProps {
  data: Record<string, unknown>
  isOwn: boolean
  transaction?: Transaction
  listing?: Listing
}

const STATUS_STYLES = {
  negotiating: 'border-primary/40 bg-primary/10 text-primary',
  code_sent: 'border-accent/40 bg-accent/10 text-accent',
  completed: 'border-primary/60 bg-primary/20 text-primary',
  sold: 'border-accent/50 bg-accent/15 text-accent',
  cancelled: 'border-white/30 bg-white/5 text-muted-foreground',
} as const

function ProductCardMessage({ data, isOwn, transaction, listing }: ProductCardMessageProps) {
  const player = data.player as Player
  const price = data.price as number
  const seller = data.seller as Profile
  const listingStatus = (data.status as string) || listing?.status

  if (!player) return null

  const rarityConfig = RARITY_CONFIG[player.rarity]
  const negotiation = getNegotiationStatus(transaction?.status, listingStatus)
  const statusStyle = STATUS_STYLES[negotiation.variant] ?? STATUS_STYLES.negotiating

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <Card className="max-w-[min(100%,320px)] overflow-hidden border border-primary/25 bg-black shadow-[0_0_30px_rgba(34,197,94,0.12)]">
        <CardContent className="p-0">
          <div className="relative overflow-hidden bg-black p-4 border-b border-primary/20">
            <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/15 blur-2xl" />

            <div className="relative flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/20 ring-1 ring-primary/40">
                <ShoppingCart className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">
                Anúncio
              </span>
            </div>

            <div className="relative flex items-center gap-3">
              <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl bg-black/50 border border-white/10 shadow-inner">
                {player.image_url ? (
                  <img
                    src={player.image_url}
                    alt={player.name}
                    className="h-16 w-16 object-contain drop-shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                  />
                ) : (
                  <span className="text-xl font-bold text-white/40">
                    {player.sticker_number}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-bold text-white text-sm leading-tight truncate">{player.name}</p>
                <p className="text-[10px] text-white/50 mt-0.5">#{player.sticker_number}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  {player.team && (
                    <span className="text-[10px] text-white/60 truncate max-w-[100px]">
                      {player.team.name}
                    </span>
                  )}
                  {rarityConfig && (
                    <Badge className={`text-[9px] px-1.5 py-0 border-0 ${rarityConfig.color}`}>
                      {rarityConfig.label}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="relative space-y-3 p-4 bg-[#0a0a0a]">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/5 p-2.5 ring-1 ring-white/10">
                <p className="text-[9px] font-medium text-muted-foreground uppercase tracking-wider">Preço</p>
                <p className="text-lg font-bold text-accent">
                  R$ {price.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5 ring-1 ring-white/5 text-right">
                <p className="text-[9px] font-medium text-white/40 uppercase tracking-wider">Vendedor</p>
                <p className="text-sm font-semibold text-white truncate">{seller?.username}</p>
              </div>
            </div>

            <div className="flex justify-center pt-1">
              <Badge
                variant="outline"
                className={`gap-1.5 px-3 py-1 text-[11px] font-semibold border ${statusStyle}`}
              >
                <Package className="h-3 w-3" />
                {negotiation.label}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function MessageCircle({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}
