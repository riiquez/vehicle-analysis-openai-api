import { Lightbulb, Check } from "lucide-react";

interface RecommendationsListProps {
  recomendacoes: string[];
}

export function RecommendationsList({ recomendacoes }: RecommendationsListProps) {
  if (recomendacoes.length === 0) {
    return null;
  }

  return (
    <div className="glass-card p-6 rounded-xl border-2 border-primary/20 bg-primary/5 w-full max-w-full min-w-0 overflow-hidden">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2 min-w-0">
        <Lightbulb className="w-5 h-5 text-primary flex-shrink-0" />
        <span className="truncate">Recomendações</span>
      </h3>

      <div className="space-y-3 w-full min-w-0">
        {recomendacoes.map((recomendacao, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border hover:bg-background transition-colors w-full min-w-0 overflow-hidden"
          >
            <div className="mt-0.5 flex-shrink-0">
              <Check className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm text-foreground leading-relaxed flex-1 min-w-0 break-words">{recomendacao}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
