-- =============================================
-- World Stickers 2026 - Database Schema
-- =============================================
-- Execute este script no Supabase SQL Editor

-- Tabela de perfis de usuários
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'Brasil',
  bio TEXT,
  rating DECIMAL(3,2) DEFAULT 5.00,
  total_ratings INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  xp INTEGER DEFAULT 0,
  total_stickers INTEGER DEFAULT 0,
  total_trades INTEGER DEFAULT 0,
  total_sales INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de seleções (países/times)
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  group_letter CHAR(1),
  flag_url TEXT,
  is_host BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de jogadores (figurinhas base)
CREATE TABLE IF NOT EXISTS public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  position TEXT,
  shirt_number INTEGER,
  sticker_number TEXT UNIQUE NOT NULL,
  rarity TEXT DEFAULT 'comum' CHECK (rarity IN ('comum', 'bronze', 'prata', 'ouro', 'lendaria')),
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de coleção do usuário (figurinhas que ele possui)
CREATE TABLE IF NOT EXISTS public.user_stickers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1,
  is_pasted BOOLEAN DEFAULT FALSE,
  acquired_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, player_id)
);

-- Tabela de anúncios de venda
CREATE TABLE IF NOT EXISTS public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'sold', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de propostas de troca
CREATE TABLE IF NOT EXISTS public.trade_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Itens oferecidos na troca
CREATE TABLE IF NOT EXISTS public.trade_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trade_id UUID REFERENCES public.trade_proposals(id) ON DELETE CASCADE,
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
  offered_by UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1
);

-- Tabela de transações (compras)
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  player_id UUID REFERENCES public.players(id) ON DELETE SET NULL,
  quantity INTEGER DEFAULT 1,
  total_price DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'awaiting_code', 'code_sent', 'completed', 'cancelled', 'disputed')),
  sale_code TEXT,
  code_confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de avaliações
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reviewer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewed_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  transaction_id UUID REFERENCES public.transactions(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(reviewer_id, transaction_id)
);

-- Tabela de conversas
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_1 UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  participant_2 UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(participant_1, participant_2, listing_id)
);

-- Tabela de mensagens
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'product_card', 'system', 'sale_code')),
  message_data JSONB,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de notificações
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  data JSONB,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de favoritos (wishlist)
CREATE TABLE IF NOT EXISTS public.wishlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, player_id)
);

-- =============================================
-- Row Level Security (RLS) Policies
-- =============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stickers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist ENABLE ROW LEVEL SECURITY;

-- Profiles: usuários podem ver todos, mas editar apenas o próprio
CREATE POLICY "profiles_select_all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Teams e Players: todos podem ver
CREATE POLICY "teams_select_all" ON public.teams FOR SELECT USING (true);
CREATE POLICY "players_select_all" ON public.players FOR SELECT USING (true);

-- User Stickers: usuário vê e gerencia seus próprios
CREATE POLICY "user_stickers_select_own" ON public.user_stickers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "user_stickers_insert_own" ON public.user_stickers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_stickers_update_own" ON public.user_stickers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "user_stickers_delete_own" ON public.user_stickers FOR DELETE USING (auth.uid() = user_id);

-- Listings: todos veem ativos, vendedor gerencia os próprios
CREATE POLICY "listings_select_active" ON public.listings FOR SELECT USING (status = 'active' OR seller_id = auth.uid());
CREATE POLICY "listings_insert_own" ON public.listings FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "listings_update_own" ON public.listings FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "listings_delete_own" ON public.listings FOR DELETE USING (auth.uid() = seller_id);

-- Trade Proposals: participantes veem e gerenciam
CREATE POLICY "trades_select_participant" ON public.trade_proposals FOR SELECT USING (auth.uid() IN (proposer_id, receiver_id));
CREATE POLICY "trades_insert_proposer" ON public.trade_proposals FOR INSERT WITH CHECK (auth.uid() = proposer_id);
CREATE POLICY "trades_update_participant" ON public.trade_proposals FOR UPDATE USING (auth.uid() IN (proposer_id, receiver_id));

-- Trade Items: participantes da troca veem
CREATE POLICY "trade_items_select" ON public.trade_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.trade_proposals tp WHERE tp.id = trade_id AND auth.uid() IN (tp.proposer_id, tp.receiver_id))
);
CREATE POLICY "trade_items_insert" ON public.trade_items FOR INSERT WITH CHECK (
  auth.uid() = offered_by
  OR EXISTS (
    SELECT 1 FROM public.trade_proposals tp
    WHERE tp.id = trade_id AND tp.proposer_id = auth.uid()
  )
);

-- Transactions: participantes veem
CREATE POLICY "transactions_select_participant" ON public.transactions FOR SELECT USING (auth.uid() IN (buyer_id, seller_id));
CREATE POLICY "transactions_insert_buyer" ON public.transactions FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "transactions_update_participant" ON public.transactions FOR UPDATE USING (auth.uid() IN (buyer_id, seller_id));

-- Reviews: todos veem, reviewer insere
CREATE POLICY "reviews_select_all" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "reviews_insert_own" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

-- Conversations: participantes veem e gerenciam
CREATE POLICY "conversations_select_participant" ON public.conversations FOR SELECT USING (auth.uid() IN (participant_1, participant_2));
CREATE POLICY "conversations_insert_participant" ON public.conversations FOR INSERT WITH CHECK (auth.uid() IN (participant_1, participant_2));
CREATE POLICY "conversations_update_participant" ON public.conversations FOR UPDATE USING (auth.uid() IN (participant_1, participant_2));

-- Messages: participantes da conversa veem e enviam
CREATE POLICY "messages_select" ON public.messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND auth.uid() IN (c.participant_1, c.participant_2))
);
CREATE POLICY "messages_insert" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "messages_update" ON public.messages FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND auth.uid() IN (c.participant_1, c.participant_2))
);

-- Notifications: usuário vê e gerencia as próprias
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "notifications_insert" ON public.notifications FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- Wishlist: usuário vê e gerencia a própria
CREATE POLICY "wishlist_select_own" ON public.wishlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "wishlist_insert_own" ON public.wishlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "wishlist_delete_own" ON public.wishlist FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- Trigger para criar perfil automaticamente
-- =============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'username', 'user_' || SUBSTRING(NEW.id::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- Dados iniciais: Times da Copa 2026
-- =============================================

INSERT INTO public.teams (name, code, group_letter, is_host) VALUES
-- Grupo A
('Estados Unidos', 'USA', 'A', true),
('México', 'MEX', 'A', true),
('Canadá', 'CAN', 'A', true),
('Equador', 'ECU', 'A', false),
-- Grupo B
('Brasil', 'BRA', 'B', false),
('Colômbia', 'COL', 'B', false),
('Japão', 'JPN', 'B', false),
('Marrocos', 'MAR', 'B', false),
-- Grupo C
('Argentina', 'ARG', 'C', false),
('Chile', 'CHI', 'C', false),
('Austrália', 'AUS', 'C', false),
('Peru', 'PER', 'C', false),
-- Grupo D
('França', 'FRA', 'D', false),
('Países Baixos', 'NED', 'D', false),
('Uruguai', 'URU', 'D', false),
('Polônia', 'POL', 'D', false),
-- Grupo E
('Inglaterra', 'ENG', 'E', false),
('Alemanha', 'GER', 'E', false),
('Dinamarca', 'DEN', 'E', false),
('Sérvia', 'SRB', 'E', false),
-- Grupo F
('Espanha', 'ESP', 'F', false),
('Portugal', 'POR', 'F', false),
('Bélgica', 'BEL', 'F', false),
('Croácia', 'CRO', 'F', false),
-- Grupo G
('Itália', 'ITA', 'G', false),
('Coreia do Sul', 'KOR', 'G', false),
('Gana', 'GHA', 'G', false),
('Nigéria', 'NGA', 'G', false),
-- Grupo H
('Senegal', 'SEN', 'H', false),
('Suíça', 'SUI', 'H', false),
('Costa Rica', 'CRC', 'H', false),
('Camarões', 'CMR', 'H', false)
ON CONFLICT (code) DO NOTHING;
