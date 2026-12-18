import { BaseModal } from "@/components/modal/BaseModal";

interface AbandonCheckoutModalProps {
  isOpen: boolean;
  resourceTitle: string;
  resourcePrice: string;
  onKeepShopping: () => void;
  onConfirmAbandon: () => void;
}

export function AbandonCheckoutModal({
  isOpen,
  resourceTitle,
  resourcePrice,
  onKeepShopping,
  onConfirmAbandon,
}: AbandonCheckoutModalProps) {
  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onKeepShopping}
      variant="center"
      maxWidthClassName="max-w-md"
      backdropClassName="bg-background/80 backdrop-blur-sm"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="abandon-checkout-title"
        aria-describedby="abandon-checkout-description"
        className="p-6"
      >
        <h2 id="abandon-checkout-title" className="font-display text-lg font-bold">
          Abandonner l’achat de « {resourceTitle} » ?
        </h2>
        <p
          id="abandon-checkout-description"
          className="mt-2 text-sm leading-relaxed text-muted-foreground"
        >
          Vous n’avez pas terminé le paiement de « {resourceTitle} » ({resourcePrice}). Voulez-vous
          vraiment abandonner votre achat ?
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onConfirmAbandon}
            className="cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-muted"
          >
            Abandonner
          </button>
          <button
            type="button"
            onClick={onKeepShopping}
            className="cursor-pointer rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Poursuivre
          </button>
        </div>
      </div>
    </BaseModal>
  );
}
