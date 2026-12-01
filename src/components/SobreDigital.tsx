import { useEffect, useState } from "react";
import { cn } from "../utils/cn";

const logo = "/assets/images/logo.webp";
const corner = "/assets/images/floral-corner.webp";

type Fase = "cerrado" | "abriendo" | "saliendo";

/** Flor de cinco pétalos para las ramitas del sobre. */
function Flor({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          rx={r * 0.55}
          ry={r}
          cy={-r * 0.72}
          transform={`rotate(${a})`}
          fill="#fdfbf5"
        />
      ))}
      <circle r={r * 0.3} fill="#e8dcc2" />
    </g>
  );
}

/** Ramita de flores blancas y hojas azul grisáceo. */
function Ramita({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 170 96" fill="none" aria-hidden className={cn("h-auto w-full", className)}>
      <path d="M4 62c30-17 56-19 84-10 22 7 42 5 62-11" stroke="#f8fcfe" strokeWidth="1.5" />
      <path
        d="M28 54c7-14 16-23 30-30M58 52c5-12 14-20 26-24M96 54c9-8 18-12 30-13M120 47c7-7 14-10 24-10"
        stroke="#eef8fc"
        strokeWidth="1.2"
      />
      <g fill="#9db7c8">
        <ellipse cx="50" cy="63" rx="11" ry="4.6" transform="rotate(-28 50 63)" />
        <ellipse cx="80" cy="66" rx="10" ry="4.2" transform="rotate(22 80 66)" />
        <ellipse cx="112" cy="57" rx="10" ry="4.4" transform="rotate(-16 112 57)" />
        <ellipse cx="32" cy="61" rx="9" ry="3.8" transform="rotate(26 32 61)" />
        <ellipse cx="140" cy="39" rx="9" ry="3.6" transform="rotate(-42 140 39)" />
      </g>
      <g fill="#8eaabc">
        <ellipse cx="66" cy="44" rx="8.6" ry="3.6" transform="rotate(-48 66 44)" />
        <ellipse cx="104" cy="38" rx="8" ry="3.4" transform="rotate(36 104 38)" />
      </g>
      <Flor x={24} y={19} r={5.6} />
      <Flor x={43} y={6} r={4.4} />
      <Flor x={64} y={16} r={5} />
      <Flor x={84} y={9} r={4} />
      <Flor x={134} y={17} r={5.2} />
      <Flor x={152} y={31} r={4.2} />
      <Flor x={110} y={22} r={3.6} />
      <Flor x={12} y={36} r={3.4} />
    </svg>
  );
}

const panelShadow = "0 30px 60px -28px rgba(32,66,89,0.55)";

export default function SobreDigital({ onEntrar }: { onEntrar: () => void }) {
  const [fase, setFase] = useState<Fase>("cerrado");
  const abierto = fase !== "cerrado";

  // Bloquea el desplazamiento de la invitación mientras la portada está visible.
  useEffect(() => {
    if (fase === "saliendo") return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previo;
    };
  }, [fase]);

  // La solapa se abre y la tarjeta se eleva.
  useEffect(() => {
    if (fase !== "abriendo") return;
    const id = window.setTimeout(() => setFase("saliendo"), 1200);
    return () => window.clearTimeout(id);
  }, [fase]);

  // Desvanecido final: se entra a la invitación.
  useEffect(() => {
    if (fase !== "saliendo") return;
    const id = window.setTimeout(onEntrar, 700);
    return () => window.clearTimeout(id);
  }, [fase, onEntrar]);

  const abrir = () => {
    if (fase === "cerrado") setFase("abriendo");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sobre de la invitación de Samaria y José"
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-y-auto overflow-x-hidden px-5 py-8 transition-opacity duration-700",
        fase === "saliendo" ? "pointer-events-none opacity-0" : "opacity-100"
      )}
      style={{
        background:
          "radial-gradient(ellipse 85% 65% at 50% 6%, #fcfdff 0%, #eaf5fc 40%, #d7e9f4 100%)",
      }}
    >
      <div aria-hidden className="grain pointer-events-none fixed inset-0 opacity-[0.05] mix-blend-multiply" />
      <img
        src={corner}
        alt=""
        aria-hidden
        className="pointer-events-none fixed -left-10 -top-2 w-36 mix-blend-multiply opacity-80 sm:w-52 md:-left-4 md:w-64"
      />
      <img
        src={corner}
        alt=""
        aria-hidden
        className="pointer-events-none fixed -bottom-2 -right-10 w-36 rotate-180 mix-blend-multiply opacity-70 sm:w-52 md:-right-4 md:w-64"
      />

      <div className="relative my-auto flex w-full max-w-[600px] flex-col items-center">
        {/* encabezado */}
        <div className="mb-6 text-center md:mb-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-steel/80">
            Para nuestros invitados
          </p>
          <p className="mt-2 font-script text-4xl leading-none text-deep md:text-5xl">
            Samaria &amp; José
          </p>
          <p className="mt-2 text-[10px] uppercase tracking-[0.35em] text-steel/70">
            Sábado · 13 · 03 · 2027
          </p>
        </div>

        {/* sobre */}
        <div
          className={cn("env relative isolate mt-10 w-full max-w-[min(92vw,520px)] select-none sm:mt-12", abierto && "env-open")}
          style={{ aspectRatio: "3 / 2" }}
        >
          {/* sombra proyectada */}
          <div
            aria-hidden
            className="absolute inset-x-6 -bottom-3 h-7 rounded-[50%] bg-[#5c7d92]/35 blur-xl md:-bottom-5 md:h-9"
          />

          {/* cuerpo del sobre */}
          <div
            className="env-shell absolute inset-0 z-0 overflow-hidden rounded-[9px] ring-1 ring-white/50"
            style={{
              background: "linear-gradient(155deg,#d8e8f2 0%,#c6dbe8 50%,#b6cddd 100%)",
              boxShadow: panelShadow,
            }}
          >
            {/* textura del papel */}
            <div aria-hidden className="grain absolute inset-0 opacity-[0.14] mix-blend-multiply" />
          </div>

          {/* La tarjeta vive en su propia capa para que solo sobresalga la parte extraída. */}
          <div className="env-letter absolute left-[7.5%] right-[7.5%] top-[12%] flex flex-col items-center justify-center rounded-[3px] bg-[linear-gradient(180deg,#ffffff,#f6fafd)] px-4 py-6 text-center shadow-[0_16px_35px_-18px_rgba(32,66,89,0.45)] ring-1 ring-[#d3e5f0] sm:px-6 sm:py-8">
            <img
              src={logo}
              alt=""
              aria-hidden
              className="h-12 w-auto object-contain sm:h-16 md:h-20"
            />
            <p className="mt-2 font-script text-3xl leading-none text-steel sm:text-4xl">
              Nos casamos
            </p>
            <h2 className="mt-1.5 font-display text-[clamp(1.5rem,6vw,2.3rem)] font-semibold leading-tight tracking-tight text-deep">
              Samaria <span className="font-script text-powder">&amp;</span> José
            </h2>
            <div className="mt-2 flex items-center justify-center gap-2.5">
              <span className="h-px w-7 bg-baby sm:w-10" />
              <p className="text-[9px] font-medium uppercase tracking-[0.28em] text-steel sm:text-[10px]">
                13 · 03 · 2027
              </p>
              <span className="h-px w-7 bg-baby sm:w-10" />
            </div>
          </div>

          {/* Los pliegues permanecen por delante de la invitación mientras esta sale. */}
          <div className="env-panels pointer-events-none absolute inset-0 z-20">
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(0 0, 50% 35%, 0 100%)",
                  background: "linear-gradient(110deg,#d3e4f0 0%,#c2d8e6 100%)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(100% 0, 50% 35%, 100% 100%)",
                  background: "linear-gradient(250deg,#c6dbe9 0%,#b2cadb 100%)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(0 100%, 50% 35%, 100% 100%)",
                  background: "linear-gradient(180deg,#cfe2ef 0%,#b9d0e0 100%)",
                }}
              />
              {/* pliegues */}
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(0 0, 50% 35%, 0 100%)",
                  background: "linear-gradient(100deg,rgba(255,255,255,0.35),transparent 55%)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(100% 0, 50% 35%, 100% 100%)",
                  background: "linear-gradient(260deg,rgba(38,76,100,0.18),transparent 60%)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(0 100%, 50% 35%, 100% 100%)",
                  background: "linear-gradient(180deg,rgba(255,255,255,0.18),transparent 45%)",
                }}
              />
          </div>

            {/* ramitas a los lados del sello */}
            <div className="env-detail pointer-events-none absolute left-[8%] top-[58%] z-40 w-[26%] max-w-[112px] -translate-y-1/2">
              <Ramita />
            </div>
            <div className="env-detail pointer-events-none absolute right-[8%] top-[58%] z-40 w-[26%] max-w-[112px] -translate-y-1/2 scale-x-[-1]">
              <Ramita />
            </div>

            {/* solapa superior */}
            <div aria-hidden className="env-flap absolute inset-x-0 top-0 h-[59%]">
              <div
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  background: "linear-gradient(178deg,#dcebf4 0%,#c7dce9 55%,#b6cddd 100%)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.75)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0"
                style={{
                  clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  background:
                    "linear-gradient(100deg,rgba(255,255,255,0.32) 0%,transparent 35%,transparent 64%,rgba(40,80,105,0.14) 100%)",
                }}
              />
              <div
                aria-hidden
                className="absolute inset-0 opacity-50"
                style={{
                  clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  backgroundImage:
                    "repeating-linear-gradient(112deg, rgba(255,255,255,0.16) 0 1px, transparent 1px 10px)",
                }}
              />
            </div>

            {/* sello de cera */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                abrir();
              }}
              aria-label="Abrir la invitación tocando el sello"
              className="env-seal group absolute left-1/2 top-[58%] z-[60] flex h-[clamp(74px,17vw,104px)] w-[clamp(74px,17vw,104px)] items-center justify-center rounded-[48%_52%_46%_54%/54%_47%_53%_46%] ring-1 ring-[#fdf8ec]/80 transition-[filter] duration-300 hover:brightness-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-steel"
              style={{
                background:
                  "radial-gradient(circle at 34% 24%, #fffdf7 0%, #f6ecd9 34%, #e6d5b6 68%, #cdb993 100%)",
                boxShadow:
                  "0 12px 22px -8px rgba(78,62,38,0.55), inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -6px 12px rgba(150,120,80,0.32)",
              }}
            >
              <span aria-hidden className="absolute inset-[8%] rounded-full border border-[#c9b28a]/60" />
              <span aria-hidden className="absolute inset-[15%] rounded-full border border-dashed border-[#c9b28a]/45" />
              <svg viewBox="0 0 60 60" aria-hidden className="relative h-[60%] w-[60%] text-[#b3976c]">
                <path
                  d="M21 44c5-8 10-14 18-20M27 34c-4-1-7-4-7-8M32 28c1-4 4-7 8-8M36 24c-3-4-3-8-1-12"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  fill="none"
                  strokeLinecap="round"
                />
                <g fill="currentColor" opacity="0.9">
                  <circle cx="18" cy="24" r="1.9" />
                  <circle cx="15" cy="19.5" r="1.3" />
                  <circle cx="21" cy="19" r="1.5" />
                  <circle cx="41" cy="19" r="1.9" />
                  <circle cx="44" cy="14" r="1.3" />
                  <circle cx="39" cy="13" r="1.2" />
                  <circle cx="29" cy="14" r="1.5" />
                  <circle cx="33" cy="9.5" r="1.2" />
                  <circle cx="20" cy="15" r="1.1" />
                </g>
                <g fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.75">
                  <ellipse cx="24" cy="36" rx="4" ry="1.7" transform="rotate(-30 24 36)" />
                  <ellipse cx="33" cy="30" rx="3.6" ry="1.5" transform="rotate(25 33 30)" />
                </g>
              </svg>
              <span
                aria-hidden
                className="seal-ring pointer-events-none absolute inset-[-12%] rounded-full border border-[#fffdf6]/70"
              />
            </button>
        </div>

        {/* indicación */}
        <div
          className={cn(
            "mt-10 flex flex-col items-center gap-1.5 text-center transition-all duration-500 md:mt-12",
            abierto ? "translate-y-1 opacity-0" : "opacity-100"
          )}
        >
          <span className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-steel/50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-steel" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-steel">
              Toca el sello para abrir
            </span>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-steel/50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-steel" />
            </span>
          </span>
          <span className="font-script text-2xl leading-none text-powder/90">con cariño…</span>
        </div>
      </div>
    </div>
  );
}
