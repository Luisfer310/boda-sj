import type { ReactNode } from "react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

type Paso = {
  time: string;
  title: string;
  icon: ReactNode;
};

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.4 } as const;

const PASOS: Paso[] = [
  {
    time: "16:00",
    title: "Misa",
    icon: (
      <svg viewBox="0 0 28 28" {...stroke}>
        <circle cx="11" cy="16" r="6.5" />
        <circle cx="17" cy="16" r="6.5" />
        <path d="M12.5 7.5 L 14 5 l 1.5 2.5" />
      </svg>
    ),
  },
  {
    time: "19:00",
    title: "Recepción",
    icon: (
      <svg viewBox="0 0 28 28" {...stroke}>
        <path d="M5 6 h 18 L 14 16 Z" />
        <path d="M14 16 v 7 M 9 23 h 10" />
        <circle cx="18" cy="9" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    time: "20:00",
    title: "Vals de los novios",
    icon: (
      <svg viewBox="0 0 28 28" {...stroke}>
        <path d="M11 21 V 6 l 10 -2 v 14" />
        <circle cx="8.5" cy="21" r="2.8" />
        <circle cx="18.5" cy="18" r="2.8" />
      </svg>
    ),
  },
  {
    time: "21:00",
    title: "Cena",
    icon: (
      <svg viewBox="0 0 28 28" {...stroke}>
        <path d="M8 4 v 20 M 5 4 v 6 a 3 3 0 0 0 6 0 V 4" />
        <path d="M19 4 c 3 2, 3 8, 1 10 v 10" />
      </svg>
    ),
  },
  {
    time: "00:00",
    title: "Fin del evento",
    icon: (
      <svg viewBox="0 0 28 28" {...stroke}>
        <path d="M20 16 a 8.5 8.5 0 1 1 -8 -11 a 7 7 0 0 0 8 11 Z" />
        <path d="M22 5 l 0.8 2.2 L 25 8 l -2.2 0.8 L 22 11 l -0.8 -2.2 L 19 8 l 2.2 -0.8 Z" />
      </svg>
    ),
  },
];

export default function Itinerario() {
  return (
    <section id="itinerario" className="scroll-mt-20 bg-paper py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          script="el programa"
          title="Itinerario del día"
          subtitle="Sábado 13 de marzo de 2027."
        />

        <div className="relative mx-auto max-w-3xl">
          <div
            aria-hidden
            className="absolute bottom-4 left-[87px] top-4 hidden w-px bg-gradient-to-b from-sky via-baby to-sky sm:block"
          />

          <div className="space-y-4">
            {PASOS.map((p, i) => (
              <Reveal key={p.time} delay={i * 90}>
                <div className="group relative flex items-center gap-5 border border-transparent p-4 transition-all duration-300 hover:border-sky hover:bg-mist/40 sm:gap-0 sm:p-5">
                  <span className="w-[70px] shrink-0 text-right font-display text-2xl font-semibold italic text-steel sm:w-[70px]">
                    {p.time}
                  </span>

                  <span className="relative z-10 hidden h-[17px] w-[17px] shrink-0 -translate-x-1/2 sm:block sm:absolute sm:left-[87.5px]">
                    <span className="block h-full w-full rounded-full border-2 border-powder bg-paper transition-colors duration-300 group-hover:bg-baby" />
                  </span>

                  <div className="flex flex-1 items-center gap-4 sm:pl-12">
                    <span className="h-9 w-9 shrink-0 text-steel transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-deep">
                      {p.icon}
                    </span>
                    <h3 className="font-display text-2xl font-semibold text-deep transition-colors group-hover:text-steel">
                      {p.title}
                    </h3>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={150}>
          <p className="mt-12 text-center font-script text-3xl text-steel">
            …¡hasta la medianoche!
          </p>
        </Reveal>
      </div>
    </section>
  );
}
