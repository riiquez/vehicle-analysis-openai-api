import { X } from "lucide-react";

interface InactiveUserBannerProps {
  onClose?: () => void;
}

export function InactiveUserBanner({ onClose }: InactiveUserBannerProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md">
        {/* Modal Card - PEQUENO */}
        <div className="glass-card rounded-xl shadow-xl overflow-hidden border border-border">
          {/* Close Button - Vermelho */}
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-2 right-2 z-20 p-1.5 rounded-full bg-destructive hover:bg-destructive/90 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          )}

          <div className="flex gap-2 p-3">
            {/* Left Side - Opção GRATIS */}
            <div className="flex flex-col gap-1 min-w-[100px]">
              <div className="px-3 py-2 text-xs font-semibold rounded-lg bg-primary text-primary-foreground">
                GRATIS
              </div>
            </div>

            {/* Right Side - Banner */}
            <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg p-2">
              <img
                src="https://imagedelivery.net/8gVZthzfxP_cknrY6e0ejQ/321551d7-55df-46f0-3b59-111bfc6fc500/public"
                alt="Banner"
                className="w-full h-auto rounded object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
