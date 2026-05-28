import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle, Sparkles, Heart, Shield, Truck, Instagram, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomerReviews } from "@/components/Reviews";
import { useSiteSettings, useSiteContent } from "@/hooks/use-site-data";

const DEFAULT_LOGO = "https://fkhfvtdcpilpdgnzgrlm.supabase.co/storage/v1/object/public/branding/tezolin-logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TEZOLIN — Personalizados Premium" },
      { name: "description", content: "Presentes e personalizados de alto padrão. Experiência premium em cada detalhe." },
    ],
  }),
  component: Home,
});

function Home() {
  const navigate = useNavigate();
  const { settings } = useSiteSettings();
  const { content } = useSiteContent("home");
  const logo = settings?.branding?.logo_url || DEFAULT_LOGO;
  
  const goToCatalogo = () => {
    navigate({ to: "/catalogo" });
  };

  const hero = content?.hero || {
    title: "ESTILO",
    subtitle: "ABSURDO.",
    description: "A marca que define o novo padrão em personalizados de luxo. Tecnologia, exclusividade e alma em cada detalhe."
  };

  return (
    <div className="relative bg-background text-white selection:bg-magenta/30 overflow-x-hidden">
      {/* NOISE OVERLAY */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[9999] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* HERO SECTION - ULTRA PREMIUM */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-32 overflow-hidden px-6">
        {/* Background Decorative Elements */}
        <div className="absolute inset-0 bg-hero opacity-30 pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-magenta/10 blur-[150px] rounded-full animate-pulse-glow pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue/10 blur-[150px] rounded-full animate-spin-slow pointer-events-none" />
        
        {/* Animated Grid Background */}
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />

        <div className="relative z-10 max-w-6xl w-full text-center">
          {/* LOGO DESTAQUE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className="mb-12 relative mx-auto"
          >
            <motion.div 
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative inline-block"
            >
              <div className="absolute inset-0 rounded-full bg-magenta/20 blur-[80px] animate-pulse pointer-events-none" />
              <div className="relative w-48 h-48 md:w-64 md:h-64 mx-auto rounded-full p-[2px] bg-gradient-to-br from-white/40 via-white/5 to-white/20 shadow-neon-magenta overflow-hidden backdrop-blur-sm">
                <div className="w-full h-full rounded-full overflow-hidden bg-black flex items-center justify-center">
                  <img
                    src={logo}
                    alt="TEZOLIN Logo"
                    className="w-full h-full object-cover scale-110"
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* HEADLINE */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <h1 className="font-display text-6xl md:text-[9.5rem] font-black tracking-tighter leading-[0.85] mb-8">
              {hero.title} <br />
              <span className="text-gradient-brand italic">{hero.subtitle}</span>
            </h1>
            <p className="text-lg md:text-2xl text-white/60 max-w-2xl mx-auto leading-relaxed mb-12 font-medium tracking-tight">
              {hero.description}
            </p>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <Button 
              onClick={goToCatalogo} 
              className="h-18 px-12 rounded-full bg-white text-black hover:bg-white/90 text-lg font-black transition-all shadow-[0_0_40px_rgba(255,255,255,0.15)] w-full sm:w-auto active:scale-95"
            >
              EXPLORAR CATÁLOGO <ArrowRight className="ml-2 size-6" />
            </Button>
            <Button 
              asChild 
              variant="outline"
              className="h-18 px-12 rounded-full border-white/10 hover:bg-white/5 text-lg font-bold transition-all w-full sm:w-auto backdrop-blur-md active:scale-95"
            >
              <a
                href="https://wa.me/5594992187061?text=Olá, quero fazer um orçamento personalizado."
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="mr-2 size-6 text-magenta" /> ATENDIMENTO VIP
              </a>
            </Button>
          </motion.div>
        </div>

        {/* Floating elements */}
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 right-[10%] hidden lg:block"
        >
          <div className="glass p-4 rounded-2xl rotate-12 shadow-elegant">
             <Sparkles className="size-8 text-yellow" />
          </div>
        </motion.div>
        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 left-[10%] hidden lg:block"
        >
          <div className="glass p-4 rounded-2xl -rotate-12 shadow-neon-blue">
             <Zap className="size-8 text-blue" />
          </div>
        </motion.div>
      </section>

      {/* DIFERENCIAIS - PREMIUM GRID */}
      <section className="py-32 relative px-6 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(233,69,96,0.03),transparent_70%)] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {[
              { 
                icon: Sparkles, 
                title: "QUALIDADE ABSOLUTA", 
                desc: "Cada peça passa por um rigoroso controle de qualidade premium antes de chegar até você.",
                color: "magenta" 
              },
              { 
                icon: Shield, 
                title: "TECNOLOGIA DE PONTA", 
                desc: "Equipamentos de última geração para garantir a maior fidelidade e durabilidade do mercado.",
                color: "blue" 
              },
              { 
                icon: Heart, 
                title: "ATENDIMENTO VIP", 
                desc: "Uma equipe dedicada para entender sua necessidade e transformar sua ideia em realidade.",
                color: "green" 
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.8 }}
                className="group relative p-10 rounded-[2.5rem] glass hover:bg-white/[0.05] transition-all duration-500 border-white/5 hover:border-white/10"
              >
                <div className={`size-16 rounded-2xl bg-white/[0.03] flex items-center justify-center mb-8 border border-white/10 group-hover:scale-110 group-hover:shadow-neon-${item.color} transition-all duration-500`}>
                  <item.icon className={`size-8 text-white group-hover:text-${item.color}`} />
                </div>
                <h3 className="text-2xl font-black mb-4 tracking-tight uppercase">{item.title}</h3>
                <p className="text-white/40 leading-relaxed text-base font-medium">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIAS EM DESTAQUE - DESIGN REFINADO */}
      <section className="py-32 px-6 bg-white/[0.02] border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">Categorias <span className="text-white/30 italic">Selecionadas</span></h2>
              <p className="text-white/40 text-lg">Curadoria exclusiva dos nossos itens mais desejados para você presentear com sofisticação.</p>
            </div>
            <Link to="/catalogo" className="flex items-center gap-2 group text-sm font-bold uppercase tracking-widest border-b border-white/10 pb-1 hover:border-magenta transition-colors">
              Ver Coleção Completa <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: "Canecas", image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop", count: "80+ Itens" },
              { name: "Camisetas", image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop", count: "45+ Itens" },
              { name: "Decoração", image: "https://images.unsplash.com/photo-1513519247484-246d884cc99d?q=80&w=800&auto=format&fit=crop", count: "30+ Itens" },
              { name: "Presentes", image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=800&auto=format&fit=crop", count: "15+ Itens" },
            ].map((cat, i) => (
              <Link 
                key={i} 
                to="/catalogo" 
                className="group relative aspect-[4/5] rounded-3xl overflow-hidden bg-white/5"
              >
                <img 
                  src={cat.image} 
                  alt={cat.name}
                  className="w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-8">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-magenta mb-2">{cat.count}</p>
                  <h3 className="text-2xl font-bold tracking-tight">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS - APENAS SE HOUVEREM REAIS */}
      <div className="bg-black/40 backdrop-blur-md">
        <CustomerReviews />
      </div>

      {/* INSTAGRAM GRID - ULTRA PREMIUM */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
            <div className="text-center md:text-left">
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-4">No nosso <span className="text-magenta">Feed</span></h2>
              <p className="text-white/40 text-lg font-medium">Siga @tezolinpresentes e acompanhe nossas criações diárias.</p>
            </div>
            <Button asChild variant="outline" className="rounded-full h-14 px-8 border-white/10 hover:bg-magenta hover:text-white hover:border-magenta transition-all uppercase font-black tracking-widest text-xs">
              <a href="https://instagram.com/tezolinpresentespersonalizados" target="_blank" rel="noopener noreferrer">
                Seguir no Instagram
              </a>
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1513519247484-246d884cc99d?q=80&w=800&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=800&auto=format&fit=crop"
            ].map((img, i) => (
              <motion.a
                key={i}
                href="https://instagram.com/tezolinpresentespersonalizados"
                target="_blank"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative aspect-square rounded-3xl overflow-hidden bg-white/5 border border-white/5"
              >
                <img src={img} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" alt="Instagram" />
                <div className="absolute inset-0 bg-magenta/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <Instagram className="size-10 text-white" />
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA - MINIMALISTA */}
      <section className="py-40 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-5xl md:text-8xl font-bold tracking-tighter mb-10 leading-[0.9]">Crie algo <br /> <span className="text-white/30">Inesquecível.</span></h2>
            <p className="text-white/40 text-lg md:text-xl max-w-xl mx-auto mb-12">
              Estamos prontos para transformar sua ideia em um presente memorável. Comece seu projeto exclusivo agora.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild className="h-16 px-12 rounded-full bg-magenta text-white hover:bg-magenta/90 text-base font-bold transition-all w-full sm:w-auto">
                <a
                  href="https://wa.me/5594992187061?text=Olá, quero fazer um orçamento personalizado."
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Iniciar Orçamento
                </a>
              </Button>
              <a 
                href="https://instagram.com/tezolinpresentespersonalizados" 
                target="_blank" 
                rel="noopener noreferrer"
                className="h-16 px-12 rounded-full border border-white/10 hover:bg-white/5 text-white flex items-center justify-center font-bold transition-all w-full sm:w-auto"
              >
                <Instagram className="mr-2 size-5" /> @tezolinpresentes
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
