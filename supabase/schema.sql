-- =====================================================================
--  Álbum colaborativo de la boda de Samaria & José
--  Ejecutar en: Supabase → SQL Editor → New query → Run
--  Es seguro ejecutarlo más de una vez: crea lo que falte y
--  repara permisos/columnas sin borrar datos existentes.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1) Bucket privado de Storage (fotos y videos de los invitados)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'fotos-boda',
  'fotos-boda',
  false,                 -- privado: solo se accede con URL firmada
  52428800,              -- 50 MB por archivo
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
    'image/gif', 'video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------
-- 2) Tabla de metadatos (se crea o se completa si ya existía)
-- ---------------------------------------------------------------------
create table if not exists public.fotos (
  id uuid primary key default gen_random_uuid()
);

alter table public.fotos
  add column if not exists boda_id text,
  add column if not exists nombre_invitado text,
  add column if not exists ruta text,
  add column if not exists nombre_archivo text,
  add column if not exists tipo text not null default '',
  add column if not exists tamano bigint not null default 0,
  add column if not exists estado text not null default 'pendiente',
  add column if not exists creado_en timestamptz not null default now();

alter table public.fotos alter column id set default gen_random_uuid();
alter table public.fotos alter column estado set default 'pendiente';
alter table public.fotos alter column creado_en set default now();

alter table public.fotos drop constraint if exists fotos_estado_check;
alter table public.fotos
  add constraint fotos_estado_check
  check (estado in ('pendiente', 'aprobada', 'rechazada'));

create index if not exists fotos_boda_estado_idx
  on public.fotos (boda_id, estado, creado_en desc);

-- Seguridad a nivel de filas: obligatoria para que las políticas manden.
alter table public.fotos enable row level security;

-- Permisos base de la tabla (sin esto PostgREST responde 42501;
-- las políticas RLS de abajo son las que restringen las filas).
grant select, insert on public.fotos to anon;
grant select, insert, update, delete on public.fotos to authenticated;

-- ---------------------------------------------------------------------
-- 3) Políticas RLS de la tabla
-- ---------------------------------------------------------------------

-- Los invitados (rol anónimo) solo pueden registrar fotos de ESTA boda.
-- El valor legado de estado no controla su publicación pública.
drop policy if exists "invitados registran fotos" on public.fotos;
create policy "invitados registran fotos"
  on public.fotos for insert to anon
  with check (boda_id = 'samaria-jose-2027' and estado = 'pendiente');

-- El público puede leer metadatos de todas las fotos de esta boda.
drop policy if exists "publico ve aprobadas" on public.fotos;
drop policy if exists "publico ve fotos de la boda" on public.fotos;
create policy "publico ve fotos de la boda"
  on public.fotos for select to anon
  using (boda_id = 'samaria-jose-2027');

-- Los novios (cualquier usuario autenticado: su única cuenta)
-- pueden ver y gestionar todo.
drop policy if exists "novios gestionan metadatos" on public.fotos;
create policy "novios gestionan metadatos"
  on public.fotos for all to authenticated
  using (true) with check (true);

-- ---------------------------------------------------------------------
-- 4) Políticas de Storage
--    Las rutas tienen la forma: samaria-jose-2027/<uuid>.<ext>
-- ---------------------------------------------------------------------

-- Subida anónima únicamente dentro de la carpeta de esta boda.
drop policy if exists "invitados suben a su boda" on storage.objects;
create policy "invitados suben a su boda"
  on storage.objects for insert to anon
  with check (
    bucket_id = 'fotos-boda'
    and (storage.foldername(name))[1] = 'samaria-jose-2027'
  );

-- Lectura anónima necesaria para generar URLs firmadas temporales.
-- Los nombres de archivo son UUID y solo se publican desde la galería
-- cuando existe un registro visible para esta boda.
drop policy if exists "lectura para urls firmadas" on storage.objects;
create policy "lectura para urls firmadas"
  on storage.objects for select to anon
  using (
    bucket_id = 'fotos-boda'
    and (storage.foldername(name))[1] = 'samaria-jose-2027'
  );

-- Los novios pueden ver, descargar y eliminar cualquier archivo.
drop policy if exists "novios gestionan archivos" on storage.objects;
create policy "novios gestionan archivos"
  on storage.objects for all to authenticated
  using (bucket_id = 'fotos-boda')
  with check (bucket_id = 'fotos-boda');

-- =====================================================================
-- 5) Cuenta de los novios (manual, en el panel de Supabase):
--    Authentication → Users → Add user → correo + contraseña.
--    Authentication → Providers → Email: desactiva "Allow new users
--    to sign up" para que nadie más pueda crear una cuenta.
-- =====================================================================
