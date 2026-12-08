-- Central de Suporte com IA: quando a resposta da IA não resolve, o usuário pode abrir um chamado
-- (algo que não funciona / dúvida que a IA não soube responder) ou sugerir uma melhoria. Isso cai
-- numa central cross-escola vista só pelo dono do ERP (Console da Plataforma, /plataforma).

CREATE TABLE IF NOT EXISTS public.suporte_chamados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_id uuid REFERENCES public.escolas(id) ON DELETE SET NULL,
  usuario_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  usuario_nome text,
  usuario_email text,
  tipo text NOT NULL CHECK (tipo IN ('chamado', 'melhoria')),
  descricao text NOT NULL,
  pergunta_origem text,
  status text NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto', 'em_andamento', 'resolvido')),
  resposta_admin text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS suporte_chamados_status_idx ON public.suporte_chamados (status, created_at DESC);
CREATE INDEX IF NOT EXISTS suporte_chamados_escola_idx ON public.suporte_chamados (escola_id, created_at DESC);

ALTER TABLE public.suporte_chamados ENABLE ROW LEVEL SECURITY;

-- Cada usuário abre e vê os próprios chamados; o dono do ERP (superadmin) vê e administra todos.
DROP POLICY IF EXISTS "Abrir chamado ou sugestao" ON public.suporte_chamados;
CREATE POLICY "Abrir chamado ou sugestao" ON public.suporte_chamados
  FOR INSERT TO authenticated
  WITH CHECK (usuario_id = auth.uid());

DROP POLICY IF EXISTS "Ver proprios chamados ou todos se superadmin" ON public.suporte_chamados;
CREATE POLICY "Ver proprios chamados ou todos se superadmin" ON public.suporte_chamados
  FOR SELECT TO authenticated
  USING (usuario_id = auth.uid() OR public.is_superadmin_erp(auth.uid()));

DROP POLICY IF EXISTS "Superadmin administra chamados" ON public.suporte_chamados;
CREATE POLICY "Superadmin administra chamados" ON public.suporte_chamados
  FOR UPDATE TO authenticated
  USING (public.is_superadmin_erp(auth.uid()))
  WITH CHECK (public.is_superadmin_erp(auth.uid()));

-- GRANT explícito: tabela nova não fica acessível pela API sem isso.
REVOKE ALL ON public.suporte_chamados FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.suporte_chamados TO authenticated;
GRANT ALL ON public.suporte_chamados TO service_role;
