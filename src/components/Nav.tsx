import { useEffect, useState } from "react";
import { cn } from "../utils/cn";

const logo = "/assets/images/logo.webp";

const LINKS = [
  { href: "#invitacion", label: "Invitación" },
  { href: "#detalles", label: "El gran día" },
  { href: "#itinerario", label: "Itinerario" },
  { href: "#galeria", label: "Galería" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-sky bg-paper/90 py-3 shadow-[0_10px_40px_-20px_rgba(23,55,79,0.25)] backdrop-blur-md"
            : "bg-transparent py-5"
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
          <a href="#inicio" className="group flex items-center gap-3" aria-label="Samaria y José — inicio">
            <img
              src={logo}
              alt="Logo de la boda de Samaria y José"
              width={64}
              height={96}
              fetchPriority="high"
              decoding="async"
              className="h-14 w-14 object-contain transition-transform duration-300 group-hover:scale-105 md:h-16 md:w-16"
            />
            <span className="hidden text-[11px] uppercase tracking-[0.3em] text-steel/70 sm:inline">
              13 · 03 · 2027
            </span>
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="group relative text-[12px] font-medium uppercase tracking-[0.2em] text-ink/80 transition-colors hover:text-steel"
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-powder transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            ))}
            <a
              href="#rsvp"
              className="rounded-full border border-steel px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-steel transition-all duration-300 hover:bg-steel hover:text-paper"
            >
              Confirmar
            </a>
            
                        <a
              href="#/admin"
              className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink/50 transition-colors hover:text-steel"
            >
              Novios
            </a>
          </nav>

          {/* mobile burger */}
          <button
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen(!open)}
            className="relative z-50 flex h-10 w-10 items-center justify-center md:hidden"
          >
            <span
              className={cn(
                "absolute h-px w-6 bg-deep transition-all duration-300",
                open ? "rotate-45" : "-translate-y-1.5"
              )}
            />
            <span
              className={cn(
                "absolute h-px w-6 bg-deep transition-all duration-300",
                open ? "-rotate-45" : "translate-y-1.5"
              )}
            />
          </button>
        </div>
      </header>

      {/* mobile overlay menu */}
      <div
        className={cn(
          "fixed inset-0 z-40 flex flex-col items-center justify-center gap-8 bg-ice/97 backdrop-blur-sm transition-all duration-500 md:hidden",
          open ? "visible opacity-100" : "invisible opacity-0"
        )}
      >
        {LINKS.map((l, i) => (
          <a
            key={l.href}
            href={l.href}
            onClick={() => setOpen(false)}
            className={cn(
              "font-display text-4xl font-medium text-deep transition-all duration-500 hover:italic hover:text-steel",
              open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            )}
            style={{ transitionDelay: open ? `${100 + i * 70}ms` : "0ms" }}
          >
            {l.label}
          </a>
        ))}
        <a
          href="#rsvp"
          onClick={() => setOpen(false)}
          className={cn(
            "mt-4 rounded-full bg-steel px-8 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-paper transition-all duration-500",
            open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          )}
          style={{ transitionDelay: open ? "500ms" : "0ms" }}
        >
          Confirmar asistencia
        </a>
                <a
          href="#/admin"
          onClick={() => setOpen(false)}
          className={cn(
            "text-xs font-medium uppercase tracking-[0.25em] text-ink/60 transition-all duration-500 hover:text-steel",
            open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          )}
          style={{ transitionDelay: open ? "570ms" : "0ms" }}
        >
          Acceso para novios
        </a>
      </div>
    </>
  );
}
