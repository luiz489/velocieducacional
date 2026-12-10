-- Grupo (c), parte 4: mídia (foto, áudio, vídeo, arquivo) no Atendimento.

ALTER TABLE public.atendimento_mensagens
  ADD COLUMN midia_path text,
  ADD COLUMN midia_tipo text CHECK (midia_tipo IN ('imagem', 'audio', 'video', 'arquivo')),
  ADD COLUMN midia_mime text,
  ADD COLUMN midia_nome text;

-- Prévia da lista de conversas: quando a mensagem é só mídia (sem legenda), mostra um rótulo por tipo
-- em vez de deixar a prévia vazia.
CREATE OR REPLACE FUNCTION public.atendimento_tocar_conversa()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_previa text;
BEGIN
  IF NEW.evento THEN
    UPDATE public.atendimento_conversas SET ultima_mensagem_em = NEW.created_at WHERE id = NEW.conversa_id;
  ELSE
    v_previa := CASE
      WHEN NEW.conteudo IS NOT NULL AND NEW.conteudo <> '' THEN left(NEW.conteudo, 140)
      WHEN NEW.midia_tipo = 'imagem' THEN '📷 Foto'
      WHEN NEW.midia_tipo = 'audio' THEN '🎤 Áudio'
      WHEN NEW.midia_tipo = 'video' THEN '🎬 Vídeo'
      WHEN NEW.midia_tipo = 'arquivo' THEN '📎 ' || coalesce(NEW.midia_nome, 'Arquivo')
      ELSE NEW.conteudo
    END;
    UPDATE public.atendimento_conversas
       SET ultima_mensagem_em = NEW.created_at, ultima_mensagem_previa = v_previa
     WHERE id = NEW.conversa_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Bucket privado pras mídias trocadas no Atendimento. Limite de 16MB = limite do próprio WhatsApp.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'atendimento-midia', 'atendimento-midia', false, 16777216,
  ARRAY[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/webm', 'audio/wav',
    'video/mp4', 'video/webm', 'video/quicktime',
    'application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain'
  ]
);

-- Path: <escola_id>/<conversa_id>/<timestamp>-<nome>. Mesmo padrão de avisos-anexos: 1ª pasta é o
-- escola_id, permissão pelo módulo "comunicacao" (o mesmo módulo que já guarda o Atendimento).
CREATE POLICY atendimento_midia_leitura ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'atendimento-midia'
  AND usuario_tem_acesso_escola((storage.foldername(name))[1]::uuid)
);

CREATE POLICY atendimento_midia_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'atendimento-midia'
  AND usuario_tem_permissao((storage.foldername(name))[1]::uuid, 'comunicacao', 'editar')
);

CREATE POLICY atendimento_midia_exclusao ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'atendimento-midia'
  AND usuario_tem_permissao((storage.foldername(name))[1]::uuid, 'comunicacao', 'editar')
);
