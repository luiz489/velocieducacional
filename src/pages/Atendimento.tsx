import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { supabase } from "@/integrations/supabase/client";
import {
  chamarAtendimentoConfigurar,
  enviarMensagemAtendimento,
  type AtendimentoConversa,
  type AtendimentoMensagem,
} from "@/lib/atendimento";
import { Bot, Loader2, MessageCircle, Send, User, UserCog } from "lucide-react";

type EstadoAtendimento = {
  habilitado: boolean;
  atendimento_ativo: boolean;
  instrucoes_extras: string | null;
  numero_teste: string | null;
};

function nomeOuTelefone(c: AtendimentoConversa) {
  return c.contato_nome?.trim() || c.telefone;
}

function horaCurta(iso: string) {
  const d = new Date(iso);
  const hoje = new Date();
  const mesmoDia = d.toDateString() === hoje.toDateString();
  return mesmoDia ? d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("pt-BR");
}

export default function Atendimento() {
  const { escolaAtivaId } = useEscolaAtiva();
  const qc = useQueryClient();

  // --- Configuração (ligar/desligar IA, instruções extras) ---
  const { data: estado } = useQuery({
    queryKey: ["atendimento-status", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: () => chamarAtendimentoConfigurar<EstadoAtendimento>("status", {}, escolaAtivaId),
  });

  const [instrucoes, setInstrucoes] = useState("");
  useEffect(() => { setInstrucoes(estado?.instrucoes_extras ?? ""); }, [estado?.instrucoes_extras]);

  const [numeroTeste, setNumeroTeste] = useState("");
  useEffect(() => { setNumeroTeste(estado?.numero_teste ?? ""); }, [estado?.numero_teste]);

  const ativarMut = useMutation({
    mutationFn: (ativar: boolean) => chamarAtendimentoConfigurar(ativar ? "ativar" : "desativar", {}, escolaAtivaId),
    onSuccess: (_r, ativar) => {
      toast.success(ativar ? "Atendimento por IA ativado." : "Atendimento por IA desativado.");
      qc.invalidateQueries({ queryKey: ["atendimento-status", escolaAtivaId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const salvarInstrucoesMut = useMutation({
    mutationFn: () => chamarAtendimentoConfigurar("salvar_instrucoes", { instrucoes_extras: instrucoes }, escolaAtivaId),
    onSuccess: () => { toast.success("Instruções salvas."); qc.invalidateQueries({ queryKey: ["atendimento-status", escolaAtivaId] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const salvarNumeroTesteMut = useMutation({
    mutationFn: () => chamarAtendimentoConfigurar<{ numero_teste: string | null }>("salvar_numero_teste", { numero_teste: numeroTeste }, escolaAtivaId),
    onSuccess: (r) => {
      toast.success(r.numero_teste ? "Modo de teste ativado." : "Modo de teste desativado — a IA volta a responder todo mundo.");
      qc.invalidateQueries({ queryKey: ["atendimento-status", escolaAtivaId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // --- Lista de conversas ---
  const [conversaId, setConversaId] = useState<string | null>(null);

  const { data: conversas } = useQuery({
    queryKey: ["atendimento-conversas", escolaAtivaId],
    enabled: !!escolaAtivaId,
    refetchInterval: 10_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("atendimento_conversas" as any)
        .select("*").eq("escola_id", escolaAtivaId!).eq("status", "aberta").order("ultima_mensagem_em", { ascending: false }).limit(50);
      if (error) throw error;
      return data as unknown as AtendimentoConversa[];
    },
  });

  useEffect(() => {
    if (!conversaId && conversas && conversas.length > 0) setConversaId(conversas[0].id);
  }, [conversas, conversaId]);
  const conversaAtual = conversas?.find((c) => c.id === conversaId) ?? null;

  // --- Mensagens da conversa selecionada ---
  const { data: mensagens } = useQuery({
    queryKey: ["atendimento-mensagens", conversaId],
    enabled: !!conversaId,
    refetchInterval: 5_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("atendimento_mensagens" as any)
        .select("*").eq("conversa_id", conversaId!).order("created_at", { ascending: true }).limit(200);
      if (error) throw error;
      return data as unknown as AtendimentoMensagem[];
    },
  });

  const fimDaLista = useRef<HTMLDivElement>(null);
  useEffect(() => { fimDaLista.current?.scrollIntoView({ block: "end" }); }, [mensagens, conversaId]);

  const handoffMut = useMutation({
    mutationFn: async (modo: "ia" | "humano") => {
      const { error } = await supabase.from("atendimento_conversas" as any).update({ modo }).eq("id", conversaId!);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const [texto, setTexto] = useState("");
  const enviarMut = useMutation({
    mutationFn: () => enviarMensagemAtendimento(conversaId!, texto.trim()),
    onSuccess: () => {
      setTexto("");
      qc.invalidateQueries({ queryKey: ["atendimento-mensagens", conversaId] });
      qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function enviar() {
    if (!texto.trim() || enviarMut.isPending) return;
    enviarMut.mutate();
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Atendimento</h1>
        <p className="text-muted-foreground">Caixa de entrada do WhatsApp com um agente de IA respondendo pais e responsáveis.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bot className="h-4 w-4" /> Atendimento por IA</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!estado?.habilitado ? (
            <p className="text-sm text-muted-foreground">
              Conecte o WhatsApp em <strong>Avisos por WhatsApp</strong> primeiro — o Atendimento usa o mesmo número.
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="text-sm font-medium">Responder automaticamente com IA</p>
                  <p className="text-xs text-muted-foreground">
                    Quando ligado, a IA responde as mensagens novas. Você pode assumir qualquer conversa a qualquer momento.
                  </p>
                </div>
                <Switch
                  checked={!!estado?.atendimento_ativo}
                  disabled={ativarMut.isPending}
                  onCheckedChange={(v) => ativarMut.mutate(v)}
                />
              </div>
              <div className={`space-y-2 rounded-md border p-3 ${estado?.numero_teste ? "border-amber-400 bg-amber-50" : ""}`}>
                <p className="text-sm font-medium">Número de teste (opcional)</p>
                <p className="text-xs text-muted-foreground">
                  Enquanto preenchido, a IA responde automaticamente <strong>só pra esse número</strong>. As demais
                  conversas continuam aparecendo aqui normalmente, só sem resposta automática — o time responde na mão.
                  Deixe vazio pra IA responder todo mundo.
                </p>
                <div className="flex gap-2">
                  <Input
                    className="max-w-xs"
                    placeholder="Ex.: (17) 99233-7474 ou 38182376742955@lid"
                    value={numeroTeste}
                    onChange={(e) => setNumeroTeste(e.target.value)}
                  />
                  <Button size="sm" variant="outline" disabled={salvarNumeroTesteMut.isPending} onClick={() => salvarNumeroTesteMut.mutate()}>
                    {salvarNumeroTesteMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
                  </Button>
                </div>
                {!!estado?.numero_teste && (
                  <p className="text-xs font-medium text-amber-700">
                    Modo de teste ativo — só {estado.numero_teste} recebe resposta automática agora.
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Instruções extras para a IA (opcional)</p>
                <Textarea
                  rows={3}
                  placeholder="Ex.: horário de atendimento humano, informações que a IA deve sempre passar, etc."
                  value={instrucoes}
                  onChange={(e) => setInstrucoes(e.target.value)}
                />
                <Button size="sm" variant="outline" disabled={salvarInstrucoesMut.isPending} onClick={() => salvarInstrucoesMut.mutate()}>
                  {salvarInstrucoesMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar instruções"}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-1 sm:grid-cols-[280px_1fr] h-[600px]">
            <div className="border-r overflow-y-auto">
              {(conversas ?? []).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setConversaId(c.id)}
                  className={`block w-full border-b px-4 py-3 text-left transition hover:bg-muted ${conversaId === c.id ? "bg-muted" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-sm">{nomeOuTelefone(c)}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{horaCurta(c.ultima_mensagem_em)}</span>
                  </div>
                  <Badge variant={c.modo === "ia" ? "secondary" : "default"} className="mt-1 gap-1 text-[10px]">
                    {c.modo === "ia" ? <Bot className="h-3 w-3" /> : <User className="h-3 w-3" />}
                    {c.modo === "ia" ? "IA" : "Humano"}
                  </Badge>
                </button>
              ))}
              {(!conversas || conversas.length === 0) && (
                <p className="p-4 text-sm text-muted-foreground">Nenhuma conversa ainda.</p>
              )}
            </div>

            <div className="flex flex-col">
              {!conversaAtual ? (
                <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
                  <MessageCircle className="mr-2 h-4 w-4" /> Escolha uma conversa.
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b px-4 py-3">
                    <div>
                      <p className="font-medium">{nomeOuTelefone(conversaAtual)}</p>
                      <p className="text-xs text-muted-foreground">{conversaAtual.telefone}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      disabled={handoffMut.isPending}
                      onClick={() => handoffMut.mutate(conversaAtual.modo === "ia" ? "humano" : "ia")}
                    >
                      <UserCog className="h-3.5 w-3.5" />
                      {conversaAtual.modo === "ia" ? "Assumir atendimento" : "Devolver pra IA"}
                    </Button>
                  </div>

                  <div className="flex-1 space-y-2 overflow-y-auto p-4">
                    {(mensagens ?? []).map((m) => (
                      <div key={m.id} className={`flex ${m.remetente === "contato" ? "justify-start" : "justify-end"}`}>
                        <div
                          className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                            m.remetente === "contato"
                              ? "bg-muted"
                              : m.remetente === "ia"
                              ? "bg-secondary"
                              : "bg-primary text-primary-foreground"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{m.conteudo}</p>
                          <p className="mt-1 text-[10px] opacity-70">
                            {m.remetente === "ia" ? "IA · " : m.remetente === "humano" ? "Você · " : ""}
                            {horaCurta(m.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={fimDaLista} />
                  </div>

                  <div className="flex gap-2 border-t p-3">
                    <Textarea
                      rows={1}
                      className="min-h-9 resize-none"
                      placeholder="Escreva uma resposta…"
                      value={texto}
                      onChange={(e) => setTexto(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); enviar(); } }}
                    />
                    <Button size="icon" disabled={!texto.trim() || enviarMut.isPending} onClick={enviar}>
                      {enviarMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
