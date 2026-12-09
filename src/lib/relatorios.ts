import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/** Formata uma data no formato YYYY-MM-DD sem sofrer deslocamento de fuso
 * horário (o bug clássico de "um dia a menos" ao usar `new Date(...)` direto
 * com string de data pura, que o JS interpreta como UTC). */
function formatarDataBR(dataISO: string | null | undefined): string {
  if (!dataISO) return "—";
  const [ano, mes, dia] = dataISO.split("-");
  if (!ano || !mes || !dia) return dataISO;
  return `${dia}/${mes}/${ano}`;
}

interface ParcelaFinanceiro {
  descricao: string;
  valor: number;
  data_vencimento: string;
  status: string;
}

interface AlunoData {
  nome: string;
  cpf: string;
  data_nascimento: string;
  endereco: string;
  responsavel: string;
  telefone_responsavel?: string;
  email_responsavel?: string;
  turma: string;
  ano_letivo?: number;
  status: string;
  parcelas?: ParcelaFinanceiro[];
}

interface NotaBoletim {
  disciplina: string;
  tipo_avaliacao: string;
  nota_b1: number | null;
  nota_b2: number | null;
  nota_b3: number | null;
  nota_b4: number | null;
  conceito_b1: string | null;
  conceito_b2: string | null;
  conceito_b3: string | null;
  conceito_b4: string | null;
  recuperacao_1sem: number | null;
  recuperacao_2sem: number | null;
  faltas_b1: number | null;
  faltas_b2: number | null;
  faltas_b3: number | null;
  faltas_b4: number | null;
  resultado_1sem: number | null;
  resultado_2sem: number | null;
  media_final: number | null;
  situacao: string;
  frequencia: number;
}

function addHeader(doc: jsPDF, title: string) {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Navy header bar
  doc.setFillColor(26, 54, 93); // --primary navy
  doc.rect(0, 0, pageWidth, 38, "F");

  // School name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Veloci Educacional", 14, 16);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Sistema de Gestão Escolar", 14, 24);

  // Report title
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(title, pageWidth - 14, 16, { align: "right" });

  // Date
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(`Emitido em: ${new Date().toLocaleDateString("pt-BR")}`, pageWidth - 14, 24, { align: "right" });

  // Accent line
  doc.setFillColor(59, 130, 246); // info blue
  doc.rect(0, 38, pageWidth, 2, "F");

  doc.setTextColor(0, 0, 0);
}

function addFooter(doc: jsPDF) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const totalPages = doc.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(245, 247, 250);
    doc.rect(0, pageHeight - 18, pageWidth, 18, "F");
    doc.setDrawColor(220, 225, 230);
    doc.line(0, pageHeight - 18, pageWidth, pageHeight - 18);

    doc.setFontSize(7);
    doc.setTextColor(120, 130, 140);
    doc.text("Veloci Educacional • Documento gerado automaticamente", 14, pageHeight - 7);
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - 14, pageHeight - 7, { align: "right" });
  }
}

function addSectionTitle(doc: jsPDF, title: string, y: number): number {
  doc.setFillColor(240, 244, 248);
  doc.roundedRect(14, y, doc.internal.pageSize.getWidth() - 28, 10, 2, 2, "F");
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(26, 54, 93);
  doc.text(title, 18, y + 7);
  doc.setTextColor(0, 0, 0);
  return y + 16;
}

function addFieldRow(doc: jsPDF, fields: { label: string; value: string }[], y: number, colWidth?: number): number {
  const startX = 18;
  const width = colWidth || (doc.internal.pageSize.getWidth() - 36) / fields.length;

  fields.forEach((field, i) => {
    const x = startX + i * width;
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 110, 120);
    doc.text(field.label, x, y);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 40, 50);
    doc.text(field.value || "—", x, y + 6);
  });

  return y + 14;
}

export function gerarFichaAluno(aluno: AlunoData) {
  const doc = new jsPDF();
  addHeader(doc, "Ficha do Aluno");

  let y = 50;

  // Personal data
  y = addSectionTitle(doc, "Dados Pessoais", y);
  y = addFieldRow(doc, [
    { label: "Nome Completo", value: aluno.nome },
    { label: "CPF", value: aluno.cpf },
  ], y);
  y = addFieldRow(doc, [
    { label: "Data de Nascimento", value: formatarDataBR(aluno.data_nascimento) },
    { label: "Status", value: aluno.status },
  ], y);
  y = addFieldRow(doc, [
    { label: "Endereço", value: aluno.endereco || "Não informado" },
  ], y);

  y += 4;

  // Academic data
  y = addSectionTitle(doc, "Dados Acadêmicos", y);
  y = addFieldRow(doc, [
    { label: "Turma Atual", value: aluno.turma || "Sem matrícula ativa" },
    { label: "Ano Letivo", value: aluno.ano_letivo ? String(aluno.ano_letivo) : "—" },
  ], y);

  y += 4;

  // Guardian data
  y = addSectionTitle(doc, "Responsável Financeiro", y);
  y = addFieldRow(doc, [
    { label: "Nome", value: aluno.responsavel },
    { label: "Telefone", value: aluno.telefone_responsavel || "Não informado" },
  ], y);
  y = addFieldRow(doc, [
    { label: "E-mail", value: aluno.email_responsavel || "Não informado" },
  ], y);

  y += 8;

  // Financial summary
  y = addSectionTitle(doc, "Situação Financeira", y);
  const parcelas = aluno.parcelas ?? [];
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Descrição", "Valor", "Vencimento", "Status"]],
    body: parcelas.length > 0
      ? parcelas.map((p) => [
          p.descricao,
          `R$ ${Number(p.valor).toFixed(2)}`,
          formatarDataBR(p.data_vencimento),
          p.status,
        ])
      : [["Nenhuma parcela lançada para este aluno", "—", "—", "—"]],
    styles: { fontSize: 8, cellPadding: 3, font: "helvetica" },
    headStyles: { fillColor: [26, 54, 93], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    columnStyles: {
      3: {
        fontStyle: "bold",
      },
    },
    didParseCell(data) {
      if (data.section === "body" && data.column.index === 3) {
        if (data.cell.raw === "Pago") {
          data.cell.styles.textColor = [34, 139, 34];
        } else if (data.cell.raw === "Atrasado") {
          data.cell.styles.textColor = [220, 38, 38];
        } else {
          data.cell.styles.textColor = [180, 140, 20];
        }
      }
    },
  });

  // Signature area
  const sigY = doc.internal.pageSize.getHeight() - 50;
  doc.setDrawColor(180, 185, 190);
  doc.line(14, sigY, 95, sigY);
  doc.line(115, sigY, 196, sigY);
  doc.setFontSize(8);
  doc.setTextColor(100, 110, 120);
  doc.text("Assinatura do Responsável", 54, sigY + 5, { align: "center" });
  doc.text("Assinatura da Secretaria", 155, sigY + 5, { align: "center" });

  addFooter(doc);
  doc.save(`ficha_${aluno.nome.replace(/\s+/g, "_").toLowerCase()}.pdf`);
}

export function gerarBoletim(aluno: { nome: string; turma: string; ano_letivo?: number }, notas: NotaBoletim[]) {
  const doc = new jsPDF();
  addHeader(doc, "Boletim Escolar");

  let y = 50;

  // Student info
  y = addSectionTitle(doc, "Identificação do Aluno", y);
  y = addFieldRow(doc, [
    { label: "Nome do Aluno", value: aluno.nome },
    { label: "Turma", value: aluno.turma },
    { label: "Ano Letivo", value: aluno.ano_letivo ? String(aluno.ano_letivo) : "—" },
  ], y);

  y += 4;

  // Grades table
  y = addSectionTitle(doc, "Desempenho Acadêmico", y);

  const num = (v: number | null) => (v !== null ? v.toFixed(1) : "—");
  // Colunas de resultado (semestres, final) ganham cor por faixa de nota.
  const COLS_MEDIA = [4, 8, 9];
  const COL_FALTAS = 10;
  const COL_FREQ = 11;
  const COL_SITUACAO = 12;

  const tableBody = notas.map((n) => {
    const porConceito = n.tipo_avaliacao === "conceito";
    const faltas = (n.faltas_b1 ?? 0) + (n.faltas_b2 ?? 0) + (n.faltas_b3 ?? 0) + (n.faltas_b4 ?? 0);
    return [
      n.disciplina,
      porConceito ? n.conceito_b1 ?? "—" : num(n.nota_b1),
      porConceito ? n.conceito_b2 ?? "—" : num(n.nota_b2),
      porConceito ? "—" : num(n.recuperacao_1sem),
      porConceito ? "—" : num(n.resultado_1sem),
      porConceito ? n.conceito_b3 ?? "—" : num(n.nota_b3),
      porConceito ? n.conceito_b4 ?? "—" : num(n.nota_b4),
      porConceito ? "—" : num(n.recuperacao_2sem),
      porConceito ? "—" : num(n.resultado_2sem),
      porConceito ? "—" : num(n.media_final),
      String(faltas),
      `${n.frequencia.toFixed(0)}%`,
      porConceito ? "—" : n.situacao,
    ];
  });

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [[
      "Disciplina", "1º bim", "2º bim", "Rec. 1º", "1º sem",
      "3º bim", "4º bim", "Rec. 2º", "2º sem", "Final",
      "Faltas", "Freq.", "Situação",
    ]],
    body: tableBody,
    styles: { fontSize: 6.5, cellPadding: 2, halign: "center", font: "helvetica" },
    headStyles: { fillColor: [26, 54, 93], textColor: 255, fontStyle: "bold", fontSize: 6 },
    columnStyles: {
      0: { halign: "left", fontStyle: "bold", cellWidth: 30 },
      4: { fillColor: [238, 241, 246] },
      8: { fillColor: [238, 241, 246] },
      9: { fillColor: [238, 241, 246] },
      12: { cellWidth: 20 },
    },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    didParseCell(data) {
      if (data.section !== "body") return;

      if (data.column.index === COL_SITUACAO) {
        data.cell.styles.fontStyle = "bold";
        const val = data.cell.raw as string;
        if (val === "Aprovado") data.cell.styles.textColor = [34, 139, 34];
        else if (val === "Reprovado") data.cell.styles.textColor = [220, 38, 38];
        else if (val === "Recuperação") data.cell.styles.textColor = [180, 140, 20];
        else data.cell.styles.textColor = [100, 110, 120];
      }

      if (COLS_MEDIA.includes(data.column.index)) {
        const val = parseFloat(data.cell.raw as string);
        if (!isNaN(val)) {
          data.cell.styles.fontStyle = "bold";
          if (val >= 7) data.cell.styles.textColor = [34, 139, 34];
          else if (val >= 5) data.cell.styles.textColor = [180, 140, 20];
          else data.cell.styles.textColor = [220, 38, 38];
        }
      }

      if (data.column.index === COL_FREQ) {
        const val = parseFloat(data.cell.raw as string);
        if (!isNaN(val) && val < 75) {
          data.cell.styles.textColor = [220, 38, 38];
          data.cell.styles.fontStyle = "bold";
        }
      }

      if (data.column.index === COL_FALTAS && Number(data.cell.raw) > 0) {
        data.cell.styles.textColor = [100, 110, 120];
      }
    },
  });

  // Summary
  const finalY = (doc as any).lastAutoTable.finalY + 10;
  const comNota = notas.filter((n) => n.tipo_avaliacao !== "conceito");
  const fechadas = comNota.filter((n) => n.media_final !== null);
  const aprovadas = comNota.filter((n) => n.situacao === "Aprovado").length;
  // Enquanto o ano não fecha, a média geral sai dos resultados de semestre já apurados.
  const apuradas = comNota.flatMap((n) =>
    [n.media_final ?? n.resultado_2sem ?? n.resultado_1sem].filter((v): v is number => v !== null),
  );
  const mediaGeral = apuradas.reduce((s, v) => s + v, 0) / (apuradas.length || 1);
  const freqGeral = notas.reduce((s, n) => s + n.frequencia, 0) / (notas.length || 1);

  let sy = addSectionTitle(doc, "Resumo Geral", finalY);

  // Summary cards
  const cardWidth = (doc.internal.pageSize.getWidth() - 28 - 16) / 3;
  const cards = [
    { label: "Média Geral", value: mediaGeral.toFixed(1), color: mediaGeral >= 7 ? [34, 139, 34] : mediaGeral >= 5 ? [180, 140, 20] : [220, 38, 38] },
    { label: "Frequência Geral", value: `${freqGeral.toFixed(1)}%`, color: freqGeral >= 75 ? [34, 139, 34] : [220, 38, 38] },
    {
      label: fechadas.length ? "Disciplinas Aprovadas" : "Disciplinas em Curso",
      value: fechadas.length ? `${aprovadas}/${fechadas.length}` : String(comNota.length),
      color: [26, 54, 93],
    },
  ];

  cards.forEach((card, i) => {
    const cx = 14 + i * (cardWidth + 8);
    doc.setFillColor(245, 247, 250);
    doc.roundedRect(cx, sy, cardWidth, 24, 3, 3, "F");
    doc.setDrawColor(220, 225, 230);
    doc.roundedRect(cx, sy, cardWidth, 24, 3, 3, "S");

    doc.setFontSize(7);
    doc.setTextColor(100, 110, 120);
    doc.text(card.label, cx + cardWidth / 2, sy + 8, { align: "center" });

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(card.color[0], card.color[1], card.color[2]);
    doc.text(card.value, cx + cardWidth / 2, sy + 19, { align: "center" });
  });

  // Signature area
  const sigY = doc.internal.pageSize.getHeight() - 50;
  doc.setDrawColor(180, 185, 190);
  doc.setFont("helvetica", "normal");
  doc.line(14, sigY, 75, sigY);
  doc.line(80, sigY, 140, sigY);
  doc.line(145, sigY, 196, sigY);
  doc.setFontSize(7);
  doc.setTextColor(100, 110, 120);
  doc.text("Diretor(a)", 44, sigY + 5, { align: "center" });
  doc.text("Coordenador(a)", 110, sigY + 5, { align: "center" });
  doc.text("Responsável", 170, sigY + 5, { align: "center" });

  addFooter(doc);
  doc.save(`boletim_${aluno.nome.replace(/\s+/g, "_").toLowerCase()}.pdf`);
}

interface LancamentoExport {
  aluno_nome: string;
  responsavel: string;
  descricao: string;
  tipo: string;
  valor: number;
  data_vencimento: string;
  data_pagamento: string | null;
  status: string;
}

/** Exporta a lista de Contas a Receber (Financeiro) já filtrada como está na tela, com o resumo por status. */
export function exportarFinanceiroPDF(
  lancamentos: LancamentoExport[],
  resumo: { recebido: number; pendente: number; atrasado: number; inadimplencia: number }
) {
  const doc = new jsPDF({ orientation: "landscape" });
  addHeader(doc, "Contas a Receber");

  const fmt = (v: number) => `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

  let y = 48;
  y = addSectionTitle(doc, "Resumo", y);
  y = addFieldRow(doc, [
    { label: "Recebido", value: fmt(resumo.recebido) },
    { label: "Pendente", value: fmt(resumo.pendente) },
    { label: "Em Atraso", value: fmt(resumo.atrasado) },
    { label: "Inadimplência", value: `${resumo.inadimplencia.toFixed(1)}%` },
  ], y);

  y += 6;
  y = addSectionTitle(doc, `Lançamentos (${lancamentos.length})`, y);

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Aluno", "Responsável", "Descrição", "Tipo", "Valor", "Vencimento", "Pagamento", "Status"]],
    body: lancamentos.map((l) => [
      l.aluno_nome,
      l.responsavel,
      l.descricao,
      l.tipo,
      fmt(l.valor),
      formatarDataBR(l.data_vencimento),
      l.data_pagamento ? formatarDataBR(l.data_pagamento) : "—",
      l.status,
    ]),
    styles: { fontSize: 8, cellPadding: 3, font: "helvetica" },
    headStyles: { fillColor: [26, 54, 93], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 7) {
        const status = String(data.cell.raw);
        if (status === "Pago") data.cell.styles.textColor = [34, 139, 34];
        else if (status === "Atrasado") data.cell.styles.textColor = [220, 38, 38];
        else data.cell.styles.textColor = [180, 140, 20];
      }
    },
  });

  addFooter(doc);
  doc.save(`contas_a_receber_${new Date().toISOString().slice(0, 10)}.pdf`);
}

interface AlunoContato {
  nome: string;
  responsavel_financeiro: string;
  telefone_responsavel: string | null;
  email_responsavel: string | null;
}

interface TurmaContatos {
  nome: string;
  turno: string;
  ano_letivo: number;
  alunos: AlunoContato[];
}

/** Exporta, num único PDF, os alunos e o contato do responsável financeiro de cada turma (uma tabela por turma). */
export function exportarContatosPorTurmaPDF(turmas: TurmaContatos[]) {
  const doc = new jsPDF();
  addHeader(doc, "Contatos por Turma");

  let y = 48;
  for (const turma of turmas) {
    if (y > doc.internal.pageSize.getHeight() - 50) {
      doc.addPage();
      y = 20;
    }
    y = addSectionTitle(doc, `${turma.nome} — ${turma.turno} (${turma.ano_letivo})`, y);

    autoTable(doc, {
      startY: y,
      margin: { left: 14, right: 14 },
      head: [["Aluno", "Responsável", "Telefone", "E-mail"]],
      body: turma.alunos.length > 0
        ? turma.alunos.map((a) => [
            a.nome,
            a.responsavel_financeiro,
            a.telefone_responsavel || "—",
            a.email_responsavel || "—",
          ])
        : [["Nenhum aluno matriculado nesta turma", "—", "—", "—"]],
      styles: { fontSize: 8, cellPadding: 3, font: "helvetica" },
      headStyles: { fillColor: [26, 54, 93], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 247, 250] },
    });

    y = (doc as any).lastAutoTable.finalY + 10;
  }

  addFooter(doc);
  doc.save(`contatos_por_turma_${new Date().toISOString().slice(0, 10)}.pdf`);
}

interface AlunoAssinatura {
  nome: string;
  responsavel_financeiro: string;
}

interface TurmaAssinatura {
  nome: string;
  turno: string;
  ano_letivo: number;
  alunos: AlunoAssinatura[];
}

/** Lista por turma (uma tabela por turma, um PDF só) com uma linha em branco para o responsável
 * assinar — usada em reunião de pais e mestres, pra confirmar presença/recebimento de informes. */
export function exportarListaAssinaturaPorTurmaPDF(turmas: TurmaAssinatura[]) {
  const doc = new jsPDF();
  addHeader(doc, "Lista de Assinatura - Reunião de Pais e Mestres");

  let y = 48;
  for (const turma of turmas) {
    if (y > doc.internal.pageSize.getHeight() - 50) {
      doc.addPage();
      y = 20;
    }
    y = addSectionTitle(doc, `${turma.nome} — ${turma.turno} (${turma.ano_letivo})`, y);

    autoTable(doc, {
      startY: y,
      margin: { left: 14, right: 14 },
      head: [["Nº", "Aluno", "Responsável", "Assinatura"]],
      body: turma.alunos.length > 0
        ? turma.alunos.map((a, i) => [String(i + 1), a.nome, a.responsavel_financeiro, ""])
        : [["—", "Nenhum aluno matriculado nesta turma", "—", ""]],
      styles: { fontSize: 8, cellPadding: 3, font: "helvetica", minCellHeight: 10 },
      headStyles: { fillColor: [26, 54, 93], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      columnStyles: {
        0: { cellWidth: 10, halign: "center" },
        3: { cellWidth: 55 },
      },
      didParseCell(data) {
        if (data.section === "body" && data.column.index === 3) data.cell.styles.lineWidth = 0;
      },
      didDrawCell(data) {
        if (data.section === "body" && data.column.index === 3 && turma.alunos.length > 0) {
          doc.setDrawColor(180, 185, 190);
          doc.line(
            data.cell.x + 4, data.cell.y + data.cell.height - 3,
            data.cell.x + data.cell.width - 4, data.cell.y + data.cell.height - 3
          );
        }
      },
    });

    y = (doc as any).lastAutoTable.finalY + 10;
  }

  addFooter(doc);
  doc.save(`lista_assinatura_reuniao_${new Date().toISOString().slice(0, 10)}.pdf`);
}

interface HistoricoEscolarAno {
  ano_letivo: number;
  serie: string;
  estabelecimento: string;
  municipio: string;
  uf: string;
  carga_horaria_bnc: string;
  carga_horaria_diversificada: string;
  carga_horaria_total: string;
  notas: { disciplina: string; nota: string }[];
}

interface HistoricoEscolarDados {
  escola: {
    nome: string;
    orgao_regional: string;
    ato_legal: string;
    endereco: string;
    diretor_nome: string;
    secretario_nome: string;
    media_promocao: number;
  };
  aluno: {
    nome: string;
    data_nascimento: string;
    ra: string;
    nacionalidade: string;
    naturalidade_cidade: string;
    naturalidade_uf: string;
  };
  anos: HistoricoEscolarAno[];
  tipo: "conclusao" | "prosseguimento";
  serie_concluida_ou_atual: string;
  serie_seguinte: string;
  ano_referencia: number;
  cidade_emissao: string;
  data_emissao: string;
}

/** Cabeçalho institucional do Histórico Escolar (modelo oficial da Secretaria de Educação), distinto
 * do cabeçalho navy dos relatórios do sistema - este precisa parecer um documento oficial do governo. */
function addCabecalhoHistoricoEscolar(doc: jsPDF, escola: HistoricoEscolarDados["escola"]): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 14;
  const centro = (texto: string, tamanho: number, negrito: boolean) => {
    doc.setFont("helvetica", negrito ? "bold" : "normal");
    doc.setFontSize(tamanho);
    doc.text(texto, pageWidth / 2, y, { align: "center" });
    y += tamanho <= 8 ? 4 : 5;
  };
  centro("GOVERNO DO ESTADO DE SÃO PAULO", 11, true);
  centro("SECRETARIA DE ESTADO DA EDUCAÇÃO", 10, true);
  if (escola.orgao_regional) centro(escola.orgao_regional.toUpperCase(), 9, false);
  centro(escola.nome.toUpperCase(), 10, true);
  if (escola.ato_legal) centro(escola.ato_legal, 8, false);
  if (escola.endereco) centro(escola.endereco, 8, false);
  y += 2;
  doc.setDrawColor(0, 0, 0);
  doc.line(14, y, pageWidth - 14, y);
  y += 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("HISTÓRICO ESCOLAR — ENSINO FUNDAMENTAL", pageWidth / 2, y, { align: "center" });
  return y + 8;
}

/** Gera o Histórico Escolar oficial (Ensino Fundamental), nas variantes Conclusão ou Prosseguimento. */
export function gerarHistoricoEscolarPDF(d: HistoricoEscolarDados) {
  const doc = new jsPDF();
  let y = addCabecalhoHistoricoEscolar(doc, d.escola);

  y = addFieldRow(doc, [
    { label: "Nome do(a) aluno(a)", value: d.aluno.nome },
    { label: "Nascimento", value: formatarDataBR(d.aluno.data_nascimento) },
  ], y);
  y = addFieldRow(doc, [
    { label: "RG/RA", value: d.aluno.ra || "—" },
    { label: "Nacionalidade", value: d.aluno.nacionalidade || "—" },
    { label: "Naturalidade", value: [d.aluno.naturalidade_cidade, d.aluno.naturalidade_uf].filter(Boolean).join(" / ") || "—" },
  ], y);
  y += 4;

  const anos = [...d.anos].sort((a, b) => a.ano_letivo - b.ano_letivo);

  // Ordem das disciplinas: a do ano mais recente primeiro, depois quem sobrar dos anos anteriores.
  const disciplinasOrdem: string[] = [];
  for (const ano of [...anos].reverse()) {
    for (const n of ano.notas) {
      if (!disciplinasOrdem.includes(n.disciplina)) disciplinasOrdem.push(n.disciplina);
    }
  }

  y = addSectionTitle(doc, "Resultados dos Estudos Realizados no Ensino Fundamental", y);
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Disciplinas", ...anos.map((a) => a.serie)]],
    body: [
      ...disciplinasOrdem.map((disciplina) => [
        disciplina,
        ...anos.map((a) => a.notas.find((n) => n.disciplina === disciplina)?.nota || "—"),
      ]),
      ["Carga Horária Base Nacional Comum", ...anos.map((a) => a.carga_horaria_bnc || "—")],
      ["Carga Horária Parte Diversificada", ...anos.map((a) => a.carga_horaria_diversificada || "—")],
      ["Total Carga Horária", ...anos.map((a) => a.carga_horaria_total || "—")],
    ],
    styles: { fontSize: 8, cellPadding: 2.5, font: "helvetica" },
    headStyles: { fillColor: [26, 54, 93], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    didParseCell: (data) => {
      if (data.section === "body" && data.row.index >= disciplinasOrdem.length) data.cell.styles.fontStyle = "bold";
    },
  });
  y = (doc as any).lastAutoTable.finalY + 4;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.text(`Média para Promoção: ${d.escola.media_promocao.toFixed(1)}`, 14, y);
  y += 8;

  y = addSectionTitle(doc, "Estudos Realizados no Ensino Fundamental", y);
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Ano", "Série/Ano", "Estabelecimento", "Município", "Estado"]],
    body: anos.map((a) => [String(a.ano_letivo), a.serie, a.estabelecimento, a.municipio || "—", a.uf || "—"]),
    styles: { fontSize: 8, cellPadding: 3, font: "helvetica" },
    headStyles: { fillColor: [26, 54, 93], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [245, 247, 250] },
  });
  y = (doc as any).lastAutoTable.finalY + 10;

  if (y > doc.internal.pageSize.getHeight() - 70) {
    doc.addPage();
    y = 20;
  }

  const declaracao = d.tipo === "conclusao"
    ? `O(a) diretor(a) do(a) ${d.escola.nome} declara, nos termos do inciso VII, Artigo 24 da Lei 9394/96, que o(a) aluno(a) ${d.aluno.nome} concluiu o ${d.serie_concluida_ou_atual} do Ensino Fundamental de 9 anos, no ano letivo de ${d.ano_referencia}, estando apto(a) a prosseguir os estudos no ${d.serie_seguinte} do Ensino Fundamental de 9 anos, no ano letivo de ${d.ano_referencia + 1}.`
    : `O(a) diretor(a) do(a) ${d.escola.nome} declara que o(a) aluno(a) ${d.aluno.nome}, RA ${d.aluno.ra || "—"}, está apto(a) ao prosseguimento dos estudos no ${d.serie_seguinte} do Ensino Fundamental de 9 anos, no ano letivo de ${d.ano_referencia + 1}.`;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const larguraTexto = doc.internal.pageSize.getWidth() - 28;
  const linhas = doc.splitTextToSize(declaracao, larguraTexto);
  doc.text(linhas, 14, y);
  y += linhas.length * 5 + 10;

  doc.setFontSize(9);
  doc.text(`${d.cidade_emissao}, ${formatarDataBR(d.data_emissao)}`, doc.internal.pageSize.getWidth() - 14, y, { align: "right" });
  y += 20;

  doc.setDrawColor(100, 110, 120);
  doc.line(20, y, 95, y);
  doc.line(115, y, 190, y);
  y += 5;
  doc.setFontSize(8);
  doc.text(`Secretário(a) de Escola${d.escola.secretario_nome ? `: ${d.escola.secretario_nome}` : ""}`, 57.5, y, { align: "center" });
  doc.text(`Diretor(a) de Escola${d.escola.diretor_nome ? `: ${d.escola.diretor_nome}` : ""}`, 152.5, y, { align: "center" });

  doc.save(`historico_escolar_${d.aluno.nome.replace(/\s+/g, "_").toLowerCase()}.pdf`);
}
