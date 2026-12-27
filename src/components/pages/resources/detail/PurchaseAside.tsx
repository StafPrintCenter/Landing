import { lazy, Suspense, useEffect, useState } from "react";
import {
  CreditCard,
  Download,
  LoaderCircle,
  MessageCircle,
  MonitorCheck,
  ShieldCheck,
} from "lucide-react";
import {
  formatResourcePrice,
  type APIResource,
  type ResourcePayment,
  type ResourcePaymentMethod,
  type ResourcePaymentProvider,
} from "@/data/resources";
import { fetchPaymentMethods } from "@/stores/usePaymentsStore";
import { ResourceDownloadAction, PaymentMethodSelector, PromotionCountdown } from "./";

let fedapayModalImport: Promise<typeof import("./CheckoutModal")> | null = null;
let feexpayModalImport: Promise<typeof import("./FeexpayCheckoutModal")> | null = null;

const FedapayCheckoutModal = lazy(() => {
  fedapayModalImport ??= import("./CheckoutModal");
  return fedapayModalImport.then((module) => ({ default: module.ResourceCheckoutModal }));
});

const FeexpayCheckoutModal = lazy(() => {
  feexpayModalImport ??= import("./FeexpayCheckoutModal");
  return feexpayModalImport.then((module) => ({ default: module.FeexpayCheckoutModal }));
});

function prefetchFedapayModal() {
  fedapayModalImport ??= import("./CheckoutModal");
}

function prefetchFeexpayModal() {
  feexpayModalImport ??= import("./FeexpayCheckoutModal");
}

interface PurchaseAsideProps {
  resource: APIResource;
  verifiedPayment: ResourcePayment | null;
  onVerifyPayment: () => void;
}

export function PurchaseAside({ resource, verifiedPayment, onVerifyPayment }: PurchaseAsideProps) {
  const [methods, setMethods] = useState<ResourcePaymentMethod[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<ResourcePaymentProvider | null>(null);
  const [isLoadingMethods, setIsLoadingMethods] = useState(resource.effectivePrice > 0);
  const [methodsError, setMethodsError] = useState<string | null>(null);
  const [methodsRetry, setMethodsRetry] = useState(0);
  const [openProvider, setOpenProvider] = useState<ResourcePaymentProvider | null>(null);
  const discount = resource.discountPercentage > 0 ? resource.discountPercentage : null;
  const originalPrice =
    discount !== null && resource.originalPrice !== null
      ? formatResourcePrice(resource.originalPrice)
      : null;
  const isFree = resource.effectivePrice === 0;
  const selectedMethod =
    methods.find((method) => method.provider === selectedProvider) ?? methods[0];
  const checkoutMethod =
    openProvider === null ? undefined : methods.find((method) => method.provider === openProvider);

  useEffect(() => {
    if (resource.effectivePrice <= 0) return;
    let active = true;
    setIsLoadingMethods(true);
    setMethodsError(null);
    fetchPaymentMethods()
      .then((result) => {
        if (!active) return;
        const availableMethods = result.data.filter(
          (method) => method.provider !== "feexpay" || method.networks.length > 0,
        );
        setMethods(availableMethods);
        const defaultMethod =
          availableMethods.find((method) => method.isDefault) ??
          availableMethods.find((method) => method.provider === result.default) ??
          availableMethods[0];
        setSelectedProvider(defaultMethod?.provider ?? null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setMethodsError(
          error instanceof Error
            ? error.message
            : "Impossible de récupérer les moyens de paiement.",
        );
      })
      .finally(() => {
        if (active) setIsLoadingMethods(false);
      });

    return () => {
      active = false;
    };
  }, [methodsRetry, resource.effectivePrice]);

  const prefetchSelectedModal = () => {
    if (selectedMethod?.provider === "feexpay") prefetchFeexpayModal();
    if (selectedMethod?.provider === "fedapay") prefetchFedapayModal();
  };

  const startCheckout = () => {
    if (selectedMethod) setOpenProvider(selectedMethod.provider);
  };

  return (
    <>
      <aside
        id="resource-purchase-aside"
        className="rounded-3xl border border-secondary-foreground/15 bg-background/5 p-6 shadow-2xl md:p-8 md:backdrop-blur-sm"
      >
        <p className="text-sm text-secondary-foreground/60">
          {isFree ? "Accès libre" : originalPrice ? "Prix promotionnel" : "Prix de la ressource"}
        </p>
        <div className="mt-2 flex flex-nowrap items-end gap-2 md:gap-3">
          <p className="whitespace-nowrap font-display text-[clamp(1.25rem,7vw,1.75rem)] font-bold lg:text-3xl">
            {formatResourcePrice(resource.effectivePrice)}
          </p>
          {originalPrice && (
            <div className="flex shrink-0 flex-col items-center gap-1">
              <span className="whitespace-nowrap rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground lg:px-2.5 lg:text-xs">
                -{discount}%
              </span>
              <s className="whitespace-nowrap text-sm text-secondary-foreground/50 lg:text-base">
                {originalPrice}
              </s>
            </div>
          )}
        </div>
        {!isFree && discount !== null && resource.promotionEndsAt && (
          <div className="mt-2">
            <PromotionCountdown endsAt={resource.promotionEndsAt} />
          </div>
        )}
        <p className="mt-3 text-sm leading-relaxed text-secondary-foreground/60">
          {isFree
            ? "Préparez un lien sécurisé pour télécharger le fichier."
            : "Sélectionnez un moyen de paiement pour continuer."}
        </p>

        {isFree ? (
          <ResourceDownloadAction slug={resource.slug} />
        ) : verifiedPayment ? (
          <button
            type="button"
            onClick={onVerifyPayment}
            className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-bold text-accent-foreground transition hover:-translate-y-0.5 hover:opacity-90"
          >
            <Download size={18} /> Voir le téléchargement
          </button>
        ) : (
          <>
            {isLoadingMethods ? (
              <p className="mt-5 flex items-center gap-2 text-sm text-secondary-foreground/70">
                <LoaderCircle size={16} className="animate-spin" />
                Chargement des moyens de paiement…
              </p>
            ) : methodsError ? (
              <div role="alert" className="mt-5 text-sm text-destructive">
                <p>{methodsError}</p>
                <button
                  type="button"
                  onClick={() => setMethodsRetry((attempt) => attempt + 1)}
                  className="mt-2 cursor-pointer underline underline-offset-2"
                >
                  Réessayer
                </button>
              </div>
            ) : methods.length === 0 ? (
              <p role="alert" className="mt-5 text-sm text-destructive">
                Aucun moyen de paiement n’est disponible pour le moment.
              </p>
            ) : (
              <>
                {selectedMethod && (
                  <>
                    <PaymentMethodSelector
                      methods={methods}
                      selectedProvider={selectedMethod.provider}
                      onSelect={setSelectedProvider}
                    />
                    <button
                      type="button"
                      onPointerEnter={prefetchSelectedModal}
                      onTouchStart={prefetchSelectedModal}
                      onClick={startCheckout}
                      aria-label={`Acheter cette ressource avec ${selectedMethod.label} · ${formatResourcePrice(resource.effectivePrice)}`}
                      className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-bold text-accent-foreground transition hover:-translate-y-0.5 hover:opacity-90"
                    >
                      <CreditCard size={18} />
                      Payer avec {selectedMethod.label}
                    </button>
                  </>
                )}
              </>
            )}
            <button
              type="button"
              onClick={onVerifyPayment}
              className="mt-3 w-full cursor-pointer text-center text-xs text-secondary-foreground/60 underline-offset-4 transition hover:text-accent hover:underline"
            >
              J'ai déjà payé
            </button>
          </>
        )}

        <div className="mt-5 space-y-3 border-t border-secondary-foreground/15 pt-5 text-xs text-secondary-foreground/65">
          <p className="flex items-center gap-2">
            <MessageCircle size={14} className="text-accent" />
            Réponse de l'équipe STAF PRINT CENTER
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-accent" />
            Licence d'utilisation incluse
          </p>
          <p className="flex items-center gap-2">
            <MonitorCheck size={14} className="text-accent" />
            Fichier numérique, aucun envoi physique
          </p>
        </div>
      </aside>

      {openProvider === "fedapay" && (
        <Suspense fallback={null}>
          <FedapayCheckoutModal resource={resource} isOpen onClose={() => setOpenProvider(null)} />
        </Suspense>
      )}
      {openProvider === "feexpay" && checkoutMethod && (
        <Suspense fallback={null}>
          <FeexpayCheckoutModal
            resource={resource}
            method={checkoutMethod}
            isOpen
            onClose={() => setOpenProvider(null)}
          />
        </Suspense>
      )}
    </>
  );
}
