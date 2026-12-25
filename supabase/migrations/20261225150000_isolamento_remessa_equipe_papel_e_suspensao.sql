-- Correções da revisão das funções SECURITY DEFINER. Idempotente.

-- 1) Remessa: o favorecido (professor/funcionário/fornecedor) tem de ser da própria
--    escola. A checagem é inserida na definição atual, logo após a busca dele.
do $migr$
declare
  d text := pg_get_functiondef('public.criar_remessa_pagamento(uuid,uuid,date,uuid[],text)'::regprocedure);
  marca text := 'v_pix_ok :=';
begin
  if position('v_favorecido_da_escola' in d) > 0 then return; end if;
  if position(marca in d) = 0 then
    raise exception 'criar_remessa_pagamento mudou: ponto de inserção não encontrado';
  end if;
  execute replace(d, marca,
       E'-- v_favorecido_da_escola\n'
    || E'    if not exists (\n'
    || E'      select 1 from professores where v_f.origem = ''professor'' and id = v_f.id and escola_id = p_escola_id\n'
    || E'      union all select 1 from funcionarios where v_f.origem = ''funcionario'' and id = v_f.id and escola_id = p_escola_id\n'
    || E'      union all select 1 from fornecedores where v_f.origem = ''fornecedor'' and id = v_f.id and escola_id = p_escola_id\n'
    || E'    ) then\n'
    || E'      raise exception ''O favorecido do pagamento "%" não pertence a esta escola'', v_cp.descricao;\n'
    || E'    end if;\n\n    ' || marca);
end
$migr$;

-- 2) Escola com assinatura suspensa só é reativada pelo superadmin do ERP.
--    (auth.uid() nulo = rotinas do servidor.)
create or replace function public.trg_escola_suspensa_reativacao()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.ativo is true and old.ativo is distinct from true
     and auth.uid() is not null and not public.is_superadmin_erp(auth.uid())
     and exists (select 1 from public.escola_assinaturas
                 where escola_id = new.id and status = 'suspensa') then
    raise exception 'Escola suspensa: a reativação é feita pela administração do sistema';
  end if;
  return new;
end
$$;
revoke execute on function public.trg_escola_suspensa_reativacao() from public, anon, authenticated;
drop trigger if exists escola_suspensa_reativacao on public.escolas;
create trigger escola_suspensa_reativacao before update of ativo on public.escolas
  for each row execute function public.trg_escola_suspensa_reativacao();

-- 3) Lista de atendentes: só para quem vê a comunicação daquela escola.
create or replace function public.atendimento_listar_equipe(p_escola_id uuid)
returns table(user_id uuid, nome text)
language sql stable security definer set search_path to 'public'
as $function$
  select ue.user_id, coalesce(p.full_name, p.email)
  from public.usuarios_escolas ue
  join public.profiles p on p.id = ue.user_id
  where ue.escola_id = p_escola_id
    and ue.ativo
    and ue.atendente_atendimento
    and public.usuario_tem_permissao(p_escola_id, 'comunicacao', 'visualizar')
  order by 2;
$function$;

-- 4) O papel atribuído tem de ser da mesma escola.
do $migr$
declare
  d text := pg_get_functiondef('public.vincular_usuario_a_escola(uuid,text,uuid)'::regprocedure);
  marca text := 'SELECT id INTO v_user_id FROM auth.users';
begin
  if position('v_papel_da_escola' in d) > 0 then return; end if;
  if position(marca in d) = 0 then
    raise exception 'vincular_usuario_a_escola mudou: ponto de inserção não encontrado';
  end if;
  execute replace(d, marca,
       E'-- v_papel_da_escola\n'
    || E'  IF NOT EXISTS (SELECT 1 FROM public.papeis WHERE id = p_papel_id AND escola_id = p_escola_id) THEN\n'
    || E'    RAISE EXCEPTION ''Esse papel não pertence a esta escola'';\n'
    || E'  END IF;\n\n  ' || marca);
end
$migr$;
