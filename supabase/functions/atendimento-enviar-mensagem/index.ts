import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

// Chamado pelo frontend quando um operador humano responde uma conversa do Atendimento. Grava a
// mensagem (a permissão é validada pela identidade de quem chama, via RLS) e dispara o envio real
// pelo WhatsApp por um workflow PRÓPRIO no n8n (dedicado, não mexe no workflow de Avisos). O workflow
// devolve o id da mensagem no WhatsApp (campo "id" da resposta do WAHA em /api/sendText) — guardado em
// wa_message_id, é o que permite editar essa mensagem depois (ver atendimento-editar-mensagem).
//
// verify_jwt = false (deploy manual): a verificação é feita aqui dentro, no header Authorization —
// religar o verify_jwt na plataforma quebraria outras funções do Atendimento que o MCP redeploya.

const N8N_URL = Deno.env.get("ATENDIMENTO_N8N_ENVIAR_URL") ?? "https://n8n.velociprime.com.br/webhook/whatsapp-atendimento-edu-enviar";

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
  const conversaId = String(corpo.conversa_id ?? "").trim();
  const texto = String(corpo.texto ?? "").trim();
  // Mídia: o cliente já subiu o arquivo pro bucket atendimento-midia antes de chamar esta função —
  // aqui só recebe o caminho + metadados, nunca os bytes.
  const midiaCorpo = corpo.midia as { path?: string; tipo?: string; mime?: string; nome?: string } | undefined;
  const midiaPath = midiaCorpo?.path ? String(midiaCorpo.path).trim() : null;
  const midiaTipo = midiaCorpo?.tipo ? String(midiaCorpo.tipo).trim() : null;
  const midiaMime = midiaCorpo?.mime ? String(midiaCorpo.mime).trim() : null;
  const midiaNome = midiaCorpo?.nome ? String(midiaCorpo.nome).slice(0, 200) : null;
  if (!conversaId || (!texto && !midiaPath)) return json({ ok: false, erro: "conversa_id e (texto ou midia) são obrigatórios." }, 400);

  // Grava com o JWT de quem chama: a policy de SELECT em atendimento_conversas resolve a permissão
  // sozinha (precisa "comunicacao":"visualizar" na escola da conversa).
  const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: usuario } = await caller.auth.getUser();
  if (!usuario?.user) return json({ ok: false, erro: "Não autenticado." }, 401);

  const { data: conversa, error: errConversa } = await caller
    .from("atendimento_conversas").select("id, escola_id, telefone").eq("id", conversaId).maybeSingle();
  if (errConversa || !conversa) return json({ ok: false, erro: "Conversa não encontrada ou sem permissão." }, 404);

  // Ver a conversa só exige "visualizar"; responder por ela exige "editar".
  const { data: podeEnviar, error: errPerm } = await caller.rpc("usuario_tem_permissao", {
    p_escola_id: conversa.escola_id, p_modulo_codigo: "comunicacao", p_acao: "editar",
  });
  if (errPerm || podeEnviar !== true) return json({ ok: false, erro: "Você não tem permissão para responder conversas desta escola." }, 403);

  // O link do arquivo é assinado com a chave de serviço: só aceita arquivo da pasta da própria escola.
  if (midiaPath && (!midiaPath.startsWith(`${conversa.escola_id}/`) || midiaPath.includes(".."))) {
    return json({ ok: false, erro: "Arquivo inválido para esta conversa." }, 400);
  }

  const db = admin();
  const { data: cfg } = await db.from("escolas_whatsapp_avisos").select("sessao").eq("escola_id", conversa.escola_id).eq("ativo", true).maybeSingle();
  if (!cfg) return json({ ok: false, erro: "O WhatsApp não está mais conectado para esta escola." }, 400);

  // ultima_mensagem_em/ultima_mensagem_previa são mantidos pela trigger atendimento_tocar_conversa.
  const { data: mensagem, error: errMsg } = await db
    .from("atendimento_mensagens")
    .insert({
      conversa_id: conversa.id, remetente: "humano", autor_id: usuario.user.id, conteudo: texto,
      midia_path: midiaPath, midia_tipo: midiaTipo, midia_mime: midiaMime, midia_nome: midiaNome,
    })
    .select("id").single();
  if (errMsg || !mensagem) return json({ ok: false, erro: "Falha ao gravar a mensagem." }, 500);

  // Mídia: assina uma URL temporária (1h) pro n8n passar direto pra WAHA — service role ignora a RLS
  // do bucket, não precisa de permissão extra aqui.
  let midiaUrl: string | null = null;
  if (midiaPath) {
    const { data: assinada } = await db.storage.from("atendimento-midia").createSignedUrl(midiaPath, 3600);
    midiaUrl = assinada?.signedUrl ?? null;
    if (!midiaUrl) return json({ ok: false, erro: "Mensagem registrada, mas não consegui gerar o link da mídia." }, 502);
  }

  try {
    const segredo = await segredoN8n(db);
    if (!segredo) throw new Error("Segredo da automação não configurado.");
    const resp = await fetch(N8N_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-automacao-secret": segredo },
      body: JSON.stringify({
        sessao: cfg.sessao, telefone: conversa.telefone, mensagem: texto,
        midia: midiaPath ? { tipo: midiaTipo, mime: midiaMime, nome: midiaNome, url: midiaUrl } : undefined,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!resp.ok) throw new Error(`n8n respondeu ${resp.status}: ${(await resp.text()).slice(0, 200)}`);

    // O campo wa_message_id é opcional na resposta: se o workflow do n8n ainda não devolve (ou falhar
    // em obter), a mensagem já foi enviada normalmente — só fica sem poder ser editada depois.
    const waMessageId = (await resp.json().catch(() => null))?.wa_message_id;
    if (typeof waMessageId === "string" && waMessageId) {
      await db.from("atendimento_mensagens").update({ wa_message_id: waMessageId }).eq("id", mensagem.id);
    }
  } catch (e) {
    // A mensagem já ficou registrada (aparece na tela); o erro aqui é só do envio real pelo WhatsApp.
    return json({ ok: false, erro: "Mensagem registrada, mas não consegui enviar pelo WhatsApp: " + (e instanceof Error ? e.message : String(e)) }, 502);
  }

  return json({ ok: true });
});
