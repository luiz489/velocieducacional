-- Exceção de permissão por usuário: até aqui, permissão só existia por PAPEL (todo mundo com o
-- mesmo papel tem exatamente as mesmas permissões). A diretora quer dar acesso a Professores/
-- Funcionários (módulo 'rh') pra uma secretária específica, sem abrir isso pra todo mundo que
-- tem o papel de Secretaria. Essa tabela guarda permissões extras concedidas a um vínculo
-- usuário+escola específico (usuarios_escolas.id), por cima do que o papel já dá - só soma
-- permissão, nunca tira algo que o papel já concede.

CREATE TABLE IF NOT EXISTS public.usuario_permissoes_extra (
  id                 UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  usuario_escola_id  UUID NOT NULL REFERENCES public.usuarios_escolas(id) ON DELETE CASCADE,
  permissao_id       UUID NOT NULL REFERENCES public.permissoes(id) ON DELETE CASCADE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (usuario_escola_id, permissao_id)
);

CREATE INDEX IF NOT EXISTS usuario_permissoes_extra_usuario_escola_idx
  ON public.usuario_permissoes_extra (usuario_escola_id);

ALTER TABLE public.usuario_permissoes_extra ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS usuario_permissoes_extra_select ON public.usuario_permissoes_extra;
CREATE POLICY usuario_permissoes_extra_select ON public.usuario_permissoes_extra
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.usuarios_escolas ue
    WHERE ue.id = usuario_escola_id AND public.usuario_tem_permissao(ue.escola_id, 'configuracoes', 'visualizar')
  ));

DROP POLICY IF EXISTS usuario_permissoes_extra_insert ON public.usuario_permissoes_extra;
CREATE POLICY usuario_permissoes_extra_insert ON public.usuario_permissoes_extra
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.usuarios_escolas ue
    WHERE ue.id = usuario_escola_id AND public.usuario_tem_permissao(ue.escola_id, 'configuracoes', 'editar')
  ));

DROP POLICY IF EXISTS usuario_permissoes_extra_delete ON public.usuario_permissoes_extra;
CREATE POLICY usuario_permissoes_extra_delete ON public.usuario_permissoes_extra
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.usuarios_escolas ue
    WHERE ue.id = usuario_escola_id AND public.usuario_tem_permissao(ue.escola_id, 'configuracoes', 'editar')
  ));

GRANT SELECT, INSERT, DELETE ON public.usuario_permissoes_extra TO authenticated;

-- usuario_tem_permissao passa a considerar também as permissões extras do vínculo usuário+escola,
-- além do que o papel já concede (mesmo corpo de antes + um segundo EXISTS).
CREATE OR REPLACE FUNCTION public.usuario_tem_permissao(p_escola_id uuid, p_modulo_codigo text, p_acao text)
 RETURNS boolean
 LANGUAGE sql STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1
    from public.usuarios_escolas ue
    join public.papel_permissoes pp on pp.papel_id = ue.papel_id
    join public.permissoes p on p.id = pp.permissao_id
    join public.modulos_sistema m on m.id = p.modulo_id
    where ue.user_id = auth.uid()
      and ue.escola_id = p_escola_id
      and ue.ativo = true
      and m.codigo = p_modulo_codigo
      and p.acao = p_acao
  )
  or exists (
    select 1
    from public.usuarios_escolas ue
    join public.usuario_permissoes_extra upe on upe.usuario_escola_id = ue.id
    join public.permissoes p on p.id = upe.permissao_id
    join public.modulos_sistema m on m.id = p.modulo_id
    where ue.user_id = auth.uid()
      and ue.escola_id = p_escola_id
      and ue.ativo = true
      and m.codigo = p_modulo_codigo
      and p.acao = p_acao
  )
  or public.is_superadmin_erp(auth.uid());
$function$;
