import { createFileRoute } from "@tanstack/react-router";
import { Heart, Sparkles, Shield, Users } from "lucide-react";
import { useSiteContent } from "@/hooks/use-site-data";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre Nós — TEZOLIN Presentes & Personalizados" },
      { name: "description", content: "Conheça a história da TEZOLIN: personalizados premium, atendimento humanizado e qualidade artesanal." },
      { property: "og:title", content: "Sobre a TEZOLIN" },
      { property: "og:description", content: "Nossa missão é transformar momentos em memórias inesquecíveis." },
    ],
  }),
  component: Sobre,
});

function Sobre() {
  const { content } = useSiteContent("about");
  
  const about = content || {
    title: "NOSSA ESSÊNCIA",
    description: "A TEZOLIN nasceu do desejo de transformar momentos em memórias eternas — onde cada presente conta uma história única e exclusiva."
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-24 md:py-40">
      <div className="text-center mb-24">
        <h1 className="font-display text-5xl md:text-[8rem] font-black uppercase tracking-tighter leading-none mb-8">
          {about.title.split(' ')[0]} <br /><span className="text-gradient-brand">{about.title.split(' ').slice(1).join(' ')}</span>
        </h1>
        <p className="text-white/40 text-lg md:text-2xl font-medium max-w-3xl mx-auto leading-relaxed tracking-tight">
          {about.description}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-16 items-center">
        <div className="glass-strong rounded-[3rem] p-10 md:p-16 space-y-8 text-white/60 text-lg leading-relaxed font-medium border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
             <Heart className="size-48 text-magenta" />
          </div>
          <p className="relative z-10">
            Tudo começou com uma paixão simples: <span className="text-white">criar presentes que emocionam</span>.
            Desde o primeiro pedido, fomos guiados por um propósito claro —
            oferecer personalizados premium, com qualidade artesanal e atendimento que faz diferença.
          </p>
          <p className="relative z-10">
            Hoje a TEZOLIN é referência em presentes personalizados, com clientes de todo o Brasil.
            Trabalhamos com canecas, camisetas, quadros, almofadas e kits especiais — sempre com <span className="text-magenta">acabamento impecável</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {[
            { icon: Heart, color: "magenta", title: "Humanizado", desc: "Cada pedido é tratado como único, do início ao fim." },
            { icon: Sparkles, color: "blue", title: "Diferencial", desc: "Sua identidade gravada em peças de alto padrão." },
            { icon: Shield, color: "green", title: "Premium", desc: "Materiais selecionados para produtos que duram." },
            { icon: Users, color: "yellow", title: "Missão", desc: "Tornar cada momento especial inesquecível." },
          ].map((b) => (
            <div key={b.title} className="glass rounded-[2rem] p-8 hover:-translate-y-2 transition-all duration-500 border-white/5 hover:border-white/20 group">
              <div className={`size-14 rounded-2xl bg-white/[0.03] flex items-center justify-center mb-6 border border-white/10 group-hover:shadow-neon-${b.color} transition-all`}>
                <b.icon className={`size-7 text-${b.color}`} />
              </div>
              <h3 className="font-display font-black uppercase tracking-tight text-xl mb-3">{b.title}</h3>
              <p className="text-sm text-white/40 font-medium leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
