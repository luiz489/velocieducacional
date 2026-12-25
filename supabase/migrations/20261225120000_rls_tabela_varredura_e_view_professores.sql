-- Alertas de segurança do Supabase: rls_disabled_in_public e security_definer_view.

-- 1) Sobra de uma varredura de boletos, criada fora das migrations. O app não usa,
--    então fica com RLS ligado e SEM policy (só service_role / postgres acessam).
do $$
begin
  if to_regclass('public._scan_boletos_manual_ids_v2') is not null then
    alter table public._scan_boletos_manual_ids_v2 enable row level security;
    revoke all on public._scan_boletos_manual_ids_v2 from anon, authenticated;
  end if;
end $$;

-- 2) A view perdeu o security_invoker ao ser recriada em 20261116160000 e passou a
--    ignorar a RLS de professores. Com ele, valem as policies da tabela
--    (usuario_tem_permissao(escola_id, 'rh', ...), pelo papel ou por acesso extra).
--    ATENÇÃO: todo "create or replace view" desta view precisa repetir
--    "with (security_invoker = on)", senão a opção é perdida de novo.
alter view public.v_professores_seguro set (security_invoker = on);

-- A view é só de leitura para o app.
revoke all on public.v_professores_seguro from anon;
revoke insert, update, delete on public.v_professores_seguro from authenticated;
