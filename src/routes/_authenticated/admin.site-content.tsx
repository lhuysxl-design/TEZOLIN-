import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Save, Home, Info, Sparkles, Zap } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/site-content")({
  component: AdminSiteContent,
});

function AdminSiteContent() {
  const [content, setContent] = useState<any>({
    home: {
      hero: { title: "ESTILO", subtitle: "ABSURDO.", description: "A marca que define o novo padrão em personalizados de luxo." }
    },
    about: {
      title: "NOSSA ESSÊNCIA",
      description: "A TEZOLIN nasceu do desejo de transformar momentos em memórias eternas."
    },
    reviews: {
      title: "Voz de quem Confia",
      description: "Experiências reais de clientes que escolheram transformar seus momentos conosco."
    },
    catalogo: {
      title: "COLEÇÕES PREMIUM",
      description: "Curadoria exclusiva de itens personalizados com o mais alto padrão de acabamento e design."
    }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchContent() {
      const { data, error } = await supabase.from("site_content" as any).select("*");
      if (!error && data) {
        const c: any = { ...content };
        data.forEach((row: any) => {
          c[row.section] = row.content;
        });
        setContent(c);
      }
      setLoading(false);
    }
    fetchContent();
  }, []);

  const handleSave = async (section: string) => {
    setSaving(true);
    const { error } = await supabase.from("site_content" as any).upsert({
      section,
      content: content[section],
    }, { onConflict: "section" });
    setSaving(false);
    if (error) toast.error("Erro ao salvar: " + error.message);
    else toast.success("Conteúdo de " + section + " atualizado!");
  };

  if (loading) return <div className="p-20 text-center animate-pulse">Carregando conteúdo...</div>;

  return (
    <div className="space-y-12 max-w-5xl animate-in fade-in duration-700 pb-20">
      <div>
        <h1 className="font-display text-5xl font-black uppercase tracking-tighter">Editor de <span className="text-magenta">Conteúdo</span></h1>
        <p className="text-white/40 mt-2 text-lg font-medium">Altere os textos de todas as páginas do site.</p>
      </div>

      {/* HOME CONTENT */}
      <div className="glass-strong rounded-[2.5rem] p-10 border-white/5 space-y-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="size-12 rounded-2xl bg-magenta/10 flex items-center justify-center border border-magenta/20">
            <Home className="size-6 text-magenta" />
          </div>
          <h2 className="font-display text-2xl font-black uppercase tracking-tight">Página Inicial (Hero)</h2>
        </div>

        <div className="grid gap-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest text-white/40">Título Principal</Label>
              <Input 
                value={content.home.hero.title} 
                onChange={e => setContent((p: any) => ({ ...p, home: { ...p.home, hero: { ...p.home.hero, title: e.target.value } } }))}
                className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6 font-bold"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest text-white/40">Subtítulo (Destaque)</Label>
              <Input 
                value={content.home.hero.subtitle} 
                onChange={e => setContent((p: any) => ({ ...p, home: { ...p.home, hero: { ...p.home.hero, subtitle: e.target.value } } }))}
                className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6 font-bold text-magenta"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-white/40">Descrição da Hero</Label>
            <Textarea 
              value={content.home.hero.description} 
              onChange={e => setContent((p: any) => ({ ...p, home: { ...p.home, hero: { ...p.home.hero, description: e.target.value } } }))}
              className="min-h-[100px] bg-white/[0.03] border-white/10 rounded-2xl p-6"
            />
          </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex justify-end">
          <Button variant="neon" size="lg" className="rounded-2xl px-10" onClick={() => handleSave('home')} disabled={saving}>
             <Save className="size-5 mr-3" /> Atualizar Home
          </Button>
        </div>
      </div>

      {/* CATALOGO CONTENT */}
      <div className="glass-strong rounded-[2.5rem] p-10 border-white/5 space-y-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="size-12 rounded-2xl bg-blue/10 flex items-center justify-center border border-blue/20">
            <Zap className="size-6 text-blue" />
          </div>
          <h2 className="font-display text-2xl font-black uppercase tracking-tight">Página de Catálogo</h2>
        </div>

        <div className="grid gap-6">
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-white/40">Título do Catálogo</Label>
            <Input 
              value={content.catalogo.title} 
              onChange={e => setContent((p: any) => ({ ...p, catalogo: { ...p.catalogo, title: e.target.value } }))}
              className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6 font-bold"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-white/40">Descrição do Catálogo</Label>
            <Textarea 
              value={content.catalogo.description} 
              onChange={e => setContent((p: any) => ({ ...p, catalogo: { ...p.catalogo, description: e.target.value } }))}
              className="min-h-[100px] bg-white/[0.03] border-white/10 rounded-2xl p-6"
            />
          </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex justify-end">
          <Button variant="neon" size="lg" className="rounded-2xl px-10" onClick={() => handleSave('catalogo')} disabled={saving}>
             <Save className="size-5 mr-3" /> Atualizar Catálogo
          </Button>
        </div>
      </div>

      {/* ABOUT CONTENT */}
      <div className="glass-strong rounded-[2.5rem] p-10 border-white/5 space-y-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="size-12 rounded-2xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
            <Info className="size-6 text-green-500" />
          </div>
          <h2 className="font-display text-2xl font-black uppercase tracking-tight">Página Sobre Nós</h2>
        </div>

        <div className="grid gap-6">
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-white/40">Título da Página</Label>
            <Input 
              value={content.about.title} 
              onChange={e => setContent((p: any) => ({ ...p, about: { ...p.about, title: e.target.value } }))}
              className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6 font-bold"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-white/40">Texto da História</Label>
            <Textarea 
              value={content.about.description} 
              onChange={e => setContent((p: any) => ({ ...p, about: { ...p.about, description: e.target.value } }))}
              className="min-h-[150px] bg-white/[0.03] border-white/10 rounded-2xl p-6"
            />
          </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex justify-end">
          <Button variant="neon" size="lg" className="rounded-2xl px-10" onClick={() => handleSave('about')} disabled={saving}>
             <Save className="size-5 mr-3" /> Atualizar Sobre
          </Button>
        </div>
      </div>

      {/* REVIEWS CONTENT */}
      <div className="glass-strong rounded-[2.5rem] p-10 border-white/5 space-y-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="size-12 rounded-2xl bg-yellow/10 flex items-center justify-center border border-yellow/20">
            <Sparkles className="size-6 text-yellow" />
          </div>
          <h2 className="font-display text-2xl font-black uppercase tracking-tight">Seção de Avaliações</h2>
        </div>

        <div className="grid gap-6">
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-white/40">Título da Seção</Label>
            <Input 
              value={content.reviews.title} 
              onChange={e => setContent((p: any) => ({ ...p, reviews: { ...p.reviews, title: e.target.value } }))}
              className="h-14 bg-white/[0.03] border-white/10 rounded-xl px-6 font-bold"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-white/40">Descrição da Seção</Label>
            <Textarea 
              value={content.reviews.description} 
              onChange={e => setContent((p: any) => ({ ...p, reviews: { ...p.reviews, description: e.target.value } }))}
              className="min-h-[100px] bg-white/[0.03] border-white/10 rounded-2xl p-6"
            />
          </div>
        </div>

        <div className="pt-6 border-t border-white/5 flex justify-end">
          <Button variant="neon" size="lg" className="rounded-2xl px-10" onClick={() => handleSave('reviews')} disabled={saving}>
             <Save className="size-5 mr-3" /> Atualizar Depoimentos
          </Button>
        </div>
      </div>
    </div>
  );
}
