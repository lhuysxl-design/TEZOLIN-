import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Minus, Send, ShoppingBag } from "lucide-react";
import { buildWhatsAppMessage, useCart, whatsappLink } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function CartDrawer() {
  const { items, open, setOpen, updateQty, remove, clear } = useCart();
  const [name, setName] = useState("");
  const [sending, setSending] = useState(false);

  const sendOrder = async () => {
    if (items.length === 0) return;
    if (!name.trim()) {
      toast.error("Por favor, informe seu nome para continuar.");
      return;
    }
    
    setSending(true);
    const message = buildWhatsAppMessage(items, name);
    try {
      await supabase.from("orders").insert({
        customer_name: name,
        items: items as any,
        message,
        total: items.reduce((s, i) => s + (i.price ?? 0) * i.qty, 0),
      });
    } catch (e) {
      console.warn("order log failed", e);
    }
    window.open(whatsappLink(message), "_blank", "noopener");
    toast.success("Pedido enviado para o WhatsApp!");
    clear();
    setOpen(false);
    setSending(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="w-full sm:max-w-md bg-background/80 backdrop-blur-3xl border-l border-white/5 flex flex-col p-0 shadow-[0_0_100px_rgba(0,0,0,0.5)]">
        <SheetHeader className="p-8 pb-4">
          <SheetTitle className="font-display text-4xl font-black uppercase tracking-tighter text-white">
            Sacola <span className="text-magenta">Premium</span>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-4 space-y-4 scrollbar-hide">
          {items.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-center space-y-4">
              <div className="size-20 rounded-full bg-white/[0.03] flex items-center justify-center border border-white/5">
                <ShoppingBag className="size-8 text-white/20" />
              </div>
              <p className="text-base text-white/40 font-medium max-w-[200px]">
                Sua sacola está vazia. Explore nosso catálogo exclusivo.
              </p>
              <Button 
                onClick={() => setOpen(false)}
                variant="outline" 
                className="rounded-full border-white/10 hover:bg-white/5"
              >
                Voltar ao Catálogo
              </Button>
            </div>
          )}
          {items.map((i) => (
            <motion.div 
              key={i.id} 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass rounded-3xl p-4 flex gap-4 border-white/5 relative group"
            >
              {i.image && <img src={i.image} alt={i.name} className="h-20 w-20 rounded-2xl object-cover shadow-2xl" />}
              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <div className="font-bold text-lg text-white truncate uppercase tracking-tight">{i.name}</div>
                <div className="text-xs text-muted-foreground space-x-2 mt-0.5">
                  {i.modelo && <span>{i.modelo}</span>}
                  {i.cor && <span>• {i.cor}</span>}
                  {i.tamanho && <span>• {i.tamanho}</span>}
                </div>
                {i.nomePersonalizado && (
                  <div className="text-xs text-yellow mt-0.5">Nome: {i.nomePersonalizado}</div>
                )}
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(i.id, i.qty - 1)} className="h-7 w-7 rounded-md bg-white/5 hover:bg-white/10 inline-flex items-center justify-center"><Minus className="size-3" /></button>
                    <span className="w-6 text-center text-sm">{i.qty}</span>
                    <button onClick={() => updateQty(i.id, i.qty + 1)} className="h-7 w-7 rounded-md bg-white/5 hover:bg-white/10 inline-flex items-center justify-center"><Plus className="size-3" /></button>
                  </div>
                  <button onClick={() => remove(i.id)} className="text-muted-foreground hover:text-destructive p-1">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="p-8 space-y-6 bg-white/[0.02] border-t border-white/5 backdrop-blur-md">
            <div className="space-y-2">
              <label className="text-[11px] font-black uppercase tracking-[0.2em] text-white/40 ml-1">Identificação do Cliente</label>
              <Input
                placeholder="Seu nome completo..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-14 bg-white/[0.03] border-white/10 focus:border-magenta/50 rounded-2xl text-base px-6 font-medium"
              />
            </div>
            
            <div className="pt-2">
              <div className="flex justify-between items-end mb-6 px-1">
                <span className="text-white/40 font-bold uppercase text-xs tracking-widest">Resumo estimado</span>
                <span className="text-3xl font-black text-white tracking-tighter">
                  R$ {items.reduce((s, i) => s + (i.price ?? 0) * i.qty, 0).toFixed(2).replace(".", ",")}
                </span>
              </div>
              
              <Button 
                variant="whatsapp" 
                size="lg" 
                className="w-full h-18 rounded-[1.5rem] text-lg font-black uppercase tracking-widest shadow-neon-magenta hover:shadow-neon-magenta group/send active:scale-95" 
                onClick={sendOrder} 
                disabled={sending}
              >
                <Send className="mr-3 size-6 group-hover/send:translate-x-1 transition-transform" /> FINALIZAR VIA WHATSAPP
              </Button>
            </div>
            
            <p className="text-[11px] text-white/30 text-center font-bold uppercase tracking-[0.1em] px-4">
              O atendimento personalizado iniciará imediatamente após o clique.
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
