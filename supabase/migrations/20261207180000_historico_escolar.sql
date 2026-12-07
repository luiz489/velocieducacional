-- Histórico Escolar (documento oficial da Secretaria de Educação, modelo Ensino Fundamental).
--
-- A maioria das escolas que vão precisar disso (ex.: Doce Mel) nunca lançou nota pelo módulo
-- Pedagógico (disciplinas/matrizes_curriculares vazias) - os anos letivos inteiros, inclusive
-- os já rodados no sistema, precisam poder ser digitados manualmente aqui, não só os anteriores
-- à adoção do sistema. Por isso as tabelas abaixo guardam o valor final já fechado por ano/
-- disciplina (texto livre de disciplina, não FK para `disciplinas`), em vez de depender do
-- modelo bimestral existente.

CREATE TABLE IF NOT EXISTS public.historico_escolar_anos (
  id                          UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  escola_id                   UUID NOT NULL REFERENCES public.escolas(id) ON DELETE CASCADE,
  aluno_id                    UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  ano_letivo                  INTEGER NOT NULL,
  serie                       TEXT NOT NULL,
  estabelecimento             TEXT NOT NULL,
  municipio                   TEXT,
  uf                          TEXT,
  carga_horaria_bnc           TEXT,
  carga_horaria_diversificada TEXT,
  carga_horaria_total         TEXT,
  matricula_id                UUID REFERENCES public.matriculas(id) ON DELETE SET NULL,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (aluno_id, ano_letivo)
);

CREATE INDEX IF NOT EXISTS historico_escolar_anos_aluno_idx
  ON public.historico_escolar_anos (aluno_id);

DROP TRIGGER IF EXISTS update_historico_escolar_anos_updated_at ON public.historico_escolar_anos;
CREATE TRIGGER update_historico_escolar_anos_updated_at
  BEFORE UPDATE ON public.historico_escolar_anos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.historico_escolar_notas (
  id                 UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  historico_ano_id   UUID NOT NULL REFERENCES public.historico_escolar_anos(id) ON DELETE CASCADE,
  disciplina         TEXT NOT NULL,
  nota               TEXT,
  ordem              INTEGER NOT NULL DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (historico_ano_id, disciplina)
);

DROP TRIGGER IF EXISTS update_historico_escolar_notas_updated_at ON public.historico_escolar_notas;
CREATE TRIGGER update_historico_escolar_notas_updated_at
  BEFORE UPDATE ON public.historico_escolar_notas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.historico_escolar_anos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_escolar_notas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS historico_escolar_anos_select ON public.historico_escolar_anos;
CREATE POLICY historico_escolar_anos_select ON public.historico_escolar_anos
  FOR SELECT TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'pedagogico', 'visualizar'));

DROP POLICY IF EXISTS historico_escolar_anos_insert ON public.historico_escolar_anos;
CREATE POLICY historico_escolar_anos_insert ON public.historico_escolar_anos
  FOR INSERT TO authenticated
  WITH CHECK (public.usuario_tem_permissao(escola_id, 'pedagogico', 'editar'));

DROP POLICY IF EXISTS historico_escolar_anos_update ON public.historico_escolar_anos;
CREATE POLICY historico_escolar_anos_update ON public.historico_escolar_anos
  FOR UPDATE TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'pedagogico', 'editar'))
  WITH CHECK (public.usuario_tem_permissao(escola_id, 'pedagogico', 'editar'));

DROP POLICY IF EXISTS historico_escolar_anos_delete ON public.historico_escolar_anos;
CREATE POLICY historico_escolar_anos_delete ON public.historico_escolar_anos
  FOR DELETE TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'pedagogico', 'excluir'));

-- As notas herdam a permissão do ano ao qual pertencem.
DROP POLICY IF EXISTS historico_escolar_notas_select ON public.historico_escolar_notas;
CREATE POLICY historico_escolar_notas_select ON public.historico_escolar_notas
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.historico_escolar_anos a
    WHERE a.id = historico_ano_id AND public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'visualizar')
  ));

DROP POLICY IF EXISTS historico_escolar_notas_insert ON public.historico_escolar_notas;
CREATE POLICY historico_escolar_notas_insert ON public.historico_escolar_notas
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.historico_escolar_anos a
    WHERE a.id = historico_ano_id AND public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'editar')
  ));

DROP POLICY IF EXISTS historico_escolar_notas_update ON public.historico_escolar_notas;
CREATE POLICY historico_escolar_notas_update ON public.historico_escolar_notas
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.historico_escolar_anos a
    WHERE a.id = historico_ano_id AND public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'editar')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.historico_escolar_anos a
    WHERE a.id = historico_ano_id AND public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'editar')
  ));

DROP POLICY IF EXISTS historico_escolar_notas_delete ON public.historico_escolar_notas;
CREATE POLICY historico_escolar_notas_delete ON public.historico_escolar_notas
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.historico_escolar_anos a
    WHERE a.id = historico_ano_id AND public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'excluir')
  ));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.historico_escolar_anos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.historico_escolar_notas TO authenticated;

-- Dados institucionais fixos do cabeçalho/rodapé do documento (cada escola preenche uma vez).
ALTER TABLE public.escolas
  ADD COLUMN IF NOT EXISTS historico_orgao_regional TEXT,
  ADD COLUMN IF NOT EXISTS historico_ato_legal TEXT,
  ADD COLUMN IF NOT EXISTS historico_diretor_nome TEXT,
  ADD COLUMN IF NOT EXISTS historico_secretario_nome TEXT,
  ADD COLUMN IF NOT EXISTS historico_media_promocao NUMERIC(3,1) NOT NULL DEFAULT 6.0;

-- Nacionalidade do(a) próprio(a) aluno(a) (já existia só para o responsável).
ALTER TABLE public.alunos
  ADD COLUMN IF NOT EXISTS nacionalidade TEXT NOT NULL DEFAULT 'Brasileira';
