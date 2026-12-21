import { useState } from "react";
import { AlertCircle, LoaderCircle, Star } from "lucide-react";
import type { ResourceReviewInvitation, ResourceReviewSubmission } from "@/data/resources";

interface RatingFormProps {
  review: ResourceReviewInvitation["review"];
  isSubmitting: boolean;
  error: string | null;
  onCancel?: () => void;
  onSubmit: (submission: ResourceReviewSubmission) => void;
}

export function RatingForm({ review, isSubmitting, error, onCancel, onSubmit }: RatingFormProps) {
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [reviewerName, setReviewerName] = useState(review?.reviewerName ?? "");
  const [reviewText, setReviewText] = useState(review?.review ?? "");
  const [ratingError, setRatingError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating < 1 || rating > 5) {
      setRatingError("Choisissez une note entre 1 et 5 étoiles.");
      return;
    }

    setRatingError(null);
    onSubmit({
      rating,
      reviewerName: reviewerName.trim() || undefined,
      review: reviewText.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      <fieldset>
        <legend className="text-sm font-semibold">Votre note</legend>
        <div className="mt-3 flex gap-2" role="radiogroup" aria-label="Note sur cinq étoiles">
          {Array.from({ length: 5 }, (_, index) => {
            const value = index + 1;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
                onClick={() => {
                  setRating(value);
                  setRatingError(null);
                }}
                className="cursor-pointer rounded p-1 text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Star
                  size={32}
                  className={value <= rating ? "fill-accent" : "text-muted-foreground/30"}
                />
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="block text-sm font-semibold">
        Votre nom <span className="font-normal text-muted-foreground">(facultatif)</span>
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
        Votre avis <span className="font-normal text-muted-foreground">(facultatif)</span>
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

      {(error || ratingError) && (
        <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error ?? ratingError}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border border-border px-5 py-3.5 text-sm font-semibold transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
          >
            Annuler
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting && <LoaderCircle size={16} className="animate-spin" />}
          {isSubmitting
            ? "Enregistrement…"
            : review
              ? "Mettre à jour mon avis"
              : "Envoyer mon avis"}
        </button>
      </div>
    </form>
  );
}
