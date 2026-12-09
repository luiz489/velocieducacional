import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Plus, MoreHorizontal, BookOpen, Users, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTurmas, type TurmaRow } from "@/hooks/useTurmas";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { exportarContatosPorTurmaPDF, exportarListaAssinaturaPorTurmaPDF } from "@/lib/relatorios";
import { mascaraTelefone } from "@/lib/masks";

function getOcupacaoColor(percent: number) {
  if (percent >= 95) return "destructive" as const;
  if (percent >= 75) return "default" as const;
  return "secondary" as const;
}

function getOcupacaoLabel(percent: number) {
  if (percent >= 100) return "Lotada";
  if (percent >= 90) return "Quase lotada";
  if (percent >= 50) return "Parcial";
  return "Disponível";
}

export default function Turmas() {
  const { turmas, loading, createTurma, updateTurma, deleteTurma } = useTurmas();
  const { escolaAtivaId } = useEscolaAtiva();
  const [search, setSearch] = useState("");
  const [turnoFilter, setTurnoFilter] = useState("todos");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<TurmaRow | null>(null);

  const [nome, setNome] = useState("");
  const [anoLetivo, setAnoLetivo] = useState(String(new Date().getFullYear()));
  const [turno, setTurno] = useState("Manhã");
  const [sala, setSala] = useState("");
  const [vagas, setVagas] = useState("30");
  const [categoriaId, setCategoriaId] = useState("");
  const [professorRegenteId, setProfessorRegenteId] = useState("");
  const [matrizCurricularId, setMatrizCurricularId] = useState("");

  const { data: categorias } = useQuery({
    queryKey: ["categorias", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase.from("categorias").select("id, nome").eq("escola_id", escolaAtivaId!).order("ordem");
      if (error) throw error;
      return data;
    },
  });

  const { data: matrizes } = useQuery({
    queryKey: ["matrizes-ativas", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("matrizes_curriculares")
        .select("id, nome, serie, ano_letivo")
        .eq("escola_id", escolaAtivaId!)
        .eq("ativo", true)
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const { data: professores } = useQuery({
    queryKey: ["professores-ativos", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase.from("professores").select("id, nome").eq("escola_id", escolaAtivaId!).eq("ativo", true).order("nome");
      if (error) throw error;
      return data;
    },
  });

  const [turmaAlunos, setTurmaAlunos] = useState<TurmaRow | null>(null);
  const [alunosDaTurma, setAlunosDaTurma] = useState<{ id: string; nome: string; cpf: string; status_pagamento: string }[]>([]);
  const [loadingAlunos, setLoadingAlunos] = useState(false);
  const [exportandoContatos, setExportandoContatos] = useState(false);
  const [exportandoAssinatura, setExportandoAssinatura] = useState(false);

  const filtered = turmas.filter((t) => {
    const matchSearch =
      t.nome.toLowerCase().includes(search.toLowerCase()) ||
      (t.sala ?? "").toLowerCase().includes(search.toLowerCase());
    const matchTurno = turnoFilter === "todos" || t.turno === turnoFilter;
    return matchSearch && matchTurno;
  });

  const totalVagas = turmas.reduce((s, t) => s + t.vagas_totais, 0);
  const totalMatriculados = turmas.reduce((s, t) => s + t.alunos_matriculados, 0);
  const vagasDisponiveis = totalVagas - totalMatriculados;

  const resetForm = () => {
    setEditing(null);
    setNome("");
    setAnoLetivo(String(new Date().getFullYear()));
    setTurno("Manhã");
    setSala("");
    setVagas("30");
    setCategoriaId("");
    setProfessorRegenteId("");
    setMatrizCurricularId("");
  };

  const openEdit = (t: TurmaRow) => {
    setEditing(t);
    setNome(t.nome);
    setAnoLetivo(String(t.ano_letivo));
    setTurno(t.turno);
    setSala(t.sala ?? "");
    setVagas(String(t.vagas_totais));
    setCategoriaId(t.categoria_id ?? "");
    setProfessorRegenteId(t.professor_regente_id ?? "");
    setMatrizCurricularId(t.matriz_curricular_id ?? "");
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escolaAtivaId || !nome) return;
    setSaving(true);
    const payload = {
      nome,
      ano_letivo: Number(anoLetivo),
      turno,
      sala: sala || null,
      vagas_totais: Number(vagas),
      categoria_id: categoriaId || null,
      professor_regente_id: professorRegenteId || null,
      matriz_curricular_id: matrizCurricularId || null,
    };
    const ok = editing ? await updateTurma(editing.id, payload) : await createTurma(escolaAtivaId, payload);
    setSaving(false);
    if (ok) {
      setDialogOpen(false);
      resetForm();
    }
  };

  const handleDelete = async (t: TurmaRow) => {
    if (!confirm(`Excluir a turma "${t.nome}"? Isso só é possível se não houver alunos matriculados nela.`)) return;
    await deleteTurma(t.id);
  };

  const handleVerAlunos = async (turma: TurmaRow) => {
    setTurmaAlunos(turma);
    setLoadingAlunos(true);
    const { data, error } = await supabase
      .from("matriculas")
      .select("status_pagamento, alunos ( id, nome, cpf )")
      .eq("turma_id", turma.id)
      .eq("escola_id", escolaAtivaId!);
    setLoadingAlunos(false);
    if (error) {
      toast.error("Erro ao carregar alunos: " + error.message);
      return;
    }
    setAlunosDaTurma(
      (data ?? [])
        .filter((m: any) => m.alunos)
        .map((m: any) => ({
          id: m.alunos.id,
          nome: m.alunos.nome,
          cpf: m.alunos.cpf,
          status_pagamento: m.status_pagamento,
        }))
        .sort((a, b) => a.nome.localeCompare(b.nome))
    );
  };

  const handleExportarContatos = async (apenasTurma?: TurmaRow) => {
    if (!escolaAtivaId) return;
    setExportandoContatos(true);
    let query = supabase
      .from("matriculas")
      .select("turma_id, alunos ( nome, status, responsavel_financeiro, telefone_responsavel, email_responsavel )")
      .eq("escola_id", escolaAtivaId);
    if (apenasTurma) query = query.eq("turma_id", apenasTurma.id);
    const { data, error } = await query;
    setExportandoContatos(false);
    if (error) {
      toast.error("Erro ao gerar relatório de contatos: " + error.message);
      return;
    }

    const alunosPorTurma = new Map<string, { nome: string; responsavel_financeiro: string; telefone_responsavel: string | null; email_responsavel: string | null }[]>();
    for (const m of (data ?? []) as any[]) {
      if (!m.alunos || m.alunos.status !== "Ativo") continue;
      const lista = alunosPorTurma.get(m.turma_id) ?? [];
      lista.push({
        nome: m.alunos.nome,
        responsavel_financeiro: m.alunos.responsavel_financeiro,
        telefone_responsavel: m.alunos.telefone_responsavel ? mascaraTelefone(m.alunos.telefone_responsavel) : null,
        email_responsavel: m.alunos.email_responsavel,
      });
      alunosPorTurma.set(m.turma_id, lista);
    }

    exportarContatosPorTurmaPDF(
      (apenasTurma ? [apenasTurma] : [...turmas])
        .sort((a, b) => a.nome.localeCompare(b.nome))
        .map((t) => ({
          nome: t.nome,
          turno: t.turno,
          ano_letivo: t.ano_letivo,
          alunos: (alunosPorTurma.get(t.id) ?? []).sort((a, b) => a.nome.localeCompare(b.nome)),
        }))
    );
  };

  const handleExportarListaAssinatura = async (apenasTurma?: TurmaRow) => {
    if (!escolaAtivaId) return;
    setExportandoAssinatura(true);
    let query = supabase
      .from("matriculas")
      .select("turma_id, alunos ( nome, status, responsavel_financeiro )")
      .eq("escola_id", escolaAtivaId);
    if (apenasTurma) query = query.eq("turma_id", apenasTurma.id);
    const { data, error } = await query;
    setExportandoAssinatura(false);
    if (error) {
      toast.error("Erro ao gerar lista de assinatura: " + error.message);
      return;
    }

    const alunosPorTurma = new Map<string, { nome: string; responsavel_financeiro: string }[]>();
    for (const m of (data ?? []) as any[]) {
      if (!m.alunos || m.alunos.status !== "Ativo") continue;
      const lista = alunosPorTurma.get(m.turma_id) ?? [];
      lista.push({ nome: m.alunos.nome, responsavel_financeiro: m.alunos.responsavel_financeiro });
      alunosPorTurma.set(m.turma_id, lista);
    }

    exportarListaAssinaturaPorTurmaPDF(
      (apenasTurma ? [apenasTurma] : [...turmas])
        .sort((a, b) => a.nome.localeCompare(b.nome))
        .map((t) => ({
          nome: t.nome,
          turno: t.turno,
          ano_letivo: t.ano_letivo,
          alunos: (alunosPorTurma.get(t.id) ?? []).sort((a, b) => a.nome.localeCompare(b.nome)),
        }))
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full max-w-sm" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Turmas</h1>
          <p className="text-sm text-muted-foreground">Gerencie turmas e ocupação de vagas</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={!escolaAtivaId || exportandoContatos}
            onClick={() => handleExportarContatos()}
          >
            <Download className="h-4 w-4 mr-2" />
            {exportandoContatos ? "Gerando..." : "Contatos de Todas as Turmas (PDF)"}
          </Button>
          <Button
            variant="outline"
            disabled={!escolaAtivaId || exportandoAssinatura}
            onClick={() => handleExportarListaAssinatura()}
          >
            <Download className="h-4 w-4 mr-2" />
            {exportandoAssinatura ? "Gerando..." : "Lista de Assinatura - Reunião (PDF)"}
          </Button>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button disabled={!escolaAtivaId} onClick={() => resetForm()}><Plus className="h-4 w-4 mr-2" />Nova Turma</Button>
            </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar Turma" : "Cadastrar Nova Turma"}</DialogTitle>
            </DialogHeader>
            <form className="space-y-4 mt-2" onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="nome">Nome da Turma</Label>
                  <Input id="nome" placeholder="Ex: 5º Ano A" className="mt-1" value={nome} onChange={(e) => setNome(e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="ano_letivo">Ano Letivo</Label>
                  <Input id="ano_letivo" type="number" value={anoLetivo} onChange={(e) => setAnoLetivo(e.target.value)} className="mt-1" required />
                </div>
                <div>
                  <Label htmlFor="turno">Turno</Label>
                  <Select value={turno} onValueChange={setTurno}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Manhã">Manhã</SelectItem>
                      <SelectItem value="Tarde">Tarde</SelectItem>
                      <SelectItem value="Noite">Noite</SelectItem>
                      <SelectItem value="Integral">Integral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="sala">Sala</Label>
                  <Input id="sala" placeholder="Ex: Sala 101" className="mt-1" value={sala} onChange={(e) => setSala(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="vagas">Vagas Totais</Label>
                  <Input id="vagas" type="number" value={vagas} onChange={(e) => setVagas(e.target.value)} className="mt-1" required />
                </div>
                <div>
                  <Label>Categoria/Segmento</Label>
                  <Select value={categoriaId} onValueChange={setCategoriaId}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Opcional" /></SelectTrigger>
                    <SelectContent>
                      {categorias?.map((c) => <SelectItem key={c.id} value={c.id}>{c.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Professor Regente</Label>
                  <Select value={professorRegenteId} onValueChange={setProfessorRegenteId}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Opcional" /></SelectTrigger>
                    <SelectContent>
                      {professores?.map((p) => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label>Matriz Curricular</Label>
                  <Select value={matrizCurricularId} onValueChange={setMatrizCurricularId}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Opcional - qual grade curricular esta turma segue" /></SelectTrigger>
                    <SelectContent>
                      {matrizes?.map((m) => <SelectItem key={m.id} value={m.id}>{m.nome} ({m.serie} - {m.ano_letivo})</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>Cancelar</Button>
                <Button type="submit" disabled={saving}>{saving ? "Salvando..." : editing ? "Salvar Alterações" : "Salvar"}</Button>
              </div>
            </form>
          </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="shadow-sm">
          <CardContent className="pt-5 pb-4 flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total de Turmas</p>
              <p className="text-xl font-bold">{turmas.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-5 pb-4 flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
              <Users className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Alunos Matriculados</p>
              <p className="text-xl font-bold">{totalMatriculados}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-5 pb-4 flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
              <BookOpen className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Vagas Disponíveis</p>
              <p className="text-xl font-bold">{vagasDisponiveis}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar por nome ou sala..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={turnoFilter} onValueChange={setTurnoFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="Manhã">Manhã</SelectItem>
            <SelectItem value="Tarde">Tarde</SelectItem>
            <SelectItem value="Noite">Noite</SelectItem>
            <SelectItem value="Integral">Integral</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Turma</TableHead>
              <TableHead>Ano Letivo</TableHead>
              <TableHead>Turno</TableHead>
              <TableHead className="hidden md:table-cell">Sala</TableHead>
              <TableHead className="hidden lg:table-cell">Regente</TableHead>
              <TableHead>Ocupação</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((turma) => {
              const percent = turma.vagas_totais > 0 ? Math.round((turma.alunos_matriculados / turma.vagas_totais) * 100) : 0;
              return (
                <TableRow key={turma.id}>
                  <TableCell className="font-medium">
                    {turma.nome}
                    {turma.matriz_curricular_nome && (
                      <div className="text-xs text-muted-foreground font-normal">{turma.matriz_curricular_nome}</div>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{turma.ano_letivo}</TableCell>
                  <TableCell>{turma.turno}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{turma.sala ?? "—"}</TableCell>
                  <TableCell className="hidden lg:table-cell text-muted-foreground">{turma.professor_regente_nome ?? "—"}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3 min-w-[140px]">
                      <Progress value={percent} className="h-2 flex-1" />
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {turma.alunos_matriculados}/{turma.vagas_totais}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getOcupacaoColor(percent)}>
                      {getOcupacaoLabel(percent)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleVerAlunos(turma)}>Ver Alunos</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExportarContatos(turma)}>Exportar Contatos (PDF)</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExportarListaAssinatura(turma)}>Lista de Assinatura - Reunião (PDF)</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(turma)}>Editar</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(turma)}>Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Nenhuma turma encontrada.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="text-sm text-muted-foreground">
        Mostrando {filtered.length} de {turmas.length} turmas
      </div>

      <Dialog open={!!turmaAlunos} onOpenChange={(open) => !open && setTurmaAlunos(null)}>
        <DialogContent className="sm:max-w-md max-h-[75vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Alunos — {turmaAlunos?.nome}</DialogTitle>
            <DialogDescription>
              {turmaAlunos && `${turmaAlunos.turno} · Ano letivo ${turmaAlunos.ano_letivo}`}
            </DialogDescription>
          </DialogHeader>
          {loadingAlunos ? (
            <div className="space-y-2 py-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : alunosDaTurma.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Nenhum aluno matriculado nesta turma ainda.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>CPF</TableHead>
                  <TableHead>Pagamento</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alunosDaTurma.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.nome}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{a.cpf || "—"}</TableCell>
                    <TableCell>
                      <Badge variant={
                        a.status_pagamento === "Pago" ? "default" :
                        a.status_pagamento === "Atrasado" ? "destructive" :
                        a.status_pagamento === "Sem cobrança" ? "outline" :
                        "secondary"
                      }>
                        {a.status_pagamento}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
