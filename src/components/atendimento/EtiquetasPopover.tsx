import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CORES_ETIQUETA, type AtendimentoEtiqueta, type CorEtiqueta } from "@/lib/atendimento";
import { Check, Plus, Tag, Trash2 } from "lucide-react";

// As classes precisam estar escritas literais (não montadas por interpolação tipo `bg-${cor}-500`):
// o Tailwind só gera o CSS do que aparece como string literal no código-fonte.
const ESTILO_PONTO: Record<CorEtiqueta, string> = {
  cinza: "bg-gray-400",
  vermelho: "bg-red-500",
  laranja: "bg-orange-500",
  amarelo: "bg-yellow-400",
  verde: "bg-green-500",
  azul: "bg-blue-500",
  roxo: "bg-purple-500",
  rosa: "bg-pink-500",
};
const ESTILO_CHIP: Record<CorEtiqueta, string> = {
  cinza: "bg-gray-100 text-gray-700",
  vermelho: "bg-red-100 text-red-700",
  laranja: "bg-orange-100 text-orange-700",
  amarelo: "bg-yellow-100 text-yellow-700",
  verde: "bg-green-100 text-green-700",
  azul: "bg-blue-100 text-blue-700",
  roxo: "bg-purple-100 text-purple-700",
  rosa: "bg-pink-100 text-pink-700",
};

export function PontoCor({ cor, className = "" }: { cor: CorEtiqueta; className?: string }) {
  return <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${ESTILO_PONTO[cor]} ${className}`} />;
}

export function EtiquetaChip({ etiqueta }: { etiqueta: AtendimentoEtiqueta }) {
  return (
    <span className={`inline-flex max-w-[6rem] items-center gap-1 truncate rounded-full px-1.5 py-0.5 text-[10px] font-medium ${ESTILO_CHIP[etiqueta.cor]}`}>
      {etiqueta.nome}
    </span>
  );
}

export function FiltroPorEtiqueta({
  etiquetas, filtro, onFiltrar,
}: { etiquetas: AtendimentoEtiqueta[]; filtro: string | null; onFiltrar: (id: string | null) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="icon" variant={filtro ? "default" : "outline"} className="h-9 w-9 shrink-0" title="Filtrar por etiqueta">
          <Tag className="h-3.5 w-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 space-y-1 p-2">
        {etiquetas.length === 0 && <p className="p-2 text-xs text-muted-foreground">Nenhuma etiqueta cadastrada.</p>}
        {etiquetas.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => onFiltrar(filtro === e.id ? null : e.id)}
            className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-muted ${filtro === e.id ? "bg-muted" : ""}`}
          >
            <PontoCor cor={e.cor} />
            <span className="truncate">{e.nome}</span>
          </button>
        ))}
        {filtro && (
          <Button size="sm" variant="ghost" className="w-full text-xs" onClick={() => onFiltrar(null)}>
            Limpar filtro
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

export function EtiquetasDaConversa({
  etiquetas, marcadas, onAlternar, onCriar, onExcluir,
}: {
  etiquetas: AtendimentoEtiqueta[];
  marcadas: string[];
  onAlternar: (etiquetaId: string, marcar: boolean) => void;
  onCriar: (nome: string, cor: CorEtiqueta) => void;
  onExcluir: (etiquetaId: string) => void;
}) {
  const [nomeNovo, setNomeNovo] = useState("");
  const [corNova, setCorNova] = useState<CorEtiqueta>("azul");
  const [confirmandoExcluir, setConfirmandoExcluir] = useState<string | null>(null);

  function criar() {
    const nome = nomeNovo.trim();
    if (!nome) return;
    onCriar(nome, corNova);
    setNomeNovo("");
  }

  return (
    <Popover onOpenChange={(aberto) => !aberto && setConfirmandoExcluir(null)}>
      <PopoverTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <Tag className="h-3.5 w-3.5" /> Etiquetas
          {marcadas.length > 0 && <span className="text-xs text-muted-foreground">({marcadas.length})</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 space-y-2 p-2">
        <div className="max-h-48 space-y-0.5 overflow-y-auto">
          {etiquetas.map((e) => {
            const marcada = marcadas.includes(e.id);
            return (
              <div key={e.id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onAlternar(e.id, !marcada)}
                  className="flex flex-1 items-center gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-muted"
                >
                  <PontoCor cor={e.cor} />
                  <span className="flex-1 truncate">{e.nome}</span>
                  {marcada && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
                {confirmandoExcluir === e.id ? (
                  <Button size="sm" variant="destructive" className="h-7 shrink-0 px-2 text-xs" onClick={() => { onExcluir(e.id); setConfirmandoExcluir(null); }}>
                    Excluir?
                  </Button>
                ) : (
                  <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => setConfirmandoExcluir(e.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            );
          })}
          {etiquetas.length === 0 && <p className="p-2 text-xs text-muted-foreground">Nenhuma etiqueta ainda.</p>}
        </div>
        <div className="space-y-1.5 border-t pt-2">
          <Input
            placeholder="Nova etiqueta…"
            value={nomeNovo}
            maxLength={30}
            onChange={(e) => setNomeNovo(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") criar(); }}
            className="h-8 text-sm"
          />
          <div className="flex items-center justify-between">
            <div role="radiogroup" className="flex gap-1">
              {CORES_ETIQUETA.map((cor) => (
                <button
                  key={cor}
                  type="button"
                  role="radio"
                  aria-checked={corNova === cor}
                  onClick={() => setCorNova(cor)}
                  className={`rounded-full p-0.5 ${corNova === cor ? "ring-2 ring-offset-1 ring-primary" : ""}`}
                >
                  <PontoCor cor={cor} className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
            <Button size="icon" className="h-7 w-7" disabled={!nomeNovo.trim()} onClick={criar}>
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
