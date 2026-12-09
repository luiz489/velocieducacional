import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

// Chamado pelo frontend quando um operador humano responde uma conversa do Atendimento. Grava a
// mensagem (a permissão é validada pela identidade de quem chama, via RLS) e dispara o envio real
// pelo WhatsApp reaproveitando o mesmo webhook/segredo que os Avisos já usam pra falar com o n8n.
//
// verify_jwt = true (default): só usuário logado chama.

const N8N_URL = Deno.env.get("WHATSAPP_N8N_EDU_URL") ?? "https://n8n.velociprime.com.br/webhook/whatsapp-avisos-edu";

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
  if (!conversaId || !texto) return json({ ok: false, erro: "conversa_id e texto são obrigatórios." }, 400);

  // Grava com o JWT de quem chama: a policy de SELECT em atendimento_conversas resolve a permissão
  // sozinha (precisa "comunicacao":"visualizar" na escola da conversa).
  const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: conversa, error: errConversa } = await caller
    .from("atendimento_conversas").select("id, escola_id, telefone").eq("id", conversaId).maybeSingle();
  if (errConversa || !conversa) return json({ ok: false, erro: "Conversa não encontrada ou sem permissão." }, 404);

  const db = admin();
  const { data: cfg } = await db.from("escolas_whatsapp_avisos").select("sessao").eq("escola_id", conversa.escola_id).eq("ativo", true).maybeSingle();
  if (!cfg) return json({ ok: false, erro: "O WhatsApp não está mais conectado para esta escola." }, 400);

  const { error: errMsg } = await db.from("atendimento_mensagens").insert({ conversa_id: conversa.id, remetente: "humano", conteudo: texto });
  if (errMsg) return json({ ok: false, erro: "Falha ao gravar a mensagem." }, 500);
  await db.from("atendimento_conversas").update({ ultima_mensagem_em: new Date().toISOString() }).eq("id", conversa.id);

  try {
    const segredo = await segredoN8n(db);
    if (!segredo) throw new Error("Segredo da automação não configurado.");
    const resp = await fetch(N8N_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-automacao-secret": segredo },
      body: JSON.stringify({ acao: "enviar_atendimento", sessao: cfg.sessao, telefone: conversa.telefone, mensagem: texto }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!resp.ok) throw new Error(`n8n respondeu ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
  } catch (e) {
    // A mensagem já ficou registrada (aparece na tela); o erro aqui é só do envio real pelo WhatsApp.
    return json({ ok: false, erro: "Mensagem registrada, mas não consegui enviar pelo WhatsApp: " + (e instanceof Error ? e.message : String(e)) }, 502);
  }

  return json({ ok: true });
});
