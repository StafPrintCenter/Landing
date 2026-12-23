import { useState } from "react";
import { BaseModal } from "@/components/modal/BaseModal";
import { ExternalLink, Play, X } from "lucide-react";
import type { APIResource } from "@/data/resources";

function getYouTubeEmbed(url: string) {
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
    return {
      url: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`,
      isShort: pathSegments[0] === "shorts",
    };
  } catch {
    return null;
  }
}

function isVideoFile(url: string) {
  return /\.(mp4|webm|ogg)(?:$|[?#])/i.test(url);
}

export function ResourceDemoModal({ resource }: { resource: APIResource }) {
  const [isOpen, setIsOpen] = useState(false);
  const demoUrl = resource.demoUrl?.trim();
  const youtubeEmbed = demoUrl ? getYouTubeEmbed(demoUrl) : null;

  if (!demoUrl) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Voir la démo"
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-accent/50 bg-accent px-5 py-3 text-center text-sm font-semibold text-accent-foreground transition hover:opacity-90"
      >
        <Play size={16} fill="currentColor" />
        <span className="sm:hidden">Démo</span>
        <span className="hidden sm:inline">Voir la démo</span>
      </button>

      <BaseModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        variant="center"
        maxWidthClassName="max-w-5xl"
        panelClassName="overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border p-4">
          <h2 className="font-display text-lg font-bold">Démo · {resource.title}</h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Fermer la démo"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-muted"
          >
            <X size={18} />
          </button>
        </div>
        {youtubeEmbed ? (
          <iframe
            src={youtubeEmbed.url}
            title={`Démo de ${resource.title}`}
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            className={`mx-auto block w-full bg-black ${
              youtubeEmbed.isShort
                ? "aspect-9/16 max-h-[calc(100dvh-8rem)] md:aspect-video md:max-h-none"
                : "aspect-video"
            }`}
          />
        ) : isVideoFile(demoUrl) ? (
          <video
            src={demoUrl}
            controls
            autoPlay
            preload="none"
            className="aspect-video w-full bg-black"
          />
        ) : (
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
        )}
      </BaseModal>
    </>
  );
}
