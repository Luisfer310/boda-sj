import { useEffect, useRef, useState } from "react";

const AUDIO_SRC = "/assets/audio/boda.mp3";

export default function Musica() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [sonando, setSonando] = useState(false);
  const [mostrarAviso, setMostrarAviso] = useState(false);

  const asegurarFuente = () => {
    const audio = audioRef.current;
    if (!audio) return null;
    if (!audio.getAttribute("src")) audio.src = AUDIO_SRC;
    audio.volume = 0.55;
    return audio;
  };

  useEffect(() => {
    const reproducir = async () => {
      const audio = asegurarFuente();
      if (!audio || !audio.paused) return;
      try {
        await audio.play();
        setSonando(true);
        setMostrarAviso(false);
      } catch {
        /* El navegador exige una interacción; se reintenta en el primer toque. */
      }
    };

    const eventos = ["pointerdown", "keydown", "touchstart"] as const;
    eventos.forEach((evento) =>
      window.addEventListener(evento, reproducir, { once: true, passive: true })
    );

    return () =>
      eventos.forEach((evento) => window.removeEventListener(evento, reproducir));
  }, []);

  const alternar = async () => {
    const audio = asegurarFuente();
    if (!audio) return;
    if (sonando) {
      audio.pause();
      setSonando(false);
    } else {
      try {
        await audio.play();
        setSonando(true);
        setMostrarAviso(false);
      } catch {
        setMostrarAviso(true);
      }
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        loop
        preload="none"
        onEnded={() => setSonando(false)}
        onPause={() => setSonando(false)}
        onPlay={() => setSonando(true)}
      />
      <button
        type="button"
        onClick={alternar}
        aria-label={sonando ? "Pausar música" : "Reproducir música"}
        title={sonando ? "Pausar música" : "Reproducir música"}
        className="group fixed bottom-6 right-6 z-[80] flex h-14 w-14 items-center justify-center rounded-full border border-sky bg-paper/95 text-steel shadow-[0_10px_35px_-10px_rgba(23,55,79,0.5)] backdrop-blur transition-all duration-300 hover:scale-105 hover:bg-baby md:bottom-8 md:right-8 md:h-16 md:w-16"
      >
        {sonando ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10-6.8a1.1 1.1 0 0 0 0-1.8l-10-6.8C8.9 3.9 8 4.4 8 5.2Z" />
          </svg>
        )}
      </button>

      {mostrarAviso && (
        <p className="fixed bottom-24 right-6 z-[80] max-w-[220px] rounded bg-deep px-4 py-2 text-xs text-paper shadow-lg md:right-8">
          Toca el botón de música para escucharla.
        </p>
      )}
    </>
  );
}
