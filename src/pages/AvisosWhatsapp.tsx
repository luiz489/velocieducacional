import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { supabase } from "@/integrations/supabase/client";
import { chamarAvisosWhatsapp, personasParaEnviar, PERSONAS, type Persona } from "@/lib/avisosWhatsapp";
import { CheckCircle2, Loader2, MessageCircle, Paperclip, Search, Send, WifiOff, X } from "lucide-react";

type Contato = { parentesco: "pai" | "mae" | "responsavel"; nome: string | null; telefone: string | null };
type AlunoBusca = { id: string; nome: string; contatos: Contato[] };
type Turma = { id: string; nome: string; turno: string; ano_letivo: number };
type Destino = "aluno" | "turma" | "todos";
type Aviso = {
  id: string; mensagem: string; destino_tipo: "aluno" | "turma" | "todos"; aluno_nome: string | null; turma_nome: string | null;
  personas: string[]; status: "pendente" | "enviando" | "concluido" | "erro"; erro: string | null;
  total_destinatarios: number; total_enviados: number; total_erros: number; total_sem_telefone: number;
  criado_por_nome: string | null; created_at: string; arquivo_nome: string | null;
};
type EstadoWhatsapp =
  | { habilitado: false }
  | { habilitado: true; status: "STARTING" | "SCAN_QR_CODE" | "WORKING" | "STOPPED" | "FAILED" | "INDISPONIVEL"; erro?: string };

const STATUS_LABEL: Record<Aviso["status"], string> = { pendente: "Pendente", enviando: "Enviando…", concluido: "Concluído", erro: "Erro" };
const STATUS_VARIANT: Record<Aviso["status"], "default" | "secondary" | "destructive" | "outline"> = {
  pendente: "outline", enviando: "secondary", concluido: "default", erro: "destructive",
};

export default function AvisosWhatsapp() {
  const { escolaAtivaId } = useEscolaAtiva();
  const qc = useQueryClient();

  // --- Conexão do WhatsApp (QR) ---
  const [qr, setQr] = useState<string | null>(null);
  const statusAnterior = useRef<string | null>(null);

  const { data: estado } = useQuery({
    queryKey: ["avisos-whatsapp-status", escolaAtivaId],
    enabled: !!escolaAtivaId,
    refetchInterval: (q) => {
      const s = q.state.data as EstadoWhatsapp | undefined;
      if (!s?.habilitado) return false;
      return s.status === "STARTING" || s.status === "SCAN_QR_CODE" ? 3000 : 10000;
    },
    queryFn: () => chamarAvisosWhatsapp<EstadoWhatsapp>("status", {}, escolaAtivaId),
  });
  const status = estado?.habilitado ? estado.status : null;

  useEffect(() => {
    if (status === "WORKING" && statusAnterior.current && statusAnterior.current !== "WORKING") {
      toast.success("WhatsApp conectado!");
      setQr(null);
    }
    statusAnterior.current = status;
  }, [status]);

  useEffect(() => {
    if (status !== "SCAN_QR_CODE") { setQr(null); return; }
    let ativo = true;
    const buscar = async () => {
      try {
        const r = await chamarAvisosWhatsapp<{ imagem?: string }>("qr", {}, escolaAtivaId);
        if (ativo && r.imagem) setQr(r.imagem);
      } catch { /* o QR se renova no próximo ciclo */ }
    };
    void buscar();
    const t = setInterval(buscar, 12000);
    return () => { ativo = false; clearInterval(t); };
  }, [status, escolaAtivaId]);

  const conectarMut = useMutation({
    mutationFn: () => chamarAvisosWhatsapp("conectar", {}, escolaAtivaId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["avisos-whatsapp-status", escolaAtivaId] }),
    onError: (e: Error) => toast.error(e.message),
  });
  const desconectarMut = useMutation({
    mutationFn: () => chamarAvisosWhatsapp("desconectar", {}, escolaAtivaId),
    onSuccess: () => { toast.success("Número desconectado."); qc.invalidateQueries({ queryKey: ["avisos-whatsapp-status", escolaAtivaId] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  // --- Composição do aviso ---
  const [destino, setDestino] = useState<Destino>("aluno");
  const [termo, setTermo] = useState("");
  const [alunoSelecionado, setAlunoSelecionado] = useState<AlunoBusca | null>(null);
  const [turmaModo, setTurmaModo] = useState<"uma" | "todas">("uma");
  const [turmaSelecionada, setTurmaSelecionada] = useState<{ id: string; nome: string } | null>(null);
  const [persona, setPersona] = useState<Persona>("responsavel");
  const [mensagem, setMensagem] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const TAMANHO_MAX_ANEXO = 15 * 1024 * 1024; // 15 MB (limite do WhatsApp pra documentos é maior, mas isso já cobre o uso comum)

  function escolherArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (f && f.size > TAMANHO_MAX_ANEXO) {
      toast.error("Arquivo muito grande (máximo 15 MB).");
      e.target.value = "";
      return;
    }
    setArquivo(f);
  }

  function selecionarDestino(d: Destino) {
    setDestino(d);
    setAlunoSelecionado(null); setTermo("");
    setTurmaModo("uma"); setTurmaSelecionada(null);
  }

  const { data: resultadoBusca, isFetching: buscando } = useQuery({
    queryKey: ["avisos-whatsapp-buscar", escolaAtivaId, termo],
    enabled: !!escolaAtivaId && destino === "aluno" && termo.trim().length >= 2 && !alunoSelecionado,
    queryFn: () => chamarAvisosWhatsapp<{ alunos: AlunoBusca[] }>("buscar_alunos", { termo }, escolaAtivaId),
  });

  const { data: turmas } = useQuery({
    queryKey: ["avisos-whatsapp-turmas", escolaAtivaId],
    enabled: !!escolaAtivaId && destino === "turma" && turmaModo === "uma",
    queryFn: async () => {
      const { data, error } = await supabase.from("turmas")
        .select("id, nome, turno, ano_letivo").eq("escola_id", escolaAtivaId!).order("nome");
      if (error) throw error;
      return data as Turma[];
    },
  });

  const enviarMut = useMutation({
    mutationFn: async () => {
      let arquivoUrl: string | undefined;
      let arquivoNome: string | undefined;
      if (arquivo) {
        // O caminho no storage não aceita acento/ç nem outros caracteres fora de a-z0-9: o nome
        // original (com acento) continua indo pro WhatsApp normalmente, só o caminho é "limpo".
        const nomeLimpo = arquivo.name
          .normalize("NFD").replace(/[̀-ͯ]/g, "")
          .replace(/[^a-zA-Z0-9._-]/g, "_");
        const caminho = `${escolaAtivaId}/${Date.now()}-${nomeLimpo}`;
        const { error: errUpload } = await supabase.storage.from("avisos-anexos").upload(caminho, arquivo);
        if (errUpload) throw new Error("Falha ao enviar o arquivo: " + errUpload.message);
        const { data: assinada, error: errAssinar } = await supabase.storage.from("avisos-anexos").createSignedUrl(caminho, 3600);
        if (errAssinar || !assinada) throw new Error("Falha ao gerar o link do arquivo: " + (errAssinar?.message ?? ""));
        arquivoUrl = assinada.signedUrl;
        arquivoNome = arquivo.name;
      }
      return chamarAvisosWhatsapp<{ total_destinatarios: number; total_sem_telefone: number }>("criar_envio", {
        mensagem,
        destino_tipo: destino,
        aluno_id: destino === "aluno" ? alunoSelecionado?.id : undefined,
        turma_id: destino === "turma" && turmaModo === "uma" ? turmaSelecionada?.id : undefined,
        personas: personasParaEnviar(persona),
        arquivo_url: arquivoUrl,
        arquivo_nome: arquivoNome,
      }, escolaAtivaId);
    },
    onSuccess: (r) => {
      toast.success(`Envio iniciado para ${r.total_destinatarios} destinatário(s)${r.total_sem_telefone ? ` (${r.total_sem_telefone} sem telefone cadastrado, não recebem)` : ""}.`);
      setMensagem(""); setAlunoSelecionado(null); setTermo(""); setTurmaSelecionada(null); setArquivo(null); setConfirmar(false);
      qc.invalidateQueries({ queryKey: ["avisos-whatsapp-lista", escolaAtivaId] });
    },
    onError: (e: Error) => { toast.error(e.message); setConfirmar(false); },
  });

  const podeEnviar = mensagem.trim().length > 0 && (
    destino === "todos"
    || (destino === "aluno" && !!alunoSelecionado)
    || (destino === "turma" && (turmaModo === "todas" || !!turmaSelecionada))
  ) && status === "WORKING";

  // --- Histórico ---
  const { data: avisos } = useQuery({
    queryKey: ["avisos-whatsapp-lista", escolaAtivaId],
    enabled: !!escolaAtivaId,
    refetchInterval: (q) => ((q.state.data as Aviso[] | undefined)?.some((a) => a.status === "enviando") ? 4000 : false),
    queryFn: async () => {
      const { data, error } = await supabase.from("avisos_whatsapp" as any)
        .select("*").eq("escola_id", escolaAtivaId!).order("created_at", { ascending: false }).limit(30);
      if (error) throw error;
      return data as unknown as Aviso[];
    },
  });

  const contatoSelecionado = alunoSelecionado?.contatos.filter((c) => personasParaEnviar(persona).includes(c.parentesco));

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Avisos por WhatsApp</h1>
        <p className="text-muted-foreground">Mande um aviso por WhatsApp para o responsável, pai, mãe ou ambos — de um aluno ou de todos.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MessageCircle className="h-4 w-4" /> Conexão do WhatsApp</CardTitle>
          <CardDescription>Número usado para disparar os avisos. Se a conexão cair, reconecte aqui.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!estado?.habilitado && <p className="text-sm text-muted-foreground">Este recurso ainda não foi liberado para esta escola.</p>}

          {status === "WORKING" && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
              <div className="flex-1 text-sm"><p className="font-semibold">WhatsApp conectado</p></div>
              <AlertDialog>
                <Button variant="outline" size="sm" disabled={desconectarMut.isPending} onClick={(e) => { e.preventDefault(); desconectarMut.mutate(); }}>
                  Desconectar
                </Button>
              </AlertDialog>
            </div>
          )}

          {status === "SCAN_QR_CODE" && (
            <div className="grid gap-5 sm:grid-cols-[auto_1fr]">
              <div className="flex h-56 w-56 items-center justify-center rounded-xl border bg-white p-2">
                {qr ? <img src={qr} alt="QR code" className="h-full w-full" /> : <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />}
              </div>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm">
                <li>No celular, abra o <strong>WhatsApp</strong>.</li>
                <li>Toque em <strong>Configurações › Aparelhos conectados</strong>.</li>
                <li>Toque em <strong>Conectar um aparelho</strong> e aponte a câmera para o QR code.</li>
                <li>Aguarde: esta tela muda sozinha quando conectar.</li>
              </ol>
            </div>
          )}

          {status === "STARTING" && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Iniciando a conexão…</p>}

          {(status === "STOPPED" || status === "FAILED" || status === "INDISPONIVEL") && (
            <div className="space-y-3">
              <Badge variant="outline" className="gap-1.5 border-destructive/40 text-destructive"><WifiOff className="h-3 w-3" /> WhatsApp desconectado</Badge>
              <Button disabled={conectarMut.isPending} onClick={() => conectarMut.mutate()}>
                {conectarMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Conectar WhatsApp"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Novo aviso</CardTitle>
          <CardDescription>Escolha o destino, quem recebe e escreva a mensagem.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex gap-2 flex-wrap">
            <Button variant={destino === "aluno" ? "default" : "outline"} onClick={() => selecionarDestino("aluno")}>Um aluno</Button>
            <Button variant={destino === "turma" ? "default" : "outline"} onClick={() => selecionarDestino("turma")}>Por turma</Button>
            <Button variant={destino === "todos" ? "default" : "outline"} onClick={() => selecionarDestino("todos")}>Todos os alunos ativos</Button>
          </div>

          {destino === "aluno" && (
            <div className="space-y-2">
              <Label>Aluno</Label>
              {alunoSelecionado ? (
                <div className="flex items-center justify-between rounded-md border px-3 py-2">
                  <span className="font-medium">{alunoSelecionado.nome}</span>
                  <Button variant="ghost" size="sm" onClick={() => setAlunoSelecionado(null)}><X className="h-4 w-4" /></Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input className="pl-8" placeholder="Buscar aluno pelo nome…" value={termo} onChange={(e) => setTermo(e.target.value)} />
                  </div>
                  {buscando && <p className="text-sm text-muted-foreground">Buscando…</p>}
                  {resultadoBusca && (
                    <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border p-1">
                      {resultadoBusca.alunos.length === 0 && <p className="p-2 text-sm text-muted-foreground">Nenhum aluno encontrado.</p>}
                      {resultadoBusca.alunos.map((a) => (
                        <button key={a.id} type="button" className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-muted" onClick={() => setAlunoSelecionado(a)}>
                          {a.nome}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {destino === "turma" && (
            <div className="space-y-3">
              <Label>Turma</Label>
              <div className="flex gap-2">
                <Button type="button" variant={turmaModo === "uma" ? "default" : "outline"} size="sm" onClick={() => { setTurmaModo("uma"); }}>Uma turma</Button>
                <Button type="button" variant={turmaModo === "todas" ? "default" : "outline"} size="sm" onClick={() => { setTurmaModo("todas"); setTurmaSelecionada(null); }}>Todas as turmas</Button>
              </div>
              {turmaModo === "uma" && (
                <Select
                  value={turmaSelecionada?.id ?? ""}
                  onValueChange={(v) => {
                    const t = turmas?.find((x) => x.id === v);
                    setTurmaSelecionada(t ? { id: t.id, nome: t.nome } : null);
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Escolha a turma…" /></SelectTrigger>
                  <SelectContent>
                    {(turmas ?? []).map((t) => (
                      <SelectItem key={t.id} value={t.id}>{t.nome} — {t.turno} ({t.ano_letivo})</SelectItem>
                    ))}
                    {turmas && turmas.length === 0 && (
                      <p className="p-2 text-sm text-muted-foreground">Nenhuma turma cadastrada.</p>
                    )}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label>Quem recebe</Label>
            <RadioGroup value={persona} onValueChange={(v) => setPersona(v as Persona)} className="flex flex-wrap gap-4">
              {PERSONAS.map((p) => (
                <div key={p.value} className="flex items-center gap-2">
                  <RadioGroupItem value={p.value} id={`persona-${p.value}`} />
                  <Label htmlFor={`persona-${p.value}`} className="font-normal">{p.label}</Label>
                </div>
              ))}
            </RadioGroup>
            {alunoSelecionado && contatoSelecionado && contatoSelecionado.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {contatoSelecionado.map((c) => `${c.nome ?? c.parentesco}: ${c.telefone ? "telefone cadastrado" : "sem telefone cadastrado"}`).join(" · ")}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Mensagem</Label>
            <Textarea rows={4} value={mensagem} onChange={(e) => setMensagem(e.target.value)} placeholder="Escreva o aviso…" />
          </div>

          <div className="space-y-2">
            <Label>Anexo (opcional)</Label>
            {arquivo ? (
              <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                <span className="flex items-center gap-2 truncate"><Paperclip className="h-4 w-4 shrink-0" /> {arquivo.name}</span>
                <Button variant="ghost" size="sm" onClick={() => setArquivo(null)}><X className="h-4 w-4" /></Button>
              </div>
            ) : (
              <Input type="file" onChange={escolherArquivo} />
            )}
          </div>

          {status !== "WORKING" && <p className="text-sm text-amber-600 dark:text-amber-400">Conecte o WhatsApp acima antes de enviar.</p>}

          <Button className="gap-2" disabled={!podeEnviar || enviarMut.isPending} onClick={() => setConfirmar(true)}>
            <Send className="h-4 w-4" /> Enviar aviso
          </Button>
        </CardContent>
      </Card>

      <AlertDialog open={confirmar} onOpenChange={setConfirmar}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar envio?</AlertDialogTitle>
            <AlertDialogDescription>
              {destino === "aluno"
                ? `A mensagem será enviada para ${PERSONAS.find((p) => p.value === persona)?.label.toLowerCase()} de ${alunoSelecionado?.nome}.`
                : destino === "turma"
                ? `A mensagem será enviada para ${PERSONAS.find((p) => p.value === persona)?.label.toLowerCase()} de todos os alunos ativos ${turmaModo === "todas" ? "matriculados em alguma turma" : `da turma "${turmaSelecionada?.nome}"`}.`
                : `A mensagem será enviada para ${PERSONAS.find((p) => p.value === persona)?.label.toLowerCase()} de todos os alunos ativos da escola.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={enviarMut.isPending} onClick={() => enviarMut.mutate()}>
              {enviarMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card>
        <CardHeader><CardTitle>Histórico</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quando</TableHead>
                <TableHead>Destino</TableHead>
                <TableHead>Mensagem</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Enviados</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(avisos ?? []).map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">{new Date(a.created_at).toLocaleString("pt-BR")}</TableCell>
                  <TableCell className="text-sm">
                    {a.destino_tipo === "aluno" ? a.aluno_nome : a.destino_tipo === "turma" ? (a.turma_nome ?? "Turma") : "Todos os alunos"}
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-sm" title={a.mensagem}>
                    {a.mensagem}
                    {a.arquivo_nome && <Paperclip className="ml-1 inline h-3 w-3 text-muted-foreground" />}
                  </TableCell>
                  <TableCell><Badge variant={STATUS_VARIANT[a.status]}>{STATUS_LABEL[a.status]}</Badge></TableCell>
                  <TableCell className="text-right text-sm">
                    {a.total_enviados}/{a.total_destinatarios}{a.total_erros ? ` · ${a.total_erros} erro(s)` : ""}{a.total_sem_telefone ? ` · ${a.total_sem_telefone} sem telefone` : ""}
                  </TableCell>
                </TableRow>
              ))}
              {(!avisos || avisos.length === 0) && (
                <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground">Nenhum aviso enviado ainda.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
