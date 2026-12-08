-- Permite anexar arquivos (print de erro, etc.) ao abrir um chamado ou sugerir uma melhoria.
-- Bucket privado, path começando pelo escola_id (mesmo padrão de avisos-anexos/pessoas-fotos),
-- com leitura liberada por acesso à escola ou pelo superadmin (Console da Plataforma).

ALTER TABLE public.suporte_chamados ADD COLUMN IF NOT EXISTS anexos text[] NOT NULL DEFAULT '{}';

INSERT INTO storage.buckets (id, name, public)
VALUES ('suporte-anexos', 'suporte-anexos', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS suporte_anexos_upload ON storage.objects;
CREATE POLICY suporte_anexos_upload
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'suporte-anexos'
  AND public.usuario_tem_acesso_escola(((storage.foldername(name))[1])::uuid)
);

DROP POLICY IF EXISTS suporte_anexos_leitura ON storage.objects;
CREATE POLICY suporte_anexos_leitura
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'suporte-anexos'
  AND (
    public.usuario_tem_acesso_escola(((storage.foldername(name))[1])::uuid)
    OR public.is_superadmin_erp(auth.uid())
  )
);
