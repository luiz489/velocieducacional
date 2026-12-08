import { useRef, useState, useEffect, type KeyboardEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import { HelpCircle, Send, Sparkles, Loader2, LifeBuoy, Lightbulb, ListChecks, Paperclip, X, FileText } from "lucide-react";

type TipoSolicitacao = "chamado" | "melhoria";
type StatusChamado = "aberto" | "em_andamento" | "resolvido";

type ChamadoEscola = {
  id: string;
  tipo: TipoSolicitacao;
  descricao: string;
  status: StatusChamado;
  resposta_admin: string | null;
  usuario_nome: string | null;
  created_at: string;
  anexos: string[] | null;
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

const STATUS_LABEL: Record<StatusChamado, string> = {
  aberto: "Aberto",
  em_andamento: "Em andamento",
  resolvido: "Resolvido",
};

const STATUS_VARIANT: Record<StatusChamado, "default" | "secondary" | "outline"> = {
  aberto: "default",
  em_andamento: "secondary",
  resolvido: "outline",
};

type Mensagem = { id: string; role: "user" | "assistant"; conteudo: string };

const SUGESTOES = [
  "Como eu faço para matricular um aluno?",
  "Como eu emito um boleto para um aluno?",
  "Como eu faço a chamada e registro falta?",
  "Como eu registro uma ocorrência de um aluno?",
  "Como eu gero um documento para assinatura digital?",
  "Como eu cadastro uma nova turma?",
];

function TextoResposta({ texto }: { texto: string }) {
  const linhas = texto.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {linhas.map((linha, i) => {
        const trimmed = linha.trim();
        if (!trimmed) return <div key={i} className="h-1" />;

        const bulletMatch = trimmed.match(/^[-*]\s+(.*)/);
        const numberedMatch = trimmed.match(/^(\d+)[.)]\s+(.*)/);
        const headingMatch = trimmed.match(/^#{1,3}\s+(.*)/);
        const conteudo = bulletMatch?.[1] ?? numberedMatch?.[2] ?? headingMatch?.[1] ?? trimmed;

        const partes = conteudo
          .split(/(\*\*[^*]+\*\*)/g)
          .filter((p) => p !== "")
          .map((parte, j) =>
            parte.startsWith("**") && parte.endsWith("**") ? (
              <strong key={j}>{parte.slice(2, -2)}</strong>
            ) : (
              <span key={j}>{parte}</span>
            )
          );

        if (headingMatch) {
          return (
            <p key={i} className="font-semibold text-foreground mt-2">
              {partes}
            </p>
          );
        }
        if (numberedMatch) {
          return (
            <div key={i} className="flex gap-2">
              <span className="font-medium text-muted-foreground shrink-0">{numberedMatch[1]}.</span>
              <span>{partes}</span>
            </div>
          );
        }
        if (bulletMatch) {
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span className="text-muted-foreground shrink-0">•</span>
              <span>{partes}</span>
            </div>
          );
        }
        return <p key={i}>{partes}</p>;
      })}
    </div>
  );
}

export default function Suporte() {
  const { escolaAtivaId } = useEscolaAtiva();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [pergunta, setPergunta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const fimRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const [solicitacao, setSolicitacao] = useState<{ tipo: TipoSolicitacao; perguntaOrigem: string } | null>(null);
  const [descricaoSolicitacao, setDescricaoSolicitacao] = useState("");
  const [arquivosSolicitacao, setArquivosSolicitacao] = useState<File[]>([]);
  const [enviandoSolicitacao, setEnviandoSolicitacao] = useState(false);
  const [mostrarChamados, setMostrarChamados] = useState(false);
  const arquivoInputRef = useRef<HTMLInputElement>(null);

  const MAX_ANEXOS = 3;
  const MAX_TAMANHO_MB = 10;

  const adicionarArquivos = (lista: FileList | null) => {
    if (!lista) return;
    const novos = Array.from(lista).filter((f) => {
      if (f.size > MAX_TAMANHO_MB * 1024 * 1024) {
        toast.error(`"${f.name}" passa de ${MAX_TAMANHO_MB}MB.`);
        return false;
      }
      return true;
    });
    setArquivosSolicitacao((prev) => [...prev, ...novos].slice(0, MAX_ANEXOS));
  };

  const { data: chamadosEscola, isLoading: carregandoChamados } = useQuery({
    queryKey: ["chamados-escola", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("suporte_chamados")
        .select("id, tipo, descricao, status, resposta_admin, usuario_nome, created_at, anexos")
        .eq("escola_id", escolaAtivaId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as ChamadoEscola[];
    },
  });

  const abertosCount = (chamadosEscola ?? []).filter((c) => c.status !== "resolvido").length;

  const abrirSolicitacao = (tipo: TipoSolicitacao, perguntaOrigem = "") => {
    setSolicitacao({ tipo, perguntaOrigem });
    setDescricaoSolicitacao("");
    setArquivosSolicitacao([]);
  };

  const enviarSolicitacao = async () => {
    if (!solicitacao || !descricaoSolicitacao.trim() || !user) return;
    setEnviandoSolicitacao(true);
    try {
      const chamadoId = crypto.randomUUID();
      const { error } = await supabase.from("suporte_chamados").insert({
        id: chamadoId,
        escola_id: escolaAtivaId,
        usuario_id: user.id,
        usuario_nome: (user.user_metadata?.full_name as string | undefined) ?? user.email ?? null,
        usuario_email: user.email,
        tipo: solicitacao.tipo,
        descricao: descricaoSolicitacao.trim(),
        pergunta_origem: solicitacao.perguntaOrigem || null,
      });
      if (error) throw error;

      if (arquivosSolicitacao.length > 0 && escolaAtivaId) {
        const caminhos: string[] = [];
        for (const arquivo of arquivosSolicitacao) {
          const nomeLimpo = arquivo.name
            .normalize("NFD").replace(/[̀-ͯ]/g, "")
            .replace(/[^a-zA-Z0-9._-]/g, "_");
          const caminho = `${escolaAtivaId}/${chamadoId}/${Date.now()}-${nomeLimpo}`;
          const { error: errUpload } = await supabase.storage.from("suporte-anexos").upload(caminho, arquivo);
          if (errUpload) {
            toast.error(`Não consegui anexar "${arquivo.name}", mas o resto foi enviado.`);
            continue;
          }
          caminhos.push(caminho);
        }
        if (caminhos.length > 0) {
          await supabase.from("suporte_chamados").update({ anexos: caminhos }).eq("id", chamadoId);
        }
      }

      toast.success(
        solicitacao.tipo === "chamado" ? "Chamado aberto! Vamos olhar com atenção." : "Sugestão enviada, obrigado!"
      );
      setSolicitacao(null);
      qc.invalidateQueries({ queryKey: ["chamados-escola", escolaAtivaId] });
    } catch {
      toast.error("Não consegui enviar agora. Tente novamente em um instante.");
    } finally {
      setEnviandoSolicitacao(false);
    }
  };

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens, enviando]);

  const enviar = async (texto: string) => {
    const pergunta = texto.trim();
    if (!pergunta || enviando) return;

    const historico = mensagens.map((m) => ({ role: m.role, conteudo: m.conteudo }));
    setMensagens((prev) => [...prev, { id: crypto.randomUUID(), role: "user", conteudo: pergunta }]);
    setPergunta("");
    setEnviando(true);

    try {
      const { data, error } = await supabase.functions.invoke("suporte-chat", {
        body: { pergunta, historico, escola_id: escolaAtivaId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setMensagens((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", conteudo: data.resposta as string },
      ]);
    } catch (e) {
      toast.error("Não consegui falar com o suporte agora. Tente novamente em um instante.");
      setMensagens((prev) => prev.slice(0, -1));
      setPergunta(pergunta);
    } finally {
      setEnviando(false);
    }
  };

  const aoApertarTecla = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar(pergunta);
    }
  };

  const vazio = mensagens.length === 0;

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-6 py-4">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-foreground">
            <HelpCircle className="h-5 w-5 text-primary" />
            Central de Suporte
          </h1>
          <p className="text-sm text-muted-foreground">
            Pergunte "como eu faço" qualquer coisa no sistema e a IA te mostra o passo a passo.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setMostrarChamados(true)}>
            <ListChecks className="h-4 w-4" />
            Meus chamados
            {abertosCount > 0 && <Badge variant="secondary" className="ml-1">{abertosCount}</Badge>}
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => abrirSolicitacao("chamado")}>
            <LifeBuoy className="h-4 w-4" />
            Abrir chamado
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => abrirSolicitacao("melhoria")}>
            <Lightbulb className="h-4 w-4" />
            Sugerir melhoria
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {vazio ? (
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 pt-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Como posso te ajudar?</h2>
              <p className="text-sm text-muted-foreground">
                Descreva o que você precisa fazer no sistema que eu explico o caminho, tela por tela.
              </p>
            </div>
            <Button
              size="lg"
              className="gap-2"
              onClick={() => inputRef.current?.focus()}
            >
              <HelpCircle className="h-4 w-4" />
              Como eu faço...?
            </Button>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGESTOES.map((s) => (
                <button
                  key={s}
                  onClick={() => enviar(s)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            {mensagens.map((m, i) => (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-1.5"}>
                <Card
                  className={
                    m.role === "user"
                      ? "max-w-[85%] bg-primary px-4 py-3 text-primary-foreground"
                      : "max-w-[85%] bg-card px-4 py-3"
                  }
                >
                  {m.role === "assistant" ? (
                    <TextoResposta texto={m.conteudo} />
                  ) : (
                    <p className="text-sm leading-relaxed">{m.conteudo}</p>
                  )}
                </Card>
                {m.role === "assistant" && (
                  <div className="flex gap-3 pl-1 text-xs text-muted-foreground">
                    <span>Isso não resolveu?</span>
                    <button
                      className="underline-offset-2 hover:underline hover:text-primary"
                      onClick={() => abrirSolicitacao("chamado", mensagens[i - 1]?.conteudo ?? "")}
                    >
                      Abrir chamado
                    </button>
                    <button
                      className="underline-offset-2 hover:underline hover:text-primary"
                      onClick={() => abrirSolicitacao("melhoria", mensagens[i - 1]?.conteudo ?? "")}
                    >
                      Sugerir melhoria
                    </button>
                  </div>
                )}
              </div>
            ))}
            {enviando && (
              <div className="flex justify-start">
                <Card className="flex items-center gap-2 bg-card px-4 py-3">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Pensando...</span>
                </Card>
              </div>
            )}
            <div ref={fimRef} />
          </div>
        )}
      </div>

      <div className="border-t px-6 py-4">
        <div className="mx-auto flex max-w-2xl items-end gap-2">
          <Textarea
            ref={inputRef}
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            onKeyDown={aoApertarTecla}
            placeholder="Como eu faço para...?"
            className="min-h-[44px] max-h-32 resize-none"
            disabled={enviando}
          />
          <Button onClick={() => enviar(pergunta)} disabled={enviando || !pergunta.trim()} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mx-auto mt-2 max-w-2xl text-center text-xs text-muted-foreground">
          A IA responde com base no manual do sistema. Para problemas específicos da sua escola, fale com o
          suporte humano.
        </p>
      </div>

      <Dialog open={!!solicitacao} onOpenChange={(open) => !open && setSolicitacao(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {solicitacao?.tipo === "chamado" ? "Abrir chamado" : "Sugerir melhoria"}
            </DialogTitle>
            <DialogDescription>
              {solicitacao?.tipo === "chamado"
                ? "Descreva o que não funcionou ou o que você precisava fazer. Nossa equipe vai olhar com atenção."
                : "Conte sua ideia de melhoria para o sistema. Toda sugestão ajuda a gente a evoluir."}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={descricaoSolicitacao}
            onChange={(e) => setDescricaoSolicitacao(e.target.value)}
            placeholder={
              solicitacao?.tipo === "chamado"
                ? "Ex: Tentei registrar um boleto e deu um erro..."
                : "Ex: Seria útil se a tela de Turmas também mostrasse..."
            }
            className="min-h-[120px]"
          />

          <div className="space-y-2">
            <input
              ref={arquivoInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                adicionarArquivos(e.target.files);
                e.target.value = "";
              }}
            />
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => arquivoInputRef.current?.click()}
              disabled={arquivosSolicitacao.length >= MAX_ANEXOS}
            >
              <Paperclip className="h-3.5 w-3.5" />
              Anexar arquivo
            </Button>
            {arquivosSolicitacao.length > 0 && (
              <ul className="space-y-1">
                {arquivosSolicitacao.map((f, i) => (
                  <li key={i} className="flex items-center justify-between rounded-md border px-2 py-1 text-xs">
                    <span className="flex items-center gap-1.5 truncate">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      {f.name}
                    </span>
                    <button onClick={() => setArquivosSolicitacao((prev) => prev.filter((_, j) => j !== i))}>
                      <X className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted-foreground">Até {MAX_ANEXOS} arquivos, {MAX_TAMANHO_MB}MB cada.</p>
          </div>

          <DialogFooter>
            <Button
              onClick={enviarSolicitacao}
              disabled={!descricaoSolicitacao.trim() || enviandoSolicitacao}
            >
              {enviandoSolicitacao ? "Enviando..." : "Enviar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={mostrarChamados} onOpenChange={setMostrarChamados}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Chamados e sugestões da escola</SheetTitle>
            <SheetDescription>
              Tudo que foi aberto ou sugerido por aqui, de qualquer pessoa da escola.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4 space-y-3">
            {carregandoChamados && (
              <p className="text-sm text-muted-foreground">Carregando…</p>
            )}
            {!carregandoChamados && !chamadosEscola?.length && (
              <p className="text-sm text-muted-foreground">Nenhum chamado ou sugestão aberto ainda.</p>
            )}
            {chamadosEscola?.map((c) => (
              <Card key={c.id} className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    {c.tipo === "chamado" ? (
                      <LifeBuoy className="h-3.5 w-3.5 text-destructive" />
                    ) : (
                      <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                    )}
                    {c.tipo === "chamado" ? "Chamado" : "Sugestão"}
                  </div>
                  <Badge variant={STATUS_VARIANT[c.status]}>{STATUS_LABEL[c.status]}</Badge>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed">{c.descricao}</p>
                {!!c.anexos?.length && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {c.anexos.map((caminho) => (
                      <button
                        key={caminho}
                        onClick={() => abrirAnexo(caminho)}
                        className="flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs text-muted-foreground hover:text-primary"
                      >
                        <Paperclip className="h-3 w-3" />
                        <span className="max-w-[140px] truncate">{nomeAnexo(caminho)}</span>
                      </button>
                    ))}
                  </div>
                )}
                {c.resposta_admin && (
                  <div className="mt-2 rounded-md bg-muted/50 p-2 text-xs">
                    <span className="font-medium">Resposta: </span>
                    {c.resposta_admin}
                  </div>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  {c.usuario_nome ?? "Alguém da escola"} ·{" "}
                  {new Date(c.created_at).toLocaleDateString("pt-BR")}
                </p>
              </Card>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
