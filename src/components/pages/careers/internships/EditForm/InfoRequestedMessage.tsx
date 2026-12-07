interface InfoRequestedMessageProps {
  html: string;
}

export function InfoRequestedMessage({ html }: InfoRequestedMessageProps) {
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs md:p-8 lg:sticky lg:top-24 lg:self-start">
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground">Informations demandées</h2>
        <div
          className="rich-text-content mt-2 text-sm text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
      <p className="text-xs text-muted-foreground border-t pt-2">
        Seuls les champs sélectionnés par l’équipe peuvent être modifiés. Après l’envoi, la demande repassera en cours d’examen.
      </p>
    </section>
  );
}
