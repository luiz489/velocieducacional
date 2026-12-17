-- Quebra da carga horária do Histórico Escolar em Base Nacional Comum + Parte Diversificada
-- (além do total que já existia) - a escola digita os dois valores, igual já fazia com o total.
alter table public.historico_escolar_anos
  add column carga_horaria_bnc text,
  add column carga_horaria_diversificada text;
