import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { z } from "zod";
import { zodValidator } from "@tanstack/zod-adapter";
import { ArrowLeft, LoaderCircle, CornerDownLeft } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { SITE } from "@/data/site";
import { RatingForm, ReviewSummary } from "@/components/pages/resources/rating";
import {
  fetchResourceReview,
  fetchResourceBySlug,
  submitResourceReview,
} from "@/stores/useResourcesStore";
import {
  removeResourceReviewSession,
  saveResourceReviewSession,
} from "@/lib/resource-review-session";
import { buildShareUrl } from "@/lib/share/build-share-url";
import type { ResourceReviewInvitation, ResourceReviewSubmission } from "@/data/resources";

const ratingSearchSchema = z.object({
  reviewToken: z.string().optional(),
  token: z.string().optional(),
});

export const Route = createFileRoute("/ressources/$slug/rate")({
  validateSearch: zodValidator(ratingSearchSchema),
  loader: async ({ params }) => {
    const resource = await fetchResourceBySlug(params.slug, { trackView: false });
    if (!resource) throw notFound();
    return { resource };
  },
  head: ({ params }) => ({
    meta: [{ title: `Noter une ressource | ${SITE.name}` }, { name: "robots", content: "noindex" }],
    links: [{ rel: "canonical", href: buildShareUrl(`/ressources/${params.slug}/rate`) }],
  }),
  component: ResourceRatingPage,
});

function ResourceRatingPage() {
  const { slug } = Route.useParams();
  const { resource } = Route.useLoaderData();
  const { reviewToken, token: tokenSearch } = Route.useSearch();
  const token = reviewToken || tokenSearch || "";
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [updatedInvitation, setUpdatedInvitation] = useState<ResourceReviewInvitation | null>(null);

  const query = useQuery({
    queryKey: ["resources", "review-link", slug, token],
    queryFn: () => fetchResourceReview(slug, token),
    enabled: token.length > 0,
    retry: false,
  });
  const invitation = updatedInvitation ?? query.data;

  useEffect(() => {
    const review = invitation?.review;
    if (!review) return;

    if (invitation.canEdit) {
      saveResourceReviewSession(slug, review.id, token, review.editableUntil);
    } else {
      removeResourceReviewSession(slug, review.id);
    }
  }, [invitation, slug, token]);

  const handleSubmit = async (submission: ResourceReviewSubmission) => {
    if (!invitation || !token) return;
    setError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const savedReview = await submitResourceReview(
        slug,
        token,
        submission,
        invitation.hasReviewed,
      );
      setUpdatedInvitation({
        ...invitation,
        hasReviewed: true,
        canEdit: Boolean(savedReview.editableUntil),
        editableUntil: savedReview.editableUntil,
        review: savedReview,
      });
      setIsEditing(false);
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

  return (
    <SiteShell>
      <section className="container-x max-w-2xl py-10 md:py-16">
        <nav aria-label="Navigation ressource" className="mb-6 flex flex-wrap gap-x-6 gap-y-2">
          <Link
            to="/ressources"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft size={15} /> Toutes les ressources
          </Link>
          <Link
            to="/ressources/$slug"
            params={{ slug }}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <CornerDownLeft size={15} /> Retour à la ressource
          </Link>
        </nav>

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
              <h1 className="mt-3 font-display text-3xl font-bold">{resource.title}</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {invitation.hasReviewed
                  ? invitation.canEdit
                    ? "Votre avis est enregistré et peut être modifié pendant 24 heures après son envoi."
                    : "Votre avis a déjà été enregistré et ne peut plus être modifié."
                  : "Partagez votre expérience avec cette ressource."}
              </p>

              {successMessage && (
                <p role="status" className="mt-5 text-sm font-medium text-leaf">
                  {successMessage}
                </p>
              )}

              {invitation.hasReviewed && invitation.review && !isEditing ? (
                <ReviewSummary
                  review={invitation.review}
                  canEdit={invitation.canEdit}
                  onEdit={() => setIsEditing(true)}
                />
              ) : (
                <RatingForm
                  key={invitation.review?.id ?? "new-review"}
                  review={invitation.review}
                  isSubmitting={isSubmitting}
                  error={error}
                  onSubmit={handleSubmit}
                />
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
