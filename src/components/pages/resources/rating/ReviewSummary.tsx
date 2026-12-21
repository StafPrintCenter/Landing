import { Pencil, Star } from "lucide-react";
import type { ResourceReviewInvitation } from "@/data/resources";

interface ReviewSummaryProps {
  review: NonNullable<ResourceReviewInvitation["review"]>;
  canEdit: boolean;
  onEdit: () => void;
}

export function ReviewSummary({ review, canEdit, onEdit }: ReviewSummaryProps) {
  return (
    <div className="mt-8 rounded-2xl bg-muted/60 p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-1" aria-label={`${review.rating} étoiles sur 5`}>
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              size={17}
              className={
                index < review.rating ? "fill-accent text-accent" : "text-muted-foreground/30"
              }
            />
          ))}
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs font-semibold transition hover:border-primary hover:text-primary"
          >
            <Pencil size={13} /> Modifier mon avis
          </button>
        )}
      </div>
      {review.review && <p className="mt-3 text-sm leading-relaxed">{review.review}</p>}
      <p className="mt-3 text-sm text-muted-foreground">
        {canEdit
          ? "Votre avis est enregistré. Vous pouvez encore le modifier."
          : "Merci d’avoir partagé votre avis."}
      </p>
    </div>
  );
}
