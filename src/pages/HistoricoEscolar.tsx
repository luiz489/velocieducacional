import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { useSignedUrl } from "@/hooks/useSignedUrl";
import { toast } from "sonner";
import { gerarHistoricoEscolarPDF } from "@/lib/relatorios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { FileDown, Pencil, Plus, Trash2 } from "lucide-react";

type DisciplinaCadastrada = { nome: string; area_conhecimento: string };
type Nota = { disciplina: string; area_conhecimento: string; nota: string };
type NotaBimestral = { disciplina: string; bimestre: number; nota: string };

type AnoForm = {
  id: string | null;
  ano_letivo: string;
  serie: string;
  estabelecimento: string;
  municipio: string;
  uf: string;
  carga_horaria_bnc: string;
  carga_horaria_diversificada: string;
  carga_horaria_total: string;
  frequencia_percentual: string;
  resultado_final: string;
  notas: Nota[];
  // Boletim por bimestre - só é preenchido pro ano letivo em curso, nunca pros anos já fechados.
  turno: string;
  turma_nome: string;
  numero_chamada: string;
  dias_letivos: string;
  faltas: string;
  notasBimestrais: NotaBimestral[];
};

// Disciplinas vêm do cadastro real da escola (tela Disciplinas), não de uma lista fixa no código -
// cada escola tem seu próprio catálogo, com a área de conhecimento que ela mesma escolheu.
function notasPadrao(disciplinas: DisciplinaCadastrada[]): Nota[] {
  return disciplinas.map((d) => ({ disciplina: d.nome, area_conhecimento: d.area_conhecimento || "Componentes Curriculares", nota: "" }));
}

function notasBimestraisPadrao(disciplinas: DisciplinaCadastrada[]): NotaBimestral[] {
  return disciplinas.flatMap((d) => [1, 2, 3, 4].map((bimestre) => ({ disciplina: d.nome, bimestre, nota: "" })));
}

// Preserva notas de uma disciplina que não está mais no catálogo atual (ex.: foi desativada ou
// removida depois de já ter nota lançada) - acrescenta ela no fim em vez de descartar o dado.
function comAvulsos<T extends { disciplina: string }>(padrao: T[], salvas: T[]): T[] {
  const nomes = new Set(padrao.map((p) => p.disciplina));
  const avulsas = salvas.filter((s) => !nomes.has(s.disciplina));
  return [...padrao, ...avulsas];
}

function anoFormVazio(defaults: { estabelecimento: string; municipio: string; uf: string; disciplinas: DisciplinaCadastrada[] }): AnoForm {
  return {
    id: null,
    ano_letivo: "",
    serie: "",
    estabelecimento: defaults.estabelecimento,
    municipio: defaults.municipio,
    uf: defaults.uf,
    carga_horaria_bnc: "",
    carga_horaria_diversificada: "",
    carga_horaria_total: "",
    frequencia_percentual: "",
    resultado_final: "",
    notas: notasPadrao(defaults.disciplinas),
    turno: "",
    turma_nome: "",
    numero_chamada: "",
    dias_letivos: "",
    faltas: "",
    notasBimestrais: notasBimestraisPadrao(defaults.disciplinas),
  };
}

export default function HistoricoEscolar() {
  const { escolaAtivaId } = useEscolaAtiva();
  const location = useLocation();
  const preSelecao = (location.state ?? {}) as { alunoId?: string };
  const qc = useQueryClient();

  const [alunoId, setAlunoId] = useState(preSelecao.alunoId ?? "");
  const [anoDialogOpen, setAnoDialogOpen] = useState(false);
  const [anoForm, setAnoForm] = useState<AnoForm | null>(null);
  const [salvandoAno, setSalvandoAno] = useState(false);

  const [tipoDocumento, setTipoDocumento] = useState<"conclusao" | "prosseguimento">("conclusao");
  const [serieAtual, setSerieAtual] = useState("");
  const [serieSeguinte, setSerieSeguinte] = useState("");
  const [anoReferencia, setAnoReferencia] = useState(String(new Date().getFullYear()));
  const [cidadeEmissao, setCidadeEmissao] = useState("");
  const [dataEmissao, setDataEmissao] = useState(new Date().toISOString().slice(0, 10));
  const [codigoAutenticacao, setCodigoAutenticacao] = useState("");
  const [gerandoPdf, setGerandoPdf] = useState(false);

  const { data: alunos } = useQuery({
    queryKey: ["alunos-historico-escolar", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase.from("alunos").select("id, nome").eq("escola_id", escolaAtivaId!).order("nome");
      if (error) throw error;
      return data;
    },
  });

  const { data: aluno } = useQuery({
    queryKey: ["aluno-historico-escolar", alunoId],
    enabled: !!alunoId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("alunos")
        .select("id, nome, data_nascimento, ra_censo, rg, nacionalidade, naturalidade_cidade, naturalidade_uf, nome_mae, nome_pai")
        .eq("id", alunoId)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const { data: escola } = useQuery({
    queryKey: ["escola-historico-escolar", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("escolas")
        .select("nome, cnpj, endereco, bairro, cidade, uf, cep, telefone, cie, inep, historico_linha1, historico_linha2, historico_orgao_regional, historico_ato_legal, historico_observacoes, historico_diretor_nome, historico_diretor_rg, logo_url")
        .eq("id", escolaAtivaId!)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const { data: logoUrlAssinada } = useSignedUrl("escola-logos", escola?.logo_url);

  const { data: disciplinasCadastradas } = useQuery({
    queryKey: ["disciplinas-historico-escolar", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("disciplinas")
        .select("nome, area_conhecimento")
        .eq("escola_id", escolaAtivaId!)
        .eq("ativo", true)
        .order("area_conhecimento")
        .order("nome");
      if (error) throw error;
      return data.map((d) => ({ nome: d.nome, area_conhecimento: d.area_conhecimento || "Componentes Curriculares" }));
    },
  });

  const { data: anosSalvos, isLoading: carregandoAnos } = useQuery({
    queryKey: ["historico-escolar-anos", alunoId],
    enabled: !!alunoId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("historico_escolar_anos")
        .select("id, ano_letivo, serie, estabelecimento, municipio, uf, carga_horaria_bnc, carga_horaria_diversificada, carga_horaria_total, frequencia_percentual, resultado_final, turno, turma_nome, numero_chamada, dias_letivos, faltas, historico_escolar_notas ( disciplina, area_conhecimento, nota, ordem ), historico_escolar_notas_bimestrais ( disciplina, bimestre, nota )")
        .eq("aluno_id", alunoId)
        .order("ano_letivo");
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (escola?.cidade) setCidadeEmissao((atual) => atual || escola.cidade || "");
  }, [escola]);

  useEffect(() => {
    if (anosSalvos && anosSalvos.length > 0) {
      setAnoReferencia((atual) => atual || String(anosSalvos[anosSalvos.length - 1].ano_letivo));
      setSerieAtual((atual) => atual || anosSalvos[anosSalvos.length - 1].serie);
    }
  }, [anosSalvos]);

  const enderecoEscolaFormatado = escola
    ? [escola.endereco, escola.bairro ? `Bairro: ${escola.bairro}` : null, escola.cidade, escola.uf, escola.cep ? `CEP: ${escola.cep}` : null, escola.telefone ? `Telefone: ${escola.telefone}` : null]
        .filter(Boolean)
        .join(" - ")
    : "";

  const abrirNovoAno = () => {
    setAnoForm(anoFormVazio({
      estabelecimento: escola?.nome ?? "", municipio: escola?.cidade ?? "", uf: escola?.uf ?? "",
      disciplinas: disciplinasCadastradas ?? [],
    }));
    setAnoDialogOpen(true);
  };

  const abrirEditarAno = (ano: NonNullable<typeof anosSalvos>[number]) => {
    const ordenadas = [...ano.historico_escolar_notas].sort((a, b) => a.ordem - b.ordem);
    const salvas = ordenadas.map((n) => ({ disciplina: n.disciplina, area_conhecimento: n.area_conhecimento, nota: n.nota ?? "" }));
    const padrao = notasPadrao(disciplinasCadastradas ?? []);
    const padraoBimestrais = notasBimestraisPadrao(disciplinasCadastradas ?? []);
    const bimestraisSalvas = ano.historico_escolar_notas_bimestrais ?? [];
    setAnoForm({
      id: ano.id,
      ano_letivo: String(ano.ano_letivo),
      serie: ano.serie,
      estabelecimento: ano.estabelecimento,
      municipio: ano.municipio ?? "",
      uf: ano.uf ?? "",
      carga_horaria_bnc: ano.carga_horaria_bnc ?? "",
      carga_horaria_diversificada: ano.carga_horaria_diversificada ?? "",
      carga_horaria_total: ano.carga_horaria_total ?? "",
      frequencia_percentual: ano.frequencia_percentual ?? "",
      resultado_final: ano.resultado_final ?? "",
      // Catálogo atual + qualquer disciplina avulsa (ex.: desativada depois) que já tinha nota salva.
      notas: comAvulsos(padrao, salvas).map((p) => salvas.find((s) => s.disciplina === p.disciplina) ?? p),
      turno: ano.turno ?? "",
      turma_nome: ano.turma_nome ?? "",
      numero_chamada: ano.numero_chamada ?? "",
      dias_letivos: ano.dias_letivos ?? "",
      faltas: ano.faltas ?? "",
      notasBimestrais: padraoBimestrais.map((p) => {
        const salva = bimestraisSalvas.find((b) => b.disciplina === p.disciplina && b.bimestre === p.bimestre);
        return salva ? { ...p, nota: salva.nota ?? "" } : p;
      }),
    });
    setAnoDialogOpen(true);
  };

  const salvarAno = async () => {
    if (!anoForm || !alunoId || !escolaAtivaId) return;
    const ano = Number(anoForm.ano_letivo);
    if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) {
      toast.error("Informe um ano letivo válido.");
      return;
    }
    if (!anoForm.serie.trim() || !anoForm.estabelecimento.trim()) {
      toast.error("Informe a série/ano e o estabelecimento.");
      return;
    }
    setSalvandoAno(true);
    const { data: anoSalvo, error } = await supabase
      .from("historico_escolar_anos")
      .upsert(
        {
          id: anoForm.id ?? undefined,
          escola_id: escolaAtivaId,
          aluno_id: alunoId,
          ano_letivo: ano,
          serie: anoForm.serie.trim(),
          estabelecimento: anoForm.estabelecimento.trim(),
          municipio: anoForm.municipio.trim() || null,
          uf: anoForm.uf.trim() || null,
          carga_horaria_bnc: anoForm.carga_horaria_bnc.trim() || null,
          carga_horaria_diversificada: anoForm.carga_horaria_diversificada.trim() || null,
          carga_horaria_total: anoForm.carga_horaria_total.trim() || null,
          frequencia_percentual: anoForm.frequencia_percentual.trim() || null,
          resultado_final: anoForm.resultado_final.trim() || null,
          turno: anoForm.turno.trim() || null,
          turma_nome: anoForm.turma_nome.trim() || null,
          numero_chamada: anoForm.numero_chamada.trim() || null,
          dias_letivos: anoForm.dias_letivos.trim() || null,
          faltas: anoForm.faltas.trim() || null,
        },
        { onConflict: "aluno_id,ano_letivo" },
      )
      .select("id")
      .single();
    if (error || !anoSalvo) {
      setSalvandoAno(false);
      toast.error("Erro ao salvar o ano: " + error?.message);
      return;
    }

    const { error: errDel } = await supabase.from("historico_escolar_notas").delete().eq("historico_ano_id", anoSalvo.id);
    const notasValidas = anoForm.notas.filter((n) => n.disciplina.trim());
    const { error: errNotas } = notasValidas.length > 0
      ? await supabase.from("historico_escolar_notas").insert(
          notasValidas.map((n, i) => ({
            historico_ano_id: anoSalvo.id,
            disciplina: n.disciplina.trim(),
            area_conhecimento: n.area_conhecimento,
            nota: n.nota.trim() || null,
            ordem: i,
          })),
        )
      : { error: null };

    const { error: errDelBim } = await supabase.from("historico_escolar_notas_bimestrais").delete().eq("historico_ano_id", anoSalvo.id);
    const bimestraisValidas = anoForm.notasBimestrais.filter((n) => n.nota.trim());
    const { error: errNotasBim } = bimestraisValidas.length > 0
      ? await supabase.from("historico_escolar_notas_bimestrais").insert(
          bimestraisValidas.map((n) => ({
            historico_ano_id: anoSalvo.id,
            disciplina: n.disciplina,
            bimestre: n.bimestre,
            nota: n.nota.trim(),
          })),
        )
      : { error: null };
    setSalvandoAno(false);
    if (errDel || errNotas || errDelBim || errNotasBim) {
      toast.error("Erro ao salvar as notas: " + (errDel ?? errNotas ?? errDelBim ?? errNotasBim)?.message);
      return;
    }
    toast.success("Ano letivo salvo.");
    setAnoDialogOpen(false);
    qc.invalidateQueries({ queryKey: ["historico-escolar-anos", alunoId] });
  };

  const excluirAnoMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("historico_escolar_anos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Ano letivo removido.");
      qc.invalidateQueries({ queryKey: ["historico-escolar-anos", alunoId] });
    },
    onError: (e: Error) => toast.error("Erro ao remover: " + e.message),
  });

  const atualizarNota = (index: number, campo: "disciplina" | "nota", valor: string) => {
    if (!anoForm) return;
    const notas = [...anoForm.notas];
    notas[index] = { ...notas[index], [campo]: valor };
    setAnoForm({ ...anoForm, notas });
  };

  const atualizarNotaBimestral = (disciplina: string, bimestre: number, valor: string) => {
    if (!anoForm) return;
    const notasBimestrais = anoForm.notasBimestrais.map((n) =>
      n.disciplina === disciplina && n.bimestre === bimestre ? { ...n, nota: valor } : n);
    setAnoForm({ ...anoForm, notasBimestrais });
  };

  const gerarPdf = async () => {
    if (!aluno || !escola || !anosSalvos || anosSalvos.length === 0) {
      toast.error("Cadastre pelo menos um ano letivo antes de gerar o documento.");
      return;
    }
    if (!serieSeguinte.trim()) {
      toast.error("Informe a série/ano seguinte (para onde o aluno vai, ou está apto a ir).");
      return;
    }

    setGerandoPdf(true);
    let logoDataUrl = "";
    let logoFormato = "";
    let logoAspectRatio = 1;
    if (logoUrlAssinada) {
      try {
        const resposta = await fetch(logoUrlAssinada);
        const blob = await resposta.blob();
        logoFormato = blob.type.includes("png") ? "PNG" : "JPEG";
        logoDataUrl = await new Promise<string>((resolve, reject) => {
          const leitor = new FileReader();
          leitor.onload = () => resolve(leitor.result as string);
          leitor.onerror = reject;
          leitor.readAsDataURL(blob);
        });
        const imagem = await new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = logoDataUrl;
        });
        logoAspectRatio = imagem.naturalWidth / imagem.naturalHeight || 1;
      } catch {
        // Sem logo não impede gerar o histórico - segue sem imagem.
        logoDataUrl = "";
      }
    }

    // O boletim por bimestre só existe pro ano letivo em curso - o que bate com o "ano de referência"
    // informado acima, não com todos os anos do histórico. Aparece sempre que esse ano letivo está
    // cadastrado, mesmo sem nenhuma nota lançada ainda (mostra "-"/"—" em vez de sumir a seção).
    const anoReferenciaNum = Number(anoReferencia) || new Date().getFullYear();
    const anoDoBoletim = anosSalvos.find((a) => a.ano_letivo === anoReferenciaNum);
    const bimestraisDoAno = anoDoBoletim?.historico_escolar_notas_bimestrais ?? [];
    const anoAtualBoletim = anoDoBoletim
      ? {
          turno: anoDoBoletim.turno ?? "",
          turma_nome: anoDoBoletim.turma_nome ?? "",
          numero_chamada: anoDoBoletim.numero_chamada ?? "",
          dias_letivos: anoDoBoletim.dias_letivos ?? "",
          faltas: anoDoBoletim.faltas ?? "",
          notas: bimestraisDoAno.map((n) => ({ disciplina: n.disciplina, bimestre: n.bimestre, nota: n.nota ?? "" })),
        }
      : undefined;

    gerarHistoricoEscolarPDF({
      escola: {
        nome: escola.nome ?? "",
        cnpj: escola.cnpj ?? "",
        cie: escola.cie ?? "",
        inep: escola.inep ?? "",
        linha1: escola.historico_linha1 ?? "",
        linha2: escola.historico_linha2 ?? "",
        orgao_regional: escola.historico_orgao_regional ?? "",
        ato_legal: escola.historico_ato_legal ?? "",
        endereco: enderecoEscolaFormatado,
        observacoes: escola.historico_observacoes ?? "",
        diretor_nome: escola.historico_diretor_nome ?? "",
        diretor_rg: escola.historico_diretor_rg ?? "",
        logoDataUrl,
        logoFormato,
        logoAspectRatio,
      },
      aluno: {
        nome: aluno.nome,
        data_nascimento: aluno.data_nascimento,
        ra: aluno.ra_censo ?? "",
        rg: aluno.rg ?? "",
        nacionalidade: aluno.nacionalidade ?? "",
        naturalidade_cidade: aluno.naturalidade_cidade ?? "",
        naturalidade_uf: aluno.naturalidade_uf ?? "",
        nome_mae: aluno.nome_mae ?? "",
        nome_pai: aluno.nome_pai ?? "",
      },
      anos: anosSalvos.map((a) => ({
        ano_letivo: a.ano_letivo,
        serie: a.serie,
        estabelecimento: a.estabelecimento,
        municipio: a.municipio ?? "",
        uf: a.uf ?? "",
        carga_horaria_bnc: a.carga_horaria_bnc ?? "",
        carga_horaria_diversificada: a.carga_horaria_diversificada ?? "",
        carga_horaria_total: a.carga_horaria_total ?? "",
        frequencia_percentual: a.frequencia_percentual ?? "",
        resultado_final: a.resultado_final ?? "",
        notas: [...a.historico_escolar_notas].sort((x, y) => x.ordem - y.ordem).map((n) => ({ disciplina: n.disciplina, area_conhecimento: n.area_conhecimento, nota: n.nota ?? "" })),
      })),
      disciplinas: disciplinasCadastradas ?? [],
      tipo: tipoDocumento,
      serie_concluida_ou_atual: serieAtual.trim(),
      serie_seguinte: serieSeguinte.trim(),
      ano_referencia: Number(anoReferencia) || new Date().getFullYear(),
      cidade_emissao: cidadeEmissao.trim(),
      data_emissao: dataEmissao,
      codigo_autenticacao: codigoAutenticacao.trim(),
      boletim: anoAtualBoletim,
    });
    setGerandoPdf(false);
  };

  const notasComIndice = anoForm?.notas.map((n, i) => ({ ...n, i })) ?? [];
  const nomesDisciplinasCadastradas = new Set((disciplinasCadastradas ?? []).map((d) => d.nome));
  const gruposNotasComIndice = (() => {
    const grupos: { area: string; itens: typeof notasComIndice }[] = [];
    for (const n of notasComIndice) {
      let g = grupos.find((g) => g.area === n.area_conhecimento);
      if (!g) { g = { area: n.area_conhecimento, itens: [] }; grupos.push(g); }
      g.itens.push(n);
    }
    return grupos;
  })();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Histórico Escolar</h1>
        <p className="text-sm text-muted-foreground">
          Monte o histórico ano a ano (inclusive anos anteriores a este sistema) e gere o documento oficial.
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Label htmlFor="select-aluno">Aluno(a)</Label>
          <Select value={alunoId} onValueChange={setAlunoId}>
            <SelectTrigger id="select-aluno" className="mt-1 max-w-md"><SelectValue placeholder="Selecione o aluno" /></SelectTrigger>
            <SelectContent>
              {alunos?.map((a) => <SelectItem key={a.id} value={a.id}>{a.nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {alunoId && aluno && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Dados do(a) Aluno(a)</CardTitle>
              {(!aluno.ra_censo || !aluno.rg || !aluno.naturalidade_cidade) && (
                <CardDescription className="text-amber-600">
                  RA, RG e/ou naturalidade não preenchidos no cadastro. Edite o cadastro do aluno em Alunos para completar.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div><div className="text-muted-foreground text-xs">Nascimento</div>{aluno.data_nascimento ? new Date(aluno.data_nascimento + "T00:00:00").toLocaleDateString("pt-BR") : "—"}</div>
              <div><div className="text-muted-foreground text-xs">RA</div>{aluno.ra_censo || "—"}</div>
              <div><div className="text-muted-foreground text-xs">RG</div>{aluno.rg || "—"}</div>
              <div><div className="text-muted-foreground text-xs">Nacionalidade</div>{aluno.nacionalidade || "—"}</div>
              <div><div className="text-muted-foreground text-xs">Naturalidade</div>{[aluno.naturalidade_cidade, aluno.naturalidade_uf].filter(Boolean).join("/") || "—"}</div>
              <div className="col-span-2"><div className="text-muted-foreground text-xs">Filiação</div>{[aluno.nome_mae, aluno.nome_pai].filter(Boolean).join(" e ") || "—"}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base">Anos Letivos</CardTitle>
                <CardDescription>Um registro por ano, com as notas finais de cada disciplina.</CardDescription>
              </div>
              <Button size="sm" onClick={abrirNovoAno}><Plus className="h-4 w-4 mr-2" />Adicionar Ano</Button>
            </CardHeader>
            <CardContent>
              {carregandoAnos ? (
                <Skeleton className="h-24 w-full" />
              ) : !anosSalvos || anosSalvos.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Nenhum ano letivo cadastrado ainda.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ano</TableHead>
                      <TableHead>Série/Ano</TableHead>
                      <TableHead>Estabelecimento</TableHead>
                      <TableHead>Município/UF</TableHead>
                      <TableHead>Carga Horária</TableHead>
                      <TableHead>Frequência</TableHead>
                      <TableHead>Resultado</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {anosSalvos.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="font-medium">{a.ano_letivo}</TableCell>
                        <TableCell>{a.serie}</TableCell>
                        <TableCell>{a.estabelecimento}</TableCell>
                        <TableCell>{[a.municipio, a.uf].filter(Boolean).join("/") || "—"}</TableCell>
                        <TableCell>{a.carga_horaria_total || "—"}</TableCell>
                        <TableCell>{a.frequencia_percentual || "—"}</TableCell>
                        <TableCell>{a.resultado_final || "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => abrirEditarAno(a)} title="Editar">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost" size="icon" className="text-destructive" title="Excluir"
                            onClick={() => { if (confirm(`Excluir o ano ${a.ano_letivo} do histórico?`)) excluirAnoMutation.mutate(a.id); }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Gerar Documento</CardTitle>
              <CardDescription>Conclusão = o aluno terminou um ciclo. Prosseguimento = o aluno continua, sem concluir.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <Label>Tipo</Label>
                  <Select value={tipoDocumento} onValueChange={(v) => setTipoDocumento(v as "conclusao" | "prosseguimento")}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conclusao">Conclusão</SelectItem>
                      <SelectItem value="prosseguimento">Prosseguimento</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="serie-atual">Série/ano {tipoDocumento === "conclusao" ? "concluído" : "atual"}</Label>
                  <Input id="serie-atual" className="mt-1" placeholder="Ex: 5º Ano" value={serieAtual} onChange={(e) => setSerieAtual(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="serie-seguinte">Série/ano seguinte</Label>
                  <Input id="serie-seguinte" className="mt-1" placeholder="Ex: 6º Ano" value={serieSeguinte} onChange={(e) => setSerieSeguinte(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="ano-referencia">Ano letivo de referência</Label>
                  <Input id="ano-referencia" type="number" className="mt-1" value={anoReferencia} onChange={(e) => setAnoReferencia(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="cidade-emissao">Cidade de emissão</Label>
                  <Input id="cidade-emissao" className="mt-1" value={cidadeEmissao} onChange={(e) => setCidadeEmissao(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="data-emissao">Data de emissão</Label>
                  <Input id="data-emissao" type="date" className="mt-1" value={dataEmissao} onChange={(e) => setDataEmissao(e.target.value)} />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="codigo-autenticacao">Código de Autenticação Eletrônica (opcional)</Label>
                  <Input id="codigo-autenticacao" className="mt-1" placeholder="Deixe em branco se a escola não usa" value={codigoAutenticacao} onChange={(e) => setCodigoAutenticacao(e.target.value)} />
                </div>
              </div>
              <Button onClick={gerarPdf} disabled={gerandoPdf}>
                <FileDown className="h-4 w-4 mr-2" />{gerandoPdf ? "Gerando..." : "Gerar PDF"}
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={anoDialogOpen} onOpenChange={setAnoDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{anoForm?.id ? "Editar Ano Letivo" : "Adicionar Ano Letivo"}</DialogTitle>
          </DialogHeader>
          {anoForm && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="ano-letivo">Ano Letivo</Label>
                  <Input id="ano-letivo" type="number" className="mt-1" value={anoForm.ano_letivo} onChange={(e) => setAnoForm({ ...anoForm, ano_letivo: e.target.value })} />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="serie">Série/Ano</Label>
                  <Input id="serie" className="mt-1" placeholder="Ex: 1º Ano" value={anoForm.serie} onChange={(e) => setAnoForm({ ...anoForm, serie: e.target.value })} />
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <Label htmlFor="estabelecimento">Estabelecimento</Label>
                  <Input id="estabelecimento" className="mt-1" value={anoForm.estabelecimento} onChange={(e) => setAnoForm({ ...anoForm, estabelecimento: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="municipio">Município</Label>
                  <Input id="municipio" className="mt-1" value={anoForm.municipio} onChange={(e) => setAnoForm({ ...anoForm, municipio: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="uf">Estado</Label>
                  <Input id="uf" className="mt-1" maxLength={2} value={anoForm.uf} onChange={(e) => setAnoForm({ ...anoForm, uf: e.target.value.toUpperCase() })} />
                </div>
                <div>
                  <Label htmlFor="carga-bnc">Carga Horária Base Nac. Comum</Label>
                  <Input id="carga-bnc" className="mt-1" placeholder="Ex: 880" value={anoForm.carga_horaria_bnc} onChange={(e) => setAnoForm({ ...anoForm, carga_horaria_bnc: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="carga-diversificada">Carga Horária Parte Diversificada</Label>
                  <Input id="carga-diversificada" className="mt-1" placeholder="Ex: 120" value={anoForm.carga_horaria_diversificada} onChange={(e) => setAnoForm({ ...anoForm, carga_horaria_diversificada: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="carga-total">Carga Horária Total</Label>
                  <Input id="carga-total" className="mt-1" placeholder="Ex: 1000" value={anoForm.carga_horaria_total} onChange={(e) => setAnoForm({ ...anoForm, carga_horaria_total: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="frequencia">Frequência Global (%)</Label>
                  <Input id="frequencia" className="mt-1" placeholder="Ex: 97%" value={anoForm.frequencia_percentual} onChange={(e) => setAnoForm({ ...anoForm, frequencia_percentual: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="resultado">Resultado Final</Label>
                  <Input id="resultado" className="mt-1" placeholder="Ex: APROV" value={anoForm.resultado_final} onChange={(e) => setAnoForm({ ...anoForm, resultado_final: e.target.value })} />
                </div>
              </div>

              <div>
                <Label>Notas finais por disciplina</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Disciplinas vêm do cadastro da escola (tela Disciplinas) - pra acrescentar ou tirar uma, edite lá.
                  Use "-" para disciplina não oferecida nesta série e "F" para avaliação só por frequência.
                </p>
                <div className="mt-2 space-y-3">
                  {gruposNotasComIndice.map((g) => (
                    <div key={g.area}>
                      <p className="text-xs font-medium text-muted-foreground">{g.area}</p>
                      <div className="mt-1 space-y-2">
                        {g.itens.map((n) => {
                          const avulsa = !nomesDisciplinasCadastradas.has(n.disciplina);
                          return (
                            <div key={n.i} className="flex gap-2 items-center">
                              <div className="flex-1 text-sm">
                                {n.disciplina}
                                {avulsa && <span className="text-xs text-amber-600 ml-1">(não está mais no cadastro)</span>}
                              </div>
                              <Input
                                className="w-28" placeholder="Nota"
                                value={n.nota} onChange={(e) => atualizarNota(n.i, "nota", e.target.value)}
                              />
                              {avulsa && (
                                <Button
                                  variant="ghost" size="icon" className="text-destructive shrink-0"
                                  onClick={() => setAnoForm({ ...anoForm, notas: anoForm.notas.filter((_, idx) => idx !== n.i) })}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  {gruposNotasComIndice.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      Nenhuma disciplina cadastrada ainda pra esta escola - cadastre em Disciplinas.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label>Boletim por bimestre</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Preencha só se este for o ano letivo em curso - vai no documento como "Rendimento Escolar no Ano
                  Letivo de {anoForm.ano_letivo || "—"}". Deixe em branco pros anos já fechados.
                </p>
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="turno">Turno</Label>
                    <Input id="turno" className="mt-1" placeholder="Ex: Manhã" value={anoForm.turno} onChange={(e) => setAnoForm({ ...anoForm, turno: e.target.value })} />
                  </div>
                  <div>
                    <Label htmlFor="turma-nome">Turma</Label>
                    <Input id="turma-nome" className="mt-1" value={anoForm.turma_nome} onChange={(e) => setAnoForm({ ...anoForm, turma_nome: e.target.value })} />
                  </div>
                  <div>
                    <Label htmlFor="numero-chamada">Nº Chamada</Label>
                    <Input id="numero-chamada" className="mt-1" value={anoForm.numero_chamada} onChange={(e) => setAnoForm({ ...anoForm, numero_chamada: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="dias-letivos">Dias Letivos</Label>
                      <Input id="dias-letivos" className="mt-1" value={anoForm.dias_letivos} onChange={(e) => setAnoForm({ ...anoForm, dias_letivos: e.target.value })} />
                    </div>
                    <div>
                      <Label htmlFor="faltas">Faltas</Label>
                      <Input id="faltas" className="mt-1" value={anoForm.faltas} onChange={(e) => setAnoForm({ ...anoForm, faltas: e.target.value })} />
                    </div>
                  </div>
                </div>
                <Table className="mt-3">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Componente Curricular</TableHead>
                      <TableHead className="text-center">1º Bim.</TableHead>
                      <TableHead className="text-center">2º Bim.</TableHead>
                      <TableHead className="text-center">3º Bim.</TableHead>
                      <TableHead className="text-center">4º Bim.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...new Set(anoForm.notasBimestrais.map((n) => n.disciplina))].map((disciplina) => (
                      <TableRow key={disciplina}>
                        <TableCell className="text-sm">{disciplina}</TableCell>
                        {[1, 2, 3, 4].map((bimestre) => (
                          <TableCell key={bimestre}>
                            <Input
                              className="w-16 mx-auto" placeholder="Nota"
                              value={anoForm.notasBimestrais.find((n) => n.disciplina === disciplina && n.bimestre === bimestre)?.nota ?? ""}
                              onChange={(e) => atualizarNotaBimestral(disciplina, bimestre, e.target.value)}
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setAnoDialogOpen(false)}>Cancelar</Button>
            <Button disabled={salvandoAno} onClick={salvarAno}>{salvandoAno ? "Salvando..." : "Salvar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
