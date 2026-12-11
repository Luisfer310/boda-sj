import { useMemo, useState, type CSSProperties } from "react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { cn } from "../utils/cn";
import { enlaceWaMe } from "../lib/whatsapp";
import { guardarConfirmacionRSVP } from "../lib/supabase";

const corner = "/assets/images/floral-corner.webp";

/** Número del novio (WhatsApp). Formato internacional sin espacios ni signos. */
export const WHATSAPP_NOVIO = "526672430592";
export const WHATSAPP_VISIBLE = "667 243 0592";

type FormState = {
  nombre: string;
  asistencia: "" | "si" | "no";
  invitados: string;
  restricciones: string;
  mensaje: string;
};

const INITIAL: FormState = {
  nombre: "",
  asistencia: "",
  invitados: "1",
  restricciones: "",
  mensaje: "",
};

const CONFETTI_COLORS = ["#a9d7ee", "#7fbadf", "#cfe8f6", "#4e86a6", "#2a4c68"];

function etiquetaPersonas(n: string) {
  const v = Number(n);
  if (v <= 1) return "1 persona (solo yo)";
  return `${v} personas`;
}

/** Construye el mensaje que llegará al WhatsApp del novio. */
export function mensajeConfirmacion(f: FormState) {
  const asistira = f.asistencia === "si";
  const lineas = [
    "¡Hola Samaria y José! Confirmo mi asistencia a su boda.",
    "",
    `*Nombre:* ${f.nombre.trim()}`,
    `*Asistencia:* ${asistira ? "Sí, ahí estaré" : "No podré asistir"}`,
  ];
  if (asistira) {
    lineas.push(`*Personas que confirman:* ${etiquetaPersonas(f.invitados)}`);
    if (f.restricciones.trim())
      lineas.push(`*Restricciones alimentarias:* ${f.restricciones.trim()}`);
  }
  if (f.mensaje.trim()) lineas.push("", `*Mensaje:* ${f.mensaje.trim()}`);
  lineas.push("", "¡Nos vemos el 13 de marzo!", "#SamariayJose2027");
  return lineas.join("\n");
}

export default function Rsvp() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [sent, setSent] = useState<FormState | null>(null);
  const [waUrl, setWaUrl] = useState("");
  const [falloEnvio, setFalloEnvio] = useState(false);

  const confetti = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        tx: (Math.random() * 2 - 1) * 170,
        ty: -30 - Math.random() * 150,
        r: (Math.random() * 2 - 1) * 380,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 5 + Math.random() * 6,
        delay: Math.random() * 120,
        round: Math.random() > 0.5,
      })),
    [sent]
  );

  const set = (key: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
  e.preventDefault();

  const next: typeof errors = {};

  if (form.nombre.trim().length < 3) {
    next.nombre = "Cuéntanos tu nombre completo";
  }

  if (!form.asistencia) {
    next.asistencia = "Elige una opción, por favor";
  }

  setErrors(next);

  if (Object.keys(next).length > 0) return;

  const texto = mensajeConfirmacion(form);
  const enlace = enlaceWaMe(texto);

  try {
    await guardarConfirmacionRSVP({
      nombre: form.nombre,
      asistencia: form.asistencia as "si" | "no",
      personas: Number(form.invitados),
      restricciones: form.asistencia === "si" ? form.restricciones : "",
      mensaje: form.mensaje,
    });

    setWaUrl(enlace);
    setSent(form);
    setFalloEnvio(true);
  } catch (error) {
    console.error(error);
    alert("No pudimos guardar tu confirmación. Inténtalo nuevamente.");
  }
};

  return (
    <section id="rsvp" className="relative scroll-mt-20 overflow-hidden bg-ice py-24 md:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 110%, rgba(169,215,238,0.35) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-3xl px-6">
        <SectionHeading
          script="te esperamos"
          title="Confirma tu asistencia"
          subtitle="Debido al espacio limitado, solo podremos recibir a invitados adultos en nuestra boda. ¡Gracias por comprender!"
        />

        <Reveal>
          <div className="relative border border-sky bg-paper p-7 shadow-[0_35px_80px_-45px_rgba(23,55,79,0.5)] md:p-12">
            {/* arreglo floral recortado dentro de la tarjeta */}
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
              <img
                src={corner}
                alt=""
                className="absolute right-0 top-0 w-24 rotate-90 mix-blend-multiply opacity-70 md:w-32"
              />
            </div>

            {sent ? (
              <div className="pop-in relative flex flex-col items-center py-6 text-center">
                {/* confetti burst */}
                <div aria-hidden className="pointer-events-none absolute left-1/2 top-14 h-0 w-0">
                  {confetti.map((c, i) => (
                    <span
                      key={i}
                      className="confetti"
                      style={
                        {
                          width: c.size,
                          height: c.size * (c.round ? 1 : 1.6),
                          backgroundColor: c.color,
                          borderRadius: c.round ? "50%" : "1px",
                          animationDelay: `${c.delay}ms`,
                          "--tx": `${c.tx}px`,
                          "--ty": `${c.ty}px`,
                          "--r": `${c.r}deg`,
                        } as CSSProperties
                      }
                    />
                  ))}
                </div>

                <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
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

                <p className="mt-6 font-script text-4xl text-steel">
                  {sent.asistencia === "si" ? "¡Nos vemos ahí!" : "Te extrañaremos"}
                </p>
                <h3 className="mt-1 font-display text-3xl font-semibold text-deep">
                  Gracias, {sent.nombre.split(" ")[0]}
                </h3>
                <p className="mt-4 max-w-md leading-relaxed text-ink/70">
                  {sent.asistencia === "si" ? (
                    <>
                      Confirmamos{" "}
                      <strong className="font-medium text-ink">
                        {etiquetaPersonas(sent.invitados)}
                      </strong>{" "}
                      a tu nombre para el sábado 13 de marzo.
                    </>
                  ) : (
                    <>
                      Lamentamos que no puedas acompañarnos — guardaremos un pedazo de pastel y
                      muchas fotos para ti.
                    </>
                  )}
                </p>

                <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-mist px-5 py-2 text-xs font-medium text-steel">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.28-1.38a9.9 9.9 0 004.76 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.04c-.24.68-1.42 1.31-1.95 1.36-.5.05-.97.23-3.28-.68-2.77-1.1-4.53-3.94-4.66-4.12-.14-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.24-.27.53-.34.7-.34.18 0 .35 0 .5.01.16.01.38-.06.6.46.22.53.76 1.83.83 1.96.07.14.12.3.02.48-.09.18-.14.29-.27.45-.14.16-.29.35-.41.47-.14.14-.28.28-.12.55.16.27.72 1.18 1.54 1.91 1.06.94 1.95 1.23 2.22 1.37.27.14.43.12.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.22.6-.13.25.09 1.57.74 1.84.87.27.14.45.2.51.32.06.11.06.65-.18 1.33z" />
                  </svg>
                  {falloEnvio
                    ? "Tu confirmación quedó registrada; reenvíala con el botón de abajo."
                    : "Confirmación enviada al WhatsApp de los novios"}
                </p>

                {falloEnvio && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-3 rounded-full bg-[#25D366] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white transition-all duration-300 hover:bg-[#1da851]"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.28-1.38a9.9 9.9 0 004.76 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.04c-.24.68-1.42 1.31-1.95 1.36-.5.05-.97.23-3.28-.68-2.77-1.1-4.53-3.94-4.66-4.12-.14-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.24-.27.53-.34.7-.34.18 0 .35 0 .5.01.16.01.38-.06.6.46.22.53.76 1.83.83 1.96.07.14.12.3.02.48-.09.18-.14.29-.27.45-.14.16-.29.35-.41.47-.14.14-.28.28-.12.55.16.27.72 1.18 1.54 1.91 1.06.94 1.95 1.23 2.22 1.37.27.14.43.12.59-.07.16-.18.68-.79.86-1.07.18-.27.36-.22.6-.13.25.09 1.57.74 1.84.87.27.14.45.2.51.32.06.11.06.65-.18 1.33z" />
                    </svg>
                    Abrir WhatsApp para enviarla
                  </a>
                )}

                <button
                  onClick={() => {
                    setSent(null);
                    setForm(INITIAL);
                    setFalloEnvio(false);
                  }}
                  className="mt-6 rounded-full border border-steel/40 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-steel transition-all duration-300 hover:border-steel hover:bg-mist"
                >
                  Editar mi respuesta
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <label htmlFor="nombre" className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.25em] text-steel">
                      Nombre completo
                    </label>
                    <input
                      id="nombre"
                      type="text"
                      value={form.nombre}
                      onChange={(e) => set("nombre", e.target.value)}
                      placeholder="Ej. María Fernández López"
                      className="field"
                    />
                    {errors.nombre && <p className="mt-1.5 text-xs text-[#b06a75]">{errors.nombre}</p>}
                  </div>

                </div>

                <div className="mt-8">
                  <span className="mb-3 block text-[11px] font-semibold uppercase tracking-[0.25em] text-steel">
                    ¿Podrás acompañarnos?
                  </span>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(
                      [
                        { v: "si", t: "Sí, no me lo pierdo", s: "Ahí estaré con el corazón" },
                        { v: "no", t: "No podré asistir", s: "Los acompañaré a la distancia" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => set("asistencia", opt.v)}
                        className={cn(
                          "border p-4 text-left transition-all duration-300",
                          form.asistencia === opt.v
                            ? "border-steel bg-mist shadow-[inset_0_0_0_1px_var(--color-steel)]"
                            : "border-sky hover:border-powder"
                        )}
                        aria-pressed={form.asistencia === opt.v}
                      >
                        <span className="flex items-center justify-between">
                          <span className="font-display text-lg font-semibold text-deep">{opt.t}</span>
                          <span
                            className={cn(
                              "flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300",
                              form.asistencia === opt.v
                                ? "border-steel bg-steel text-paper"
                                : "border-powder text-transparent"
                            )}
                          >
                            <svg width="10" height="8" viewBox="0 0 10 8" fill="none" stroke="currentColor" strokeWidth="1.8">
                              <path d="M1 4l3 3 5-6" />
                            </svg>
                          </span>
                        </span>
                        <span className="mt-0.5 block text-xs text-ink/55">{opt.s}</span>
                      </button>
                    ))}
                  </div>
                  {errors.asistencia && (
                    <p className="mt-1.5 text-xs text-[#b06a75]">{errors.asistencia}</p>
                  )}
                </div>

                {form.asistencia === "si" && (
                  <div className="pop-in mt-8 space-y-8">
                    <div>
                      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.25em] text-steel">
                        ¿Cuántas personas confirman?
                      </span>
                      <p className="text-sm text-ink/55">Incluyéndote a ti. Así preparamos lugares y menú.</p>
                      <div className="mt-4 flex items-center justify-center gap-6">
                        <button
                          type="button"
                          aria-label="Menos personas"
                          onClick={() =>
                            set("invitados", String(Math.max(1, Number(form.invitados) - 1)))
                          }
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-steel text-xl text-steel transition-colors hover:bg-steel hover:text-paper"
                        >
                          −
                        </button>
                        <div className="min-w-[5.5rem] text-center">
                          <span className="font-display text-5xl font-semibold tabular-nums text-deep">
                            {form.invitados}
                          </span>
                          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-steel">
                            {Number(form.invitados) === 1 ? "persona" : "personas"}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label="Más personas"
                          onClick={() =>
                            set("invitados", String(Math.min(20, Number(form.invitados) + 1)))
                          }
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-steel text-xl text-steel transition-colors hover:bg-steel hover:text-paper"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="restricciones" className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.25em] text-steel">
                        Restricciones alimentarias
                      </label>
                      <input
                        id="restricciones"
                        type="text"
                        value={form.restricciones}
                        onChange={(e) => set("restricciones", e.target.value)}
                        placeholder="Vegetariano, alergias, etc."
                        className="field"
                      />
                    </div>
                  </div>
                )}

                <div className="mt-8">
                  <label htmlFor="mensaje" className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.25em] text-steel">
                    Un mensajito para los novios <span className="normal-case tracking-normal text-ink/40">(opcional)</span>
                  </label>
                  <textarea
                    id="mensaje"
                    rows={3}
                    value={form.mensaje}
                    onChange={(e) => set("mensaje", e.target.value)}
                    placeholder="Les mandamos todo nuestro cariño…"
                    className="field resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="group mt-10 flex w-full items-center justify-center gap-3 rounded-full bg-steel py-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-paper transition-all duration-300 hover:bg-deep hover:shadow-[0_15px_35px_-15px_rgba(23,55,79,0.6)]"
                >
                  Enviar confirmación
                  <svg
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    viewBox="0 0 16 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M0 6h14M9 1l5 5-5 5" />
                  </svg>
                </button>

                <p className="mt-3 text-center text-xs text-ink/55">
                  Tu confirmación llega automáticamente al {WHATSAPP_VISIBLE}, sin abrir la aplicación.
                </p>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
