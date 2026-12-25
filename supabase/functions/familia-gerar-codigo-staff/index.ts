import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { admin, cors, json, normalizarDestino, hashCodigo, usuarioTemPermissao, type Canal } from "../_shared/familia.ts";

// Suporte da secretaria: gera na hora um código de login do app da família,
// pra ler pro responsável por telefone quando o e-mail não chega ou cai no
// spam. Diferente de familia-enviar-codigo: AUTENTICADO (conferido aqui dentro,
// verify_jwt=false) + confere permissão em TODAS as escolas dos alunos do responsável,
// sem limite de tentativas (é a secretaria pedindo, não abuso anônimo), e o
// código volta em texto puro na resposta — só pra quem já provou permissão.
const VALIDADE_MIN = 10;

function codigoAleatorio() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;
  return String(n).padStart(6, "0");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ ok: false, erro: "método" }, 405);

  const corpo = await req.json().catch(() => ({}));
  const canal = corpo?.canal as Canal;
  if (canal !== "whatsapp" && canal !== "email") return json({ ok: false, erro: "canal" }, 400);

  const db = admin();
  const destino = await normalizarDestino(db, canal, corpo?.destino);
  if (!destino) return json({ ok: false, erro: "formato" }, 400);

  const { data: achados } = await db.rpc("familia_achar_alunos", {
    p_telefone: canal === "whatsapp" ? destino : null,
    p_email: canal === "email" ? destino : null,
  });
  if (!achados || achados.length === 0) {
    await db.from("familia_login_tentativas").insert({ canal, destino, resultado: "nao_cadastrado", detalhe: "gerado pela escola" });
    return json({ ok: false, erro: "nao_cadastrado" }, 404);
  }

  // O código dá acesso a todos os filhos do responsável, em qualquer escola. Por isso exige permissão
  // em cada uma delas: não basta a escola do primeiro aluno encontrado.
  const coluna = canal === "whatsapp" ? "telefone" : "email";
  const { data: pessoa, error: erroPessoa } = await db.from("familia_pessoas")
    .select("id, telefone, email").eq(coluna, destino).maybeSingle();
  if (erroPessoa) return json({ ok: false, erro: "erro_banco" }, 500);
  const escolas = new Set<string>(achados.map((a: { escola_id: string }) => a.escola_id));
  if (pessoa) {
    // a pessoa já existente pode ter outro contato e vínculos manuais, que o login também abre
    const { data: outros, error: erroOutros } = await db.rpc("familia_achar_alunos", {
      p_telefone: pessoa.telefone ?? (canal === "whatsapp" ? destino : null),
      p_email: pessoa.email ?? (canal === "email" ? destino : null),
    });
    const { data: vinculos, error: erroVinculos } = await db.from("familia_vinculos")
      .select("escola_id").eq("pessoa_id", pessoa.id).eq("ativo", true);
    if (erroOutros || erroVinculos) return json({ ok: false, erro: "erro_banco" }, 500);
    for (const x of [...(outros ?? []), ...(vinculos ?? [])]) escolas.add(x.escola_id as string);
  }
  for (const escolaId of escolas) {
    if (!(await usuarioTemPermissao(req, escolaId, "comunicacao", "editar"))) {
      await db.from("familia_login_tentativas").insert({ canal, destino, resultado: "erro_envio", detalhe: "staff sem permissão de comunicacao em todas as escolas do responsável" });
      return json({ ok: false, erro: "sem_permissao" }, 403);
    }
  }

  const codigo = codigoAleatorio();
  const { error } = await db.from("familia_codigos_login").insert({
    canal,
    destino,
    codigo_hash: await hashCodigo(canal, destino, codigo),
    expira_em: new Date(Date.now() + VALIDADE_MIN * 60_000).toISOString(),
  });
  if (error) return json({ ok: false, erro: "erro_banco" }, 500);

  await db.from("familia_login_tentativas").insert({ canal, destino, resultado: "gerado_staff" });

  return json({ ok: true, codigo, validade_min: VALIDADE_MIN });
});
