import { useEffect, useState, type CSSProperties } from "react";
import { useCountdown } from "../hooks/useCountdown";

const corner = "/assets/images/floral-corner.webp";

const PETALS = [
  { left: "8%", size: 16, d: 16, delay: 0, dx: 70, rot: 340, color: "#a9d7ee", o: 0.5 },
  { left: "28%", size: 12, d: 18, delay: 3, dx: -50, rot: -280, color: "#7fbadf", o: 0.4 },
  { left: "52%", size: 18, d: 15, delay: 1.2, dx: 40, rot: 300, color: "#cfe8f6", o: 0.55 },
  { left: "74%", size: 13, d: 20, delay: 5, dx: -60, rot: -320, color: "#a9d7ee", o: 0.4 },
  { left: "90%", size: 11, d: 17, delay: 7, dx: 35, rot: 270, color: "#7fbadf", o: 0.35 },
];

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

export default function Hero() {
  const { days, hours, minutes, seconds, isPast } = useCountdown();
  const [y, setY] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setY(window.scrollY));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const units = [
    { label: "días", value: days },
    { label: "horas", value: hours },
    { label: "minutos", value: minutes },
    { label: "segundos", value: seconds },
  ];

  return (
    <section
      id="inicio"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pb-24 pt-32"
    >
      {/* soft sky light */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(169,215,238,0.5) 0%, rgba(207,232,246,0.25) 45%, transparent 75%), linear-gradient(180deg, #f5fafe 0%, #eef7fc 60%, #f5fafe 100%)",
        }}
      />

      {/* rotating rings */}
      <svg
        aria-hidden
        viewBox="0 0 600 600"
        className="animate-spin-slower pointer-events-none absolute left-1/2 top-1/2 h-[130vmin] w-[130vmin] -translate-x-1/2 -translate-y-1/2 opacity-50"
      >
        <circle cx="300" cy="300" r="298" fill="none" stroke="#cfe8f6" strokeWidth="1" strokeDasharray="3 14" />
        <circle cx="300" cy="300" r="252" fill="none" stroke="#a9d7ee" strokeWidth="0.75" />
      </svg>

      {/* floral corners with parallax */}
      <img
        src={corner}
        alt=""
        aria-hidden
        style={{ transform: `translateY(${y * 0.08}px)` }}
        className="pointer-events-none absolute -left-4 -top-4 w-36 mix-blend-multiply opacity-90 sm:w-48 md:left-0 md:top-0 md:w-64"
      />
      <img
        src={corner}
        alt=""
        aria-hidden
        style={{ transform: `scaleX(-1) translateY(${y * 0.08}px)` }}
        className="pointer-events-none absolute -right-4 -top-4 w-36 mix-blend-multiply opacity-90 sm:w-48 md:right-0 md:top-0 md:w-64"
      />
      <img
        src={corner}
        alt=""
        aria-hidden
        style={{ transform: `scaleY(-1) translateY(${y * -0.05}px)` }}
        className="pointer-events-none absolute -bottom-4 -left-4 hidden w-44 mix-blend-multiply opacity-80 md:block md:w-56"
      />
      <img
        src={corner}
        alt=""
        aria-hidden
        style={{ transform: `rotate(180deg) translateY(${y * -0.05}px)` }}
        className="pointer-events-none absolute -bottom-4 -right-4 hidden w-44 mix-blend-multiply opacity-80 md:block md:w-56"
      />

      {/* falling petals */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="petal"
            style={
              {
                left: p.left,
                "--d": `${p.d}s`,
                "--delay": `${p.delay}s`,
                "--dx": `${p.dx}px`,
                "--rot": `${p.rot}deg`,
                "--o": p.o,
              } as CSSProperties
            }
          >
            <svg width={p.size} height={p.size * 1.5} viewBox="0 0 20 30" fill="none">
              <path
                d="M10 1 C 17 9, 17 21, 10 29 C 3 21, 3 9, 10 1 Z"
                fill={p.color}
              />
            </svg>
          </span>
        ))}
      </div>

      {/* content */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <p
          className="hero-in font-script text-3xl text-steel md:text-4xl"
          style={{ animationDelay: "0.15s" }}
        >
          Nos casamos
        </p>

        <h1 className="mt-2 font-display leading-[0.95] text-deep">
          <span
            className="hero-in block text-[clamp(4rem,12vw,9rem)] font-medium tracking-tight"
            style={{ animationDelay: "0.3s" }}
          >
            Samaria
          </span>
          <span
            className="hero-in my-1 flex items-center justify-center gap-4 md:gap-6"
            style={{ animationDelay: "0.45s" }}
          >
            <span className="h-px w-14 bg-baby md:w-24" />
            <span className="font-script text-[clamp(2.6rem,6vw,4.6rem)] leading-none text-steel">
              &amp;
            </span>
            <span className="h-px w-14 bg-baby md:w-24" />
          </span>
          <span
            className="hero-in block text-[clamp(4rem,12vw,9rem)] font-medium tracking-tight"
            style={{ animationDelay: "0.6s" }}
          >
            José
          </span>
        </h1>

        <div
          className="hero-in mt-8 flex flex-col items-center gap-3"
          style={{ animationDelay: "0.8s" }}
        >
          <p className="flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.35em] text-ink/80">
            <span className="h-1.5 w-1.5 rotate-45 bg-powder" />
            Sábado 13 de marzo, 2027
            <span className="h-1.5 w-1.5 rotate-45 bg-powder" />
          </p>
          <p className="font-display text-xl italic text-steel md:text-2xl">
            Parroquia Santa Inés · Salón Metropolitan
          </p>
        </div>

        {/* countdown */}
        <div className="hero-in mt-10" style={{ animationDelay: "0.95s" }}>
          {isPast ? (
            <p className="font-script text-4xl text-steel">¡Hoy es el gran día!</p>
          ) : (
            <div className="flex items-stretch border border-sky bg-paper/85 shadow-[0_20px_50px_-25px_rgba(23,55,79,0.35)]">
              {units.map((u, i) => (
                <div
                  key={u.label}
                  className={
                    "flex min-w-[72px] flex-col items-center px-4 py-4 md:min-w-[96px] md:px-6 md:py-5 " +
                    (i > 0 ? "border-l border-sky" : "")
                  }
                >
                  <span className="font-display text-4xl font-semibold tabular-nums text-deep md:text-5xl">
                    {pad(u.value)}
                  </span>
                  <span className="mt-1 text-[10px] uppercase tracking-[0.25em] text-steel">
                    {u.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className="hero-in mt-10 flex flex-col items-center gap-4 sm:flex-row"
          style={{ animationDelay: "1.1s" }}
        >
          <a
            href="#rsvp"
            className="group inline-flex items-center gap-3 rounded-full bg-steel px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-paper transition-all duration-300 hover:bg-deep hover:shadow-[0_15px_35px_-15px_rgba(23,55,79,0.6)]"
          >
            Confirmar asistencia
            <svg
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              viewBox="0 0 16 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M0 6h14M9 1l5 5-5 5" />
            </svg>
          </a>
          <a
            href="#invitacion"
            className="rounded-full border border-steel/40 px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-steel transition-all duration-300 hover:border-steel hover:bg-mist"
          >
            Ver invitación
          </a>
        </div>
      </div>

      {/* scroll cue */}
      <a
        href="#invitacion"
        aria-label="Bajar a la invitación"
        className="animate-cue absolute bottom-6 left-1/2 -translate-x-1/2 text-steel"
      >
        <svg width="22" height="34" viewBox="0 0 22 34" fill="none" stroke="currentColor">
          <rect x="1" y="1" width="20" height="32" rx="10" strokeWidth="1.5" />
          <circle cx="11" cy="10" r="2.5" fill="currentColor" stroke="none" />
        </svg>
      </a>
    </section>
  );
}
