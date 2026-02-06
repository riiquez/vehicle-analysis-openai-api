import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Por favor, informe seu email");
      return;
    }

    // Validação básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Por favor, informe um email válido");
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Implementar chamada à API de recuperação de senha quando disponível
      await new Promise(resolve => setTimeout(resolve, 1500));
      setEmailSent(true);
      toast.success("Email de recuperação enviado!");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erro ao enviar email";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <img 
              src="https://imagedelivery.net/8gVZthzfxP_cknrY6e0ejQ/66d2b4d3-1fd6-40b3-dca6-b7e5ad8fff00/public" 
              alt="Leilao Hack" 
              className="w-10 h-10 object-contain"
            />
            <span className="text-2xl font-bold gradient-text">Leilao Hack</span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {emailSent ? "Email enviado!" : "Esqueceu sua senha?"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {emailSent
              ? "Verifique sua caixa de entrada para redefinir sua senha"
              : "Digite seu email para receber instruções de recuperação"}
          </p>
        </div>

        {/* Form */}
        <div className="glass-card p-6 space-y-6">
          {emailSent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/20 flex items-center justify-center">
                <Mail className="w-8 h-8 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">
                Enviamos um email para <strong className="text-foreground">{email}</strong> com
                instruções para redefinir sua senha.
              </p>
              <Link to="/login">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar para login
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full"
                  disabled={isLoading}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Enviar instruções
                  </>
                )}
              </Button>
            </form>
          )}

          {/* Voltar para Login */}
          {!emailSent && (
            <div className="text-center">
              <Link
                to="/login"
                className="text-sm text-primary hover:underline flex items-center justify-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" />
                Voltar para login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
