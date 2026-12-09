import { supabase } from "@/integrations/supabase/client";

/** Chama a Edge Function "atendimento-configurar" (status / ativar / desativar / salvar_instrucoes). */
export async function chamarAtendimentoConfigurar<T = any>(
  acao: string,
  extra: Record<string, unknown> = {},
  escolaId?: string | null,
): Promise<T> {
  const { data, error } = await supabase.functions.invoke("atendimento-configurar", { body: { acao, escola_id: escolaId, ...extra } });
  if (error) {
    const corpo = await (error as { context?: Response }).context?.json?.().catch(() => null);
    throw new Error(corpo?.erro ?? error.message);
  }
  if (data && data.ok === false) throw new Error(data.erro ?? "Falha na operação.");
  return data as T;
}

/** Chama a Edge Function "atendimento-enviar-mensagem" (resposta humana numa conversa). */
export async function enviarMensagemAtendimento(conversaId: string, texto: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke("atendimento-enviar-mensagem", { body: { conversa_id: conversaId, texto } });
  if (error) {
    const corpo = await (error as { context?: Response }).context?.json?.().catch(() => null);
    throw new Error(corpo?.erro ?? error.message);
  }
  if (data && data.ok === false) throw new Error(data.erro ?? "Falha ao enviar a mensagem.");
}

export type AtendimentoConversa = {
  id: string;
  escola_id: string;
  telefone: string;
  telefone_exibicao: string | null;
  contato_nome: string | null;
  modo: "ia" | "humano";
  status: "aberta" | "arquivada";
  unidade_confirmada: boolean;
  responsavel_id: string | null;
  responsavel_nome: string | null;
  ultima_mensagem_em: string;
  ultima_mensagem_previa: string | null;
  lido_em: string | null;
  created_at: string;
};

export type AtendimentoRespostaRapida = {
  id: string;
  escola_id: string;
  categoria: string;
  titulo: string;
  texto: string;
  ordem: number;
};

export type AtendimentoMensagem = {
  id: string;
  conversa_id: string;
  remetente: "contato" | "ia" | "humano";
  conteudo: string;
  anexo_url: string | null;
  created_at: string;
};
