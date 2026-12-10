-- O menu lateral e a proteção de rota (RotaProtegida) decidem o que mostrar chamando
-- minhas_permissoes(), não usuario_tem_permissao(). Quando criei as permissões extras por
-- usuário, só atualizei usuario_tem_permissao() (usada pelas policies de RLS) - esqueci dessa
-- função, que ainda só olhava papel_permissoes. Resultado: a permissão extra realmente é
-- concedida (a tela abre se a pessoa entrar direto pela URL, e os dados aparecem), mas o item
-- some do menu porque minhas_permissoes() não contava a extra.

CREATE OR REPLACE FUNCTION public.minhas_permissoes(p_escola_id uuid)
 RETURNS TABLE(modulo_codigo text, acao text)
 LANGUAGE sql STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT DISTINCT m.codigo, p.acao
  FROM public.usuarios_escolas ue
  JOIN public.papel_permissoes pp ON pp.papel_id = ue.papel_id
  JOIN public.permissoes p ON p.id = pp.permissao_id
  JOIN public.modulos_sistema m ON m.id = p.modulo_id
  WHERE ue.user_id = auth.uid()
    AND ue.escola_id = p_escola_id
    AND ue.ativo = true
  UNION
  SELECT DISTINCT m.codigo, p.acao
  FROM public.usuarios_escolas ue
  JOIN public.usuario_permissoes_extra upe ON upe.usuario_escola_id = ue.id
  JOIN public.permissoes p ON p.id = upe.permissao_id
  JOIN public.modulos_sistema m ON m.id = p.modulo_id
  WHERE ue.user_id = auth.uid()
    AND ue.escola_id = p_escola_id
    AND ue.ativo = true;
$function$;
