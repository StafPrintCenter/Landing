import { type FormationTheme, FORMATION_THEMES, DISCIPLINE_COLORS } from "@/data/categories";
export type { FormationTheme };
export { FORMATION_THEMES, DISCIPLINE_COLORS };

export type FormationProgramStep = {
  title: string;
  items: string[];
};

export type FormationLevel = "Débutant" | "Intermédiaire" | "Avancé";

export type EnrollmentStatus = "open" | "closed" | "full" | "waiting_list";

export type APIFormation = {
  id: string;
  title: string;
  theme: FormationTheme;
  duration: string;
  durationHours: number;
  level: FormationLevel;
  price: number;
  originalPrice?: number | null;
  discountPercentage?: number;
  maxSeats: number | null;
  seatsRemaining: number | null;
  currentStudents?: number;
  enrollmentStatus?: EnrollmentStatus;
  location?: string;
  coverColor?: string;
  startDate?: string | null;
  endDate?: string | null;
  registrationDeadline?: string | null;
  updatedAt?: string;
  short: string;
  audience?: string;
  objectives: string[];
  prerequisites?: string[];
  program?: FormationProgramStep[];
  certification?: string;
  schedule?: string;
};

/**
 * Helper de formatage de date natif (remplace la dépendance à @/lib/api)
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatTrainingPrice(price: number): string {
  return price === 0 ? "Gratuit" : `${price.toLocaleString("fr-FR")} FCFA`;
}

/**
 * Retourne les classes Tailwind associées à la couleur d'un thème de formation,
 * avec un fallback neutre si le thème n'est pas répertorié.
 */
export function getThemeColor(theme: string): string {
  return (
    DISCIPLINE_COLORS[theme as FormationTheme] || "border-border bg-muted text-muted-foreground"
  );
}

/**
 * Inscription.
 */
export type TrainingRegistrationSchedule = "Semaine" | "Weekend" | "Planning";
export type TrainingRegistrationStatus =
  "pending" | "contacted" | "accepted" | "rejected" | "cancelled";

export interface CreateTrainingRegistrationParams {
  trainingId: string;
  fullName: string;
  phone: string;
  email: string;
  schedulePreference: TrainingRegistrationSchedule;
  notes?: string;
  programRead: boolean;
  consentAccepted: boolean;
  turnstileToken: string;
}

export type APITrainingRegistration = {
  id: string;
  trainingId: string;
  training: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  schedulePreference: TrainingRegistrationSchedule;
  notes: string | null;
  programRead: boolean;
  status: TrainingRegistrationStatus;
  studentId: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

/**
 * Raisons métier renvoyées par l'API en cas d'échec (403/409),
 * en plus des erreurs de validation classiques (422).
 */
export type TrainingRegistrationErrorReason =
  "blocked" | "has_account" | "in_progress" | "pending_account" | "full";

export interface TrainingRegistrationErrorPayload {
  message?: string;
  reason?: TrainingRegistrationErrorReason;
  errors?: Record<string, string[]>;
}
