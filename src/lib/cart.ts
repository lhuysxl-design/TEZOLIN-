import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  category?: string;
  description?: string;
  image?: string;
  qty: number;
  cor?: string;
  tamanho?: string;
  modelo?: string;
  nomePersonalizado?: string;
  frase?: string;
  fotoUrl?: string;
  obs?: string;
  price?: number;
};

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (o: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (item) =>
        set((s) => ({ items: [...s.items, item], open: true })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      updateQty: (id, qty) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "tezolin-cart" },
  ),
);

export const WHATSAPP_NUMBER = "5594992187061";

export function buildWhatsAppMessage(items: CartItem[], customerName?: string) {
  const separator = "━━━━━━━━━━━━━━━";
  const lines: string[] = [
    separator,
    "🛍️ *NOVO PEDIDO DO CATÁLOGO*",
    separator,
    ""
  ];

  if (customerName) {
    lines.push(`👤 *Cliente:*`);
    lines.push(customerName);
    lines.push("");
  }
  
  const getFullImageUrl = (url: string) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL || (typeof process !== 'undefined' ? process.env.SUPABASE_URL : '');
    if (url.startsWith("/storage")) return `${supabaseUrl}${url}`;
    if (url.includes("/")) return `${supabaseUrl}/storage/v1/object/public/products/${url}`;
    return `${supabaseUrl}/storage/v1/object/public/products/${url}`;
  };

  items.forEach((i, idx) => {
    lines.push(`📦 *Produto Selecionado*`);
    lines.push(`• Produto: ${i.name}`);
    if (i.category) lines.push(`• Categoria: ${i.category}`);
    
    lines.push("");
    lines.push(`📝 *Detalhes da Personalização*`);
    lines.push(`• Quantidade: ${i.qty}`);
    if (i.cor) lines.push(`• Cor: ${i.cor}`);
    if (i.tamanho) lines.push(`• Tamanho: ${i.tamanho}`);
    if (i.modelo) lines.push(`• Modelo: ${i.modelo}`);
    if (i.nomePersonalizado) lines.push(`• Nome Personalizado: ${i.nomePersonalizado}`);
    if (i.frase) lines.push(`• Frase: ${i.frase}`);
    
    if (i.obs) {
      lines.push("");
      lines.push(`📌 *Observações do Cliente*`);
      lines.push(i.obs);
    }

    // Include images if they exist
    if (i.image || i.fotoUrl) {
      lines.push("");
      lines.push(`🖼️ *Anexos:*`);
      if (i.image) {
        lines.push(`• Referência: ${getFullImageUrl(i.image)}`);
      }
      if (i.fotoUrl) {
        lines.push(`• Foto Enviada: ${getFullImageUrl(i.fotoUrl)}`);
      }
    }

    if (idx < items.length - 1) {
      lines.push("");
      lines.push("────────────────");
      lines.push("");
    }
  });

  lines.push("");
  lines.push(separator);
  lines.push("✨ Pedido enviado pelo catálogo TEZOLIN");
  lines.push(separator);
  
  return lines.join("\n");
}

export function whatsappLink(text: string, phone = WHATSAPP_NUMBER) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
