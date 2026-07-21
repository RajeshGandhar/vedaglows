-- Fix store_settings.store_name typo: "VedaGlow" -> "VedaGlows"
-- (bill/shipping-slip generation reads store_name and was printing the missing "s")

ALTER TABLE public.store_settings
  ALTER COLUMN store_name SET DEFAULT 'VedaGlows';

UPDATE public.store_settings
  SET store_name = 'VedaGlows'
  WHERE store_name = 'VedaGlow';
