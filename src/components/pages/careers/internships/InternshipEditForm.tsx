import { useState } from "react";
import { FileUploadField } from "@/components/pages/careers/FileUploadField";
import type { APIInternshipRequest, InternshipEditableField } from "@/data/internships";
import {
  InternshipApiError,
  submitInternshipRequestUpdate,
  type InternshipRequestUpdatePayload,
} from "@/stores/useInternshipsStore";
import { resolveStorageUrl } from "@/lib/api/file";

type Props = {
  request: APIInternshipRequest;
  email: string;
  token: string;
  onUpdated: (request: APIInternshipRequest) => void;
};

export function InternshipEditForm({ request, email, token, onUpdated }: Props) {
  const editableFields = request.editableFields;
  const [values, setValues] = useState({
    firstName: request.firstName,
    lastName: request.lastName,
    phone: request.phone,
    institution: request.institution ?? "",
    fieldOfStudy: request.fieldOfStudy ?? "",
    desiredStartDate: request.desiredStartDate ?? "",
    duration: request.duration ?? "",
    message: request.message ?? "",
  });
  const [cv, setCv] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canEdit = (field: InternshipEditableField) => editableFields.includes(field);
  const updateValue = (field: keyof typeof values, value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: InternshipRequestUpdatePayload = {};
    if (canEdit("first_name") && values.firstName !== request.firstName)
      payload.first_name = values.firstName;
    if (canEdit("last_name") && values.lastName !== request.lastName)
      payload.last_name = values.lastName;
    if (canEdit("phone") && values.phone !== request.phone) payload.phone = values.phone;
    if (canEdit("institution") && values.institution !== (request.institution ?? ""))
      payload.institution = values.institution;
    if (canEdit("field_of_study") && values.fieldOfStudy !== (request.fieldOfStudy ?? ""))
      payload.field_of_study = values.fieldOfStudy;
    if (
      canEdit("desired_start_date") &&
      values.desiredStartDate !== (request.desiredStartDate ?? "")
    ) {
      payload.desired_start_date = values.desiredStartDate;
    }
    if (canEdit("duration") && values.duration !== (request.duration ?? ""))
      payload.duration = values.duration;
    if (canEdit("message") && values.message !== (request.message ?? ""))
      payload.message = values.message;
    if (canEdit("cv") && cv) payload.cv = cv;

    if (Object.keys(payload).length === 0) {
      setError("Modifiez au moins un champ avant de renvoyer votre candidature.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const updatedRequest = await submitInternshipRequestUpdate(email, token, payload);
      onUpdated({ ...updatedRequest, cvUrl: resolveStorageUrl(updatedRequest.cvUrl) });
    } catch (submitError) {
      setError(
        submitError instanceof InternshipApiError
          ? submitError.message
          : "Une erreur inattendue est survenue. Merci de réessayer.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs md:p-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-foreground">Modifier ma candidature</h2>
        <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
          {request.infoRequestedMessage}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Seuls les champs sélectionnés par l’équipe peuvent être modifiés. Après l’envoi, la demande repassera en cours d’examen.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {canEdit("first_name") && (
          <label className="block space-y-1.5 text-xs font-semibold">
            Prénom
            <input
              required
              maxLength={100}
              value={values.firstName}
              onChange={(event) => updateValue("firstName", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        )}
        {canEdit("last_name") && (
          <label className="block space-y-1.5 text-xs font-semibold">
            Nom
            <input
              required
              maxLength={100}
              value={values.lastName}
              onChange={(event) => updateValue("lastName", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        )}
        {canEdit("phone") && (
          <label className="block space-y-1.5 text-xs font-semibold">
            Téléphone
            <input
              required
              maxLength={30}
              value={values.phone}
              onChange={(event) => updateValue("phone", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        )}
        {canEdit("institution") && (
          <label className="block space-y-1.5 text-xs font-semibold">
            Établissement
            <input
              maxLength={255}
              value={values.institution}
              onChange={(event) => updateValue("institution", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        )}
        {canEdit("field_of_study") && (
          <label className="block space-y-1.5 text-xs font-semibold">
            Filière / domaine
            <input
              maxLength={255}
              value={values.fieldOfStudy}
              onChange={(event) => updateValue("fieldOfStudy", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        )}
        {canEdit("desired_start_date") && (
          <label className="block space-y-1.5 text-xs font-semibold">
            Date de début souhaitée
            <input
              type="date"
              min={new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)}
              max={new Date(new Date().setMonth(new Date().getMonth() + 6))
                .toISOString()
                .slice(0, 10)}
              value={values.desiredStartDate}
              onChange={(event) => updateValue("desiredStartDate", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        )}
        {canEdit("duration") && (
          <label className="block space-y-1.5 text-xs font-semibold">
            Durée souhaitée
            <input
              maxLength={100}
              value={values.duration}
              onChange={(event) => updateValue("duration", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        )}
        {canEdit("message") && (
          <label className="block space-y-1.5 text-xs font-semibold">
            Message
            <textarea
              maxLength={2000}
              rows={5}
              value={values.message}
              onChange={(event) => updateValue("message", event.target.value)}
              className="w-full resize-y rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        )}
        {canEdit("cv") && (
          <div className="space-y-2">
            {request.cvUrl && (
              <a
                href={request.cvUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-primary underline"
              >
                Consulter le CV actuel
              </a>
            )}
            <FileUploadField
              label="Nouveau CV"
              description="(PDF, DOC, DOCX - Max 5 Mo)"
              prompt="Choisissez le CV à joindre"
              file={cv}
              onChange={setCv}
            />
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? "Envoi en cours…" : "Renvoyer ma candidature"}
        </button>
      </form>
    </div>
  );
}
