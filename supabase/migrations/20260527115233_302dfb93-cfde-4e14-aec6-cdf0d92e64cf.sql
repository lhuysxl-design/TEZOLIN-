-- Restringir uploads anônimos no bucket 'orders' a imagens válidas
DROP POLICY IF EXISTS "Orders bucket validated upload" ON storage.objects;
CREATE POLICY "Orders bucket validated upload"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (
  bucket_id = 'orders' AND
  (lower(storage.extension(name)) = ANY (ARRAY['jpg', 'jpeg', 'png', 'webp']))
);

-- Atualizar política de leitura pública para incluir todos os buckets públicos
DROP POLICY IF EXISTS "Public Read Access" ON storage.objects;
CREATE POLICY "Public Read Access"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id IN ('products', 'banners', 'branding', 'testimonials', 'uploads', 'orders'));
