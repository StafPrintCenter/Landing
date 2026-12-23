import { AlertCircle, Download } from "lucide-react";
import {
  formatResourcePrice,
  getResourcePaymentStatusDetails,
  type APIResource,
  type ResourcePayment,
} from "@/data/resources";
import { InvoiceDownloadButton } from "@/components/pages/invoice/InvoiceDownloadButton";
import { ResourceDownloadAction } from "../detail/DownloadAction";

interface PaymentDetailsProps {
  resource: APIResource;
  payment: ResourcePayment | null;
  isApproved: boolean;
  message?: string | null;
  autoPollingStopped?: boolean;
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
        <p>
          {message ?? "Indiquez l'identifiant SPC de votre transaction pour vérifier le paiement."}
        </p>
      </div>
    );
  }

  const statusDetails = getResourcePaymentStatusDetails(payment.status);
  const StatusIcon = statusDetails.Icon;

  return (
    <div className="mt-4 rounded-xl border border-border bg-muted/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">Statut</span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusDetails.badgeClassName}`}
        >
          <StatusIcon size={14} /> {statusDetails.label}
        </span>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Montant payé</dt>
          <dd className="mt-0.5 font-semibold">
            {payment.amount.toLocaleString("fr-FR")} {payment.currency}
          </dd>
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
            <dd className="mt-0.5 font-medium">
              {new Date(payment.paidAt).toLocaleString("fr-FR")}
            </dd>
          </div>
        )}
      </dl>
      {isApproved ? (
        <>
          <ResourceDownloadAction
            key={payment.id}
            slug={resource.slug}
            transactionId={payment.id}
          />
          <div className="mt-4 border-t border-border pt-4">
            <InvoiceDownloadButton transactionId={payment.id} />
            <p className="mt-2 text-xs text-muted-foreground">
              Facture disponible en ligne pendant 7 jours après le paiement.
            </p>
          </div>
        </>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          {payment.status.toLowerCase() === "pending" && autoPollingStopped
            ? "La vérification automatique est terminée. Utilisez le bouton ci-dessous pour vérifier à nouveau."
            : statusDetails.message}
        </p>
      )}
      <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
        Prix de la ressource :{" "}
        <strong className="text-foreground">{formatResourcePrice(resource.effectivePrice)}</strong>
        {isApproved && (
          <span className="ml-3 inline-flex items-center gap-1 font-semibold text-leaf">
            <Download size={14} /> Paiement confirmé
          </span>
        )}
      </p>
    </div>
  );
}
