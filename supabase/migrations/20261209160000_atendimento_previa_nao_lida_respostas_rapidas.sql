-- Paridade com o Atendimento do Veloci Tênis, grupo (a): prévia da última mensagem, "não lida" e
-- respostas rápidas. Ver memória do projeto / plano da sessão de 09/12/2026 pros detalhes.

-- ---------------------------------------------------------------------------
-- 1. Prévia + "não lida": lido_em é da CONVERSA (compartilhado pela equipe, não por usuário) — se
--    alguém do time abriu, fica lida pra todo mundo, igual ao Tênis.
-- ---------------------------------------------------------------------------
-- responsavel_nome é denormalizado (gravado pelo frontend no momento de "assumir", com o full_name do
-- próprio usuário logado) em vez de um join em public.profiles: a policy "Staff can view all profiles"
-- usa um mecanismo antigo (public.user_roles, hoje com só 2 linhas) que não cobre o usuário comum de
-- escola — um join leria em branco pra quase todo mundo. Mesma solução que o Tênis já usa (lá com
-- responsavel_nome denormalizado desde o início, por motivo parecido).
ALTER TABLE public.atendimento_conversas
  ADD COLUMN IF NOT EXISTS lido_em timestamptz,
  ADD COLUMN IF NOT EXISTS ultima_mensagem_previa text,
  ADD COLUMN IF NOT EXISTS responsavel_nome text;

COMMENT ON COLUMN public.atendimento_conversas.lido_em IS
  'Quando alguém da equipe abriu essa conversa por último. Conta como não vista quando lido_em é nulo '
  'ou anterior a ultima_mensagem_em. É da conversa, não do usuário: se uma pessoa leu, fica lida pra '
  'toda a equipe (mesma convenção do Atendimento do Tênis).';

-- ---------------------------------------------------------------------------
-- 2. Trigger que mantém ultima_mensagem_em/ultima_mensagem_previa — substitui as atualizações manuais
--    que hoje vivem espalhadas no atendimento-receber-mensagem.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.atendimento_tocar_conversa()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.atendimento_conversas
     SET ultima_mensagem_em = NEW.created_at,
         ultima_mensagem_previa = left(NEW.conteudo, 140)
   WHERE id = NEW.conversa_id;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.atendimento_tocar_conversa() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_atendimento_tocar_conversa ON public.atendimento_mensagens;
CREATE TRIGGER trg_atendimento_tocar_conversa
  AFTER INSERT ON public.atendimento_mensagens
  FOR EACH ROW EXECUTE FUNCTION public.atendimento_tocar_conversa();

-- ---------------------------------------------------------------------------
-- 3. Respostas rápidas (templates), agrupadas por "categoria" (pasta), com variáveis {saudacao}/{nome}
--    aplicadas no frontend. Mesmo padrão de RLS/GRANT já usado em atendimento_conversas.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.atendimento_respostas_rapidas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_id uuid NOT NULL REFERENCES public.escolas(id) ON DELETE CASCADE,
  categoria text NOT NULL,
  titulo text NOT NULL,
  texto text NOT NULL,
  ordem integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS atendimento_respostas_rapidas_escola_idx
  ON public.atendimento_respostas_rapidas (escola_id, categoria, ordem);

ALTER TABLE public.atendimento_respostas_rapidas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ver respostas rápidas da escola" ON public.atendimento_respostas_rapidas;
CREATE POLICY "Ver respostas rápidas da escola" ON public.atendimento_respostas_rapidas
  FOR SELECT TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'comunicacao', 'visualizar'));

DROP POLICY IF EXISTS "Gerenciar respostas rápidas da escola" ON public.atendimento_respostas_rapidas;
CREATE POLICY "Gerenciar respostas rápidas da escola" ON public.atendimento_respostas_rapidas
  FOR ALL TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'comunicacao', 'editar'))
  WITH CHECK (public.usuario_tem_permissao(escola_id, 'comunicacao', 'editar'));

REVOKE ALL ON public.atendimento_respostas_rapidas FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.atendimento_respostas_rapidas TO authenticated;
GRANT ALL ON public.atendimento_respostas_rapidas TO service_role;
