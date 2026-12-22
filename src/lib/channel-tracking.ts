import { WHATSAPP_CHANNEL_URL } from "@/data/chaine";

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
    destination: WHATSAPP_CHANNEL_URL,
  });

  window.fbq?.("trackCustom", "JoinWhatsAppChannel", {
    content_name: "Chaîne WhatsApp STAF PRINT",
    content_category: "WhatsApp Channel",
    button_location: location,
  });
}
