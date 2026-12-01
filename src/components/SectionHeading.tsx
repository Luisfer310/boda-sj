import Reveal from "./Reveal";
import { cn } from "../utils/cn";

export function Ornament({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 16"
      fill="none"
      aria-hidden
      className={cn("h-4 w-48", className)}
    >
      <line x1="0" y1="8" x2="86" y2="8" stroke="var(--color-baby)" strokeWidth="1" />
      <circle cx="94" cy="8" r="2" fill="var(--color-powder)" />
      <rect
        x="106"
        y="4"
        width="8"
        height="8"
        transform="rotate(45 110 8)"
        fill="var(--color-powder)"
      />
      <circle cx="126" cy="8" r="2" fill="var(--color-powder)" />
      <line x1="134" y1="8" x2="220" y2="8" stroke="var(--color-baby)" strokeWidth="1" />
    </svg>
  );
}

type Props = {
  script: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
};

export default function SectionHeading({ script, title, subtitle, align = "center" }: Props) {
  const centered = align === "center";
  return (
    <Reveal
      className={cn(
        "mb-14 md:mb-20",
        centered ? "text-center" : "text-left"
      )}
    >
      <p className="font-script text-3xl text-steel md:text-4xl">{script}</p>
      <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight text-deep md:text-6xl">
        {title}
      </h2>
      <div className={cn("mt-5 flex", centered ? "justify-center" : "justify-start")}>
        <Ornament />
      </div>
      {subtitle && (
        <p className="mx-auto mt-5 max-w-xl font-body text-base font-light leading-relaxed text-ink/70">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
