import { useState } from "react";
import { BaseModal } from "@/components/modal/BaseModal";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { APIResource } from "@/data/resources";

export function ResourceMedia({ resource }: { resource: APIResource }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const images = [
    ...(resource.cover ? [{ url: resource.cover, label: "Couverture" }] : []),
    ...(resource.previews ?? []).filter(Boolean).map((url, index) => ({
      url,
      label: `Aperçu ${index + 1}`,
    })),
  ];

  if (images.length === 0) return null;

  const changeImage = (direction: -1 | 1) => {
    setActiveIndex((current) =>
      current === null ? null : (current + direction + images.length) % images.length,
    );
  };

  return (
    <>
      <section className="container-x pb-10 pt-2 md:pb-12 md:pt-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Aperçus</p>
          <h2 className="mt-2 font-display text-2xl font-bold">
            Découvrez la ressource en images.
          </h2>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {images.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Voir ${image.label.toLowerCase()} en grand`}
              className="group cursor-zoom-in overflow-hidden rounded-xl border border-border bg-muted text-left"
            >
              <img
                src={image.url}
                alt={`${image.label} de ${resource.title}`}
                loading="lazy"
                decoding="async"
                className="aspect-4/3 w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="block px-3 py-2 text-xs font-medium text-muted-foreground">
                {image.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      <BaseModal
        isOpen={activeIndex !== null}
        onClose={() => setActiveIndex(null)}
        variant="center"
        maxWidthClassName="max-w-6xl"
        panelClassName="relative overflow-hidden bg-black p-3 md:p-5"
      >
        {activeIndex !== null && images[activeIndex] && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Fermer l’aperçu"
              className="absolute right-2 top-2 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X size={20} />
            </button>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => changeImage(-1)}
                  aria-label="Image précédente"
                  className="absolute left-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={() => changeImage(1)}
                  aria-label="Image suivante"
                  className="absolute right-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
            <img
              src={images[activeIndex].url}
              alt={`${images[activeIndex].label} de ${resource.title}`}
              className="max-h-[78vh] w-full object-contain"
            />
            <p className="pt-3 text-center text-sm text-white/75">
              {images[activeIndex].label} · {activeIndex + 1} / {images.length}
            </p>
          </div>
        )}
      </BaseModal>
    </>
  );
}
