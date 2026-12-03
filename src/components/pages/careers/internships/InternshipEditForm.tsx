import { useState } from "react";
import { FileUploadField } from "@/components/pages/careers/FileUploadField";
import type { APIInternshipRequest, InternshipEditableField } from "@/data/internships";
import {
  InternshipApiError,
  submitInternshipRequestUpdate,
  type InternshipRequestUpdatePayload,
} from "@/stores/useInternshipsStore";
import { resolveStorageUrl } from "@/lib/api/file";
import { EditableFields, type InternshipEditValues } from "./InternshipEditForm/EditableFields";
import { FormFeedback } from "./InternshipEditForm/FormFeedback";
import { InfoRequestedMessage } from "./InternshipEditForm/InfoRequestedMessage";

type Props = {
  request: APIInternshipRequest;
  email: string;
  token: string;
  onUpdated: (request: APIInternshipRequest) => void;
};

export function InternshipEditForm({ request, email, token, onUpdated }: Props) {
  const [values, setValues] = useState<InternshipEditValues>({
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

  const canEdit = (field: InternshipEditableField) => request.editableFields.includes(field);
  const updateValue = (field: keyof InternshipEditValues, value: string) =>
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
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
      <InfoRequestedMessage html={request.infoRequestedMessage ?? ""} />

      <div className="w-full space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs md:p-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Modifier ma candidature
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <EditableFields
            canEdit={canEdit}
            values={values}
            updateValue={updateValue}
            request={request}
            cv={cv}
            setCv={setCv}
          />
          <FormFeedback error={error} isSubmitting={isSubmitting} />
        </form>
      </div>
    </div>
  );
}
