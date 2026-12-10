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

/** Chama a Edge Function "atendimento-editar-mensagem" (editar mensagem já enviada, de verdade no WhatsApp). */
export async function editarMensagemAtendimento(mensagemId: string, texto: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke("atendimento-editar-mensagem", { body: { mensagem_id: mensagemId, texto } });
  if (error) {
    const corpo = await (error as { context?: Response }).context?.json?.().catch(() => null);
    throw new Error(corpo?.erro ?? error.message);
  }
  if (data && data.ok === false) throw new Error(data.erro ?? "Falha ao editar a mensagem.");
}

/** Lista quem pode ser candidato a "transferir atendimento para" na escola (RPC atendimento_listar_equipe). */
export async function listarEquipeAtendimento(escolaId: string): Promise<{ user_id: string; nome: string }[]> {
  const { data, error } = await supabase.rpc("atendimento_listar_equipe" as any, { p_escola_id: escolaId });
  if (error) throw new Error(error.message);
  return (data ?? []) as { user_id: string; nome: string }[];
}

/** RPC atendimento_transferir_responsavel — novoId null = devolver pra fila (sem responsável). */
export async function transferirAtendimento(conversaId: string, novoId: string | null): Promise<void> {
  const { error } = await supabase.rpc("atendimento_transferir_responsavel" as any, { p_conversa_id: conversaId, p_novo_id: novoId });
  if (error) throw new Error(error.message);
}

/** RPC atendimento_alternar_bloqueio — bloquear/desbloquear contato (grava evento na timeline). */
export async function alternarBloqueioAtendimento(conversaId: string, bloquear: boolean): Promise<void> {
  const { error } = await supabase.rpc("atendimento_alternar_bloqueio" as any, { p_conversa_id: conversaId, p_bloquear: bloquear });
  if (error) throw new Error(error.message);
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
  bloqueado: boolean;
  bloqueado_em: string | null;
  numero: number;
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
  autor_id: string | null;
  conteudo: string;
  anexo_url: string | null;
  evento: boolean;
  wa_message_id: string | null;
  editado_em: string | null;
  created_at: string;
};

export const CORES_ETIQUETA = ["cinza", "vermelho", "laranja", "amarelo", "verde", "azul", "roxo", "rosa"] as const;
export type CorEtiqueta = (typeof CORES_ETIQUETA)[number];

export type AtendimentoEtiqueta = {
  id: string;
  escola_id: string;
  nome: string;
  cor: CorEtiqueta;
};
