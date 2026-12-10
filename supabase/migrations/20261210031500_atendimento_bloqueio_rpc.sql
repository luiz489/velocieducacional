-- atendimento_mensagens só tem policy de SELECT (todo INSERT/UPDATE hoje passa por Edge Function com
-- service role) — bloquear/desbloquear precisa registrar um evento na timeline, então também vira uma
-- função SECURITY DEFINER, igual atendimento_transferir_responsavel, em vez de insert direto do client.
CREATE OR REPLACE FUNCTION public.atendimento_alternar_bloqueio(p_conversa_id uuid, p_bloquear boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_escola uuid;
  v_nome_meu text;
BEGIN
  SELECT escola_id INTO v_escola FROM public.atendimento_conversas WHERE id = p_conversa_id;
  IF v_escola IS NULL THEN
    RAISE EXCEPTION 'Conversa não encontrada.';
  END IF;
  IF NOT public.usuario_tem_permissao(v_escola, 'comunicacao', 'editar') THEN
    RAISE EXCEPTION 'Sem permissão sobre essa conversa.';
  END IF;
  SELECT full_name INTO v_nome_meu FROM public.profiles WHERE id = auth.uid();

  IF p_bloquear THEN
    UPDATE public.atendimento_conversas
       SET bloqueado = true, bloqueado_em = now(), modo = 'humano'
     WHERE id = p_conversa_id;
  ELSE
    UPDATE public.atendimento_conversas SET bloqueado = false, bloqueado_em = NULL WHERE id = p_conversa_id;
  END IF;

  INSERT INTO public.atendimento_mensagens (conversa_id, remetente, autor_id, conteudo, evento)
  VALUES (
    p_conversa_id, 'humano', auth.uid(),
    CASE WHEN p_bloquear THEN 'Contato bloqueado' ELSE 'Contato desbloqueado' END
      || coalesce(' por ' || v_nome_meu, '') || '.',
    true
  );
END;
$$;
REVOKE ALL ON FUNCTION public.atendimento_alternar_bloqueio(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.atendimento_alternar_bloqueio(uuid, boolean) TO authenticated;
