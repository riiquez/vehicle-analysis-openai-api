import { RefreshCw, Sparkles } from "lucide-react";

interface AnalyzeButtonProps {
  isLoading: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export function AnalyzeButton({ isLoading, onClick, disabled }: AnalyzeButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isLoading || disabled}
      className={`btn-analyze w-full flex items-center justify-center gap-3 
                ${isLoading ? "btn-analyze-loading" : "btn-analyze-ready"}`}
    >
      {isLoading ? (
        <>
          <RefreshCw className="w-5 h-5 spin-animation" />
          <span>Analisando...</span>
        </>
      ) : (
        <>
          <Sparkles className="w-5 h-5" />
          <span>ANALISAR AGORA</span>
        </>
      )}
    </button>
  );
}
