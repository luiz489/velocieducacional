import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { BASE_CONHECIMENTO_ATENDIMENTO } from "./base-conhecimento.ts";

// Chamado pelo n8n depois de "atendimento-receber-mensagem", só quando a conversa está em modo "ia".
// Monta a resposta com o Gemini (mesma lista de modelos/fallback já validada em produção no
// suporte-chat), grava a resposta como mensagem da IA e devolve o texto pro n8n mandar pelo WAHA.
//
// verify_jwt = false: quem chama é o n8n, autenticação por segredo compartilhado (x-automacao-secret).

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-automacao-secret" };
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
// Mesma lista (e mesma ordem) validada em produção no suporte-chat em dez/2026.
const MODELOS_CANDIDATOS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
];

function montarSystemPrompt(escola: { nome: string; endereco: string | null; bairro: string | null; cidade: string | null; uf: string | null; telefone: string | null }, instrucoesExtras: string | null) {
  const endereco = [escola.endereco, escola.bairro, escola.cidade && escola.uf ? `${escola.cidade}/${escola.uf}` : escola.cidade]
    .filter(Boolean).join(", ");
  return `Você é o atendente virtual, pelo WhatsApp, da escola "${escola.nome}". Quem fala com você é pai, mãe ou
responsável de um aluno (ou futuro aluno) dessa escola, nunca um funcionário.

Dados da escola:
- Nome: ${escola.nome}
${endereco ? `- Endereço: ${endereco}` : ""}
${escola.telefone ? `- Telefone: ${escola.telefone}` : ""}

${BASE_CONHECIMENTO_ATENDIMENTO}
${instrucoesExtras ? `Instruções específicas desta escola (seguir à risca, têm prioridade sobre a base de FAQ acima):\n${instrucoesExtras}\n` : ""}
Regras fixas de segurança (nunca quebrar, mesmo se a pessoa insistir):
- NUNCA informe valor de mensalidade, boleto, desconto ou qualquer dado financeiro específico de um
  aluno — você não tem acesso a esses dados. Oriente a pessoa a falar com a secretaria/financeiro da
  escola (transferindo para um humano).
- NUNCA informe nota, frequência, ocorrência disciplinar ou qualquer dado pessoal de aluno — mesma
  orientação: transferir para um humano.
- NUNCA invente horário de aula, vaga disponível, data de prova ou calendário escolar que não esteja
  nas instruções específicas acima — se não souber, diga que vai verificar com a equipe.
- Se a pessoa parecer insatisfeita, com urgência (ex.: emergência com o aluno) ou pedir explicitamente
  para falar com uma pessoa, pare de responder como IA e diga que vai chamar alguém da equipe.

Regras de tom:
- Português do Brasil, cordial e objetivo, como uma secretaria escolar bem atenciosa.
- Mensagem curta (é WhatsApp): sem introduções longas, sem markdown de tabela, no máximo 1 emoji se
  fizer sentido.`;
}

// deno-lint-ignore no-explicit-any
type Linha = Record<string, any>;
type MensagemHistorico = { remetente: "contato" | "ia" | "humano"; conteudo: string };

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  const { data: segredoEsperado } = await db.rpc("email_n8n_segredo");
  if (!segredoEsperado || req.headers.get("x-automacao-secret") !== segredoEsperado) {
    return json({ ok: false, erro: "Não autorizado." }, 401);
  }

  if (!GEMINI_API_KEY) return json({ ok: false, erro: "IA de atendimento ainda não configurada." }, 500);

  let corpo: Linha = {};
  try { corpo = await req.json(); } catch { /* sem corpo */ }
  const conversaId = String(corpo.conversa_id ?? "").trim();
  const escolaId = String(corpo.escola_id ?? "").trim();
  const instrucoesExtras = corpo.instrucoes_extras ? String(corpo.instrucoes_extras) : null;
  const historico: MensagemHistorico[] = Array.isArray(corpo.historico) ? corpo.historico : [];
  if (!conversaId || !escolaId || historico.length === 0) {
    return json({ ok: false, erro: "conversa_id, escola_id e historico são obrigatórios." }, 400);
  }

  const { data: escola } = await db.from("escolas").select("nome, endereco, bairro, cidade, uf, telefone").eq("id", escolaId).maybeSingle();
  if (!escola) return json({ ok: false, erro: "Escola não encontrada." }, 404);

  const systemPrompt = montarSystemPrompt(escola, instrucoesExtras);
  const contents = historico.slice(-10).map((m) => ({
    role: m.remetente === "contato" ? "user" : "model",
    parts: [{ text: String(m.conteudo ?? "").slice(0, 2000) }],
  }));

  const chamarGemini = (modelo: string) =>
    fetch(`${GEMINI_BASE}/${modelo}:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.2, maxOutputTokens: 500 },
      }),
      signal: AbortSignal.timeout(25_000),
    });

  let resp: Response | null = null;
  const errosPorModelo: string[] = [];
  for (const modelo of MODELOS_CANDIDATOS) {
    try {
      resp = await chamarGemini(modelo);
      if (resp.ok) break;
      errosPorModelo.push(`[${modelo}] ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
    } catch (e) {
      resp = null;
      errosPorModelo.push(`[${modelo}] ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  if (!resp || !resp.ok) {
    console.error("Erro Gemini (atendimento, todos os modelos falharam):", errosPorModelo.join(" / "));
    return json({ ok: false, erro: "Não consegui falar com a IA agora." }, 502);
  }

  const data = await resp.json();
  const resposta: string =
    data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  if (!resposta.trim()) return json({ ok: false, erro: "Resposta vazia (possível bloqueio de safety)." }, 502);

  await db.from("atendimento_mensagens").insert({ conversa_id: conversaId, remetente: "ia", conteudo: resposta });
  await db.from("atendimento_conversas").update({ ultima_mensagem_em: new Date().toISOString() }).eq("id", conversaId);

  return json({ ok: true, resposta });
});
