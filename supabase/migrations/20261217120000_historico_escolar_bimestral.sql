-- Bloco "Rendimento Escolar" do Histórico Escolar é só do ano letivo atual (o que está em curso),
-- não dos anos anteriores já fechados - por isso entra como campos extras no próprio ano letivo,
-- não como uma tabela paralela de "anos letivos atuais".
alter table public.historico_escolar_anos
  add column turno text,
  add column turma_nome text,
  add column numero_chamada text,
  add column dias_letivos text,
  add column faltas text;

create table public.historico_escolar_notas_bimestrais (
  id uuid primary key default gen_random_uuid(),
  historico_ano_id uuid not null references public.historico_escolar_anos(id) on delete cascade,
  disciplina text not null,
  bimestre smallint not null check (bimestre between 1 and 4),
  nota text,
  created_at timestamptz not null default now(),
  unique (historico_ano_id, disciplina, bimestre)
);

alter table public.historico_escolar_notas_bimestrais enable row level security;

create policy historico_escolar_notas_bimestrais_select on public.historico_escolar_notas_bimestrais
  for select using (exists (
    select 1 from public.historico_escolar_anos a
    where a.id = historico_escolar_notas_bimestrais.historico_ano_id
      and public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'visualizar')
  ));

create policy historico_escolar_notas_bimestrais_insert on public.historico_escolar_notas_bimestrais
  for insert with check (exists (
    select 1 from public.historico_escolar_anos a
    where a.id = historico_escolar_notas_bimestrais.historico_ano_id
      and public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'editar')
  ));

create policy historico_escolar_notas_bimestrais_update on public.historico_escolar_notas_bimestrais
  for update using (exists (
    select 1 from public.historico_escolar_anos a
    where a.id = historico_escolar_notas_bimestrais.historico_ano_id
      and public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'editar')
  )) with check (exists (
    select 1 from public.historico_escolar_anos a
    where a.id = historico_escolar_notas_bimestrais.historico_ano_id
      and public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'editar')
  ));

create policy historico_escolar_notas_bimestrais_delete on public.historico_escolar_notas_bimestrais
  for delete using (exists (
    select 1 from public.historico_escolar_anos a
    where a.id = historico_escolar_notas_bimestrais.historico_ano_id
      and public.usuario_tem_permissao(a.escola_id, 'pedagogico', 'excluir')
  ));

grant select, insert, update, delete, references, trigger, truncate
  on public.historico_escolar_notas_bimestrais to anon, authenticated, service_role;
