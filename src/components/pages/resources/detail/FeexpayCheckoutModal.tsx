import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, LoaderCircle, Mail, Smartphone } from "lucide-react";
import { BaseModal } from "@/components/modal/BaseModal";
import {
  formatResourcePrice,
  type APIResource,
  type ResourcePaymentMethod,
} from "@/data/resources";
import { checkoutModalOpen, initiateCheckout } from "@/lib/pixel";
import { createResourceCheckout, storeResourceCheckoutId } from "@/stores/useResourcesStore";
import { AbandonCheckoutModal } from "./AbandonCheckoutModal";

interface FeexpayCheckoutModalProps {
  resource: APIResource;
  method: ResourcePaymentMethod;
  isOpen: boolean;
  onClose: () => void;
}

export function FeexpayCheckoutModal({
  resource,
  method,
  isOpen,
  onClose,
}: FeexpayCheckoutModalProps) {
  const [network, setNetwork] = useState(method.networks[0]?.code ?? "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [emailIsInvalid, setEmailIsInvalid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAbandonConfirmationOpen, setIsAbandonConfirmationOpen] = useState(false);
  const wasOpenRef = useRef(false);
  const checkoutStartedRef = useRef(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      checkoutStartedRef.current = false;
      checkoutModalOpen(resource.slug);
    } else if (!isOpen) {
      wasOpenRef.current = false;
      checkoutStartedRef.current = false;
    }
  }, [isOpen, resource.slug]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const invalidEmail = emailInputRef.current?.validity.typeMismatch ?? false;
    setEmailIsInvalid(invalidEmail);
    if (!network || !phone.trim()) {
      setError("Choisissez un opérateur et renseignez votre numéro Mobile Money.");
      return;
    }
    if (invalidEmail) return;

    setIsSubmitting(true);
    try {
      if (!checkoutStartedRef.current) {
        checkoutStartedRef.current = true;
        initiateCheckout(resource.slug, resource.effectivePrice);
      }

      const checkout = await createResourceCheckout(resource.slug, {
        provider: "feexpay",
        network,
        phone,
        email: email.trim(),
      });

      const isWaitingForConfirmation = checkout.action === "await_confirmation";
      const isAlreadyApproved = checkout.status === "approved";

      if (!isWaitingForConfirmation && !isAlreadyApproved) {
        throw new Error(
          checkout.status === "declined"
            ? "Le paiement a été refusé. Vérifiez votre solde ou réessayez."
            : "Impossible de démarrer le paiement FeexPay. Réessayez dans un instant.",
        );
      }

      storeResourceCheckoutId(resource.slug, checkout.id);
      window.location.assign(
        `/ressources/${encodeURIComponent(resource.slug)}/look?transaction=${encodeURIComponent(checkout.id)}`,
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Impossible de démarrer le paiement FeexPay.",
      );
      setIsSubmitting(false);
    }
  };

  const requestClose = () => {
    if (isSubmitting) return;
    setIsAbandonConfirmationOpen(true);
  };

  const confirmAbandon = () => {
    setNetwork(method.networks[0]?.code ?? "");
    setPhone("");
    setEmail("");
    setEmailIsInvalid(false);
    setError(null);
    setIsAbandonConfirmationOpen(false);
    checkoutStartedRef.current = false;
    onClose();
  };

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
          <h2 className="font-display text-xl font-bold">Paiement Mobile Money</h2>
          <p className="mt-1 text-sm font-medium text-foreground">
            {resource.title} · {formatResourcePrice(resource.effectivePrice)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Saisissez le numéro associé à votre compte Mobile Money. Une demande de confirmation
            sera envoyée sur ce téléphone.
          </p>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Opérateur</span>
            <select
              required
              value={network}
              onChange={(event) => setNetwork(event.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {method.networks.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Numéro Mobile Money</span>
            <span className="relative block">
              <Smartphone
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                required
                maxLength={30}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Ex. 0197000000"
                className="h-10 w-full rounded-md border border-input bg-background px-3 pl-10 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Numéro béninois associé à votre compte Mobile Money.
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              E-mail <span className="text-muted-foreground">(facultatif, pour le reçu)</span>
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
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailIsInvalid(event.currentTarget.validity.typeMismatch);
                }}
                aria-invalid={emailIsInvalid}
                aria-describedby={emailIsInvalid ? "feexpay-email-error" : undefined}
                placeholder="vous@exemple.com"
                className="h-10 w-full rounded-md border border-input bg-background px-3 pl-10 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </span>
            {emailIsInvalid && (
              <span id="feexpay-email-error" className="mt-1.5 block text-sm text-destructive">
                Vérifiez votre adresse e-mail.
              </span>
            )}
          </label>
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
            <button
              type="submit"
              disabled={isSubmitting || !network || !phone.trim()}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <ArrowRight size={16} />
              )}
              {isSubmitting ? "Préparation…" : "Envoyer la demande de paiement"}
            </button>
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
            Confirmez la demande sur votre téléphone, puis gardez cette page ouverte pour suivre le
            paiement.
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
