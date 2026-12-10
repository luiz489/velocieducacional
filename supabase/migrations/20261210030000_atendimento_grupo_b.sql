-- Paridade com o Atendimento do Veloci Tênis, grupo (b): etiquetas, bloquear contato, transferir
-- atendimento pra outra pessoa, editar mensagem enviada. Ver memória do projeto / plano da sessão de
-- 09-10/12/2026 pros detalhes.

-- ---------------------------------------------------------------------------
-- 1. Etiquetas (por escola, aplicadas em N conversas via tabela de junção).
-- ---------------------------------------------------------------------------
CREATE TABLE public.atendimento_etiquetas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_id uuid NOT NULL REFERENCES public.escolas(id) ON DELETE CASCADE,
  nome text NOT NULL CHECK (char_length(btrim(nome)) BETWEEN 1 AND 30),
  cor text NOT NULL DEFAULT 'azul'
    CHECK (cor IN ('cinza','vermelho','laranja','amarelo','verde','azul','roxo','rosa')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX atendimento_etiquetas_nome_uq
  ON public.atendimento_etiquetas (escola_id, lower(btrim(nome)));

CREATE TABLE public.atendimento_etiqueta_conversas (
  conversa_id uuid NOT NULL REFERENCES public.atendimento_conversas(id) ON DELETE CASCADE,
  etiqueta_id uuid NOT NULL REFERENCES public.atendimento_etiquetas(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversa_id, etiqueta_id)
);
CREATE INDEX atendimento_etiqueta_conversas_etiqueta_idx ON public.atendimento_etiqueta_conversas (etiqueta_id);

ALTER TABLE public.atendimento_etiquetas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.atendimento_etiqueta_conversas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ver etiquetas da escola" ON public.atendimento_etiquetas
  FOR SELECT TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'comunicacao', 'visualizar'));

CREATE POLICY "Gerenciar etiquetas da escola" ON public.atendimento_etiquetas
  FOR ALL TO authenticated
  USING (public.usuario_tem_permissao(escola_id, 'comunicacao', 'editar'))
  WITH CHECK (public.usuario_tem_permissao(escola_id, 'comunicacao', 'editar'));

CREATE POLICY "Ver vinculo de etiqueta" ON public.atendimento_etiqueta_conversas
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.atendimento_etiquetas e
    WHERE e.id = etiqueta_id AND public.usuario_tem_permissao(e.escola_id, 'comunicacao', 'visualizar')
  ));

CREATE POLICY "Gerenciar vinculo de etiqueta" ON public.atendimento_etiqueta_conversas
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.atendimento_etiquetas e
    WHERE e.id = etiqueta_id AND public.usuario_tem_permissao(e.escola_id, 'comunicacao', 'editar')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.atendimento_etiquetas e
    WHERE e.id = etiqueta_id AND public.usuario_tem_permissao(e.escola_id, 'comunicacao', 'editar')
  ));

REVOKE ALL ON public.atendimento_etiquetas FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.atendimento_etiqueta_conversas FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.atendimento_etiquetas TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.atendimento_etiqueta_conversas TO authenticated;
GRANT ALL ON public.atendimento_etiquetas, public.atendimento_etiqueta_conversas TO service_role;

-- ---------------------------------------------------------------------------
-- 2. Bloqueio de contato (coluna na própria conversa, igual ao Tênis).
-- ---------------------------------------------------------------------------
ALTER TABLE public.atendimento_conversas
  ADD COLUMN bloqueado boolean NOT NULL DEFAULT false,
  ADD COLUMN bloqueado_em timestamptz;

-- ---------------------------------------------------------------------------
-- 3. Evento (linha-do-tempo), autoria da mensagem humana e edição de mensagem enviada.
-- ---------------------------------------------------------------------------
ALTER TABLE public.atendimento_mensagens
  ADD COLUMN evento boolean NOT NULL DEFAULT false,
  ADD COLUMN autor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN wa_message_id text,
  ADD COLUMN editado_em timestamptz;

COMMENT ON COLUMN public.atendimento_mensagens.evento IS
  'Linha da timeline do atendimento (ex.: "Contato bloqueado por X"), não é mensagem de chat real: não
  conta pra prévia/não-lida e é renderizada como linha de sistema, não como balão.';
COMMENT ON COLUMN public.atendimento_mensagens.wa_message_id IS
  'Id completo da mensagem no WhatsApp (devolvido pelo WAHA no envio), formato
  "{fromMe}_{chatId}_{messageId}". Só mensagens enviadas pela própria tela (remetente=humano) têm isso
  preenchido; sem ele a mensagem não pode ser editada depois.';

-- Trigger existente aprende a pular a prévia (mas não o "tocar" a conversa) em linha de evento.
CREATE OR REPLACE FUNCTION public.atendimento_tocar_conversa()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.evento THEN
    UPDATE public.atendimento_conversas SET ultima_mensagem_em = NEW.created_at WHERE id = NEW.conversa_id;
  ELSE
    UPDATE public.atendimento_conversas
       SET ultima_mensagem_em = NEW.created_at,
           ultima_mensagem_previa = left(NEW.conteudo, 140)
     WHERE id = NEW.conversa_id;
  END IF;
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 4. Lista de pessoas elegíveis pra transferir: quem tem acesso (editar) ao módulo comunicacao na
--    MESMA escola. SECURITY DEFINER pra não depender de profiles ser legível entre colegas (achado do
--    grupo a: a policy de profiles entre usuários diferentes exige "configuracoes", não "comunicacao").
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.atendimento_listar_equipe(p_escola_id uuid)
RETURNS TABLE(user_id uuid, nome text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.id, coalesce(p.full_name, p.email)
  FROM public.usuarios_escolas ue
  JOIN public.profiles p ON p.id = ue.user_id
  WHERE ue.escola_id = p_escola_id
    AND ue.ativo
    AND public.usuario_tem_permissao(p_escola_id, 'comunicacao', 'editar')
  ORDER BY 2;
$$;
REVOKE ALL ON FUNCTION public.atendimento_listar_equipe(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.atendimento_listar_equipe(uuid) TO authenticated;

COMMENT ON FUNCTION public.atendimento_listar_equipe(uuid) IS
  'Lista quem pode ser candidato a "transferir atendimento para" nessa escola. A checagem de permissão é
  a MESMA pro chamador e pros candidatos listados (comunicacao:editar) — simplificação deliberada: só
  ofereço transferir pra quem realmente pode atender, e só chama quem já pode ver a tela.';

-- ---------------------------------------------------------------------------
-- 5. Transferir responsável: muda responsavel_id/nome, força modo=humano (quando atribui), grava
--    evento na timeline. É função (não update direto do client) pra centralizar a validação de que o
--    novo responsável de fato pertence à escola, e pra sempre narrar o evento — mesmo motivo do Tênis.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.atendimento_transferir_responsavel(p_conversa_id uuid, p_novo_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_escola uuid;
  v_nome_novo text;
  v_nome_meu text;
BEGIN
  SELECT escola_id INTO v_escola FROM public.atendimento_conversas WHERE id = p_conversa_id;
  IF v_escola IS NULL THEN
    RAISE EXCEPTION 'Conversa não encontrada.';
  END IF;
  IF NOT public.usuario_tem_permissao(v_escola, 'comunicacao', 'editar') THEN
    RAISE EXCEPTION 'Sem permissão sobre essa conversa.';
  END IF;

  IF p_novo_id IS NOT NULL THEN
    SELECT p.full_name INTO v_nome_novo
      FROM public.usuarios_escolas ue JOIN public.profiles p ON p.id = ue.user_id
      WHERE ue.escola_id = v_escola AND ue.user_id = p_novo_id AND ue.ativo;
    IF v_nome_novo IS NULL THEN
      RAISE EXCEPTION 'Essa pessoa não tem acesso a essa escola.';
    END IF;
  END IF;
  SELECT full_name INTO v_nome_meu FROM public.profiles WHERE id = auth.uid();

  UPDATE public.atendimento_conversas
     SET responsavel_id = p_novo_id,
         responsavel_nome = v_nome_novo,
         modo = CASE WHEN p_novo_id IS NOT NULL THEN 'humano' ELSE modo END
   WHERE id = p_conversa_id;

  INSERT INTO public.atendimento_mensagens (conversa_id, remetente, autor_id, conteudo, evento)
  VALUES (
    p_conversa_id, 'humano', auth.uid(),
    CASE WHEN p_novo_id IS NULL
         THEN 'Conversa liberada' || coalesce(' por ' || v_nome_meu, '') || '.'
         ELSE 'Conversa transferida para ' || v_nome_novo || coalesce(' por ' || v_nome_meu, '') || '.'
    END,
    true
  );
END;
$$;
REVOKE ALL ON FUNCTION public.atendimento_transferir_responsavel(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.atendimento_transferir_responsavel(uuid, uuid) TO authenticated;
