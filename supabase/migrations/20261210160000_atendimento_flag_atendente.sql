-- "Transferir atendimento" precisa saber QUEM pode ser atendente — hoje atendimento_listar_equipe
-- tinha um bug: a checagem de permissão usava usuario_tem_permissao(), que sempre olha pra
-- auth.uid() (quem está chamando), não pra cada candidato (p.id). Resultado: listava TODO MUNDO
-- ativo na escola (professor, coordenador, etc.), não só quem de fato atende pelo WhatsApp.
--
-- Decisão do usuário (10/12/2026): em vez de reusar a permissão de "comunicacao" (que também
-- controla Avisos/Links/Listas), criar um flag PRÓPRIO e independente — "atendente do Atendimento"
-- — por vínculo usuário+escola, decidido manualmente por quem gerencia usuários.

ALTER TABLE public.usuarios_escolas
  ADD COLUMN IF NOT EXISTS atendente_atendimento boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.usuarios_escolas.atendente_atendimento IS
  'Marca se essa pessoa pode ser candidata a "atender" conversas do módulo Atendimento (WhatsApp) '
  'nessa escola — independente das permissões do papel. Controla só quem aparece como destino ao '
  'transferir uma conversa (atendimento_listar_equipe/atendimento_transferir_responsavel).';

CREATE OR REPLACE FUNCTION public.atendimento_listar_equipe(p_escola_id uuid)
RETURNS TABLE(user_id uuid, nome text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT ue.user_id, coalesce(p.full_name, p.email)
  FROM public.usuarios_escolas ue
  JOIN public.profiles p ON p.id = ue.user_id
  WHERE ue.escola_id = p_escola_id
    AND ue.ativo
    AND ue.atendente_atendimento
  ORDER BY 2;
$$;
REVOKE ALL ON FUNCTION public.atendimento_listar_equipe(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.atendimento_listar_equipe(uuid) TO authenticated;

COMMENT ON FUNCTION public.atendimento_listar_equipe(uuid) IS
  'Lista quem pode ser candidato a "transferir atendimento para" nessa escola: ativo +
  atendente_atendimento=true. Esse flag é decidido manualmente em Configurações > Usuários,
  independente de outras permissões (correção de um bug em que a checagem antiga olhava pra quem
  chamava a função, não pra cada candidato — listava todo mundo ativo na escola).';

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
      WHERE ue.escola_id = v_escola AND ue.user_id = p_novo_id AND ue.ativo AND ue.atendente_atendimento;
    IF v_nome_novo IS NULL THEN
      RAISE EXCEPTION 'Essa pessoa não está marcada como atendente do Atendimento nessa escola.';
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
