import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Edit2, Check, X, GripVertical } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/categorias")({
  component: AdminCats,
});

type Cat = { id: string; name: string; slug: string; sort_order: number };

function AdminCats() {
  const [cats, setCats] = useState<Cat[]>([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("categories").select("*").order("sort_order");
    if (error) toast.error(error.message);
    setCats((data as any) || []);
    setLoading(false);
  };
  
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!name.trim()) return;
    const slug = name.toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");
    const { error } = await supabase.from("categories").insert({ 
      name: name.trim(), 
      slug, 
      sort_order: cats.length 
    });
    
    if (error) {
      if (error.code === "42501") return toast.error("Permissão negada ao adicionar categoria.");
      return toast.error("Erro ao salvar categoria: " + error.message);
    }
    toast.success("Categoria salva com sucesso!");
    setName("");
    load();
  };

  const update = async (id: string) => {
    if (!editName.trim()) return;
    const { error } = await supabase.from("categories").update({ name: editName.trim() }).eq("id", id);
    if (error) {
      if (error.code === "42501") return toast.error("Permissão negada ao atualizar categoria.");
      return toast.error("Erro ao atualizar: " + error.message);
    }
    toast.success("Categoria atualizada com sucesso!");
    setEditingId(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Remover esta categoria? Isso pode afetar os produtos vinculados.")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removida");
    load();
  };

  const startEdit = (c: Cat) => {
    setEditingId(c.id);
    setEditName(c.name);
  };

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Categorias</h1>
        <p className="text-sm text-muted-foreground mt-1">Organize seus produtos em grupos.</p>
      </div>

      <div className="glass-strong rounded-[2rem] p-6 border-white/5 space-y-4">
        <label className="text-xs uppercase tracking-widest font-bold text-muted-foreground ml-1">Adicionar Nova Categoria</label>
        <div className="flex gap-3">
          <Input 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="Ex: Canecas de Porcelana" 
            className="bg-white/5 h-12 rounded-xl focus:ring-magenta/20 border-white/10"
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <Button variant="neon" onClick={add} className="h-12 rounded-xl px-6 gap-2">
            <Plus className="size-4" /> Adicionar
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="py-10 text-center text-muted-foreground animate-pulse">Carregando categorias...</div>
        ) : cats.length > 0 ? (
          cats.map((c) => (
            <div key={c.id} className="glass rounded-2xl p-4 flex items-center justify-between group hover:border-white/20 transition-all">
              <div className="flex items-center gap-4 flex-1">
                <GripVertical className="size-4 text-muted-foreground/30" />
                {editingId === c.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <Input 
                      value={editName} 
                      onChange={(e) => setEditName(e.target.value)}
                      className="bg-white/10 h-10 rounded-lg border-magenta/30"
                      autoFocus
                    />
                    <Button size="icon" variant="neon" onClick={() => update(c.id)} className="size-8 rounded-lg">
                      <Check className="size-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => setEditingId(null)} className="size-8 rounded-lg">
                      <X className="size-4" />
                    </Button>
                  </div>
                ) : (
                  <span className="font-medium text-lg">{c.name}</span>
                )}
              </div>
              
              {!editingId && (
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="outlineNeon" onClick={() => startEdit(c)} className="size-9 rounded-xl">
                    <Edit2 className="size-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(c.id)} className="size-9 rounded-xl text-destructive hover:bg-destructive/10">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-20 text-muted-foreground glass rounded-[2.5rem] border-dashed border-white/10">
            Nenhuma categoria criada ainda.
          </div>
        )}
      </div>
    </div>
  );
}