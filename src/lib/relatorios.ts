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

/** Colore as células de resultado (médias e situação) da tabela do boletim - compartilhado entre
 * o layout bimestral e o simplificado, que só diferem nas colunas que existem. */
function didParseCellBoletim(
  data: any,
  cols: { COLS_MEDIA: number[]; COL_FALTAS: number; COL_FREQ: number; COL_SITUACAO: number },
) {
  if (data.section !== "body") return;
  const { COLS_MEDIA, COL_FALTAS, COL_FREQ, COL_SITUACAO } = cols;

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
}

export function gerarBoletim(
  aluno: { nome: string; turma: string; ano_letivo?: number },
  notas: NotaBoletim[],
  modelo: "bimestral" | "simplificado" = "bimestral",
) {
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

  if (modelo === "simplificado") {
    // AV1 + AV2 + recuperação única -> Média Final (sem o par de colunas de semestre do bimestral).
    const COLS_MEDIA = [3];
    const COL_FALTAS = 4;
    const COL_FREQ = 5;
    const COL_SITUACAO = 6;

    const tableBody = notas.map((n) => {
      const porConceito = n.tipo_avaliacao === "conceito";
      const faltas = (n.faltas_b1 ?? 0) + (n.faltas_b2 ?? 0) + (n.faltas_b3 ?? 0) + (n.faltas_b4 ?? 0);
      return [
        n.disciplina,
        porConceito ? n.conceito_b1 ?? "—" : num(n.nota_b1),
        porConceito ? n.conceito_b2 ?? "—" : num(n.nota_b2),
        porConceito ? "—" : num(n.media_final),
        String(faltas),
        `${n.frequencia.toFixed(0)}%`,
        porConceito ? "—" : n.situacao,
      ];
    });

    autoTable(doc, {
      startY: y,
      margin: { left: 14, right: 14 },
      head: [["Disciplina", "AV1", "AV2", "Média Final", "Faltas", "Freq.", "Situação"]],
      body: tableBody,
      styles: { fontSize: 7, cellPadding: 2.5, halign: "center", font: "helvetica" },
      headStyles: { fillColor: [26, 54, 93], textColor: 255, fontStyle: "bold", fontSize: 7 },
      columnStyles: {
        0: { halign: "left", fontStyle: "bold", cellWidth: 40 },
        3: { fillColor: [238, 241, 246] },
        6: { cellWidth: 24 },
      },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      didParseCell: (data) => didParseCellBoletim(data, { COLS_MEDIA, COL_FALTAS, COL_FREQ, COL_SITUACAO }),
    });
  } else {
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
      didParseCell: (data) => didParseCellBoletim(data, { COLS_MEDIA, COL_FALTAS, COL_FREQ, COL_SITUACAO }),
    });
  }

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

interface HistoricoEscolarNota {
  disciplina: string;
  area_conhecimento: string;
  nota: string;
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
  frequencia_percentual: string;
  resultado_final: string;
  notas: HistoricoEscolarNota[];
}

interface HistoricoEscolarDados {
  escola: {
    nome: string;
    cnpj: string;
    cie: string;
    inep: string;
    linha1: string;
    linha2: string;
    orgao_regional: string;
    ato_legal: string;
    endereco: string;
    observacoes: string;
    diretor_nome: string;
    diretor_rg: string;
    logoDataUrl: string;
    logoFormato: string;
    logoAspectRatio: number;
  };
  aluno: {
    nome: string;
    data_nascimento: string;
    ra: string;
    rg: string;
    nacionalidade: string;
    naturalidade_cidade: string;
    naturalidade_uf: string;
    nome_mae: string;
    nome_pai: string;
  };
  anos: HistoricoEscolarAno[];
  /** Catálogo real de disciplinas da escola (tela Disciplinas), já ordenado - substitui a antiga
   * lista fixa da Base Nacional Comum e o catálogo à parte de Parte Diversificada. */
  disciplinas: { nome: string; area_conhecimento: string }[];
  tipo: "conclusao" | "prosseguimento";
  serie_concluida_ou_atual: string;
  serie_seguinte: string;
  ano_referencia: number;
  cidade_emissao: string;
  data_emissao: string;
  codigo_autenticacao: string;
  /** Rendimento por bimestre - só existe pro ano letivo em curso, nunca pros anos já fechados. */
  boletim?: {
    turno: string;
    turma_nome: string;
    numero_chamada: string;
    dias_letivos: string;
    faltas: string;
    notas: { disciplina: string; bimestre: number; nota: string }[];
  };
}

const HISTORICO_SERIES = ["1º Ano", "2º Ano", "3º Ano", "4º Ano", "5º Ano", "6º Ano", "7º Ano", "8º Ano", "9º Ano"];
const HISTORICO_BORDA: [number, number, number] = [0, 0, 0];
const HISTORICO_FAIXA: [number, number, number] = [255, 255, 255];
const HISTORICO_NAVY: [number, number, number] = [0, 0, 0];

/** Extrai o número inicial de uma série/ano (ex: "6º Ano" -> índice 5) para posicionar a coluna certa
 * na grade de 1º a 9º Ano, independente de como a escola escreveu a série daquele ano letivo. */
function indiceSerieHistorico(serie: string): number {
  const m = serie.match(/(\d+)/);
  if (!m) return -1;
  const n = Number(m[1]);
  return n >= 1 && n <= 9 ? n - 1 : -1;
}

const AREA_DIVERSIFICADA_HISTORICO = "Parte Diversificada";

/** Agrupa as disciplinas em Base Nacional Comum x Parte Diversificada (não mais por área de
 * conhecimento individual) - só entra em "Parte Diversificada" quem está marcado assim no cadastro
 * de Disciplinas; todo o resto cai em Base Nacional Comum, igual ao modelo oficial que as escolas
 * conhecem. Acrescenta no fim qualquer disciplina usada em algum ano letivo / boletim que não esteja
 * mais no catálogo atual (ex.: disciplina desativada ou removida depois) - sem isso, notas já
 * lançadas sumiriam do documento. */
function agruparDisciplinasBncDiversificada(
  catalogo: { nome: string; area_conhecimento: string }[],
  anos: HistoricoEscolarAno[],
  boletim?: { notas: { disciplina: string }[] },
): { area: string; componentes: string[] }[] {
  const gruposMap = new Map<string, string[]>();
  const conhecidas = new Set<string>();
  const bucket = (area: string) => (area === AREA_DIVERSIFICADA_HISTORICO ? "PARTE DIVERSIFICADA" : "BASE NACIONAL COMUM");
  const adicionar = (nome: string, area: string) => {
    if (conhecidas.has(nome)) return;
    conhecidas.add(nome);
    const b = bucket(area);
    if (!gruposMap.has(b)) gruposMap.set(b, []);
    gruposMap.get(b)!.push(nome);
  };
  for (const d of catalogo) adicionar(d.nome, d.area_conhecimento);
  for (const ano of anos) for (const n of ano.notas) adicionar(n.disciplina, n.area_conhecimento);
  if (boletim) for (const n of boletim.notas) adicionar(n.disciplina, "");
  // Base Nacional Comum sempre antes de Parte Diversificada, independente da ordem de cadastro.
  return ["BASE NACIONAL COMUM", "PARTE DIVERSIFICADA"]
    .filter((a) => gruposMap.has(a))
    .map((area) => ({ area, componentes: gruposMap.get(area)! }));
}

/** Barra de título de uma seção numerada do Histórico Escolar (fundo cinza-azulado, texto navy em
 * negrito), compacta pra tudo caber numa folha A4 só - este documento nunca pode paginar. */
function addFaixaSecaoHistorico(doc: jsPDF, titulo: string, y: number): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setFillColor(...HISTORICO_FAIXA);
  doc.rect(14, y, pageWidth - 28, 5, "F");
  doc.setDrawColor(...HISTORICO_BORDA);
  doc.rect(14, y, pageWidth - 28, 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...HISTORICO_NAVY);
  doc.text(titulo, 16, y + 3.6);
  doc.setTextColor(0, 0, 0);
  return y + 5;
}

/** Desenha uma caixa com borda ao redor de um bloco de texto livre (Observações e Certificado). */
function addCaixaTexto(doc: jsPDF, texto: string, y: number, fonteNormal = 7.5): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const largura = pageWidth - 28;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(fonteNormal);
  const linhas = texto ? doc.splitTextToSize(texto, largura - 6) : ["—"];
  const altura = linhas.length * (fonteNormal * 0.4) + 4;
  doc.setDrawColor(...HISTORICO_BORDA);
  doc.rect(14, y, largura, altura);
  doc.text(linhas, 17, y + 4);
  return y + altura;
}

/** Cabeçalho institucional do Histórico Escolar - texto livre por escola (sem nada fixo de governo,
 * já que as escolas atendidas são particulares, não estaduais), dentro de uma caixa com borda. */
function addCabecalhoHistoricoEscolar(doc: jsPDF, d: HistoricoEscolarDados): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const yCaixaInicio = 8;
  let y = yCaixaInicio + 4;
  const centro = (texto: string, tamanho: number, negrito: boolean) => {
    doc.setFont("helvetica", negrito ? "bold" : "normal");
    doc.setFontSize(tamanho);
    doc.text(texto, pageWidth / 2, y, { align: "center" });
    y += tamanho <= 7 ? 3 : 3.8;
  };
  const { escola } = d;
  if (escola.linha1) centro(escola.linha1, 9, true);
  if (escola.linha2) centro(escola.linha2, 8, true);
  if (escola.orgao_regional) centro(escola.orgao_regional.toUpperCase(), 7, false);
  const codigos = [escola.cie ? `CIE: ${escola.cie}` : null, escola.inep ? `INEP: ${escola.inep}` : null].filter(Boolean).join(" / ");
  centro(codigos ? `${escola.nome.toUpperCase()} – ${codigos}` : escola.nome.toUpperCase(), 8, true);
  if (escola.ato_legal) centro(escola.ato_legal, 7, false);
  if (escola.endereco) centro(escola.endereco, 7, false);

  const yCaixaFim = y + 1.5;
  doc.setDrawColor(...HISTORICO_BORDA);
  doc.rect(14, yCaixaInicio, pageWidth - 28, yCaixaFim - yCaixaInicio);

  if (escola.logoDataUrl) {
    const alturaLogo = Math.min(yCaixaFim - yCaixaInicio - 3, 20);
    const larguraLogo = Math.min(alturaLogo * (escola.logoAspectRatio || 1), 22);
    doc.addImage(escola.logoDataUrl, escola.logoFormato || "PNG", 17, yCaixaInicio + 1.5, larguraLogo, alturaLogo);
  }

  const yTitulo = yCaixaFim + 2;
  doc.setFillColor(...HISTORICO_FAIXA);
  doc.rect(14, yTitulo, pageWidth - 28, 9, "F");
  doc.rect(14, yTitulo, pageWidth - 28, 9);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...HISTORICO_NAVY);
  doc.text("HISTÓRICO ESCOLAR", pageWidth / 2, yTitulo + 4, { align: "center" });
  doc.setFontSize(8);
  doc.text(escola.nome.toUpperCase(), pageWidth / 2, yTitulo + 7.5, { align: "center" });
  doc.setTextColor(0, 0, 0);

  return yTitulo + 9 + 2;
}

/** Gera o Histórico Escolar (Ensino Fundamental), modelo genérico usado por qualquer escola, nas
 * variantes Conclusão ou Prosseguimento. Documento oficial: sempre numa única folha A4, nunca pode
 * paginar - por isso o layout inteiro é compacto (fontes pequenas, colunas largas o bastante pra não
 * quebrar linha) em vez de confortável. */
export function gerarHistoricoEscolarPDF(d: HistoricoEscolarDados) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = addCabecalhoHistoricoEscolar(doc, d);

  // ---------- Seção 1: Identificação ----------
  y = addFaixaSecaoHistorico(doc, "IDENTIFICAÇÃO DO(A) ALUNO(A)", y);

  type CampoIdent = { label: string; value: string; colSpan?: number };
  const linhasIdent: CampoIdent[][] = [
    [
      { label: "Nome Completo", value: d.aluno.nome, colSpan: 3 },
      { label: "RA", value: d.aluno.ra || "—" },
    ],
    [
      { label: "Data de Nascimento", value: formatarDataBR(d.aluno.data_nascimento) },
      { label: "Município/UF", value: [d.aluno.naturalidade_cidade, d.aluno.naturalidade_uf].filter(Boolean).join("/") || "—" },
      { label: "Nacionalidade", value: d.aluno.nacionalidade || "—" },
      { label: "RG", value: d.aluno.rg || "—" },
    ],
    [
      { label: "Filiação", value: [d.aluno.nome_mae, d.aluno.nome_pai].filter(Boolean).join(" e ") || "—", colSpan: 4 },
    ],
  ];
  const identInfo = new Map<string, { label: string; value: string }>();
  const identBody = linhasIdent.map((linha, rIdx) => {
    let col = 0;
    return linha.map((c) => {
      identInfo.set(`${rIdx}:${col}`, { label: c.label, value: c.value });
      const cell = { content: "", colSpan: c.colSpan ?? 1 };
      col += c.colSpan ?? 1;
      return cell;
    });
  });
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    body: identBody,
    theme: "grid",
    styles: { fontSize: 8, cellPadding: 1, minCellHeight: 8.5, lineColor: HISTORICO_BORDA, lineWidth: 0.2 },
    didDrawCell: (data) => {
      const info = identInfo.get(`${data.row.index}:${data.column.index}`);
      if (!info) return;
      const { x, y: cy, width } = data.cell;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(5.5);
      doc.setTextColor(100, 110, 120);
      doc.text(info.label, x + 1.5, cy + 3);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(20, 20, 20);
      doc.text(info.value, x + 1.5, cy + 7, { maxWidth: width - 3 });
      doc.setTextColor(0, 0, 0);
    },
  });
  y = (doc as any).lastAutoTable.finalY + 2.5;

  // ---------- Seção 2: Componentes Curriculares ----------
  y = addFaixaSecaoHistorico(doc, "COMPONENTES CURRICULARES E RENDIMENTO ESCOLAR", y);

  const colunaPorIndice: (HistoricoEscolarAno | undefined)[] = new Array(9).fill(undefined);
  for (const ano of d.anos) {
    const idx = indiceSerieHistorico(ano.serie);
    if (idx >= 0) colunaPorIndice[idx] = ano;
  }
  const notaDe = (ano: HistoricoEscolarAno | undefined, componente: string) => {
    if (!ano) return "-";
    const alvo = componente.trim().toLowerCase();
    const encontrada = ano.notas.find((n) => n.disciplina.trim().toLowerCase() === alvo);
    return encontrada?.nota?.trim() || "-";
  };

  const grupos = agruparDisciplinasBncDiversificada(d.disciplinas, d.anos, d.boletim);

  // A quantidade de disciplinas agora vem do cadastro da escola, não de uma lista fixa pequena -
  // uma escola com catálogo grande (ou com o boletim por bimestre também presente, que repete a
  // mesma lista numa segunda tabela) pode não caber no espaço que uma lista fixa sempre coube. Por
  // isso a fonte das duas tabelas de disciplina diminui automaticamente conforme o total de linhas
  // cresce, pra esse documento nunca precisar de uma segunda folha.
  const totalDisciplinas = grupos.reduce((soma, g) => soma + g.componentes.length, 0);
  const linhasTabelasDisciplina = totalDisciplinas + (d.boletim ? totalDisciplinas : 0);
  const fonteTabelaDisciplina = linhasTabelasDisciplina > 36 ? 4.3 : linhasTabelasDisciplina > 24 ? 5 : linhasTabelasDisciplina > 14 ? 5.5 : 6;
  const paddingTabelaDisciplina = linhasTabelasDisciplina > 36 ? 0.1 : linhasTabelasDisciplina > 24 ? 0.2 : linhasTabelasDisciplina > 14 ? 0.35 : 0.5;

  // A coluna "Área" vira uma faixa estreita com o rótulo (BASE NACIONAL COMUM / PARTE
  // DIVERSIFICADA) escrito na vertical, igual ao modelo da escola - autoTable não gira texto
  // sozinho, então o conteúdo da célula fica vazio e o rótulo é desenhado por cima em didDrawCell,
  // usando esse mapa pra saber qual rótulo cai em qual linha onde o rowSpan começa.
  const areaPorLinha = new Map<number, string>();
  const corpoComponentes: (string | { content: string; rowSpan?: number; colSpan?: number })[][] = [];
  for (const g of grupos) {
    g.componentes.forEach((componente, idx) => {
      const linha: (string | { content: string; rowSpan?: number; colSpan?: number })[] = [];
      if (idx === 0) {
        areaPorLinha.set(corpoComponentes.length, g.area);
        linha.push({ content: "", rowSpan: g.componentes.length });
      }
      linha.push(componente, ...colunaPorIndice.map((ano) => notaDe(ano, componente)));
      corpoComponentes.push(linha);
    });
  }

  // Média geral do ano em curso (todas as notas numéricas lançadas na grade), igual ao "OBS. Média"
  // que a escola está acostumada a ver no rodapé da tabela de componentes.
  const todasAsNotas = corpoComponentes
    .flatMap((linha) => linha.slice(-9))
    .map((v) => (typeof v === "string" ? parseFloat(v.replace(",", ".")) : NaN))
    .filter((n) => !isNaN(n));
  const mediaGeralHistorico = todasAsNotas.length
    ? (todasAsNotas.reduce((s, n) => s + n, 0) / todasAsNotas.length).toFixed(1).replace(".", ",")
    : null;

  const colStylesComponentes: Record<number, { halign: "left" | "center"; cellWidth?: number }> = {
    0: { halign: "center", cellWidth: 8 },
    1: { halign: "left", cellWidth: 40 },
  };
  for (let i = 2; i < 11; i++) colStylesComponentes[i] = { halign: "center" };

  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [
      [
        { content: "", rowSpan: 2 },
        { content: "DISCIPLINAS", rowSpan: 2 },
        { content: "Anos Iniciais", colSpan: 5 },
        { content: "Anos Finais", colSpan: 4 },
      ],
      HISTORICO_SERIES,
    ],
    body: [
      ...corpoComponentes,
      [{ content: "Carga Horária Base Nacional Comum (Horas)", colSpan: 2 }, ...colunaPorIndice.map((a) => a?.carga_horaria_bnc?.trim() || "-")],
      [{ content: "Carga Horária Parte Diversificada (Horas)", colSpan: 2 }, ...colunaPorIndice.map((a) => a?.carga_horaria_diversificada?.trim() || "-")],
      [{ content: "Carga Horária Total (Horas)", colSpan: 2 }, ...colunaPorIndice.map((a) => a?.carga_horaria_total?.trim() || "-")],
      [{ content: "Frequência Global (%)", colSpan: 2 }, ...colunaPorIndice.map((a) => a?.frequencia_percentual?.trim() || "-")],
      [{ content: "Resultado Final", colSpan: 2 }, ...colunaPorIndice.map((a) => a?.resultado_final?.trim() || "-")],
    ],
    theme: "grid",
    styles: { fontSize: fonteTabelaDisciplina, cellPadding: paddingTabelaDisciplina, font: "helvetica", halign: "center", lineColor: HISTORICO_BORDA, lineWidth: 0.2, overflow: "hidden" },
    columnStyles: colStylesComponentes,
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: "bold", fontSize: fonteTabelaDisciplina - 0.5, halign: "center", lineColor: HISTORICO_BORDA, lineWidth: 0.2 },
    didParseCell: (data) => {
      if (data.section === "body" && data.row.index >= corpoComponentes.length) {
        data.cell.styles.fontStyle = "bold";
        if (data.column.index === 0) data.cell.styles.halign = "left";
      }
    },
    didDrawCell: (data) => {
      if (data.section !== "body" || data.column.index !== 0) return;
      const area = areaPorLinha.get(data.row.index);
      if (!area) return;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 0, 0);
      // O rótulo vertical precisa caber dentro da altura da própria célula (que varia com quantas
      // disciplinas tem em cada grupo) - reduz a fonte até o texto caber, pra nunca vazar pra fora
      // da caixa, tipo quando "Parte Diversificada" tem só 1 ou 2 disciplinas.
      const alturaDisponivel = data.cell.height - 2;
      let fonteLabel = 5.5;
      doc.setFontSize(fonteLabel);
      while (doc.getTextWidth(area) > alturaDisponivel && fonteLabel > 3) {
        fonteLabel -= 0.3;
        doc.setFontSize(fonteLabel);
      }
      doc.text(area, data.cell.x + data.cell.width / 2 + 1, data.cell.y + data.cell.height / 2, {
        angle: 90,
        align: "center",
      });
    },
  });
  y = (doc as any).lastAutoTable.finalY + 1.5;
  if (mediaGeralHistorico) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.text(`OBS. Média ${mediaGeralHistorico}`, 14, y + 2);
    y += 3.5;
  } else {
    y += 1;
  }

  // ---------- Seção 3: Estudos Realizados ----------
  const anosOrdenados = [...d.anos].sort((a, b) => a.ano_letivo - b.ano_letivo);
  y = addFaixaSecaoHistorico(doc, "ESTUDOS REALIZADOS", y);
  autoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Ano/Série", "Ano Letivo", "Estabelecimento de Ensino", "Município", "UF"]],
    body: anosOrdenados.map((a) => [a.serie, String(a.ano_letivo), a.estabelecimento, a.municipio || "—", a.uf || "—"]),
    theme: "grid",
    styles: { fontSize: 6.5, cellPadding: 1, font: "helvetica", lineColor: HISTORICO_BORDA, lineWidth: 0.2 },
    headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: "bold", fontSize: 6.5, lineColor: HISTORICO_BORDA, lineWidth: 0.2 },
  });
  y = (doc as any).lastAutoTable.finalY + 2.5;

  // ---------- Seção 3b: Rendimento Escolar por bimestre (só o ano letivo em curso) ----------
  if (d.boletim) {
    const b = d.boletim;
    y = addFaixaSecaoHistorico(doc, `RENDIMENTO ESCOLAR NO ANO LETIVO DE ${d.ano_referencia}`, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    const cabecalhoBoletim = [
      `Turno: ${b.turno || "—"}`,
      `Ensino Fundamental, Ano: ${d.ano_referencia}`,
      `Turma: ${b.turma_nome || "—"}`,
      `Nº Chamada: ${b.numero_chamada || "—"}`,
    ].join("     ");
    doc.text(cabecalhoBoletim, 14, y + 3);
    y += 4.5;

    // Mesmo catálogo da Seção 2 (já com os avulsos incluídos) - sempre mostra todas as disciplinas
    // da escola, com "-" onde não tem nota lançada, em vez de só as que têm bimestre preenchido.
    const disciplinasBoletim = grupos.flatMap((g) => g.componentes);
    const notaBoletimDe = (disciplina: string, bimestre: number) =>
      b.notas.find((n) => n.disciplina === disciplina && n.bimestre === bimestre)?.nota?.trim() || "-";

    autoTable(doc, {
      startY: y,
      margin: { left: 14, right: 14 },
      head: [["DISCIPLINAS", "1º Bim.", "2º Bim.", "3º Bim.", "4º Bim."]],
      body: disciplinasBoletim.map((disc) => [disc, ...[1, 2, 3, 4].map((bim) => notaBoletimDe(disc, bim))]),
      theme: "grid",
      styles: { fontSize: fonteTabelaDisciplina, cellPadding: paddingTabelaDisciplina, font: "helvetica", halign: "center", lineColor: HISTORICO_BORDA, lineWidth: 0.2 },
      columnStyles: { 0: { halign: "left", cellWidth: 55 } },
      headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: "bold", fontSize: fonteTabelaDisciplina - 0.5, halign: "center", lineColor: HISTORICO_BORDA, lineWidth: 0.2 },
    });
    y = (doc as any).lastAutoTable.finalY + 1.5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.text(`Dias Letivos: ${b.dias_letivos || "—"}     Faltas: ${b.faltas || "—"}`, 14, y + 2.5);
    y += 3.5;
  }

  if (d.escola.observacoes) {
    y = addFaixaSecaoHistorico(doc, "OBSERVAÇÕES E FUNDAMENTAÇÃO LEGAL", y);
    y = addCaixaTexto(doc, d.escola.observacoes, y, 6.5) + 2.5;
  }

  y = addFaixaSecaoHistorico(doc, d.tipo === "conclusao" ? "CERTIFICADO DE CONCLUSÃO" : "CERTIFICADO DE PROSSEGUIMENTO", y);

  const declaracao = d.tipo === "conclusao"
    ? `Certificamos que ${d.aluno.nome}, RA ${d.aluno.ra || "—"}, concluiu o Ensino Fundamental no ano letivo de ${d.ano_referencia}, estando apto(a) ao prosseguimento de estudos no ${d.serie_seguinte}.`
    : `Certificamos que ${d.aluno.nome}, RA ${d.aluno.ra || "—"}, está apto(a) ao prosseguimento dos estudos no ${d.serie_seguinte}, no ano letivo de ${d.ano_referencia + 1}.`;
  y = addCaixaTexto(doc, declaracao, y, 8);
  y += 3;

  if (d.codigo_autenticacao) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.text(`Código de Autenticação Eletrônica: ${d.codigo_autenticacao}`, 14, y);
    y += 4;
  }

  // Caixa pontilhada com CNPJ/nome/endereço da escola, do lado esquerdo, na mesma altura da
  // cidade/data de emissão à direita - identifica quem emitiu o documento.
  if (d.escola.cnpj || d.escola.endereco) {
    const boxWidth = 75;
    const boxHeight = 13;
    doc.setLineDashPattern([1, 1], 0);
    doc.setDrawColor(0, 0, 0);
    doc.rect(14, y - 3, boxWidth, boxHeight);
    doc.setLineDashPattern([], 0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    let cy = y;
    if (d.escola.cnpj) { doc.text(d.escola.cnpj, 17, cy); cy += 2.5; }
    doc.setFont("helvetica", "bold");
    doc.text(d.escola.nome.toUpperCase(), 17, cy, { maxWidth: boxWidth - 6 });
    cy += 4.5;
    doc.setFont("helvetica", "normal");
    if (d.escola.endereco) doc.text(d.escola.endereco, 17, cy, { maxWidth: boxWidth - 6 });
  }

  doc.setFontSize(8);
  doc.text(`${d.cidade_emissao}, ${formatarDataBR(d.data_emissao)}`, pageWidth - 14, y, { align: "right" });
  y += 10;

  doc.setDrawColor(100, 110, 120);
  doc.line(pageWidth / 2 - 45, y, pageWidth / 2 + 45, y);
  y += 3.5;
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.text(d.escola.diretor_nome || "—", pageWidth / 2, y, { align: "center" });
  y += 3.2;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.text(`Diretor(a) de Escola${d.escola.diretor_rg ? ` – RG ${d.escola.diretor_rg}` : ""}`, pageWidth / 2, y, { align: "center" });

  doc.save(`historico_escolar_${d.aluno.nome.replace(/\s+/g, "_").toLowerCase()}.pdf`);
}
