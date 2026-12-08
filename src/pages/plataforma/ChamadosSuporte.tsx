import { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { LifeBuoy, Lightbulb, Paperclip } from "lucide-react";
import { toast } from "sonner";

type Chamado = {
  id: string;
  tipo: "chamado" | "melhoria";
  descricao: string;
  pergunta_origem: string | null;
  status: "aberto" | "em_andamento" | "resolvido";
  resposta_admin: string | null;
  usuario_nome: string | null;
  usuario_email: string | null;
  created_at: string;
  anexos: string[] | null;
  escolas: { nome: string } | null;
};

function nomeAnexo(caminho: string) {
  return caminho.split("/").pop() ?? caminho;
}

async function abrirAnexo(caminho: string) {
  const { data, error } = await supabase.storage.from("suporte-anexos").createSignedUrl(caminho, 300);
  if (error || !data) {
    toast.error("Não consegui abrir esse anexo.");
    return;
  }
  window.open(data.signedUrl, "_blank");
}

const STATUS_LABEL: Record<Chamado["status"], string> = {
  aberto: "Aberto",
  em_andamento: "Em andamento",
  resolvido: "Resolvido",
};

const STATUS_VARIANT: Record<Chamado["status"], "default" | "secondary" | "outline"> = {
  aberto: "default",
  em_andamento: "secondary",
  resolvido: "outline",
};

function formatarData(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export default function ChamadosSuporte() {
  const qc = useQueryClient();
  const [filtroTipo, setFiltroTipo] = useState<"todos" | "chamado" | "melhoria">("todos");
  const [filtroStatus, setFiltroStatus] = useState<"todos" | Chamado["status"]>("todos");
  const [selecionado, setSelecionado] = useState<Chamado | null>(null);
  const [respostaAdmin, setRespostaAdmin] = useState("");

  const { data: chamados, isLoading } = useQuery({
    queryKey: ["plataforma-chamados-suporte"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("suporte_chamados")
        .select("*, escolas(nome)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as Chamado[];
    },
  });

  const atualizar = useMutation({
    mutationFn: async (payload: { id: string; status: Chamado["status"]; resposta_admin: string | null }) => {
      const { error } = await supabase
        .from("suporte_chamados")
        .update({ status: payload.status, resposta_admin: payload.resposta_admin, updated_at: new Date().toISOString() })
        .eq("id", payload.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Atualizado.");
      qc.invalidateQueries({ queryKey: ["plataforma-chamados-suporte"] });
      setSelecionado(null);
    },
    onError: () => toast.error("Não consegui salvar. Tente novamente."),
  });

  const abrirDetalhe = (c: Chamado) => {
    setSelecionado(c);
    setRespostaAdmin(c.resposta_admin ?? "");
  };

  const lista = (chamados ?? []).filter(
    (c) => (filtroTipo === "todos" || c.tipo === filtroTipo) && (filtroStatus === "todos" || c.status === filtroStatus)
  );

  const abertos = (chamados ?? []).filter((c) => c.status !== "resolvido").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <LifeBuoy className="h-6 w-6" /> Central de Chamados
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Chamados e sugestões de melhoria enviados pelo pessoal das escolas, direto da Central de Suporte.
          {abertos > 0 && <span className="ml-1 font-medium text-foreground">{abertos} em aberto.</span>}
        </p>
      </div>

      <div className="flex gap-3">
        <Select value={filtroTipo} onValueChange={(v) => setFiltroTipo(v as typeof filtroTipo)}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            <SelectItem value="chamado">Chamados</SelectItem>
            <SelectItem value="melhoria">Sugestões</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filtroStatus} onValueChange={(v) => setFiltroStatus(v as typeof filtroStatus)}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os status</SelectItem>
            <SelectItem value="aberto">Aberto</SelectItem>
            <SelectItem value="em_andamento">Em andamento</SelectItem>
            <SelectItem value="resolvido">Resolvido</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8" />
                <TableHead>Descrição</TableHead>
                <TableHead>Escola</TableHead>
                <TableHead>Quem enviou</TableHead>
                <TableHead>Quando</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Carregando…</TableCell></TableRow>
              )}
              {!isLoading && !lista.length && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Nenhum chamado ou sugestão por aqui.</TableCell></TableRow>
              )}
              {lista.map((c) => (
                <TableRow key={c.id} className="cursor-pointer" onClick={() => abrirDetalhe(c)}>
                  <TableCell>
                    {c.tipo === "chamado" ? (
                      <LifeBuoy className="h-4 w-4 text-destructive" />
                    ) : (
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                    )}
                  </TableCell>
                  <TableCell className="max-w-md truncate">
                    {c.descricao}
                    {!!c.anexos?.length && <Paperclip className="ml-1.5 inline h-3 w-3 text-muted-foreground" />}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.escolas?.nome ?? "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.usuario_nome ?? c.usuario_email ?? "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatarData(c.created_at)}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[c.status]}>{STATUS_LABEL[c.status]}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selecionado} onOpenChange={(open) => !open && setSelecionado(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selecionado?.tipo === "chamado" ? (
                <><LifeBuoy className="h-4 w-4 text-destructive" /> Chamado</>
              ) : (
                <><Lightbulb className="h-4 w-4 text-amber-500" /> Sugestão de melhoria</>
              )}
            </DialogTitle>
            <DialogDescription>
              {selecionado?.escolas?.nome ?? "Escola não identificada"} · {selecionado && formatarData(selecionado.created_at)}
              {" · "}
              {selecionado?.usuario_nome ?? selecionado?.usuario_email}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-md border bg-muted/40 p-3 text-sm">{selecionado?.descricao}</div>

            {!!selecionado?.anexos?.length && (
              <div className="flex flex-wrap gap-1.5">
                {selecionado.anexos.map((caminho) => (
                  <button
                    key={caminho}
                    onClick={() => abrirAnexo(caminho)}
                    className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs hover:text-primary"
                  >
                    <Paperclip className="h-3 w-3" />
                    <span className="max-w-[180px] truncate">{nomeAnexo(caminho)}</span>
                  </button>
                ))}
              </div>
            )}

            {selecionado?.pergunta_origem && (
              <p className="text-xs text-muted-foreground">
                Pergunta feita à IA antes disso: <span className="italic">"{selecionado.pergunta_origem}"</span>
              </p>
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={selecionado?.status}
                onValueChange={(v) => selecionado && setSelecionado({ ...selecionado, status: v as Chamado["status"] })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="aberto">Aberto</SelectItem>
                  <SelectItem value="em_andamento">Em andamento</SelectItem>
                  <SelectItem value="resolvido">Resolvido</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Observação interna (opcional)</label>
              <Textarea
                value={respostaAdmin}
                onChange={(e) => setRespostaAdmin(e.target.value)}
                placeholder="O que foi feito ou decidido sobre isso"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              disabled={!selecionado || atualizar.isPending}
              onClick={() =>
                selecionado &&
                atualizar.mutate({ id: selecionado.id, status: selecionado.status, resposta_admin: respostaAdmin || null })
              }
            >
              {atualizar.isPending ? "Salvando…" : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
