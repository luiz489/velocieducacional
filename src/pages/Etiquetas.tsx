import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { Tags, Printer } from "lucide-react";

type Turma = { id: string; nome: string; ano_letivo: number };

/** Turma.nome é tipicamente "{SÉRIE} {LETRA}" (ex: "1º ANO A") - tenta separar os dois pra exibir
 * "Série: X   Turma: Y" como a escola está acostumada a ver. Quando não dá pra separar (ex: turmas
 * de Educação Infantil como "MATERNAL 2"), cai tudo em "Série" e deixa "Turma" em branco - os dois
 * campos ficam editáveis antes de imprimir, então o chute errado não trava nada. */
function separarSerieTurma(nomeTurma: string): { serie: string; turma: string } {
  const m = nomeTurma.match(/^(.*\S)\s+([A-Za-zÀ-ÿ])$/);
  if (m) return { serie: m[1], turma: m[2].toUpperCase() };
  return { serie: nomeTurma, turma: "" };
}

export default function Etiquetas() {
  const { escolaAtivaId } = useEscolaAtiva();
  const [turmaId, setTurmaId] = useState("");
  const [serie, setSerie] = useState("");
  const [turmaLabel, setTurmaLabel] = useState("");
  const [gerado, setGerado] = useState(false);

  const { data: turmas } = useQuery({
    queryKey: ["turmas-etiquetas", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("turmas")
        .select("id, nome, ano_letivo")
        .eq("escola_id", escolaAtivaId!)
        .order("ano_letivo", { ascending: false })
        .order("nome");
      if (error) throw error;
      return data as Turma[];
    },
  });

  const turmaSelecionada = turmas?.find((t) => t.id === turmaId);

  useEffect(() => {
    setGerado(false);
    if (!turmaSelecionada) { setSerie(""); setTurmaLabel(""); return; }
    const sep = separarSerieTurma(turmaSelecionada.nome);
    setSerie(sep.serie);
    setTurmaLabel(sep.turma);
  }, [turmaSelecionada?.id]);

  const { data: alunos } = useQuery({
    queryKey: ["alunos-etiquetas", turmaId],
    enabled: !!turmaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("matriculas")
        .select("alunos ( nome, status )")
        .eq("turma_id", turmaId);
      if (error) throw error;
      return (data as any[])
        .filter((m) => m.alunos && m.alunos.status === "Ativo")
        .map((m) => m.alunos.nome as string)
        .sort((a, b) => a.localeCompare(b));
    },
  });

  const handleImprimir = () => window.print();

  return (
    <div className="p-6 space-y-6">
      <div className="print:hidden">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Tags className="h-7 w-7 text-primary" /> Etiquetas de Identificação
        </h1>
        <p className="text-muted-foreground">Gera uma folha com o nome dos alunos de uma turma, pronta pra imprimir e recortar.</p>
      </div>

      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Selecione a turma</CardTitle>
          <CardDescription>A Série e a Turma exibidas na etiqueta vêm do nome da turma - confira ou ajuste antes de gerar.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Turma</Label>
              <Select value={turmaId} onValueChange={setTurmaId}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione a turma" /></SelectTrigger>
                <SelectContent position="item-aligned">
                  {turmas?.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.nome} ({t.ano_letivo})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Série (como vai aparecer na etiqueta)</Label>
              <Input className="mt-1" value={serie} onChange={(e) => setSerie(e.target.value)} disabled={!turmaId} />
            </div>
            <div>
              <Label>Turma (como vai aparecer na etiqueta)</Label>
              <Input className="mt-1" value={turmaLabel} onChange={(e) => setTurmaLabel(e.target.value)} disabled={!turmaId} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setGerado(true)} disabled={!turmaId || !alunos?.length}>
              Gerar Etiquetas
            </Button>
            {gerado && (
              <Button variant="outline" onClick={handleImprimir}>
                <Printer className="h-4 w-4 mr-2" /> Imprimir
              </Button>
            )}
          </div>
          {turmaId && alunos && alunos.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum aluno ativo matriculado nessa turma.</p>
          )}
        </CardContent>
      </Card>

      {gerado && alunos && alunos.length > 0 && (
        <div id="etiquetas-print" className="grid grid-cols-3 gap-3">
          {alunos.map((nome) => (
            <div key={nome} className="border rounded-md p-3 text-center flex flex-col items-center justify-center gap-1 min-h-[26mm]">
              <div className="font-bold text-sm leading-tight uppercase">{nome}</div>
              <div className="text-xs text-muted-foreground">
                Série: {serie || "—"} {turmaLabel && `Turma: ${turmaLabel}`}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
