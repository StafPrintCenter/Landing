export function RatingNotFoundState({
  title = "Lien introuvable",
  message,
}: {
  title?: string;
  message: string;
}) {
  return (
    <div className="py-8 text-center">
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{message}</p>
    </div>
  );
}
