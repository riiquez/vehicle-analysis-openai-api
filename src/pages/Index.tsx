import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Car, Info, FileText, Zap, Shield, TrendingUp, Calendar } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { ImageUpload } from "@/components/ImageUpload";
import { InputField } from "@/components/InputField";
import { AnalyzeButton } from "@/components/AnalyzeButton";
import { SkeletonDashboard } from "@/components/SkeletonDashboard";
import { AnalysisResult, AnalysisError } from "@/components/AnalysisResult";
import { InactiveUserBanner } from "@/components/InactiveUserBanner";
import { NotLoggedInModal } from "@/components/NotLoggedInModal";
import { uploadImage, analisarVeiculo, aguardarAnalise, AnaliseStatusResponse, AnaliseEstruturada } from "@/services/api";
import { isUserActive, isAuthenticated } from "@/services/auth";
import { toast } from "sonner";
import heroBg from "@/assets/hero-bg.jpg";

const Index = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [images, setImages] = useState<File[]>([]);
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleYear, setVehicleYear] = useState("");
  const [extraInfo, setExtraInfo] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [analysisResult, setAnalysisResult] = useState<AnaliseEstruturada | string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [showInactiveBanner, setShowInactiveBanner] = useState(false);
  const [showNotLoggedInModal, setShowNotLoggedInModal] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Verifica se o usuário está autenticado e ativo ao carregar a página e quando a rota muda
  useEffect(() => {
    const authenticated = isAuthenticated();
    setIsLoggedIn(authenticated);
    
    if (authenticated) {
      const active = isUserActive();
      setIsActive(active);
      setShowInactiveBanner(!active);
      setShowNotLoggedInModal(false);
    } else {
      setIsActive(false);
      setShowInactiveBanner(false);
      setShowNotLoggedInModal(true);
    }
  }, [location.pathname]);

  const handleTesteGratis = () => {
    window.open("https://pay.kirvano.com/20c62b0b-45fe-48d4-8681-3da37d66a2ab", "_blank");
  };

  const handleLiberarAcesso = () => {
    navigate("/register");
  };

  const handleAnalyze = async () => {
    // Validações
    if (!vehicleModel.trim()) {
      toast.error("Por favor, informe o modelo do veículo");
      return;
    }

    if (!vehicleYear.trim()) {
      toast.error("Por favor, informe o ano do veículo");
      return;
    }

    if (images.length === 0) {
      toast.error("Por favor, adicione pelo menos uma foto do veículo");
      return;
    }

    setIsLoading(true);
    setLoadingStep("Fazendo upload das imagens...");
    setAnalysisResult(null);
    setAnalysisError(null);

    try {
      // 1. Upload das imagens
      const imageLinks: string[] = [];
      for (let i = 0; i < images.length; i++) {
        setLoadingStep(`Fazendo upload da imagem ${i + 1} de ${images.length}...`);
        const uploadResult = await uploadImage(images[i]);
        imageLinks.push(uploadResult.link);
      }

      // 2. Iniciar análise
      setLoadingStep("Iniciando análise...");
      const analiseResponse = await analisarVeiculo({
        modelo: vehicleModel.trim(),
        ano: vehicleYear.trim(),
        imagens: imageLinks,
        observacoes: extraInfo.trim() || undefined,
      });

      // 3. Aguardar resultado com polling
      setLoadingStep("Analisando veículo com IA...");
      const resultado = await aguardarAnalise(
        analiseResponse.task_id,
        (status: AnaliseStatusResponse) => {
          if (status.status === "processando") {
            setLoadingStep("Processando análise... Aguarde.");
          }
        },
        3000 // Polling a cada 3 segundos
      );

      setAnalysisResult(resultado);
      toast.success("Análise concluída com sucesso!");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erro desconhecido ao processar análise";
      setAnalysisError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
      setLoadingStep("");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {showNotLoggedInModal && (
        <NotLoggedInModal onClose={() => setShowNotLoggedInModal(false)} />
      )}
      {showInactiveBanner && (
        <InactiveUserBanner onClose={() => setShowInactiveBanner(false)} />
      )}
      <TopBar />

      {/* Hero Section with Background */}
      <div className="relative pt-16">
        <div
          className="absolute inset-0 h-80 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className="absolute inset-0 h-80 bg-gradient-to-b from-transparent via-background/50 to-background" />

        <div className="relative container mx-auto px-4 pt-8 pb-6">
          {/* Stats Cards - Skeleton Style */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            <div className="glass-card p-3 text-center animate-fade-in-up">
              <Zap className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-xs text-muted-foreground">Análise IA</p>
            </div>
            <div className="glass-card p-3 text-center animate-fade-in-up delay-100">
              <Shield className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-xs text-muted-foreground">Verificação</p>
            </div>
            <div className="glass-card p-3 text-center animate-fade-in-up delay-200">
              <TrendingUp className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-xs text-muted-foreground">Avaliação</p>
            </div>
          </div>

          {/* Title Section */}
          <div className="text-center mb-8 animate-fade-in-up delay-300">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Analisador de Carros de{" "}
              <span className="gradient-text">Leilão</span>
            </h1>
            <p className="text-muted-foreground text-sm md:text-base max-w-md mx-auto leading-relaxed">
              Utilize inteligência artificial para analisar veículos de leilão.
              Envie fotos, informe o modelo e receba uma análise detalhada sobre
              condições, riscos e valor estimado.
            </p>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <main className="container mx-auto px-4 pb-8">
        <div className={`glass-card p-6 space-y-6 max-w-lg mx-auto ${!isLoggedIn || !isActive ? "grayscale opacity-60 pointer-events-none" : ""}`}>
          {/* Image Upload */}
          <ImageUpload images={images} onImagesChange={setImages} />

          {/* Vehicle Model */}
          <InputField
            label="Modelo do Veículo"
            placeholder="Ex: Honda Civic EXL 2.0 Automático"
            value={vehicleModel}
            onChange={setVehicleModel}
            icon={Car}
            disabled={!isLoggedIn || !isActive}
          />

          {/* Vehicle Year */}
          <InputField
            label="Ano do Veículo"
            placeholder="Ex: 2020"
            value={vehicleYear}
            onChange={setVehicleYear}
            icon={Calendar}
            disabled={!isLoggedIn || !isActive}
          />

          {/* Extra Info */}
          <InputField
            label="Informações Adicionais"
            placeholder="Descreva observações sobre o veículo, danos visíveis, quilometragem, histórico conhecido..."
            value={extraInfo}
            onChange={setExtraInfo}
            icon={FileText}
            multiline
            disabled={!isLoggedIn || !isActive}
          />

          {/* Analyze Button */}
          <AnalyzeButton
            isLoading={isLoading}
            onClick={handleAnalyze}
            disabled={!isLoggedIn || !isActive || !vehicleModel.trim() || !vehicleYear.trim() || images.length === 0}
          />

          {/* Loading Step Indicator */}
          {isLoading && loadingStep && (
            <div className="text-sm text-muted-foreground text-center animate-pulse">
              {loadingStep}
            </div>
          )}

          {/* Helper Text */}
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>
              A análise considera fotos, dados do modelo e informações
              adicionais para gerar um relatório completo.
            </p>
          </div>
        </div>

        {/* Botão LIBERAR ACESSO 7 DIAS GRATIS - Aparece quando não está logado */}
        {!isLoggedIn && (
          <div className="mt-8 max-w-lg mx-auto relative z-50">
            <button
              onClick={handleLiberarAcesso}
              className="w-full py-6 px-8 bg-green-500 hover:bg-green-600 text-white font-bold text-xl md:text-2xl rounded-xl shadow-2xl transform hover:scale-105 active:scale-95 transition-all"
            >
              LIBERAR ACESSO 7 DIAS GRATIS
            </button>
          </div>
        )}

        {/* Botão TESTAR 7 DIAS GRATIS - Aparece quando logado mas inativo */}
        {isLoggedIn && !isActive && (
          <div className="mt-8 max-w-lg mx-auto relative z-50">
            <button
              onClick={handleTesteGratis}
              className="w-full py-6 px-8 bg-green-500 hover:bg-green-600 text-white font-bold text-xl md:text-2xl rounded-xl shadow-2xl transform hover:scale-105 active:scale-95 transition-all"
            >
              TESTAR 7 DIAS GRATIS
            </button>
          </div>
        )}

        {/* Result Section */}
        {(isLoading || analysisResult || analysisError) && (
          <div className={`mt-8 w-full max-w-full mx-auto px-4 ${!isLoggedIn || !isActive ? "grayscale opacity-60 pointer-events-none" : ""}`}>
            {analysisResult ? (
              <>
                <h3 className="text-sm font-medium text-muted-foreground mb-4 text-center">
                  Resultado da Análise
                </h3>
                <AnalysisResult
                  analysis={analysisResult}
                  onClose={() => {
                    setAnalysisResult(null);
                    setAnalysisError(null);
                  }}
                />
              </>
            ) : analysisError ? (
              <>
                <h3 className="text-sm font-medium text-muted-foreground mb-4 text-center">
                  Erro na Análise
                </h3>
                <AnalysisError
                  error={analysisError}
                  onClose={() => {
                    setAnalysisResult(null);
                    setAnalysisError(null);
                  }}
                />
              </>
            ) : isLoading ? (
              <>
                <h3 className="text-sm font-medium text-muted-foreground mb-4 text-center">
                  Processando Análise...
                </h3>
                <div className="glass-card p-6">
                  <SkeletonDashboard />
                </div>
              </>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
