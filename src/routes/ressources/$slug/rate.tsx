import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { z } from "zod";
import { zodValidator } from "@tanstack/zod-adapter";
import { AlertCircle, LoaderCircle, Star } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { SITE } from "@/data/site";
import type { ResourceReviewInvitation } from "@/data/resources";
import { fetchResourceReview, submitResourceReview } from "@/stores/useResourcesStore";
import { buildShareUrl } from "@/lib/share/build-share-url";

const ratingSearchSchema = z.object({
  reviewToken: z.string().optional(),
  token: z.string().optional(),
});

export const Route = createFileRoute("/ressources/$slug/rate")({
  validateSearch: zodValidator(ratingSearchSchema),
  head: ({ params }) => ({
    meta: [{ title: `Noter une ressource | ${SITE.name}` }, { name: "robots", content: "noindex" }],
    links: [{ rel: "canonical", href: buildShareUrl(`/ressources/${params.slug}/rate`) }],
  }),
  component: ResourceRatingPage,
});

function ResourceRatingPage() {
  const { slug } = Route.useParams();
  const { reviewToken, token: tokenSearch } = Route.useSearch();
  const token = reviewToken || tokenSearch || "";
  const [rating, setRating] = useState(0);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatedInvitation, setUpdatedInvitation] = useState<ResourceReviewInvitation | null>(null);

  const query = useQuery({
    queryKey: ["resources", "review-link", slug, token],
    queryFn: () => fetchResourceReview(slug, token),
    enabled: token.length > 0,
    retry: false,
  });
  const invitation = updatedInvitation ?? query.data;
  const canSubmit = invitation && (!invitation.hasReviewed || invitation.canEdit);

  useEffect(() => {
    if (!invitation) return;
    setRating(invitation.review?.rating ?? 0);
    setReviewerName(invitation.review?.reviewerName ?? "");
    setReviewText(invitation.review?.review ?? "");
  }, [invitation]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);
    if (!token || !invitation) return;
    if (rating < 1 || rating > 5) {
      setError("Choisissez une note entre 1 et 5 étoiles.");
      return;
    }

    setIsSubmitting(true);
    try {
      const savedReview = await submitResourceReview(
        slug,
        token,
        {
          rating,
          reviewerName: reviewerName.trim() || undefined,
          review: reviewText.trim() || undefined,
        },
        invitation.hasReviewed,
      );
      setUpdatedInvitation({
        ...invitation,
        hasReviewed: true,
        canEdit: Boolean(savedReview.editableUntil),
        editableUntil: savedReview.editableUntil,
        review: savedReview,
      });
      setSuccessMessage(
        invitation.hasReviewed ? "Votre avis a été modifié." : "Votre avis a été enregistré.",
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Une erreur est survenue. Veuillez réessayer.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const existingReview = invitation?.review;

  return (
    <SiteShell>
      <section className="container-x max-w-2xl py-14 md:py-20">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm md:p-10">
          {query.isLoading ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center text-sm text-muted-foreground">
              <LoaderCircle size={24} className="animate-spin" />
              Chargement du formulaire…
            </div>
          ) : !token ? (
            <RatingMessage
              title="Lien incomplet"
              message="Le lien de notation ne contient pas de jeton valide."
            />
          ) : query.isError || !invitation ? (
            <RatingMessage
              title="Lien introuvable"
              message={
                query.error instanceof Error
                  ? query.error.message
                  : "Ce lien de notation est invalide ou a expiré."
              }
            />
          ) : (
            <>
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                Votre expérience
              </p>
              <h1 className="mt-3 font-display text-3xl font-bold">{invitation.resource.title}</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {invitation.hasReviewed
                  ? invitation.canEdit
                    ? "Vous pouvez modifier votre avis pendant les 24 heures suivant son envoi."
                    : "Votre avis a déjà été enregistré et ne peut plus être modifié."
                  : "Partagez votre expérience avec cette ressource."}
              </p>

              {canSubmit ? (
                <form onSubmit={(event) => void handleSubmit(event)} className="mt-8 space-y-6">
                  <fieldset>
                    <legend className="text-sm font-semibold">Votre note</legend>
                    <div
                      className="mt-3 flex gap-2"
                      role="radiogroup"
                      aria-label="Note sur cinq étoiles"
                    >
                      {Array.from({ length: 5 }, (_, index) => {
                        const value = index + 1;
                        return (
                          <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={rating === value}
                            aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
                            onClick={() => setRating(value)}
                            className="cursor-pointer rounded p-1 text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Star
                              size={32}
                              className={
                                value <= rating ? "fill-accent" : "text-muted-foreground/30"
                              }
                            />
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <label className="block text-sm font-semibold">
                    Votre nom{" "}
                    <span className="font-normal text-muted-foreground">(facultatif)</span>
                    <input
                      type="text"
                      maxLength={100}
                      value={reviewerName}
                      onChange={(event) => setReviewerName(event.target.value)}
                      placeholder="Nom affiché avec votre avis"
                      className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>

                  <label className="block text-sm font-semibold">
                    Votre avis{" "}
                    <span className="font-normal text-muted-foreground">(facultatif)</span>
                    <textarea
                      maxLength={250}
                      rows={5}
                      value={reviewText}
                      onChange={(event) => setReviewText(event.target.value)}
                      placeholder="Qu’avez-vous pensé de cette ressource ?"
                      className="mt-2 w-full resize-y rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <span className="mt-1 block text-right text-xs font-normal text-muted-foreground">
                      {reviewText.length}/250
                    </span>
                  </label>

                  {error && (
                    <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" />
                      {error}
                    </p>
                  )}
                  {successMessage && (
                    <p role="status" className="text-sm font-medium text-leaf">
                      {successMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting && <LoaderCircle size={16} className="animate-spin" />}
                    {isSubmitting
                      ? "Enregistrement…"
                      : invitation.hasReviewed
                        ? "Mettre à jour mon avis"
                        : "Envoyer mon avis"}
                  </button>
                </form>
              ) : (
                <div className="mt-8 rounded-2xl bg-muted/60 p-5">
                  {existingReview && (
                    <>
                      <div
                        className="flex gap-1"
                        aria-label={`${existingReview.rating} étoiles sur 5`}
                      >
                        {Array.from({ length: 5 }, (_, index) => (
                          <Star
                            key={index}
                            size={17}
                            className={
                              index < existingReview.rating
                                ? "fill-accent text-accent"
                                : "text-muted-foreground/30"
                            }
                          />
                        ))}
                      </div>
                      {existingReview.review && (
                        <p className="mt-3 text-sm leading-relaxed">{existingReview.review}</p>
                      )}
                    </>
                  )}
                  <p className="mt-3 text-sm text-muted-foreground">
                    Merci d’avoir partagé votre avis.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </SiteShell>
  );
}

function RatingMessage({ title, message }: { title: string; message: string }) {
  return (
    <div className="py-8 text-center">
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{message}</p>
    </div>
  );
}
