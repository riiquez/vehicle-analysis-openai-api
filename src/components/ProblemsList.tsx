import { AlertTriangle, AlertCircle, XCircle } from "lucide-react";
import { Problema } from "@/services/api";

interface ProblemsListProps {
  problemas: Problema[];
}

export function ProblemsList({ problemas }: ProblemsListProps) {
  const getSeverityConfig = (severidade: string) => {
    switch (severidade) {
      case "grave":
        return {
          icon: XCircle,
          color: "text-red-500",
          bgColor: "bg-red-500/10",
          borderColor: "border-red-500/30",
          progressColor: "bg-red-500",
          label: "Grave",
        };
      case "media":
        return {
          icon: AlertCircle,
          color: "text-yellow-500",
          bgColor: "bg-yellow-500/10",
          borderColor: "border-yellow-500/30",
          progressColor: "bg-yellow-500",
          label: "Média",
        };
      default:
        return {
          icon: AlertTriangle,
          color: "text-blue-500",
          bgColor: "bg-blue-500/10",
          borderColor: "border-blue-500/30",
          progressColor: "bg-blue-500",
          label: "Leve",
        };
    }
  };

  const getSeverityValue = (severidade: string) => {
    switch (severidade) {
      case "grave":
        return 100;
      case "media":
        return 66;
      default:
        return 33;
    }
  };

  if (problemas.length === 0) {
    return (
      <div className="glass-card p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-foreground mb-4">Problemas Identificados</h3>
        <p className="text-muted-foreground text-sm">Nenhum problema significativo identificado.</p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 rounded-xl w-full max-w-full min-w-0 overflow-hidden">
      <h3 className="text-lg font-semibold text-foreground mb-4">Problemas Identificados</h3>
      <div className="space-y-4 w-full min-w-0">
        {problemas.map((problema, index) => {
          const config = getSeverityConfig(problema.severidade);
          const Icon = config.icon;
          const progressValue = getSeverityValue(problema.severidade);

          return (
            <div
              key={index}
              className={`p-4 rounded-lg border-2 ${config.borderColor} ${config.bgColor} transition-all hover:scale-[1.02] w-full min-w-0 overflow-hidden`}
            >
              <div className="flex items-start justify-between mb-3 gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Icon className={`w-5 h-5 ${config.color} flex-shrink-0`} />
                  <span className="font-semibold text-foreground truncate">{problema.tipo}</span>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${config.bgColor} ${config.color} flex-shrink-0`}>
                  {config.label}
                </span>
              </div>

              <p className="text-sm text-muted-foreground mb-3 break-words">{problema.descricao}</p>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Severidade</span>
                  <span>{config.label}</span>
                </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={`h-full transition-all duration-500 ${config.progressColor}`}
                    style={{ width: `${progressValue}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-border">
                <span className="text-sm font-semibold text-foreground">
                  Custo estimado:{" "}
                  <span className="text-primary">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(problema.custo_estimado)}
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
