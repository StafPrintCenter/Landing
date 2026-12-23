import { createFileRoute } from "@tanstack/react-router";
import {
  ChannelClosing,
  ChannelHero,
  ChannelLayout,
  ChannelPreviews,
  ChannelSchedule,
} from "@/components/pages/channel";
import { SITE } from "@/data/site";
import { buildShareUrl } from "@/lib/share/build-share-url";
import images from "@/assets/images";

const PAGE_TITLE = "Chaîne WhatsApp STAF PRINT | Design & Impression au Bénin";
const PAGE_DESC = `Rejoignez gratuitement la chaîne WhatsApp ${SITE.name} : astuces de design, coulisses d’impression et conseils de marque, trois fois par semaine.`;

export const Route = createFileRoute("/channel")({
  ssr: true,
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: "description", content: PAGE_DESC },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESC },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_BJ" },
      { property: "og:image", content: `${images.channelMeta}` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: `Rejoignez la chaîne WhatsApp ${SITE.name}` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: PAGE_TITLE },
      { name: "twitter:description", content: PAGE_DESC },
      { name: "twitter:image", content: `${images.channelMeta}` },
    ],
    links: [{ rel: "canonical", href: buildShareUrl("/channel") }],
  }),
  component: ChannelPage,
});

function ChannelPage() {
  return (
    <ChannelLayout>
      <ChannelHero />
      <ChannelSchedule />
      <ChannelPreviews />
      <ChannelClosing />
    </ChannelLayout>
  );
}
