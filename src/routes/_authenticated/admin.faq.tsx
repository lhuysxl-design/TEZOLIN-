import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, X, Edit, GripVertical, HelpCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/faq")({
  component: AdminFAQ,
});

type FAQItem = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
};

function AdminFAQ() {
  const [items, setItems] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<FAQItem> | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("faq")
      .select("id, question, answer, sort_order")
      .order("sort_order", { ascending: true });
    
    if (error) {
      toast.error("Erro ao carregar FAQ: " + error.message);
    } else {
      const formattedData = (data || []).map(item => ({
        ...item,
        sort_order: item.sort_order ?? 0
      }));
      setItems(formattedData);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing?.question || !editing?.answer) return toast.error("Pergunta e resposta são obrigatórias");
    
    const isEditing = !!editing.id;
    const { id, ...payload } = editing;

    const { error } = isEditing
      ? await supabase.from("faq").update({
          question: payload.question!,
          answer: payload.answer!,
          sort_order: payload.sort_order ?? 0
        }).eq("id", id!)
      : await supabase.from("faq").insert({
          question: payload.question!,
          answer: payload.answer!,
          sort_order: items.length
        });

    if (error) {
      if (error.code === "42501") return toast.error("Permissão negada ao salvar FAQ.");
      return toast.error("Erro ao salvar FAQ: " + error.message);
    }
    
    toast.success(isEditing ? "FAQ atualizado com sucesso!" : "Pergunta salva com sucesso!");
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Remover esta pergunta?")) return;
    const { error } = await supabase.from("faq").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removido");
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="font-display text-5xl md:text-6xl font-black uppercase tracking-tighter leading-none">
            CENTRAL DE <br /><span className="text-magenta">DÚVIDAS</span>
          </h1>
          <p className="text-white/40 mt-4 text-lg font-medium tracking-tight">Gerencie as perguntas que ajudam seus clientes na decisão de compra.</p>
        </div>
        <Button variant="neon" size="lg" onClick={() => setEditing({ question: "", answer: "" })} className="rounded-2xl gap-3 h-16 px-8 font-black uppercase tracking-widest shadow-neon-magenta active:scale-95">
          <Plus className="size-6" /> NOVA PERGUNTA
        </Button>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <div className="py-20 text-center animate-pulse text-white/20">Carregando FAQ...</div>
        ) : items.length > 0 ? (
          items.map((item) => (
            <div key={item.id} className="glass rounded-[2rem] p-6 flex items-center gap-6 group hover:border-white/20 transition-all border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                  <HelpCircle className="size-20" />
               </div>
              <div className="size-10 rounded-xl bg-white/[0.03] flex items-center justify-center border border-white/5 group-hover:bg-magenta/10 group-hover:border-magenta/20 transition-all flex-shrink-0 cursor-grab active:cursor-grabbing">
                <GripVertical className="size-5 text-white/30 group-hover:text-magenta" />
              </div>
              <div className="flex-1 min-w-0 relative z-10">
                <div className="font-bold text-lg text-white truncate uppercase tracking-tight group-hover:text-magenta transition-colors">{item.question}</div>
                <div className="text-sm text-white/40 truncate font-medium mt-1">{item.answer}</div>
              </div>
              <div className="flex items-center gap-3 relative z-10">
                <Button size="icon" variant="outlineNeon" onClick={() => setEditing(item)} className="rounded-xl size-12 shadow-xl">
                  <Edit className="size-5" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => remove(item.id)} className="rounded-xl size-12 text-destructive hover:bg-destructive/10">
                  <Trash2 className="size-5" />
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center glass rounded-3xl border-dashed">
            <p className="text-muted-foreground">Nenhuma pergunta cadastrada.</p>
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm grid place-items-center p-4">
          <div className="glass-strong rounded-[2rem] p-8 w-full max-w-2xl space-y-6 relative">
            <button onClick={() => setEditing(null)} className="absolute top-6 right-6 p-2 text-muted-foreground">
              <X className="size-6" />
            </button>
            <h2 className="font-display text-2xl font-bold">{editing.id ? "Editar" : "Nova"} Pergunta</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Pergunta</Label>
                <Input value={editing.question || ""} onChange={e => setEditing({...editing, question: e.target.value})} className="bg-white/5 h-12" />
              </div>
              <div className="space-y-2">
                <Label>Resposta</Label>
                <Textarea value={editing.answer || ""} onChange={e => setEditing({...editing, answer: e.target.value})} className="bg-white/5 min-h-[150px]" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
              <Button variant="neon" onClick={save} className="px-8">Salvar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
