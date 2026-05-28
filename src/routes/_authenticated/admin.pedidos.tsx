import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ShoppingBag, Clock, User, MessageSquare, Trash2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/pedidos")({
  component: AdminPedidos,
});

type Order = { 
  id: string; 
  customer_name: string | null; 
  customer_phone: string | null;
  items: any[]; 
  message: string | null; 
  total: number | null; 
  created_at: string 
};

function AdminPedidos() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (error) toast.error(error.message);
    setOrders((data as any) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const removeOrder = async (id: string) => {
    if (!confirm("Remover este pedido do histórico?")) return;
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removido");
    load();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Pedidos Recebidos</h1>
        <p className="text-sm text-muted-foreground mt-1">Histórico de pedidos enviados via WhatsApp.</p>
      </div>

      <div className="grid gap-6">
        {loading ? (
          <div className="py-20 text-center text-muted-foreground animate-pulse">Carregando histórico...</div>
        ) : orders.length > 0 ? (
          orders.map((o) => (
            <div key={o.id} className="glass-strong rounded-[2rem] border-white/5 overflow-hidden group">
              <div className="p-6 bg-white/[0.02] border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-2xl bg-gradient-brand flex items-center justify-center">
                    <ShoppingBag className="size-6 text-white" />
                  </div>
                  <div>
                    <div className="font-bold text-lg flex items-center gap-2">
                      {o.customer_name || "Cliente Anônimo"}
                      {o.customer_phone && <span className="text-xs font-normal text-muted-foreground">({o.customer_phone})</span>}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Calendar className="size-3" />
                      {new Date(o.created_at).toLocaleString("pt-BR", {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Total Estimado</div>
                    <div className="text-xl font-display font-bold text-magenta">
                      {o.total ? `R$ ${Number(o.total).toFixed(2)}` : "Sob consulta"}
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => removeOrder(o.id)}
                    className="size-10 rounded-xl text-destructive hover:bg-destructive/10 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <MessageSquare className="size-4 text-magenta mt-1 flex-shrink-0" />
                  <div className="bg-black/30 rounded-2xl p-4 text-sm text-muted-foreground leading-relaxed w-full">
                    <div className="text-[10px] uppercase tracking-wider font-bold mb-2 opacity-50">Mensagem Enviada:</div>
                    <pre className="whitespace-pre-wrap font-sans">{o.message}</pre>
                  </div>
                </div>
                
                {o.items && o.items.length > 0 && (
                  <div className="pt-4 border-t border-white/5">
                    <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 px-1">Itens do Carrinho</div>
                    <div className="flex flex-wrap gap-2">
                      {o.items.map((item: any, i: number) => (
                        <div key={i} className="bg-white/5 rounded-xl px-3 py-2 text-xs border border-white/5 flex items-center gap-2">
                          <span className="bg-magenta/20 text-magenta size-5 rounded-md flex items-center justify-center font-bold">{item.qty || item.quantity}x</span>
                          <span className="font-medium">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="py-24 text-center glass rounded-[3rem] border-dashed border-white/10">
            <div className="size-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
              <Clock className="size-10 text-muted-foreground/20" />
            </div>
            <h3 className="font-display text-xl font-bold">Nenhum pedido ainda</h3>
            <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
              Quando os clientes enviarem carrinhos via WhatsApp, eles aparecerão aqui.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}