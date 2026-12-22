import images from "@/assets/images";

export const CHANNEL_SCHEDULE = [
  {
    day: "Lundi",
    text: "astuce de design ou Canva"
  },
  {
    day: "Mercredi",
    text: "coulisses de nos réalisations"
  },
  {
    day: "Vendredi",
    text: "conseil pour votre marque"
  },
] as const;

export const CHANNEL_PREVIEWS = [
  {
    src: "/chaine/apercu-1.webp",
    alt: "Aperçu temporaire d’une astuce de design publiée le lundi"
  },
  {
    src: "/chaine/apercu-2.webp",
    alt: "Aperçu temporaire des coulisses de réalisations publiées le mercredi"
  },
  {
    src: "/chaine/apercu-3.webp",
    alt: "Aperçu temporaire d’un conseil de marque publié le vendredi"
  },
] as const;
