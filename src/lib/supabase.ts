import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Configuración de Supabase. Se resuelve en este orden:
 *  1. `window.__SUPABASE__` — el bloque editable en `index.html`
 *     (permite activar el álbum pegando las claves en el HTML
 *     publicado, sin recompilar).
 *  2. Variables de entorno del archivo `.env`:
 *       VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
 *       VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica
 *
 * La anon key es pública por diseño; la seguridad real la dan las
 * políticas RLS (ver `supabase/schema.sql`). Nunca uses la service_role aquí.
 */
declare global {
  interface Window {
    __SUPABASE__?: { url?: string; anonKey?: string };
  }
}

const configEnPagina =
  typeof window !== "undefined" ? window.__SUPABASE__ : undefined;

export const SUPABASE_URL: string = (
  configEnPagina?.url ||
  import.meta.env.VITE_SUPABASE_URL ||
  ""
)
  .trim()
  .replace(/\/+$/, "")
  // el panel muestra la URL con "/rest/v1/"; el cliente necesita la base
  .replace(/\/rest\/v1$/, "");

export const SUPABASE_ANON_KEY: string = (
  configEnPagina?.anonKey ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ""
).trim();

export const albumConfigurado = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase: SupabaseClient | null = albumConfigurado
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/** Identificador independiente de esta boda. */
export const BODA_ID = "samaria-jose-2027";
export const BUCKET = "fotos-boda";

export type EstadoFoto = "pendiente" | "aprobada" | "rechazada";

export interface Foto {
  id: string;
  boda_id: string;
  nombre_invitado: string | null;
  ruta: string;
  nombre_archivo: string;
  tipo: string;
  tamano: number;
  estado: EstadoFoto;
  creado_en: string;
  /** URL firmada temporal para mostrarla (no se guarda en la BD). */
  url?: string;
}

function requerirCliente(): SupabaseClient {
  if (!supabase) throw new Error("El álbum aún no está conectado a Supabase.");
  return supabase;
}

/* ------------------------------------------------------------------ */
/*  Subida de invitados (sin cuenta)                                   */
/* ------------------------------------------------------------------ */

/**
 * Sube un archivo a Storage con XMLHttpRequest para reportar
 * progreso real por bytes. Devuelve la ruta dentro del bucket.
 */
export function subirArchivo(
  file: File,
  alProgresar?: (porcentaje: number) => void
): Promise<string> {
  const cliente = requerirCliente();
  void cliente;
  const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
  const ruta = `${BODA_ID}/${crypto.randomUUID()}.${ext || "bin"}`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${ruta}`);
    xhr.setRequestHeader("apikey", SUPABASE_ANON_KEY);
    xhr.setRequestHeader("Authorization", `Bearer ${SUPABASE_ANON_KEY}`);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.setRequestHeader("x-upsert", "false");
    if (xhr.upload && alProgresar) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) alProgresar(Math.round((e.loaded / e.total) * 100));
      };
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(ruta);
      else reject(new Error(`Storage respondió ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error("Error de red al subir el archivo"));
    xhr.send(file);
  });
}

/** Registra los metadatos de una foto ya subida (queda "pendiente"). */
export async function registrarFoto(
  ruta: string,
  file: File,
  nombreInvitado: string
): Promise<void> {
  const cliente = requerirCliente();
  // El estado NO se envía: lo asigna la BD ("pendiente") y la política
  // RLS solo acepta filas que nazcan con ese valor por defecto.
  const { error } = await cliente.from("fotos").insert({
    boda_id: BODA_ID,
    nombre_invitado: nombreInvitado.trim() || null,
    ruta,
    nombre_archivo: file.name,
    tipo: file.type,
    tamano: file.size,
  });
  if (error) {
    // Evita archivos huérfanos si el registro falla.
    await cliente.storage.from(BUCKET).remove([ruta]).catch(() => undefined);
    // PGRST205 = la tabla aún no existe (falta ejecutar schema.sql)
    if ((error as { code?: string }).code === "PGRST205")
      throw new Error("ALBUM_NO_LISTO");
    throw new Error("No se pudo registrar la fotografía.");
  }
}

/* ------------------------------------------------------------------ */
/*  Lectura (galería pública y panel)                                  */
/* ------------------------------------------------------------------ */

async function conUrlsFirmadas(fotos: Foto[]): Promise<Foto[]> {
  if (!fotos.length) return fotos;
  const cliente = requerirCliente();
  const { data, error } = await cliente.storage
    .from(BUCKET)
    .createSignedUrls(
      fotos.map((f) => f.ruta),
      3600
    );
  if (error || !data) return fotos;
  const porRuta = new Map(data.map((d) => [d.path, d.signedUrl]));
  return fotos.map((f) => ({ ...f, url: porRuta.get(f.ruta) ?? undefined }));
}

/** Fotos aprobadas: las únicas que ve el público. */
export async function listarFotosAprobadas(): Promise<Foto[]> {
  const cliente = requerirCliente();
  const { data, error } = await cliente
    .from("fotos")
    .select("*")
    .eq("boda_id", BODA_ID)
    .eq("estado", "aprobada")
    .order("creado_en", { ascending: false })
    .limit(120);
  if (error) throw new Error("No se pudo cargar el álbum.");
  return conUrlsFirmadas((data ?? []) as Foto[]);
}

/** Todas las fotos (requiere sesión de administrador por RLS). */
export async function listarTodasLasFotos(): Promise<Foto[]> {
  const cliente = requerirCliente();
  const { data, error } = await cliente
    .from("fotos")
    .select("*")
    .eq("boda_id", BODA_ID)
    .order("creado_en", { ascending: false })
    .limit(500);
  if (error) throw new Error("No se pudieron cargar las fotografías.");
  return conUrlsFirmadas((data ?? []) as Foto[]);
}

/* ------------------------------------------------------------------ */
/*  Administración (novios)                                            */
/* ------------------------------------------------------------------ */

export async function cambiarEstadoFoto(id: string, estado: EstadoFoto): Promise<void> {
  const cliente = requerirCliente();
  const { error } = await cliente.from("fotos").update({ estado }).eq("id", id);
  if (error) throw new Error("No se pudo actualizar la fotografía.");
}

export async function eliminarFoto(foto: Foto): Promise<void> {
  const cliente = requerirCliente();
  const { error: errorStorage } = await cliente.storage.from(BUCKET).remove([foto.ruta]);
  if (errorStorage) throw new Error("No se pudo eliminar el archivo.");
  const { error } = await cliente.from("fotos").delete().eq("id", foto.id);
  if (error) throw new Error("No se pudo eliminar el registro.");
}

/** Descarga el binario de una foto (para guardar o empaquetar en ZIP). */
export async function descargarFoto(foto: Foto): Promise<Blob> {
  const cliente = requerirCliente();
  const { data, error } = await cliente.storage.from(BUCKET).download(foto.ruta);
  if (error || !data) throw new Error("No se pudo descargar la fotografía.");
  return data;
}

/* ------------------------------------------------------------------ */
/*  Confirmaciones RSVP                                                */
/* ------------------------------------------------------------------ */

export interface ConfirmacionRSVP {
  id: string;
  nombre: string;
  asistencia: "si" | "no";
  personas: number;
  restricciones: string | null;
  mensaje: string | null;
  created_at: string;
}

/** Guarda la confirmación enviada por un invitado. */
export async function guardarConfirmacionRSVP(datos: {
  nombre: string;
  asistencia: "si" | "no";
  personas: number;
  restricciones: string;
  mensaje: string;
}): Promise<void> {
  const cliente = requerirCliente();

  const { error } = await cliente
    .from("rsvp_confirmaciones")
    .insert({
      nombre: datos.nombre.trim(),
      asistencia: datos.asistencia,
      personas: datos.asistencia === "si" ? datos.personas : 0,
      restricciones: datos.restricciones.trim() || null,
      mensaje: datos.mensaje.trim() || null,
    });

  if (error) {
    console.error("Error al guardar RSVP:", error);
    throw new Error("No se pudo guardar tu confirmación.");
  }
}

/** Consulta todas las confirmaciones (solo los novios autorizados). */
export async function listarConfirmacionesRSVP(): Promise<ConfirmacionRSVP[]> {
  const cliente = requerirCliente();

  const { data, error } = await cliente
    .from("rsvp_confirmaciones")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error al consultar RSVP:", error);
    throw new Error("No se pudieron cargar las confirmaciones.");
  }

  return (data ?? []) as ConfirmacionRSVP[];
}
