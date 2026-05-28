import { Link } from "@tanstack/react-router";
import { Instagram, MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-site-data";

const DEFAULT_LOGO = "https://fkhfvtdcpilpdgnzgrlm.supabase.co/storage/v1/object/public/branding/tezolin-logo.png";

export function Footer() {
  const { settings } = useSiteSettings();
  const logo = settings?.branding?.logo_url || DEFAULT_LOGO;
  const social = settings?.social || { instagram: "tezolinpresentes", whatsapp: "5594992187061" };
  const contact = settings?.contact || { email: "contato@tezolin.com", address: "Canaã dos Carajás, PA" };

  return (
    <footer className="mt-40 border-t border-white/5 pb-20 pt-32 px-6 bg-black/40 backdrop-blur-md relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-magenta/5 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="mx-auto max-w-7xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 md:gap-12">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-4 mb-8 group">
              <img src={logo} alt="TEZOLIN" className="h-10 w-10 rounded-full object-cover border border-white/10 group-hover:scale-110 transition-transform duration-500" />
              <span className="font-display text-2xl font-black tracking-tighter text-white uppercase group-hover:text-magenta transition-colors">TEZOLIN</span>
            </Link>
            <p className="text-base text-white/40 leading-relaxed font-medium">
              A marca que define o novo padrão em <span className="text-white">personalizados de luxo</span>. Tecnologia e exclusividade em cada detalhe.
            </p>
            <div className="mt-8 flex items-center gap-4">
               <a href={`https://instagram.com/${social.instagram}`} target="_blank" rel="noopener noreferrer" className="size-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-magenta hover:text-white transition-all">
                  <Instagram className="size-5" />
               </a>
               <a href={`https://wa.me/${social.whatsapp}`} target="_blank" rel="noopener noreferrer" className="size-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-green-500 hover:text-white transition-all">
                  <MessageCircle className="size-5" />
               </a>
            </div>
          </div>
          
          <div>
            <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-white/30 mb-8">NAVEGAÇÃO</h4>
            <ul className="space-y-4 text-sm font-bold uppercase tracking-widest text-white/50">
              <li><Link to="/" className="hover:text-magenta transition-all">Início</Link></li>
              <li><Link to="/catalogo" className="hover:text-magenta transition-all">Catálogo</Link></li>
              <li><Link to="/sobre" className="hover:text-magenta transition-all">Sobre</Link></li>
              <li><Link to="/contato" className="hover:text-magenta transition-all">Contato</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-white/30 mb-8">SUPORTE</h4>
            <ul className="space-y-4 text-sm font-bold uppercase tracking-widest text-white/50">
              <li><Link to="/faq" className="hover:text-magenta transition-all">Dúvidas Frequentes</Link></li>
              <li><a href={`https://wa.me/${social.whatsapp}`} className="hover:text-magenta transition-all">Orçamentos</a></li>
              <li><a href={`https://instagram.com/${social.instagram}`} className="hover:text-magenta transition-all">Instagram</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-white/30 mb-8">CONTATO</h4>
            <p className="text-sm text-white/50 leading-relaxed font-bold uppercase tracking-widest">
              {contact.address}<br />
              Brasil
            </p>
            <div className="mt-8 pt-8 border-t border-white/5">
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-white/20">
                © {new Date().getFullYear()} TEZOLIN · PREMIUM
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
