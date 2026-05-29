'use client'

import { useState } from 'react'
import Link from 'next/link'
import { TopNav, BottomNav } from '@/components/navigation'
import { PageHero } from '@/components/page-hero'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import type { Profile, Message } from '@/lib/types'
import { MessageCircle, Check, CheckCheck, Trash2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'

interface ProcessedConversation {
  id: string
  participant_1: string
  participant_2: string
  listing_id: string | null
  transaction_id: string | null
  status: 'active' | 'completed' | 'cancelled'
  last_message_at: string
  other_user: Profile
  last_message: Message | null
  unread_count: number
  listing?: unknown
  transaction?: unknown
}

interface MessagesPageProps {
  conversations: ProcessedConversation[]
  userId: string
}

export function MessagesPage({ conversations, userId }: MessagesPageProps) {
  const [conversationsList, setConversationsList] = useState(conversations)

  const handleDeleteConversation = (conversationId: string) => {
    setConversationsList(prev => prev.filter(conv => conv.id !== conversationId))
    toast.success('Conversa excluída com sucesso!')
  }

  const unreadTotal = conversationsList.reduce((n, c) => n + c.unread_count, 0)

  return (
    <div className="min-h-screen pb-24">
      <TopNav />

      <main className="mx-auto max-w-lg space-y-4 px-4 pt-4">
        <PageHero
          title="Conversas"
          subtitle={
            unreadTotal > 0
              ? `${unreadTotal} não lida${unreadTotal > 1 ? 's' : ''} · ${conversationsList.length} no total`
              : `${conversationsList.length} conversa${conversationsList.length !== 1 ? 's' : ''}`
          }
          icon={MessageCircle}
          accent="green"
        />

        {conversationsList.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center py-14 text-center border-white/10">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
              <MessageCircle className="h-8 w-8 text-primary" />
            </div>
            <p className="font-bold text-lg">Nenhuma conversa ainda</p>
            <p className="mt-1 text-sm text-muted-foreground max-w-[260px]">
              Compre ou troque figurinhas para iniciar um chat com outros colecionadores
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {conversationsList.map(conv => (
              <ConversationCard
                key={conv.id}
                conversation={conv}
                userId={userId}
                onDelete={handleDeleteConversation}
              />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}

interface ConversationCardProps {
  conversation: ProcessedConversation
  userId: string
  onDelete: (conversationId: string) => void
}

function ConversationCard({ conversation, userId, onDelete }: ConversationCardProps) {
  const { other_user, last_message, unread_count } = conversation
  const isUnread = unread_count > 0
  const isSentByMe = last_message?.sender_id === userId

  return (
    <div className="group">
      <Link href={`/messages/${conversation.id}`} className="block">
        <Card
          className={`overflow-hidden border-white/10 bg-card/80 transition-all hover:border-primary/40 active:scale-[0.99] ${
            isUnread ? 'border-primary/30 bg-primary/5 shadow-[0_0_20px_rgba(34,197,94,0.08)]' : ''
          }`}
        >
          <CardContent className="p-3.5">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                  {other_user?.avatar_url ? (
                    <img
                      src={other_user.avatar_url}
                      alt={other_user.username}
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="text-lg font-black text-primary">
                      {other_user?.username.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                {isUnread && (
                  <div className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground ring-2 ring-black">
                    {unread_count}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`truncate font-bold ${isUnread ? 'text-foreground' : ''}`}>
                    {other_user?.username}
                  </h3>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {last_message &&
                      formatDistanceToNow(new Date(last_message.created_at), {
                        addSuffix: false,
                        locale: ptBR,
                      })}
                  </span>
                </div>

                {last_message ? (
                  <div className="mt-0.5 flex items-center gap-1">
                    {isSentByMe &&
                      (last_message.is_read ? (
                        <CheckCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
                      ) : (
                        <Check className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      ))}
                    <p
                      className={`truncate text-sm ${
                        isUnread ? 'font-medium text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {last_message.content}
                    </p>
                  </div>
                ) : (
                  <p className="mt-0.5 text-sm text-muted-foreground italic">Sem mensagens</p>
                )}
              </div>

              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 shrink-0 text-muted-foreground hover:bg-white/10 hover:text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                    onClick={e => e.preventDefault()}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-card border-primary/20 max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Excluir conversa?</DialogTitle>
                    <DialogDescription>
                      Esta ação não pode ser desfeita. A conversa será removida permanentemente.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="flex gap-2 pt-2">
                    <Button variant="ghost" className="flex-1 border border-white/10">
                      Cancelar
                    </Button>
                    <Button
                      className="flex-1 bg-white text-black hover:bg-white/90"
                      onClick={() => onDelete(conversation.id)}
                    >
                      Excluir
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </Link>
    </div>
  )
}
