import { DollarSign, TrendingUp } from "lucide-react";
import { PrecoInfo } from "@/services/api";
import { useEffect, useState } from "react";

interface PriceDisplayProps {
  preco: PrecoInfo;
  label: string;
  variant?: "market" | "pay";
}

export function PriceDisplay({ preco, label, variant = "market" }: PriceDisplayProps) {
  const [animatedMin, setAnimatedMin] = useState(0);
  const [animatedMax, setAnimatedMax] = useState(0);

  useEffect(() => {
    // Animação de contagem para o valor mínimo
    const duration = 1500;
    const steps = 60;
    const stepTime = duration / steps;
    const minStep = preco.min / steps;
    const maxStep = preco.max / steps;

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      setAnimatedMin(Math.min(preco.min, minStep * currentStep));
      setAnimatedMax(Math.min(preco.max, maxStep * currentStep));

      if (currentStep >= steps) {
        clearInterval(interval);
        setAnimatedMin(preco.min);
        setAnimatedMax(preco.max);
      }
    }, stepTime);

    return () => clearInterval(interval);
  }, [preco.min, preco.max]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: preco.moeda || "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const isMarket = variant === "market";

  return (
    <div className={`glass-card p-6 rounded-xl border-2 w-full max-w-full min-w-0 overflow-hidden ${
      isMarket ? "border-primary/30 bg-primary/5" : "border-green-500/30 bg-green-500/5"
    }`}>
      <div className="flex items-center gap-2 mb-4 min-w-0">
        {isMarket ? (
          <TrendingUp className="w-5 h-5 text-primary flex-shrink-0" />
        ) : (
          <DollarSign className="w-5 h-5 text-green-500 flex-shrink-0" />
        )}
        <h3 className="text-lg font-semibold text-foreground truncate">{label}</h3>
      </div>

      <div className="space-y-3 w-full min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-2xl md:text-3xl font-bold text-foreground break-words">
            {formatCurrency(Math.round(animatedMin))}
          </span>
          <span className="text-muted-foreground flex-shrink-0">até</span>
          <span className="text-2xl md:text-3xl font-bold text-foreground break-words">
            {formatCurrency(Math.round(animatedMax))}
          </span>
        </div>

        {preco.observacoes && (
          <p className="text-sm text-muted-foreground mt-2 break-words">{preco.observacoes}</p>
        )}
      </div>
    </div>
  );
}
