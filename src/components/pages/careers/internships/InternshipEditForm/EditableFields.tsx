import { FileUploadField } from "@/components/pages/careers/FileUploadField";
import type { APIInternshipRequest, InternshipEditableField } from "@/data/internships";

export type InternshipEditValues = {
  firstName: string;
  lastName: string;
  phone: string;
  institution: string;
  fieldOfStudy: string;
  desiredStartDate: string;
  duration: string;
  message: string;
};

interface EditableFieldsProps {
  canEdit: (field: InternshipEditableField) => boolean;
  values: InternshipEditValues;
  updateValue: (field: keyof InternshipEditValues, value: string) => void;
  request: APIInternshipRequest;
  cv: File | null;
  setCv: (file: File | null) => void;
}

export function EditableFields({
  canEdit,
  values,
  updateValue,
  request,
  cv,
  setCv,
}: EditableFieldsProps) {
  return (
    <>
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
    </>
  );
}
