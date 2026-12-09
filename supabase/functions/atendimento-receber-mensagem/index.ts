import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Chamado pelo n8n a cada mensagem que chega no WhatsApp de uma escola com Atendimento ativo.
// Identifica a escola pela sessão WAHA (reaproveita escolas_whatsapp_avisos, a mesma usada pelos
// Avisos), grava a mensagem do contato e devolve o "modo" atual da conversa (ia|humano) + um
// histórico curto, pro n8n decidir se chama a IA.
//
// verify_jwt = false: quem chama é o n8n, sem usuário logado — autenticação por segredo
// compartilhado (o mesmo da automação de e-mail/avisos), header x-automacao-secret.

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-automacao-secret" };
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

// deno-lint-ignore no-explicit-any
type Linha = Record<string, any>;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  const { data: segredoEsperado } = await db.rpc("email_n8n_segredo");
  if (!segredoEsperado || req.headers.get("x-automacao-secret") !== segredoEsperado) {
    return json({ ok: false, erro: "Não autorizado." }, 401);
  }

  let corpo: Linha = {};
  try { corpo = await req.json(); } catch { /* sem corpo */ }
  const sessao = String(corpo.sessao ?? "").trim();
  const telefone = String(corpo.telefone ?? "").trim();
  const texto = String(corpo.texto ?? "").trim();
  const nomeContato = corpo.nome_contato ? String(corpo.nome_contato).slice(0, 200) : null;
  if (!sessao || !telefone || !texto) {
    return json({ ok: false, erro: "sessao, telefone e texto são obrigatórios." }, 400);
  }

  const { data: cfg } = await db.from("escolas_whatsapp_avisos")
    .select("escola_id, atendimento_ativo, instrucoes_extras")
    .eq("sessao", sessao).eq("ativo", true).maybeSingle();
  if (!cfg || !cfg.atendimento_ativo) {
    // Sessão desconhecida ou Atendimento não ligado para essa escola: não responde nada automático.
    return json({ ok: true, responder: false });
  }

  const { data: conversa, error: errConversa } = await db.from("atendimento_conversas")
    .upsert(
      { escola_id: cfg.escola_id, telefone, contato_nome: nomeContato, ultima_mensagem_em: new Date().toISOString() },
      { onConflict: "escola_id,telefone" }
    )
    .select("id, modo")
    .single();
  if (errConversa || !conversa) {
    return json({ ok: false, erro: errConversa?.message ?? "Falha ao gravar a conversa." }, 500);
  }

  // Se o contato já tinha nome e agora não veio, não apaga o nome conhecido.
  if (nomeContato) {
    await db.from("atendimento_conversas").update({ contato_nome: nomeContato }).eq("id", conversa.id);
  }

  await db.from("atendimento_mensagens").insert({ conversa_id: conversa.id, remetente: "contato", conteudo: texto });

  const { data: historico } = await db.from("atendimento_mensagens")
    .select("remetente, conteudo").eq("conversa_id", conversa.id).order("created_at", { ascending: false }).limit(10);

  return json({
    ok: true,
    responder: conversa.modo === "ia",
    conversa_id: conversa.id,
    escola_id: cfg.escola_id,
    instrucoes_extras: cfg.instrucoes_extras ?? null,
    historico: (historico ?? []).reverse(),
  });
});
