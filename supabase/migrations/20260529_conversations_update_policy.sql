-- Execute no Supabase SQL Editor se a policy ainda não existir
CREATE POLICY "conversations_update_participant" ON public.conversations
  FOR UPDATE USING (auth.uid() IN (participant_1, participant_2));
