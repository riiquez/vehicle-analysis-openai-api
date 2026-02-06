import { CheckCircle2, X, FileText, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { AnaliseEstruturada } from "@/services/api";
import { PriceDisplay } from "./PriceDisplay";
import { ProblemsList } from "./ProblemsList";
import { MaintenanceCosts } from "./MaintenanceCosts";
import { ConditionsDisplay } from "./ConditionsDisplay";
import { RecommendationsList } from "./RecommendationsList";

interface AnalysisResultProps {
  analysis: AnaliseEstruturada | string;
  onClose?: () => void;
}

function isStructuredAnalysis(analysis: AnaliseEstruturada | string): analysis is AnaliseEstruturada {
  return typeof analysis === "object" && analysis !== null && "preco_mercado" in analysis;
}

export function AnalysisResult({ analysis, onClose }: AnalysisResultProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Se for string (formato antigo), exibe como antes
  if (!isStructuredAnalysis(analysis)) {
    return (
      <div
        className={`glass-card p-6 space-y-4 transition-all duration-300 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
            <h3 className="text-lg font-semibold text-foreground">
              Análise Concluída
            </h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-secondary transition-colors"
              aria-label="Fechar"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>

        <div className="prose prose-sm max-w-none dark:prose-invert">
          <div className="text-foreground whitespace-pre-wrap leading-relaxed text-sm">
            {analysis}
          </div>
        </div>
      </div>
    );
  }

  // Formato estruturado - exibe componentes modernos
  return (
    <div
      className={`w-full max-w-full space-y-6 transition-all duration-300 overflow-hidden ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      {/* Header */}
      <div className="glass-card p-6 rounded-xl w-full max-w-full min-w-0 overflow-hidden">
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
            <h3 className="text-xl font-bold text-foreground truncate">
              Análise Concluída
            </h3>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-secondary transition-colors flex-shrink-0"
              aria-label="Fechar"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      {/* Resumo */}
      {analysis.resumo && (
        <div className="glass-card p-6 rounded-xl border-2 border-primary/20 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 mb-3 min-w-0">
            <FileText className="w-5 h-5 text-primary flex-shrink-0" />
            <h3 className="text-lg font-semibold text-foreground truncate">Resumo</h3>
          </div>
          <p className="text-foreground leading-relaxed break-words">{analysis.resumo}</p>
        </div>
      )}

      {/* Preços */}
      <div className="grid md:grid-cols-2 gap-4 w-full max-w-full min-w-0">
        <div className="min-w-0 w-full">
          <PriceDisplay preco={analysis.preco_mercado} label="Preço de Mercado" variant="market" />
        </div>
        <div className="min-w-0 w-full">
          <PriceDisplay preco={analysis.preco_pagar} label="Preço a Pagar" variant="pay" />
        </div>
      </div>

      {/* Condições Gerais */}
      <ConditionsDisplay condicoes={analysis.condicoes_gerais} />

      {/* Problemas */}
      {analysis.problemas && analysis.problemas.length > 0 && (
        <ProblemsList problemas={analysis.problemas} />
      )}

      {/* Custos de Manutenção */}
      {analysis.custos_manutencao && analysis.custos_manutencao.length > 0 && (
        <MaintenanceCosts custos={analysis.custos_manutencao} />
      )}

      {/* Recomendações */}
      {analysis.recomendacoes && analysis.recomendacoes.length > 0 && (
        <RecommendationsList recomendacoes={analysis.recomendacoes} />
      )}
    </div>
  );
}

interface AnalysisErrorProps {
  error: string;
  onClose?: () => void;
}

export function AnalysisError({ error, onClose }: AnalysisErrorProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Verifica se é o erro específico sobre não ter veículo nas imagens
  const isVehicleNotFoundError = error.toLowerCase().includes("não contém um veículo") || 
                                  error.toLowerCase().includes("nao contem um veiculo") ||
                                  error.toLowerCase().includes("veículo");

  return (
    <div
      className={`glass-card p-6 space-y-4 border-2 border-destructive/50 bg-destructive/5 rounded-xl transition-all duration-300 w-full max-w-full min-w-0 overflow-hidden ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <div className="flex items-start justify-between gap-2 min-w-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="p-2 rounded-full bg-destructive/20 flex-shrink-0">
            <AlertCircle className="w-6 h-6 text-destructive" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-semibold text-destructive mb-1">
              {isVehicleNotFoundError ? "Não foi possível analisar as imagens" : "Erro na Análise"}
            </h3>
            <p className="text-sm text-foreground leading-relaxed break-words">
              {error}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-secondary transition-colors flex-shrink-0"
            aria-label="Fechar"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        )}
      </div>

      {isVehicleNotFoundError && (
        <div className="mt-4 p-4 bg-background/50 rounded-lg border border-destructive/20">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Dica:</strong> Certifique-se de que as imagens mostram claramente um veículo (carro, moto, caminhão, etc.). 
            Evite enviar fotos de documentos, pessoas ou outros objetos.
          </p>
        </div>
      )}
    </div>
  );
}
