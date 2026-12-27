import {
  Mail,
  Calendar,
  Network,
  Download,
  BadgeCheck,
  MapPin,
  Phone,
  MessagesSquare,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/site/icons";

export const SITE = {
  name: "STAF PRINT CENTER",
  slogan: "L'empreinte de votre succès",
  activity: "Studio de design et d'impression",
  manager: "Steve Aster Afovo",
  city: "Porto-Novo, Bénin",
  phone: "+229 01 66 52 36 39",
  whatsapp: "+229 01 60 30 06 07",
  whatsappLink: "https://wa.me/2290160300607",
  whatsappChannel: "https://whatsapp.com/channel/0029Vb9iP9E1iUxQx1x11T1R",
  email: "contact@stafprint.com",
  maps: "https://maps.app.goo.gl/4mbhWctm6LnTgYsAA",
  notice: "https://search.google.com/local/reviews?placeid=ChIJPb8nmaNbOxARzgX2S_y9o_M",
  socials: {
    facebook: "https://web.facebook.com/StafPrintCenter",
    instagram: "https://www.instagram.com/stafprintcenter/",
    linkedin: "https://linkedin.com/company/stafprintcenter",
    x: "https://x.com/stafprintcenter",
    tiktok: "https://www.tiktok.com/@stafprintcenter",
    youtube: "https://www.youtube.com/@stafprintcenter",
  },
  opinion: {
    nb: "4",
    label: "avis clients",
    stars: "5.0",
  },
};

export const SITE_LINK = {
  landingUrl: import.meta.env.VITE_LANDING_URL,
  shortUrl: import.meta.env.VITE_SHORTSITE_URL,
  instructorUrl: import.meta.env.VITE_INSTRUCTOR_URL,
  studentUrl: import.meta.env.VITE_STUDENT_URL,
  meetUrl: import.meta.env.VITE_MEET_URL,
  arcadeUrl: import.meta.env.VITE_ARCADE_URL,
  aiUrl: import.meta.env.VITE_AI_URL,
  docsUrl: import.meta.env.VITE_DOCS_URL,
  briefUrl: import.meta.env.VITE_BRIEF_URL,
};

export const NAV_LINKS = [
  { label: "Services", to: "/services" },
  { label: "Réalisations", to: "/projects" },
  { label: "Formations", to: "/trainings" },
  { label: "Blog", to: "/articles" },
  { label: "FAQs", to: "/faqs" },
] as const;

export const FOOTER_TOOLS_LINKS = [
  { label: "S'inscrire à la newsletter", to: "/newsletter", icon: Mail },
  { label: "Prendre un rendez-vous", to: "/appointment", icon: Calendar },
  { label: "L'écosystème", to: "/ecosystem", icon: Network },
  { label: "Ressources", to: "/ressources", icon: Download },
  { label: "Vérifier un certificat", to: "/verify-certificate", icon: BadgeCheck },
] as const;

export const FOOTER_CONTACTS_LINKS = [
  { label: SITE.city, href: SITE.maps, icon: MapPin },
  { label: SITE.phone, href: `tel:${SITE.phone.replace(/\s/g, "")}`, icon: Phone },
  { label: SITE.whatsapp, href: SITE.whatsappLink, icon: WhatsAppIcon },
  { label: "Chaîne WhatsApp", to: "/channel", icon: MessagesSquare },
  { label: SITE.email, href: `mailto:${SITE.email}`, icon: Mail },
] as const;

export const FOOTER_LEGAL_LINKS = [
  { label: "Mentions légales", to: "/legal/mentions" },
  { label: "Confidentialité", to: "/legal/privacy" },
  { label: "Conditions Générales de Vente", to: "/legal/cgv" },
  { label: "Signalement éthique", to: "/ethique" },
  { label: "Documentation", href: `${SITE_LINK.docsUrl}/docs/landing/index` },
] as const;
