import { useCallback, useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { cn } from "../utils/cn";

/**
 * El álbum se abre 30 minutos antes de la ceremonia (16:00 h),
 * es decir a las 15:30 h del sábado 13 de marzo de 2027.
 */
const APERTURA_ALBUM = new Date("2026-03-13T15:30:00");
import {
  albumConfigurado,
  listarFotosPublicas,
  registrarFoto,
  subirArchivo,
  type Foto,
} from "../lib/supabase";
import { optimizarImagen } from "../lib/imagen";

/* ---------------- límites y validación ---------------- */

const MAX_ARCHIVOS = 20;
const MAX_POR_SESION = 80;
const TAM_MAX_IMAGEN = 25 * 1024 * 1024;
const TAM_MAX_VIDEO = 50 * 1024 * 1024;
const CLAVE_SESION = "album-subidas-sesion";

const EXTENSIONES = new Set([
  "jpg", "jpeg", "png", "webp", "heic", "heif", "gif",
  "mp4", "mov", "webm", "m4v",
]);

function validarArchivo(file: File): string | null {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  const esImagen = file.type.startsWith("image/");
  const esVideo = file.type.startsWith("video/");
  if (!EXTENSIONES.has(ext) && !esImagen && !esVideo)
    return `"${file.name}" no es una imagen o video válido.`;
  if (esVideo && file.size > TAM_MAX_VIDEO)
    return `"${file.name}" supera los 50 MB permitidos para video.`;
  if (!esVideo && file.size > TAM_MAX_IMAGEN)
    return `"${file.name}" supera los 25 MB permitidos para fotos.`;
  return null;
}

/* ---------------- tipos ---------------- */

type EstadoItem = "listo" | "subiendo" | "ok" | "error";

interface Item {
  id: string;
  file: File;
  url: string;
  esVideo: boolean;
  progreso: number;
  estado: EstadoItem;
}

/* ---------------- componente ---------------- */

export default function Recuerdos() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [nombre, setNombre] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [progresoTotal, setProgresoTotal] = useState(0);
  const [enviadas, setEnviadas] = useState<number | null>(null);
  const [trampa, setTrampa] = useState(""); // honeypot anti-bots

  const [galeria, setGaleria] = useState<Foto[]>([]);
  const [cargandoGaleria, setCargandoGaleria] = useState(albumConfigurado);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [ahora, setAhora] = useState(() => Date.now());

  /* El álbum solo se habilita 30 min antes de la ceremonia. */
  const albumAbierto = ahora >= APERTURA_ALBUM.getTime();
  useEffect(() => {
    if (albumAbierto) return;
    const id = window.setInterval(() => setAhora(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [albumAbierto]);

  const falta = APERTURA_ALBUM.getTime() - ahora;
  const dias = Math.max(0, Math.floor(falta / 86_400_000));
  const horas = Math.max(0, Math.floor((falta % 86_400_000) / 3_600_000));
  const minutos = Math.max(0, Math.ceil((falta % 3_600_000) / 60_000));



  const cargarGaleria = useCallback(async () => {
    if (!albumConfigurado) return;
    try {
      setGaleria(await listarFotosPublicas());
    } catch {
      /* la galería simplemente queda vacía si falla la carga */
    } finally {
      setCargandoGaleria(false);
    }
  }, []);

  useEffect(() => {
    void cargarGaleria();
    const intervalo = window.setInterval(() => void cargarGaleria(), 10_000);
    return () => window.clearInterval(intervalo);
  }, [cargarGaleria]);

  /* navegación del lightbox */
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight")
        setLightbox((i) => (i === null ? i : (i + 1) % galeria.length));
      if (e.key === "ArrowLeft")
        setLightbox((i) => (i === null ? i : (i - 1 + galeria.length) % galeria.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, galeria.length]);

  /* libera las URLs de vista previa al desmontar */
  useEffect(() => {
    return () => items.forEach((i) => URL.revokeObjectURL(i.url));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const elegir = (e: React.ChangeEvent<HTMLInputElement>) => {
    const lista = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!lista.length) return;
    setError("");
    setEnviadas(null);

    if (items.length + lista.length > MAX_ARCHIVOS) {
      setError(`Puedes compartir hasta ${MAX_ARCHIVOS} archivos por envío.`);
      return;
    }
    for (const f of lista) {
      const problema = validarArchivo(f);
      if (problema) {
        setError(problema);
        return;
      }
    }
    const nuevos: Item[] = lista.map((file) => ({
      id: crypto.randomUUID(),
      file,
      url: URL.createObjectURL(file),
      esVideo: file.type.startsWith("video"),
      progreso: 0,
      estado: "listo",
    }));
    setItems((prev) => [...prev, ...nuevos]);
  };

  const quitar = (id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) URL.revokeObjectURL(item.url);
      return prev.filter((i) => i.id !== id);
    });
  };

  const actualizarItem = (id: string, cambios: Partial<Item>) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...cambios } : i)));

  const compartir = async () => {
    if (trampa) return; // honeypot: un bot llenó el campo oculto
    if (!albumConfigurado) return;
    if (!items.length) {
      setError("Elige al menos una fotografía o video.");
      return;
    }
    const yaSubidas = Number(sessionStorage.getItem(CLAVE_SESION) ?? 0);
    if (yaSubidas + items.length > MAX_POR_SESION) {
      setError("Alcanzaste el límite de envíos de esta sesión. ¡Gracias por compartir!");
      return;
    }

    setError("");
    setSubiendo(true);
    setProgresoTotal(0);

    const totalBytes = items.reduce((acc, i) => acc + i.file.size, 0) || 1;
    let bytesListos = 0;
    let correctas = 0;
    let albumNoListo = false;

    for (const item of items) {
      actualizarItem(item.id, { estado: "subiendo", progreso: 0 });
      try {
        const optimizado = await optimizarImagen(item.file);
        const ruta = await subirArchivo(optimizado, (pct) => {
          actualizarItem(item.id, { progreso: pct });
          setProgresoTotal(
            Math.round(((bytesListos + (pct / 100) * item.file.size) / totalBytes) * 100)
          );
        });
        await registrarFoto(ruta, optimizado, nombre);
        bytesListos += item.file.size;
        correctas++;
        actualizarItem(item.id, { estado: "ok", progreso: 100 });
      } catch (err) {
        if (err instanceof Error && err.message === "ALBUM_NO_LISTO")
          albumNoListo = true;
        actualizarItem(item.id, { estado: "error" });
      }
    }

    sessionStorage.setItem(CLAVE_SESION, String(yaSubidas + correctas));
    setSubiendo(false);

    if (correctas > 0) {
      void cargarGaleria();
      setEnviadas(correctas);
      setItems((prev) => prev.filter((i) => i.estado === "error"));
      if (correctas < items.length)
        setError("Algunas fotografías no se pudieron subir. Puedes reintentarlas.");
    } else if (albumNoListo) {
      setError(
        "El álbum aún se está preparando. Los novios están terminando de activarlo; inténtalo de nuevo en unos minutos."
      );
    } else {
      setError("No se pudieron subir las fotografías. Revisa tu conexión e inténtalo de nuevo.");
    }
  };

  return (
    <section id="recuerdos" className="scroll-mt-20 bg-ice py-24 md:py-28">
      <div className="mx-auto max-w-5xl px-6">
        <SectionHeading
          script="comparte tus recuerdos"
          title="Nuestro álbum de recuerdos"
          subtitle="Este álbum lo construimos entre todos. Comparte tus fotografías de la boda, sin cuentas ni registros: solo elige, revisa y envía."
        />

        {/* tarjeta de subida */}
        <Reveal delay={120}>
          <div className="mx-auto max-w-2xl border border-sky bg-paper p-8 text-center shadow-[0_30px_80px_-50px_rgba(23,55,79,0.5)] md:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-baby bg-mist text-steel">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="8.5" cy="10" r="1.5" />
                <path d="M4 17l5-5 3.5 3.5L16 12l4 4" />
              </svg>
            </div>

            {!albumConfigurado ? (
              <p className="mx-auto mt-6 max-w-md leading-relaxed text-ink/70">
                Estamos preparando el álbum. Muy pronto podrás compartir aquí tus
                fotografías de la boda.
              </p>
            ) : !albumAbierto ? (
              <div className="py-4">
                <svg className="mx-auto" width="72" height="72" viewBox="0 0 88 88" fill="none">
                  <circle cx="44" cy="44" r="42" stroke="#cfe8f6" strokeWidth="1.5" />
                  <circle cx="44" cy="44" r="34" stroke="#a9d7ee" strokeWidth="1.5" strokeDasharray="3 6" />
                  <circle cx="44" cy="44" r="26" stroke="#cfe8f6" strokeWidth="1.5" />
                </svg>
                <p className="mt-5 font-script text-4xl text-steel">Se abre el día de la boda</p>
                <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink/70">
                  El álbum se habilita <strong className="font-medium text-ink">30 minutos antes
                  de la ceremonia</strong>, el sábado 13 de marzo. Ahí mismo podrás subir tus
                  fotografías desde tu celular.
                </p>
                <div className="mx-auto mt-7 flex max-w-md items-center justify-center gap-3">
                  {[
                    ["días", dias],
                    ["horas", horas],
                    ["min", minutos],
                  ].map(([etiqueta, valor]) => (
                    <div
                      key={etiqueta as string}
                      className="min-w-[4.5rem] border border-sky bg-ice px-3 py-2"
                    >
                      <p className="font-display text-3xl font-semibold tabular-nums text-deep">
                        {String(valor).padStart(2, "0")}
                      </p>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-steel">{etiqueta}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-6 text-xs text-ink/50">
                  Sábado 13 de marzo · 15:30 h
                </p>
              </div>
            ) : enviadas !== null && items.length === 0 ? (
              <div className="pop-in py-4">
                <svg className="mx-auto" width="72" height="72" viewBox="0 0 88 88" fill="none">
                  <circle cx="44" cy="44" r="42" stroke="#cfe8f6" strokeWidth="1.5" />
                  <circle cx="44" cy="44" r="34" stroke="#a9d7ee" strokeWidth="1.5" strokeDasharray="3 6" />
                  <path
                    d="M29 45.5 L 39.5 56 L 60 33"
                    stroke="#4e86a6"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="check-path"
                  />
                </svg>
                <p className="mt-5 font-script text-4xl text-steel">¡Gracias por compartir!</p>
                <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink/70">
                  {enviadas === 1
                    ? "Tu fotografía llegó al álbum."
                    : `Tus ${enviadas} fotografías llegaron al álbum.`}{" "}
                  Los novios las revisarán y aparecerán en la galería de esta página.
                </p>
                <button
                  type="button"
                  onClick={() => setEnviadas(null)}
                  className="mt-6 rounded-full border border-steel/40 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-steel transition-all duration-300 hover:border-steel hover:bg-mist"
                >
                  Compartir más fotografías
                </button>
              </div>
            ) : (
              <>
                <p className="mt-6 font-display text-xl leading-relaxed text-deep md:text-2xl">
                  Tus fotos también cuentan la historia.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink/65">
                  Sin crear cuentas ni iniciar sesión. Las fotografías se guardan en el
                  álbum privado de la boda y los novios las aprueban antes de publicarlas.
                </p>

                <label
                  htmlFor="nombre-album"
                  className="mb-1 mt-8 block text-left text-[11px] font-semibold uppercase tracking-[0.25em] text-steel"
                >
                  Tu nombre <span className="normal-case tracking-normal text-ink/40">(opcional)</span>
                </label>
                <input
                  id="nombre-album"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Para saber de quién son estas fotos"
                  className="field"
                  maxLength={60}
                />

                {/* honeypot anti-bots: invisible para personas */}
                <input
                  type="text"
                  name="web"
                  value={trampa}
                  onChange={(e) => setTrampa(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                  className="pointer-events-none absolute h-0 w-0 opacity-0"
                />

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={elegir}
                  className="sr-only"
                />

                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={subiendo}
                  className="mt-8 inline-flex items-center gap-3 rounded-full bg-steel px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-paper transition-all duration-300 hover:bg-deep disabled:opacity-50"
                >
                  <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M8 10V2M4 6l4-4 4 4M3 14h10" />
                  </svg>
                  Compartir mis fotografías
                </button>
                <p className="mt-3 text-xs text-ink/50">
                  Hasta {MAX_ARCHIVOS} archivos por envío · fotos 25 MB · videos 50 MB
                </p>

                {error && (
                  <p role="alert" className="mx-auto mt-4 max-w-sm text-sm text-[#b06a75]">
                    {error}
                  </p>
                )}

                {items.length > 0 && (
                  <div className="mt-7 text-left">
                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="relative aspect-square overflow-hidden rounded-md border border-sky bg-mist"
                        >
                          {item.esVideo ? (
                            <video src={item.url} className="h-full w-full object-cover" muted playsInline />
                          ) : (
                            <img src={item.url} alt="" className="h-full w-full object-cover" />
                          )}

                          {item.estado === "listo" && !subiendo && (
                            <button
                              type="button"
                              onClick={() => quitar(item.id)}
                              aria-label={`Quitar ${item.file.name}`}
                              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-deep/80 text-paper transition-colors hover:bg-deep"
                            >
                              <svg width="9" height="9" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
                                <path d="M1 1l12 12M13 1L1 13" />
                              </svg>
                            </button>
                          )}

                          {item.estado === "subiendo" && (
                            <span className="absolute inset-x-0 bottom-0 bg-deep/75 py-1 text-center text-[10px] font-semibold tracking-wider text-paper">
                              {item.progreso}%
                            </span>
                          )}
                          {item.estado === "ok" && (
                            <span className="absolute inset-0 flex items-center justify-center bg-steel/55">
                              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
                                <path d="M4 12.5l5 5L20 6.5" />
                              </svg>
                            </span>
                          )}
                          {item.estado === "error" && (
                            <span className="absolute inset-x-0 bottom-0 bg-[#b06a75]/90 py-1 text-center text-[10px] font-semibold tracking-wider text-paper">
                              Error
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={compartir}
                      disabled={subiendo}
                      className="mt-7 inline-flex w-full items-center justify-center gap-3 rounded-full bg-steel px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-paper transition-all duration-300 hover:bg-deep disabled:opacity-60"
                    >
                      {subiendo
                        ? `Subiendo ${progresoTotal}%…`
                        : `Enviar ${items.length} ${items.length === 1 ? "fotografía" : "archivos"}`}
                    </button>

                    {subiendo && (
                      <div
                        className="mt-4 h-1.5 overflow-hidden rounded-full bg-mist"
                        role="progressbar"
                        aria-valuenow={progresoTotal}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className="h-full bg-steel transition-all duration-300"
                          style={{ width: `${progresoTotal}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}

                <p className="mt-8 font-script text-3xl text-steel">#SamariayJose2027</p>
              </>
            )}
          </div>
        </Reveal>

        {/* galería pública de fotos compartidas */}
        {albumConfigurado && (
          <div className="mt-20">
            <Reveal className="mb-10 text-center">
              <p className="font-script text-3xl text-steel md:text-4xl">del álbum</p>
              <h3 className="mt-2 font-display text-3xl font-semibold tracking-tight text-deep md:text-4xl">
                Recuerdos de nuestros invitados
              </h3>
              <p className="mt-3 text-sm text-ink/60">
                {galeria.length > 0
                  ? `${galeria.length} ${galeria.length === 1 ? "fotografía compartida" : "fotografías compartidas"}`
                  : "Aún no hay fotografías publicadas. ¡Sé la primera persona en compartir!"}
              </p>
            </Reveal>

            {cargandoGaleria ? (
              <p className="text-center text-sm text-ink/50">Cargando el álbum…</p>
            ) : (
              galeria.length > 0 && (
                <div className="columns-2 gap-4 md:columns-3 md:gap-5">
                  {galeria.map((f, i) => (
                    <Reveal key={f.id} delay={(i % 3) * 80} className="mb-4 break-inside-avoid md:mb-5">
                      <button
                        onClick={() => setLightbox(i)}
                        className="group relative block w-full cursor-zoom-in overflow-hidden text-left"
                        aria-label={`Ampliar fotografía de ${f.nombre_invitado ?? "un invitado"}`}
                      >
                        {f.tipo.startsWith("video") ? (
                          <video src={f.url} className="w-full object-cover" muted playsInline />
                        ) : (
                          <img
                            src={f.url}
                            alt={`Fotografía compartida por ${f.nombre_invitado ?? "un invitado"}`}
                            loading="lazy"
                            decoding="async"
                            className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                          />
                        )}
                        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep/70 via-deep/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                        {f.nombre_invitado && (
                          <span className="pointer-events-none absolute bottom-0 left-0 right-0 translate-y-3 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                            <span className="font-script text-2xl leading-none text-paper">
                              {f.nombre_invitado}
                            </span>
                          </span>
                        )}
                      </button>
                    </Reveal>
                  ))}
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* lightbox */}
      {albumConfigurado && lightbox !== null && galeria[lightbox] && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-deep/92 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            aria-label="Cerrar"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-baby/50 text-paper transition-colors hover:bg-baby hover:text-deep"
            onClick={() => setLightbox(null)}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.6">
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>

          {galeria.length > 1 && (
            <>
              <button
                aria-label="Anterior"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((i) => (i === null ? i : (i - 1 + galeria.length) % galeria.length));
                }}
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-baby/50 text-paper transition-colors hover:bg-baby hover:text-deep md:left-8"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M9 1L3 7l6 6" />
                </svg>
              </button>
              <button
                aria-label="Siguiente"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((i) => (i === null ? i : (i + 1 + galeria.length) % galeria.length));
                }}
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-baby/50 text-paper transition-colors hover:bg-baby hover:text-deep md:right-8"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M5 1l6 6-6 6" />
                </svg>
              </button>
            </>
          )}

          <figure className="max-w-4xl" onClick={(e) => e.stopPropagation()}>
            {galeria[lightbox].tipo.startsWith("video") ? (
              <video
                src={galeria[lightbox].url}
                controls
                className="max-h-[80vh] w-auto max-w-full border-[10px] border-paper shadow-2xl"
              />
            ) : (
              <img
                src={galeria[lightbox].url}
                alt={`Fotografía compartida por ${galeria[lightbox].nombre_invitado ?? "un invitado"}`}
                className="max-h-[80vh] w-auto max-w-full border-[10px] border-paper shadow-2xl"
              />
            )}
            <figcaption
              className={cn(
                "mt-4 text-center font-script text-3xl text-baby",
                !galeria[lightbox].nombre_invitado && "hidden"
              )}
            >
              {galeria[lightbox].nombre_invitado ?? ""}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
