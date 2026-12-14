import { AlertCircle, BadgeCheck, Download } from "lucide-react";
import type { APIResource } from "@/data/resources";
import { formatResourcePrice } from "@/data/resources";
import type { ResourcePayment } from "@/stores/useResourcesStore";
import { InvoiceDownloadButton } from "@/components/pages/invoice/InvoiceDownloadButton";
import { ResourceDownloadAction } from "../detail/DownloadAction";

interface PaymentDetailsProps {
  resource: APIResource;
  payment: ResourcePayment | null;
  isApproved: boolean;
  message?: string | null;
  autoPollingStopped?: boolean;
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    approved: "Approuvé",
    canceled: "Annulé",
    declined: "Refusé",
    expired: "Expiré",
    failed: "Échoué",
    pending: "En attente",
    refunded: "Remboursé",
  };

  return labels[status.toLowerCase()] ?? status;
}

function getStatusMessage(status: string) {
  switch (status.toLowerCase()) {
    case "pending":
      return "Confirmez la demande reçue sur votre téléphone (Wave ou MTN). Cette page se mettra à jour toute seule.";
    case "canceled":
      return "Le paiement a été annulé. Si vous avez confirmé la demande sur votre téléphone, contactez l'assistance.";
    case "declined":
      return "Le paiement a été refusé. Vérifiez votre solde ou votre moyen de paiement, puis contactez l'assistance si besoin.";
    case "expired":
      return "La demande de paiement a expiré. Relancez votre paiement ou contactez l'assistance si vous avez déjà été débité.";
    case "failed":
      return "Le paiement n'a pas pu être finalisé. Contactez l'assistance si vous avez été débité.";
    case "refunded":
      return "Ce paiement a été remboursé. Contactez l'assistance si vous avez une question sur votre téléchargement.";
    default:
      return "Le téléchargement sera disponible dès que le paiement sera approuvé.";
  }
}

export function PaymentDetails({
  resource,
  payment,
  isApproved,
  message,
  autoPollingStopped = false,
}: PaymentDetailsProps) {
  if (!payment) {
    return (
      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-muted-foreground">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600" />
        <p>{message ?? "Indiquez l'identifiant SPC de votre transaction pour vérifier le paiement."}</p>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-border bg-muted/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">Statut</span>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${isApproved ? "bg-leaf/15 text-leaf" : "bg-amber-500/10 text-amber-600"}`}>
          <BadgeCheck size={14} /> {getStatusLabel(payment.status)}
        </span>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Montant payé</dt>
          <dd className="mt-0.5 font-semibold">{payment.amount.toLocaleString("fr-FR")} {payment.currency}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Ressource</dt>
          <dd className="mt-0.5 font-semibold">{resource.title}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Description</dt>
          <dd className="mt-0.5">{payment.description}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground">Identifiant de transaction SPC</dt>
          <dd className="mt-0.5 break-all font-mono text-xs">{payment.id}</dd>
        </div>
        {payment.paidAt && (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground">Payé le</dt>
            <dd className="mt-0.5 font-medium">{new Date(payment.paidAt).toLocaleString("fr-FR")}</dd>
          </div>
        )}
      </dl>
      {isApproved ? (
        <>
          <ResourceDownloadAction key={payment.id} slug={resource.slug} transactionId={payment.id} />
          <div className="mt-4 border-t border-border pt-4">
            <InvoiceDownloadButton transactionId={payment.id} />
            <p className="mt-2 text-xs text-muted-foreground">Facture disponible en ligne pendant 7 jours après le paiement.</p>
          </div>
        </>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          {payment.status.toLowerCase() === "pending" && autoPollingStopped
            ? "La vérification automatique est terminée. Utilisez le bouton ci-dessous pour vérifier à nouveau."
            : getStatusMessage(payment.status)}
        </p>
      )}
      <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
        Prix de la ressource : <strong className="text-foreground">{formatResourcePrice(resource.price)}</strong>
        {isApproved && <span className="ml-3 inline-flex items-center gap-1 font-semibold text-leaf"><Download size={14} /> Paiement confirmé</span>}
      </p>
    </div>
  );
}
