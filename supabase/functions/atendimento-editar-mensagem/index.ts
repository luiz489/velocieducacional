import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

// Chamado pelo frontend pra editar de verdade, no WhatsApp, uma mensagem que o próprio operador
// mandou pela tela do Atendimento (WAHA PUT /api/{session}/chats/{chatId}/messages/{messageId}).
// Só a pessoa que mandou pode editar, só mensagem de texto puro (sem mídia/evento), só enquanto o
// WhatsApp ainda permite editar (~15 min) e com um intervalo mínimo entre edições seguidas — ver as
// validações abaixo, cada uma com o motivo ao lado.
//
// verify_jwt = false (deploy manual): a verificação é feita aqui dentro, no header Authorization —
// religar o verify_jwt na plataforma quebraria outras funções do Atendimento que o MCP redeploya.

const N8N_URL = Deno.env.get("ATENDIMENTO_N8N_EDITAR_URL") ?? "https://n8n.velociprime.com.br/webhook/whatsapp-atendimento-edu-editar";

const JANELA_EDICAO_MS = 14 * 60 * 1000; // WhatsApp corta em 15 min; 14 dá margem de latência.
const COOLDOWN_MS = 60 * 1000; // editar a mesma mensagem 2x muito rápido pode "confirmar" no WAHA sem aplicar no WhatsApp.

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const admin = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function segredoN8n(db: SupabaseClient): Promise<string | null> {
  const { data } = await db.rpc("email_n8n_segredo");
  return (data as string | null) ?? null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ ok: false, erro: "Não autenticado." }, 401);

  let corpo: Record<string, unknown> = {};
  try { corpo = await req.json(); } catch { /* sem corpo */ }
  const mensagemId = String(corpo.mensagem_id ?? "").trim();
  const texto = String(corpo.texto ?? "").trim();
  if (!mensagemId || !texto) return json({ ok: false, erro: "mensagem_id e texto são obrigatórios." }, 400);

  // Lê com o JWT de quem chama: a policy de SELECT em atendimento_mensagens resolve a permissão de
  // visibilidade sozinha (precisa "comunicacao":"visualizar" na escola da conversa).
  const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: usuario } = await caller.auth.getUser();
  if (!usuario?.user) return json({ ok: false, erro: "Não autenticado." }, 401);

  const { data: mensagem, error: errMsg } = await caller
    .from("atendimento_mensagens")
    .select("id, conversa_id, remetente, autor_id, evento, wa_message_id, editado_em, created_at")
    .eq("id", mensagemId).maybeSingle();
  if (errMsg || !mensagem) return json({ ok: false, erro: "Mensagem não encontrada ou sem permissão." }, 404);

  if (mensagem.remetente !== "humano" || mensagem.evento) {
    return json({ ok: false, erro: "Essa mensagem não pode ser editada." }, 400);
  }
  if (mensagem.autor_id !== usuario.user.id) {
    return json({ ok: false, erro: "Só quem enviou pode editar essa mensagem." }, 403);
  }
  if (!mensagem.wa_message_id) {
    return json({ ok: false, erro: "Essa mensagem é antiga demais (de antes dessa função existir) e não pode ser editada." }, 400);
  }
  if (Date.now() - new Date(mensagem.created_at).getTime() >= JANELA_EDICAO_MS) {
    return json({ ok: false, erro: "Essa mensagem já passou do tempo limite de edição do WhatsApp (15 minutos)." }, 400);
  }
  if (mensagem.editado_em && Date.now() - new Date(mensagem.editado_em).getTime() < COOLDOWN_MS) {
    return json({ ok: false, erro: "Aguarde um pouco antes de editar essa mensagem de novo." }, 429);
  }

  const db = admin();
  const { data: conversa } = await db.from("atendimento_conversas").select("escola_id, telefone").eq("id", mensagem.conversa_id).maybeSingle();
  if (!conversa) return json({ ok: false, erro: "Conversa não encontrada." }, 404);
  const { data: cfg } = await db.from("escolas_whatsapp_avisos").select("sessao").eq("escola_id", conversa.escola_id).eq("ativo", true).maybeSingle();
  if (!cfg) return json({ ok: false, erro: "O WhatsApp não está mais conectado para esta escola." }, 400);

  try {
    const segredo = await segredoN8n(db);
    if (!segredo) throw new Error("Segredo da automação não configurado.");
    const resp = await fetch(N8N_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-automacao-secret": segredo },
      body: JSON.stringify({ sessao: cfg.sessao, chat_id: conversa.telefone, message_id: mensagem.wa_message_id, texto }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!resp.ok) throw new Error(`n8n respondeu ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
  } catch (e) {
    return json({ ok: false, erro: "Não consegui editar a mensagem no WhatsApp: " + (e instanceof Error ? e.message : String(e)) }, 502);
  }

  await db.from("atendimento_mensagens").update({ conteudo: texto, editado_em: new Date().toISOString() }).eq("id", mensagem.id);
  return json({ ok: true });
});
