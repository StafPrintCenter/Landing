import { CHANNEL_PREVIEWS } from "@/data/channel";

export function ChannelPreviews() {
  return (
    <section
      aria-labelledby="apercu-chaine"
      className="bg-secondary py-10 text-secondary-foreground sm:py-14"
    >
      <div className="container-x mx-auto max-w-5xl">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
            Dans votre WhatsApp
          </p>
          <h2 id="apercu-chaine" className="mt-2 text-2xl font-bold sm:text-3xl">
            Un aperçu de ce qui vous attend
          </h2>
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
  );
}
