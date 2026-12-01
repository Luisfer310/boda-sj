import { useState } from "react";
import Reveal from "./Reveal";
import { cn } from "../utils/cn";

const SUGERIDOS = [
  { name: "Cielo", hex: "#cfe8f6", note: "Luz de mañana" },
  { name: "Azul polvo", hex: "#7fbadf", note: "El favorito de Samaria" },
  { name: "Acero", hex: "#4e86a6", note: "Para la tarde" },
  { name: "Bruma", hex: "#9fb4d9", note: "Un toque lavanda" },
];

const EVITAR = [
  { name: "Baby blue", hex: "#a9d7ee", quien: "Madrinas", light: true },
  { name: "Perla", hex: "#e9f3fa", quien: "Madrinas", light: true },
  { name: "Azul marino", hex: "#22395c", quien: "Hombres", light: false },
  { name: "Blanco", hex: "#fdfefe", quien: "Mujeres", light: true },
  { name: "Rojo", hex: "#b8433c", quien: "Mujeres", light: false },
];

export default function DressCode() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <section id="dresscode" className="scroll-mt-20 bg-ice py-24 md:py-32">
      <div className="mx-auto grid max-w-6xl items-start gap-14 px-6 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        {/* left: heading + guidance */}
        <Reveal>
          <p className="font-script text-3xl text-steel md:text-4xl">etiqueta</p>
          <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight text-deep md:text-6xl">
            Código de
            <br />
            vestimenta
          </h2>
          <p className="mt-4 inline-block rounded-full border border-powder/60 px-5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.3em] text-steel">
            Formal Elegante
          </p>

          <p className="mt-7 max-w-md leading-relaxed text-ink/70">
            Queremos verte increíble: trajes bien cortados, vestidos largos y ese toque de
            elegancia que hace especial a una boda. La fiesta sigue hasta tarde, así que elige
            también zapatos con los que puedas bailar.
          </p>
          <p className="mt-4 max-w-md border-l-2 border-powder/70 pl-4 text-sm leading-relaxed text-ink/75">
            El <strong className="font-medium text-ink">azul bebé</strong> y el{" "}
            <strong className="font-medium text-ink">perla</strong> están reservados para nuestras
            madrinas, así que te pedimos elegir otro tono el día de la boda.
          </p>

          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-4 border border-sky bg-paper px-5 py-4 transition-transform duration-300 hover:-translate-y-0.5">
              <svg className="h-6 w-8 shrink-0 text-powder" viewBox="0 0 32 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M2 3 L 13 10 L 2 17 Z" />
                <path d="M30 3 L 19 10 L 30 17 Z" />
                <rect x="13" y="7" width="6" height="6" rx="1.5" />
              </svg>
              <p className="text-sm text-ink/75">
                Caballeros: <strong className="font-medium text-ink">el moño es exclusivo del novio</strong>.
                Corbata siempre bienvenida.
              </p>
            </div>
            <div className="flex items-center gap-4 border border-sky bg-paper px-5 py-4 transition-transform duration-300 hover:-translate-y-0.5">
              <svg className="h-6 w-6 shrink-0 text-powder" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M12 3 v 18 M 7 8 c 0 -3, 10 -3, 10 0" />
                <circle cx="12" cy="21" r="1" fill="currentColor" stroke="none" />
              </svg>
              <p className="text-sm text-ink/75">
                Marzo refresca por la noche: una capa, chal o saco ligero será tu mejor aliado.
              </p>
            </div>
          </div>
        </Reveal>

        {/* right: avoid colors + palette */}
        <div className="space-y-8">
          <Reveal delay={120}>
            <div className="border border-sky bg-paper p-7 shadow-[0_30px_70px_-40px_rgba(23,55,79,0.4)] md:p-9">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-steel">
                Colores a evitar
              </p>
              <p className="mt-1 font-display text-2xl italic text-deep">
                Estos tonos están reservados u ocupados
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {EVITAR.map((c) => (
                  <div key={c.name} className="group flex flex-col items-center gap-2.5">
                    <span
                      className={cn(
                        "relative flex h-16 w-16 items-center justify-center rounded-full border-4 border-ice shadow-[0_10px_25px_-10px_rgba(23,55,79,0.4)] transition-transform duration-300 group-hover:scale-110 md:h-[4.5rem] md:w-[4.5rem]",
                        c.light && "border-sky"
                      )}
                      style={{ backgroundColor: c.hex }}
                    >
                      <svg
                        className={cn(
                          "h-6 w-6 transition-transform duration-300 group-hover:rotate-90",
                          c.light ? "text-steel" : "text-paper/95"
                        )}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      >
                        <path d="M5 5l14 14M19 5L5 19" />
                      </svg>
                    </span>
                    <span className="text-sm font-medium text-ink">{c.name}</span>
                    <span className="-mt-2 rounded-full bg-mist px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-steel">
                      {c.quien}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={220}>
            <div className="border border-sky bg-paper p-7 shadow-[0_30px_70px_-40px_rgba(23,55,79,0.4)] md:p-9">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-steel">
                Tonos que amaremos ver
              </p>
              <p className="mt-1 font-display text-2xl italic text-deep">
                Toca un tono para elegirlo
              </p>

              <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-4">
                {SUGERIDOS.map((s) => (
                  <button
                    key={s.name}
                    onClick={() => setPicked(s.name)}
                    className="group flex flex-col items-center gap-2.5 outline-none"
                    title={s.note}
                  >
                    <span
                      className={cn(
                        "h-14 w-14 rounded-full border-4 border-ice shadow-[0_10px_25px_-10px_rgba(23,55,79,0.4)] transition-all duration-300 group-hover:scale-110 md:h-16 md:w-16",
                        picked === s.name && "scale-110 ring-2 ring-steel ring-offset-4 ring-offset-paper"
                      )}
                      style={{ backgroundColor: s.hex }}
                    />
                    <span className="text-center text-xs font-medium leading-tight text-ink">
                      {s.name}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-7 border-t border-sky pt-4 text-center">
                <p className="min-h-[2rem] font-script text-2xl text-steel">
                  {picked ? `${picked} — elección perfecta ✓` : "Aún no eliges tu tono…"}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
