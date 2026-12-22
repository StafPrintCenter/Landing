import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CalendarDays, Image, LockKeyhole, Palette, Sparkles } from "lucide-react";
import { SpcDeskLogo } from "@/components/site";
import { CHANNEL_PREVIEWS, CHANNEL_SCHEDULE } from "@/data/chaine";
import { SITE } from "@/data/site";
import { trackChannelJoin, type ChannelButtonLocation } from "@/lib/channel-tracking";
import { WhatsAppIcon } from "@/components/site/icons";

const PAGE_URL = "https://stafprint.com/chaine";
const SHARE_IMAGE = "https://stafprint.com/chaine/og-chaine-whatsapp.png";
const META_PIXEL_ID = "9151671744940732";
const DESCRIPTION = "Rejoignez gratuitement la chaîne WhatsApp STAF PRINT CENTER : astuces de design, coulisses d’impression et conseils de marque, trois fois par semaine.";
const META_PIXEL_BOOTSTRAP = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`;

export const Route = createFileRoute("/channel")({
  ssr: true,
  head: () => ({
    meta: [
      { title: "Chaîne WhatsApp STAF PRINT | Design & Impression au Bénin" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Chaîne WhatsApp STAF PRINT | Design & Impression au Bénin" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: PAGE_URL },
      { property: "og:locale", content: "fr_BJ" },
      { property: "og:image", content: SHARE_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Rejoignez la chaîne WhatsApp STAF PRINT CENTER" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Chaîne WhatsApp STAF PRINT | Design & Impression au Bénin" },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: SHARE_IMAGE },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
    scripts: [{ children: META_PIXEL_BOOTSTRAP }],
  }),
  component: ChannelPage,
});

const SCHEDULE_ICONS = [Palette, Image, Sparkles] as const;

function ChannelButton({ location }: { location: ChannelButtonLocation }) {
  return (
    <a
      href={SITE.whatsappChannel}
      rel="noopener"
      onClick={() => trackChannelJoin(location)}
      className="group inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-leaf px-7 py-4 text-center font-display text-base font-bold text-cream shadow-lg transition hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leaf sm:w-auto"
    >
      <WhatsAppIcon aria-hidden="true" size={22} />
      Rejoindre la chaîne
      <ArrowRight aria-hidden="true" size={19} className="transition-transform group-hover:translate-x-1" />
    </a>
  );
}

function ChannelPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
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
      <header className="border-b border-border bg-background">
        <div className="container-x flex h-20 items-center justify-center sm:justify-start">
          <SpcDeskLogo className="mx-auto h-12 w-auto" />
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-56 w-56 translate-x-1/3 rounded-full bg-accent/15 blur-3xl" />
          <div className="container-x relative mx-auto max-w-4xl py-12 text-center sm:py-16">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-leaf/20 bg-leaf/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-leaf">
              <BadgeCheck aria-hidden="true" size={16} />
              La chaîne officielle
            </div>
            <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-bold leading-[1.08] sm:text-5xl md:text-6xl">
              Rejoignez la chaîne <span className="text-gradient-brand">STAF PRINT</span> sur WhatsApp
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
              Astuces de design, coulisses de nos impressions et conseils pour votre image de marque. <strong className="font-semibold text-foreground">Gratuit.</strong>
            </p>
            <div className="mt-8 flex justify-center">
              <ChannelButton location="hero" />
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Un seul appui, puis « Suivre » dans WhatsApp.</p>
          </div>
        </section>

        <section aria-labelledby="programme-chaine" className="container-x mx-auto max-w-4xl py-10 sm:py-14">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <CalendarDays aria-hidden="true" className="text-primary" size={24} />
              <h2 id="programme-chaine" className="text-xl font-bold sm:text-2xl">Votre rendez-vous créatif</h2>
            </div>
            <ul className="mt-6 divide-y divide-border">
              {CHANNEL_SCHEDULE.map((item, index) => {
                const Icon = SCHEDULE_ICONS[index] ?? Sparkles;
                return (
                  <li key={item.day} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon aria-hidden="true" size={21} />
                    </span>
                    <p className="text-base leading-6">
                      <strong className="font-display font-bold text-foreground">{item.day}</strong>
                      <span className="text-muted-foreground"> — {item.text}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section aria-labelledby="apercu-chaine" className="bg-secondary py-10 text-secondary-foreground sm:py-14">
          <div className="container-x mx-auto max-w-5xl">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">Dans votre WhatsApp</p>
              <h2 id="apercu-chaine" className="mt-2 text-2xl font-bold sm:text-3xl">Un aperçu de ce qui vous attend</h2>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-5">
              {CHANNEL_PREVIEWS.map((preview) => (
                <img
                  key={preview.src}
                  src={preview.src}
                  alt={preview.alt}
                  width={720}
                  height={960}
                  loading="lazy"
                  decoding="async"
                  className="aspect-3/4 w-full rounded-xl border border-white/10 object-cover shadow-xl sm:rounded-2xl"
                />
              ))}
            </div>
          </div>
        </section>

        <section className="container-x mx-auto max-w-3xl py-10 text-center sm:py-14">
          <p className="text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
            <strong className="font-display font-bold text-foreground">STAF PRINT CENTER</strong>, studio créatif de Porto-Novo depuis 2019 : impression, design, sites web et formations.
          </p>
          <div className="mx-auto mt-6 flex max-w-xl items-start justify-center gap-3 rounded-2xl bg-muted p-4 text-left sm:items-center sm:text-center">
            <LockKeyhole aria-hidden="true" size={21} className="mt-0.5 shrink-0 text-leaf sm:mt-0" />
            <p className="text-sm leading-6 text-muted-foreground">
              <strong className="font-semibold text-foreground">Pas de spam : 3 publications par semaine.</strong> Votre numéro reste privé.
            </p>
          </div>
          <div className="mt-8 flex justify-center">
            <ChannelButton location="bottom" />
          </div>
          <a
            href={SITE.whatsappLink}
            rel="noopener"
            className="mt-7 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition hover:text-primary"
          >
            Besoin d’un devis ?
            <ArrowRight aria-hidden="true" size={15} />
          </a>
        </section>
      </main>

      <footer className="border-t border-border bg-background">
        <div className="container-x flex flex-col items-center justify-between gap-1 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} STAF PRINT CENTER</p>
          <p>Studio créatif · Porto-Novo, Bénin</p>
        </div>
      </footer>
    </div>
  );
}
