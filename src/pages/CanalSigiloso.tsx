import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ShieldAlert, UserRound, UserRoundX } from "lucide-react";

type Status = "Aberta" | "Em andamento" | "Resolvida";
const STATUSES: Status[] = ["Aberta", "Em andamento", "Resolvida"];
const STATUS_VARIANT: Record<Status, "default" | "secondary" | "outline"> = {
  "Aberta": "default",
  "Em andamento": "secondary",
  "Resolvida": "outline",
};

type Mensagem = {
  id: string;
  identificado: boolean;
  assunto: string;
  mensagem: string;
  status: Status;
  resposta_escola: string | null;
  created_at: string;
  alunos: { nome: string } | null;
  familia_pessoas: { nome: string | null; telefone: string | null; email: string | null } | null;
};

export default function CanalSigiloso() {
  const { escolaAtivaId } = useEscolaAtiva();
  const qc = useQueryClient();
  const [respostas, setRespostas] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ["canal_sigiloso_staff", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("canal_sigiloso_mensagens")
        .select("id, identificado, assunto, mensagem, status, resposta_escola, created_at, alunos(nome), familia_pessoas(nome, telefone, email)")
        .eq("escola_id", escolaAtivaId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Mensagem[];
    },
  });

  const atualizar = useMutation({
    mutationFn: async ({ id, status, resposta_escola }: { id: string; status?: Status; resposta_escola?: string }) => {
      const { error } = await supabase.from("canal_sigiloso_mensagens").update({ status, resposta_escola }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Atualizado.");
      void qc.invalidateQueries({ queryKey: ["canal_sigiloso_staff", escolaAtivaId] });
    },
    onError: () => toast.error("Não foi possível salvar. Tente de novo."),
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ShieldAlert className="h-7 w-7 text-primary" /> Canal sigiloso
        </h1>
        <p className="text-muted-foreground">
          Mensagens enviadas pelos responsáveis pelo app da família. Quem optou por não se identificar aparece como
          "Anônimo" — não há como descobrir quem foi.
        </p>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Carregando...</p>
      ) : !data?.length ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">Nenhuma mensagem recebida ainda.</CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {data.map((m) => (
            <Card key={m.id}>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      {m.assunto}
                      <Badge variant={STATUS_VARIANT[m.status]}>{m.status}</Badge>
                    </CardTitle>
                    <CardDescription>
                      {m.alunos?.nome ?? "—"} · {new Date(m.created_at).toLocaleString("pt-BR")}
                    </CardDescription>
                  </div>
                  <Select
                    value={m.status}
                    onValueChange={(v) => atualizar.mutate({ id: m.id, status: v as Status })}
                  >
                    <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  {m.identificado ? (
                    <>
                      <UserRound className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{m.familia_pessoas?.nome ?? "Responsável identificado"}</span>
                      {m.familia_pessoas?.telefone && <span className="text-muted-foreground">· {m.familia_pessoas.telefone}</span>}
                      {m.familia_pessoas?.email && <span className="text-muted-foreground">· {m.familia_pessoas.email}</span>}
                    </>
                  ) : (
                    <>
                      <UserRoundX className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-muted-foreground">Anônimo</span>
                    </>
                  )}
                </div>
                <p className="whitespace-pre-wrap rounded-lg bg-muted px-3 py-2 text-sm">{m.mensagem}</p>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Resposta / anotação interna
                  </label>
                  <Textarea
                    placeholder="Visível só pra equipe com permissão de comunicação — o app ainda não mostra isso pro responsável."
                    defaultValue={m.resposta_escola ?? ""}
                    onChange={(e) => setRespostas((r) => ({ ...r, [m.id]: e.target.value }))}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={atualizar.isPending || respostas[m.id] === undefined}
                    onClick={() => atualizar.mutate({ id: m.id, resposta_escola: respostas[m.id] })}
                  >
                    Salvar resposta
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
