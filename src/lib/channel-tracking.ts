import { SITE } from "@/data/site";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export type ChannelButtonLocation = "hero" | "bottom";

export function trackChannelJoin(location: ChannelButtonLocation) {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "join_whatsapp_channel",
    button_location: location,
    destination: SITE.whatsappChannel,
  });

  window.fbq?.("trackCustom", "JoinWhatsAppChannel", {
    content_name: "Chaîne WhatsApp DE STAF PRINT",
    content_category: "WhatsApp Channele",
    button_location: location,
  });
}
