import { lazy, Suspense, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  CreditCard,
  Download,
  Eye,
  FileCheck2,
  Layers3,
  MessageCircle,
  MonitorCheck,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  formatResourcePrice,
  getResourceIcon,
  type APIResource,
  type ResourcePayment,
} from "@/data/resources";
import { buildShareUrl } from "@/lib/share/build-share-url";
import { storeResourceCheckoutId } from "@/stores/useResourcesStore";
import { MobileStickyAction } from "@/components/shared/MobileStickyAction";
import { useIsAdSession } from "@/lib/ad-session";
import { ResourceDownloadAction } from "./DownloadAction";

let shareModalImport: Promise<typeof import("@/components/modal/ShareModal")> | null = null;
let checkoutModalImport: Promise<typeof import("./CheckoutModal")> | null = null;
let verifyPaymentModalImport: Promise<typeof import("./VerifyPaymentModal")> | null = null;

const ShareModal = lazy(() => {
  shareModalImport ??= import("@/components/modal/ShareModal");
  return shareModalImport.then((module) => ({
    default: module.ShareModal,
  }));
});

const ResourceCheckoutModal = lazy(() => {
  checkoutModalImport ??= import("./CheckoutModal");
  return checkoutModalImport.then((module) => ({
    default: module.ResourceCheckoutModal,
  }));
});

const VerifyPaymentModal = lazy(() => {
  verifyPaymentModalImport ??= import("./VerifyPaymentModal");
  return verifyPaymentModalImport.then((module) => ({
    default: module.VerifyPaymentModal,
  }));
});

function prefetchShareModal() {
  shareModalImport ??= import("@/components/modal/ShareModal");
}

function prefetchCheckoutModal() {
  checkoutModalImport ??= import("./CheckoutModal");
}

function prefetchVerifyPaymentModal() {
  verifyPaymentModalImport ??= import("./VerifyPaymentModal");
}

interface ResourceDetailHeaderProps {
  resource: APIResource;
}

export function ResourceDetailHeader({ resource }: ResourceDetailHeaderProps) {
  const isAdSession = useIsAdSession();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [verifiedPayment, setVerifiedPayment] = useState<ResourcePayment | null>(null);
  const Icon = getResourceIcon(resource);
  const isFree = resource.price === 0;
  const discount = resource.discountPercentage > 0 ? resource.discountPercentage : null;
  const originalPrice =
    discount !== null && resource.originalPrice !== null
      ? formatResourcePrice(resource.originalPrice)
      : null;
  const formattedPrice = formatResourcePrice(resource.price);
  const purchaseLabel = `Acheter · ${formattedPrice}`;
  const purchaseAriaLabel = `Acheter cette ressource · ${formattedPrice}`;
  const shareUrl = buildShareUrl(`/tools/ressources/${resource.slug}`);

  return (
    <section className="relative overflow-hidden border-b border-border bg-secondary text-secondary-foreground">
      <div className="pointer-events-none absolute -right-24 -top-24 hidden h-80 w-80 rounded-full bg-primary/20 blur-3xl md:block" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 hidden h-72 w-72 rounded-full bg-accent/10 blur-3xl md:block" />
      <div className="container-x relative py-10">
        <div className="mb-8 flex items-center justify-between gap-4">
          {isAdSession === false ? (
            <Link
              to="/tools/ressources"
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-foreground/70 transition hover:text-accent"
            >
              <ArrowLeft size={14} /> Toutes les ressources
            </Link>
          ) : (
            <span
              aria-hidden="true"
              className="invisible inline-flex items-center gap-2 text-sm font-medium"
            >
              <ArrowLeft size={14} /> Toutes les ressources
            </span>
          )}
          <button
            type="button"
            onPointerEnter={prefetchShareModal}
            onTouchStart={prefetchShareModal}
            onClick={() => setIsShareOpen(true)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-secondary-foreground/80 transition-colors hover:border-accent/50 hover:text-accent"
          >
            <Share2 size={14} /> Partager
          </button>
        </div>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
          <div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-secondary-foreground/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent">
                  {resource.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${isFree ? "bg-leaf/20 text-secondary-foreground" : "bg-accent text-accent-foreground"}`}
                >
                  {isFree ? <Download size={13} /> : <Sparkles size={13} />}
                  {isFree ? "Ressource gratuite" : "Ressource premium"}
                </span>
              </div>
              <div className="mt-6 flex items-center gap-4">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground shadow-xl">
                  <Icon size={28} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-accent">
                    {resource.category} · {resource.format}
                  </p>
                  <p className="mt-1 text-sm text-secondary-foreground/65">{resource.meta}</p>
                </div>
              </div>
              <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-tight md:text-5xl">
                {resource.title}
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-secondary-foreground/75">
                {resource.description ?? resource.short}
              </p>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-secondary-foreground/65">
                <span className="inline-flex items-center gap-2">
                  <FileCheck2 size={16} className="text-accent" />
                  {resource.format}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Layers3 size={16} className="text-accent" />
                  {resource.meta}
                </span>
                <span className="inline-flex items-center gap-2">
                  <BadgeCheck size={16} className="text-accent" />
                  {resource.status}
                </span>
                {/* <span className="inline-flex items-center gap-2"><Eye size={16} className="text-accent" />{resource.viewsCount} vues</span> */}
              </div>
            </div>
          </div>

          <aside className="rounded-3xl border border-secondary-foreground/15 bg-background/5 p-6 shadow-2xl md:p-8 md:backdrop-blur-sm">
            <p className="text-sm text-secondary-foreground/60">
              {isFree
                ? "Accès libre"
                : originalPrice
                  ? "Prix promotionnel"
                  : "Prix de la ressource"}
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <p className="font-display text-4xl font-bold">
                {formatResourcePrice(resource.price)}
              </p>
              {originalPrice && (
                <>
                  <s className="text-lg text-secondary-foreground/50">{originalPrice}</s>
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                    -{discount}%
                  </span>
                </>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-secondary-foreground/60">
              {isFree
                ? "Préparez un lien sécurisé pour télécharger le fichier."
                : "Le paiement est sécurisé par FedaPay."}
            </p>
            {isFree ? (
              <ResourceDownloadAction slug={resource.slug} />
            ) : verifiedPayment ? (
              <button
                type="button"
                onPointerEnter={prefetchVerifyPaymentModal}
                onTouchStart={prefetchVerifyPaymentModal}
                onClick={() => setIsVerifyOpen(true)}
                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-bold text-accent-foreground transition hover:-translate-y-0.5 hover:opacity-90"
              >
                <Download size={18} /> Voir le téléchargement
              </button>
            ) : (
              <div className="mt-6">
                <button
                  type="button"
                  onPointerEnter={() => {
                    if (verifiedPayment) prefetchVerifyPaymentModal();
                    else prefetchCheckoutModal();
                  }}
                  onTouchStart={() => {
                    if (verifiedPayment) prefetchVerifyPaymentModal();
                    else prefetchCheckoutModal();
                  }}
                  onClick={() => setIsCheckoutOpen(true)}
                  aria-label={purchaseAriaLabel}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-bold text-accent-foreground transition hover:-translate-y-0.5 hover:opacity-90"
                >
                  <CreditCard size={18} /> {purchaseLabel}
                </button>
                <button
                  type="button"
                  onPointerEnter={prefetchVerifyPaymentModal}
                  onTouchStart={prefetchVerifyPaymentModal}
                  onClick={() => setIsVerifyOpen(true)}
                  className="mt-3 w-full cursor-pointer text-center text-xs text-secondary-foreground/60 underline-offset-4 transition hover:text-accent hover:underline"
                >
                  J'ai déjà payé
                </button>
              </div>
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
              {/* <p className="flex items-center gap-2"><Download size={14} className="text-accent" />{resource.downloadsCount} téléchargements</p> */}
            </div>
          </aside>
        </div>
      </div>
      {!isFree && (
        <MobileStickyAction>
          {(isCollapsed) => (
            <button
              type="button"
              onClick={() => {
                if (verifiedPayment) {
                  prefetchVerifyPaymentModal();
                  setIsVerifyOpen(true);
                } else {
                  prefetchCheckoutModal();
                  setIsCheckoutOpen(true);
                }
              }}
              onPointerEnter={prefetchCheckoutModal}
              onTouchStart={prefetchCheckoutModal}
              aria-label={verifiedPayment ? "Voir le téléchargement" : purchaseAriaLabel}
              className={`inline-flex max-w-[calc(100vw-5rem)] cursor-pointer items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground transition-all duration-300 hover:opacity-90 ${
                isCollapsed ? "h-14 w-14 shrink-0 p-0" : "gap-2 px-5 py-3.5"
              }`}
            >
              {verifiedPayment ? (
                <Download size={18} className="shrink-0" />
              ) : (
                <CreditCard size={18} className="shrink-0" />
              )}
              <span
                className={`min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-in-out ${isCollapsed ? "max-w-0 -translate-x-1 opacity-0" : "max-w-56 opacity-100"}`}
              >
                {verifiedPayment ? "Voir le téléchargement" : purchaseLabel}
              </span>
            </button>
          )}
        </MobileStickyAction>
      )}
      {isShareOpen && (
        <Suspense fallback={null}>
          <ShareModal
            isOpen={isShareOpen}
            onClose={() => setIsShareOpen(false)}
            url={shareUrl}
            title={resource.title}
            text={resource.short}
            shortlinkCategory="other"
          />
        </Suspense>
      )}
      {!isFree && (
        <>
          {isCheckoutOpen && (
            <Suspense fallback={null}>
              <ResourceCheckoutModal
                resource={resource}
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
              />
            </Suspense>
          )}
          {isVerifyOpen && (
            <Suspense fallback={null}>
              <VerifyPaymentModal
                resource={resource}
                isOpen={isVerifyOpen}
                onClose={() => setIsVerifyOpen(false)}
                initialPayment={verifiedPayment}
                onApproved={(payment) => {
                  storeResourceCheckoutId(resource.slug, payment.id);
                  setVerifiedPayment(payment);
                }}
              />
            </Suspense>
          )}
        </>
      )}
    </section>
  );
}
