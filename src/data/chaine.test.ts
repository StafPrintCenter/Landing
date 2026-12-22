import { afterEach, describe, expect, it, vi } from "vitest";
import { CHANNEL_PREVIEWS, CHANNEL_SCHEDULE, WHATSAPP_CHANNEL_URL } from "./chaine";
import { trackChannelJoin } from "@/lib/channel-tracking";

afterEach(() => vi.unstubAllGlobals());

describe("chaîne WhatsApp", () => {
  it("utilise le lien public exact de la chaîne", () => {
    expect(WHATSAPP_CHANNEL_URL).toBe("https://whatsapp.com/channel/0029Vb9iP9E1iUxQx1x11T1R");
  });

  it("annonce trois publications hebdomadaires et trois aperçus", () => {
    expect(CHANNEL_SCHEDULE.map((item) => item.day)).toEqual(["Lundi", "Mercredi", "Vendredi"]);
    expect(CHANNEL_PREVIEWS).toHaveLength(3);
  });

  it("envoie le clic du bouton principal à Meta et au dataLayer", () => {
    const fbq = vi.fn();
    const dataLayer: unknown[] = [];
    vi.stubGlobal("window", { dataLayer, fbq });

    trackChannelJoin("hero");

    expect(fbq).toHaveBeenCalledWith("trackCustom", "JoinWhatsAppChannel", expect.objectContaining({ button_location: "hero" }));
    expect(dataLayer).toContainEqual(expect.objectContaining({ event: "join_whatsapp_channel", button_location: "hero" }));
  });

  it("distingue le second bouton dans la mesure d’audience", () => {
    const fbq = vi.fn();
    vi.stubGlobal("window", { dataLayer: [], fbq });

    trackChannelJoin("bottom");

    expect(fbq).toHaveBeenCalledWith("trackCustom", "JoinWhatsAppChannel", expect.objectContaining({ button_location: "bottom" }));
  });
});
