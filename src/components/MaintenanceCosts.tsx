import { Wrench, DollarSign } from "lucide-react";
import { CustoManutencao } from "@/services/api";
import { Badge } from "@/components/ui/badge";

interface MaintenanceCostsProps {
  custos: CustoManutencao[];
}

export function MaintenanceCosts({ custos }: MaintenanceCostsProps) {
  const getPriorityConfig = (prioridade: string) => {
    switch (prioridade) {
      case "alta":
        return {
          color: "bg-red-500/20 text-red-400 border-red-500/30",
          label: "Alta",
        };
      case "media":
        return {
          color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
          label: "Média",
        };
      default:
        return {
          color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
          label: "Baixa",
        };
    }
  };

  if (custos.length === 0) {
    return (
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-foreground mb-4">Custos de Manutenção</h3>
        <p className="text-muted-foreground text-sm">Nenhum custo de manutenção identificado.</p>
      </div>
    );
  }

  const totalCustos = custos.reduce((sum, custo) => sum + custo.custo_estimado, 0);

  return (
    <div className="glass-card p-6 rounded-xl w-full max-w-full min-w-0 overflow-hidden">
      <div className="flex items-center justify-between mb-4 gap-2 min-w-0">
        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2 min-w-0">
          <Wrench className="w-5 h-5 text-primary flex-shrink-0" />
          <span className="truncate">Custos de Manutenção</span>
        </h3>
        <div className="text-right flex-shrink-0">
          <p className="text-xs text-muted-foreground">Total estimado</p>
          <p className="text-xl font-bold text-primary">
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(totalCustos)}
          </p>
        </div>
      </div>

      <div className="space-y-3 w-full min-w-0">
        {custos.map((custo, index) => {
          const priorityConfig = getPriorityConfig(custo.prioridade);

          return (
            <div
              key={index}
              className="p-4 rounded-lg border border-border bg-secondary/30 hover:bg-secondary/50 transition-all w-full min-w-0 overflow-hidden"
            >
              <div className="flex items-start justify-between mb-2 gap-2 min-w-0">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 min-w-0">
                    <DollarSign className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="font-semibold text-foreground truncate">{custo.item}</span>
                  </div>
                  <p className="text-sm text-muted-foreground break-words">{custo.descricao}</p>
                </div>
                <Badge variant="outline" className={`${priorityConfig.color} flex-shrink-0`}>
                  {priorityConfig.label}
                </Badge>
              </div>

              <div className="mt-3 pt-3 border-t border-border">
                <span className="text-sm font-semibold text-foreground">
                  Custo:{" "}
                  <span className="text-primary">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(custo.custo_estimado)}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
