export type Foto = {
  name: string;
  src: string;
  alt: string;
  caption: string;
};

export const FOTOS_SESION: Foto[] = [
  {
    name: "01-ventanales",
    src: "/assets/images/01-ventanales.webp",
    caption: "Tomados de la mano, bajo los ventanales",
    alt: "Samaria y José tomados de la mano en un salón de grandes ventanales",
  },
  {
    name: "02-columna",
    src: "/assets/images/02-columna.webp",
    caption: "Brillando juntos",
    alt: "Samaria y José recargados en una columna de mosaico dorado",
  },
  {
    name: "03-sillon",
    src: "/assets/images/03-sillon.webp",
    caption: "Clásicos, como siempre",
    alt: "Samaria de pie con velo junto a José en el sillón",
  },
  {
    name: "04-beso-fuente",
    src: "/assets/images/04-beso-fuente.webp",
    caption: "El beso frente a la fuente",
    alt: "Samaria y José se besan frente a la fuente",
  },
  {
    name: "05-glorieta",
    src: "/assets/images/05-glorieta.webp",
    caption: "Un baile bajo la glorieta",
    alt: "Samaria y José bailando bajo una glorieta entre palmeras",
  },
  {
    name: "06-jardin",
    src: "/assets/images/06-jardin.webp",
    caption: "Una tarde en el jardín",
    alt: "Samaria y José abrazados en el jardín frente a la alberca",
  },
  {
    name: "07-palmeras",
    src: "/assets/images/07-palmeras.webp",
    caption: "Caminando hacia el gran día",
    alt: "Samaria y José caminando de la mano entre palmeras al atardecer",
  },
  {
    name: "08-setos",
    src: "/assets/images/08-setos.webp",
    caption: "Rumbo al altar",
    alt: "Samaria y José caminando por un pasillo de setos",
  },
];

export const FOTO_PORTADA = FOTOS_SESION.find((f) => f.name === "04-beso-fuente") ?? FOTOS_SESION[0];
