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

export type MidiaTipo = "imagem" | "audio" | "video" | "arquivo";

export const MIDIA_TIPO_POR_MIME = (mime: string): MidiaTipo =>
  mime.startsWith("image/") ? "imagem" : mime.startsWith("audio/") ? "audio" : mime.startsWith("video/") ? "video" : "arquivo";

export const MIDIA_MIME_ACEITOS = [
  "image/jpeg", "image/png", "image/webp", "image/gif",
  "audio/ogg", "audio/mpeg", "audio/mp4", "audio/webm", "audio/wav",
  "video/mp4", "video/webm", "video/quicktime",
  "application/pdf", "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
].join(",");

export const MIDIA_LIMITE_BYTES = 16 * 1024 * 1024;

/** Sobe o arquivo direto pro bucket atendimento-midia (RLS do bucket valida a permissão) e devolve o
 * path pra usar em enviarMensagemAtendimento. */
export async function subirMidiaAtendimento(escolaId: string, conversaId: string, arquivo: File): Promise<{ path: string; tipo: MidiaTipo; mime: string; nome: string }> {
  const nomeSeguro = arquivo.name.normalize("NFKD").replace(/[^\w.-]/g, "_").slice(-100) || "arquivo";
  const path = `${escolaId}/${conversaId}/${Date.now()}-${nomeSeguro}`;
  const { error } = await supabase.storage.from("atendimento-midia").upload(path, arquivo, { contentType: arquivo.type });
  if (error) throw new Error(error.message);
  return { path, tipo: MIDIA_TIPO_POR_MIME(arquivo.type), mime: arquivo.type, nome: arquivo.name };
}

/** Chama a Edge Function "atendimento-enviar-mensagem" (resposta humana numa conversa, com ou sem mídia). */
export async function enviarMensagemAtendimento(
  conversaId: string, texto: string, midia?: { path: string; tipo: MidiaTipo; mime: string; nome: string },
): Promise<void> {
  const { data, error } = await supabase.functions.invoke("atendimento-enviar-mensagem", { body: { conversa_id: conversaId, texto, midia } });
  if (error) {
    const corpo = await (error as { context?: Response }).context?.json?.().catch(() => null);
    throw new Error(corpo?.erro ?? error.message);
  }
  if (data && data.ok === false) throw new Error(data.erro ?? "Falha ao enviar a mensagem.");
}

/** URL assinada (1h) pra exibir uma mídia recebida/enviada — o bucket é privado. */
export async function urlMidiaAtendimento(path: string): Promise<string | null> {
  const { data } = await supabase.storage.from("atendimento-midia").createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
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

/** Lista quem está marcado como atendente (usuarios_escolas.atendente_atendimento) na escola, pra "transferir atendimento para" (RPC atendimento_listar_equipe). */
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
  midia_path: string | null;
  midia_tipo: MidiaTipo | null;
  midia_mime: string | null;
  midia_nome: string | null;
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
