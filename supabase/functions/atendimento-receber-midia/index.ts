import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

// Chamado pelo n8n como 2ª fase do recebimento de mídia: atendimento-receber-mensagem já gravou a
// linha (com midia_tipo/midia_mime/midia_nome, mas sem midia_path) na hora em que a mensagem chegou;
// este aqui baixa o arquivo de verdade da WAHA (o n8n já fez esse download, manda o conteúdo em
// base64) e sobe pro bucket atendimento-midia, ligando a mídia na mensagem que já estava na tela.
//
// verify_jwt = false: quem chama é o n8n — autenticação por segredo compartilhado, igual às outras
// Edge Functions chamadas por automação.

const LIMITE_BYTES = 16 * 1024 * 1024; // mesmo limite do bucket (= limite do próprio WhatsApp).

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-automacao-secret" };
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

function nomeSeguro(nome: string): string {
  const limpo = nome.normalize("NFKD").replace(/[^\w.\-]/g, "_").slice(-100);
  return limpo || "arquivo";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  const { data: segredoEsperado } = await db.rpc("email_n8n_segredo");
  if (!segredoEsperado || req.headers.get("x-automacao-secret") !== segredoEsperado) {
    return json({ ok: false, erro: "Não autorizado." }, 401);
  }

  let corpo: Record<string, unknown> = {};
  try { corpo = await req.json(); } catch { /* sem corpo */ }
  const mensagemId = String(corpo.mensagem_id ?? "").trim();
  const base64 = String(corpo.conteudo_base64 ?? "").trim();
  const mime = String(corpo.mime ?? "application/octet-stream").trim();
  const nome = corpo.nome ? nomeSeguro(String(corpo.nome)) : "arquivo";
  if (!mensagemId || !base64) return json({ ok: false, erro: "mensagem_id e conteudo_base64 são obrigatórios." }, 400);

  const { data: mensagem, error: errMsg } = await db.from("atendimento_mensagens")
    .select("id, conversa_id, midia_path").eq("id", mensagemId).maybeSingle();
  if (errMsg || !mensagem) return json({ ok: false, erro: "Mensagem não encontrada." }, 404);
  if (mensagem.midia_path) return json({ ok: true }); // já processada (retry do n8n) — idempotente.

  const { data: conversa, error: errConversa } = await db.from("atendimento_conversas")
    .select("escola_id").eq("id", mensagem.conversa_id).maybeSingle();
  if (errConversa || !conversa) return json({ ok: false, erro: "Conversa não encontrada." }, 404);

  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  } catch {
    return json({ ok: false, erro: "conteudo_base64 inválido." }, 400);
  }
  if (bytes.byteLength > LIMITE_BYTES) return json({ ok: false, erro: "Arquivo maior que 16MB." }, 400);

  const path = `${conversa.escola_id}/${mensagem.conversa_id}/${Date.now()}-${nome}`;
  const { error: errUpload } = await db.storage.from("atendimento-midia").upload(path, bytes, { contentType: mime });
  if (errUpload) return json({ ok: false, erro: "Falha ao gravar o arquivo: " + errUpload.message }, 500);

  const { error: errUpdate } = await db.from("atendimento_mensagens").update({ midia_path: path }).eq("id", mensagemId);
  if (errUpdate) return json({ ok: false, erro: "Arquivo gravado, mas falhou ao ligar na mensagem: " + errUpdate.message }, 500);

  return json({ ok: true });
});
