-- A escola precisa ver os chamados/sugestões abertos por ela (não só quem abriu individualmente)
-- e acompanhar o status de cada um. Amplia a policy de SELECT para qualquer usuário ativo vinculado
-- à mesma escola do chamado, além de quem abriu e do superadmin.

DROP POLICY IF EXISTS "Ver proprios chamados ou todos se superadmin" ON public.suporte_chamados;
CREATE POLICY "Ver chamados da escola ou todos se superadmin" ON public.suporte_chamados
  FOR SELECT TO authenticated
  USING (
    usuario_id = auth.uid()
    OR public.is_superadmin_erp(auth.uid())
    OR escola_id IN (
      SELECT ue.escola_id FROM public.usuarios_escolas ue
      WHERE ue.user_id = auth.uid() AND ue.ativo = true
    )
  );
