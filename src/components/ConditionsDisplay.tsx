import { CheckCircle2, Gauge, Shield } from "lucide-react";
import { CondicoesGerais } from "@/services/api";

interface ConditionsDisplayProps {
  condicoes: CondicoesGerais;
}

export function ConditionsDisplay({ condicoes }: ConditionsDisplayProps) {
  const getEstadoColor = (estado: string) => {
    const estadoLower = estado.toLowerCase();
    if (estadoLower.includes("excelente") || estadoLower.includes("ótimo")) {
      return "text-green-500 bg-green-500/10 border-green-500/30";
    }
    if (estadoLower.includes("bom") || estadoLower.includes("regular")) {
      return "text-yellow-500 bg-yellow-500/10 border-yellow-500/30";
    }
    return "text-red-500 bg-red-500/10 border-red-500/30";
  };

  const getConservacaoColor = (conservacao: string) => {
    const conservacaoLower = conservacao.toLowerCase();
    if (conservacaoLower.includes("excelente") || conservacaoLower.includes("ótimo")) {
      return "text-green-500";
    }
    if (conservacaoLower.includes("bom") || conservacaoLower.includes("regular")) {
      return "text-yellow-500";
    }
    return "text-red-500";
  };

  return (
    <div className="glass-card p-6 rounded-xl w-full max-w-full min-w-0 overflow-hidden">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
        <Shield className="w-5 h-5 text-primary flex-shrink-0" />
        <span className="truncate">Condições Gerais</span>
      </h3>

      <div className="space-y-4 w-full min-w-0">
        <div className="p-4 rounded-lg border-2 bg-secondary/20 w-full min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-2 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="font-semibold text-foreground truncate">Estado Geral</span>
          </div>
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border break-words ${getEstadoColor(condicoes.estado_geral)}`}>
            {condicoes.estado_geral}
          </span>
        </div>

        {condicoes.quilometragem_estimada && (
          <div className="p-4 rounded-lg border border-border bg-secondary/20 w-full min-w-0 overflow-hidden">
            <div className="flex items-center gap-2 mb-2 min-w-0">
              <Gauge className="w-5 h-5 text-primary flex-shrink-0" />
              <span className="font-semibold text-foreground truncate">Quilometragem Estimada</span>
            </div>
            <p className="text-muted-foreground break-words">{condicoes.quilometragem_estimada}</p>
          </div>
        )}

        <div className="p-4 rounded-lg border border-border bg-secondary/20 w-full min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-2 min-w-0">
            <Shield className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="font-semibold text-foreground truncate">Conservação</span>
          </div>
          <p className={`font-semibold break-words ${getConservacaoColor(condicoes.conservacao)}`}>
            {condicoes.conservacao}
          </p>
        </div>

        <div className="p-4 rounded-lg border border-border bg-secondary/20 w-full min-w-0 overflow-hidden">
          <p className="text-sm text-muted-foreground leading-relaxed break-words">{condicoes.descricao}</p>
        </div>
      </div>
    </div>
  );
}
