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

const META_PIXEL_ID = "9151671744940732";
const META_PIXEL_BOOTSTRAP = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`;
const PAGE_TITLE = `Chaîne WhatsApp ${SITE.name}`;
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
    scripts: [{ children: META_PIXEL_BOOTSTRAP }],
  }),
  component: ChannelPage,
});

function ChannelPage() {
  return (
    <>
      <noscript>
        <img
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
          width={1}
          height={1}
          loading="lazy"
          className="hidden"
        />
      </noscript>
      <ChannelLayout>
        <ChannelHero />
        <ChannelSchedule />
        <ChannelPreviews />
        <ChannelClosing />
      </ChannelLayout>
    </>
  );
}
