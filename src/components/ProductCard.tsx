import { motion } from "framer-motion";
import type { Product } from "./ProductModal";

export function ProductCard({ product, onSelect }: { product: Product & { is_promo?: boolean; is_bestseller?: boolean }; onSelect: (p: Product) => void }) {
  return (
    <motion.button
      onClick={() => onSelect(product)}
      whileHover={{ y: -12, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group text-left flex flex-col h-full bg-[#0F0F0F] rounded-[2.5rem] overflow-hidden border border-white/5 hover:border-magenta/30 transition-all duration-500 shadow-2xl relative"
    >
      {/* Decorative border glow */}
      <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-br from-magenta/10 via-transparent to-blue/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
      
      {/* Shine effect */}
      <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none z-20" />

      <div className="aspect-[4/5] relative overflow-hidden bg-black">
        {product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover scale-100 group-hover:scale-110 transition-transform duration-1000 ease-[0.22,1,0.36,1]"
          />
        ) : (
          <div className="h-full grid place-items-center text-white/20 text-xs font-bold tracking-widest uppercase">Sem imagem</div>
        )}
        
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        
        <div className="absolute top-5 left-5 flex flex-col gap-2">
          {product.is_promo && (
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] bg-white text-black px-3 py-1.5 rounded-full shadow-2xl">
              Oferta
            </span>
          )}
          {product.is_bestseller && (
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] bg-magenta text-white px-3 py-1.5 rounded-full shadow-2xl">
              Destaque
            </span>
          )}
        </div>
      </div>
      
      <div className="p-8 flex flex-col flex-1 relative z-10">
        <h3 className="font-display font-black text-2xl md:text-3xl leading-tight text-white mb-3 line-clamp-1 group-hover:text-magenta transition-colors duration-300 uppercase tracking-tighter">
          {product.name}
        </h3>
        {product.description && (
          <p className="text-sm text-white/40 line-clamp-2 font-medium leading-relaxed mb-8">
            {product.description}
          </p>
        )}
        
        <div className="mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            {product.price ? (
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 mb-1">Preço Sugerido</span>
                <span className="font-display font-bold text-white text-2xl tracking-tight">
                  R$ {product.price.toFixed(2).replace(".", ",")}
                </span>
              </div>
            ) : (
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] bg-white/[0.03] border border-white/[0.08] px-3 py-1.5 rounded-lg">
                Sob consulta
              </span>
            )}
          </div>
          
          <div className="size-14 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-white group-hover:bg-magenta group-hover:border-magenta group-hover:shadow-neon-magenta transition-all duration-500">
            <span className="text-3xl font-light group-hover:translate-x-1 transition-transform">→</span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}