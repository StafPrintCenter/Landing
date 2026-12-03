interface FormFeedbackProps {
  error: string | null;
  isSubmitting: boolean;
}

export function FormFeedback({ error, isSubmitting }: FormFeedbackProps) {
  return (
    <>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Envoi en cours…" : "Renvoyer ma candidature"}
      </button>
    </>
  );
}
