import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { mascaraTelefone } from "@/lib/masks";
import { useEscolaAtiva } from "@/contexts/EscolaContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ShieldCheck, UserPlus, UserCog, Plus, Settings, Trash2 } from "lucide-react";
import { useSignedUrl } from "@/hooks/useSignedUrl";
import { useCepLookup, mascaraCEP } from "@/hooks/useCepLookup";
import { useCnpjLookup, mascaraCNPJ } from "@/hooks/useCnpjLookup";
import { CAMPOS_MATRICULA_CONFIGURAVEIS } from "@/components/AlunoCamposFieldset";

type Papel = { id: string; nome: string; descricao: string | null; escola_id: string | null; papel_sistema: boolean };
type Modulo = { id: string; codigo: string; nome: string; ordem: number | null };
type Permissao = { id: string; modulo_id: string; acao: string };
type PapelPermissao = { papel_id: string; permissao_id: string };
type UsuarioEscolaRow = {
  id: string; user_id: string; papel_id: string; ativo: boolean; criado_em: string; escola_id: string;
  atendente_atendimento: boolean;
  profiles: { full_name: string | null; email: string | null } | null;
  papeis: { nome: string } | null;
  escolas: { nome: string } | null;
};
type EscolaGrupo = { escola_id: string; nome: string; eh_matriz: boolean; posso_gerenciar: boolean };
type UnidadeDoUsuario = {
  usuario_escola_id: string; escola_id: string; escola_nome: string;
  eh_matriz: boolean; papel_id: string; papel_nome: string; ativo: boolean; posso_gerenciar: boolean;
  atendente_atendimento: boolean;
};
type UsuarioAgrupado = {
  user_id: string; nome: string; email: string | null; unidades: UnidadeDoUsuario[];
};

const ACOES = ["visualizar", "criar", "editar", "excluir", "assinar"] as const;

export default function Configuracoes() {
  const qc = useQueryClient();
  const { escolaAtivaId } = useEscolaAtiva();
  const [papelSelecionado, setPapelSelecionado] = useState<Papel | null>(null);
  const [novoPapelOpen, setNovoPapelOpen] = useState(false);
  const [novoPapelNome, setNovoPapelNome] = useState("");
  const [novoPapelDesc, setNovoPapelDesc] = useState("");
  const [convidarOpen, setConvidarOpen] = useState(false);
  const [abaCadastro, setAbaCadastro] = useState<"novo" | "existente">("novo");
  const [novoNome, setNovoNome] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [novoPapelId, setNovoPapelId] = useState("");
  const [convidarEmail, setConvidarEmail] = useState("");
  const [convidarPapelId, setConvidarPapelId] = useState("");
  const [unidadesSelecionadas, setUnidadesSelecionadas] = useState<string[]>([]);
  const [addUnidadeUser, setAddUnidadeUser] = useState<UsuarioAgrupado | null>(null);
  const [addUnidadeForm, setAddUnidadeForm] = useState({ escola_id: "", papel_id: "" });

  const { data: papeis } = useQuery({
    queryKey: ["papeis", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("papeis")
        .select("id, nome, descricao, escola_id, papel_sistema")
        .eq("escola_id", escolaAtivaId!)
        .order("nome");
      if (error) throw error;
      return data as Papel[];
    },
  });

  const { data: modulos } = useQuery({
    queryKey: ["modulos-sistema"],
    queryFn: async () => {
      const { data, error } = await supabase.from("modulos_sistema").select("*").order("ordem");
      if (error) throw error;
      return data as Modulo[];
    },
  });

  const { data: permissoes } = useQuery({
    queryKey: ["permissoes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("permissoes").select("*");
      if (error) throw error;
      return data as Permissao[];
    },
  });

  const { data: papelPermissoesAtuais } = useQuery({
    queryKey: ["papel-permissoes", papelSelecionado?.id],
    enabled: !!papelSelecionado,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("papel_permissoes")
        .select("papel_id, permissao_id")
        .eq("papel_id", papelSelecionado!.id);
      if (error) throw error;
      return data as PapelPermissao[];
    },
  });

  const { data: escolasGrupo } = useQuery({
    queryKey: ["escolas-grupo", escolaAtivaId],
    enabled: !!escolaAtivaId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("escolas_gerenciaveis_do_grupo", { p_escola_id: escolaAtivaId });
      if (error) throw error;
      return (data ?? []) as EscolaGrupo[];
    },
  });

  const idsDoGrupo = useMemo(() => (escolasGrupo ?? []).map((e) => e.escola_id), [escolasGrupo]);
  const unidadesGerenciaveis = useMemo(
    () => (escolasGrupo ?? []).filter((e) => e.posso_gerenciar),
    [escolasGrupo],
  );
  const grupoTemFiliais = (escolasGrupo?.length ?? 0) > 1;

  const { data: usuariosRaw } = useQuery({
    queryKey: ["usuarios-grupo", idsDoGrupo],
    enabled: idsDoGrupo.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("usuarios_escolas")
        .select("id, user_id, papel_id, ativo, atendente_atendimento, criado_em, escola_id, profiles(full_name, email), papeis(nome), escolas(nome)")
        .in("escola_id", idsDoGrupo)
        .order("criado_em");
      if (error) throw error;
      return data as unknown as UsuarioEscolaRow[];
    },
  });

  const { data: papeisPorEscola } = useQuery({
    queryKey: ["papeis-por-escola", idsDoGrupo],
    enabled: idsDoGrupo.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("papeis")
        .select("id, nome, escola_id")
        .in("escola_id", idsDoGrupo)
        .order("nome");
      if (error) throw error;
      return data as { id: string; nome: string; escola_id: string }[];
    },
  });

  const mudarPapel = useMutation({
    mutationFn: async ({ id, papel_id }: { id: string; papel_id: string }) => {
      const { error } = await supabase.from("usuarios_escolas").update({ papel_id }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Papel atualizado.");
      qc.invalidateQueries({ queryKey: ["usuarios-grupo"] });
      qc.invalidateQueries({ queryKey: ["minhas-permissoes"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const removerVinculo = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("usuarios_escolas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Vínculo removido.");
      qc.invalidateQueries({ queryKey: ["usuarios-grupo"] });
      qc.invalidateQueries({ queryKey: ["minhas-permissoes"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const adicionarUnidade = useMutation({
    mutationFn: async () => {
      if (!addUnidadeUser) return;
      const { error } = await supabase.from("usuarios_escolas").insert({
        user_id: addUnidadeUser.user_id,
        escola_id: addUnidadeForm.escola_id,
        papel_id: addUnidadeForm.papel_id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Usuário liberado na unidade.");
      setAddUnidadeUser(null);
      setAddUnidadeForm({ escola_id: "", papel_id: "" });
      qc.invalidateQueries({ queryKey: ["usuarios-grupo"] });
      qc.invalidateQueries({ queryKey: ["minhas-permissoes"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const unidadesDisponiveisParaAdd = (u: UsuarioAgrupado) =>
    unidadesGerenciaveis.filter((e) => !u.unidades.some((un) => un.escola_id === e.escola_id));

  const usuarios = useMemo<UsuarioAgrupado[]>(() => {
    if (!usuariosRaw) return [];
    const infoEscola = new Map((escolasGrupo ?? []).map((e) => [e.escola_id, e]));
    const porUsuario = new Map<string, UsuarioAgrupado>();
    for (const r of usuariosRaw) {
      let ag = porUsuario.get(r.user_id);
      if (!ag) {
        ag = { user_id: r.user_id, nome: r.profiles?.full_name ?? "—", email: r.profiles?.email ?? null, unidades: [] };
        porUsuario.set(r.user_id, ag);
      }
      const info = infoEscola.get(r.escola_id);
      ag.unidades.push({
        usuario_escola_id: r.id,
        escola_id: r.escola_id,
        escola_nome: r.escolas?.nome ?? "Unidade",
        eh_matriz: info?.eh_matriz ?? false,
        papel_id: r.papel_id,
        papel_nome: r.papeis?.nome ?? "—",
        ativo: r.ativo,
        posso_gerenciar: info?.posso_gerenciar ?? false,
        atendente_atendimento: r.atendente_atendimento,
      });
    }
    for (const ag of porUsuario.values()) {
      ag.unidades.sort((a, b) => Number(b.eh_matriz) - Number(a.eh_matriz) || a.escola_nome.localeCompare(b.escola_nome));
    }
    return [...porUsuario.values()].sort((a, b) => a.nome.localeCompare(b.nome));
  }, [usuariosRaw, escolasGrupo]);

  const criarPapel = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("papeis").insert({
        escola_id: escolaAtivaId,
        nome: novoPapelNome,
        descricao: novoPapelDesc || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Papel criado");
      qc.invalidateQueries({ queryKey: ["papeis"] });
      setNovoPapelOpen(false);
      setNovoPapelNome("");
      setNovoPapelDesc("");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const togglePermissao = useMutation({
    mutationFn: async ({ permissaoId, marcado }: { permissaoId: string; marcado: boolean }) => {
      if (!papelSelecionado) return;
      if (marcado) {
        const { error } = await supabase.from("papel_permissoes").insert({
          papel_id: papelSelecionado.id, permissao_id: permissaoId,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.from("papel_permissoes")
          .delete().eq("papel_id", papelSelecionado.id).eq("permissao_id", permissaoId);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["papel-permissoes", papelSelecionado?.id] }),
    onError: (e: any) => toast.error(e.message),
  });

  const [permissoesExtraUnidade, setPermissoesExtraUnidade] = useState<UnidadeDoUsuario | null>(null);

  const { data: papelPermissoesDaUnidade } = useQuery({
    queryKey: ["papel-permissoes", permissoesExtraUnidade?.papel_id],
    enabled: !!permissoesExtraUnidade,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("papel_permissoes")
        .select("papel_id, permissao_id")
        .eq("papel_id", permissoesExtraUnidade!.papel_id);
      if (error) throw error;
      return data as PapelPermissao[];
    },
  });

  const { data: permissoesExtraAtuais } = useQuery({
    queryKey: ["usuario-permissoes-extra", permissoesExtraUnidade?.usuario_escola_id],
    enabled: !!permissoesExtraUnidade,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("usuario_permissoes_extra")
        .select("permissao_id")
        .eq("usuario_escola_id", permissoesExtraUnidade!.usuario_escola_id);
      if (error) throw error;
      return data as { permissao_id: string }[];
    },
  });

  const toggleExtra = useMutation({
    mutationFn: async ({ permissaoId, marcado }: { permissaoId: string; marcado: boolean }) => {
      if (!permissoesExtraUnidade) return;
      if (marcado) {
        const { error } = await supabase.from("usuario_permissoes_extra").insert({
          usuario_escola_id: permissoesExtraUnidade.usuario_escola_id, permissao_id: permissaoId,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.from("usuario_permissoes_extra")
          .delete().eq("usuario_escola_id", permissoesExtraUnidade.usuario_escola_id).eq("permissao_id", permissaoId);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["usuario-permissoes-extra", permissoesExtraUnidade?.usuario_escola_id] }),
    onError: (e: any) => toast.error(e.message),
  });

  const nomeDoPapel = (id: string) => papeis?.find((p) => p.id === id)?.nome ?? "";
  const escolasParaGravar = () =>
    grupoTemFiliais ? unidadesSelecionadas : escolaAtivaId ? [escolaAtivaId] : [];

  const criarUsuarioNovo = useMutation({
    mutationFn: async () => {
      const escola_ids = escolasParaGravar();
      if (escola_ids.length === 0) throw new Error("Selecione ao menos uma unidade");
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-criar-usuario`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: novoEmail,
            password: novaSenha,
            full_name: novoNome,
            escola_ids,
            papel_nome: nomeDoPapel(novoPapelId),
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erro ao criar usuário");
      return data;
    },
    onSuccess: () => {
      toast.success("Usuário criado e vinculado com sucesso");
      qc.invalidateQueries({ queryKey: ["usuarios-grupo"] });
      setConvidarOpen(false);
      setNovoNome("");
      setNovoEmail("");
      setNovaSenha("");
      setNovoPapelId("");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const convidarUsuario = useMutation({
    mutationFn: async () => {
      const escola_ids = escolasParaGravar();
      if (escola_ids.length === 0) throw new Error("Selecione ao menos uma unidade");
      const { error } = await supabase.rpc("vincular_usuario_multi_escola", {
        p_escola_ids: escola_ids,
        p_email: convidarEmail,
        p_papel_nome: nomeDoPapel(convidarPapelId),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Usuário vinculado com sucesso");
      qc.invalidateQueries({ queryKey: ["usuarios-grupo"] });
      setConvidarOpen(false);
      setConvidarEmail("");
      setConvidarPapelId("");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const toggleAtivo = useMutation({
    mutationFn: async ({ id, ativo }: { id: string; ativo: boolean }) => {
      const { error } = await supabase.from("usuarios_escolas").update({ ativo }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Atualizado");
      qc.invalidateQueries({ queryKey: ["usuarios-grupo"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const toggleAtendente = useMutation({
    mutationFn: async ({ id, atendente_atendimento }: { id: string; atendente_atendimento: boolean }) => {
      const { error } = await supabase.from("usuarios_escolas").update({ atendente_atendimento }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Atualizado");
      qc.invalidateQueries({ queryKey: ["usuarios-grupo"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  useEffect(() => {
    if (convidarOpen) {
      setUnidadesSelecionadas(escolaAtivaId ? [escolaAtivaId] : []);
    }
  }, [convidarOpen, escolaAtivaId]);

  const toggleUnidade = (id: string) =>
    setUnidadesSelecionadas((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const podeResetarSenha = (u: UsuarioAgrupado) => u.unidades.some((un) => un.posso_gerenciar);

  const unidadesPicker = grupoTemFiliais ? (
    <div>
      <Label>Unidades</Label>
      <div className="mt-1 space-y-1.5 rounded-md border p-3">
        {unidadesGerenciaveis.map((e) => (
          <label key={e.escola_id} className="flex items-center gap-2 text-sm cursor-pointer">
            <Checkbox
              checked={unidadesSelecionadas.includes(e.escola_id)}
              onCheckedChange={() => toggleUnidade(e.escola_id)}
            />
            <span>{e.nome}</span>
            {e.eh_matriz && <Badge variant="outline" className="text-[10px]">Matriz</Badge>}
          </label>
        ))}
        {unidadesGerenciaveis.length === 0 && (
          <p className="text-xs text-muted-foreground">Você não gerencia usuários em nenhuma unidade deste grupo.</p>
        )}
      </div>
      <p className="text-xs text-muted-foreground mt-1">O papel escolhido vale para todas as unidades marcadas.</p>
    </div>
  ) : null;

  const solicitarResetSenha = async (email: string | undefined) => {
    if (!email) return;
    if (!confirm(`Enviar e-mail de redefinição de senha para ${email}?`)) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    if (error) {
      toast.error("Erro ao enviar: " + error.message);
      return;
    }
    toast.success(`E-mail de redefinição enviado para ${email}.`);
  };

  const temPermissao = (permissaoId: string) =>
    !!papelPermissoesAtuais?.some((pp) => pp.permissao_id === permissaoId);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="h-6 w-6" /> Configurações
        </h1>
        <Badge variant="outline" className="text-xs"><ShieldCheck className="mr-1 h-3 w-3" />Administração</Badge>
      </div>

      <Tabs defaultValue="usuarios">
        <TabsList>
          <TabsTrigger value="usuarios">Usuários</TabsTrigger>
          <TabsTrigger value="papeis">Papéis e Permissões</TabsTrigger>
          <TabsTrigger value="parametros">Parâmetros</TabsTrigger>
        </TabsList>

        <TabsContent value="usuarios" className="space-y-4 mt-4">
          <div className="flex justify-end">
            <Dialog open={convidarOpen} onOpenChange={setConvidarOpen}>
              <DialogTrigger asChild>
                <Button><UserPlus className="h-4 w-4 mr-2" />Novo usuário</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Adicionar usuário</DialogTitle>
                </DialogHeader>
                <Tabs value={abaCadastro} onValueChange={(v) => setAbaCadastro(v as "novo" | "existente")}>
                  <TabsList className="grid grid-cols-2 w-full">
                    <TabsTrigger value="novo"><UserPlus className="h-4 w-4 mr-1.5" />Criar novo</TabsTrigger>
                    <TabsTrigger value="existente"><UserCog className="h-4 w-4 mr-1.5" />Já tem conta</TabsTrigger>
                  </TabsList>

                  <TabsContent value="novo" className="space-y-3 mt-3">
                    <DialogDescription>
                      Cria a conta de login direto por aqui, com uma senha temporária que você repassa pra pessoa.
                    </DialogDescription>
                    <div>
                      <Label>Nome completo</Label>
                      <Input value={novoNome} onChange={(e) => setNovoNome(e.target.value)} placeholder="Nome da pessoa" />
                    </div>
                    <div>
                      <Label>E-mail</Label>
                      <Input type="email" value={novoEmail} onChange={(e) => setNovoEmail(e.target.value)} placeholder="pessoa@exemplo.com" />
                    </div>
                    <div>
                      <Label>Senha temporária</Label>
                      <Input type="text" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} placeholder="Mínimo 6 caracteres" />
                    </div>
                    <div>
                      <Label>Papel</Label>
                      <Select value={novoPapelId} onValueChange={setNovoPapelId}>
                        <SelectTrigger><SelectValue placeholder="Selecione o papel" /></SelectTrigger>
                        <SelectContent>
                          {papeis?.map((p) => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    {unidadesPicker}
                    <DialogFooter>
                      <Button
                        onClick={() => criarUsuarioNovo.mutate()}
                        disabled={
                          !novoNome || !novoEmail || novaSenha.length < 6 || !novoPapelId ||
                          (grupoTemFiliais && unidadesSelecionadas.length === 0) ||
                          criarUsuarioNovo.isPending
                        }
                      >
                        {criarUsuarioNovo.isPending ? "Criando..." : "Criar e vincular"}
                      </Button>
                    </DialogFooter>
                  </TabsContent>

                  <TabsContent value="existente" className="space-y-3 mt-3">
                    <DialogDescription>
                      Use isso se a pessoa já criou a própria conta na tela de login (ex: já usa em outra escola).
                    </DialogDescription>
                    <div>
                      <Label>E-mail do usuário</Label>
                      <Input value={convidarEmail} onChange={(e) => setConvidarEmail(e.target.value)} placeholder="pessoa@exemplo.com" />
                    </div>
                    <div>
                      <Label>Papel</Label>
                      <Select value={convidarPapelId} onValueChange={setConvidarPapelId}>
                        <SelectTrigger><SelectValue placeholder="Selecione o papel" /></SelectTrigger>
                        <SelectContent>
                          {papeis?.map((p) => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    {unidadesPicker}
                    <DialogFooter>
                      <Button
                        onClick={() => convidarUsuario.mutate()}
                        disabled={
                          !convidarEmail || !convidarPapelId ||
                          (grupoTemFiliais && unidadesSelecionadas.length === 0) ||
                          convidarUsuario.isPending
                        }
                      >
                        {convidarUsuario.isPending ? "Vinculando..." : "Vincular"}
                      </Button>
                    </DialogFooter>
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>E-mail</TableHead>
                    <TableHead>Unidades e papéis</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!usuarios.length && (
                    <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">Nenhum usuário vinculado ainda.</TableCell></TableRow>
                  )}
                  {usuarios.map((u) => (
                    <TableRow key={u.user_id}>
                      <TableCell className="font-medium align-top">{u.nome}</TableCell>
                      <TableCell className="text-muted-foreground align-top">{u.email ?? "—"}</TableCell>
                      <TableCell className="align-top">
                        <div className="flex flex-col gap-1.5">
                          {u.unidades.map((un) => (
                            <div key={un.usuario_escola_id} className="flex flex-wrap items-center gap-1.5">
                              <Badge variant={un.eh_matriz ? "default" : "outline"} className="text-[10px]">
                                {un.eh_matriz ? "Matriz" : un.escola_nome}
                              </Badge>
                              {un.posso_gerenciar ? (
                                <Select
                                  value={un.papel_id}
                                  onValueChange={(v) => v !== un.papel_id && mudarPapel.mutate({ id: un.usuario_escola_id, papel_id: v })}
                                >
                                  <SelectTrigger className="h-6 w-[150px] text-xs"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    {(papeisPorEscola ?? []).filter((p) => p.escola_id === un.escola_id).map((p) => (
                                      <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <span className="text-xs text-muted-foreground">{un.papel_nome}</span>
                              )}
                              {!un.ativo && <span className="text-[10px] text-muted-foreground">(inativo)</span>}
                              {un.posso_gerenciar && (
                                <>
                                  <Button
                                    size="sm" variant="ghost" className="h-5 px-1.5 text-[10px]"
                                    onClick={() => setPermissoesExtraUnidade(un)}
                                  >
                                    Permissões extras
                                  </Button>
                                  <Button
                                    size="sm" variant="ghost"
                                    className={`h-5 px-1.5 text-[10px] ${un.atendente_atendimento ? "text-emerald-600" : ""}`}
                                    title="Aparece como opção ao transferir uma conversa no Atendimento (WhatsApp), independente de outras permissões"
                                    onClick={() => toggleAtendente.mutate({ id: un.usuario_escola_id, atendente_atendimento: !un.atendente_atendimento })}
                                  >
                                    {un.atendente_atendimento ? "✓ Atendente" : "Atendente"}
                                  </Button>
                                  <Button
                                    size="sm" variant="ghost" className="h-5 px-1.5 text-[10px]"
                                    onClick={() => toggleAtivo.mutate({ id: un.usuario_escola_id, ativo: !un.ativo })}
                                  >
                                    {un.ativo ? "Desativar" : "Reativar"}
                                  </Button>
                                  <Button
                                    size="sm" variant="ghost" className="h-5 px-1.5 text-[10px] text-destructive"
                                    onClick={() => {
                                      if (confirm(`Remover o acesso de ${u.nome} em ${un.eh_matriz ? "Matriz" : un.escola_nome}?`))
                                        removerVinculo.mutate(un.usuario_escola_id);
                                    }}
                                  >
                                    Remover
                                  </Button>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right align-top space-x-1">
                        {grupoTemFiliais && unidadesDisponiveisParaAdd(u).length > 0 && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setAddUnidadeForm({ escola_id: "", papel_id: "" });
                              setAddUnidadeUser(u);
                            }}
                          >
                            + Unidade
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => solicitarResetSenha(u.email ?? undefined)}
                          disabled={!u.email || !podeResetarSenha(u)}
                        >
                          Resetar Senha
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Dialog open={!!addUnidadeUser} onOpenChange={(o) => !o && setAddUnidadeUser(null)}>
            <DialogContent>
              <DialogHeader><DialogTitle>Liberar {addUnidadeUser?.nome} em outra unidade</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Unidade</Label>
                  <Select
                    value={addUnidadeForm.escola_id}
                    onValueChange={(v) => setAddUnidadeForm({ escola_id: v, papel_id: "" })}
                  >
                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      {addUnidadeUser && unidadesDisponiveisParaAdd(addUnidadeUser).map((e) => (
                        <SelectItem key={e.escola_id} value={e.escola_id}>
                          {e.nome}{e.eh_matriz ? " (Matriz)" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Papel</Label>
                  <Select
                    value={addUnidadeForm.papel_id}
                    onValueChange={(v) => setAddUnidadeForm({ ...addUnidadeForm, papel_id: v })}
                    disabled={!addUnidadeForm.escola_id}
                  >
                    <SelectTrigger><SelectValue placeholder="Selecione o papel" /></SelectTrigger>
                    <SelectContent>
                      {(papeisPorEscola ?? []).filter((p) => p.escola_id === addUnidadeForm.escola_id).map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={() => adicionarUnidade.mutate()}
                  disabled={!addUnidadeForm.escola_id || !addUnidadeForm.papel_id || adicionarUnidade.isPending}
                >
                  {adicionarUnidade.isPending ? "Liberando..." : "Liberar acesso"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={!!permissoesExtraUnidade} onOpenChange={(o) => !o && setPermissoesExtraUnidade(null)}>
            <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  Permissões extras {permissoesExtraUnidade ? `— ${permissoesExtraUnidade.papel_nome}` : ""}
                </DialogTitle>
                <DialogDescription>
                  Além do que o papel "{permissoesExtraUnidade?.papel_nome}" já dá (marcado e travado), você pode liberar
                  permissões extras só para este vínculo, sem mudar o papel nem afetar outros usuários com o mesmo papel.
                </DialogDescription>
              </DialogHeader>
              {permissoesExtraUnidade && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Módulo</TableHead>
                      {ACOES.map((a) => <TableHead key={a} className="text-center capitalize">{a}</TableHead>)}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {modulos?.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">{m.nome}</TableCell>
                        {ACOES.map((acao) => {
                          const perm = permissoes?.find((p) => p.modulo_id === m.id && p.acao === acao);
                          if (!perm) return <TableCell key={acao} />;
                          const viaPapel = papelPermissoesDaUnidade?.some((pp) => pp.permissao_id === perm.id);
                          const viaExtra = permissoesExtraAtuais?.some((pe) => pe.permissao_id === perm.id);
                          return (
                            <TableCell key={acao} className="text-center">
                              <Checkbox
                                checked={!!(viaPapel || viaExtra)}
                                disabled={viaPapel}
                                onCheckedChange={(v) => toggleExtra.mutate({ permissaoId: perm.id, marcado: !!v })}
                              />
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="papeis" className="space-y-4 mt-4">
          <div className="grid grid-cols-3 gap-4">
            <Card className="col-span-1">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Papéis</CardTitle>
                <Dialog open={novoPapelOpen} onOpenChange={setNovoPapelOpen}>
                  <DialogTrigger asChild><Button size="icon" variant="ghost"><Plus className="h-4 w-4" /></Button></DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Novo papel</DialogTitle></DialogHeader>
                    <div className="space-y-3">
                      <div><Label>Nome</Label><Input value={novoPapelNome} onChange={(e) => setNovoPapelNome(e.target.value)} /></div>
                      <div><Label>Descrição</Label><Input value={novoPapelDesc} onChange={(e) => setNovoPapelDesc(e.target.value)} /></div>
                    </div>
                    <DialogFooter>
                      <Button onClick={() => criarPapel.mutate()} disabled={!novoPapelNome || criarPapel.isPending}>Criar</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="space-y-1">
                {papeis?.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPapelSelecionado(p)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm ${papelSelecionado?.id === p.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                  >
                    {p.nome}
                    {p.escola_id === null && <span className="text-xs opacity-70 ml-1">(modelo)</span>}
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="col-span-2">
              <CardHeader>
                <CardTitle className="text-base">
                  {papelSelecionado ? `Permissões: ${papelSelecionado.nome}` : "Selecione um papel"}
                </CardTitle>
                {papelSelecionado?.escola_id === null && (
                  <CardDescription>Este é um papel-modelo (somente leitura). Crie um papel novo para editar permissões.</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {papelSelecionado && (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Módulo</TableHead>
                        {ACOES.map((a) => <TableHead key={a} className="text-center capitalize">{a}</TableHead>)}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {modulos?.map((m) => (
                        <TableRow key={m.id}>
                          <TableCell className="font-medium">{m.nome}</TableCell>
                          {ACOES.map((acao) => {
                            const perm = permissoes?.find((p) => p.modulo_id === m.id && p.acao === acao);
                            if (!perm) return <TableCell key={acao} />;
                            return (
                              <TableCell key={acao} className="text-center">
                                <Checkbox
                                  checked={temPermissao(perm.id)}
                                  disabled={papelSelecionado.escola_id === null}
                                  onCheckedChange={(v) => togglePermissao.mutate({ permissaoId: perm.id, marcado: !!v })}
                                />
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="parametros" className="space-y-4 mt-4">
          <ParametrosTab escolaId={escolaAtivaId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ParametrosTab({ escolaId }: { escolaId: string | null }) {
  const qc = useQueryClient();
  const { refetchEscolas } = useEscolaAtiva();
  const [salvandoModelo, setSalvandoModelo] = useState(false);
  const [enviandoLogo, setEnviandoLogo] = useState(false);
  const [salvandoDados, setSalvandoDados] = useState(false);
  const [dadosForm, setDadosForm] = useState({
    nome: "", razao_social: "", cnpj: "", cidade: "", uf: "", endereco: "", cep: "", telefone: "", email: "",
  });
  const { buscarCep, buscando: buscandoCep } = useCepLookup();
  const { buscarCnpj, buscando: buscandoCnpj } = useCnpjLookup();

  const handleCepBlur = async () => {
    const resultado = await buscarCep(dadosForm.cep);
    if (!resultado) return;
    setDadosForm((f) => ({
      ...f,
      endereco: f.endereco || resultado.logradouro,
      cidade: resultado.cidade,
      uf: resultado.uf,
    }));
  };

  const handleCnpjBlur = async () => {
    const { dados: resultado, erro } = await buscarCnpj(dadosForm.cnpj);
    if (erro) { toast.error(erro); return; }
    if (!resultado) return;
    setDadosForm((f) => ({
      ...f,
      nome: f.nome || resultado.nomeFantasia || resultado.razaoSocial,
      razao_social: f.razao_social || resultado.razaoSocial,
      telefone: f.telefone || resultado.telefone,
      cep: f.cep || resultado.cep,
      endereco: f.endereco || resultado.logradouro,
      cidade: f.cidade || resultado.cidade,
      uf: f.uf || resultado.uf,
    }));
  };

  const { data: escola } = useQuery({
    queryKey: ["escola-parametros", escolaId],
    enabled: !!escolaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("escolas")
        .select("id, nome, razao_social, modelo_avaliacao, media_aprovacao, media_recuperacao, logo_url, cnpj, cidade, uf, endereco, cep, telefone, email, campos_matricula_visiveis, dia_faturamento_automatico, carteirinha_qr_url, carteirinha_validade_meses, assinatura_padrao_path, assinatura_padrao_cargo, cie, inep, historico_linha1, historico_linha2, historico_orgao_regional, historico_ato_legal, historico_observacoes, historico_diretor_nome, historico_diretor_rg, historico_secretario_nome, historico_secretario_rg")
        .eq("id", escolaId!)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const { data: logoUrlAssinada } = useSignedUrl("escola-logos", escola?.logo_url);
  const { data: assinaturaPadraoUrl } = useSignedUrl("escola-logos", (escola as any)?.assinatura_padrao_path);
  const [camposMatricula, setCamposMatricula] = useState<Record<string, boolean>>({});
  const [salvandoCampos, setSalvandoCampos] = useState(false);
  const [diaFaturamento, setDiaFaturamento] = useState("");
  const [salvandoFaturamento, setSalvandoFaturamento] = useState(false);
  const [carteirinhaQr, setCarteirinhaQr] = useState("");
  const [carteirinhaValidade, setCarteirinhaValidade] = useState("12");
  const [salvandoCarteirinha, setSalvandoCarteirinha] = useState(false);
  const [enviandoAssinatura, setEnviandoAssinatura] = useState(false);
  const [cargoAssinaturaPadrao, setCargoAssinaturaPadrao] = useState("Diretora");
  const [salvandoCargoAssinatura, setSalvandoCargoAssinatura] = useState(false);
  const [historicoCie, setHistoricoCie] = useState("");
  const [historicoInep, setHistoricoInep] = useState("");
  const [historicoLinha1, setHistoricoLinha1] = useState("");
  const [historicoLinha2, setHistoricoLinha2] = useState("");
  const [historicoOrgaoRegional, setHistoricoOrgaoRegional] = useState("");
  const [historicoAtoLegal, setHistoricoAtoLegal] = useState("");
  const [historicoObservacoes, setHistoricoObservacoes] = useState("");
  const [historicoDiretorNome, setHistoricoDiretorNome] = useState("");
  const [historicoDiretorRg, setHistoricoDiretorRg] = useState("");
  const [historicoSecretarioNome, setHistoricoSecretarioNome] = useState("");
  const [historicoSecretarioRg, setHistoricoSecretarioRg] = useState("");
  const [salvandoHistorico, setSalvandoHistorico] = useState(false);
  const [novoComponenteDiversificado, setNovoComponenteDiversificado] = useState("");
  const [mediaAprovacao, setMediaAprovacao] = useState("7");
  const [mediaRecuperacao, setMediaRecuperacao] = useState("5");
  const [salvandoMedias, setSalvandoMedias] = useState(false);

  useEffect(() => {
    if (escola) {
      setCamposMatricula((escola as any).campos_matricula_visiveis ?? {});
      setDiaFaturamento((escola as any).dia_faturamento_automatico ? String((escola as any).dia_faturamento_automatico) : "");
      setCarteirinhaQr((escola as any).carteirinha_qr_url ?? "");
      setCarteirinhaValidade(String((escola as any).carteirinha_validade_meses ?? 12));
      setCargoAssinaturaPadrao((escola as any).assinatura_padrao_cargo ?? "Diretora");
      setHistoricoCie((escola as any).cie ?? "");
      setHistoricoInep((escola as any).inep ?? "");
      setHistoricoLinha1((escola as any).historico_linha1 ?? "");
      setHistoricoLinha2((escola as any).historico_linha2 ?? "");
      setHistoricoOrgaoRegional((escola as any).historico_orgao_regional ?? "");
      setHistoricoAtoLegal((escola as any).historico_ato_legal ?? "");
      setHistoricoObservacoes((escola as any).historico_observacoes ?? "");
      setHistoricoDiretorNome((escola as any).historico_diretor_nome ?? "");
      setHistoricoDiretorRg((escola as any).historico_diretor_rg ?? "");
      setHistoricoSecretarioNome((escola as any).historico_secretario_nome ?? "");
      setHistoricoSecretarioRg((escola as any).historico_secretario_rg ?? "");
      setMediaAprovacao(String((escola as any).media_aprovacao ?? 7));
      setMediaRecuperacao(String((escola as any).media_recuperacao ?? 5));
    }
  }, [escola]);

  const salvarMedias = async () => {
    if (!escolaId) return;
    const aprovacao = Number(mediaAprovacao.replace(",", "."));
    const recuperacao = Number(mediaRecuperacao.replace(",", "."));
    if (!Number.isFinite(aprovacao) || aprovacao < 0 || aprovacao > 10 || !Number.isFinite(recuperacao) || recuperacao < 0 || recuperacao > 10) {
      toast.error("As médias devem ser números de 0 a 10.");
      return;
    }
    if (recuperacao > aprovacao) {
      toast.error("A média de recuperação não pode ser maior que a de aprovação.");
      return;
    }
    setSalvandoMedias(true);
    const { error } = await supabase
      .from("escolas")
      .update({ media_aprovacao: aprovacao, media_recuperacao: recuperacao })
      .eq("id", escolaId);
    setSalvandoMedias(false);
    if (error) { toast.error("Erro ao salvar: " + error.message); return; }
    toast.success("Médias de aprovação e recuperação salvas.");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
  };

  const salvarCarteirinhaQr = async () => {
    if (!escolaId) return;
    const meses = Number(carteirinhaValidade);
    if (!Number.isInteger(meses) || meses < 1 || meses > 120) {
      toast.error("A validade deve ser um número de 1 a 120 meses.");
      return;
    }
    setSalvandoCarteirinha(true);
    const { error } = await supabase
      .from("escolas")
      .update({ carteirinha_qr_url: carteirinhaQr.trim() || null, carteirinha_validade_meses: meses })
      .eq("id", escolaId);
    setSalvandoCarteirinha(false);
    if (error) { toast.error("Erro ao salvar: " + error.message); return; }
    toast.success("Configuração da carteirinha salva. Reemita as carteirinhas para aplicar.");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
  };

  const salvarDiaFaturamento = async () => {
    if (!escolaId) return;
    setSalvandoFaturamento(true);
    const { error } = await supabase
      .from("escolas")
      .update({ dia_faturamento_automatico: diaFaturamento ? Number(diaFaturamento) : null })
      .eq("id", escolaId);
    setSalvandoFaturamento(false);
    if (error) {
      toast.error("Erro ao salvar: " + error.message);
      return;
    }
    toast.success(diaFaturamento ? "Faturamento automático configurado!" : "Faturamento automático desativado.");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
  };

  const alternarCampoMatricula = (chave: string) => {
    setCamposMatricula((atual) => ({ ...atual, [chave]: atual[chave] === false ? true : false }));
  };

  const salvarCamposMatricula = async () => {
    if (!escolaId) return;
    setSalvandoCampos(true);
    const { error } = await supabase
      .from("escolas")
      .update({ campos_matricula_visiveis: camposMatricula })
      .eq("id", escolaId);
    setSalvandoCampos(false);
    if (error) {
      toast.error("Erro ao salvar: " + error.message);
      return;
    }
    toast.success("Campos da matrícula atualizados");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
    qc.invalidateQueries({ queryKey: ["campos-matricula-visiveis", escolaId] });
  };


  useEffect(() => {
    if (escola) {
      setDadosForm({
        nome: escola.nome ?? "",
        razao_social: (escola as any).razao_social ?? "",
        cnpj: escola.cnpj ?? "",
        cidade: escola.cidade ?? "",
        uf: escola.uf ?? "",
        endereco: escola.endereco ?? "",
        cep: (escola as any).cep ?? "",
        telefone: escola.telefone ?? "",
        email: escola.email ?? "",
      });
    }
  }, [escola]);

  const salvarDados = async () => {
    if (!escolaId) return;
    if (!dadosForm.nome.trim()) {
      toast.error("O nome da escola não pode ficar em branco.");
      return;
    }
    setSalvandoDados(true);
    const { error } = await supabase.from("escolas").update({
      nome: dadosForm.nome.trim(),
      razao_social: dadosForm.razao_social || null,
      cnpj: dadosForm.cnpj || null,
      cidade: dadosForm.cidade || null,
      uf: dadosForm.uf || null,
      endereco: dadosForm.endereco || null,
      cep: dadosForm.cep || null,
      telefone: dadosForm.telefone || null,
      email: dadosForm.email || null,
    }).eq("id", escolaId);
    setSalvandoDados(false);
    if (error) {
      toast.error("Erro ao salvar: " + error.message);
      return;
    }
    toast.success("Dados da escola atualizados");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
    qc.invalidateQueries({ queryKey: ["escola-logo", escolaId] });
    await refetchEscolas();
  };

  const salvarModelo = async (novoModelo: string) => {
    if (!escolaId) return;
    setSalvandoModelo(true);
    const { error } = await supabase.from("escolas").update({ modelo_avaliacao: novoModelo }).eq("id", escolaId);
    setSalvandoModelo(false);
    if (error) {
      toast.error("Erro ao salvar: " + error.message);
      return;
    }
    toast.success("Modelo de avaliação atualizado");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
  };

  const enviarLogo = async (file: File) => {
    if (!escolaId) return;
    setEnviandoLogo(true);
    const extensao = file.name.split(".").pop();
    const caminho = `${escolaId}/logo.${extensao}`;

    const { error: erroUpload } = await supabase.storage
      .from("escola-logos")
      .upload(caminho, file, { upsert: true });

    if (erroUpload) {
      setEnviandoLogo(false);
      toast.error("Erro ao enviar logo: " + erroUpload.message);
      return;
    }

    // Guarda só o caminho no banco - a URL de exibição é assinada (temporária)
    // e gerada na hora de mostrar, não fica exposta publicamente.
    const { error: erroUpdate } = await supabase
      .from("escolas")
      .update({ logo_url: caminho })
      .eq("id", escolaId);

    setEnviandoLogo(false);
    if (erroUpdate) {
      toast.error("Logo enviada, mas erro ao salvar: " + erroUpdate.message);
      return;
    }
    toast.success("Logotipo atualizado!");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
    qc.invalidateQueries({ queryKey: ["signed-url", "escola-logos", caminho] });
    qc.invalidateQueries({ queryKey: ["escola-logo", escolaId] });
  };

  const enviarAssinaturaPadrao = async (file: File) => {
    if (!escolaId) return;
    setEnviandoAssinatura(true);
    const extensao = file.name.split(".").pop();
    const caminho = `${escolaId}/assinatura-padrao.${extensao}`;

    const { error: erroUpload } = await supabase.storage
      .from("escola-logos")
      .upload(caminho, file, { upsert: true });

    if (erroUpload) {
      setEnviandoAssinatura(false);
      toast.error("Erro ao enviar a assinatura: " + erroUpload.message);
      return;
    }

    const { error: erroUpdate } = await supabase
      .from("escolas")
      .update({ assinatura_padrao_path: caminho, assinatura_padrao_cargo: cargoAssinaturaPadrao.trim() || "Diretora" })
      .eq("id", escolaId);

    setEnviandoAssinatura(false);
    if (erroUpdate) {
      toast.error("Assinatura enviada, mas erro ao salvar: " + erroUpdate.message);
      return;
    }
    toast.success("Assinatura padrão salva! Quem tiver a permissão de assinar já pode usá-la com um clique.");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
    qc.invalidateQueries({ queryKey: ["signed-url", "escola-logos", caminho] });
  };

  const removerAssinaturaPadrao = async () => {
    if (!escolaId || !(escola as any)?.assinatura_padrao_path) return;
    if (!confirm("Remover a assinatura padrão? Quem for assinar volta a desenhar ou digitar a cada contrato.")) return;
    const { error } = await supabase
      .from("escolas")
      .update({ assinatura_padrao_path: null })
      .eq("id", escolaId);
    if (error) { toast.error("Erro ao remover: " + error.message); return; }
    toast.success("Assinatura padrão removida.");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
  };

  const salvarCargoAssinaturaPadrao = async () => {
    if (!escolaId) return;
    setSalvandoCargoAssinatura(true);
    const { error } = await supabase
      .from("escolas")
      .update({ assinatura_padrao_cargo: cargoAssinaturaPadrao.trim() || "Diretora" })
      .eq("id", escolaId);
    setSalvandoCargoAssinatura(false);
    if (error) { toast.error("Erro ao salvar: " + error.message); return; }
    toast.success("Cargo salvo.");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
  };

  const salvarDadosHistoricoEscolar = async () => {
    if (!escolaId) return;
    setSalvandoHistorico(true);
    const { error } = await supabase
      .from("escolas")
      .update({
        cie: historicoCie.trim() || null,
        inep: historicoInep.trim() || null,
        historico_linha1: historicoLinha1.trim() || null,
        historico_linha2: historicoLinha2.trim() || null,
        historico_orgao_regional: historicoOrgaoRegional.trim() || null,
        historico_ato_legal: historicoAtoLegal.trim() || null,
        historico_observacoes: historicoObservacoes.trim() || null,
        historico_diretor_nome: historicoDiretorNome.trim() || null,
        historico_diretor_rg: historicoDiretorRg.trim() || null,
        historico_secretario_nome: historicoSecretarioNome.trim() || null,
        historico_secretario_rg: historicoSecretarioRg.trim() || null,
      })
      .eq("id", escolaId);
    setSalvandoHistorico(false);
    if (error) { toast.error("Erro ao salvar: " + error.message); return; }
    toast.success("Dados do Histórico Escolar salvos.");
    qc.invalidateQueries({ queryKey: ["escola-parametros", escolaId] });
  };

  const { data: componentesDiversificados } = useQuery({
    queryKey: ["historico-componentes-diversificados", escolaId],
    enabled: !!escolaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("historico_componentes_diversificados")
        .select("id, nome, ordem")
        .eq("escola_id", escolaId!)
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });

  const adicionarComponenteDiversificado = async () => {
    const nome = novoComponenteDiversificado.trim();
    if (!escolaId || !nome) return;
    const ordem = (componentesDiversificados?.length ?? 0) > 0 ? Math.max(...componentesDiversificados!.map((c) => c.ordem)) + 1 : 0;
    const { error } = await supabase.from("historico_componentes_diversificados").insert({ escola_id: escolaId, nome, ordem });
    if (error) { toast.error("Erro ao adicionar: " + error.message); return; }
    setNovoComponenteDiversificado("");
    qc.invalidateQueries({ queryKey: ["historico-componentes-diversificados", escolaId] });
  };

  const removerComponenteDiversificado = async (id: string) => {
    const { error } = await supabase.from("historico_componentes_diversificados").delete().eq("id", id);
    if (error) { toast.error("Erro ao remover: " + error.message); return; }
    qc.invalidateQueries({ queryKey: ["historico-componentes-diversificados", escolaId] });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados da Escola</CardTitle>
          <CardDescription>
            Nome e informações básicas exibidas na sidebar, carteirinhas e documentos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Nome da Escola (Nome Fantasia)</Label>
            <Input
              value={dadosForm.nome}
              onChange={(e) => setDadosForm({ ...dadosForm, nome: e.target.value })}
              placeholder="Como a escola é conhecida"
            />
          </div>
          <div>
            <Label>Razão Social</Label>
            <Input
              value={dadosForm.razao_social}
              onChange={(e) => setDadosForm({ ...dadosForm, razao_social: e.target.value })}
              placeholder="Nome jurídico/legal, como consta no CNPJ"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>CNPJ</Label>
              <Input
                value={dadosForm.cnpj}
                onChange={(e) => setDadosForm({ ...dadosForm, cnpj: mascaraCNPJ(e.target.value) })}
                onBlur={handleCnpjBlur}
                placeholder="Digite pra preencher os dados automaticamente"
              />
              {buscandoCnpj && <p className="text-xs text-muted-foreground mt-1">Buscando dados na Receita Federal...</p>}
            </div>
            <div>
              <Label>Telefone</Label>
              <Input value={dadosForm.telefone} onChange={(e) => setDadosForm({ ...dadosForm, telefone: mascaraTelefone(e.target.value) })} />
            </div>
            <div>
              <Label>CEP</Label>
              <Input
                value={dadosForm.cep}
                placeholder="00000-000"
                onChange={(e) => setDadosForm({ ...dadosForm, cep: mascaraCEP(e.target.value) })}
                onBlur={handleCepBlur}
              />
              {buscandoCep && <p className="text-xs text-muted-foreground mt-1">Buscando endereço...</p>}
            </div>
            <div>
              <Label>Cidade</Label>
              <Input value={dadosForm.cidade} onChange={(e) => setDadosForm({ ...dadosForm, cidade: e.target.value })} />
            </div>
            <div>
              <Label>UF</Label>
              <Input value={dadosForm.uf} maxLength={2} onChange={(e) => setDadosForm({ ...dadosForm, uf: e.target.value })} />
            </div>
          </div>
          <div>
            <Label>Endereço</Label>
            <Input value={dadosForm.endereco} onChange={(e) => setDadosForm({ ...dadosForm, endereco: e.target.value })} />
          </div>
          <div>
            <Label>E-mail</Label>
            <Input type="email" value={dadosForm.email} onChange={(e) => setDadosForm({ ...dadosForm, email: e.target.value })} />
          </div>
          <Button onClick={salvarDados} disabled={salvandoDados}>
            {salvandoDados ? "Salvando…" : "Salvar Dados da Escola"}
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Modelo de Avaliação</CardTitle>
          <CardDescription>
            Define como o boletim e as notas funcionam para esta escola.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <button
            onClick={() => salvarModelo("simplificado")}
            disabled={salvandoModelo}
            className={`w-full text-left px-4 py-3 rounded-md border transition-colors ${
              escola?.modelo_avaliacao === "simplificado" ? "border-primary bg-primary/5" : "border-border hover:bg-muted"
            }`}
          >
            <p className="font-medium text-sm">Simplificado</p>
            <p className="text-xs text-muted-foreground mt-0.5">AV1 + AV2 + recuperação única por disciplina.</p>
          </button>
          <button
            onClick={() => salvarModelo("bimestral")}
            disabled={salvandoModelo}
            className={`w-full text-left px-4 py-3 rounded-md border transition-colors ${
              escola?.modelo_avaliacao === "bimestral" ? "border-primary bg-primary/5" : "border-border hover:bg-muted"
            }`}
          >
            <p className="font-medium text-sm">Bimestral</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              4 bimestres + recuperação por semestre: (B1+B2+Rec)/2 e (B3+B4+Rec)/2.
            </p>
          </button>

          <div className="pt-2 border-t space-y-3">
            <div>
              <p className="text-sm font-medium">Critérios de aprovação</p>
              <p className="text-xs text-muted-foreground">
                Com base na média final, usados no fechamento do boletim (tela Notas).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="media-aprovacao">Média de aprovação</Label>
                <Input
                  id="media-aprovacao" className="mt-1" inputMode="decimal"
                  value={mediaAprovacao} onChange={(e) => setMediaAprovacao(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="media-recuperacao">Média de recuperação</Label>
                <Input
                  id="media-recuperacao" className="mt-1" inputMode="decimal"
                  value={mediaRecuperacao} onChange={(e) => setMediaRecuperacao(e.target.value)}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Abaixo da média de recuperação, o aluno fica Reprovado. Entre as duas, fica em Recuperação. Na média de aprovação ou acima, Aprovado.
            </p>
            <Button size="sm" onClick={salvarMedias} disabled={salvandoMedias}>
              {salvandoMedias ? "Salvando..." : "Salvar médias"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Logotipo da Escola</CardTitle>
          <CardDescription>
            Aparece na barra lateral, na tela de carteirinhas e em outros documentos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full border bg-muted flex items-center justify-center overflow-hidden shrink-0">
              {logoUrlAssinada ? (
                <img src={logoUrlAssinada} alt="Logo" className="h-full w-full object-cover" />
              ) : (
                <span className="text-xs text-muted-foreground text-center px-1">Sem logo</span>
              )}
            </div>
            <div className="flex-1">
              <Input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={enviandoLogo}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) enviarLogo(file);
                }}
              />
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG ou WEBP. Ficará melhor com fundo transparente e formato quadrado.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assinatura Padrão (contrato)</CardTitle>
          <CardDescription>
            Uma imagem da assinatura (digitalizada ou foto) que fica salva. Quem tiver a permissão de assinar
            contratos pela escola passa a ter a opção de usá-la com um clique, em vez de desenhar ou digitar
            a cada contrato. O registro do documento continua mostrando quem clicou, quando e de onde — é um
            ato de quem assina, só que mais rápido.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-32 rounded-md border bg-white flex items-center justify-center overflow-hidden shrink-0">
              {assinaturaPadraoUrl ? (
                <img src={assinaturaPadraoUrl} alt="Assinatura padrão" className="h-full w-full object-contain" />
              ) : (
                <span className="text-xs text-muted-foreground text-center px-1">Nenhuma salva</span>
              )}
            </div>
            <div className="flex-1 space-y-1">
              <Input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={enviandoAssinatura}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) enviarAssinaturaPadrao(file);
                }}
              />
              <p className="text-xs text-muted-foreground">PNG, JPG ou WEBP, fundo branco ou transparente.</p>
            </div>
            {(escola as any)?.assinatura_padrao_path && (
              <Button type="button" variant="ghost" size="icon" className="text-destructive shrink-0" onClick={removerAssinaturaPadrao} title="Remover">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="flex items-end gap-2 max-w-sm">
            <div className="flex-1">
              <Label htmlFor="cargo-assinatura-padrao">Cargo de quem assina</Label>
              <Input
                id="cargo-assinatura-padrao"
                className="mt-1"
                value={cargoAssinaturaPadrao}
                onChange={(e) => setCargoAssinaturaPadrao(e.target.value)}
                maxLength={80}
              />
            </div>
            <Button type="button" variant="outline" disabled={salvandoCargoAssinatura} onClick={salvarCargoAssinaturaPadrao}>
              Salvar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados para o Histórico Escolar</CardTitle>
          <CardDescription>
            Texto institucional fixo que entra no cabeçalho e no rodapé do Histórico Escolar oficial.
            Preenche uma vez; o documento de cada aluno usa esses mesmos dados.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="historico-linha1">Linha 1 do cabeçalho (opcional)</Label>
              <Input
                id="historico-linha1"
                className="mt-1"
                placeholder="Escolas particulares costumam deixar em branco"
                value={historicoLinha1}
                onChange={(e) => setHistoricoLinha1(e.target.value)}
                maxLength={160}
              />
            </div>
            <div>
              <Label htmlFor="historico-linha2">Linha 2 do cabeçalho (opcional)</Label>
              <Input
                id="historico-linha2"
                className="mt-1"
                value={historicoLinha2}
                onChange={(e) => setHistoricoLinha2(e.target.value)}
                maxLength={160}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="historico-orgao-regional">Diretoria/Órgão regional de ensino (opcional)</Label>
            <Input
              id="historico-orgao-regional"
              className="mt-1"
              placeholder="Ex: Diretoria de Ensino da Região de Barretos"
              value={historicoOrgaoRegional}
              onChange={(e) => setHistoricoOrgaoRegional(e.target.value)}
              maxLength={160}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="historico-cie">CIE</Label>
              <Input id="historico-cie" className="mt-1" value={historicoCie} onChange={(e) => setHistoricoCie(e.target.value)} maxLength={40} />
            </div>
            <div>
              <Label htmlFor="historico-inep">INEP</Label>
              <Input id="historico-inep" className="mt-1" value={historicoInep} onChange={(e) => setHistoricoInep(e.target.value)} maxLength={40} />
            </div>
          </div>
          <div>
            <Label htmlFor="historico-ato-legal">Ato legal de criação da escola</Label>
            <Input
              id="historico-ato-legal"
              className="mt-1"
              placeholder="Ex: Ato Legal de criação: Portaria 2019/23936 DE 4/12/2019."
              value={historicoAtoLegal}
              onChange={(e) => setHistoricoAtoLegal(e.target.value)}
              maxLength={300}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="historico-diretor-nome">Nome do(a) diretor(a)</Label>
              <Input
                id="historico-diretor-nome"
                className="mt-1"
                value={historicoDiretorNome}
                onChange={(e) => setHistoricoDiretorNome(e.target.value)}
                maxLength={160}
              />
            </div>
            <div>
              <Label htmlFor="historico-diretor-rg">RG do(a) diretor(a)</Label>
              <Input
                id="historico-diretor-rg"
                className="mt-1"
                value={historicoDiretorRg}
                onChange={(e) => setHistoricoDiretorRg(e.target.value)}
                maxLength={40}
              />
            </div>
            <div>
              <Label htmlFor="historico-secretario-nome">Nome do(a) secretário(a) de escola</Label>
              <Input
                id="historico-secretario-nome"
                className="mt-1"
                value={historicoSecretarioNome}
                onChange={(e) => setHistoricoSecretarioNome(e.target.value)}
                maxLength={160}
              />
            </div>
            <div>
              <Label htmlFor="historico-secretario-rg">RG do(a) secretário(a)</Label>
              <Input
                id="historico-secretario-rg"
                className="mt-1"
                value={historicoSecretarioRg}
                onChange={(e) => setHistoricoSecretarioRg(e.target.value)}
                maxLength={40}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="historico-observacoes">Observações e Fundamentação Legal</Label>
            <Textarea
              id="historico-observacoes"
              className="mt-1"
              rows={5}
              placeholder={'Ex: Escala de Avaliação: notas numéricas de 0,0 a 10,0, sendo 5,0 a média mínima para aprovação. Legenda: "F" = componente avaliado só por frequência.'}
              value={historicoObservacoes}
              onChange={(e) => setHistoricoObservacoes(e.target.value)}
            />
          </div>
          <Button type="button" variant="outline" disabled={salvandoHistorico} onClick={salvarDadosHistoricoEscolar}>
            Salvar
          </Button>

          <div className="pt-2 border-t">
            <Label>Parte Diversificada / Inova Educação</Label>
            <p className="text-xs text-muted-foreground mt-1">
              Lista padrão usada em todo ano novo do Histórico Escolar. Edite aqui pra acrescentar ou tirar itens.
            </p>
            <div className="mt-2 space-y-2">
              {componentesDiversificados?.map((c) => (
                <div key={c.id} className="flex items-center gap-2">
                  <div className="flex-1 text-sm border rounded-md px-3 py-2 bg-muted/30">{c.nome}</div>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removerComponenteDiversificado(c.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <div className="flex gap-2 max-w-md">
                <Input
                  placeholder="Ex: Projeto de Vida"
                  value={novoComponenteDiversificado}
                  onChange={(e) => setNovoComponenteDiversificado(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); adicionarComponenteDiversificado(); } }}
                />
                <Button type="button" variant="outline" onClick={adicionarComponenteDiversificado}>
                  <Plus className="h-4 w-4 mr-2" />Adicionar
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Campos da Matrícula</CardTitle>
          <CardDescription>
            Marque só os campos que devem aparecer no formulário de "novo aluno" ao criar uma Nova Matrícula.
            Nome, CPF, data de nascimento e nome do responsável são sempre obrigatórios.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {CAMPOS_MATRICULA_CONFIGURAVEIS.map((c) => (
            <label key={c.chave} className="flex items-center gap-3 text-sm cursor-pointer py-1">
              <Checkbox
                checked={camposMatricula[c.chave] !== false}
                onCheckedChange={() => alternarCampoMatricula(c.chave)}
              />
              {c.rotulo}
            </label>
          ))}
          <Button onClick={salvarCamposMatricula} disabled={salvandoCampos} className="mt-2">
            {salvandoCampos ? "Salvando…" : "Salvar Campos da Matrícula"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Faturamento Automático</CardTitle>
          <CardDescription>
            Escolha um dia do mês para que as mensalidades do mês seguinte sejam faturadas sozinhas
            (viram Contas a Receber automaticamente). Deixe em branco para faturar só manualmente,
            pela Central de Faturamento.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="max-w-[200px]">
            <Label>Dia do mês (1 a 28)</Label>
            <Input
              type="number" min="1" max="28"
              value={diaFaturamento}
              onChange={(e) => setDiaFaturamento(e.target.value)}
              placeholder="Ex: 25"
            />
          </div>
          <Button onClick={salvarDiaFaturamento} disabled={salvandoFaturamento}>
            {salvandoFaturamento ? "Salvando…" : "Salvar"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Carteirinha do Aluno</CardTitle>
          <CardDescription>
            Endereço (URL) que o QR Code da carteirinha vai abrir quando escaneado — ex: o Instagram da
            escola. Deixe em branco para o QR carregar os dados de verificação padrão. O número exibido
            na carteirinha é o RA (Censo Escolar) do aluno.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Link do QR Code</Label>
            <Input
              value={carteirinhaQr}
              onChange={(e) => setCarteirinhaQr(e.target.value)}
              placeholder="https://www.instagram.com/suaescola"
            />
          </div>
          <div className="max-w-[220px]">
            <Label>Validade (meses)</Label>
            <Input
              type="number" min="1" max="120"
              value={carteirinhaValidade}
              onChange={(e) => setCarteirinhaValidade(e.target.value)}
              placeholder="12"
            />
          </div>
          <Button onClick={salvarCarteirinhaQr} disabled={salvandoCarteirinha}>
            {salvandoCarteirinha ? "Salvando…" : "Salvar"}
          </Button>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
