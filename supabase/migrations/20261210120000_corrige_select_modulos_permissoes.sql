-- Corrige a tela "Papéis e Permissões": ela lê modulos_sistema e permissoes pra montar a grade de
-- checkboxes, mas o SELECT dessas duas tabelas estava restrito a quem tem o papel de plataforma
-- 'admin' (o dono do SaaS) ou é superadmin_erp - nenhum "Administrador da Escola" normal (ex: a
-- diretora de uma escola) passa nessa checagem, então pra ela a lista de módulos vinha vazia e a
-- grade de permissões simplesmente não aparecia, mesmo ela tendo acesso de administradora na escola.
-- São só tabelas de catálogo (nome dos módulos/ações do sistema, sem nada específico de escola ou
-- sensível), então o SELECT pode ser liberado pra qualquer usuário autenticado; a escrita continua
-- restrita a superadmin_erp.

DROP POLICY IF EXISTS modulos_sistema_select ON public.modulos_sistema;
CREATE POLICY modulos_sistema_select ON public.modulos_sistema
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS permissoes_select ON public.permissoes;
CREATE POLICY permissoes_select ON public.permissoes
  FOR SELECT TO authenticated
  USING (true);
