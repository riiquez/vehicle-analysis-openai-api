import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X, Home, History, Settings, HelpCircle, LogOut, User } from "lucide-react";
import { clearSession, getUserData } from "@/services/auth";
import { toast } from "sonner";

const menuItems = [
  { icon: Home, label: "Início", href: "/" },
  { icon: History, label: "Histórico", href: "#" },
  { icon: Settings, label: "Configurações", href: "#" },
  { icon: HelpCircle, label: "Ajuda", href: "#" },
];

export function TopBar() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const userData = getUserData();

  const handleLogout = () => {
    clearSession();
    toast.success("Logout realizado com sucesso!");
    navigate("/login", { replace: true });
    setIsMenuOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/30">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <button
            onClick={() => setIsMenuOpen(true)}
            className="p-2 rounded-lg hover:bg-secondary transition-colors"
            aria-label="Abrir menu"
          >
            <Menu className="w-6 h-6 text-foreground" />
          </button>

          <div className="flex items-center gap-2">
            <img 
              src="https://imagedelivery.net/8gVZthzfxP_cknrY6e0ejQ/66d2b4d3-1fd6-40b3-dca6-b7e5ad8fff00/public" 
              alt="Leilao Hack" 
              className="w-7 h-7 object-contain"
            />
            <span className="text-lg font-bold gradient-text">Leilao Hack</span>
          </div>

          <div className="w-10" />
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          isMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={() => setIsMenuOpen(false)}
        />

        <nav
          className={`absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] bg-card border-r border-border
                     transform transition-transform duration-300 ease-out
                     ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img 
                src="https://imagedelivery.net/8gVZthzfxP_cknrY6e0ejQ/66d2b4d3-1fd6-40b3-dca6-b7e5ad8fff00/public" 
                alt="Leilao Hack" 
                className="w-6 h-6 object-contain"
              />
              <span className="font-bold text-foreground">Menu</span>
            </div>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
              aria-label="Fechar menu"
            >
              <X className="w-5 h-5 text-foreground" />
            </button>
          </div>

          {/* User Info */}
          {userData && (
            <div className="p-4 border-b border-border">
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {userData.nome}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {userData.email}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="p-4 space-y-2">
            {menuItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary 
                         transition-colors text-foreground"
              >
                <item.icon className="w-5 h-5 text-muted-foreground" />
                <span>{item.label}</span>
              </a>
            ))}
            
            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-destructive/10 
                       transition-colors text-destructive mt-4"
            >
              <LogOut className="w-5 h-5" />
              <span>Sair</span>
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}
