-- Central de Suporte com IA: botão "Como eu faço" no painel interno. A IA responde com base numa
-- base de conhecimento do próprio sistema (embutida na Edge Function), sem acesso aos dados da escola.
-- Esta tabela é só o log das conversas, para o time ver o que o pessoal mais pergunta e, com o tempo,
-- melhorar a base de conhecimento e o manual.

CREATE TABLE IF NOT EXISTS public.suporte_perguntas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_id uuid REFERENCES public.escolas(id) ON DELETE SET NULL,
  usuario_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  usuario_nome text,
  pergunta text NOT NULL,
  resposta text,
  erro text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS suporte_perguntas_escola_idx ON public.suporte_perguntas (escola_id, created_at DESC);
CREATE INDEX IF NOT EXISTS suporte_perguntas_usuario_idx ON public.suporte_perguntas (usuario_id, created_at DESC);

-- RLS: a conversa é feita pela Edge Function com service_role (ela grava a pergunta e a resposta).
-- Pelo cliente, cada usuário só lê o próprio histórico (para recarregar a conversa se atualizar a página).
ALTER TABLE public.suporte_perguntas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ver suas proprias perguntas de suporte" ON public.suporte_perguntas;
CREATE POLICY "Ver suas proprias perguntas de suporte" ON public.suporte_perguntas
  FOR SELECT TO authenticated
  USING (usuario_id = auth.uid());

-- GRANT explícito: tabela nova não fica acessível pela API sem isso.
REVOKE ALL ON public.suporte_perguntas FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.suporte_perguntas TO authenticated;
GRANT ALL ON public.suporte_perguntas TO service_role;
