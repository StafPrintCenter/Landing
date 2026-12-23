import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Download,
  Eye,
  LoaderCircle,
  MessageSquareText,
  Sparkles,
  Star,
} from "lucide-react";
import { getResourceIcon, formatResourcePrice, type APIResource } from "@/data/resources";
import { PromotionCountdown } from "@/components/pages/resources/PromotionCountdown";

export function ResourceHomeCard({ resource }: { resource: APIResource }) {
  const Icon = getResourceIcon(resource);
  const isFree = resource.effectivePrice === 0;
  const discount = resource.discountPercentage > 0 ? resource.discountPercentage : null;

  return (
    <Link
      to="/ressources/$slug"
      params={{ slug: resource.slug }}
      preload="intent"
      className="group flex h-full flex-col rounded-2xl transition duration-200 active:scale-[0.99] active:opacity-80 data-[transitioning=transitioning]:pointer-events-none data-[transitioning=transitioning]:opacity-70"
      aria-label={`Découvrir ${resource.title}`}
    >
      {({ isTransitioning }) => (
        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition duration-300 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-xl">
          <div className="relative flex h-36 items-center justify-center overflow-hidden bg-secondary text-secondary-foreground">
            {resource.cover ? (
              <>
                <img
                  src={resource.cover}
                  alt={`Couverture de ${resource.title}`}
                  className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-secondary/75" />
              </>
            ) : (
              <>
                <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-accent/20 blur-2xl" />
                <div className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />
              </>
            )}
            <Icon
              size={52}
              strokeWidth={1.25}
              className="relative z-10 text-accent transition duration-300 group-hover:scale-110"
            />
            <span
              className={`absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${isFree ? "bg-leaf text-cream" : "bg-accent text-accent-foreground"}`}
            >
              {isFree ? <Download size={12} /> : <Sparkles size={12} />}
              {formatResourcePrice(resource.effectivePrice)}
            </span>
            {discount !== null && (
              <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                -{discount}%
              </span>
            )}
            <span className="absolute bottom-3 left-4 rounded-full bg-background/10 px-3 py-1 text-[11px] font-medium text-secondary-foreground/80 backdrop-blur-sm">
              {resource.status}
            </span>
          </div>
          <div className="flex flex-1 flex-col p-6">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold uppercase tracking-widest text-primary">
                {resource.category}
              </span>
              <span className="text-muted-foreground">{resource.meta}</span>
            </div>
            <h2 className="mt-3 font-display text-xl font-semibold leading-snug">
              {resource.title}
            </h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
              {resource.short}
            </p>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                <span>{resource.format}</span>
                {typeof resource.downloadsCount === "number" && (
                  <span className="inline-flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Eye size={12} />
                      {resource.viewsCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download size={12} />
                      {resource.downloadsCount}
                    </span>
                  </span>
                )}
                {typeof resource.reviewsCount === "number" && (
                  <span className="inline-flex items-center gap-1.5">
                    {resource.reviewsCount > 0 &&
                    resource.averageRating !== null &&
                    resource.averageRating !== undefined ? (
                      <>
                        <Star size={12} className="fill-accent text-accent" />
                        <span className="font-semibold text-foreground">
                          {resource.averageRating.toFixed(1)}
                        </span>
                      </>
                    ) : (
                      <MessageSquareText size={12} />
                    )}
                    {resource.reviewsCount} avis
                  </span>
                )}
                {discount !== null && resource.originalPrice !== null && (
                  <>
                    <span>
                      <s>{formatResourcePrice(resource.originalPrice)}</s>{" "}
                      <strong className="text-primary">
                        {formatResourcePrice(resource.effectivePrice)}
                      </strong>
                    </span>
                    {!isFree && resource.promotionEndsAt && (
                      <PromotionCountdown endsAt={resource.promotionEndsAt} />
                    )}
                  </>
                )}
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition ${
                  isTransitioning ? "opacity-80" : "group-hover:gap-2.5 group-hover:opacity-90"
                }`}
              >
                {isTransitioning ? (
                  <>
                    Chargement <LoaderCircle size={14} className="animate-spin" />
                  </>
                ) : (
                  <>
                    Découvrir <ArrowRight size={14} />
                  </>
                )}
              </span>
            </div>
          </div>
        </article>
      )}
    </Link>
  );
}
