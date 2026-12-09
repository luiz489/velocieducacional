-- Generaliza o Histórico Escolar pra qualquer escola particular (modelo novo, mais completo, que vai
-- substituir o layout específico que foi feito pra Doce Mel): códigos oficiais da escola, RG do aluno
-- e dos signatários, área de conhecimento por disciplina, frequência/resultado por ano letivo, e uma
-- lista configurável de componentes da Parte Diversificada / Inova Educação (só esse grupo, por ora -
-- as demais áreas continuam com a lista fixa da Base Nacional Comum).

ALTER TABLE public.escolas
  ADD COLUMN IF NOT EXISTS cie TEXT,
  ADD COLUMN IF NOT EXISTS inep TEXT,
  ADD COLUMN IF NOT EXISTS historico_linha1 TEXT,
  ADD COLUMN IF NOT EXISTS historico_linha2 TEXT,
  ADD COLUMN IF NOT EXISTS historico_secretario_rg TEXT,
  ADD COLUMN IF NOT EXISTS historico_diretor_rg TEXT,
  ADD COLUMN IF NOT EXISTS historico_observacoes TEXT;

ALTER TABLE public.alunos
  ADD COLUMN IF NOT EXISTS rg TEXT;

-- O modelo novo não separa mais Base Nacional Comum/Parte Diversificada na carga horária (só um total
-- por ano) e ganha frequência e resultado final por ano letivo.
ALTER TABLE public.historico_escolar_anos
  DROP COLUMN IF EXISTS carga_horaria_bnc,
  DROP COLUMN IF EXISTS carga_horaria_diversificada,
  ADD COLUMN IF NOT EXISTS frequencia_percentual TEXT,
  ADD COLUMN IF NOT EXISTS resultado_final TEXT;

ALTER TABLE public.historico_escolar_notas
  ADD COLUMN IF NOT EXISTS area_conhecimento TEXT NOT NULL DEFAULT 'Linguagens';

CREATE TABLE IF NOT EXISTS public.historico_componentes_diversificados (
  id         UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  escola_id  UUID NOT NULL REFERENCES public.escolas(id) ON DELETE CASCADE,
  nome       TEXT NOT NULL,
  ordem      INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (escola_id, nome)
);

DROP TRIGGER IF EXISTS update_historico_componentes_diversificados_updated_at ON public.historico_componentes_diversificados;
CREATE TRIGGER update_historico_componentes_diversificados_updated_at
  BEFORE UPDATE ON public.historico_componentes_diversificados
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.historico_componentes_diversificados ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS historico_componentes_diversificados_select ON public.historico_componentes_diversificados;
CREATE POLICY historico_componentes_diversificados_select ON public.historico_componentes_diversificados
  FOR SELECT TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'pedagogico', 'visualizar'));

DROP POLICY IF EXISTS historico_componentes_diversificados_insert ON public.historico_componentes_diversificados;
CREATE POLICY historico_componentes_diversificados_insert ON public.historico_componentes_diversificados
  FOR INSERT TO authenticated
  WITH CHECK (public.usuario_tem_permissao(escola_id, 'pedagogico', 'editar'));

DROP POLICY IF EXISTS historico_componentes_diversificados_update ON public.historico_componentes_diversificados;
CREATE POLICY historico_componentes_diversificados_update ON public.historico_componentes_diversificados
  FOR UPDATE TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'pedagogico', 'editar'))
  WITH CHECK (public.usuario_tem_permissao(escola_id, 'pedagogico', 'editar'));

DROP POLICY IF EXISTS historico_componentes_diversificados_delete ON public.historico_componentes_diversificados;
CREATE POLICY historico_componentes_diversificados_delete ON public.historico_componentes_diversificados
  FOR DELETE TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'pedagogico', 'excluir'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.historico_componentes_diversificados TO authenticated;
