-- Publica automáticamente las fotos de invitados en la galería pública.
-- Conserva RLS y limita las filas visibles al identificador de esta boda.
-- Ejecutar manualmente en Supabase → SQL Editor.

drop policy if exists "publico ve aprobadas" on public.fotos;
drop policy if exists "publico ve fotos de la boda" on public.fotos;

create policy "publico ve fotos de la boda"
  on public.fotos for select to anon
  using (boda_id = 'samaria-jose-2027');
