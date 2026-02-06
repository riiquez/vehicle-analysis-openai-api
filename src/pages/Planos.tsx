import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TopBar } from "@/components/TopBar";

const Planos = () => {
  const handleTesteGratis = () => {
    window.open("https://pay.kirvano.com/20c62b0b-45fe-48d4-8681-3da37d66a2ab", "_blank");
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar />

      <main className="container mx-auto px-4 pt-24 pb-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Escolha seu <span className="gradient-text">Plano</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Desbloqueie o poder da IA para análise de veículos de leilão
            </p>
          </div>

          {/* Plan Card */}
          <div className="flex justify-center">
            <div className="glass-card p-8 rounded-2xl w-full max-w-md border-2 border-primary/20 hover:border-primary/40 transition-all">
              {/* Plan Title */}
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground mb-2">Essencial</h2>
                <p className="text-muted-foreground">
                  Para começar com análises precisas e confiáveis
                </p>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-bold text-foreground">R$ 47</span>
                  <span className="text-muted-foreground">/ mês</span>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">Análises ilimitadas de veículos</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">Upload de fotos até 5 MB por análise</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">Relatórios detalhados completos</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">Histórico de análises (30 dias)</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">Dashboard para gestão</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">API para integração</span>
                </div>
              </div>

              {/* CTA Button */}
              <Button
                onClick={handleTesteGratis}
                className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Teste grátis por 7 dias
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Planos;
