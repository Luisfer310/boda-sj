import { useEffect, useState } from "react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { FOTOS_SESION } from "../data/fotos";
const spray = "/assets/images/floral-spray.webp";

const FOTOS = FOTOS_SESION;

function EstadoVacio() {
  return (
    <Reveal>
      <div className="relative mx-auto max-w-2xl overflow-hidden border border-sky bg-ice px-8 py-16 text-center md:px-14">
        <img
          src={spray}
          alt=""
          aria-hidden
          className="pointer-events-none mx-auto mb-6 w-64 mix-blend-multiply opacity-80"
        />
        <p className="font-script text-4xl text-steel">muy pronto</p>
        <h3 className="mt-2 font-display text-3xl font-semibold text-deep">
          Las fotos de nuestra sesión están en camino
        </h3>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink/65">
          Estamos eligiendo nuestras favoritas. Vuelve pronto para verlas — y guarda tus
          mejores tomas del 13 de marzo para compartirlas con nosotros.
        </p>
      </div>
    </Reveal>
  );
}

export default function Galeria() {
  const [idx, setIdx] = useState<number | null>(null);

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowRight") setIdx((i) => (i === null ? i : (i + 1) % FOTOS.length));
      if (e.key === "ArrowLeft") setIdx((i) => (i === null ? i : (i - 1 + FOTOS.length) % FOTOS.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [idx]);

  return (
    <section id="galeria" className="scroll-mt-20 bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          script="nuestra sesión"
          title="La galería"
          subtitle="Una tarde de luz dorada, ventanales y palmeras. Así nos preparamos para el 13 de marzo."
        />

        {FOTOS.length === 0 ? (
          <EstadoVacio />
        ) : (
          <div className="columns-2 gap-4 md:columns-3 md:gap-5">
            {FOTOS.map((f, i) => (
              <Reveal key={f.name} delay={(i % 3) * 100} className="mb-4 break-inside-avoid md:mb-5">
                <button
                  onClick={() => setIdx(i)}
                  className="group relative block w-full cursor-zoom-in overflow-hidden text-left"
                  aria-label={`Ampliar: ${f.caption}`}
                >
                  <img
                    src={f.src}
                    alt={f.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep/70 via-deep/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="pointer-events-none absolute bottom-0 left-0 right-0 translate-y-3 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    <span className="font-script text-2xl leading-none text-paper">{f.caption}</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal delay={120}>
          <p className="mt-10 text-center text-sm text-ink/60">
            Comparte tus fotos del gran día con{" "}
            <span className="font-medium text-steel">#SamariayJose2027</span>
          </p>
        </Reveal>
      </div>

      {/* lightbox */}
      {idx !== null && FOTOS[idx] && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-deep/92 p-4 backdrop-blur-sm"
          onClick={() => setIdx(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            aria-label="Cerrar"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-baby/50 text-paper transition-colors hover:bg-baby hover:text-deep"
            onClick={() => setIdx(null)}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.6">
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>

          {FOTOS.length > 1 && (
            <>
              <button
                aria-label="Anterior"
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx((i) => (i === null ? i : (i - 1 + FOTOS.length) % FOTOS.length));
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
                  setIdx((i) => (i === null ? i : (i + 1) % FOTOS.length));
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
            <img
              src={FOTOS[idx].src}
              alt={FOTOS[idx].alt}
              className="max-h-[80vh] w-auto max-w-full border-[10px] border-paper shadow-2xl"
            />
            <figcaption className="mt-4 text-center font-script text-3xl text-baby">
              {FOTOS[idx].caption}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
