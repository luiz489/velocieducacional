-- WAHA expõe telefone cru como chat id (pode ser @lid, um identificador interno sem relação com o
-- número real — achado em 09/12/2026 ao investigar reclamação de "número estranho aparecendo"). A API
-- do WAHA (GET /api/contacts?session=X&contactId=<lid>) resolve pro id real (@c.us) na maioria dos
-- casos — testado com vários contatos reais da DM Núcleo, resolveu todos. telefone_exibicao guarda esse
-- id resolvido (nullable, best-effort), SEM substituir telefone (que continua sendo o chat id usado pra
-- enviar/casar mensagens) — puramente pra exibição mais legível na tela.
ALTER TABLE public.atendimento_conversas
  ADD COLUMN IF NOT EXISTS telefone_exibicao text;

COMMENT ON COLUMN public.atendimento_conversas.telefone_exibicao IS
  'Número real resolvido via API do WAHA quando telefone é um chat id @lid (sem relação com o número de
  verdade). Nulo quando não resolvido ainda ou quando telefone já é um @c.us normal. Só pra exibição.';
