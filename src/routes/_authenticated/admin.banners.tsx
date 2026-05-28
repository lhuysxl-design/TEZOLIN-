import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Upload, ImageIcon, Save, Layout, Plus, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";

export const Route = createFileRoute("/_authenticated/admin/banners")({
  component: AdminBanners,
});

type Banner = { 
  id: string; 
  key: string; 
  title: string | null; 
  subtitle: string | null; 
  image_url: string | null; 
  cta_label: string | null; 
  cta_link: string | null; 
  active: boolean 
};

function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("banners").select("*").order("key");
    if (error) toast.error(error.message);
    setBanners((data as any) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (b: Banner) => {
    const payload = { ...b };
    const id = payload.id;
    // @ts-ignore
    delete payload.id;
    // @ts-ignore
    delete payload.updated_at;

    const { error } = await supabase.from("banners").update(payload).eq("id", id);
    if (error) {
      if (error.code === "42501") return toast.error("Permissão negada ao salvar banner.");
      return toast.error("Erro ao salvar: " + error.message);
    }
    toast.success("Alterações no banner salvas com sucesso!");
    load();
  };


  const addNew = async () => {
    const key = prompt("Informe uma chave para o banner (ex: promo-natal, banner-topo):");
    if (!key) return;
    const { error } = await supabase.from("banners").insert({ 
      key: slugify(key), 
      active: true,
      title: "Novo Banner"
    });
    if (error) return toast.error(error.message);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Remover este banner?")) return;
    await supabase.from("banners").delete().eq("id", id);
    load();
  };

  function slugify(s: string) {
    return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Banners & Conteúdo</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie as imagens e textos em destaque no site.</p>
        </div>
        <Button variant="outlineNeon" onClick={addNew} className="rounded-xl gap-2">
          <Plus className="size-4" /> Adicionar Banner
        </Button>
      </div>

      <div className="grid gap-8">
        {loading ? (
          <div className="py-20 text-center text-muted-foreground animate-pulse">Carregando banners...</div>
        ) : banners.length > 0 ? (
          banners.map((b) => (
            <div key={b.id} className="glass-strong rounded-[2.5rem] p-8 border-white/5 space-y-6 group">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <Layout className="size-5 text-magenta" />
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-magenta">{b.key}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Status</span>
                    <Switch 
                      checked={b.active} 
                      onCheckedChange={(v) => setBanners(prev => prev.map(x => x.id === b.id ? { ...x, active: v } : x))} 
                    />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => remove(b.id)} className="size-8 rounded-lg text-destructive opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="grid lg:grid-cols-[320px_1fr] gap-8">
                <div className="space-y-4">
                  <ImageUpload 
                    bucket="banners"
                    currentUrl={b.image_url || undefined}
                    onUploadComplete={(url) => setBanners(prev => prev.map(x => x.id === b.id ? { ...x, image_url: url } : x))}
                    label="Imagem do Banner"
                  />
                  <p className="text-[10px] text-muted-foreground text-center">Recomendado: 1920x1080px (PNG/JPG)</p>
                </div>

                <div className="space-y-4">
                  <div className="grid sm:grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label>Título Principal</Label>
                      <Input 
                        value={b.title || ""} 
                        onChange={(e) => setBanners(s => s.map(x => x.id === b.id ? { ...x, title: e.target.value } : x))} 
                        className="bg-white/5 h-12 rounded-xl"
                        placeholder="Ex: Coleção de Verão"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Subtítulo / Descrição</Label>
                      <Textarea 
                        value={b.subtitle || ""} 
                        onChange={(e) => setBanners(s => s.map(x => x.id === b.id ? { ...x, subtitle: e.target.value } : x))} 
                        className="bg-white/5 min-h-[80px] rounded-xl"
                        placeholder="Ex: Aproveite nossos descontos..."
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Texto do Botão (CTA)</Label>
                      <Input 
                        value={b.cta_label || ""} 
                        onChange={(e) => setBanners(s => s.map(x => x.id === b.id ? { ...x, cta_label: e.target.value } : x))} 
                        className="bg-white/5 rounded-xl"
                        placeholder="Ex: Ver agora"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Link do Botão</Label>
                      <Input 
                        value={b.cta_link || ""} 
                        onChange={(e) => setBanners(s => s.map(x => x.id === b.id ? { ...x, cta_link: e.target.value } : x))} 
                        className="bg-white/5 rounded-xl"
                        placeholder="Ex: /catalogo"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <Button variant="neon" size="lg" onClick={() => save(b)} className="rounded-xl px-10 gap-2 h-12 shadow-lg shadow-magenta/10">
                      <Save className="size-4" /> Salvar Alterações
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-24 text-center glass rounded-[3rem] border-dashed border-white/10">
             Nenhum banner configurado.
          </div>
        )}
      </div>
    </div>
  );
}