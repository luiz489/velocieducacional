-- Grupo (c), parte 1: numeração #N por conversa e "grupo de WhatsApp nunca em modo IA".

-- 1. Numeração sequencial por escola, atribuída uma única vez no INSERT (reabrir não muda).
ALTER TABLE public.atendimento_conversas ADD COLUMN numero integer;

CREATE OR REPLACE FUNCTION public.atendimento_definir_numero()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.numero IS NULL THEN
    PERFORM pg_advisory_xact_lock(hashtext('atendimento_numero_' || NEW.escola_id::text));
    SELECT coalesce(max(numero), 0) + 1 INTO NEW.numero
      FROM public.atendimento_conversas WHERE escola_id = NEW.escola_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_atendimento_numero BEFORE INSERT ON public.atendimento_conversas
  FOR EACH ROW EXECUTE FUNCTION public.atendimento_definir_numero();

WITH n AS (
  SELECT id, row_number() OVER (PARTITION BY escola_id ORDER BY created_at, id) AS rn
  FROM public.atendimento_conversas
)
UPDATE public.atendimento_conversas a SET numero = n.rn FROM n WHERE n.id = a.id AND a.numero IS NULL;

ALTER TABLE public.atendimento_conversas ALTER COLUMN numero SET NOT NULL;
CREATE UNIQUE INDEX atendimento_conversas_escola_numero_uq ON public.atendimento_conversas (escola_id, numero);

-- 2. Grupo de WhatsApp (chat id termina em @g.us) nunca fica em modo IA — defesa no banco, não
-- depende do n8n estar atualizado. A Edge Function atendimento-receber-mensagem também vai checar
-- isso e nunca devolver responder=true pra grupo, mas essa trigger é a rede de segurança final.
CREATE OR REPLACE FUNCTION public.atendimento_grupo_sempre_humano()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.telefone LIKE '%@g.us' THEN
    NEW.modo := 'humano';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_atendimento_grupo_sempre_humano BEFORE INSERT OR UPDATE ON public.atendimento_conversas
  FOR EACH ROW EXECUTE FUNCTION public.atendimento_grupo_sempre_humano();
