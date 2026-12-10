import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  chamarAtendimentoConfigurar,
  enviarMensagemAtendimento,
  type AtendimentoConversa,
  type AtendimentoMensagem,
  type AtendimentoRespostaRapida,
} from "@/lib/atendimento";
import {
  AlertTriangle, Archive, ArchiveRestore, Bot, EyeOff, Loader2, MessageCircle, MessageSquareText,
  Pencil, Plus, Search, Send, Trash2, User, UserCog,
} from "lucide-react";

type EstadoAtendimento = {
  habilitado: boolean;
  atendimento_ativo: boolean;
  instrucoes_extras: string | null;
  numero_teste: string | null;
};

type ConversaComExtra = AtendimentoConversa & { nao_lidas: number };

type Aba = "todos" | "espera" | "andamento" | "meus";

// telefone pode ser um chat id "cru" (@c.us/@lid) ou já um telefone normal; telefone_exibicao, quando
// resolvido pela API do WAHA, é o número real por trás de um @lid (achado em 09/12/2026 — ver migration
// atendimento_telefone_exibicao). Formata os dígitos (55+DDD+número) em "(DDD) 9XXXX-XXXX".
function formatarTelefone(bruto: string): string {
  const d = bruto.replace(/\D/g, "");
  if (d.length >= 12 && d.startsWith("55")) {
    const ddd = d.slice(2, 4);
    const resto = d.slice(4);
    return resto.length === 9 ? `(${ddd}) ${resto.slice(0, 5)}-${resto.slice(5)}` : `(${ddd}) ${resto.slice(0, 4)}-${resto.slice(4)}`;
  }
  return bruto;
}

function telefoneExibivel(c: AtendimentoConversa): string {
  if (c.telefone_exibicao) return formatarTelefone(c.telefone_exibicao);
  if (c.telefone.includes("@lid")) return "Número não identificado";
  return formatarTelefone(c.telefone);
}

function nomeOuTelefone(c: AtendimentoConversa) {
  return c.contato_nome?.trim() || telefoneExibivel(c);
}

function horaCurta(iso: string) {
  const d = new Date(iso);
  const hoje = new Date();
  const mesmoDia = d.toDateString() === hoje.toDateString();
  return mesmoDia ? d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("pt-BR");
}

function normalizarBusca(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** "Em espera" = ninguém assumiu e a IA não está respondendo; "Andamento" = a IA está atendendo ou
 * alguém assumiu — mesma regra do Atendimento do Tênis. */
function estaEmEspera(c: ConversaComExtra) {
  return c.modo === "humano" && !c.responsavel_id;
}

function saudacaoAtual() {
  const hora = new Date().getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

function aplicarVariaveis(texto: string, conversa: AtendimentoConversa) {
  return texto.replaceAll("{saudacao}", saudacaoAtual()).replaceAll("{nome}", conversa.contato_nome?.trim() || "");
}

export default function Atendimento() {
  const { escolaAtivaId } = useEscolaAtiva();
  const { user } = useAuth();
  const qc = useQueryClient();

  // --- Configuração (ligar/desligar IA, instruções extras, número de teste) ---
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
  const [busca, setBusca] = useState("");
  const [aba, setAba] = useState<Aba>("todos");
  const [verEncerradas, setVerEncerradas] = useState(false);

  const { data: conversas } = useQuery({
    queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas],
    enabled: !!escolaAtivaId,
    refetchInterval: 10_000,
    queryFn: async (): Promise<ConversaComExtra[]> => {
      const { data, error } = await supabase.from("atendimento_conversas" as any)
        .select("*").eq("escola_id", escolaAtivaId!).eq("status", verEncerradas ? "arquivada" : "aberta")
        .order("ultima_mensagem_em", { ascending: false }).limit(100);
      if (error) throw error;
      const base = (data ?? []) as unknown as AtendimentoConversa[];
      if (base.length === 0) return [];

      // Não lida: 1 query pra lista inteira, contando mensagens do contato depois de lido_em.
      const ids = base.map((c) => c.id);
      const { data: msgs } = await supabase.from("atendimento_mensagens" as any)
        .select("conversa_id, created_at").eq("remetente", "contato").in("conversa_id", ids);
      const lidoPorId = new Map(base.map((c) => [c.id, c.lido_em]));
      const contagem = new Map<string, number>();
      for (const m of (msgs ?? []) as { conversa_id: string; created_at: string }[]) {
        const lido = lidoPorId.get(m.conversa_id);
        if (lido && new Date(m.created_at).getTime() <= new Date(lido).getTime()) continue;
        contagem.set(m.conversa_id, (contagem.get(m.conversa_id) ?? 0) + 1);
      }

      return base.map((c) => ({ ...c, nao_lidas: contagem.get(c.id) ?? 0 }));
    },
  });

  const contagemEspera = useMemo(() => (conversas ?? []).filter(estaEmEspera).length, [conversas]);
  const contagemAndamento = (conversas?.length ?? 0) - contagemEspera;
  const contagemMeus = useMemo(() => (conversas ?? []).filter((c) => c.responsavel_id === user?.id).length, [conversas, user?.id]);

  const conversasFiltradas = useMemo(() => {
    const termoBusca = normalizarBusca(busca.trim());
    const termoDigitos = busca.replace(/\D/g, "");
    return (conversas ?? []).filter((c) => {
      if (!verEncerradas) {
        if (aba === "espera" && !estaEmEspera(c)) return false;
        if (aba === "andamento" && estaEmEspera(c)) return false;
        if (aba === "meus" && c.responsavel_id !== user?.id) return false;
      }
      if (!termoBusca) return true;
      const nome = normalizarBusca(c.contato_nome ?? "");
      const foneParaBusca = c.telefone_exibicao ?? (c.telefone.includes("@lid") ? "" : c.telefone);
      return (
        nome.includes(termoBusca) ||
        (termoDigitos.length >= 3 && foneParaBusca.replace(/\D/g, "").includes(termoDigitos))
      );
    });
  }, [conversas, busca, aba, verEncerradas, user?.id]);

  useEffect(() => {
    if (conversaId && !conversasFiltradas.some((c) => c.id === conversaId)) setConversaId(null);
  }, [conversasFiltradas, conversaId]);
  const conversaAtual = conversasFiltradas.find((c) => c.id === conversaId) ?? null;

  // Abrir a conversa marca como lida (campo é da conversa, compartilhado pela equipe).
  const marcarVistaMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("atendimento_conversas" as any).update({ lido_em: new Date().toISOString() }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas] }),
  });
  useEffect(() => {
    if (conversaId) marcarVistaMut.mutate(conversaId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversaId]);

  const marcarNaoVistaMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("atendimento_conversas" as any).update({ lido_em: null }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    // Fecha a conversa: senão o efeito de "abrir marca como lida" marcaria de novo na hora.
    onSuccess: () => { setConversaId(null); qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const statusMut = useMutation({
    mutationFn: async (novoStatus: "aberta" | "arquivada") => {
      const { error } = await supabase.from("atendimento_conversas" as any).update({ status: novoStatus }).eq("id", conversaId!);
      if (error) throw new Error(error.message);
    },
    onSuccess: (_r, novoStatus) => {
      toast.success(novoStatus === "arquivada" ? "Atendimento finalizado." : "Atendimento reaberto.");
      setConversaId(null);
      qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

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
      // responsavel_nome é denormalizado (gravado agora, com o nome do usuário que está assumindo) em
      // vez de lido via join: a RLS de profiles só deixa ver o PRÓPRIO nome pra usuário comum de escola.
      let responsavelNome: string | null = null;
      if (modo === "humano" && user?.id) {
        const { data: perfil } = await supabase.from("profiles" as any).select("full_name").eq("id", user.id).maybeSingle();
        responsavelNome = (perfil as { full_name: string | null } | null)?.full_name ?? null;
      }
      const patch: Record<string, unknown> = {
        modo,
        responsavel_id: modo === "humano" ? user?.id ?? null : null,
        responsavel_nome: modo === "humano" ? responsavelNome : null,
      };
      const { error } = await supabase.from("atendimento_conversas" as any).update(patch).eq("id", conversaId!);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const [texto, setTexto] = useState("");
  const enviarMut = useMutation({
    mutationFn: () => enviarMensagemAtendimento(conversaId!, texto.trim()),
    onSuccess: () => {
      setTexto("");
      qc.invalidateQueries({ queryKey: ["atendimento-mensagens", conversaId] });
      qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function enviar() {
    if (!texto.trim() || enviarMut.isPending) return;
    enviarMut.mutate();
  }

  // --- Respostas rápidas ---
  const { data: respostasRapidas } = useQuery({
    queryKey: ["atendimento-respostas-rapidas", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase.from("atendimento_respostas_rapidas" as any)
        .select("*").eq("escola_id", escolaAtivaId!).order("categoria").order("ordem");
      if (error) throw error;
      return data as unknown as AtendimentoRespostaRapida[];
    },
  });
  const categorias = useMemo(() => [...new Set((respostasRapidas ?? []).map((r) => r.categoria))], [respostasRapidas]);

  const [dialogRespostasAberto, setDialogRespostasAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [excluindoId, setExcluindoId] = useState<string | null>(null);
  const [formCategoria, setFormCategoria] = useState("");
  const [formTitulo, setFormTitulo] = useState("");
  const [formTexto, setFormTexto] = useState("");

  function cancelarEdicaoResposta() {
    setEditandoId(null); setFormCategoria(""); setFormTitulo(""); setFormTexto("");
  }
  function iniciarEdicaoResposta(r: AtendimentoRespostaRapida) {
    setEditandoId(r.id); setFormCategoria(r.categoria); setFormTitulo(r.titulo); setFormTexto(r.texto);
  }

  const salvarRespostaMut = useMutation({
    mutationFn: async () => {
      const payload = { escola_id: escolaAtivaId, categoria: formCategoria.trim() || "Geral", titulo: formTitulo.trim(), texto: formTexto.trim() };
      const { error } = editandoId
        ? await supabase.from("atendimento_respostas_rapidas" as any).update(payload).eq("id", editandoId)
        : await supabase.from("atendimento_respostas_rapidas" as any).insert(payload);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { cancelarEdicaoResposta(); qc.invalidateQueries({ queryKey: ["atendimento-respostas-rapidas", escolaAtivaId] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const excluirRespostaMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("atendimento_respostas_rapidas" as any).delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atendimento-respostas-rapidas", escolaAtivaId] }),
    onError: (e: Error) => toast.error(e.message),
  });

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
          <div className="grid grid-cols-1 sm:grid-cols-[300px_1fr] h-[640px] overflow-hidden">
            <div className="flex min-h-0 flex-col border-r">
              <div className="space-y-2 border-b p-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    className="h-9 pl-7 text-sm"
                    placeholder="Buscar por nome ou telefone…"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                  />
                </div>
                {!verEncerradas && (
                  <Tabs value={aba} onValueChange={(v) => setAba(v as Aba)}>
                    <TabsList className="grid h-8 w-full grid-cols-4">
                      <TabsTrigger className="px-1 text-[11px]" value="todos">Todos</TabsTrigger>
                      <TabsTrigger className="px-1 text-[11px]" value="espera">Espera{contagemEspera > 0 ? ` ${contagemEspera}` : ""}</TabsTrigger>
                      <TabsTrigger className="px-1 text-[11px]" value="andamento">Em curso{contagemAndamento > 0 ? ` ${contagemAndamento}` : ""}</TabsTrigger>
                      <TabsTrigger className="px-1 text-[11px]" value="meus">Meus{contagemMeus > 0 ? ` ${contagemMeus}` : ""}</TabsTrigger>
                    </TabsList>
                  </Tabs>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-full justify-start gap-1.5 px-2 text-xs text-muted-foreground"
                  onClick={() => { setVerEncerradas((v) => !v); setConversaId(null); }}
                >
                  {verEncerradas ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                  {verEncerradas ? "Ver em aberto" : "Ver encerradas"}
                </Button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                {conversasFiltradas.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setConversaId(c.id)}
                    className={`block w-full border-b px-4 py-3 text-left transition hover:bg-muted ${conversaId === c.id ? "bg-muted" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate text-sm ${c.nao_lidas > 0 ? "font-semibold" : "font-medium"}`}>{nomeOuTelefone(c)}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{horaCurta(c.ultima_mensagem_em)}</span>
                    </div>
                    {c.ultima_mensagem_previa && (
                      <p className={`truncate text-xs ${c.nao_lidas > 0 ? "text-foreground/80" : "text-muted-foreground"}`}>
                        {c.ultima_mensagem_previa}
                      </p>
                    )}
                    <div className="mt-1 flex items-center gap-1.5">
                      <Badge variant={c.modo === "ia" ? "secondary" : "default"} className="gap-1 text-[10px]">
                        {c.modo === "ia" ? <Bot className="h-3 w-3" /> : <User className="h-3 w-3" />}
                        {c.modo === "ia" ? "IA" : c.responsavel_nome ?? "Humano"}
                      </Badge>
                      {!c.unidade_confirmada && (
                        <Badge variant="outline" className="gap-1 border-amber-400 text-[10px] text-amber-700">
                          <AlertTriangle className="h-3 w-3" /> Unidade?
                        </Badge>
                      )}
                      {c.nao_lidas > 0 && (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                          {c.nao_lidas > 99 ? "99+" : c.nao_lidas}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
                {conversasFiltradas.length === 0 && (
                  <p className="p-4 text-sm text-muted-foreground">Nenhuma conversa {verEncerradas ? "encerrada" : "por aqui"}.</p>
                )}
              </div>
            </div>

            <div className="flex min-h-0 flex-col">
              {!conversaAtual ? (
                <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
                  <MessageCircle className="mr-2 h-4 w-4" /> Escolha uma conversa.
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{nomeOuTelefone(conversaAtual)}</p>
                      <p className="truncate text-xs text-muted-foreground">{telefoneExibivel(conversaAtual)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        size="icon" variant="ghost" className="h-8 w-8" title="Marcar como não lida"
                        disabled={marcarNaoVistaMut.isPending}
                        onClick={() => marcarNaoVistaMut.mutate(conversaAtual.id)}
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5"
                        disabled={handoffMut.isPending}
                        onClick={() => handoffMut.mutate(conversaAtual.modo === "ia" ? "humano" : "ia")}
                      >
                        <UserCog className="h-3.5 w-3.5" />
                        {conversaAtual.modo === "ia" ? "Assumir" : "Devolver pra IA"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5"
                        disabled={statusMut.isPending}
                        onClick={() => statusMut.mutate(conversaAtual.status === "aberta" ? "arquivada" : "aberta")}
                      >
                        {conversaAtual.status === "aberta" ? <Archive className="h-3.5 w-3.5" /> : <ArchiveRestore className="h-3.5 w-3.5" />}
                        {conversaAtual.status === "aberta" ? "Finalizar" : "Reabrir"}
                      </Button>
                    </div>
                  </div>

                  {!conversaAtual.unidade_confirmada && (
                    <div className="flex items-center gap-2 border-b bg-amber-50 px-4 py-2 text-xs text-amber-700">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Ainda não sabemos de qual unidade esse contato é — a IA perguntou e está esperando a
                      resposta. Essa conversa aparece aqui só porque é a unidade padrão pra contatos não
                      identificados dessa sessão.
                    </div>
                  )}

                  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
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
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="outline" title="Respostas rápidas">
                          <MessageSquareText className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-56">
                        {categorias.length === 0 && <DropdownMenuItem disabled>Nenhuma resposta cadastrada</DropdownMenuItem>}
                        {categorias.map((cat) => (
                          <DropdownMenuSub key={cat}>
                            <DropdownMenuSubTrigger>{cat}</DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                              {(respostasRapidas ?? []).filter((r) => r.categoria === cat).map((r) => (
                                <DropdownMenuItem
                                  key={r.id}
                                  onClick={() => setTexto((prev) => {
                                    const aplicado = aplicarVariaveis(r.texto, conversaAtual);
                                    return prev ? `${prev} ${aplicado}` : aplicado;
                                  })}
                                >
                                  {r.titulo}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuSubContent>
                          </DropdownMenuSub>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setDialogRespostasAberto(true)}>
                          Gerenciar respostas rápidas…
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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

      <Dialog open={dialogRespostasAberto} onOpenChange={(open) => { setDialogRespostasAberto(open); if (!open) cancelarEdicaoResposta(); }}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Respostas rápidas</DialogTitle>
          </DialogHeader>

          <div className="space-y-2 rounded-md border p-3">
            <p className="text-sm font-medium">{editandoId ? "Editar resposta" : "Nova resposta"}</p>
            <Input placeholder="Pasta (ex.: Matrícula)" value={formCategoria} onChange={(e) => setFormCategoria(e.target.value)} />
            <Input placeholder="Título" value={formTitulo} onChange={(e) => setFormTitulo(e.target.value)} />
            <Textarea
              rows={3}
              placeholder="Texto da resposta — use {saudacao} e {nome} se quiser"
              value={formTexto}
              onChange={(e) => setFormTexto(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                className="gap-1.5"
                disabled={!formTitulo.trim() || !formTexto.trim() || salvarRespostaMut.isPending}
                onClick={() => salvarRespostaMut.mutate()}
              >
                {salvarRespostaMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                {editandoId ? "Salvar" : "Adicionar"}
              </Button>
              {editandoId && <Button size="sm" variant="ghost" onClick={cancelarEdicaoResposta}>Cancelar</Button>}
            </div>
          </div>

          <div className="space-y-4">
            {categorias.map((cat) => (
              <div key={cat}>
                <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">{cat}</p>
                <div className="space-y-1">
                  {(respostasRapidas ?? []).filter((r) => r.categoria === cat).map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-2 rounded-md border p-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{r.titulo}</p>
                        <p className="truncate text-xs text-muted-foreground">{r.texto}</p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => iniciarEdicaoResposta(r)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setExcluindoId(r.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {categorias.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma resposta cadastrada ainda.</p>}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!excluindoId} onOpenChange={(open) => !open && setExcluindoId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir resposta rápida?</AlertDialogTitle>
            <AlertDialogDescription>Essa ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (excluindoId) excluirRespostaMut.mutate(excluindoId); setExcluindoId(null); }}>
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
