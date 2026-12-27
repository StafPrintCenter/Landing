import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  LoaderCircle,
  Pencil,
  Star,
} from "lucide-react";
import type { APIResource, APIResourceReview } from "@/data/resources";
import { getResourceReviewSession } from "@/lib/resource-review-session";
import { fetchResourceBySlug } from "@/stores/useResourcesStore";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

function ReviewCard({
  review,
  slug,
  editToken,
}: {
  review: APIResourceReview;
  slug: string;
  editToken?: string;
}) {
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
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-muted-foreground">
          {review.reviewerName?.trim() || "Client"}
        </p>
        {editToken && (
          <Link
            to="/ressources/$slug/rate"
            params={{ slug }}
            search={{ reviewToken: editToken }}
            aria-label="Modifier mon avis"
            title="Modifier mon avis"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition hover:border-primary hover:text-primary"
          >
            <Pencil size={14} />
          </Link>
        )}
      </div>
    </article>
  );
}

const REVIEWS_PER_PAGE_OPTIONS = [5, 10, 20, 50, 100];
const EMPTY_REVIEWS: APIResourceReview[] = [];

export function ResourceReviews({ resource }: { resource: APIResource }) {
  const slug = resource.slug;
  const [showAll, setShowAll] = useState(false);
  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [editTokens, setEditTokens] = useState<Record<string, string>>({});
  const [reviewSort, setReviewSort] = useState<"oldest" | "newest" | "highest" | "lowest">(
    "newest",
  );
  const [reviewRating, setReviewRating] = useState<number | undefined>(undefined);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewPerPage, setReviewPerPage] = useState(10);

  const reviewsQuery = useQuery({
    queryKey: ["resources", "reviews", slug, reviewSort, reviewRating, reviewPage, reviewPerPage],
    queryFn: async () => {
      const result = await fetchResourceBySlug(slug, {
        trackView: false,
        reviewSort,
        reviewRating,
        reviewPage,
        reviewPerPage,
      });
      if (!result) throw new Error("Cette ressource est introuvable.");
      return result;
    },
    initialData:
      reviewSort === "newest" &&
        reviewRating === undefined &&
        reviewPage === 1 &&
        reviewPerPage === 10
        ? resource
        : undefined,
    placeholderData: (previousData) => previousData,
    retry: false,
  });
  const displayedResource = reviewsQuery.data ?? resource;
  const reviews = displayedResource.reviews ?? EMPTY_REVIEWS;
  const pagination = displayedResource.reviewsPagination;
  const reviewsCount = pagination?.total ?? resource.reviewsCount ?? reviews.length;
  const averageRating = resource.averageRating;
  const latestReviews = reviews.slice(0, 5);

  useEffect(() => {
    if (!carouselApi || isHovered || showAll || latestReviews.length < 2) return;
    const timer = window.setInterval(() => carouselApi.scrollNext(), 5000);
    return () => window.clearInterval(timer);
  }, [carouselApi, isHovered, latestReviews.length, showAll]);

  useEffect(() => {
    const savedEntries = reviews.flatMap((review) => {
      const entry = getResourceReviewSession(slug, review.id);
      return entry ? [[review.id, entry.token] as const] : [];
    });
    setEditTokens(Object.fromEntries(savedEntries));

    const expiries = reviews
      .map((review) => getResourceReviewSession(slug, review.id)?.editableUntil)
      .filter((expiry): expiry is string => Boolean(expiry))
      .map((expiry) => Date.parse(expiry))
      .filter((expiry) => Number.isFinite(expiry) && expiry > Date.now());
    if (expiries.length === 0) return;

    const timer = window.setTimeout(
      () => {
        setEditTokens(
          Object.fromEntries(
            reviews.flatMap((review) => {
              const entry = getResourceReviewSession(slug, review.id);
              return entry ? [[review.id, entry.token] as const] : [];
            }),
          ),
        );
      },
      Math.min(...expiries) - Date.now(),
    );
    return () => window.clearTimeout(timer);
  }, [reviews, slug]);

  const setSort = (value: typeof reviewSort) => {
    setReviewSort(value);
    setReviewPage(1);
  };

  const setRating = (value: number | undefined) => {
    setReviewRating(value);
    setReviewPage(1);
  };

  const setPerPage = (value: number) => {
    setReviewPerPage(value);
    setReviewPage(1);
  };

  const hasMultiplePages = (pagination?.lastPage ?? 1) > 1;
  const hasReviewsToExpand = (resource.reviewsCount ?? resource.reviews?.length ?? 0) > 5;

  return (
    <section className="pb-12 md:pb-16" aria-labelledby="resource-reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Avis clients
          </p>
          <h2 id="resource-reviews-heading" className="mt-2 font-display text-3xl font-bold">
            Ce qu’en pensent les clients.
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {typeof averageRating === "number" && (
              <>
                <Star size={16} className="fill-accent text-accent" />
                <span className="font-semibold text-foreground">
                  {averageRating.toFixed(1)} / 5
                </span>
              </>
            )}
            <span>
              {(reviewsCount ?? reviews.length) === 0
                ? "Pas encore noté"
                : `${reviewsCount ?? reviews.length} avis`}
            </span>
          </div>
          {hasReviewsToExpand && (
            <button
              type="button"
              onClick={() => {
                setShowAll((current) => !current);
                setReviewPage(1);
              }}
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              {showAll ? (
                <>
                  Voir les derniers avis <ArrowUp size={15} />
                </>
              ) : (
                <>
                  Voir tous les avis ({resource.reviewsCount ?? reviews.length}){" "}
                  <ArrowDown size={15} />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {showAll && (
        <div className="mt-6 flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Trier par
            <select
              value={reviewSort}
              onChange={(event) => setSort(event.target.value as typeof reviewSort)}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="newest">Plus récents</option>
              <option value="oldest">Plus anciens</option>
              <option value="highest">Meilleures notes</option>
              <option value="lowest">Notes les plus basses</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Note
            <select
              value={reviewRating ?? ""}
              onChange={(event) =>
                setRating(event.target.value ? Number(event.target.value) : undefined)
              }
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">Toutes les notes</option>
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} étoile{rating > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Avis par page
            <select
              value={reviewPerPage}
              onChange={(event) => setPerPage(Number(event.target.value))}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              {REVIEWS_PER_PAGE_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
          {reviewsQuery.isFetching && (
            <span className="inline-flex items-center gap-2 pb-2 text-xs text-muted-foreground">
              <LoaderCircle size={14} className="animate-spin" />
              Mise à jour…
            </span>
          )}
        </div>
      )}

      {reviewsQuery.isError && !reviewsQuery.data ? (
        <p
          role="alert"
          className="mt-7 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive"
        >
          {reviewsQuery.error instanceof Error
            ? reviewsQuery.error.message
            : "Impossible de charger les avis."}
        </p>
      ) : reviews.length === 0 ? (
        <p className="mt-7 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
          {reviewRating
            ? "Aucun avis ne correspond à cette note."
            : "Aucun avis pour le moment. Soyez le premier à partager votre expérience."}
        </p>
      ) : showAll ? (
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              slug={slug}
              editToken={editTokens[review.id]}
            />
          ))}
        </div>
      ) : (
        <div
          className="mt-7"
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
                  <ReviewCard review={review} slug={slug} editToken={editTokens[review.id]} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          {latestReviews.length > 1 && (
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                aria-label="Avis précédent"
                onClick={() => carouselApi?.scrollPrev()}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Avis suivant"
                onClick={() => carouselApi?.scrollNext()}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      {showAll && hasMultiplePages && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Avis {pagination?.from ?? 0}–{pagination?.to ?? 0} sur {pagination?.total ?? 0}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setReviewPage((page) => Math.max(1, page - 1))}
              disabled={reviewPage <= 1 || reviewsQuery.isFetching}
              aria-label="Page précédente"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={16} />
            </button>
            <span className="text-sm text-muted-foreground">
              Page{" "}
              {reviewsQuery.isPlaceholderData
                ? reviewPage
                : (pagination?.currentPage ?? reviewPage)}{" "}
              / {pagination?.lastPage ?? 1}
            </span>
            <button
              type="button"
              onClick={() =>
                setReviewPage((page) => Math.min(pagination?.lastPage ?? page, page + 1))
              }
              disabled={reviewPage >= (pagination?.lastPage ?? 1) || reviewsQuery.isFetching}
              aria-label="Page suivante"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
