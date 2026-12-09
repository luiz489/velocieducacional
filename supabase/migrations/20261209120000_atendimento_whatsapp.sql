-- Atendimento por WhatsApp com IA: inbox bidirecional (pais/responsáveis <-> escola), com um agente
-- de IA respondendo automaticamente e handoff para um humano quando necessário. Pedido do usuário em
-- 09/12/2026, inspirado no "Atendimento" que já existe no Veloci Tênis.
--
-- Reaproveitado do que já existe (decisão do usuário): o MESMO número/sessão WAHA que a escola já usa
-- pros Avisos (public.escolas_whatsapp_avisos), e o MESMO n8n compartilhado com o Tênis (workflow novo,
-- dedicado à Edu, sem tocar no do Tênis). Nenhum WAHA/VPS novo por ora — ver memória do projeto sobre o
-- gatilho de migração de infra.

-- ---------------------------------------------------------------------------
-- 0. Config de Atendimento por escola, em cima da sessão de Avisos que já existe.
-- ---------------------------------------------------------------------------
ALTER TABLE public.escolas_whatsapp_avisos
  ADD COLUMN IF NOT EXISTS atendimento_ativo boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS instrucoes_extras text;

-- ---------------------------------------------------------------------------
-- 1. Uma conversa = 1 contato (telefone/chat id do WAHA, pode vir como "@lid") de 1 escola.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.atendimento_conversas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_id uuid NOT NULL REFERENCES public.escolas(id) ON DELETE CASCADE,
  telefone text NOT NULL,                -- chat id como veio do WAHA; não normalizar (pode ser @lid)
  contato_nome text,
  modo text NOT NULL DEFAULT 'ia' CHECK (modo IN ('ia', 'humano')),
  status text NOT NULL DEFAULT 'aberta' CHECK (status IN ('aberta', 'arquivada')),
  responsavel_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ultima_mensagem_em timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (escola_id, telefone)
);
CREATE INDEX IF NOT EXISTS atendimento_conversas_escola_idx
  ON public.atendimento_conversas (escola_id, ultima_mensagem_em DESC);

-- ---------------------------------------------------------------------------
-- 2. Mensagens de uma conversa.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.atendimento_mensagens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversa_id uuid NOT NULL REFERENCES public.atendimento_conversas(id) ON DELETE CASCADE,
  remetente text NOT NULL CHECK (remetente IN ('contato', 'ia', 'humano')),
  conteudo text NOT NULL,
  anexo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS atendimento_mensagens_conversa_idx
  ON public.atendimento_mensagens (conversa_id, created_at);

-- ---------------------------------------------------------------------------
-- 3. RLS: mesmo módulo "comunicacao" já usado pelos Avisos. Escrita de verdade (grava mensagem,
--    manda pelo WAHA) passa pelas Edge Functions com service_role; o cliente só lê e faz o
--    handoff (mudar "modo"/"status") direto, o que não tem efeito colateral de envio.
-- ---------------------------------------------------------------------------
ALTER TABLE public.atendimento_conversas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.atendimento_mensagens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ver conversas de atendimento da escola" ON public.atendimento_conversas;
CREATE POLICY "Ver conversas de atendimento da escola" ON public.atendimento_conversas
  FOR SELECT TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'comunicacao', 'visualizar'));

DROP POLICY IF EXISTS "Fazer handoff de atendimento da escola" ON public.atendimento_conversas;
CREATE POLICY "Fazer handoff de atendimento da escola" ON public.atendimento_conversas
  FOR UPDATE TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'comunicacao', 'editar'))
  WITH CHECK (public.usuario_tem_permissao(escola_id, 'comunicacao', 'editar'));

DROP POLICY IF EXISTS "Ver mensagens de atendimento da escola" ON public.atendimento_mensagens;
CREATE POLICY "Ver mensagens de atendimento da escola" ON public.atendimento_mensagens
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.atendimento_conversas c
    WHERE c.id = conversa_id AND public.usuario_tem_permissao(c.escola_id, 'comunicacao', 'visualizar')
  ));

-- GRANT explícito: tabela nova não fica acessível pela API sem isso.
REVOKE ALL ON public.atendimento_conversas, public.atendimento_mensagens FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.atendimento_conversas TO authenticated;
GRANT SELECT ON public.atendimento_mensagens TO authenticated;
GRANT ALL ON public.atendimento_conversas, public.atendimento_mensagens TO service_role;

-- ---------------------------------------------------------------------------
-- 4. Realtime: a tela assina as duas tabelas para atualizar a lista/thread sem recarregar.
-- ---------------------------------------------------------------------------
ALTER PUBLICATION supabase_realtime ADD TABLE public.atendimento_conversas;
ALTER PUBLICATION supabase_realtime ADD TABLE public.atendimento_mensagens;
