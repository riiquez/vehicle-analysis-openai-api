import { X, LogIn, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface NotLoggedInModalProps {
  onClose?: () => void;
}

export function NotLoggedInModal({ onClose }: NotLoggedInModalProps) {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate("/login");
    if (onClose) onClose();
  };

  const handleTesteGratis = () => {
    window.open("https://pay.kirvano.com/20c62b0b-45fe-48d4-8681-3da37d66a2ab", "_blank");
    if (onClose) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md mx-4">
        {/* Modal Card */}
        <div className="glass-card rounded-xl shadow-xl overflow-hidden border border-border p-6">
          {/* Close Button */}
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 p-2 rounded-full hover:bg-secondary transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          )}

          {/* Content */}
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <div className="w-16 h-16 mx-auto rounded-full bg-destructive/20 flex items-center justify-center">
                <LogIn className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">
                Você não está conectado
              </h2>
              <p className="text-sm text-muted-foreground">
                Faça login para acessar todas as funcionalidades ou teste grátis por 7 dias
              </p>
            </div>

            {/* Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleLogin}
                className="w-full h-12 text-base font-semibold"
                variant="default"
              >
                <LogIn className="w-5 h-5 mr-2" />
                Fazer Login
              </Button>

              <Button
                onClick={handleTesteGratis}
                className="w-full h-12 text-base font-semibold bg-green-500 hover:bg-green-600"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Testar Grátis por 7 Dias
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
