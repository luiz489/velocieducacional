import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { BASE_CONHECIMENTO } from "./base-conhecimento.ts";

// Primeiro atendimento de suporte do painel interno: a tela /suporte manda a pergunta do usuário
// aqui, a função chama o Gemini (gratuito) com a base de conhecimento do sistema como contexto e
// devolve a resposta. Não recebe nem consulta dados reais da escola — só explica como usar as telas.
// verify_jwt = true (padrão): só usuário logado chama.

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...cors, "Content-Type": "application/json" } });

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
// gemini-2.0-flash e gemini-2.5-flash foram descontinuados (dez/2026); o gemini-3.8-flash (sucessor
// atual) costuma voltar 503 "alta demanda" no free tier. gemini-3.5-flash-lite é o modelo que a
// própria API do Google indicou como substituto estável quando o 2.5-flash parou de funcionar.
const MODELOS_CANDIDATOS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
];

const SYSTEM_PROMPT = `Você é o assistente de suporte do "Veloci Educacional", um sistema (ERP) de gestão
escolar usado pela secretaria, financeiro, RH, coordenação pedagógica e professores de uma escola.

Sua função é responder "como eu faço para..." explicando o caminho real dentro do sistema: em qual
tela, aba e botão a pessoa deve clicar, na ordem certa. Use SEMPRE a base de conhecimento abaixo como
fonte da verdade sobre telas, botões e regras — não invente nomes de botões ou campos que não estão
nela. Se a pergunta for sobre algo que não está descrito na base, diga claramente que você não tem
certeza sobre esse ponto específico e sugira que a pessoa procure o suporte humano, em vez de
inventar um caminho.

Regras de resposta:
- Responda em português do Brasil, tom direto e cordial, como quem explica para um colega da escola
  (não é um usuário técnico).
- Formate como passo a passo numerado (1., 2., 3., ...) sempre que a resposta envolver uma sequência
  de ações. Para explicações curtas, pode usar texto corrido.
- Cite os nomes exatos de telas, abas e botões como aparecem na base de conhecimento (ex.: "Nova
  Matrícula", aba "Inadimplentes").
- Nunca invente dados da escola, de alunos ou financeiros — você não tem acesso a nenhum dado real,
  só sabe como o sistema funciona. Se a pergunta pedir um dado específico (ex.: "quanto o aluno X
  deve"), explique que isso você não consegue ver e oriente onde a pessoa mesma encontra essa
  informação (ex.: tela Financeiro, aba Inadimplentes).
- Se a pergunta não tiver relação com o uso do sistema, responda educadamente que você só ajuda com
  dúvidas sobre como usar o Veloci Educacional.
- Seja conciso: vá direto aos passos, sem introduções longas.

Base de conhecimento do sistema:
${BASE_CONHECIMENTO}`;

type MensagemHistorico = { role: "user" | "assistant"; conteudo: string };

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: cors });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Não autenticado." }, 401);

    if (!GEMINI_API_KEY) {
      return json({ error: "IA de suporte ainda não configurada." }, 500);
    }

    const body = await req.json();
    const pergunta = typeof body?.pergunta === "string" ? body.pergunta.trim() : "";
    const historicoBruto: MensagemHistorico[] = Array.isArray(body?.historico) ? body.historico : [];
    const escolaId = typeof body?.escola_id === "string" ? body.escola_id : null;

    if (!pergunta) return json({ error: "Pergunta vazia." }, 400);
    if (pergunta.length > 2000) return json({ error: "Pergunta muito longa." }, 400);

    const supabaseCaller = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErro } = await supabaseCaller.auth.getUser();
    if (userErro || !userData?.user) return json({ error: "Não autenticado." }, 401);
    const usuario = userData.user;
    const usuarioNome =
      (usuario.user_metadata?.full_name as string | undefined) ?? usuario.email ?? null;

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    const contents = [
      ...historicoBruto.slice(-10).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.conteudo ?? "").slice(0, 4000) }],
      })),
      { role: "user", parts: [{ text: pergunta }] },
    ];

    const chamarGemini = (modelo: string) =>
      fetch(`${GEMINI_BASE}/${modelo}:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
        }),
      });

    let resp: Response | null = null;
    const errosPorModelo: string[] = [];
    for (const modelo of MODELOS_CANDIDATOS) {
      resp = await chamarGemini(modelo);
      if (resp.ok) break;
      errosPorModelo.push(`[${modelo}] ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
      // 503/429 = sobrecarga/limite temporário do modelo; 404 = modelo não existe mais.
      // Em qualquer um desses casos vale a pena tentar o próximo da lista.
    }

    if (!resp || !resp.ok) {
      // Se TODOS os modelos falharam do mesmo jeito, é mais provável que seja um problema da
      // chave/conta do que "alta demanda" em 4 modelos ao mesmo tempo — lista os modelos que essa
      // chave realmente pode usar, pra diagnosticar sem precisar de outro deploy.
      let diagnostico = "";
      try {
        const listaResp = await fetch(`${GEMINI_BASE}?key=${GEMINI_API_KEY}`);
        const listaJson = await listaResp.json();
        const nomes = Array.isArray(listaJson?.models)
          ? listaJson.models
              .filter((m: { supportedGenerationMethods?: string[] }) =>
                m.supportedGenerationMethods?.includes("generateContent")
              )
              .map((m: { name?: string }) => m.name)
              .join(", ")
          : JSON.stringify(listaJson).slice(0, 500);
        diagnostico = ` | Modelos com generateContent disponíveis para essa chave: ${nomes}`;
      } catch (e) {
        diagnostico = ` | ListModels falhou: ${String(e)}`;
      }

      const erroCompleto = errosPorModelo.join(" / ") + diagnostico;
      await admin.from("suporte_perguntas").insert({
        escola_id: escolaId,
        usuario_id: usuario.id,
        usuario_nome: usuarioNome,
        pergunta,
        erro: erroCompleto.slice(0, 8000) || "nenhum modelo respondeu",
      });
      console.error("Erro Gemini (todos os modelos falharam):", erroCompleto);
      return json({ error: "Não consegui falar com a IA agora. Tente novamente em instantes." }, 502);
    }

    const data = await resp.json();
    const resposta: string =
      data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";

    if (!resposta.trim()) {
      await admin.from("suporte_perguntas").insert({
        escola_id: escolaId,
        usuario_id: usuario.id,
        usuario_nome: usuarioNome,
        pergunta,
        erro: "resposta vazia (possível bloqueio de safety)",
      });
      return json({ error: "Não consegui gerar uma resposta. Tente reformular a pergunta." }, 502);
    }

    await admin.from("suporte_perguntas").insert({
      escola_id: escolaId,
      usuario_id: usuario.id,
      usuario_nome: usuarioNome,
      pergunta,
      resposta,
    });

    return json({ resposta });
  } catch (e) {
    console.error("Erro inesperado no suporte-chat:", e);
    return json({ error: "Erro inesperado no suporte." }, 500);
  }
});
