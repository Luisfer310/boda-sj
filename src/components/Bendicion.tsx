import Reveal from "./Reveal";
import { Ornament } from "./SectionHeading";

const corner = "/assets/images/floral-corner.webp";

function DateSeal() {
  return (
    <svg
      viewBox="0 0 190 190"
      className="mx-auto h-44 w-44 transition-transform duration-500 hover:rotate-2 hover:scale-105 md:h-52 md:w-52"
      role="img"
      aria-label="Sábado 13 de marzo de 2027"
    >
      <circle cx="95" cy="95" r="92" fill="var(--color-paper)" stroke="var(--color-baby)" strokeWidth="1.5" />
      <circle
        cx="95"
        cy="95"
        r="83"
        fill="none"
        stroke="var(--color-powder)"
        strokeWidth="1"
        strokeDasharray="2.5 7"
      />
      <rect x="91.5" y="27" width="7" height="7" transform="rotate(45 95 30.5)" fill="var(--color-powder)" />
      <text
        x="95"
        y="60"
        textAnchor="middle"
        fill="var(--color-steel)"
        fontSize="12.5"
        letterSpacing="5"
        fontFamily="Jost, sans-serif"
        fontWeight="500"
      >
        SÁBADO
      </text>
      <text
        x="95"
        y="89"
        dominantBaseline="central"
        textAnchor="middle"
        fill="var(--color-deep)"
        fontSize="56"
        fontFamily="'Cormorant Garamond', serif"
        fontWeight="600"
      >
        13
      </text>
      <text
        x="95"
        y="141"
        textAnchor="middle"
        fill="var(--color-steel)"
        fontSize="12.5"
        letterSpacing="6"
        fontFamily="Jost, sans-serif"
        fontWeight="500"
      >
        MARZO
      </text>
      <line x1="50" y1="157" x2="74" y2="157" stroke="var(--color-baby)" strokeWidth="1" />
      <text
        x="95"
        y="161"
        textAnchor="middle"
        fill="var(--color-deep)"
        fontSize="13"
        letterSpacing="3"
        fontFamily="Jost, sans-serif"
      >
        2027
      </text>
      <line x1="116" y1="157" x2="140" y2="157" stroke="var(--color-baby)" strokeWidth="1" />
    </svg>
  );
}

const cornerClass = "pointer-events-none absolute w-24 mix-blend-multiply opacity-85 md:w-36";

export default function Bendicion() {
  return (
    <section id="invitacion" className="relative scroll-mt-20 overflow-hidden bg-ice py-24 md:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(169,215,238,0.32) 0%, transparent 65%)",
        }}
      />

      <div className="relative mx-auto max-w-4xl px-6">
        <Reveal>
          <div className="relative border border-sky bg-paper px-4 py-10 shadow-[0_40px_90px_-50px_rgba(23,55,79,0.5)] md:px-14 md:py-16">
            {/* floral corners */}
            <img src={corner} alt="" aria-hidden className={`${cornerClass} -left-3 -top-3`} />
            <img src={corner} alt="" aria-hidden className={`${cornerClass} -right-3 -top-3 -scale-x-100`} />
            <img src={corner} alt="" aria-hidden className={`${cornerClass} -bottom-3 -left-3 -scale-y-100`} />
            <img src={corner} alt="" aria-hidden className={`${cornerClass} -bottom-3 -right-3 rotate-180`} />

            <div className="border border-baby/80 px-4 py-12 text-center md:px-12 md:py-16">
              <Reveal delay={80}>
                <svg
                  width="26"
                  height="34"
                  viewBox="0 0 26 34"
                  fill="none"
                  stroke="var(--color-steel)"
                  strokeWidth="1.4"
                  className="mx-auto"
                  aria-hidden
                >
                  <path d="M13 2 v 30 M 4 11 h 18" />
                </svg>
                <p className="mx-auto mt-5 max-w-xl font-display text-3xl font-medium italic leading-snug text-deep md:text-[2.6rem]">
                  Con la bendición de Dios
                  <br />y nuestros padres
                </p>
              </Reveal>

              <Reveal delay={180}>
                <div className="mt-12">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-steel">
                    Padres de la novia
                  </p>
                  <p className="mt-3 font-display text-[clamp(0.95rem,5.2vw,1.5rem)] font-medium leading-snug text-deep md:text-3xl">
                    Oliver Zúñiga Calderon
                    <br />
                    Rosa Liliana Ornelas Aguilar
                  </p>
                </div>
              </Reveal>

              <Reveal delay={260}>
                <div className="mt-10 flex justify-center opacity-80">
                  <Ornament />
                </div>
              </Reveal>

              <Reveal delay={320}>
                <div className="mt-10">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-steel">
                    Padres del novio
                  </p>
                  <p className="mt-3 font-display text-[clamp(0.95rem,5.2vw,1.5rem)] font-medium leading-snug text-deep md:text-3xl">
                    <span className="memorial-name inline-flex max-w-full items-baseline gap-1 whitespace-nowrap text-[clamp(0.95rem,5.2vw,1.5rem)] md:text-3xl">
                      José Candelario Avitia Peña
                      <svg
                        viewBox="0 0 12 18"
                        className="h-4 w-3 shrink-0 fill-[#101820]"
                        role="img"
                        aria-label="En memoria"
                      >
                        <path d="M4.5 1h3v5.5H12v3H7.5V17h-3V9.5H0v-3h4.5z" />
                      </svg>
                    </span>
                    <br />
                    Sandra Gabriela Alvarado Romero
                  </p>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="mt-10 flex justify-center opacity-80">
                  <Ornament />
                </div>
              </Reveal>

              <Reveal delay={480}>
                <p className="mt-12 font-script text-4xl text-powder md:text-5xl">Nosotros</p>
                <h2 className="mt-3 font-display text-5xl font-semibold leading-none tracking-tight text-deep md:text-7xl">
                  Samaria{" "}
                  <span className="align-middle font-script text-4xl text-steel md:text-6xl">&amp;</span>{" "}
                  José
                </h2>
              </Reveal>

              <Reveal delay={560}>
                <p className="mt-10 text-[11px] font-semibold uppercase tracking-[0.35em] text-ink/70">
                  Tenemos el honor de invitarte
                </p>
                <p className="mt-2 font-display text-2xl italic text-steel md:text-3xl">
                  a nuestra boda
                </p>
              </Reveal>

              <Reveal delay={640}>
                <div className="mt-12">
                  <DateSeal />
                  <p className="mt-5 font-script text-3xl text-steel">Sábado 13.03.27</p>
                </div>
              </Reveal>

              <Reveal delay={720}>
                <a
                  href="#rsvp"
                  className="mt-10 inline-block rounded-full border border-steel px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-steel transition-all duration-300 hover:bg-steel hover:text-paper"
                >
                  Confirmar asistencia
                </a>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
