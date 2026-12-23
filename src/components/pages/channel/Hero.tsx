import { BadgeCheck } from "lucide-react";
import { ChannelButton, ChannelIllustration } from "./";

export function ChannelHero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-56 w-56 translate-x-1/3 rounded-full bg-accent/15 blur-3xl"
      />
      <div className="container-x relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div className="min-w-0 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-leaf/20 bg-leaf/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-leaf">
            <BadgeCheck aria-hidden="true" size={16} />
            La chaîne officielle
          </div>
          <h1 className="mt-6 text-balance text-4xl font-bold leading-[1.08] sm:text-5xl xl:text-6xl">
            Rejoignez la chaîne <span className="text-gradient-brand">STAF PRINT</span> sur WhatsApp
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg lg:mx-0">
            Astuces de design, coulisses de nos impressions et conseils pour votre image de marque.{" "}
            <strong className="font-semibold text-foreground">Gratuit.</strong>
          </p>
          <div className="mt-8 flex justify-center lg:justify-start">
            <ChannelButton location="hero" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Un seul appui, puis « Suivre » dans WhatsApp.
          </p>
        </div>
        <ChannelIllustration />
      </div>
    </section>
  );
}
