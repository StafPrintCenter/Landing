import { useState } from "react";
import { BaseModal } from "@/components/modal/BaseModal";
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from "lucide-react";
import type { APIResource } from "@/data/resources";

function getYouTubeEmbedUrl(url: string) {
  try {
    const parsedUrl = new URL(url);
    const isYouTube =
      parsedUrl.hostname === "youtu.be" ||
      parsedUrl.hostname === "youtube.com" ||
      parsedUrl.hostname.endsWith(".youtube.com") ||
      parsedUrl.hostname === "youtube-nocookie.com" ||
      parsedUrl.hostname.endsWith(".youtube-nocookie.com");
    if (!isYouTube) return null;

    const pathSegments = parsedUrl.pathname.split("/").filter(Boolean);
    const videoId =
      parsedUrl.hostname === "youtu.be"
        ? pathSegments[0]
        : (parsedUrl.searchParams.get("v") ??
          (["shorts", "embed", "live"].includes(pathSegments[0] ?? "")
            ? pathSegments[1]
            : undefined));

    if (!videoId || !/^[\w-]{6,20}$/.test(videoId)) return null;
    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
  } catch {
    return null;
  }
}

function isVideoFile(url: string) {
  return /\.(mp4|webm|ogg)(?:$|[?#])/i.test(url);
}

export function ResourceMedia({ resource }: { resource: APIResource }) {
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const previews = resource.previews?.filter((url) => url.trim()) ?? [];
  const demoUrl = resource.demoUrl?.trim();
  const youtubeUrl = demoUrl ? getYouTubeEmbedUrl(demoUrl) : null;

  if (!demoUrl && previews.length === 0) return null;

  const movePreview = (direction: -1 | 1) => {
    setPreviewIndex((current) =>
      current === null ? null : (current + direction + previews.length) % previews.length,
    );
  };

  return (
    <>
      <section className="container-x pb-12 md:pb-16">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              Découvrir la ressource
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold">Voir avant de télécharger.</h2>
          </div>
          {demoUrl && (
            <button
              type="button"
              onClick={() => setIsDemoOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              <Play size={16} fill="currentColor" />
              Voir la démo
            </button>
          )}
        </div>

        {previews.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {previews.map((preview, index) => (
              <button
                key={`${preview}-${index}`}
                type="button"
                onClick={() => setPreviewIndex(index)}
                aria-label={`Afficher l’aperçu ${index + 1}`}
                className="group cursor-zoom-in overflow-hidden rounded-xl border border-border bg-muted"
              >
                <img
                  src={preview}
                  alt={`Aperçu ${index + 1} de ${resource.title}`}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        )}
      </section>

      <BaseModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        variant="center"
        maxWidthClassName="max-w-5xl"
        panelClassName="overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border p-4">
          <h2 className="font-display text-lg font-bold">Démo · {resource.title}</h2>
          <button
            type="button"
            onClick={() => setIsDemoOpen(false)}
            aria-label="Fermer la démo"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-muted"
          >
            <X size={18} />
          </button>
        </div>
        {demoUrl && youtubeUrl ? (
          <iframe
            src={youtubeUrl}
            title={`Démo de ${resource.title}`}
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            className="aspect-video w-full bg-black"
          />
        ) : demoUrl && isVideoFile(demoUrl) ? (
          <video
            src={demoUrl}
            controls
            autoPlay
            preload="none"
            className="aspect-video w-full bg-black"
          />
        ) : demoUrl ? (
          <div className="p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Cette démo s’ouvre dans un nouvel onglet.
            </p>
            <a
              href={demoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 font-semibold text-primary hover:underline"
            >
              Ouvrir la démo <ExternalLink size={15} />
            </a>
          </div>
        ) : null}
      </BaseModal>

      <BaseModal
        isOpen={previewIndex !== null}
        onClose={() => setPreviewIndex(null)}
        variant="center"
        maxWidthClassName="max-w-6xl"
        panelClassName="relative overflow-hidden bg-black p-3 md:p-5"
      >
        {previewIndex !== null && previews[previewIndex] && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setPreviewIndex(null)}
              aria-label="Fermer l’aperçu"
              className="absolute right-2 top-2 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X size={20} />
            </button>
            {previews.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => movePreview(-1)}
                  aria-label="Aperçu précédent"
                  className="absolute left-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={() => movePreview(1)}
                  aria-label="Aperçu suivant"
                  className="absolute right-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
            <img
              src={previews[previewIndex]}
              alt={`Aperçu ${previewIndex + 1} de ${resource.title}`}
              className="max-h-[78vh] w-full object-contain"
            />
            <p className="pt-3 text-center text-sm text-white/75">
              Aperçu {previewIndex + 1} / {previews.length}
            </p>
          </div>
        )}
      </BaseModal>
    </>
  );
}
