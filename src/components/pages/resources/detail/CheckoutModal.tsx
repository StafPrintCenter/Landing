import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ChevronDown, LoaderCircle, Mail } from "lucide-react";
import { BaseModal } from "@/components/modal/BaseModal";
import { formatResourcePrice } from "@/data/resources";
import { checkoutModalOpen, initiateCheckout } from "@/lib/pixel";
import { createResourceCheckout, storeResourceCheckoutId } from "@/stores/useResourcesStore";
import type { APIResource } from "@/data/resources";
import { AbandonCheckoutModal } from "./AbandonCheckoutModal";

interface ResourceCheckoutModalProps {
  resource: APIResource;
  isOpen: boolean;
  onClose: () => void;
}

export function ResourceCheckoutModal({ resource, isOpen, onClose }: ResourceCheckoutModalProps) {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailIsInvalid, setEmailIsInvalid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNameFields, setShowNameFields] = useState(false);
  const [isAbandonConfirmationOpen, setIsAbandonConfirmationOpen] = useState(false);
  const wasOpenRef = useRef(false);
  const initiateCheckoutSentRef = useRef(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      initiateCheckoutSentRef.current = false;
      checkoutModalOpen(resource.slug);
    } else if (!isOpen) {
      wasOpenRef.current = false;
      initiateCheckoutSentRef.current = false;
    }
  }, [isOpen, resource.slug]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const invalidEmail = emailInputRef.current?.validity.typeMismatch ?? false;
    setEmailIsInvalid(invalidEmail);
    setIsSubmitting(true);

    try {
      if (!initiateCheckoutSentRef.current) {
        initiateCheckoutSentRef.current = true;
        initiateCheckout(resource.slug, resource.effectivePrice);
      }

      const checkout = await createResourceCheckout(resource.slug, {
        email: invalidEmail ? "" : email.trim(),
        firstName,
        lastName,
        provider: "fedapay",
      });
      storeResourceCheckoutId(resource.slug, checkout.id);
      if (checkout.action === "redirect" && checkout.paymentUrl) {
        window.location.assign(checkout.paymentUrl);
      } else {
        throw new Error("FedaPay n'a pas retourné de lien de paiement valide.");
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Impossible de démarrer le paiement.",
      );
      setIsSubmitting(false);
    }
  };

  const requestClose = () => {
    if (isSubmitting) return;
    setIsAbandonConfirmationOpen(true);
  };

  const confirmAbandon = () => {
    setEmail("");
    setFirstName("");
    setLastName("");
    setEmailIsInvalid(false);
    setError(null);
    setShowNameFields(false);
    setIsAbandonConfirmationOpen(false);
    initiateCheckoutSentRef.current = false;
    onClose();
  };

  const continueButton = (
    <button
      type="submit"
      disabled={isSubmitting}
      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground cursor-pointer disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground sm:w-auto"
    >
      {isSubmitting ? (
        <LoaderCircle size={16} className="animate-spin" />
      ) : (
        <ArrowRight size={16} />
      )}
      {isSubmitting ? "Préparation…" : "Continuer vers le paiement"}
    </button>
  );

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={requestClose}
      variant="center"
      maxWidthClassName="max-w-lg"
      panelClassName="max-h-[100dvh] overflow-hidden"
      backdropClassName="bg-background/80 backdrop-blur-sm"
    >
      <form noValidate onSubmit={handleSubmit} className="flex max-h-dvh flex-col overflow-hidden">
        <div className="shrink-0 px-5 pt-5 sm:px-6 sm:pt-6">
          <h2 className="font-display text-xl font-bold">Acheter cette ressource</h2>
          <p className="mt-1 text-sm font-medium text-foreground">
            {resource.title} · {formatResourcePrice(resource.effectivePrice)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Indiquez une adresse valide pour recevoir votre reçu. Ce champ est facultatif.
          </p>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              E-mail (pour recevoir votre reçu)
            </span>
            <span className="relative block">
              <Mail
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                ref={emailInputRef}
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                enterKeyHint="go"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailIsInvalid(event.currentTarget.validity.typeMismatch);
                }}
                aria-invalid={emailIsInvalid}
                aria-describedby={emailIsInvalid ? "checkout-email-error" : undefined}
                placeholder="vous@exemple.com"
                className="h-10 w-full rounded-md border border-input bg-background px-3 pl-10 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </span>
            {emailIsInvalid && (
              <span id="checkout-email-error" className="mt-1.5 block text-sm text-destructive">
                Vérifiez votre adresse e-mail.
              </span>
            )}
          </label>

          <button
            type="button"
            aria-expanded={showNameFields}
            onClick={() => setShowNameFields((visible) => !visible)}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            Ajouter votre nom
            <ChevronDown
              size={16}
              className={`transition-transform ${showNameFields ? "rotate-180" : ""}`}
            />
          </button>

          {showNameFields && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">
                  Prénom <span className="text-muted-foreground">(facultatif)</span>
                </span>
                <input
                  type="text"
                  name="firstName"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">
                  Nom <span className="text-muted-foreground">(facultatif)</span>
                </span>
                <input
                  type="text"
                  name="lastName"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </label>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-border bg-background px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
          {error && (
            <p
              role="alert"
              className="mb-3 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={requestClose}
              disabled={isSubmitting}
              className="w-full cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-muted disabled:opacity-50 sm:w-auto"
            >
              Annuler
            </button>
            {continueButton}
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
            Vous serez redirigé vers la page de paiement sécurisée FedaPay. Après le paiement, vous
            reviendrez sur la page de téléchargement.
          </p>
        </div>
      </form>
      <AbandonCheckoutModal
        isOpen={isAbandonConfirmationOpen}
        resourceTitle={resource.title}
        resourcePrice={formatResourcePrice(resource.effectivePrice)}
        onKeepShopping={() => setIsAbandonConfirmationOpen(false)}
        onConfirmAbandon={confirmAbandon}
      />
    </BaseModal>
  );
}
