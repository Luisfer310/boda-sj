import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { cn } from "../utils/cn";
const fotoIglesia = "/assets/images/iglesia.webp";
const fotoSalon = "/assets/images/salon.webp";

const ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Samaria y Jose//Boda//ES
BEGIN:VEVENT
UID:boda-samaria-jose-2027
DTSTAMP:20260101T000000Z
DTSTART:20270313T160000
DTEND:20270314T020000
SUMMARY:Boda de Samaria y José
LOCATION:Parroquia Santa Inés / Salón Metropolitan
DESCRIPTION:Ceremonia religiosa 16:00 h · Fiesta 19:00 h
END:VEVENT
END:VCALENDAR`;

const VENUES = [
  {
    script: "la promesa",
    title: "Ceremonia religiosa",
    time: "16:00 h",
    place: "Parroquia Santa Inés",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Parroquia%20Santa%20In%C3%A9s",
    note: "Llegada sugerida: 15:30 h",
    hint: "Toca el nombre de la parroquia para ver la ubicación",
    img: fotoIglesia,
    alt: "Fachada exterior de la Parroquia Santa Inés, donde será la ceremonia",
    span: "lg:col-span-2",
  },
  {
    script: "la fiesta",
    title: "Recepción y fiesta",
    time: "19:00 h",
    place: "Salón Metropolitan",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sal%C3%B3n%20Metropolitan",
    note: "Cóctel al llegar",
    hint: "Toca el nombre del salón para ver la ubicación",
    img: fotoSalon,
    alt: "Fachada iluminada del Salón Metropolitan de noche",
    span: "lg:col-span-3",
  },
];

function VenueCard({ v, delay }: { v: (typeof VENUES)[number]; delay: number }) {
  return (
    <Reveal delay={delay} className={cn("group", v.span)}>
      <div className="relative overflow-hidden">
        <img
          src={v.img}
          alt={v.alt}
          loading="lazy"
          decoding="async"
          className="h-64 w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105 md:h-80"
        />
        <span className="absolute left-4 top-4 bg-paper/95 px-4 py-2 font-script text-2xl text-steel shadow-sm">
          {v.note}
        </span>
      </div>

      <div className="relative z-10 mx-4 -mt-12 border border-sky bg-paper p-7 shadow-[0_25px_60px_-30px_rgba(23,55,79,0.4)] md:mx-8 md:p-9">
        <p className="font-script text-3xl text-steel">{v.script}</p>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-3xl font-semibold text-deep md:text-4xl">{v.title}</h3>
          <span className="font-display text-2xl font-medium italic text-powder">{v.time}</span>
        </div>

        <div className="mt-5 border-t border-sky pt-5">
          <a
            href={v.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="group/link inline-flex items-center gap-2 font-display text-2xl font-medium text-ink underline decoration-baby decoration-2 underline-offset-8 transition-colors duration-300 hover:text-steel hover:decoration-steel"
          >
            {v.place}
            <svg
              className="h-4 w-4 shrink-0 text-powder transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path d="M4 12 L 12 4 M 6 4 h 6 v 6" />
            </svg>
          </a>
          <p className="mt-2.5 text-sm text-ink/60">{v.hint}</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={v.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-steel px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-paper transition-colors duration-300 hover:bg-deep"
          >
            Cómo llegar
          </a>
          <a
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ICS)}`}
            download="samaria-y-jose.ics"
            className="rounded-full border border-steel/40 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-steel transition-all duration-300 hover:border-steel hover:bg-mist"
          >
            Guardar fecha
          </a>
        </div>
      </div>
    </Reveal>
  );
}

export default function Detalles() {
  return (
    <section id="detalles" className="dots-pattern relative scroll-mt-20 bg-mist/60 py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          script="toma nota"
          title="El gran día"
          subtitle="De la parroquia al salón: dos lugares para un día inolvidable. Te contamos todo para que solo te preocupes por bailar."
        />

        <div className="grid gap-12 lg:grid-cols-5 lg:gap-10">
          {VENUES.map((v, i) => (
            <VenueCard key={v.place} v={v} delay={i * 150} />
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-16 flex flex-col items-center justify-between gap-6 border border-sky bg-paper px-8 py-7 md:flex-row md:px-10">
            <div className="flex items-center gap-5">
              <svg className="h-10 w-10 shrink-0 text-steel" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4">
                <rect x="6" y="10" width="28" height="24" rx="3" />
                <path d="M6 17 h 28 M 14 6 v 8 M 26 6 v 8" />
                <rect x="12" y="22" width="6" height="5" rx="1" fill="currentColor" stroke="none" />
              </svg>
              <div>
                <p className="font-display text-xl font-semibold text-deep">Confirma tu asistencia</p>
                <p className="text-sm text-ink/70">
                  Favor de confirmar antes del 14 de febrero de 2027
                </p>
              </div>
            </div>
            <a
              href="#rsvp"
              className="shrink-0 rounded-full border border-steel px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-steel transition-all duration-300 hover:bg-steel hover:text-paper"
            >
              Confirmar asistencia
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
