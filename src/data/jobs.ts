import { Search, ListChecks, Clock, CheckCircle2, XCircle, LucideIcon } from "lucide-react";

export type JobContractType = "cdi" | "cdd" | "stage" | "freelance" | "alternance";

export const JOB_CONTRACT_TYPES: JobContractType[] = ["cdi", "cdd", "stage", "freelance", "alternance"];

export const JOB_CONTRACT_TYPE_LABELS: Record<JobContractType, string> = {
  cdi: "CDI",
  cdd: "CDD",
  stage: "Stage",
  freelance: "Freelance",
  alternance: "Alternance",
};

export type JobWorkMode = "presentiel" | "hybride" | "teletravail";

export const JOB_WORK_MODE_LABELS: Record<JobWorkMode, string> = {
  presentiel: "Présentiel",
  hybride: "Hybride",
  teletravail: "Télétravail",
};

// --- Mapping pour JobEducationLevel ---
export type JobEducationLevel =
  | "sans_diplome"
  | "bepc"
  | "bac"
  | "bac+2"
  | "bac+3"
  | "master"
  | "doctorat";

export const JOB_EDUCATION_LEVEL_LABELS: Record<JobEducationLevel, string> = {
  sans_diplome: "Sans diplôme / Autodidacte",
  bepc: "BEPC",
  bac: "BAC",
  "bac+2": "BAC +2 (BTS, DUT, DEUG)",
  "bac+3": "BAC +3 (Licence)",
  master: "BAC +5 (Master, DEA, Ingénieur)",
  doctorat: "Doctorat (PhD)",
};

/**
 * Retourne le libellé formaté pour un niveau d'études.
 */
export function getEducationLevelLabel(level?: JobEducationLevel | string | null): string {
  if (!level) return "Non renseigné";
  if (level in JOB_EDUCATION_LEVEL_LABELS) {
    return JOB_EDUCATION_LEVEL_LABELS[level as JobEducationLevel];
  }
  return level;
}

export type APIJobOffer = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  department: string;
  contractType: JobContractType;
  workMode: JobWorkMode;
  location: string;
  numPositions: number;
  description: string;
  missions: string[];
  profile: string[];
  educationLevel: JobEducationLevel | string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  expiresAt: string;
  isExpired?: boolean;
  canApply?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

// --- Configuration des statuts de candidature ---
export type JobApplicationStatus = "pending" | "accepted" | "rejected" | string;

export interface JobApplicationStatusConfig {
  label: string;
  className: string;
  icon: LucideIcon;
}

export const STATUS_CONFIG: Record<
  JobApplicationStatus,
  JobApplicationStatusConfig
> = {
  pending: {
    label: "En attente d'examen",
    className:
      "border-amber-500/20 bg-amber-500/10 text-amber-600",
    icon: Clock,
  },

  reviewing: {
    label: "En cours d'examen",
    className:
      "border-blue-500/20 bg-blue-500/10 text-blue-600",
    icon: Search,
  },

  shortlisted: {
    label: "Présélectionnée",
    className:
      "border-violet-500/20 bg-violet-500/10 text-violet-600",
    icon: ListChecks,
  },

  accepted: {
    label: "Candidature retenue",
    className:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    icon: CheckCircle2,
  },

  rejected: {
    label: "Non retenue",
    className:
      "border-muted-foreground/20 bg-muted text-muted-foreground",
    icon: XCircle,
  },
};

export type APIJobApplication = {
  id: string;
  jobOfferId: string;
  jobOffer: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  educationLevel?: JobEducationLevel | string | null;
  coverLetter: string | null;
  coverLetterPath?: string | null;
  cvUrl: string;
  coverLetterFileUrl?: string | null;
  status: JobApplicationStatus;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export function isJobOfferExpired(
  offer: Pick<APIJobOffer, "expiresAt" | "isExpired">,
): boolean {
  return offer.isExpired ?? new Date(offer.expiresAt) < new Date();
}

export function canApplyToJobOffer(
  offer: Pick<APIJobOffer, "expiresAt" | "isExpired" | "canApply">,
): boolean {
  return offer.canApply ?? !isJobOfferExpired(offer);
}

export function formatSalaryRange(min: number | null, max: number | null): string | null {
  if (!min && !max) return null;
  const fmt = (n: number) => n.toLocaleString("fr-FR");
  if (min && max) return `${fmt(min)} - ${fmt(max)} FCFA`;
  if (min) return `À partir de ${fmt(min)} FCFA`;
  return `Jusqu'à ${fmt(max as number)} FCFA`;
}