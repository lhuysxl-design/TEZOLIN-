import { createFileRoute, Outlet, Link, useNavigate, useLocation } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { LayoutDashboard, Package, FolderTree, ShoppingBag, Image as ImageIcon, LogOut, Mail, Lock, HelpCircle, ShieldAlert, Star, Settings } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import logo from "@/assets/tezolin-logo.png";
import { useAdminAuth } from "@/lib/admin-auth";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: AuthLayout,
});

function AuthLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin, loading, email: userEmail, login, signup, logout } = useAdminAuth();
  const [email] = useState("admin@tezolin.com");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
        toast.success("Acesso liberado!");
      } else {
        await signup(email, password);
        toast.success("Conta criada! Verifique seu email para confirmar.");
      }
    } catch (err: any) {
      toast.error(err.message || "Falha na autenticação");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/" });
  };

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#0a0a0a]">
        <div className="text-muted-foreground text-sm">Carregando...</div>
      </div>
    );
  }

  // Logged in but not an admin
  if (isAuthenticated && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-hero">
        <div className="w-full max-w-md glass-strong rounded-3xl p-10 border-white/10 text-center space-y-4">
          <ShieldAlert className="size-12 text-destructive mx-auto" />
          <h1 className="font-display text-2xl font-bold">Acesso negado</h1>
          <p className="text-sm text-muted-foreground">
            Sua conta ({userEmail}) não tem permissão de administrador.
          </p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" onClick={handleLogout}>Sair</Button>
            <Link to="/"><Button variant="ghost">Voltar ao site</Button></Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-hero relative overflow-hidden">
        <div className="absolute inset-0 grid-bg pointer-events-none opacity-50" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-magenta/20 blur-[120px] rounded-full pointer-events-none" />

        <div className="w-full max-w-md glass-strong rounded-[2.5rem] p-10 relative z-10 border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-500">
          <div className="text-center mb-8">
            <div className="relative inline-block group">
              <div className="absolute inset-0 bg-gradient-brand blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
              <img src={logo} alt="TEZOLIN" width={80} height={80} className="h-20 w-20 rounded-full relative z-10 ring-4 ring-white/5 object-cover" />
            </div>
            <h1 className="font-display text-3xl font-bold mt-6 tracking-tight">
              <span className="text-gradient-brand">Admin</span> Access
            </h1>
            <p className="text-sm text-muted-foreground mt-2">
              Digite a senha de acesso para entrar no painel
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground/80 ml-1">Senha de Acesso</Label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-magenta transition-colors" />
                <Input
                  type="password" required autoFocus
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/5 border-white/10 h-14 pl-12 rounded-2xl"
                  placeholder="Digite sua senha"
                />
              </div>
            </div>
            <Button type="submit" variant="neon" size="lg" disabled={submitting} className="w-full h-14 text-base font-bold rounded-2xl">
              {submitting ? "Aguarde..." : mode === "login" ? "Entrar no Painel" : "Criar conta admin"}
            </Button>
          </form>


          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition flex items-center justify-center gap-2">
              <span className="opacity-50">←</span> Voltar ao site público
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const links: Array<{ to: string; label: string; icon: any; exact?: boolean }> = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/admin/produtos", label: "Produtos", icon: Package },
    { to: "/admin/categorias", label: "Categorias", icon: FolderTree },
    { to: "/admin/media", label: "Gerenciador de Mídia", icon: ImageIcon },
    { to: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag },
    { to: "/admin/banners", label: "Banners & Carrossel", icon: Star },
    { to: "/admin/site-content", label: "Editor de Conteúdo", icon: HelpCircle },
    { to: "/admin/avaliacoes", label: "Avaliações", icon: Star },
    { to: "/admin/faq", label: "FAQ", icon: HelpCircle },
    { to: "/admin/site-settings", label: "Global & Branding", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] isolate">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 grid lg:grid-cols-[240px_1fr] gap-8 animate-in fade-in duration-500">
        <aside className="lg:sticky lg:top-24 lg:self-start z-20">
          <div className="glass-strong rounded-3xl p-4 space-y-2 border-white/5 shadow-xl">
            <div className="px-3 py-4 mb-2 border-b border-white/5">
              <div className="flex items-center gap-3">
                <img src={logo} alt="" className="size-10 rounded-full" />
                <div>
                  <div className="text-sm font-bold text-gradient-brand">TEZOLIN</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-widest truncate max-w-[140px]">Administrador</div>
                </div>
              </div>
            </div>

            <nav className="space-y-1">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to as any}
                  activeProps={{ className: "bg-magenta/10 text-magenta border-magenta/20 shadow-[0_0_20px_rgba(255,0,255,0.05)]" }}
                  activeOptions={{ exact: !!l.exact }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium border border-transparent hover:bg-white/5 transition-all group cursor-pointer relative"
                >
                  <l.icon className="size-4 group-hover:scale-110 transition-transform pointer-events-none" />
                  <span className="pointer-events-none">{l.label}</span>
                </Link>
              ))}
            </nav>

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium w-full hover:bg-destructive/10 hover:text-destructive transition-all mt-6 border-t border-white/5 pt-6 group"
            >
              <LogOut className="size-4 group-hover:-translate-x-1 transition-transform" />
              Sair do Painel
            </button>
          </div>
        </aside>

        <main className="min-h-[70vh] relative">
          <div className="glass-strong rounded-[2rem] p-6 md:p-10 border-white/5 shadow-2xl min-h-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
