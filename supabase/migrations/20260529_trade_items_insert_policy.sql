-- Permite ao proponente inserir itens solicitados ao destinatário
DROP POLICY IF EXISTS "trade_items_insert" ON public.trade_items;
CREATE POLICY "trade_items_insert" ON public.trade_items FOR INSERT WITH CHECK (
  auth.uid() = offered_by
  OR EXISTS (
    SELECT 1 FROM public.trade_proposals tp
    WHERE tp.id = trade_id AND tp.proposer_id = auth.uid()
  )
);

-- Notificações: usuário pode receber inserts do sistema via participantes
DROP POLICY IF EXISTS "notifications_insert" ON public.notifications;
CREATE POLICY "notifications_insert" ON public.notifications FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
