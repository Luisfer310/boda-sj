# Activar el álbum colaborativo (Supabase)

El código del álbum ya está completo: subida anónima de invitados,
moderación, panel de los novios y descargas. Solo falta conectarlo a
**tu** proyecto de Supabase. Son 5 minutos y el plan gratuito basta.

## 1. Crea el proyecto

1. Entra a [supabase.com](https://supabase.com) → **New project**.
2. Nombre: `boda-samaria-jose`. Elige la región más cercana (p. ej. East US).
3. Espera a que termine de aprovisionarse (~2 min).

## 2. Crea el bucket, la tabla y las políticas (RLS)

1. En el panel: **SQL Editor → New query**.
2. Pega todo el contenido de [`supabase/schema.sql`](supabase/schema.sql).
3. Pulsa **Run**. Eso crea:
   - Bucket privado `fotos-boda` (máx. 50 MB, solo fotos y videos).
   - Tabla `public.fotos` con sus metadatos.
   - Políticas RLS: los invitados solo pueden **subir y registrar** fotos
     de esta boda (siempre como "pendiente"); el público solo lee las
     **aprobadas**; los usuarios autenticados (los novios) lo gestionan todo.

## 3. Crea la cuenta de los novios

1. **Authentication → Users → Add user**: correo y contraseña de los novios.
2. **Authentication → Providers → Email**: desactiva
   *"Allow new users to sign up"* para que nadie más pueda crear cuentas.
3. El panel vive en `/#/admin` (también hay un enlace "Panel de los novios"
   al pie de la invitación). Sin sesión solo se ve el formulario de acceso.

## 4. Conecta el sitio (sin recompilar)

1. **Project Settings → API**: copia **Project URL** y la clave **anon public**.
2. Abre el archivo `index.html` ya publicado y busca el bloque:

   ```html
   <script>
     /* ACTIVAR EL ÁLBUM DE RECUERDOS (Supabase) ... */
     window.__SUPABASE__ = { url: "", anonKey: "" };
   </script>
   ```

3. Pega tus datos entre las comillas, guarda y recarga la página:

   ```js
   window.__SUPABASE__ = {
     url: "https://TU-PROYECTO.supabase.co",
     anonKey: "tu-clave-anon-publica",
   };
   ```

   El álbum queda activo al instante: los invitados ya pueden subir fotos
   y el panel `/#/admin` acepta tu sesión.

   *(Alternativa para desarrollo: crear el archivo `.env` desde
   `.env.example` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`
   y ejecutar `npm run build`.)*

> La clave `service_role` **nunca** va en el sitio. La anon key es pública
> por diseño; la seguridad la imponen las políticas RLS del paso 2.

## Cómo queda funcionando

- **Invitados** (sección "Nuestro álbum de recuerdos"): eligen hasta 10
  fotos/videos, los revisan, pueden quitar los que no quieran y los envían
  con barra de progreso. Sin cuentas ni inicios de sesión. Las fotos grandes
  se optimizan en el propio teléfono (máx. 1920 px) y quedan "pendientes".
- **Galería pública**: solo muestra las fotos que los novios aprueben,
  servidas con URLs firmadas que caducan en 1 hora.
- **Panel de los novios** (`/#/admin`): total recibidas, pendientes,
  aprobadas y rechazadas; aprobar, rechazar, eliminar, descargar una a una
  o **todas en un ZIP**.
- **Identificador de la boda**: `samaria-jose-2027`. Todas las rutas en
  Storage y cada fila llevan ese identificador, aislado de cualquier otra boda.
- **Anti-abuso**: validación de formato y tamaño (fotos 25 MB, videos
  50 MB), máximo 10 archivos por envío y 40 por sesión, campo trampa
  (honeypot) invisible y nombres de archivo UUID imposibles de adivinar.
  Si algún día hace falta más, se puede añadir CAPTCHA en Supabase Auth.
