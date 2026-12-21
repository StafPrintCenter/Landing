import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Star } from "lucide-react";
import type { APIResourceReview } from "@/data/resources";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

function ReviewCard({ review }: { review: APIResourceReview }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1" aria-label={`${review.rating} étoiles sur 5`}>
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              size={15}
              className={
                index < review.rating ? "fill-accent text-accent" : "text-muted-foreground/30"
              }
              aria-hidden="true"
            />
          ))}
        </div>
        <time className="text-xs text-muted-foreground" dateTime={review.createdAt}>
          {new Date(review.createdAt).toLocaleDateString("fr-FR")}
        </time>
      </div>
      {review.review && <p className="mt-4 flex-1 text-sm leading-relaxed">{review.review}</p>}
      <p className="mt-4 text-sm font-semibold text-muted-foreground">
        {review.reviewerName?.trim() || "Client"}
      </p>
    </article>
  );
}

export function ResourceReviews({
  reviews,
  reviewsCount,
  averageRating,
}: {
  reviews: APIResourceReview[];
  reviewsCount?: number;
  averageRating?: number | null;
}) {
  const [showAll, setShowAll] = useState(false);
  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const latestReviews = reviews.slice(0, 5);

  useEffect(() => {
    if (!carouselApi || isHovered || latestReviews.length < 2) return;
    const timer = window.setInterval(() => carouselApi.scrollNext(), 5000);
    return () => window.clearInterval(timer);
  }, [carouselApi, isHovered, latestReviews.length]);

  return (
    <section className="container-x pb-16 md:pb-20" aria-labelledby="resource-reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Avis clients
          </p>
          <h2 id="resource-reviews-heading" className="mt-2 font-display text-3xl font-bold">
            Ce qu’en pensent les clients.
          </h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {typeof averageRating === "number" && (
            <>
              <Star size={16} className="fill-accent text-accent" />
              <span className="font-semibold text-foreground">{averageRating.toFixed(1)} / 5</span>
            </>
          )}
          <span>{reviewsCount ?? reviews.length} avis</span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className="mt-7 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          Aucun avis pour le moment. Soyez le premier à partager votre expérience.
        </p>
      ) : showAll ? (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      ) : (
        <div
          className="relative mt-7 px-11"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <Carousel
            opts={{ align: "start", loop: latestReviews.length > 1 }}
            setApi={setCarouselApi}
          >
            <CarouselContent>
              {latestReviews.map((review) => (
                <CarouselItem key={review.id} className="md:basis-1/2 lg:basis-1/3">
                  <ReviewCard review={review} />
                </CarouselItem>
              ))}
            </CarouselContent>
            {latestReviews.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Avis précédent"
                  onClick={() => carouselApi?.scrollPrev()}
                  className="absolute left-0 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm cursor-pointer"
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Avis suivant"
                  onClick={() => carouselApi?.scrollNext()}
                  className="absolute right-0 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm cursor-pointer"
                >
                  <ArrowRight size={16} />
                </button>
              </>
            )}
          </Carousel>
        </div>
      )}

      {reviews.length > 5 && (
        <button
          type="button"
          onClick={() => setShowAll((current) => !current)}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          {showAll ? (
            <>
              Voir les derniers avis <ArrowUp size={15} />
            </>
          ) : (
            <>
              Voir tous les avis ({reviews.length}) <ArrowDown size={15} />
            </>
          )}
        </button>
      )}
    </section>
  );
}
