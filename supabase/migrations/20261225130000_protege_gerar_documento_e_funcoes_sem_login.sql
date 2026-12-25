-- Revisão das funções SECURITY DEFINER.

-- 1) gerar_documento: conferia a permissão na escola do MODELO, sem exigir que o
--    aluno fosse dela. A trava é inserida na definição atual (sem reescrever a
--    função inteira). Idempotente; falha se o ponto de inserção não existir.
do $migr$
declare
  d text := pg_get_functiondef('public.gerar_documento(uuid,uuid,jsonb,integer)'::regprocedure);
  marca text := E'RAISE EXCEPTION ''Sem permissão para gerar este documento'';\n  END IF;';
begin
  if position('Aluno não pertence à escola deste documento' in d) > 0 then
    return;
  end if;
  if position(marca in d) = 0 then
    raise exception 'gerar_documento mudou: ponto de inserção não encontrado';
  end if;
  execute replace(d, marca, marca || E'\n\n'
    || E'  IF NOT EXISTS (SELECT 1 FROM public.alunos WHERE id = p_aluno_id AND escola_id = v_escola_id) THEN\n'
    || E'    RAISE EXCEPTION ''Aluno não pertence à escola deste documento'';\n'
    || E'  END IF;');
end
$migr$;

-- 2) fonte_dados é executada dentro de gerar_documento (sem RLS): só as views
--    previstas. Uma view nova para algum colégio precisa ser incluída aqui.
alter table public.document_templates drop constraint if exists document_templates_fonte_dados_check;
alter table public.document_templates add constraint document_templates_fonte_dados_check
  check (fonte_dados in ('v_documento_dados', 'v_documento_dados_aquarela'));

-- 3) Sem execução para quem não fez login. Precisa revogar de PUBLIC.
do $$
declare f regprocedure;
begin
  for f in
    select oid::regprocedure from pg_proc
    where pronamespace = 'public'::regnamespace and proname in (
      'atualizar_status_financeiro_vencido', 'cancelar_inscricao_curso_extra',
      'confirmar_pagamento_financeiro', 'desfazer_confirmacao_pagamento',
      'escolas_gerenciaveis_do_grupo', 'gerar_documento', 'gerar_parcelas_curso_extra',
      'gerar_parcelas_para_matricula', 'minhas_permissoes', 'mov_bancaria_criar_e_vincular',
      'mov_bancaria_vincular_titulo', 'plataforma_definir_codigo_escola',
      'pode_ver_perfil_por_gestao', 'solicitar_assinatura_documento',
      'vincular_usuario_multi_escola')
  loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;
