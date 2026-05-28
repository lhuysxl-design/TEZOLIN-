import { createFileRoute } from "@tanstack/react-router";
import { Instagram, MessageCircle, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/hooks/use-site-data";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — TEZOLIN Presentes & Personalizados" },
      { name: "description", content: "Fale com a TEZOLIN pelo WhatsApp (94) 99218-7061 ou Instagram @tezolinpresentespersonalizados." },
      { property: "og:title", content: "Contato TEZOLIN" },
      { property: "og:description", content: "Atendimento humanizado para seu pedido personalizado." },
    ],
  }),
  component: Contato,
});

function Contato() {
  const { settings } = useSiteSettings();
  
  const social = settings?.social || { instagram: "tezolinpresentes", whatsapp: "5594992187061" };
  const contact = settings?.contact || { email: "contato@tezolin.com", address: "Canaã dos Carajás, PA" };

  return (
    <div className="mx-auto max-w-7xl px-6 py-24 md:py-40">
      <div className="text-center mb-24">
        <h1 className="font-display text-5xl md:text-[8rem] font-black uppercase tracking-tighter leading-none mb-8">
          VAMOS <br /><span className="text-gradient-brand">CONECTAR</span>
        </h1>
        <p className="text-white/40 text-lg md:text-2xl font-medium max-w-2xl mx-auto tracking-tight">Estamos prontos para elevar o nível do seu próximo presente exclusivo.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <a
          href={`https://wa.me/${social.whatsapp}?text=Ol%C3%A1%2C+vim+pelo+site+da+TEZOLIN.`}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative glass-strong rounded-[3rem] p-12 transition-all duration-700 hover:-translate-y-4 hover:shadow-neon-green border-white/5 hover:border-green-500/30 overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
             <MessageCircle className="size-48 text-green" />
          </div>
          <div className="h-16 w-16 rounded-2xl bg-green-500/10 flex items-center justify-center mb-8 border border-green-500/20 group-hover:scale-110 transition-transform">
            <MessageCircle className="size-8 text-green" />
          </div>
          <h2 className="font-display text-2xl font-black uppercase tracking-tight text-white/60 mb-2">WhatsApp VIP</h2>
          <p className="text-3xl lg:text-5xl font-display font-black text-white tracking-tighter mb-4">{social.whatsapp}</p>
          <p className="text-sm text-white/40 font-bold uppercase tracking-[0.2em] mb-10">Resposta prioritária em minutos</p>
          <Button variant="whatsapp" size="xl" className="w-full h-18 rounded-2xl text-lg font-black uppercase tracking-widest shadow-neon-green">INICIAR CONVERSA</Button>
        </a>

        <a
          href={`https://instagram.com/${social.instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative glass-strong rounded-[3rem] p-12 transition-all duration-700 hover:-translate-y-4 hover:shadow-neon-magenta border-white/5 hover:border-magenta/30 overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
             <Instagram className="size-48 text-magenta" />
          </div>
          <div className="h-16 w-16 rounded-2xl bg-magenta/10 flex items-center justify-center mb-8 border border-magenta/20 group-hover:scale-110 transition-transform">
            <Instagram className="size-8 text-magenta" />
          </div>
          <h2 className="font-display text-2xl font-black uppercase tracking-tight text-white/60 mb-2">Instagram Oficial</h2>
          <p className="text-2xl lg:text-3xl font-display font-black text-white tracking-tighter mb-4 uppercase">@{social.instagram}</p>
          <p className="text-sm text-white/40 font-bold uppercase tracking-[0.2em] mb-10">Inspirações e bastidores diários</p>
          <Button variant="neon" size="xl" className="w-full h-18 rounded-2xl text-lg font-black uppercase tracking-widest shadow-neon-magenta">SEGUIR AGORA</Button>
        </a>
      </div>

      <div className="mt-8 grid sm:grid-cols-2 gap-8">
        <div className="glass rounded-[2rem] p-8 flex items-center gap-6 border-white/5 hover:bg-white/[0.05] transition-colors">
          <div className="size-12 rounded-xl bg-blue/10 flex items-center justify-center border border-blue/20">
             <Clock className="size-6 text-blue" />
          </div>
          <div>
            <h3 className="font-display font-black uppercase tracking-tight text-white/60 text-xs mb-1">Horário Premium</h3>
            <p className="text-lg font-bold text-white tracking-tight">Seg à Sex: 08h - 18h<br />Sáb: 08h - 12h</p>
          </div>
        </div>
        <div className="glass rounded-[2rem] p-8 flex items-center gap-6 border-white/5 hover:bg-white/[0.05] transition-colors">
          <div className="size-12 rounded-xl bg-yellow/10 flex items-center justify-center border border-yellow/20">
             <MapPin className="size-6 text-yellow" />
          </div>
          <div>
            <h3 className="font-display font-black uppercase tracking-tight text-white/60 text-xs mb-1">Localização</h3>
            <p className="text-lg font-bold text-white tracking-tight">{contact.address}<br />Envio para todo o Brasil</p>
          </div>
        </div>
      </div>
    </div>
  );
}
