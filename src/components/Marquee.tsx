const ITEMS = [
  "Samaria & José",
  "13 · 03 · 2027",
  "Parroquia Santa Inés",
  "Salón Metropolitan",
  "¡Nos casamos!",
];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="flex items-center" aria-hidden={hidden}>
      {ITEMS.map((item) => (
        <span key={item} className="flex items-center">
          <span className="whitespace-nowrap px-7 font-display text-xl italic tracking-wide text-steel/90 md:text-2xl">
            {item}
          </span>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
            <rect x="2.2" y="2.2" width="5.6" height="5.6" transform="rotate(45 5 5)" fill="#a9d7ee" />
          </svg>
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <div className="marquee overflow-hidden border-y border-sky bg-paper py-4">
      <div className="marquee-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
