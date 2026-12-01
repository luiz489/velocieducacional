import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { UserRoundCheck } from "lucide-react";

type Linha = {
  id: string;
  nome: string;
  parentesco: string;
  documento: string | null;
  telefone: string | null;
  observacao: string | null;
  created_at: string;
  alunos: { nome: string } | null;
};

export default function AutorizadosBuscar() {
  const { escolaAtivaId } = useEscolaAtiva();
  const [busca, setBusca] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["autorizados_buscar_staff", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("autorizados_buscar")
        .select("id, nome, parentesco, documento, telefone, observacao, created_at, alunos(nome)")
        .eq("escola_id", escolaAtivaId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Linha[];
    },
  });

  const filtradas = (data ?? []).filter((l) => {
    if (!busca.trim()) return true;
    const termo = busca.trim().toLowerCase();
    return l.alunos?.nome.toLowerCase().includes(termo) || l.nome.toLowerCase().includes(termo);
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <UserRoundCheck className="h-7 w-7 text-primary" /> Quem pode buscar
        </h1>
        <p className="text-muted-foreground">
          Pessoas que o responsável autorizou, pelo app da família, a buscar o aluno — além de pai, mãe e responsável
          já cadastrados na matrícula. Confira aqui na hora da saída.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Autorizados</CardTitle>
          <CardDescription>Cadastrados e mantidos pelo próprio responsável no app — esta tela é só de consulta.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Buscar por aluno ou nome da pessoa..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="max-w-sm"
          />
          {isLoading ? (
            <p className="text-muted-foreground">Carregando...</p>
          ) : !filtradas.length ? (
            <p className="text-muted-foreground">Nenhum autorizado cadastrado ainda.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Aluno</TableHead>
                  <TableHead>Pessoa autorizada</TableHead>
                  <TableHead>Relação</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead>Documento</TableHead>
                  <TableHead>Observação</TableHead>
                  <TableHead>Cadastrado em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtradas.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-medium">{l.alunos?.nome ?? "—"}</TableCell>
                    <TableCell>{l.nome}</TableCell>
                    <TableCell>{l.parentesco}</TableCell>
                    <TableCell>{l.telefone ?? "—"}</TableCell>
                    <TableCell>{l.documento ?? "—"}</TableCell>
                    <TableCell className="max-w-xs truncate" title={l.observacao ?? ""}>{l.observacao ?? "—"}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {new Date(l.created_at).toLocaleDateString("pt-BR")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
