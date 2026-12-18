import { BaseModal } from "@/components/modal/BaseModal";

interface AbandonCheckoutModalProps {
  isOpen: boolean;
  onKeepShopping: () => void;
  onConfirmAbandon: () => void;
}

export function AbandonCheckoutModal({
  isOpen,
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
          Abandonner votre achat ?
        </h2>
        <p
          id="abandon-checkout-description"
          className="mt-2 text-sm leading-relaxed text-muted-foreground"
        >
          Voulez-vous vraiment abandonner votre achat ? Les informations saisies ne seront pas
          conservées.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onKeepShopping}
            className="cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-muted"
          >
            Continuer mon achat
          </button>
          <button
            type="button"
            onClick={onConfirmAbandon}
            className="cursor-pointer rounded-full bg-destructive px-5 py-2.5 text-sm font-semibold text-destructive-foreground hover:opacity-90"
          >
            Oui, abandonner
          </button>
        </div>
      </div>
    </BaseModal>
  );
}
