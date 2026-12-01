import { useState } from "react";
import Reveal from "./Reveal";

const TARJETA = "5204160413057766";
const TARJETA_PRETTY = "5204 1604 1305 7766";

const MESAS = [
  { name: "CIMACO", url: "https://mdr.cimaco.com.mx/evento/47128" },
  { name: "Liverpool", url: "https://mesaderegalos.liverpool.com.mx/milistaderegalos/51946791" },
  { name: "Amazon", url: "https://www.amazon.com.mx/wedding/guest-view/3L0AJFK47Y9UL" },
];

export default function Regalos() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TARJETA);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="regalos" className="scroll-mt-20 border-y border-sky bg-mist/50 py-24 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <Reveal className="text-center lg:text-left">
          <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-baby bg-paper shadow-[0_20px_45px_-25px_rgba(23,55,79,0.45)] lg:mx-0">
            <svg width="52" height="52" viewBox="0 0 52 52" fill="none" stroke="#4e86a6" strokeWidth="1.5">
              <rect x="6" y="14" width="40" height="28" rx="2" />
              <path d="M6 16 L 26 32 L 46 16" />
              <path
                d="M26 10 C 23 6, 17 7, 18 12 c 0.5 3, 5 4, 8 4 3 0, 7.5 -1, 8 -4 1 -5, -5 -6, -8 -2 Z"
                stroke="#7fbadf"
              />
            </svg>
          </div>
          <p className="mt-6 font-script text-4xl text-steel">con cariño</p>
          <h2 className="mt-1 font-display text-4xl font-semibold tracking-tight text-deep md:text-5xl">
            Mesa de regalos
          </h2>
        </Reveal>

        <Reveal delay={140}>
          <p className="max-w-xl leading-relaxed text-ink/70">
            Tu presencia es el mejor regalo que podemos pedir. Si además deseas tener un detalle
            con nosotros, estas son las opciones:
          </p>

          <div className="mt-8 border-t border-sky">
            {/* sobres */}
            <div className="flex flex-col gap-2 border-b border-sky py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-deep">Lluvia de sobres</h3>
                <p className="text-sm text-ink/65">Habrá un buzón elegante el día de la boda.</p>
              </div>
              <span className="shrink-0 font-script text-2xl text-steel">el gran día</span>
            </div>

            {/* transferencia electrónica */}
            <div className="flex flex-col gap-4 border-b border-sky py-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-deep">
                  Transferencia electrónica
                </h3>
                <p className="mt-1 font-mono text-base tracking-[0.08em] text-ink/85">
                  {TARJETA_PRETTY}
                </p>
                <p className="mt-0.5 text-sm text-ink/65">
                  Banamex · Titular: <strong className="font-medium text-ink">Avitia Alvarado José Manuel</strong>
                </p>
              </div>
              <button
                onClick={copy}
                className={
                  "shrink-0 rounded-full px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 " +
                  (copied
                    ? "bg-baby text-deep"
                    : "border border-steel text-steel hover:bg-steel hover:text-paper")
                }
              >
                {copied ? "¡Copiada!" : "Copiar número"}
              </button>
            </div>

            {/* mesas de regalo */}
            <div className="py-5">
              <h3 className="font-display text-xl font-semibold text-deep">Mesas de regalo</h3>
              <p className="mt-1 text-sm text-ink/65">
                Elige tu tienda favorita y busca el evento de <strong className="font-medium text-ink">Samaria &amp; José</strong>:
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {MESAS.map((m) => (
                  <a
                    key={m.name}
                    href={m.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2 rounded-full border border-steel bg-paper px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-steel transition-all duration-300 hover:bg-steel hover:text-paper"
                  >
                    {m.name}
                    <svg
                      className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M4 12 L 12 4 M 6 4 h 6 v 6" />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
