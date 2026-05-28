import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Minus, Upload, Check, ImageIcon, X, ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { uploadImage } from "@/lib/storage-utils";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export type Product = {
  id: string;
  name: string;
  description?: string | null;
  category_name?: string;
  price?: number | null;
  images: string[];
  colors: string[];
  sizes: string[];
  models: string[];
};

export function ProductModal({ product, open, onOpenChange }: { product: Product | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);
  const [modelo, setModelo] = useState<string>("");
  const [cor, setCor] = useState<string>("");
  const [tamanho, setTamanho] = useState<string>("");
  const [nomePersonalizado, setNome] = useState("");
  const [frase, setFrase] = useState("");
  const [obs, setObs] = useState("");
  const [foto, setFoto] = useState<string | undefined>();
  const [uploading, setUploading] = useState(false);
  const [activeImage, setActiveImage] = useState<string>("");

  useEffect(() => {
    if (product && product.images && product.images.length > 0) {
      setActiveImage(product.images[0]);
    } else {
      setActiveImage("");
    }
    // Reset state when product changes
    if (open) {
      setQty(1);
      setModelo("");
      setCor("");
      setTamanho("");
      setNome("");
      setFrase("");
      setObs("");
      setFoto(undefined);
    }
  }, [product, open]);

  if (!product) return null;

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const { publicUrl } = await uploadImage(file, "uploads", "customer");
      setFoto(publicUrl);
      toast.success("Foto enviada com sucesso!");
    } catch (e: any) {
      toast.error("Falha ao enviar foto: " + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = () => {
    add({
      id: crypto.randomUUID(),
      productId: product.id,
      name: product.name,
      category: product.category_name,
      description: product.description || undefined,
      image: activeImage || product.images[0],
      qty,
      cor: cor || undefined,
      tamanho: tamanho || undefined,
      modelo: modelo || undefined,
      nomePersonalizado: nomePersonalizado || undefined,
      frase: frase || undefined,
      obs: obs || undefined,
      fotoUrl: foto,
      price: product.price ?? undefined,
    });
    toast.success("Adicionado ao carrinho!");
    onOpenChange(false);
  };

  const formattedPrice = product.price 
    ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl p-0 overflow-hidden bg-[#0A0A0A]/95 backdrop-blur-3xl border-white/10 shadow-2xl rounded-[2.5rem] [&>button:last-child]:hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 max-h-[90vh] lg:h-[80vh] overflow-hidden">
          
          {/* LEFT: Product Gallery */}
          <div className="relative h-full flex flex-col bg-black/40 border-r border-white/5 overflow-hidden">
            <div className="relative flex-1 group overflow-hidden">
              <AnimatePresence mode="wait">
                {activeImage ? (
                  <motion.div
                    key={activeImage}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full"
                  >
                    <img 
                      src={activeImage} 
                      alt={product.name} 
                      className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                    />
                  </motion.div>
                ) : (
                  <div className="h-full w-full bg-[#111] flex flex-col items-center justify-center gap-4 text-white/20">
                    <ImageIcon className="size-20" strokeWidth={1} />
                    <span className="font-display font-bold uppercase tracking-widest text-sm">Preview Indisponível</span>
                  </div>
                )}
              </AnimatePresence>
              
              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              
              {/* Product Badge */}
              <div className="absolute top-8 left-8">
                <span className="px-4 py-1.5 rounded-full glass-strong text-[10px] font-bold uppercase tracking-[0.2em] text-magenta">
                  {product.category_name || "Personalizado"}
                </span>
              </div>
            </div>

            {/* Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="p-6 flex gap-3 overflow-x-auto scrollbar-hide bg-black/20">
                {product.images.map((img, i) => (
                  <button 
                    key={i} 
                    onClick={() => setActiveImage(img)}
                    className={cn(
                      "relative size-20 rounded-xl overflow-hidden flex-shrink-0 transition-all duration-300 border-2",
                      activeImage === img ? "border-magenta ring-4 ring-magenta/20" : "border-white/5 opacity-50 hover:opacity-100"
                    )}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Product Details & Config */}
          <div className="flex flex-col h-full overflow-hidden">
            <div className="flex-1 p-8 lg:p-12 overflow-y-auto scrollbar-hide">
              <div className="space-y-10">
                
                {/* Title & Price */}
                <div>
                  <h2 className="font-display text-3xl lg:text-5xl font-bold tracking-tight text-white mb-4 leading-tight">
                    {product.name}
                  </h2>
                  <div className="flex items-center gap-6">
                    {formattedPrice && (
                      <span className="text-2xl font-display font-bold text-white">
                        {formattedPrice}
                      </span>
                    )}
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    <span className="text-white/40 text-sm font-medium">Design Premium</span>
                  </div>
                </div>

                {/* Description */}
                {product.description && (
                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Descrição</Label>
                    <p className="text-base text-white/60 leading-relaxed font-medium">
                      {product.description}
                    </p>
                  </div>
                )}

                {/* Options Grid */}
                <div className="grid gap-8">
                  {/* Models */}
                  {product.models.length > 0 && (
                    <div className="space-y-4">
                      <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-magenta">Escolha o Modelo</Label>
                      <div className="flex flex-wrap gap-2">
                        {product.models.map((m) => (
                          <button 
                            key={m} 
                            onClick={() => setModelo(m)} 
                            className={cn(
                              "px-6 py-3 rounded-xl text-xs font-bold transition-all duration-300 border",
                              modelo === m 
                                ? "border-magenta bg-magenta/10 text-white neon-magenta" 
                                : "border-white/5 bg-white/[0.02] text-white/40 hover:text-white hover:border-white/20"
                            )}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Colors */}
                  {product.colors.length > 0 && (
                    <div className="space-y-4">
                      <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue">Escolha a Cor</Label>
                      <div className="flex flex-wrap gap-2">
                        {product.colors.map((c) => (
                          <button 
                            key={c} 
                            onClick={() => setCor(c)} 
                            className={cn(
                              "px-6 py-3 rounded-xl text-xs font-bold transition-all duration-300 border",
                              cor === c 
                                ? "border-blue bg-blue/10 text-white neon-blue" 
                                : "border-white/5 bg-white/[0.02] text-white/40 hover:text-white hover:border-white/20"
                            )}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sizes */}
                  {product.sizes.length > 0 && (
                    <div className="space-y-4">
                      <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-green">Escolha o Tamanho</Label>
                      <div className="flex flex-wrap gap-2">
                        {product.sizes.map((s) => (
                          <button 
                            key={s} 
                            onClick={() => setTamanho(s)} 
                            className={cn(
                              "px-6 py-3 rounded-xl text-xs font-bold transition-all duration-300 border",
                              tamanho === s 
                                ? "border-green bg-green/10 text-white neon-green" 
                                : "border-white/5 bg-white/[0.02] text-white/40 hover:text-white hover:border-white/20"
                            )}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Customization */}
                  <div className="space-y-6 pt-6 border-t border-white/5">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.2em] text-yellow">Personalização Exclusiva</Label>
                    <div className="grid gap-4">
                      <Input 
                        placeholder="Nome para gravar" 
                        value={nomePersonalizado} 
                        onChange={(e) => setNome(e.target.value)} 
                        className="h-14 px-6 rounded-xl bg-white/[0.03] border-white/10 focus:border-yellow/40 focus:ring-4 focus:ring-yellow/5 text-sm transition-all"
                      />
                      <Input 
                        placeholder="Frase ou Mensagem Especial" 
                        value={frase} 
                        onChange={(e) => setFrase(e.target.value)} 
                        className="h-14 px-6 rounded-xl bg-white/[0.03] border-white/10 focus:border-yellow/40 focus:ring-4 focus:ring-yellow/5 text-sm transition-all"
                      />
                      <Textarea 
                        placeholder="Observações adicionais para nossa equipe..." 
                        value={obs} 
                        onChange={(e) => setObs(e.target.value)} 
                        className="min-h-[100px] p-6 rounded-xl bg-white/[0.03] border-white/10 focus:border-yellow/40 focus:ring-4 focus:ring-yellow/5 text-sm transition-all resize-none"
                      />
                      
                      <label className={cn(
                        "relative h-14 rounded-xl border-2 border-dashed flex items-center justify-center gap-3 cursor-pointer transition-all duration-300 overflow-hidden",
                        foto 
                          ? "border-green bg-green/5 text-green" 
                          : "border-white/10 bg-white/[0.02] text-white/40 hover:bg-white/[0.05] hover:border-white/20"
                      )}>
                        {uploading ? (
                          <div className="flex items-center gap-3 animate-pulse">
                            <div className="size-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                            <span className="text-xs font-bold uppercase tracking-widest">Processando...</span>
                          </div>
                        ) : foto ? (
                          <>
                            <Check className="size-4" />
                            <span className="text-xs font-bold uppercase tracking-widest">Foto Enviada</span>
                          </>
                        ) : (
                          <>
                            <Upload className="size-4" />
                            <span className="text-xs font-bold uppercase tracking-widest">Anexar Foto (Opcional)</span>
                          </>
                        )}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Footer Action */}
            <div className="p-8 lg:p-12 bg-black/40 backdrop-blur-md border-t border-white/5">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="flex items-center gap-2 bg-white/[0.03] border border-white/10 rounded-2xl p-1">
                  <button 
                    onClick={() => setQty(Math.max(1, qty - 1))} 
                    className="size-12 rounded-xl flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-12 text-center font-display font-bold text-lg text-white">{qty}</span>
                  <button 
                    onClick={() => setQty(qty + 1)} 
                    className="size-12 rounded-xl flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
                <Button 
                  variant="neon" 
                  size="xl" 
                  className="w-full flex-1 group"
                  onClick={handleAdd}
                >
                  <ShoppingCart className="size-5 mr-3 group-hover:scale-110 transition-transform" />
                  Adicionar ao pedido
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Close Button Override for Premium Look */}
        <button 
          onClick={() => onOpenChange(false)}
          className="absolute top-6 right-6 size-12 rounded-full glass border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all z-50"
        >
          <X className="size-5" />
        </button>
      </DialogContent>
    </Dialog>
  );
}
