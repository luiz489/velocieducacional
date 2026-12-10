import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

// Chamado pelo n8n a cada mensagem que chega no WhatsApp de uma escola com Atendimento ativo.
// Identifica a escola pela sessão WAHA (reaproveita escolas_whatsapp_avisos, a mesma usada pelos
// Avisos), grava a mensagem do contato e devolve o "modo" atual da conversa (ia|humano) + um
// histórico curto, pro n8n decidir se chama a IA.
//
// Uma sessão pode ser compartilhada por mais de uma escola com Atendimento ativo (ex.: 2 unidades do
// mesmo cliente usando o mesmo número). Quando isso acontece, tenta identificar a unidade pelo
// telefone de pai/mãe/responsável já cadastrado; se não conseguir, pergunta antes de responder
// qualquer outra coisa (devolve responder=false depois de mandar a pergunta direto, sem passar pela
// IA de conteúdo).
//
// verify_jwt = false: quem chama é o n8n, sem usuário logado — autenticação por segredo
// compartilhado (o mesmo da automação de e-mail/avisos), header x-automacao-secret.

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-automacao-secret" };
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const N8N_RESOLVER_URL = Deno.env.get("ATENDIMENTO_N8N_RESOLVER_URL")
  ?? "https://n8n.velociprime.com.br/webhook/whatsapp-atendimento-edu-resolver-contato";

// WAHA às vezes só expõe o contato por um chat id interno "@lid" (sem relação com o número real) em vez
// do "@c.us" baseado em telefone de verdade. A API do WAHA consegue resolver o @lid pro @c.us real na
// maioria dos casos (achado em 09/12/2026) — usado só pra exibição mais legível na tela, nunca pra
// enviar/casar mensagens (telefone continua sendo o chat id original). Best-effort: falha em silêncio,
// tenta de novo na próxima mensagem (telefone_exibicao continua nulo).
async function resolverTelefoneExibicao(segredo: string, sessao: string, contato: string): Promise<string | null> {
  try {
    const resp = await fetch(N8N_RESOLVER_URL, {
      method: "POST",
      headers: { "content-type": "application/json", "x-automacao-secret": segredo },
      body: JSON.stringify({ sessao, contato }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    return typeof data?.numero === "string" ? data.numero : null;
  } catch {
    return null;
  }
}

// deno-lint-ignore no-explicit-any
type Linha = Record<string, any>;
type Candidato = { escola_id: string; atendimento_ativo: boolean; instrucoes_extras: string | null; atendimento_numero_teste: string | null };
type EscolaInfo = { id: string; codigo: string | null; nome: string };

// Mesma regra de public.familia_normalizar_telefone (ver migration): só "55"+DDD+número.
function normalizarTelefone(p: string): string | null {
  const d = p.replace(/\D/g, "");
  if (d.length === 10 || d.length === 11) return "55" + d;
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) return d;
  return null;
}

function perguntaUnidade(escolas: EscolaInfo[]): string {
  const opcoes = escolas.map((e, i) => `${i + 1}) ${e.nome.trim()}`).join("\n");
  return `Oi! Pra te ajudar certinho, me diz: você é de qual unidade?\n${opcoes}\n\nResponda com o número da opção.`;
}

function tentarResolverUnidade(texto: string, escolas: EscolaInfo[]): string | null {
  const t = texto.toLowerCase();
  for (let i = 0; i < escolas.length; i++) {
    const n = i + 1;
    if (new RegExp(`\\b${n}\\b`).test(t) || t.includes(`unidade ${n}`)) return escolas[i].id;
  }
  for (const e of escolas) {
    if (e.codigo && t.includes(e.codigo.toLowerCase())) return e.id;
    const palavras = e.nome.toLowerCase().split(/\s+/).filter((w) => w.length >= 4);
    if (palavras.some((w) => t.includes(w))) return e.id;
  }
  return null;
}

async function registrarRespostaFixa(conversaId: string, texto: string) {
  // ultima_mensagem_em/ultima_mensagem_previa são mantidos pela trigger atendimento_tocar_conversa.
  await db.from("atendimento_mensagens").insert({ conversa_id: conversaId, remetente: "ia", conteudo: texto });
}

type ResultadoResolucao = { candidato: Candidato; respostaFixa?: undefined } | { candidato: null; respostaFixa: string | null };

/** Resolve qual escola (candidato, já filtrados por atendimento_ativo) atende esta mensagem quando a
 * sessão é compartilhada. Em caso de sucesso, devolve o candidato (a mensagem do contato ainda NÃO foi
 * gravada — quem chamou grava, uniformemente, depois de resolver). Quando não resolve, já gravou a
 * pergunta de qual unidade no histórico e devolve o MESMO texto em respostaFixa, pra quem chamou
 * mandar de verdade pelo WhatsApp (gravar sozinho não basta — ninguém recebe nada se não mandar). */
async function resolverCandidatoMultiUnidade(
  db: SupabaseClient, candidatos: Candidato[], telefone: string, texto: string, nomeContato: string | null,
): Promise<ResultadoResolucao> {
  const idsCandidatos = candidatos.map((c) => c.escola_id);

  const { data: existente } = await db.from("atendimento_conversas")
    .select("id, escola_id, unidade_confirmada")
    .in("escola_id", idsCandidatos).eq("telefone", telefone).maybeSingle();

  if (existente?.unidade_confirmada) {
    const candidato = candidatos.find((c) => c.escola_id === existente.escola_id);
    return candidato ? { candidato } : { candidato: null, respostaFixa: null };
  }

  const { data: escolasInfo } = await db.from("escolas").select("id, codigo, nome").in("id", idsCandidatos);
  const escolas = (escolasInfo ?? []) as EscolaInfo[];

  if (existente && !existente.unidade_confirmada) {
    // É uma resposta à pergunta "de qual unidade você é?" — não grava aqui: se resolver, quem chamou
    // grava a mensagem já com o escola_id certo.
    const resolvidoId = tentarResolverUnidade(texto, escolas);
    if (resolvidoId) {
      await db.from("atendimento_conversas").update({ escola_id: resolvidoId, unidade_confirmada: true }).eq("id", existente.id);
      const candidato = candidatos.find((c) => c.escola_id === resolvidoId);
      return candidato ? { candidato } : { candidato: null, respostaFixa: null };
    }
    await db.from("atendimento_mensagens").insert({ conversa_id: existente.id, remetente: "contato", conteudo: texto });
    const pergunta = perguntaUnidade(escolas);
    await registrarRespostaFixa(existente.id, pergunta);
    return { candidato: null, respostaFixa: pergunta };
  }

  // Contato novo (ainda sem conversa): tenta reconhecer pelo telefone de pai/mãe/responsável.
  const { data: resolvidos } = await db.rpc("atendimento_resolver_unidade_por_telefone", { p_telefone: telefone, p_escola_ids: idsCandidatos });
  const distintos = [...new Set((resolvidos ?? []).map((r: { escola_id: string }) => r.escola_id))];
  if (distintos.length === 1) {
    const candidato = candidatos.find((c) => c.escola_id === distintos[0]);
    return candidato ? { candidato } : { candidato: null, respostaFixa: null };
  }

  // Não reconhecido (ou bateu em mais de uma unidade): cria a conversa "pendente" numa unidade
  // placeholder (a de menor código) e pergunta antes de responder qualquer outra coisa.
  const base = [...escolas].sort((a, b) => (a.codigo ?? "").localeCompare(b.codigo ?? ""))[0];
  const { data: nova, error } = await db.from("atendimento_conversas")
    .insert({ escola_id: base.id, telefone, contato_nome: nomeContato, unidade_confirmada: false })
    .select("id").single();
  if (error || !nova) return { candidato: null, respostaFixa: null };
  await db.from("atendimento_mensagens").insert({ conversa_id: nova.id, remetente: "contato", conteudo: texto });
  const pergunta = perguntaUnidade(escolas);
  await registrarRespostaFixa(nova.id, pergunta);
  return { candidato: null, respostaFixa: pergunta };
}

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
  // Mídia: só os metadados chegam aqui (o arquivo em si vem depois, via atendimento-receber-midia —
  // ver a função atendimento_tocar_conversa pra o mapeamento de tipo/ícone na prévia da lista).
  const midiaMime = corpo.midia ? String((corpo.midia as Linha).mimetype ?? "").trim() : null;
  const midiaNome = corpo.midia ? String((corpo.midia as Linha).filename ?? "").slice(0, 200) || null : null;
  const midiaTipo = midiaMime?.startsWith("image/") ? "imagem"
    : midiaMime?.startsWith("audio/") ? "audio"
    : midiaMime?.startsWith("video/") ? "video"
    : midiaMime ? "arquivo" : null;
  if (!sessao || !telefone || (!texto && !midiaTipo)) {
    return json({ ok: false, erro: "sessao e telefone são obrigatórios, e texto ou midia." }, 400);
  }

  const { data: todosCandidatos } = await db.from("escolas_whatsapp_avisos")
    .select("escola_id, atendimento_ativo, instrucoes_extras, atendimento_numero_teste")
    .eq("sessao", sessao).eq("ativo", true);
  // Só escolas com o Atendimento de fato ligado entram na disputa — uma escola que só compartilha a
  // sessão mas está com atendimento_ativo=false fica totalmente de fora (nem é citada na pergunta de
  // qual unidade), igual ao comportamento de 1 escola só desligada hoje.
  const candidatos = (todosCandidatos ?? []).filter((c) => c.atendimento_ativo);
  if (candidatos.length === 0) {
    return json({ ok: true, responder: false });
  }

  const resolvido: ResultadoResolucao = candidatos.length === 1
    ? { candidato: candidatos[0] }
    : await resolverCandidatoMultiUnidade(db, candidatos, telefone, texto, nomeContato);
  if (!resolvido.candidato) {
    // Já gravado no histórico; se tiver pergunta de qual unidade, o n8n manda ela de verdade pelo WAHA.
    return json({ ok: true, responder: false, resposta_fixa: resolvido.respostaFixa ?? undefined });
  }
  const cfg = resolvido.candidato;

  // ultima_mensagem_em/ultima_mensagem_previa são mantidos pela trigger atendimento_tocar_conversa,
  // disparada pelo insert da mensagem do contato (abaixo) — não precisa setar aqui.
  const { data: conversa, error: errConversa } = await db.from("atendimento_conversas")
    .upsert(
      { escola_id: cfg.escola_id, telefone, contato_nome: nomeContato, unidade_confirmada: true },
      { onConflict: "escola_id,telefone" }
    )
    .select("id, modo, telefone_exibicao")
    .single();
  if (errConversa || !conversa) {
    return json({ ok: false, erro: errConversa?.message ?? "Falha ao gravar a conversa." }, 500);
  }

  // Se o contato já tinha nome e agora não veio, não apaga o nome conhecido.
  if (nomeContato) {
    await db.from("atendimento_conversas").update({ contato_nome: nomeContato }).eq("id", conversa.id);
  }

  if (telefone.endsWith("@lid") && !conversa.telefone_exibicao) {
    const resolvido = await resolverTelefoneExibicao(segredoEsperado, sessao, telefone);
    if (resolvido) await db.from("atendimento_conversas").update({ telefone_exibicao: resolvido }).eq("id", conversa.id);
  }

  const { data: mensagemNova } = await db.from("atendimento_mensagens")
    .insert({ conversa_id: conversa.id, remetente: "contato", conteudo: texto, midia_tipo: midiaTipo, midia_mime: midiaMime, midia_nome: midiaNome })
    .select("id").single();

  const { data: historico } = await db.from("atendimento_mensagens")
    .select("remetente, conteudo").eq("conversa_id", conversa.id).order("created_at", { ascending: false }).limit(10);

  // Modo de teste: enquanto houver um número de teste configurado pra esta escola, a IA só responde
  // de verdade pra esse número — as demais conversas ficam registradas no inbox (o time vê e pode
  // responder manualmente), mas sem resposta automática, pra não atender clientes reais sem querer.
  // O número de teste pode ser um telefone normal (compara normalizado) ou um chat id "crú" tipo
  // @lid/@c.us (compara igual, sem normalizar) — alguns contatos só aparecem como @lid pro WAHA.
  const emModoTeste = !!cfg.atendimento_numero_teste;
  const telefoneAutorizado = !emModoTeste
    || telefone === cfg.atendimento_numero_teste
    || normalizarTelefone(telefone) === cfg.atendimento_numero_teste;

  // Grupo de WhatsApp (chat id "...@g.us") nunca recebe resposta automática — a trigger
  // atendimento_grupo_sempre_humano já força modo='humano' no banco, isso aqui é só a 2ª camada.
  const ehGrupo = telefone.endsWith("@g.us");

  return json({
    ok: true,
    responder: !ehGrupo && conversa.modo === "ia" && telefoneAutorizado,
    conversa_id: conversa.id,
    mensagem_id: mensagemNova?.id ?? null,
    escola_id: cfg.escola_id,
    instrucoes_extras: cfg.instrucoes_extras ?? null,
    historico: (historico ?? []).reverse(),
  });
});
