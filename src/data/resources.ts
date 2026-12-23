import {
  BadgeCheck,
  Ban,
  BookOpen,
  CircleHelp,
  CircleX,
  Clock3,
  LayoutTemplate,
  RotateCcw,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const RESOURCE_CATEGORIES = ["Gabarit", "Guide", "Outil"] as const;
export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export type APIResourceReview = {
  id: string;
  reviewerName?: string;
  rating: number;
  review?: string;
  createdAt: string;
};

export type ResourceReviewsPagination = {
  currentPage: number;
  perPage: number;
  total: number;
  lastPage: number;
  from: number | null;
  to: number | null;
};

export type APIResource = {
  id?: string;
  slug: string;
  title: string;
  category: ResourceCategory;
  price: number;
  effectivePrice: number;
  originalPrice: number | null;
  promotionStartsAt?: string | null;
  promotionEndsAt?: string | null;
  discountPercentage: number;
  cover?: string | null;
  demoUrl?: string | null;
  previews?: string[] | null;
  status: string;
  short: string;
  format: string;
  meta: string;
  viewsCount?: number;
  downloadsCount?: number;
  reviewsCount?: number;
  averageRating?: number | null;
  reviews?: APIResourceReview[];
  reviewsPagination?: ResourceReviewsPagination;
  description?: string;
  includes?: string[];
  outcomes?: string[];
  audience?: string;
  requirements?: string[];
  license?: string;
  downloadUrl?: string | null;
  downloadFileName?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ResourcePaymentStatus =
  "pending" | "approved" | "canceled" | "declined" | "expired" | "failed" | "refunded";

export interface ResourceDownload {
  url: string;
  expires_in: number;
  file_name: string;
  review_url?: string;
  remaining_downloads?: number;
}

export interface ResourceReviewInvitation {
  resource: {
    slug: string;
    title: string;
  };
  hasReviewed: boolean;
  canEdit: boolean;
  editableUntil: string | null;
  review:
    | (Pick<APIResourceReview, "id" | "reviewerName" | "rating" | "review"> & {
        editableUntil: string | null;
      })
    | null;
}

export interface ResourceReviewSubmission {
  rating: number;
  reviewerName?: string;
  review?: string;
}

export interface ResourceActivityMetric {
  total: number;
  thisWeek: number;
  trend: {
    direction: "up" | "down" | "stable";
    change: number;
    percentage: number | null;
  };
  top: Array<{
    name: string;
    slug: string;
    isPaid: boolean;
    count: number;
  }>;
}

export interface ResourcePublicState {
  views: ResourceActivityMetric;
  downloads: ResourceActivityMetric;
}

export interface ResourceCheckout {
  id: string;
  status: ResourcePaymentStatus;
  amount: number;
  currency: string;
  description: string;
  payableType: string;
  payableId: string;
  provider: ResourcePaymentProvider;
  network?: string;
  action: "redirect" | "await_confirmation" | null;
  paymentUrl?: string;
  paidAt: string | null;
  createdAt: string;
}

export type ResourcePayment = Omit<ResourceCheckout, "paymentUrl">;

export type ResourcePaymentProvider = "fedapay" | "feexpay";

export interface ResourcePaymentMethod {
  provider: ResourcePaymentProvider;
  label: string;
  isDefault: boolean;
  flow: "redirect" | "push";
  networks: Array<{ code: string; label: string }>;
  limits?: { min: number; max: number };
}

export interface ResourcePaymentMethods {
  data: ResourcePaymentMethod[];
  default: ResourcePaymentProvider;
}

export interface ResourceCheckoutDetails {
  email?: string;
  firstName?: string;
  lastName?: string;
  provider: ResourcePaymentProvider;
  network?: string;
  phone?: string;
}

export interface ResourcePaymentStatusDetails {
  label: string;
  title: string;
  badgeClassName: string;
  panelClassName: string;
  iconClassName: string;
  Icon: LucideIcon;
  message: string;
}

const RESOURCE_PAYMENT_STATUS_DETAILS: Record<ResourcePaymentStatus, ResourcePaymentStatusDetails> =
  {
    approved: {
      label: "Approuvé",
      title: "Paiement approuvé",
      badgeClassName: "bg-leaf/15 text-leaf",
      panelClassName: "bg-leaf/10",
      iconClassName: "bg-leaf/15 text-leaf",
      Icon: BadgeCheck,
      message: "Le paiement a été approuvé. Votre téléchargement est disponible.",
    },
    pending: {
      label: "En attente",
      title: "Paiement en attente",
      badgeClassName: "bg-amber-500/10 text-amber-600",
      panelClassName: "bg-amber-500/10",
      iconClassName: "bg-amber-500/15 text-amber-600",
      Icon: Clock3,
      message:
        "Confirmez la demande reçue sur votre téléphone. Cette page se mettra à jour toute seule.",
    },
    canceled: {
      label: "Annulé",
      title: "Paiement annulé",
      badgeClassName: "bg-muted text-muted-foreground",
      panelClassName: "bg-muted/70",
      iconClassName: "bg-muted text-muted-foreground",
      Icon: Ban,
      message:
        "Le paiement a été annulé. Si vous avez confirmé la demande sur votre téléphone, contactez l'assistance.",
    },
    declined: {
      label: "Refusé",
      title: "Paiement refusé",
      badgeClassName: "bg-destructive/10 text-destructive",
      panelClassName: "bg-destructive/5",
      iconClassName: "bg-destructive/10 text-destructive",
      Icon: CircleX,
      message:
        "Le paiement a été refusé. Vérifiez votre solde ou votre moyen de paiement, puis contactez l'assistance si besoin.",
    },
    expired: {
      label: "Expiré",
      title: "Paiement expiré",
      badgeClassName: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
      panelClassName: "bg-orange-500/5",
      iconClassName: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
      Icon: Clock3,
      message:
        "La demande de paiement a expiré. Relancez votre paiement ou contactez l'assistance si vous avez déjà été débité.",
    },
    failed: {
      label: "Échoué",
      title: "Paiement échoué",
      badgeClassName: "bg-destructive/10 text-destructive",
      panelClassName: "bg-destructive/5",
      iconClassName: "bg-destructive/10 text-destructive",
      Icon: CircleX,
      message:
        "Le paiement n'a pas pu être finalisé. Contactez l'assistance si vous avez été débité.",
    },
    refunded: {
      label: "Remboursé",
      title: "Paiement remboursé",
      badgeClassName: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
      panelClassName: "bg-sky-500/5",
      iconClassName: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
      Icon: RotateCcw,
      message:
        "Ce paiement a été remboursé. Contactez l'assistance si vous avez une question sur votre téléchargement.",
    },
  };

const UNKNOWN_RESOURCE_PAYMENT_STATUS: ResourcePaymentStatusDetails = {
  label: "Statut inconnu",
  title: "Statut du paiement inconnu",
  badgeClassName: "bg-muted text-muted-foreground",
  panelClassName: "bg-muted/70",
  iconClassName: "bg-muted text-muted-foreground",
  Icon: CircleHelp,
  message:
    "Le statut de cette transaction ne peut pas être interprété pour le moment. Contactez l'assistance.",
};

function isResourcePaymentStatus(status: string): status is ResourcePaymentStatus {
  return Object.prototype.hasOwnProperty.call(RESOURCE_PAYMENT_STATUS_DETAILS, status);
}

export function getResourcePaymentStatusDetails(status: string): ResourcePaymentStatusDetails {
  const normalizedStatus = status.toLowerCase();
  if (isResourcePaymentStatus(normalizedStatus)) {
    return RESOURCE_PAYMENT_STATUS_DETAILS[normalizedStatus];
  }
  return status
    ? { ...UNKNOWN_RESOURCE_PAYMENT_STATUS, label: status }
    : UNKNOWN_RESOURCE_PAYMENT_STATUS;
}

export const CATEGORY_ICONS: Record<ResourceCategory, LucideIcon> = {
  Gabarit: LayoutTemplate,
  Guide: BookOpen,
  Outil: Wrench,
};

export function getResourceIcon(resource: Pick<APIResource, "category">): LucideIcon {
  return CATEGORY_ICONS[resource.category];
}

export function formatResourcePrice(price: number) {
  return price === 0 ? "Gratuit" : `${new Intl.NumberFormat("fr-FR").format(price)} FCFA`;
}
