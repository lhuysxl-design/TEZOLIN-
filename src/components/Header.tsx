import { Link } from "@tanstack/react-router";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { StoreStatus } from "./StoreStatus";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { useSiteSettings } from "@/hooks/use-site-data";

const DEFAULT_LOGO = "https://fkhfvtdcpilpdgnzgrlm.supabase.co/storage/v1/object/public/branding/tezolin-logo.png";

const nav = [
  { to: "/", label: "Início" },
  { to: "/catalogo", label: "Catálogo" },
  { to: "/sobre", label: "Sobre" },
  { to: "/contato", label: "Contato" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const items = useCart((s) => s.items);
  const setCartOpen = useCart((s) => s.setOpen);
  const count = items.reduce((a, b) => a + b.qty, 0);
  const { settings } = useSiteSettings();
  const logo = settings?.branding?.logo_url || DEFAULT_LOGO;

  // Store status is now handled by the StoreStatus component

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-6 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="glass-strong rounded-[2rem] h-20 flex items-center justify-between px-8 shadow-2xl relative overflow-hidden group">
          {/* Subtle glow background */}
          <div className="absolute inset-0 bg-gradient-to-r from-magenta/5 via-transparent to-blue/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
          
          <Link to="/" className="flex items-center gap-4 group/logo relative z-10">
            <div className="relative">
              <div className="absolute inset-0 bg-magenta/20 blur-xl opacity-0 group-hover/logo:opacity-100 transition-opacity duration-500 rounded-full" />
              <img
                src={logo}
                alt="TEZOLIN"
                className="h-10 w-10 rounded-full object-cover border border-white/10 group-hover/logo:scale-110 transition-transform duration-500"
              />
            </div>
            <span className="font-display text-xl font-black tracking-tighter text-white group-hover/logo:text-magenta transition-colors duration-300 uppercase">
              TEZOLIN
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-2 relative z-10">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="px-6 py-2 text-[12px] font-black uppercase tracking-[0.25em] text-white/40 hover:text-white transition-all hover:bg-white/5 rounded-full relative group/nav"
                activeProps={{ className: "text-white bg-white/5 shadow-inner" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
                <motion.div 
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-magenta transition-all group-hover/nav:w-1/2"
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-6 relative z-10">
            <div className="hidden sm:block">
              <StoreStatus />
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCartOpen(true)}
              className="relative h-12 px-5 rounded-2xl bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.08] transition-all group/cart active:scale-95 shadow-xl"
            >
              <ShoppingBag className="size-5 text-white/70 group-hover/cart:text-magenta transition-colors" />
              {count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1.5 rounded-full bg-magenta text-[10px] font-black text-white flex items-center justify-center shadow-[0_0_15px_rgba(233,69,96,0.5)] animate-in zoom-in-50">
                  {count}
                </span>
              )}
            </Button>
            
            <button
              className="md:hidden p-2 text-white/70 hover:text-white transition-colors"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-32 left-6 right-6 md:hidden glass-strong rounded-[2rem] border border-white/10 p-6 space-y-2 z-50 shadow-2xl overflow-hidden"
          >
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="block px-6 py-4 rounded-2xl text-base font-black uppercase tracking-widest hover:bg-white/5 transition-all text-white/60 hover:text-white"
                activeProps={{ className: "bg-white/10 text-magenta" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
            <div className="pt-4 mt-4 border-t border-white/5 flex justify-center">
              <StoreStatus />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
