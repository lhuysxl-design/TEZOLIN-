-- Update the store_status structure in store_settings
-- We use key 'store_status' to match existing code in Header.tsx

UPDATE public.store_settings 
SET value = '{
  "auto_schedule": true,
  "is_open": true,
  "hours": {
    "mon_fri": { "open": "08:00", "close": "18:00" },
    "sat": { "open": "08:00", "close": "13:00" },
    "sun": { "closed": true }
  },
  "messages": {
    "open": "Loja Aberta",
    "closed": "Loja Fechada no Momento",
    "whatsapp_open": "Atendimento disponível agora no WhatsApp",
    "whatsapp_closed": "Seu pedido será respondido no próximo horário de atendimento"
  },
  "colors": {
    "open": "#22c55e",
    "closed": "#ef4444"
  }
}'::jsonb
WHERE key = 'store_status';

-- Ensure RLS and Grants
GRANT SELECT ON public.store_settings TO anon, authenticated;
GRANT ALL ON public.store_settings TO service_role;
GRANT ALL ON public.store_settings TO authenticated;

-- Ensure RLS is enabled
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- Policies for store_settings
DROP POLICY IF EXISTS "Anyone can read store settings" ON public.store_settings;
CREATE POLICY "Anyone can read store settings" ON public.store_settings
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can update store settings" ON public.store_settings;
CREATE POLICY "Admins can update store settings" ON public.store_settings
FOR ALL TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);
