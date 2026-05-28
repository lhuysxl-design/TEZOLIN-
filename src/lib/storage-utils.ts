import { supabase } from "@/integrations/supabase/client";

export const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function uploadImage(
  file: File,
  bucket: string,
  folder: string = ""
) {
  // Validate extension
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
    throw new Error(`Extensão .${ext} não permitida. Use JPG, PNG ou WEBP.`);
  }

  // Validate size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Arquivo muito grande. O limite é 5MB.");
  }

  // Use the bucket name as the folder name if no folder is provided, 
  // to follow the user's requested organization pattern even within specific buckets
  // or just use the folder provided.
  const targetFolder = folder || bucket;
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`;
  const path = `${targetFolder}/${fileName}`;

  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.error("Storage upload error:", error);
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return { publicUrl, path, fileName };
  } catch (err: any) {
    if (err.message?.includes("Bucket not found")) {
      throw new Error(`Bucket '${bucket}' não encontrado. Verifique a configuração no Supabase.`);
    }
    throw err;
  }
}

export async function deleteImage(bucket: string, path: string) {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;
}

export async function listImages(bucket: string, folder: string = "") {
  // If no folder provided, try the bucket name as folder to match our upload pattern
  const targetFolder = folder || bucket;
  const { data, error } = await supabase.storage
    .from(bucket)
    .list(targetFolder, {
      limit: 100,
      offset: 0,
      sortBy: { column: "created_at", order: "desc" },
    });

  if (error) throw error;
  return data;
}
