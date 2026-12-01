import { Ornament } from "./SectionHeading";

const logo = "/assets/images/logo-blanco.webp";

const LINKS = [
  { href: "#invitacion", label: "Invitación" },
  { href: "#detalles", label: "El gran día" },
  { href: "#itinerario", label: "Itinerario" },
  { href: "#dresscode", label: "Dress code" },
  { href: "#galeria", label: "Galería" },
  { href: "#recuerdos", label: "Álbum" },
  { href: "#rsvp", label: "RSVP" },
  { href: "#/admin", label: "Panel de los novios" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-deep pb-10 pt-20 text-mist md:pt-28">
      {/* watermark */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-10 top-1/2 -translate-y-1/2 select-none font-script text-[18rem] leading-none text-paper/5 md:text-[26rem]"
      >
        J&amp;S
      </span>

      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
        <img
          src={logo}
          alt="Logo de la boda de Samaria y José"
          className="h-44 w-44 object-contain md:h-56 md:w-56"
        />
        <p className="mt-8 font-script text-6xl text-baby md:text-7xl">Samaria &amp; José</p>

        <div className="mt-6 opacity-70">
          <Ornament />
        </div>

        <p className="mt-6 text-[12px] uppercase tracking-[0.35em] text-mist/80">
          Sábado · 13 · 03 · 2027
        </p>
        <p className="mt-2 font-display text-lg italic text-baby/90">
          Parroquia Santa Inés · Salón Metropolitan
        </p>

        <a
          href="#galeria"
          className="mt-8 rounded-full border border-baby/40 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-baby transition-all duration-300 hover:bg-baby hover:text-deep"
        >
          #SamariayJose2027
        </a>

        <nav className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[11px] uppercase tracking-[0.22em] text-mist/60 transition-colors duration-300 hover:text-baby"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="mt-12 w-full border-t border-mist/15 pt-8">
          <p className="text-xs tracking-wide text-mist/50">
            Hecho con amor, en espera del gran día ·{" "}
            <a href="#inicio" className="text-baby/80 underline decoration-baby/30 underline-offset-4 transition-colors hover:text-baby">
              volver arriba ↑
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
