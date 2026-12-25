-- vincular_usuario_multi_escola procurava o e-mail antes de checar a permissão,
-- revelando se ele tinha conta. A checagem passa a vir primeiro. Idempotente.
do $migr$
declare
  d text := pg_get_functiondef('public.vincular_usuario_multi_escola(uuid[],text,text)'::regprocedure);
  marca text := 'SELECT id INTO v_user_id FROM auth.users';
begin
  if position('v_checa_antes' in d) > 0 then return; end if;
  if position(marca in d) = 0 then
    raise exception 'vincular_usuario_multi_escola mudou: ponto de inserção não encontrado';
  end if;
  execute replace(d, marca,
       E'-- v_checa_antes: permissão conferida antes de procurar o e-mail\n'
    || E'  IF EXISTS (SELECT 1 FROM unnest(p_escola_ids) AS u(id)\n'
    || E'             WHERE NOT public.usuario_tem_permissao(u.id, ''configuracoes'', ''editar'')) THEN\n'
    || E'    RAISE EXCEPTION ''Sem permissão para gerenciar usuários de uma das unidades selecionadas'';\n'
    || E'  END IF;\n\n  ' || marca);
end
$migr$;
