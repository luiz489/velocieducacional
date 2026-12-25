-- 1) Campos dos modelos de documento.
-- Antes: uma policy única (ALL) liberava escrita nos campos dos modelos globais
-- (escola_id nulo) para qualquer usuário autenticado, inclusive pais.
-- Agora: leitura como antes; escrita nos globais só para superadmin.
drop policy if exists document_template_campos_all on public.document_template_campos;
drop policy if exists document_template_campos_select on public.document_template_campos;
drop policy if exists document_template_campos_escrita on public.document_template_campos;

-- Leitura: modelos globais, ou modelos da escola em que o usuário edita documentos.
create policy document_template_campos_select on public.document_template_campos
  for select to authenticated
  using (exists (
    select 1 from public.document_templates dt
    where dt.id = document_template_campos.template_id
      and (dt.escola_id is null
           or public.usuario_tem_permissao(dt.escola_id, 'relatorios_documentos', 'editar'))
  ));

-- Escrita: modelo global só superadmin; modelo da escola exige "editar" nela.
create policy document_template_campos_escrita on public.document_template_campos
  for all to authenticated
  using (exists (
    select 1 from public.document_templates dt
    where dt.id = document_template_campos.template_id
      and case when dt.escola_id is null then public.is_superadmin_erp(auth.uid())
               else public.usuario_tem_permissao(dt.escola_id, 'relatorios_documentos', 'editar') end
  ))
  with check (exists (
    select 1 from public.document_templates dt
    where dt.id = document_template_campos.template_id
      and case when dt.escola_id is null then public.is_superadmin_erp(auth.uid())
               else public.usuario_tem_permissao(dt.escola_id, 'relatorios_documentos', 'editar') end
  ));

-- 2) Título e matrícula não podem atravessar escolas.
-- A família enxerga cobranças pela matrícula do aluno; sem esta trava, uma escola
-- poderia criar cobrança visível ao responsável de aluno de outra.
create or replace function public.trg_financeiro_matricula_mesma_escola()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.matricula_id is not null and not exists (
    select 1 from public.matriculas m where m.id = new.matricula_id and m.escola_id = new.escola_id
  ) then
    raise exception 'A matrícula informada não pertence a esta escola.';
  end if;
  return new;
end $$;

create or replace function public.trg_matricula_aluno_mesma_escola()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if not exists (
    select 1 from public.alunos a where a.id = new.aluno_id and a.escola_id = new.escola_id
  ) then
    raise exception 'O aluno informado não pertence a esta escola.';
  end if;
  return new;
end $$;

revoke execute on function public.trg_financeiro_matricula_mesma_escola() from public, anon, authenticated;
revoke execute on function public.trg_matricula_aluno_mesma_escola() from public, anon, authenticated;

drop trigger if exists financeiro_matricula_mesma_escola on public.financeiro;
create trigger financeiro_matricula_mesma_escola
  before insert or update of matricula_id, escola_id on public.financeiro
  for each row execute function public.trg_financeiro_matricula_mesma_escola();

drop trigger if exists matricula_aluno_mesma_escola on public.matriculas;
create trigger matricula_aluno_mesma_escola
  before insert or update of aluno_id, escola_id on public.matriculas
  for each row execute function public.trg_matricula_aluno_mesma_escola();
