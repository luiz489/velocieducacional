-- Atendimento multi-unidade: decisão do usuário em 09/12/2026 — 1 número de WhatsApp pode atender
-- contatos de mais de uma unidade (escola_id) do mesmo cliente/grupo econômico (caso real: DM Núcleo
-- 0101 + Unidade 2 Doce Mel 0102, que compartilham a sessão "edu-0101"). Quando a IA não conseguir
-- identificar a unidade pelo telefone (não é pai/mãe/responsável de nenhum aluno cadastrado em
-- nenhuma das unidades), ela pergunta antes de responder qualquer outra coisa.

-- ---------------------------------------------------------------------------
-- 1. "sessao" deixa de ser único: duas (ou mais) escolas podem compartilhar a mesma sessão WAHA.
-- ---------------------------------------------------------------------------
ALTER TABLE public.escolas_whatsapp_avisos DROP CONSTRAINT IF EXISTS escolas_whatsapp_avisos_sessao_key;
CREATE INDEX IF NOT EXISTS escolas_whatsapp_avisos_sessao_idx ON public.escolas_whatsapp_avisos (sessao);

-- ---------------------------------------------------------------------------
-- 2. Conversa pode nascer "pendente de identificar a unidade" quando a sessão é compartilhada e o
--    telefone não bate com nenhum aluno cadastrado. Enquanto false, o escola_id é só um placeholder
--    (a unidade de menor código entre as que compartilham a sessão) — não usar pra FAQ/instruções
--    específicas até confirmar.
-- ---------------------------------------------------------------------------
ALTER TABLE public.atendimento_conversas ADD COLUMN IF NOT EXISTS unidade_confirmada boolean NOT NULL DEFAULT true;

-- ---------------------------------------------------------------------------
-- 3. Resolve a unidade pelo telefone de pai/mãe/responsável cadastrado em alguma das escolas
--    candidatas (reaproveita a normalização de telefone que já existe em familia_normalizar_telefone).
--    Retorna 0, 1 ou mais escola_id — quem chama decide o que fazer com cada caso.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.atendimento_resolver_unidade_por_telefone(p_telefone text, p_escola_ids uuid[])
RETURNS TABLE(escola_id uuid)
LANGUAGE sql STABLE
SET search_path TO 'public'
AS $$
  SELECT DISTINCT a.escola_id
  FROM public.alunos a
  WHERE a.escola_id = ANY(p_escola_ids)
    AND public.familia_normalizar_telefone(p_telefone) IN (
      public.familia_normalizar_telefone(a.telefone_pai),
      public.familia_normalizar_telefone(a.telefone_mae),
      public.familia_normalizar_telefone(a.telefone_responsavel)
    )
$$;
REVOKE ALL ON FUNCTION public.atendimento_resolver_unidade_por_telefone(text, uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.atendimento_resolver_unidade_por_telefone(text, uuid[]) TO service_role;

-- ---------------------------------------------------------------------------
-- 4. Caso real: Unidade 2 Doce Mel (0102) passa a compartilhar o número já conectado da DM Núcleo
--    (0101, sessão "edu-0101"). Nasce com atendimento_ativo = false, igual a 0101 hoje — ninguém liga
--    de verdade sem decisão explícita.
-- ---------------------------------------------------------------------------
INSERT INTO public.escolas_whatsapp_avisos (escola_id, sessao, ativo, atendimento_ativo)
SELECT id, 'edu-0101', true, false FROM public.escolas WHERE codigo = '0102'
ON CONFLICT (escola_id) DO NOTHING;
