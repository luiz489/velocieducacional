// Regra de fechamento do boletim — um lugar só.
//
// A view v_boletim_bimestral de propósito NÃO calcula nada disso: ela pivota as notas
// por bimestre e a frequência da chamada. Se a conta existisse em SQL e em TS, as duas
// cópias divergiriam na primeira mudança de regra.
//
// A escola escolhe um de dois modelos (Configurações > Modelo de Avaliação):
//
//   Bimestral (padrão):
//     média do semestre  = (B1 + B2) / 2        -> só quando os dois bimestres têm nota
//     resultado          = recuperação do semestre substitui a média quando é maior
//     média final        = (resultado 1º sem + resultado 2º sem) / 2
//
//   Simplificado:
//     média final        = (AV1 + AV2) / 2, com uma recuperação única substituindo quando maior
//     reaproveita as mesmas colunas de nota (nota_b1=AV1, nota_b2=AV2, recuperacao_1sem=a
//     recuperação única) - os bimestres 3/4 e a 2ª recuperação simplesmente não são usados.
//
// Situação, nos dois modelos:
//   >= média de aprovação da escola -> Aprovado
//   >= média de recuperação da escola -> Recuperação
//   < média de recuperação -> Reprovado · incompleto -> Cursando
//
// As duas médias (aprovação e recuperação) são configuráveis por escola (Configurações >
// Modelo de Avaliação) - não existe mais um valor fixo igual pra todas.
//
// Frequência NÃO entra na situação: o percentual aparece do lado, com seu próprio alerta
// abaixo de 75%, mas não reprova ninguém automaticamente.

export type SituacaoBoletim = "Aprovado" | "Recuperação" | "Reprovado" | "Cursando";

export interface NotasBimestrais {
  nota_b1: number | null;
  nota_b2: number | null;
  nota_b3: number | null;
  nota_b4: number | null;
  recuperacao_1sem: number | null;
  recuperacao_2sem: number | null;
}

export interface FechamentoBoletim {
  media_1sem: number | null;
  media_2sem: number | null;
  resultado_1sem: number | null;
  resultado_2sem: number | null;
  media_final: number | null;
  situacao: SituacaoBoletim;
}

const arredondar = (n: number) => Math.round(n * 100) / 100;

function mediaDoSemestre(a: number | null, b: number | null): number | null {
  if (a === null || b === null) return null;
  return arredondar((a + b) / 2);
}

function resultadoDoSemestre(media: number | null, recuperacao: number | null): number | null {
  if (media === null) return null;
  if (recuperacao === null) return media;
  return Math.max(media, recuperacao);
}

export interface MediasEscola {
  aprovacao: number;
  recuperacao: number;
}

export const MEDIAS_PADRAO: MediasEscola = { aprovacao: 7, recuperacao: 5 };

export type ModeloAvaliacao = "bimestral" | "simplificado";

function situacaoDaMedia(media_final: number | null, medias: MediasEscola): SituacaoBoletim {
  if (media_final === null) return "Cursando";
  return media_final >= medias.aprovacao ? "Aprovado" : media_final >= medias.recuperacao ? "Recuperação" : "Reprovado";
}

export function fecharBoletim(
  n: NotasBimestrais,
  medias: MediasEscola = MEDIAS_PADRAO,
  modelo: ModeloAvaliacao = "bimestral",
): FechamentoBoletim {
  if (modelo === "simplificado") {
    // AV1 + AV2 (reaproveita nota_b1/nota_b2) + uma recuperação única (reaproveita recuperacao_1sem).
    const media_1sem = mediaDoSemestre(n.nota_b1, n.nota_b2);
    const resultado_1sem = resultadoDoSemestre(media_1sem, n.recuperacao_1sem);
    const media_final = resultado_1sem;
    return { media_1sem, media_2sem: null, resultado_1sem, resultado_2sem: null, media_final, situacao: situacaoDaMedia(media_final, medias) };
  }

  const media_1sem = mediaDoSemestre(n.nota_b1, n.nota_b2);
  const media_2sem = mediaDoSemestre(n.nota_b3, n.nota_b4);
  const resultado_1sem = resultadoDoSemestre(media_1sem, n.recuperacao_1sem);
  const resultado_2sem = resultadoDoSemestre(media_2sem, n.recuperacao_2sem);

  const media_final =
    resultado_1sem !== null && resultado_2sem !== null
      ? arredondar((resultado_1sem + resultado_2sem) / 2)
      : null;

  return { media_1sem, media_2sem, resultado_1sem, resultado_2sem, media_final, situacao: situacaoDaMedia(media_final, medias) };
}

/** Disciplina avaliada por conceito não tem média nem situação calculada. */
export const avaliaPorConceito = (tipo: string | null | undefined) => tipo === "conceito";

export const BIMESTRES = [1, 2, 3, 4] as const;
export type Bimestre = (typeof BIMESTRES)[number];
export const rotuloBimestre = (b: number) => `${b}º bim`;

export interface PeriodoLetivo {
  bimestre: number;
  data_inicio: string;
  data_fim: string;
}

/** Em que bimestre cai uma data (yyyy-mm-dd), segundo os períodos configurados. */
export function bimestreDaData(periodos: PeriodoLetivo[] | undefined, dataISO: string): number | null {
  const p = (periodos ?? []).find((x) => dataISO >= x.data_inicio && dataISO <= x.data_fim);
  return p ? p.bimestre : null;
}
