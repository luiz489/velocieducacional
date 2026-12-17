-- Média de aprovação e de recuperação configuráveis por escola - antes eram fixas (7 e 5) no
-- código (src/lib/boletim.ts), iguais pra qualquer escola.
alter table public.escolas
  add column media_aprovacao numeric not null default 7,
  add column media_recuperacao numeric not null default 5;

alter table public.escolas
  add constraint escolas_media_aprovacao_check check (media_aprovacao >= 0 and media_aprovacao <= 10),
  add constraint escolas_media_recuperacao_check check (media_recuperacao >= 0 and media_recuperacao <= 10),
  add constraint escolas_media_recuperacao_lte_aprovacao_check check (media_recuperacao <= media_aprovacao);
