import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

// Liga/desliga o Atendimento por IA pra uma escola, reaproveitando a mesma sessão WAHA já conectada
// pros Avisos. Ao ATIVAR pela primeira vez, configura o webhook de entrada na sessão (via um workflow
// dedicado no n8n) — isso reinicia a sessão por alguns segundos na WAHA (comportamento da própria
// WAHA ao mudar config, não é um bug nosso).
//
// verify_jwt = true (default): a permissão na escola é conferida via usuario_tem_permissao.

const N8N_CONFIGURAR_URL = Deno.env.get("ATENDIMENTO_N8N_CONFIGURAR_URL") ?? "https://n8n.velociprime.com.br/webhook/whatsapp-atendimento-edu-configurar";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const admin = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function temPermissao(req: Request, escolaId: string, acao: "visualizar" | "editar"): Promise<boolean> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return false;
  const caller = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data, error } = await caller.rpc("usuario_tem_permissao", { p_escola_id: escolaId, p_modulo_codigo: "comunicacao", p_acao: acao });
  return !error && data === true;
}

async function segredoN8n(db: SupabaseClient): Promise<string | null> {
  const { data } = await db.rpc("email_n8n_segredo");
  return (data as string | null) ?? null;
}

// Mesma regra de public.familia_normalizar_telefone: só "55"+DDD+número (10/11 dígitos locais, ou já
// com o 55 na frente). Usada tanto aqui (salvar) quanto no atendimento-receber-mensagem (comparar).
function normalizarTelefone(p: string): string | null {
  const d = p.replace(/\D/g, "");
  if (d.length === 10 || d.length === 11) return "55" + d;
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) return d;
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const db = admin();

  let corpo: Record<string, unknown> = {};
  try { corpo = await req.json(); } catch { /* sem corpo */ }
  const acao = String(corpo.acao ?? "");
  const escolaId = corpo.escola_id as string | undefined;
  if (!escolaId) return json({ ok: false, erro: "escola_id é obrigatório." }, 400);

  try {
    const { data: cfg } = await db.from("escolas_whatsapp_avisos")
      .select("sessao, atendimento_ativo, instrucoes_extras, atendimento_numero_teste").eq("escola_id", escolaId).eq("ativo", true).maybeSingle();

    if (acao === "status") {
      if (!(await temPermissao(req, escolaId, "visualizar"))) return json({ ok: false, erro: "Sem permissão." }, 403);
      if (!cfg) return json({ ok: true, habilitado: false, atendimento_ativo: false, instrucoes_extras: null, numero_teste: null });
      return json({
        ok: true, habilitado: true, atendimento_ativo: cfg.atendimento_ativo,
        instrucoes_extras: cfg.instrucoes_extras, numero_teste: cfg.atendimento_numero_teste,
      });
    }

    if (acao === "salvar_instrucoes") {
      if (!(await temPermissao(req, escolaId, "editar"))) return json({ ok: false, erro: "Sem permissão." }, 403);
      if (!cfg) return json({ ok: false, erro: "O WhatsApp ainda não está liberado para esta escola." }, 400);
      const instrucoes = String(corpo.instrucoes_extras ?? "").trim() || null;
      const { error } = await db.from("escolas_whatsapp_avisos").update({ instrucoes_extras: instrucoes }).eq("escola_id", escolaId);
      if (error) return json({ ok: false, erro: "Falha ao salvar as instruções." }, 500);
      return json({ ok: true });
    }

    if (acao === "salvar_numero_teste") {
      if (!(await temPermissao(req, escolaId, "editar"))) return json({ ok: false, erro: "Sem permissão." }, 403);
      if (!cfg) return json({ ok: false, erro: "O WhatsApp ainda não está liberado para esta escola." }, 400);
      const bruto = String(corpo.numero_teste ?? "").trim();
      let normalizado: string | null = null;
      if (bruto) {
        // Chat id "crú" (ex.: 38182376742955@lid, copiado do inbox) entra como está; telefone normal
        // (ex.: (17) 99233-7474) é normalizado pro mesmo formato usado na comparação.
        normalizado = bruto.includes("@") ? bruto.toLowerCase() : normalizarTelefone(bruto);
        if (!normalizado) return json({ ok: false, erro: "Número inválido. Use DDD + número, ex.: (17) 99233-7474, ou cole o chat id (ex.: 38182376742955@lid)." }, 400);
      }
      const { error } = await db.from("escolas_whatsapp_avisos").update({ atendimento_numero_teste: normalizado }).eq("escola_id", escolaId);
      if (error) return json({ ok: false, erro: "Falha ao salvar o número de teste." }, 500);
      return json({ ok: true, numero_teste: normalizado });
    }

    if (acao === "ativar" || acao === "desativar") {
      if (!(await temPermissao(req, escolaId, "editar"))) return json({ ok: false, erro: "Sem permissão." }, 403);
      if (!cfg) return json({ ok: false, erro: "O WhatsApp ainda não está conectado para esta escola. Conecte em Avisos por WhatsApp primeiro." }, 400);

      if (acao === "ativar") {
        const segredo = await segredoN8n(db);
        if (!segredo) throw new Error("Segredo da automação não configurado.");
        const resp = await fetch(N8N_CONFIGURAR_URL, {
          method: "POST",
          headers: { "content-type": "application/json", "x-automacao-secret": segredo },
          body: JSON.stringify({ sessao: cfg.sessao }),
          signal: AbortSignal.timeout(20_000),
        });
        if (!resp.ok) throw new Error(`Não foi possível configurar o WhatsApp (n8n respondeu ${resp.status}).`);
      }

      const { error } = await db.from("escolas_whatsapp_avisos").update({ atendimento_ativo: acao === "ativar" }).eq("escola_id", escolaId);
      if (error) return json({ ok: false, erro: "Falha ao salvar." }, 500);
      return json({ ok: true, atendimento_ativo: acao === "ativar" });
    }

    return json({ ok: false, erro: "Ação desconhecida." }, 400);
  } catch (e) {
    return json({ ok: false, erro: e instanceof Error ? e.message.slice(0, 300) : String(e) }, 500);
  }
});
