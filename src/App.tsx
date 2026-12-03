import { useEffect, useState } from "react";
import Nav from "./components/Nav";
import Musica from "./components/Musica";
import SobreDigital from "./components/SobreDigital";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Bendicion from "./components/Bendicion";
import Detalles from "./components/Detalles";
import Itinerario from "./components/Itinerario";
import DressCode from "./components/DressCode";
import Galeria from "./components/Galeria";
import Recuerdos from "./components/Recuerdos";
import Regalos from "./components/Regalos";
import Rsvp from "./components/Rsvp";
import Footer from "./components/Footer";
import AdminAlbum from "./components/AdminAlbum";

export default function App() {
  const [esAdmin, setEsAdmin] = useState(
    () => window.location.hash.startsWith("#/admin")
  );
  const [esSubir, setEsSubir] = useState(
  () => window.location.hash.startsWith("#/subir")
);
  const [sobreAbierto, setSobreAbierto] = useState(false);

  useEffect(() => {
    const alCambiarHash = () => setEsAdmin(window.location.hash.startsWith("#/admin"));
    window.addEventListener("hashchange", alCambiarHash);
    return () => window.removeEventListener("hashchange", alCambiarHash);
  }, []);

  useEffect(() => {
    const yaVisto = window.sessionStorage.getItem("sobre-abierto") === "1";
    const enlaceProfundo =
      window.location.hash.length > 0 && window.location.hash !== "#inicio";
    if (yaVisto || enlaceProfundo) setSobreAbierto(true);
  }, []);

  const entrar = () => {
    window.sessionStorage.setItem("sobre-abierto", "1");
    window.scrollTo({ top: 0, behavior: "auto" });
    setSobreAbierto(true);
  };

  if (esAdmin) return <AdminAlbum />;

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* film grain for a stationery feel */}
      <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[75] opacity-[0.05] mix-blend-multiply" />

      <Nav />
      <Musica />

      <main>
        <Hero />
        <Marquee />
        <Bendicion />
        <Detalles />
        <Itinerario />
        <DressCode />
        <Galeria />
        <Recuerdos />
        <Regalos />
        <Rsvp />
      </main>

      <Footer />

      {!sobreAbierto && <SobreDigital onEntrar={entrar} />}
    </div>
  );
}
