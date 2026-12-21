import { useState } from "react";
import { BaseModal } from "@/components/modal/BaseModal";
import { ChevronLeft, ChevronRight, Eye, X } from "lucide-react";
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
      <button
        type="button"
        onClick={() => setActiveIndex(0)}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-secondary-foreground/30 bg-white/5 px-5 py-3 text-sm font-semibold text-secondary-foreground transition hover:border-accent/50 hover:text-accent"
      >
        <Eye size={16} aria-hidden="true" />
        Aperçu
      </button>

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
            <div className="flex items-center justify-between gap-4 pt-3 text-sm text-white/75">
              <span>{images[activeIndex].label}</span>
              <span>
                {activeIndex + 1} / {images.length}
              </span>
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={`${image.url}-${index}`}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Afficher ${image.label.toLowerCase()}`}
                    aria-pressed={index === activeIndex}
                    className={`shrink-0 cursor-pointer overflow-hidden rounded-md border-2 ${
                      index === activeIndex ? "border-accent" : "border-transparent"
                    }`}
                  >
                    <img src={image.url} alt="" loading="lazy" className="h-12 w-16 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </BaseModal>
    </>
  );
}
