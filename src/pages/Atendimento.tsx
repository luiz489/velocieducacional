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
import { EtiquetaChip, EtiquetasDaConversa, FiltroPorEtiqueta } from "@/components/atendimento/EtiquetasPopover";
import {
  alternarBloqueioAtendimento,
  chamarAtendimentoConfigurar,
  editarMensagemAtendimento,
  enviarMensagemAtendimento,
  listarEquipeAtendimento,
  subirMidiaAtendimento,
  transferirAtendimento,
  urlMidiaAtendimento,
  MIDIA_LIMITE_BYTES,
  MIDIA_MIME_ACEITOS,
  MIDIA_TIPO_POR_MIME,
  type AtendimentoConversa,
  type AtendimentoEtiqueta,
  type AtendimentoMensagem,
  type AtendimentoRespostaRapida,
  type CorEtiqueta,
  type MidiaTipo,
} from "@/lib/atendimento";
import {
  AlertTriangle, ArrowRightLeft, Archive, ArchiveRestore, Ban, Bot, Download, EyeOff, File as FileIcon,
  Loader2, MessageCircle, MessageSquareText, Mic, MoreVertical, Paperclip, Pencil, Plus, Search, Send,
  Square, Trash2, User, UserCog, X,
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

// O campo "número de teste" aceita tanto telefone normal quanto chat id cru (@lid/@c.us, colado do
// inbox) — pra exibir de volta sem parecer "quebrado", tenta achar a conversa correspondente (mesma
// comparação exata do backend) e usa o telefone_exibicao já resolvido dela, se tiver.
function numeroTesteExibivel(numeroTeste: string, conversas: AtendimentoConversa[] | undefined): string {
  if (!numeroTeste.includes("@")) return formatarTelefone(numeroTeste);
  const conversa = conversas?.find((c) => c.telefone === numeroTeste);
  if (conversa?.telefone_exibicao) return formatarTelefone(conversa.telefone_exibicao);
  return `${numeroTeste} (ainda não identificado)`;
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

const JANELA_EDICAO_MS = 14 * 60 * 1000; // mesma margem da Edge Function atendimento-editar-mensagem.
const COOLDOWN_EDICAO_MS = 60 * 1000;

/** Só o próprio autor edita, só texto puro já enviado de verdade pro WhatsApp (tem wa_message_id), só
 * dentro da janela de ~15min do WhatsApp e com um intervalo mínimo entre edições seguidas. */
function podeEditar(m: AtendimentoMensagem, userId: string | undefined, agora: number) {
  if (m.remetente !== "humano" || m.evento || m.midia_path || !m.wa_message_id || m.autor_id !== userId) return false;
  if (agora - new Date(m.created_at).getTime() >= JANELA_EDICAO_MS) return false;
  if (m.editado_em && agora - new Date(m.editado_em).getTime() < COOLDOWN_EDICAO_MS) return false;
  return true;
}

/** Bolha de mídia: busca a URL assinada (1h, sem cache) só quando a mídia já chegou no bucket —
 * recebida de um contato, o path só é ligado numa 2ª fase (ver atendimento-receber-midia). */
function MidiaMensagem({ m }: { m: AtendimentoMensagem }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    setUrl(null);
    if (m.midia_path) urlMidiaAtendimento(m.midia_path).then(setUrl);
  }, [m.midia_path]);

  if (!m.midia_path) {
    return <p className="text-xs italic opacity-70">Recebendo {m.midia_tipo ?? "arquivo"}…</p>;
  }
  if (!url) return <p className="text-xs italic opacity-70">Carregando…</p>;

  if (m.midia_tipo === "imagem") {
    return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={m.midia_nome ?? "Imagem"} className="max-h-60 rounded-md" /></a>;
  }
  if (m.midia_tipo === "audio") {
    return <audio controls src={url} className="h-9 max-w-full" />;
  }
  if (m.midia_tipo === "video") {
    return <video controls src={url} className="max-h-60 max-w-full rounded-md" />;
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 underline">
      <FileIcon className="h-3.5 w-3.5" /> {m.midia_nome ?? "Arquivo"} <Download className="h-3 w-3" />
    </a>
  );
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
  const [verBloqueados, setVerBloqueados] = useState(false);
  const [filtroEtiqueta, setFiltroEtiqueta] = useState<string | null>(null);

  const { data: conversas } = useQuery({
    queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas, verBloqueados],
    enabled: !!escolaAtivaId,
    refetchInterval: 60_000, // Realtime (abaixo) é a fonte principal; isso é só rede de segurança.
    queryFn: async (): Promise<ConversaComExtra[]> => {
      let query = supabase.from("atendimento_conversas" as any).select("*").eq("escola_id", escolaAtivaId!);
      query = verBloqueados ? query.eq("bloqueado", true) : query.eq("bloqueado", false).eq("status", verEncerradas ? "arquivada" : "aberta");
      const { data, error } = await query.order("ultima_mensagem_em", { ascending: false }).limit(100);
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

  // Realtime: qualquer mudança em atendimento_conversas da escola (mensagem nova tocando
  // ultima_mensagem_em, handoff, bloqueio, transferência...) invalida a lista sozinha, sem esperar o
  // polling de 60s. Filtra por escola_id no Postgres pra não escutar as outras escolas do sistema.
  useEffect(() => {
    if (!escolaAtivaId) return;
    const canal = supabase
      .channel(`atendimento-conversas-${escolaAtivaId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "atendimento_conversas", filter: `escola_id=eq.${escolaAtivaId}` },
        () => qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId] }),
      )
      .subscribe();
    return () => { void supabase.removeChannel(canal); };
  }, [escolaAtivaId, qc]);

  // --- Etiquetas ---
  const { data: etiquetas } = useQuery({
    queryKey: ["atendimento-etiquetas", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async (): Promise<AtendimentoEtiqueta[]> => {
      const { data, error } = await supabase.from("atendimento_etiquetas" as any)
        .select("*").eq("escola_id", escolaAtivaId!).order("nome");
      if (error) throw error;
      return data as unknown as AtendimentoEtiqueta[];
    },
  });

  const { data: vinculos } = useQuery({
    queryKey: ["atendimento-etiqueta-vinculos", escolaAtivaId, (etiquetas ?? []).map((e) => e.id).join(",")],
    enabled: !!escolaAtivaId && (etiquetas ?? []).length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("atendimento_etiqueta_conversas" as any)
        .select("conversa_id, etiqueta_id").in("etiqueta_id", (etiquetas ?? []).map((e) => e.id));
      if (error) throw error;
      return data as unknown as { conversa_id: string; etiqueta_id: string }[];
    },
  });

  const vinculosPorConversa = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const v of vinculos ?? []) m.set(v.conversa_id, [...(m.get(v.conversa_id) ?? []), v.etiqueta_id]);
    return m;
  }, [vinculos]);

  // Sem filtro de escola_id possível nessa tabela (não tem a coluna) — o refetch já filtra por
  // etiqueta_id (acima), então aqui só dispara a invalidação, sem risco de vazar dado de outra escola.
  useEffect(() => {
    if (!escolaAtivaId) return;
    const canal = supabase
      .channel(`atendimento-etiqueta-vinculos-${escolaAtivaId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "atendimento_etiqueta_conversas" },
        () => qc.invalidateQueries({ queryKey: ["atendimento-etiqueta-vinculos"] }),
      )
      .subscribe();
    return () => { void supabase.removeChannel(canal); };
  }, [escolaAtivaId, qc]);

  const criarEtiquetaMut = useMutation({
    mutationFn: async ({ nome, cor }: { nome: string; cor: CorEtiqueta }) => {
      const { data, error } = await supabase.from("atendimento_etiquetas" as any)
        .insert({ escola_id: escolaAtivaId, nome, cor }).select("id").single();
      if (error) throw new Error(error.message);
      if (conversaId) {
        await supabase.from("atendimento_etiqueta_conversas" as any).insert({ conversa_id: conversaId, etiqueta_id: (data as { id: string }).id });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["atendimento-etiquetas", escolaAtivaId] });
      qc.invalidateQueries({ queryKey: ["atendimento-etiqueta-vinculos", escolaAtivaId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const alternarEtiquetaMut = useMutation({
    mutationFn: async ({ etiquetaId, marcar }: { etiquetaId: string; marcar: boolean }) => {
      const { error } = marcar
        ? await supabase.from("atendimento_etiqueta_conversas" as any)
            .upsert({ conversa_id: conversaId, etiqueta_id: etiquetaId }, { onConflict: "conversa_id,etiqueta_id", ignoreDuplicates: true })
        : await supabase.from("atendimento_etiqueta_conversas" as any).delete().eq("conversa_id", conversaId!).eq("etiqueta_id", etiquetaId);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["atendimento-etiqueta-vinculos", escolaAtivaId] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const excluirEtiquetaMut = useMutation({
    mutationFn: async (etiquetaId: string) => {
      const { error } = await supabase.from("atendimento_etiquetas" as any).delete().eq("id", etiquetaId);
      if (error) throw new Error(error.message);
      return etiquetaId;
    },
    onSuccess: (etiquetaId) => {
      setFiltroEtiqueta((f) => (f === etiquetaId ? null : f));
      qc.invalidateQueries({ queryKey: ["atendimento-etiquetas", escolaAtivaId] });
      qc.invalidateQueries({ queryKey: ["atendimento-etiqueta-vinculos", escolaAtivaId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // --- Equipe da escola (pra "transferir pra outra pessoa") ---
  const { data: equipe } = useQuery({
    queryKey: ["atendimento-equipe", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: () => listarEquipeAtendimento(escolaAtivaId!),
  });

  const contagemEspera = useMemo(() => (conversas ?? []).filter(estaEmEspera).length, [conversas]);
  const contagemAndamento = (conversas?.length ?? 0) - contagemEspera;
  const contagemMeus = useMemo(() => (conversas ?? []).filter((c) => c.responsavel_id === user?.id).length, [conversas, user?.id]);

  const conversasFiltradas = useMemo(() => {
    const termoBusca = normalizarBusca(busca.trim());
    const termoDigitos = busca.replace(/\D/g, "");
    return (conversas ?? []).filter((c) => {
      if (filtroEtiqueta && !(vinculosPorConversa.get(c.id) ?? []).includes(filtroEtiqueta)) return false;
      if (!verEncerradas && !verBloqueados) {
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
  }, [conversas, busca, aba, verEncerradas, verBloqueados, filtroEtiqueta, vinculosPorConversa, user?.id]);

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

  // --- Bloquear / desbloquear contato ---
  const [confirmandoBloqueio, setConfirmandoBloqueio] = useState(false);

  const alternarBloqueioMut = useMutation({
    mutationFn: (bloquear: boolean) => alternarBloqueioAtendimento(conversaId!, bloquear),
    onSuccess: (_r, bloquear) => {
      toast.success(bloquear ? "Contato bloqueado. A IA não responde mais automaticamente por aqui." : "Contato desbloqueado.");
      setConversaId(null);
      qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas, verBloqueados] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // --- Transferir pra outra pessoa ---
  const transferirMut = useMutation({
    mutationFn: (novoId: string | null) => transferirAtendimento(conversaId!, novoId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas, verBloqueados] });
      qc.invalidateQueries({ queryKey: ["atendimento-mensagens", conversaId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // --- Mensagens da conversa selecionada ---
  const { data: mensagens } = useQuery({
    queryKey: ["atendimento-mensagens", conversaId],
    enabled: !!conversaId,
    refetchInterval: 60_000, // Realtime (abaixo) é a fonte principal; isso é só rede de segurança.
    queryFn: async () => {
      const { data, error } = await supabase.from("atendimento_mensagens" as any)
        .select("*").eq("conversa_id", conversaId!).order("created_at", { ascending: true }).limit(200);
      if (error) throw error;
      return data as unknown as AtendimentoMensagem[];
    },
  });

  // Realtime da conversa aberta: INSERT (mensagem nova, de qualquer lado) e UPDATE (wa_message_id
  // chegando depois do envio, edição, mídia anexada em 2ª fase) — ambos precisam invalidar a lista de
  // mensagens. Numa mensagem nova do contato, também marca como vista na hora (senão o contador de
  // não lidas da lista lateral fica desatualizado até o próximo refetch de 60s).
  useEffect(() => {
    if (!conversaId) return;
    const canal = supabase
      .channel(`atendimento-mensagens-${conversaId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "atendimento_mensagens", filter: `conversa_id=eq.${conversaId}` },
        (payload) => {
          qc.invalidateQueries({ queryKey: ["atendimento-mensagens", conversaId] });
          if ((payload.new as { remetente?: string })?.remetente === "contato") marcarVistaMut.mutate(conversaId);
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "atendimento_mensagens", filter: `conversa_id=eq.${conversaId}` },
        () => qc.invalidateQueries({ queryKey: ["atendimento-mensagens", conversaId] }),
      )
      .subscribe();
    return () => { void supabase.removeChannel(canal); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversaId, qc]);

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
  const [anexo, setAnexo] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const enviarMut = useMutation({
    mutationFn: async () => {
      let midia: { path: string; tipo: MidiaTipo; mime: string; nome: string } | undefined;
      if (anexo) midia = await subirMidiaAtendimento(conversaAtual!.escola_id, conversaId!, anexo);
      await enviarMensagemAtendimento(conversaId!, texto.trim(), midia);
    },
    onSuccess: () => {
      setTexto("");
      setAnexo(null);
      qc.invalidateQueries({ queryKey: ["atendimento-mensagens", conversaId] });
      qc.invalidateQueries({ queryKey: ["atendimento-conversas", escolaAtivaId, verEncerradas] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function enviar() {
    if ((!texto.trim() && !anexo) || enviarMut.isPending) return;
    enviarMut.mutate();
  }

  function selecionarArquivo(e: { target: HTMLInputElement }) {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;
    if (arquivo.size > MIDIA_LIMITE_BYTES) { toast.error("Arquivo maior que 16MB — o WhatsApp não aceita."); return; }
    setAnexo(arquivo);
  }

  // --- Gravação de áudio (nota de voz) ---
  const [gravando, setGravando] = useState(false);
  const gravadorRef = useRef<MediaRecorder | null>(null);
  const trechosRef = useRef<Blob[]>([]);

  async function iniciarGravacao() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"]
        .find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
      const gravador = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      trechosRef.current = [];
      gravador.ondataavailable = (e) => { if (e.data.size > 0) trechosRef.current.push(e.data); };
      gravador.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(trechosRef.current, { type: gravador.mimeType || "audio/webm" });
        setAnexo(new File([blob], `audio-${Date.now()}.webm`, { type: blob.type }));
      };
      gravador.start();
      gravadorRef.current = gravador;
      setGravando(true);
    } catch {
      toast.error("Não consegui acessar o microfone.");
    }
  }
  function pararGravacao() {
    gravadorRef.current?.stop();
    gravadorRef.current = null;
    setGravando(false);
  }
  // Cancela gravação em andamento ao trocar de conversa.
  useEffect(() => {
    return () => { if (gravadorRef.current?.state === "recording") gravadorRef.current.stop(); };
  }, [conversaId]);

  // --- Editar mensagem enviada ---
  // Relógio local só pra forçar o lápis de edição a desaparecer sozinho quando a janela/cooldown vencem.
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const [editandoMensagem, setEditandoMensagem] = useState<AtendimentoMensagem | null>(null);
  const [textoEdicao, setTextoEdicao] = useState("");

  const editarMut = useMutation({
    mutationFn: () => editarMensagemAtendimento(editandoMensagem!.id, textoEdicao.trim()),
    onSuccess: () => {
      toast.success("Mensagem editada no WhatsApp. Confira no WhatsApp do contato antes de editar de novo.");
      setEditandoMensagem(null);
      qc.invalidateQueries({ queryKey: ["atendimento-mensagens", conversaId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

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
                    Modo de teste ativo — só {numeroTesteExibivel(estado.numero_teste, conversas)} recebe resposta automática agora.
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
                <div className="flex gap-1.5">
                  <div className="relative flex-1">
                    <Search className="absolute left-2 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      className="h-9 pl-7 text-sm"
                      placeholder="Buscar por nome ou telefone…"
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                    />
                  </div>
                  <FiltroPorEtiqueta etiquetas={etiquetas ?? []} filtro={filtroEtiqueta} onFiltrar={setFiltroEtiqueta} />
                </div>
                {!verEncerradas && !verBloqueados && (
                  <Tabs value={aba} onValueChange={(v) => setAba(v as Aba)}>
                    <TabsList className="grid h-8 w-full grid-cols-4">
                      <TabsTrigger className="px-1 text-[11px]" value="todos">Todos</TabsTrigger>
                      <TabsTrigger className="px-1 text-[11px]" value="espera">Espera{contagemEspera > 0 ? ` ${contagemEspera}` : ""}</TabsTrigger>
                      <TabsTrigger className="px-1 text-[11px]" value="andamento">Em curso{contagemAndamento > 0 ? ` ${contagemAndamento}` : ""}</TabsTrigger>
                      <TabsTrigger className="px-1 text-[11px]" value="meus">Meus{contagemMeus > 0 ? ` ${contagemMeus}` : ""}</TabsTrigger>
                    </TabsList>
                  </Tabs>
                )}
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 flex-1 justify-start gap-1.5 px-2 text-xs text-muted-foreground"
                    onClick={() => { setVerEncerradas((v) => !v); setVerBloqueados(false); setConversaId(null); }}
                  >
                    {verEncerradas ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                    {verEncerradas ? "Ver em aberto" : "Ver encerradas"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 flex-1 justify-start gap-1.5 px-2 text-xs text-muted-foreground"
                    onClick={() => { setVerBloqueados((v) => !v); setVerEncerradas(false); setConversaId(null); }}
                  >
                    <Ban className="h-3.5 w-3.5" />
                    {verBloqueados ? "Ver em aberto" : "Bloqueados"}
                  </Button>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                {conversasFiltradas.map((c) => {
                  const etiquetasDaConversa = (vinculosPorConversa.get(c.id) ?? [])
                    .map((id) => (etiquetas ?? []).find((e) => e.id === id)).filter((e): e is AtendimentoEtiqueta => !!e);
                  return (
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
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {c.bloqueado ? (
                        <Badge variant="destructive" className="gap-1 text-[10px]"><Ban className="h-3 w-3" /> Bloqueado</Badge>
                      ) : (
                        <Badge variant={c.modo === "ia" ? "secondary" : "default"} className="gap-1 text-[10px]">
                          {c.modo === "ia" ? <Bot className="h-3 w-3" /> : <User className="h-3 w-3" />}
                          {c.modo === "ia" ? "IA" : c.responsavel_nome ?? "Humano"}
                        </Badge>
                      )}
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
                      {etiquetasDaConversa.slice(0, 3).map((e) => <EtiquetaChip key={e.id} etiqueta={e} />)}
                      {etiquetasDaConversa.length > 3 && (
                        <span className="text-[10px] text-muted-foreground">+{etiquetasDaConversa.length - 3}</span>
                      )}
                    </div>
                  </button>
                  );
                })}
                {conversasFiltradas.length === 0 && (
                  <p className="p-4 text-sm text-muted-foreground">
                    Nenhuma conversa {verBloqueados ? "bloqueada" : verEncerradas ? "encerrada" : "por aqui"}.
                  </p>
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
                      <p className="truncate font-medium">
                        {nomeOuTelefone(conversaAtual)}
                        <span className="ml-1.5 text-xs font-normal text-muted-foreground">#{conversaAtual.numero}</span>
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{telefoneExibivel(conversaAtual)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <EtiquetasDaConversa
                        etiquetas={etiquetas ?? []}
                        marcadas={vinculosPorConversa.get(conversaAtual.id) ?? []}
                        onAlternar={(etiquetaId, marcar) => alternarEtiquetaMut.mutate({ etiquetaId, marcar })}
                        onCriar={(nome, cor) => criarEtiquetaMut.mutate({ nome, cor })}
                        onExcluir={(etiquetaId) => excluirEtiquetaMut.mutate(etiquetaId)}
                      />
                      {!conversaAtual.bloqueado && (
                        <>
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
                        </>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8" title="Mais ações">
                            <MoreVertical className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <DropdownMenuItem disabled={marcarNaoVistaMut.isPending} onClick={() => marcarNaoVistaMut.mutate(conversaAtual.id)}>
                            <EyeOff className="mr-2 h-3.5 w-3.5" /> Marcar como não lida
                          </DropdownMenuItem>
                          <DropdownMenuSub>
                            <DropdownMenuSubTrigger><ArrowRightLeft className="mr-2 h-3.5 w-3.5" /> Transferir</DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                              {(equipe ?? []).filter((p) => p.user_id !== conversaAtual.responsavel_id).map((p) => (
                                <DropdownMenuItem key={p.user_id} disabled={transferirMut.isPending} onClick={() => transferirMut.mutate(p.user_id)}>
                                  {p.nome}
                                </DropdownMenuItem>
                              ))}
                              {(equipe ?? []).length === 0 && <DropdownMenuItem disabled>Nenhum atendente cadastrado (marque em Configurações &gt; Usuários)</DropdownMenuItem>}
                              {conversaAtual.responsavel_id && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem disabled={transferirMut.isPending} onClick={() => transferirMut.mutate(null)}>
                                    Devolver pra fila
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuSubContent>
                          </DropdownMenuSub>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className={conversaAtual.bloqueado ? "" : "text-destructive"}
                            disabled={alternarBloqueioMut.isPending}
                            onClick={() => conversaAtual.bloqueado ? alternarBloqueioMut.mutate(false) : setConfirmandoBloqueio(true)}
                          >
                            <Ban className="mr-2 h-3.5 w-3.5" /> {conversaAtual.bloqueado ? "Desbloquear contato" : "Bloquear contato"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
                    {(mensagens ?? []).map((m) =>
                      m.evento ? (
                        <p key={m.id} className="py-1 text-center text-[11px] text-muted-foreground">
                          #{conversaAtual.numero} · {m.conteudo.replace(/\.$/, "")} · {horaCurta(m.created_at)}
                        </p>
                      ) : (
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
                          {m.midia_tipo && <MidiaMensagem m={m} />}
                          {m.conteudo && <p className="whitespace-pre-wrap">{m.conteudo}</p>}
                          <p className="mt-1 flex items-center gap-1 text-[10px] opacity-70">
                            {m.remetente === "ia" ? "IA · " : m.remetente === "humano" ? "Você · " : ""}
                            {horaCurta(m.created_at)}
                            {m.editado_em && " · editada"}
                            {podeEditar(m, user?.id, agora) && (
                              <button
                                type="button"
                                title="Editar mensagem"
                                className="ml-0.5 opacity-80 hover:opacity-100"
                                onClick={() => { setEditandoMensagem(m); setTextoEdicao(m.conteudo); }}
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                            )}
                          </p>
                        </div>
                      </div>
                      ),
                    )}
                    <div ref={fimDaLista} />
                  </div>

                  {conversaAtual.bloqueado ? (
                    <div className="flex items-center justify-center gap-2 border-t bg-muted/50 p-4 text-sm text-muted-foreground">
                      <Ban className="h-4 w-4" /> Contato bloqueado — a IA não responde e não é possível mandar mensagem por aqui.
                    </div>
                  ) : (
                  <div className="flex flex-col gap-2 border-t p-3">
                    {anexo && (
                      <div className="flex items-center gap-2 rounded-md border bg-muted/50 px-2 py-1 text-xs">
                        <Paperclip className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{anexo.name}</span>
                        <span className="shrink-0 text-muted-foreground">({(anexo.size / 1024).toFixed(0)} KB)</span>
                        <Button size="icon" variant="ghost" className="ml-auto h-5 w-5" onClick={() => setAnexo(null)}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  <div className="flex gap-2">
                    <input ref={fileInputRef} type="file" accept={MIDIA_MIME_ACEITOS} className="hidden" onChange={selecionarArquivo} />
                    <Button size="icon" variant="outline" title="Anexar arquivo" onClick={() => fileInputRef.current?.click()}>
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon" variant={gravando ? "destructive" : "outline"} title={gravando ? "Parar gravação" : "Gravar áudio"}
                      onClick={gravando ? pararGravacao : iniciarGravacao}
                    >
                      {gravando ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </Button>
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
                    <Button size="icon" disabled={(!texto.trim() && !anexo) || enviarMut.isPending} onClick={enviar}>
                      {enviarMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </div>
                  </div>
                  )}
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

      <AlertDialog open={confirmandoBloqueio} onOpenChange={setConfirmandoBloqueio}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bloquear esse contato?</AlertDialogTitle>
            <AlertDialogDescription>
              A IA para de responder automaticamente e a caixa de mensagem fica desabilitada pra esse
              contato. Você pode desbloquear quando quiser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { alternarBloqueioMut.mutate(true); setConfirmandoBloqueio(false); }}>
              Bloquear
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!editandoMensagem} onOpenChange={(open) => !open && setEditandoMensagem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar mensagem</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-muted-foreground">
            Isso edita a mensagem de verdade no WhatsApp do contato — ele vê "mensagem editada". Só funciona
            dentro de ~15 minutos do envio. Confira no WhatsApp antes de editar de novo.
          </p>
          <Textarea rows={4} value={textoEdicao} onChange={(e) => setTextoEdicao(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditandoMensagem(null)}>Cancelar</Button>
            <Button disabled={!textoEdicao.trim() || editarMut.isPending} onClick={() => editarMut.mutate()}>
              {editarMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
