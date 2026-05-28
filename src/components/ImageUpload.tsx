import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { uploadImage, ALLOWED_EXTENSIONS } from "@/lib/storage-utils";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  bucket: string;
  folder?: string;
  onUploadComplete: (url: string, path: string) => void;
  currentUrl?: string;
  className?: string;
  label?: string;
}

export function ImageUpload({
  bucket,
  folder,
  onUploadComplete,
  currentUrl,
  className,
  label = "Upload de Imagem"
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { publicUrl, path } = await uploadImage(file, bucket, folder);
      onUploadComplete(publicUrl, path);
      toast.success("Upload realizado com sucesso!");
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Erro ao realizar upload");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-black uppercase tracking-widest text-white/40">
          {label}
        </label>
        <span className="text-[10px] text-white/20 uppercase font-medium">
          JPG, PNG, WEBP • Máx 5MB
        </span>
      </div>

      <div 
        className={cn(
          "relative group aspect-video rounded-3xl border-2 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center gap-3",
          currentUrl ? "border-transparent" : "border-white/10 hover:border-magenta/50 hover:bg-white/[0.02]",
          uploading && "opacity-50 pointer-events-none"
        )}
      >
        {currentUrl ? (
          <>
            <img 
              src={currentUrl} 
              alt="Preview" 
              className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500" 
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <Button 
                variant="neon" 
                size="sm" 
                className="rounded-xl h-10 px-4"
                onClick={() => fileInputRef.current?.click()}
              >
                Trocar Imagem
              </Button>
            </div>
          </>
        ) : (
          <div 
            className="cursor-pointer flex flex-col items-center justify-center w-full h-full p-8"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="size-14 rounded-2xl bg-white/[0.03] flex items-center justify-center border border-white/5 mb-2 group-hover:bg-magenta/10 group-hover:border-magenta/20 transition-all">
              <Upload className="size-6 text-white/20 group-hover:text-magenta transition-colors" />
            </div>
            <p className="text-sm font-medium text-white/40 group-hover:text-white/60 transition-colors">
              Clique ou arraste para enviar
            </p>
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
            <Loader2 className="size-8 text-magenta animate-spin" />
            <span className="text-xs font-black uppercase tracking-widest text-white animate-pulse">
              Enviando...
            </span>
          </div>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={ALLOWED_EXTENSIONS.map(ext => `image/${ext}`).join(",")}
        className="hidden"
      />
    </div>
  );
}
