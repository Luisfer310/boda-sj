
import { useCallback, useEffect, useMemo, useState } from "react";
import JSZip from "jszip";
import type { Session } from "@supabase/supabase-js";
import { cn } from "../utils/cn";

import {
  albumConfigurado,
  cambiarEstadoFoto,
  descargarFoto,
  eliminarFoto,
  listarTodasLasFotos,
  listarConfirmacionesRSVP,
  supabase,
  type EstadoFoto,
  type Foto,
  type ConfirmacionRSVP,
} from "../lib/supabase";

type Filtro = "todas" | EstadoFoto;
type Pestana = "album" | "confirmaciones";

const ETIQUETAS: Record<EstadoFoto, string> = {
  pendiente: "Pendiente",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

function formatoTamano(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminAlbum() {
  // Sesión
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorLogin, setErrorLogin] = useState("");
  const [entrando, setEntrando] = useState(false);

  // Fotografías
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("pendiente");
  const [confirmandoBorrado, setConfirmandoBorrado] = useState<string | null>(null);
  const [generandoZip, setGenerandoZip] = useState(false);
  const [progresoZip, setProgresoZip] = useState("");

  // Confirmaciones
  const [confirmaciones, setConfirmaciones] = useState<ConfirmacionRSVP[]>([]);
  const [cargandoRSVP, setCargandoRSVP] = useState(false);
  const [errorRSVP, setErrorRSVP] = useState("");

  // Pestaña seleccionada
  const [pestana, setPestana] = useState<Pestana>("album");

  /* ---------- sesión ---------- */

  useEffect(() => {
    if (!supabase) {
      setCargandoSesion(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargandoSesion(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSesion(s);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  /* ---------- cargar fotografías ---------- */

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      setFotos(await listarTodasLasFotos());
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar las fotografías.");
    } finally {
      setCargando(false);
    }
  }, []);

  /* ---------- cargar confirmaciones ---------- */

  const cargarConfirmaciones = useCallback(async () => {
    setCargandoRSVP(true);
    setErrorRSVP("");

    try {
      const datos = await listarConfirmacionesRSVP();
      setConfirmaciones(datos);
    } catch (err) {
      console.error(err);
      setErrorRSVP("No se pudieron cargar las confirmaciones.");
    } finally {
      setCargandoRSVP(false);
    }
  }, []);

  useEffect(() => {
    if (sesion) {
      void cargar();
      void cargarConfirmaciones();
    }
  }, [sesion, cargar, cargarConfirmaciones]);

  /* ---------- iniciar sesión ---------- */

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!supabase) return;

    setEntrando(true);
    setErrorLogin("");

    const { error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (err) {
      setErrorLogin("Correo o contraseña incorrectos.");
    }

    setEntrando(false);
  };

  /* ---------- cerrar sesión ---------- */

  const salir = async () => {
    await supabase?.auth.signOut();
    setFotos([]);
    setConfirmaciones([]);
  };

  /* ---------- acciones de fotografías ---------- */

  const cambiarEstado = async (foto: Foto, estado: EstadoFoto) => {
    try {
      await cambiarEstadoFoto(foto.id, estado);

      setFotos((prev) =>
        prev.map((f) => (f.id === foto.id ? { ...f, estado } : f))
      );
    } catch (err) {
      console.error(err);
      setError("No se pudo actualizar la fotografía.");
    }
  };

  const borrar = async (foto: Foto) => {
    try {
      await eliminarFoto(foto);

      setFotos((prev) => prev.filter((f) => f.id !== foto.id));
      setConfirmandoBorrado(null);
    } catch (err) {
      console.error(err);
      setError("No se pudo eliminar la fotografía.");
    }
  };

  const descargar = async (foto: Foto) => {
    try {
      const blob = await descargarFoto(foto);
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = foto.nombre_archivo;
      a.click();

      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      console.error(err);
      setError("No se pudo descargar la fotografía.");
    }
  };

  /* ---------- descargar ZIP ---------- */

  const descargarZip = async () => {
    if (!fotos.length || generandoZip) return;

    setGenerandoZip(true);
    setError("");

    try {
      const zip = new JSZip();
      let n = 0;

      for (const foto of fotos) {
        n++;
        setProgresoZip(`Preparando ${n} de ${fotos.length}…`);

        try {
          const blob = await descargarFoto(foto);
          const ext = (
            foto.nombre_archivo.split(".").pop() || "jpg"
          ).toLowerCase();

          zip.file(
            `${foto.estado}/${String(n).padStart(3, "0")}-${foto.id.slice(0, 8)}.${ext}`,
            blob
          );
        } catch {
          // Se omite el archivo que falle y se continúa.
        }
      }

      setProgresoZip("Creando el archivo ZIP…");

      const contenido = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(contenido);

      const a = document.createElement("a");
      a.href = url;
      a.download = "album-samaria-y-jose.zip";
      a.click();

      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      console.error(err);
      setError("No se pudo generar el ZIP.");
    } finally {
      setGenerandoZip(false);
      setProgresoZip("");
    }
  };

  /* ---------- estadísticas de fotografías ---------- */

  const conteos = useMemo(
    () => ({
      total: fotos.length,
      pendiente: fotos.filter((f) => f.estado === "pendiente").length,
      aprobada: fotos.filter((f) => f.estado === "aprobada").length,
      rechazada: fotos.filter((f) => f.estado === "rechazada").length,
    }),
    [fotos]
  );

  /* ---------- estadísticas RSVP ---------- */

  const estadisticasRSVP = useMemo(() => {
    const asistentes = confirmaciones.filter(
      (c) => c.asistencia === "si"
    );

    const noAsistiran = confirmaciones.filter(
      (c) => c.asistencia === "no"
    );

    return {
      respuestas: confirmaciones.length,
      confirmados: asistentes.length,
      noAsistiran: noAsistiran.length,
      personas: asistentes.reduce(
        (total, c) => total + c.personas,
        0
      ),
    };
  }, [confirmaciones]);

  /* ---------- fotografías visibles ---------- */

  const visibles = useMemo(
    () =>
      filtro === "todas"
        ? fotos
        : fotos.filter((f) => f.estado === filtro),
    [fotos, filtro]
  );

  /* ---------- vistas de acceso ---------- */

  if (!albumConfigurado) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ice px-6">
        <div className="max-w-md border border-sky bg-paper p-10 text-center">
          <p className="font-script text-4xl text-steel">
            panel de los novios
          </p>

          <p className="mt-4 leading-relaxed text-ink/70">
            El álbum aún no está conectado a Supabase. Pega tu URL y tu anon key
            en el bloque window.__SUPABASE__ del archivo index.html (o en el
            archivo .env) y ejecuta el script de supabase/schema.sql. Ver
            SUPABASE.md.
          </p>

          <a
            href="#/"
            className="mt-6 inline-block text-sm text-steel underline underline-offset-4"
          >
            Volver a la invitación
          </a>
        </div>
      </main>
    );
  }

  if (cargandoSesion) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ice">
        <p className="text-sm text-ink/60">Cargando…</p>
      </main>
    );
  }

  /* ---------- formulario de acceso ---------- */

  if (!sesion) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ice px-6 py-16">
        <form
          onSubmit={entrar}
          className="w-full max-w-sm border border-sky bg-paper p-8 shadow-[0_35px_80px_-45px_rgba(23,55,79,0.5)] md:p-10"
        >
          <p className="text-center font-script text-4xl text-steel">
            panel de los novios
          </p>

          <h1 className="mt-2 text-center font-display text-3xl font-semibold text-deep">
            Álbum de recuerdos
          </h1>

          <p className="mt-3 text-center text-sm text-ink/60">
            Solo Samaria y José pueden entrar aquí.
          </p>

          <label
            htmlFor="admin-email"
            className="mb-1 mt-8 block text-[11px] font-semibold uppercase tracking-[0.25em] text-steel"
          >
            Correo
          </label>

          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            placeholder="novios@ejemplo.com"
          />

          <label
            htmlFor="admin-pass"
            className="mb-1 mt-6 block text-[11px] font-semibold uppercase tracking-[0.25em] text-steel"
          >
            Contraseña
          </label>

          <input
            id="admin-pass"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
            placeholder="••••••••"
          />

          {errorLogin && (
            <p role="alert" className="mt-4 text-sm text-[#b06a75]">
              {errorLogin}
            </p>
          )}

          <button
            type="submit"
            disabled={entrando}
            className="mt-8 w-full rounded-full bg-steel py-3.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-paper transition-colors hover:bg-deep disabled:opacity-60"
          >
            {entrando ? "Entrando…" : "Entrar"}
          </button>

          <a
            href="#/"
            className="mt-6 block text-center text-sm text-steel underline underline-offset-4"
          >
            Volver a la invitación
          </a>
        </form>
      </main>
    );
  }

  /* ---------- panel privado ---------- */

  return (
    <main className="min-h-screen bg-ice py-10">
      <div className="mx-auto max-w-6xl px-6">

        {/* Encabezado */}

        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-script text-3xl text-steel">
              panel de los novios
            </p>

            <h1 className="mt-1 font-display text-4xl font-semibold text-deep">
              Álbum de recuerdos
            </h1>

            <p className="mt-1 text-sm text-ink/60">
              {sesion.user.email}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                void cargar();
                void cargarConfirmaciones();
              }}
              disabled={cargando || cargandoRSVP}
              className="rounded-full border border-steel/40 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-steel transition-colors hover:border-steel hover:bg-mist disabled:opacity-50"
            >
              {cargando || cargandoRSVP ? "Actualizando…" : "Actualizar"}
            </button>

            <button
              type="button"
              onClick={descargarZip}
              disabled={generandoZip || fotos.length === 0}
              className="rounded-full bg-steel px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-paper transition-colors hover:bg-deep disabled:opacity-50"
            >
              {generandoZip
                ? progresoZip || "Generando…"
                : "Descargar todo (ZIP)"}
            </button>

            <button
              type="button"
              onClick={salir}
              className="rounded-full border border-steel/40 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-steel transition-colors hover:border-steel hover:bg-mist"
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        {/* Navegación de pestañas */}

        <nav className="mt-10 flex gap-3 border-b border-sky">
          <button
            type="button"
            onClick={() => setPestana("album")}
            className={cn(
              "border-b-2 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors",
              pestana === "album"
                ? "border-steel text-steel"
                : "border-transparent text-ink/50 hover:text-steel"
            )}
          >
            Álbum
          </button>

          <button
            type="button"
            onClick={() => setPestana("confirmaciones")}
            className={cn(
              "border-b-2 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors",
              pestana === "confirmaciones"
                ? "border-steel text-steel"
                : "border-transparent text-ink/50 hover:text-steel"
            )}
          >
            Confirmaciones
          </button>
        </nav>

        {/* =========================================
            PESTAÑA: CONFIRMACIONES
        ========================================= */}

        {pestana === "confirmaciones" && (
          <section className="mt-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-script text-3xl text-steel">
                  nuestros invitados
                </p>

                <h2 className="font-display text-3xl font-semibold text-deep">
                  Confirmaciones de asistencia
                </h2>

                <p className="mt-1 text-sm text-ink/60">
                  Resumen de las respuestas de nuestros invitados.
                </p>
              </div>

              <button
                type="button"
                onClick={cargarConfirmaciones}
                disabled={cargandoRSVP}
                className="rounded-full border border-steel/40 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-steel hover:bg-mist disabled:opacity-50"
              >
                {cargandoRSVP
                  ? "Actualizando…"
                  : "Actualizar confirmaciones"}
              </button>
            </div>

            {errorRSVP && (
              <p role="alert" className="mb-4 text-sm text-[#b06a75]">
                {errorRSVP}
              </p>
            )}

            {/* Estadísticas RSVP */}

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                ["Respuestas recibidas", estadisticasRSVP.respuestas],
                ["Confirmaciones", estadisticasRSVP.confirmados],
                ["No asistirán", estadisticasRSVP.noAsistiran],
                ["Personas confirmadas", estadisticasRSVP.personas],
              ].map(([titulo, valor]) => (
                <div
                  key={titulo}
                  className="border border-sky bg-paper px-5 py-5 text-center"
                >
                  <p className="font-display text-4xl font-semibold tabular-nums text-deep">
                    {valor}
                  </p>

                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-steel">
                    {titulo}
                  </p>
                </div>
              ))}
            </div>

            {/* Lista de invitados */}

            <div className="mt-8 border border-sky bg-paper">
              <div className="border-b border-sky px-5 py-4">
                <h3 className="font-display text-xl font-semibold text-deep">
                  Lista de invitados
                </h3>
              </div>

              {cargandoRSVP ? (
                <p className="p-8 text-center text-sm text-ink/50">
                  Cargando confirmaciones…
                </p>
              ) : confirmaciones.length === 0 ? (
                <p className="p-8 text-center text-sm text-ink/50">
                  Todavía no hay confirmaciones registradas.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-mist text-[10px] uppercase tracking-[0.15em] text-steel">
                      <tr>
                        <th className="px-5 py-3">Nombre</th>
                        <th className="px-5 py-3">Asistencia</th>
                        <th className="px-5 py-3">Personas</th>
                        <th className="px-5 py-3">Restricciones</th>
                        <th className="px-5 py-3">Mensaje</th>
                      </tr>
                    </thead>

                    <tbody>
                      {confirmaciones.map((invitado) => (
                        <tr
                          key={invitado.id}
                          className="border-t border-sky/70"
                        >
                          <td className="px-5 py-4 font-medium text-ink">
                            {invitado.nombre}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={
                                invitado.asistencia === "si"
                                  ? "font-semibold text-steel"
                                  : "font-semibold text-[#b06a75]"
                              }
                            >
                              {invitado.asistencia === "si"
                                ? "Sí asistirá"
                                : "No asistirá"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-ink">
                            {invitado.asistencia === "si"
                              ? invitado.personas
                              : "—"}
                          </td>

                          <td className="px-5 py-4 text-ink/70">
                            {invitado.restricciones || "—"}
                          </td>

                          <td className="px-5 py-4 text-ink/70">
                            {invitado.mensaje || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {/* =========================================
            PESTAÑA: ÁLBUM
        ========================================= */}

        {pestana === "album" && (
          <section className="mt-8">

            {/* Estadísticas del álbum */}

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {(
                [
                  ["Recibidas", conteos.total],
                  ["Pendientes", conteos.pendiente],
                  ["Aprobadas", conteos.aprobada],
                  ["Rechazadas", conteos.rechazada],
                ] as const
              ).map(([etiqueta, valor]) => (
                <div
                  key={etiqueta}
                  className="border border-sky bg-paper px-5 py-4 text-center"
                >
                  <p className="font-display text-4xl font-semibold tabular-nums text-deep">
                    {valor}
                  </p>

                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-steel">
                    {etiqueta}
                  </p>
                </div>
              ))}
            </div>

            {/* Filtros */}

            <div className="mt-8 flex flex-wrap gap-2">
              {(
                ["todas", "pendiente", "aprobada", "rechazada"] as Filtro[]
              ).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFiltro(f)}
                  className={cn(
                    "rounded-full px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors",
                    filtro === f
                      ? "bg-steel text-paper"
                      : "border border-steel/40 text-steel hover:border-steel"
                  )}
                >
                  {f === "todas" ? "Todas" : ETIQUETAS[f]}
                </button>
              ))}
            </div>

            {error && (
              <p role="alert" className="mt-6 text-sm text-[#b06a75]">
                {error}
              </p>
            )}

            {/* Galería de fotografías */}

            {cargando ? (
              <p className="mt-10 text-center text-sm text-ink/50">
                Cargando fotografías…
              </p>
            ) : visibles.length === 0 ? (
              <p className="mt-10 text-center text-sm text-ink/50">
                No hay fotografías en esta vista todavía.
              </p>
            ) : (
              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {visibles.map((foto) => (
                  <article
                    key={foto.id}
                    className="border border-sky bg-paper"
                  >
                    <div className="relative aspect-square overflow-hidden bg-mist">
                      {foto.tipo.startsWith("video") ? (
                        <video
                          src={foto.url}
                          className="h-full w-full object-cover"
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={foto.url}
                          alt={foto.nombre_archivo}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      )}

                      <span
                        className={cn(
                          "absolute left-2 top-2 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em]",
                          foto.estado === "aprobada" &&
                            "bg-steel text-paper",
                          foto.estado === "pendiente" &&
                            "bg-[#e8dcc2] text-deep",
                          foto.estado === "rechazada" &&
                            "bg-[#b06a75] text-paper"
                        )}
                      >
                        {ETIQUETAS[foto.estado]}
                      </span>
                    </div>

                    <div className="p-4">
                      <p className="truncate text-sm font-medium text-ink">
                        {foto.nombre_invitado ?? "Invitado"}
                      </p>

                      <p className="mt-0.5 text-xs text-ink/55">
                        {new Date(foto.creado_en).toLocaleDateString(
                          "es-MX",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}{" "}
                        · {formatoTamano(foto.tamano)}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {foto.estado !== "aprobada" && (
                          <button
                            type="button"
                            onClick={() => cambiarEstado(foto, "aprobada")}
                            className="rounded-full bg-steel px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-paper transition-colors hover:bg-deep"
                          >
                            Aprobar
                          </button>
                        )}

                        {foto.estado !== "rechazada" && (
                          <button
                            type="button"
                            onClick={() => cambiarEstado(foto, "rechazada")}
                            className="rounded-full border border-[#b06a75]/50 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#b06a75] transition-colors hover:bg-[#b06a75] hover:text-paper"
                          >
                            Rechazar
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => descargar(foto)}
                          className="rounded-full border border-steel/40 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-steel transition-colors hover:border-steel hover:bg-mist"
                        >
                          Descargar
                        </button>

                        {confirmandoBorrado === foto.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => borrar(foto)}
                              className="rounded-full bg-[#b06a75] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-paper"
                            >
                              Confirmar
                            </button>

                            <button
                              type="button"
                              onClick={() => setConfirmandoBorrado(null)}
                              className="rounded-full border border-steel/40 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-steel"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmandoBorrado(foto.id)}
                            className="rounded-full border border-steel/40 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-steel transition-colors hover:border-[#b06a75] hover:text-[#b06a75]"
                          >
                            Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Volver a la invitación */}

        <a
          href="#/"
          className="mt-12 inline-block text-sm text-steel underline underline-offset-4"
        >
          Volver a la invitación
        </a>
      </div>
    </main>
  );
}
