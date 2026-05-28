import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ArrowRight,
  Trophy,
  Zap,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { ProductModal, type Product } from "@/components/ProductModal";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/use-site-data";

export const Route = createFileRoute("/catalogo")({
  head: () => ({
    meta: [
      { title: "Catálogo — TEZOLIN Presentes & Personalizados" },
      { name: "description", content: "Explore nossas categorias de personalizados premium: canecas, camisetas, quadros, kits e mais." },
      { property: "og:title", content: "Catálogo TEZOLIN" },
      { property: "og:description", content: "Personalizados premium para todas as ocasiões." },
    ],
  }),
  component: Catalogo,
});

type Category = { id: string; name: string; slug: string };
type ProductRow = Product & { is_promo: boolean; is_bestseller: boolean; is_featured: boolean; category_id: string | null; active: boolean };

type CategoryMeta = { image: string; description: string };

const META_BY_SLUG: Record<string, CategoryMeta> = {
  canecas: { image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop", description: "Design e elegância para o seu dia a dia." },
  camisetas: { image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop", description: "Tecidos selecionados, cortes modernos." },
  quadros: { image: "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?q=80&w=800&auto=format&fit=crop", description: "Arte que transforma o seu ambiente." },
  almofadas: { image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?q=80&w=800&auto=format&fit=crop", description: "Sofisticação e conforto em cada detalhe." },
  kits: { image: "https://images.unsplash.com/photo-1549465220-1d8c9d9c4701?q=80&w=800&auto=format&fit=crop", description: "Presentes inesquecíveis para momentos únicos." },
  acessorios: { image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop", description: "Pequenos mimos com grande personalidade." },
  romanticos: { image: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=800&auto=format&fit=crop", description: "Celebre o amor com exclusividade." },
  promocoes: { image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=800&auto=format&fit=crop", description: "Oportunidades únicas de presente." },
};

const DEFAULT_META: CategoryMeta = { image: "https://images.unsplash.com/photo-1633936395802-054553258597?q=80&w=800&auto=format&fit=crop", description: "Produtos personalizados com excelência." };

function getMeta(slug: string): CategoryMeta {
  const key = slug?.toLowerCase().replace(/[^a-z]/g, "");
  return META_BY_SLUG[key] ?? DEFAULT_META;
}

function Catalogo() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState<string>("all");
  const [selected, setSelected] = useState<Product | null>(null);
  const { content } = useSiteContent("catalogo");
  const productsRef = useRef<HTMLDivElement>(null);

  const metaText = content || {
    title: "COLEÇÕES PREMIUM",
    description: "Curadoria exclusiva de itens personalizados com o mais alto padrão de acabamento e design."
  };

  useEffect(() => {
    (async () => {
      const [cRes, pRes] = await Promise.all([
        supabase.from("categories").select("*").order("sort_order"),
        supabase.from("products").select("*").eq("active", true).order("created_at", { ascending: false }),
      ]);
      if (cRes.data) setCategories(cRes.data as any);
      if (pRes.data) setProducts(pRes.data as any);
      setLoading(false);
    })();
  }, []);

  const countByCat = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      if (!p.category_id) continue;
      map.set(p.category_id, (map.get(p.category_id) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (activeCat !== "all" && p.category_id !== activeCat) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [products, activeCat, search]);

  const selectCategory = (id: string) => {
    setActiveCat(id);
    setTimeout(() => productsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const activeCategoryName = activeCat === "all" ? null : categories.find((c) => c.id === activeCat)?.name;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 md:py-24">
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 md:mb-24"
      >
        <div className="max-w-2xl">
          <h1 className="font-display text-6xl md:text-[8rem] font-black tracking-tighter leading-[0.8] text-white uppercase">
            {metaText.title.split(' ')[0]} <br /><span className="text-gradient-brand">{metaText.title.split(' ').slice(1).join(' ')}</span>
          </h1>
          <p className="text-white/40 mt-10 text-lg md:text-2xl font-medium leading-relaxed max-w-xl tracking-tight">
            {metaText.description}
          </p>
        </div>

        <div className="relative w-full md:max-w-md">
          <div className="relative group">
            <Search className="absolute left-8 top-1/2 -translate-y-1/2 size-6 text-white/30 group-focus-within:text-magenta transition-colors" />
            <Input
              placeholder="Pesquisar tesouros..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value) setTimeout(() => productsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
              }}
              className="pl-18 pr-8 h-20 rounded-3xl bg-white/[0.03] border-white/10 hover:border-white/20 focus:border-magenta/40 focus:ring-8 focus:ring-magenta/5 transition-all text-xl font-medium"
            />
          </div>
        </div>
      </motion.div>

      {/* CATEGORY CARDS */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="relative rounded-[2.5rem] overflow-hidden aspect-[4/5] md:aspect-[3/4] bg-white/[0.03] animate-pulse">
              <div className="absolute inset-x-8 bottom-8">
                <div className="h-8 w-2/3 bg-white/10 rounded-lg mb-2" />
                <div className="h-4 w-1/3 bg-white/5 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {categories.map((c, i) => {
            const meta = getMeta(c.slug);
            const count = countByCat.get(c.id) ?? 0;
            const isActive = activeCat === c.id;
            
            return (
              <motion.button
                key={c.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -12, scale: 1.02 }}
                onClick={() => selectCategory(c.id)}
                className={`group relative text-left rounded-[2.5rem] overflow-hidden aspect-[4/5] md:aspect-[3/4] transition-all duration-700 shadow-2xl border-white/5 hover:border-magenta/40 ${
                  isActive ? "ring-4 ring-magenta ring-offset-8 ring-offset-black" : ""
                }`}
              >
                {/* Background Image */}
                <div className="absolute inset-0">
                  <img 
                    src={meta.image} 
                    alt={c.name}
                    className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors duration-500" />
                </div>

                <div className="relative p-8 h-full flex flex-col justify-end">
                  <div className="overflow-hidden">
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 + i * 0.05 }}
                    >
                      <h3 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white mb-2 leading-tight">
                        {c.name}
                      </h3>
                      <p className="text-sm text-white/60 font-medium leading-relaxed mb-6 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0 line-clamp-2">
                        {meta.description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-magenta">
                          {count > 0 ? `${count} itens` : "Ver mais"}
                        </span>
                        <div className="size-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center -translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500">
                          <ChevronRight className="size-5 text-white" />
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* PRODUCTS */}
      <div ref={productsRef} className="mt-32 md:mt-48 scroll-mt-24">
        {(activeCat !== "all" || search) && (
          <div className="flex items-center justify-between mb-12 flex-wrap gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="h-px w-8 bg-magenta" />
                <span className="text-xs font-bold uppercase tracking-widest text-magenta">Explorar</span>
              </div>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-white">
                {activeCategoryName ?? "Resultados"}
              </h2>
              <p className="text-sm text-white/40 mt-3 font-medium">
                Encontramos {filtered.length} {filtered.length === 1 ? "produto único" : "produtos únicos"}
              </p>
            </div>
            
            <button
              onClick={() => {
                setActiveCat("all");
                setSearch("");
              }}
              className="px-6 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs font-bold uppercase tracking-widest text-white/60 hover:text-white hover:bg-white/[0.08] transition-all"
            >
              Limpar filtros
            </button>
          </div>
        )}

        {(activeCat !== "all" || search) && (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            <AnimatePresence mode="popLayout">
              {filtered.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="col-span-full text-center py-32 px-8 flex flex-col items-center justify-center glass rounded-[3rem] border-dashed border-white/10"
                >
                  <div className="size-24 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center mb-8">
                    <Search className="size-10 text-white/20" />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-white mb-4 uppercase tracking-tighter">Nenhum tesouro encontrado</h3>
                  <p className="max-w-md mx-auto text-white/40 text-lg font-medium leading-relaxed mb-10">
                    Nossa curadoria está sempre em movimento. Se não encontrou o que procura, podemos criar algo exclusivo para você.
                  </p>
                  <Button asChild className="rounded-full h-14 px-10 bg-white text-black hover:bg-white/90 font-bold">
                    <a href="https://wa.me/5594992187061?text=Olá, não encontrei o que procurava no catálogo e gostaria de algo personalizado.">
                      Solicitar Personalizado
                    </a>
                  </Button>
                </motion.div>
              ) : (
                filtered.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ProductCard product={p} onSelect={setSelected} />
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* TRUST BAR */}
      <div className="mt-32 md:mt-48">
        <div className="relative rounded-[2.5rem] border border-white/[0.05] p-10 md:p-16 overflow-hidden bg-[#0A0A0A]">
          <div className="absolute inset-0 bg-gradient-to-br from-magenta/5 via-transparent to-blue/5 opacity-50" />
          
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
            {[
              {
                icon: Trophy,
                title: "Exclusividade",
                desc: "Cada item é uma peça única de design.",
              },
              {
                icon: Zap,
                title: "Agilidade",
                desc: "Logística otimizada com foco em prazos.",
              },
              {
                icon: ShieldCheck,
                title: "Segurança",
                desc: "Privacidade absoluta em cada transação.",
              },
            ].map((item) => (
              <div key={item.title} className="flex flex-col gap-6 text-center md:text-left items-center md:items-start">
                <div className="size-16 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-white/80">
                  <item.icon className="size-7" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl md:text-2xl text-white mb-3 tracking-tight">{item.title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed font-medium">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ProductModal product={selected} open={!!selected} onOpenChange={(o) => !o && setSelected(null)} />
    </div>
  );
}