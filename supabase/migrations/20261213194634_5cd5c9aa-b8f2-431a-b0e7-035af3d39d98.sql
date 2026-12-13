DROP POLICY IF EXISTS "Public can read fare groups" ON public.fare_groups;
CREATE POLICY "Public can read valid fare groups" ON public.fare_groups FOR SELECT TO anon, authenticated
USING (char_length(nome) >= 1 AND ordem >= 0);
DROP POLICY IF EXISTS "Public can read fares" ON public.fares;
CREATE POLICY "Public can read valid fares of existing groups" ON public.fares FOR SELECT TO anon, authenticated
USING (valor >= 0 AND EXISTS (SELECT 1 FROM public.fare_groups g WHERE g.id = fares.group_id));