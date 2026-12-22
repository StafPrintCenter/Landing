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
    src: { images.channelLun },
    alt: "Aperçu temporaire d’une astuce de design publiée le lundi"
  },
  {
    src: { images.channelMer },
    alt: "Aperçu temporaire des coulisses de réalisations publiées le mercredi"
  },
  {
    src: { images.channelVend },
    alt: "Aperçu temporaire d’un conseil de marque publié le vendredi"
  },
] as const;
