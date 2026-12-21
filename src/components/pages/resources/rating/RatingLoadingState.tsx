import { LoaderCircle } from "lucide-react";

export function RatingLoadingState() {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center text-sm text-muted-foreground">
      <LoaderCircle size={24} className="animate-spin" />
      Chargement du formulaire…
    </div>
  );
}
