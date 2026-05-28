import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Package, FolderTree, ShoppingBag, Star, TrendingUp, Store, Clock, Settings, MessageSquare } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useStoreStatus } from "@/hooks/use-store-status";


export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const [stats, setStats] = useState({ products: 0, categories: 0, orders: 0, featured: 0, pendingReviews: 0 });
  const { data: storeStatus, loading: statusLoading, updateStatus: saveStoreStatus } = useStoreStatus();
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [p, c, o, f, r] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("categories").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }).eq("is_featured", true),
        supabase.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending")
      ]);

      setStats({ 
        products: p.count || 0, 
        categories: c.count || 0, 
        orders: o.count || 0,
        featured: f.count || 0,
        pendingReviews: r.count || 0
      });
    } catch (error) {
      console.error("Error loading dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleUpdateStatus = async (updates: Partial<typeof storeStatus>) => {
    const newStatus = { ...storeStatus, ...updates };
    const { error } = await saveStoreStatus(newStatus);
    
    if (error) {
      if (error.code === "42501") toast.error("Permissão negada para alterar o status.");
      else toast.error("Erro ao salvar status: " + error.message);
    } else {
      toast.success("Configurações da loja atualizadas!");
    }
  };


  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl md:text-6xl font-black tracking-tighter uppercase leading-none">
            DASHBOARD <br /><span className="text-magenta">ADMINISTRATIVO</span>
          </h1>
          <p className="text-white/40 mt-4 text-lg font-medium tracking-tight">Gerenciamento de alta performance para a TEZOLIN.</p>
        </div>
        <div className="flex items-center gap-3 glass px-6 py-3 rounded-2xl border-white/10">
           <div className="size-3 rounded-full bg-green-500 animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
           <span className="text-xs font-black uppercase tracking-widest text-white/60">Sistema Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        {[
          { icon: Package, label: "Produtos", value: stats.products },
          { icon: FolderTree, label: "Categorias", value: stats.categories },
          { icon: ShoppingBag, label: "Pedidos", value: stats.orders },
          { icon: Star, label: "Destaques", value: stats.featured },
          { icon: MessageSquare, label: "Avaliações", value: stats.pendingReviews },
        ].map((s) => (
          <div key={s.label} className="group relative overflow-hidden glass rounded-[2.5rem] p-10 hover:bg-white/[0.05] transition-all duration-500 border-white/5 hover:border-magenta/20">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
               <s.icon className="size-24" />
            </div>
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="size-14 rounded-2xl bg-white/[0.03] flex items-center justify-center border border-white/5 group-hover:bg-magenta/10 group-hover:border-magenta/20 transition-all">
                <s.icon className="size-7 text-white/40 group-hover:text-magenta transition-colors" strokeWidth={1.5} />
              </div>
            </div>
            <div className="text-5xl font-display font-black tracking-tighter text-white relative z-10">{loading ? "..." : s.value}</div>
            <div className="text-[11px] font-black uppercase tracking-[0.25em] text-white/30 mt-4 relative z-10 group-hover:text-white/60 transition-colors">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="glass rounded-[2.5rem] p-10 border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-10 opacity-[0.02] pointer-events-none">
             <Store className="size-48" />
          </div>
          <div className="flex items-center justify-between mb-10 relative z-10">
            <div className="flex items-center gap-4">
              <div className="size-12 rounded-2xl bg-magenta/10 flex items-center justify-center border border-magenta/20">
                <Store className="size-6 text-magenta" />
              </div>
              <h2 className="font-display text-2xl font-black uppercase tracking-tight">Status da Loja</h2>
            </div>
            <div className={`px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest ${storeStatus.is_open ? "bg-green-500/20 text-green-400 shadow-[0_0_20px_rgba(34,197,94,0.2)]" : "bg-red-500/20 text-red-400"}`}>
              {storeStatus.is_open ? "Operação Normal" : "Loja Fechada"}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="space-y-1">
                <Label className="text-sm font-semibold">Funcionamento Manual</Label>
                <p className="text-xs text-muted-foreground">Force a loja a ficar aberta ou fechada.</p>
              </div>
              <Switch 
                checked={storeStatus.is_open} 
                onCheckedChange={(v) => handleUpdateStatus({ is_open: v })}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="space-y-1">
                <Label className="text-sm font-semibold">Horário Automático</Label>
                <p className="text-xs text-muted-foreground">Alternar status baseado no horário.</p>
              </div>
              <Switch 
                checked={storeStatus.auto_schedule} 
                onCheckedChange={(v) => handleUpdateStatus({ auto_schedule: v })}
              />
            </div>

            {storeStatus.auto_schedule && (
              <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-widest">Abre às (Seg-Sex)</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <input 
                      type="time" 
                      value={storeStatus.hours.mon_fri.open}
                      onChange={(e) => handleUpdateStatus({ 
                        hours: { ...storeStatus.hours, mon_fri: { ...storeStatus.hours.mon_fri, open: e.target.value } } 
                      })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl h-11 pl-10 text-sm focus:ring-2 ring-magenta/20 transition-all outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-widest">Fecha às (Seg-Sex)</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <input 
                      type="time" 
                      value={storeStatus.hours.mon_fri.close}
                      onChange={(e) => handleUpdateStatus({ 
                        hours: { ...storeStatus.hours, mon_fri: { ...storeStatus.hours.mon_fri, close: e.target.value } } 
                      })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl h-11 pl-10 text-sm focus:ring-2 ring-magenta/20 transition-all outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="glass rounded-2xl p-6 border-white/5">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="size-5 text-magenta" />
            <h2 className="font-display text-xl font-bold">Resumo do Sistema</h2>
          </div>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              O catálogo está online e recebendo atualizações em tempo real. 
              Configure o FAQ e o status da loja para manter seus clientes informados.
            </p>
            <div className="pt-4 border-t border-white/5 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Status do Banco</div>
                <div className="text-green-400 flex items-center gap-2 text-sm font-medium">
                  <div className="size-2 rounded-full bg-green-400 animate-pulse" />
                  Conectado ao Supabase
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Sincronização</div>
                <div className="text-sm font-medium">Em Tempo Real</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}