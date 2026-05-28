import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { 
  ImageIcon, 
  Trash2, 
  Plus, 
  Search, 
  Filter, 
  ExternalLink, 
  Copy, 
  Loader2,
  FolderOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { listImages, deleteImage } from "@/lib/storage-utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageUpload } from "@/components/ImageUpload";

export const Route = createFileRoute("/_authenticated/admin/media")({
  component: AdminMediaManager,
});

const BUCKETS = [
  { id: "products", label: "Produtos", icon: "📦" },
  { id: "banners", label: "Banners", icon: "🖼️" },
  { id: "uploads", label: "Uploads Clientes", icon: "👤" },
  { id: "branding", label: "Identidade", icon: "🎨" },
  { id: "testimonials", label: "Depoimentos", icon: "💬" },
];

function AdminMediaManager() {
  const [activeBucket, setActiveBucket] = useState("products");
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadFiles = async () => {
    setLoading(true);
    try {
      const data = await listImages(activeBucket);
      setFiles(data || []);
    } catch (error: any) {
      toast.error("Erro ao carregar arquivos: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [activeBucket]);

  const handleDelete = async (fileName: string) => {
    if (!confirm("Tem certeza que deseja excluir esta imagem?")) return;
    
    try {
      // Use the full path including the folder
      const path = `${activeBucket}/${fileName}`;
      await deleteImage(activeBucket, path);
      setFiles(prev => prev.filter(f => f.name !== fileName));
      toast.success("Imagem excluída!");
    } catch (error: any) {
      toast.error("Erro ao excluir: " + error.message);
    }
  };

  const copyUrl = (fileName: string) => {
    const path = `${activeBucket}/${fileName}`;
    const { data } = supabase.storage.from(activeBucket).getPublicUrl(path);
    navigator.clipboard.writeText(data.publicUrl);
    toast.success("Link copiado!");
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl md:text-6xl font-black tracking-tighter uppercase leading-none">
            GERENCIADOR DE <br /><span className="text-magenta">MÍDIA</span>
          </h1>
          <p className="text-white/40 mt-4 text-lg font-medium tracking-tight">
            Controle centralizado de todas as imagens e recursos do site.
          </p>
        </div>
      </div>

      <Tabs defaultValue="products" value={activeBucket} onValueChange={setActiveBucket} className="space-y-8">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <TabsList className="bg-white/5 border border-white/10 p-1 h-14 rounded-2xl w-full md:w-auto overflow-x-auto">
            {BUCKETS.map(b => (
              <TabsTrigger 
                key={b.id} 
                value={b.id} 
                className="rounded-xl px-6 h-full font-bold uppercase tracking-widest text-[10px] data-[state=active]:bg-magenta data-[state=active]:text-white whitespace-nowrap"
              >
                <span className="mr-2 text-base">{b.icon}</span> {b.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="relative w-full md:w-72 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-white/20 group-focus-within:text-magenta transition-colors" />
            <Input 
              placeholder="Buscar arquivo..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="h-14 bg-white/[0.03] border-white/10 rounded-2xl pl-12 focus:ring-magenta/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* UPLOAD PANEL */}
          <div className="lg:col-span-1">
            <div className="glass-strong rounded-[2.5rem] p-8 border-white/5 sticky top-24">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white/40 mb-6 flex items-center gap-2">
                <Plus className="size-4 text-magenta" /> Novo Upload
              </h3>
              <ImageUpload 
                bucket={activeBucket}
                onUploadComplete={() => loadFiles()}
                label={`Upload para ${activeBucket}`}
              />
              <div className="mt-6 p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-white/30">Dicas Premium</h4>
                <ul className="text-[11px] text-white/40 space-y-2 leading-relaxed">
                  <li>• Use imagens em alta definição</li>
                  <li>• Formatos recomendados: WebP ou PNG</li>
                  <li>• Mantenha o padrão visual da marca</li>
                </ul>
              </div>
            </div>
          </div>

          {/* GALLERY GRID */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-white/20 gap-4">
                <Loader2 className="size-12 animate-spin text-magenta" />
                <span className="text-xs font-black uppercase tracking-widest animate-pulse">Lendo Bucket...</span>
              </div>
            ) : filteredFiles.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredFiles.map((file) => {
                  const path = `${activeBucket}/${file.name}`;
                  const { data: { publicUrl } } = supabase.storage.from(activeBucket).getPublicUrl(path);
                  return (
                    <div key={file.id} className="group relative aspect-square glass rounded-3xl overflow-hidden border-white/5 hover:border-magenta/30 transition-all duration-500">
                      <img 
                        src={publicUrl} 
                        alt={file.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                      />
                      
                      {/* OVERLAY ACTIONS */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                        <div className="flex gap-2">
                          <Button 
                            variant="secondary" 
                            size="icon" 
                            className="rounded-xl size-10 bg-white/10 hover:bg-magenta hover:text-white border-none"
                            onClick={() => copyUrl(file.name)}
                          >
                            <Copy className="size-4" />
                          </Button>
                          <a href={publicUrl} target="_blank" rel="noreferrer">
                            <Button 
                              variant="secondary" 
                              size="icon" 
                              className="rounded-xl size-10 bg-white/10 hover:bg-magenta hover:text-white border-none"
                            >
                              <ExternalLink className="size-4" />
                            </Button>
                          </a>
                        </div>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          className="rounded-xl h-9 px-4 bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30"
                          onClick={() => handleDelete(file.name)}
                        >
                          <Trash2 className="size-4 mr-2" /> Excluir
                        </Button>
                      </div>

                      {/* FILE INFO */}
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                        <p className="text-[10px] text-white/60 truncate font-medium">{file.name}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-white/10 border-2 border-dashed border-white/5 rounded-[2.5rem]">
                <FolderOpen className="size-16 mb-4 opacity-20" />
                <p className="text-sm font-medium">Nenhum arquivo encontrado neste bucket.</p>
                <p className="text-xs mt-2 uppercase tracking-widest font-black opacity-40">Comece fazendo um upload</p>
              </div>
            )}
          </div>
        </div>
      </Tabs>
    </div>
  );
}
