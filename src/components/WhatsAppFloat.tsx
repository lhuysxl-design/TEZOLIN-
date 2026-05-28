import { MessageCircle } from "lucide-react";
import { useStoreStatus } from "@/hooks/use-store-status";
import { motion, AnimatePresence } from "framer-motion";
import { useSiteSettings } from "@/hooks/use-site-data";

export function WhatsAppFloat() {
  const { isOpen, data: storeData } = useStoreStatus();
  const { settings } = useSiteSettings();
  const phone = settings?.social?.whatsapp || "5594992187061";
  
  const whatsappMsg = isOpen 
    ? (storeData?.messages?.whatsapp_open || "Olá, vim pelo site da TEZOLIN e gostaria de um atendimento.")
    : (storeData?.messages?.whatsapp_closed || "Olá, vim pelo site da TEZOLIN. Sei que a loja está fechada, mas gostaria de deixar meu pedido registrado.");

  const encodedMsg = encodeURIComponent(whatsappMsg);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.8, x: 20 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          className="bg-white/10 backdrop-blur-xl border border-white/10 px-4 py-2 rounded-2xl shadow-2xl mb-1 hidden sm:block"
        >
          <div className="flex items-center gap-2">
            <div 
              className="size-2 rounded-full animate-pulse" 
              style={{ backgroundColor: isOpen ? storeData?.colors?.open : storeData?.colors?.closed }} 
            />
            <span className="text-[10px] font-bold text-white uppercase tracking-widest whitespace-nowrap">
              {isOpen ? "Atendimento Online" : "Deixe seu recado"}
            </span>
          </div>
        </motion.div>
      </AnimatePresence>

      <a
        href={`https://wa.me/${phone}?text=${encodedMsg}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="h-16 w-16 rounded-2xl bg-green text-black flex items-center justify-center shadow-[0_20px_40px_rgba(34,197,94,0.3)] hover:scale-110 transition-all active:scale-95 group relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        <MessageCircle className="size-8 relative z-10" strokeWidth={2.4} />
      </a>
    </div>
  );
}

