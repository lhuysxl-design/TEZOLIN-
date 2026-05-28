import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, Upload, Search, X, Edit, ExternalLink, Image as ImageIcon } from "lucide-react";
import { ImageUpload } from "@/components/ImageUpload";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/produtos")({
  component: AdminProdutos,
});

type Category = { id: string; name: string };
type Product = {
  id: string; 
  name: string; 
  slug: string; 
  description: string | null;
  price: number | null; 
  category_id: string | null;
  images: string[]; 
  colors: string[]; 
  sizes: string[]; 
  models: string[];
  is_featured: boolean; 
  is_promo: boolean; 
  is_bestseller: boolean; 
  active: boolean;
  created_at: string;
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function AdminProdutos() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [c, p] = await Promise.all([
      supabase.from("categories").select("id,name").order("sort_order"),
      supabase.from("products").select("*").order("created_at", { ascending: false }),
    ]);
    
    if (c.error) toast.error("Erro ao carregar categorias: " + c.error.message);
    if (p.error) toast.error("Erro ao carregar produtos: " + p.error.message);

    setCategories((c.data as any) || []);
    const prodData = (p.data as any) || [];
    setProducts(prodData);
    setFilteredProducts(prodData);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredProducts(filtered);
  }, [searchTerm, products]);

  const newProduct = () => setEditing({ 
    name: "", 
    description: "", 
    price: 0, 
    images: [], 
    colors: [], 
    sizes: [], 
    models: [], 
    is_featured: false, 
    is_promo: false, 
    is_bestseller: false, 
    active: true 
  });

  const save = async () => {
    if (!editing?.name) return toast.error("Nome obrigatório");
    
    const isEditing = !!editing.id;
    const payload: any = { 
      ...editing, 
      slug: editing.slug || (slugify(editing.name) + "-" + Date.now().toString(36))
    };
    
    // Clean payload for Supabase
    const id = payload.id;
    delete payload.id;
    delete payload.created_at;
    delete payload.updated_at;

    const { error } = isEditing
      ? await supabase.from("products").update(payload).eq("id", id)
      : await supabase.from("products").insert(payload);

    if (error) {
      console.error("Erro completo do Supabase ao salvar produto:", error);
      if (error.code === "42501") {
        return toast.error("Permissão negada (RLS) ao salvar produto. Verifique se seu usuário tem a role 'admin'.");
      }
      return toast.error("Erro ao salvar: " + (error.message || "Erro desconhecido"));
    }
    
    toast.success(isEditing ? "Produto atualizado com sucesso!" : "Produto salvo com sucesso!");
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este produto permanentemente?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Produto removido");
    load();
  };


  const arrField = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Produtos</h1>
          <p className="text-sm text-muted-foreground">Gerencie o catálogo de produtos da sua loja.</p>
        </div>
        <Button variant="neon" size="lg" onClick={newProduct} className="rounded-2xl gap-2 h-12">
          <Plus className="size-5" /> Novo Produto
        </Button>
      </div>

      <div className="relative group max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-magenta transition-colors" />
        <Input 
          placeholder="Buscar produtos..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-white/5 border-white/10 h-12 pl-12 rounded-2xl focus:ring-magenta/20"
        />
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="grid gap-3">
        {loading ? (
          <div className="py-20 text-center text-muted-foreground animate-pulse">Carregando catálogo...</div>
        ) : filteredProducts.length > 0 ? (
          filteredProducts.map((p) => (
            <div key={p.id} className="glass rounded-[1.5rem] p-4 flex items-center gap-4 group hover:border-white/20 transition-all">
              <div className="h-16 w-16 rounded-xl overflow-hidden bg-white/5 flex-shrink-0">
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt="" className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground/30">
                    <ImageIcon className="size-6" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <div className="font-bold truncate text-lg">{p.name}</div>
                  {!p.active && <span className="bg-white/5 text-[10px] uppercase px-2 py-0.5 rounded-full text-muted-foreground">Inativo</span>}
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
                  <span className="text-magenta font-semibold">{p.price ? `R$ ${p.price.toFixed(2)}` : "Sob orçamento"}</span>
                  <span className="opacity-30">•</span>
                  <span className="truncate">{categories.find(c => c.id === p.category_id)?.name || "Sem categoria"}</span>
                </div>
                <div className="flex gap-1.5 mt-2">
                  {p.is_featured && <div className="size-2 rounded-full bg-amber-400" title="Destaque" />}
                  {p.is_promo && <div className="size-2 rounded-full bg-magenta" title="Promoção" />}
                  {p.is_bestseller && <div className="size-2 rounded-full bg-blue-400" title="Mais vendido" />}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="icon" variant="outlineNeon" onClick={() => setEditing(p)} className="rounded-xl size-10">
                  <Edit className="size-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => remove(p.id)} className="rounded-xl size-10 text-destructive hover:bg-destructive/10">
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center glass rounded-[2.5rem] border-dashed border-white/10">
            <div className="size-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
              <Search className="size-8 text-muted-foreground/30" />
            </div>
            <p className="text-muted-foreground">Nenhum produto encontrado.</p>
            <Button variant="link" onClick={() => {setSearchTerm(""); newProduct();}} className="text-magenta mt-2">
              Limpar busca ou adicionar novo
            </Button>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto animate-in fade-in duration-300">
          <div className="glass-strong rounded-[2.5rem] p-8 w-full max-w-3xl my-8 space-y-6 shadow-2xl border-white/10 relative">
            <button 
              onClick={() => setEditing(null)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 text-muted-foreground transition-colors"
            >
              <X className="size-6" />
            </button>

            <div>
              <h2 className="font-display text-2xl font-bold">{editing.id ? "Editar" : "Novo"} Produto</h2>
              <p className="text-sm text-muted-foreground">Preencha as informações para atualizar o catálogo.</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Nome do Produto</Label>
                <Input 
                  value={editing.name || ""} 
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })} 
                  className="bg-white/5 h-12 rounded-xl"
                  placeholder="Ex: Caneca Personalizada"
                />
              </div>
              <div className="space-y-2">
                <Label>Preço (R$)</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  value={editing.price || ""} 
                  onChange={(e) => setEditing({ ...editing, price: parseFloat(e.target.value) || 0 })} 
                  className="bg-white/5 h-12 rounded-xl"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Categoria</Label>
              <select 
                value={editing.category_id || ""} 
                onChange={(e) => setEditing({ ...editing, category_id: e.target.value || null })} 
                className="w-full h-12 rounded-xl bg-white/5 border border-white/10 px-4 text-sm focus:ring-2 ring-magenta/20 transition-all outline-none"
              >
                <option value="" className="bg-[#1a1a1a]">Sem categoria</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#1a1a1a]">{c.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea 
                value={editing.description || ""} 
                onChange={(e) => setEditing({ ...editing, description: e.target.value })} 
                className="bg-white/5 min-h-[120px] rounded-xl py-4"
                placeholder="Conte detalhes sobre o produto..."
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider opacity-60">Cores (separadas por vírgula)</Label>
                <Input 
                  value={(editing.colors || []).join(", ")} 
                  onChange={(e) => setEditing({ ...editing, colors: arrField(e.target.value) })} 
                  className="bg-white/5 h-10 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider opacity-60">Tamanhos</Label>
                <Input 
                  value={(editing.sizes || []).join(", ")} 
                  onChange={(e) => setEditing({ ...editing, sizes: arrField(e.target.value) })} 
                  className="bg-white/5 h-10 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider opacity-60">Modelos</Label>
                <Input 
                  value={(editing.models || []).join(", ")} 
                  onChange={(e) => setEditing({ ...editing, models: arrField(e.target.value) })} 
                  className="bg-white/5 h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Imagens do Produto</Label>
              <div className="flex flex-wrap gap-4 mt-2">
                {(editing.images || []).map((url, i) => (
                  <div key={i} className="relative group size-24 rounded-2xl overflow-hidden shadow-xl border border-white/5">
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    <button 
                      onClick={() => setEditing({ ...editing, images: (editing.images || []).filter((_, k) => k !== i) })} 
                      className="absolute top-1 right-1 bg-destructive text-white rounded-full h-6 w-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
              <ImageUpload 
                bucket="products"
                onUploadComplete={(url) => setEditing({ ...editing, images: [...(editing.images || []), url] })}
                label="Adicionar Imagem"
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 p-6 bg-white/5 rounded-3xl border border-white/5">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-[0.2em] font-bold">Destaque</Label>
                <div className="flex items-center"><Switch checked={!!editing.is_featured} onCheckedChange={(v) => setEditing({ ...editing, is_featured: v })} /></div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-[0.2em] font-bold">Promoção</Label>
                <div className="flex items-center"><Switch checked={!!editing.is_promo} onCheckedChange={(v) => setEditing({ ...editing, is_promo: v })} /></div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-[0.2em] font-bold">Best Seller</Label>
                <div className="flex items-center"><Switch checked={!!editing.is_bestseller} onCheckedChange={(v) => setEditing({ ...editing, is_bestseller: v })} /></div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase tracking-[0.2em] font-bold">Ativo</Label>
                <div className="flex items-center"><Switch checked={editing.active !== false} onCheckedChange={(v) => setEditing({ ...editing, active: v })} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
              <Button variant="ghost" size="lg" onClick={() => setEditing(null)} className="rounded-xl h-12">
                Descartar
              </Button>
              <Button variant="neon" size="lg" onClick={save} className="rounded-xl h-12 px-10">
                Salvar Produto
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}