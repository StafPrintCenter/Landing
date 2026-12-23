import { lazy, Suspense, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  CreditCard,
  Download,
  Eye,
  FileCheck2,
  Layers3,
  Share2,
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
import { PurchaseAside } from "./PurchaseAside";
import { LicenseCard } from "./LicenseCard";
import { ResourceDemoModal } from "./ResourceDemoModal";
import { ResourceMedia } from "./ResourceMedia";

let shareModalImport: Promise<typeof import("@/components/modal/ShareModal")> | null = null;
let verifyPaymentModalImport: Promise<typeof import("./VerifyPaymentModal")> | null = null;

const ShareModal = lazy(() => {
  shareModalImport ??= import("@/components/modal/ShareModal");
  return shareModalImport.then((module) => ({
    default: module.ShareModal,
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

function prefetchVerifyPaymentModal() {
  verifyPaymentModalImport ??= import("./VerifyPaymentModal");
}

interface ResourceDetailHeaderProps {
  resource: APIResource;
  children?: ReactNode;
}

export function ResourceDetailHeader({ resource, children }: ResourceDetailHeaderProps) {
  const isAdSession = useIsAdSession();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [verifiedPayment, setVerifiedPayment] = useState<ResourcePayment | null>(null);
  const Icon = getResourceIcon(resource);
  const isFree = resource.effectivePrice === 0;
  const formattedPrice = formatResourcePrice(resource.effectivePrice);
  const purchaseLabel = `Acheter · ${formattedPrice}`;
  const purchaseAriaLabel = `Acheter cette ressource · ${formattedPrice}`;
  const shareUrl = buildShareUrl(`/ressources/${resource.slug}`);
  const openVerifyModal = () => {
    prefetchVerifyPaymentModal();
    setIsVerifyOpen(true);
  };

  return (
    <div className="container-x py-10">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <section className="relative -mx-5 overflow-hidden border-b border-border bg-secondary text-secondary-foreground lg:mx-0 lg:col-start-1 lg:row-start-1">
          <div className="pointer-events-none absolute -right-24 -top-24 hidden h-80 w-80 rounded-full bg-primary/20 blur-3xl md:block" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 hidden h-72 w-72 rounded-full bg-accent/10 blur-3xl md:block" />
          <div className="relative px-11 py-6 md:px-13 md:py-8 lg:px-8">
            <div className="mb-8 flex items-center justify-between gap-4">
              {isAdSession === false ? (
                <Link
                  to="/ressources"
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
              {(resource.demoUrl || resource.cover || resource.previews?.length) && (
                <div
                  className={`mt-5 grid gap-3 ${
                    resource.demoUrl && (resource.cover || resource.previews?.length)
                      ? "grid-cols-2"
                      : "grid-cols-1"
                  }`}
                >
                  {resource.demoUrl && (
                    <div className="[&>button]:w-full">
                      <ResourceDemoModal resource={resource} />
                    </div>
                  )}
                  {(resource.cover || resource.previews?.length) && (
                    <div className="[&>button]:w-full">
                      <ResourceMedia resource={resource} />
                    </div>
                  )}
                </div>
              )}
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
                {typeof resource.downloadsCount === "number" && (
                  <>
                    <span className="inline-flex items-center gap-2">
                      <Eye size={16} className="text-accent" />
                      {resource.viewsCount} vues
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Download size={16} className="text-accent" />
                      {resource.downloadsCount} téléchargements
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
        <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="rounded-3xl bg-secondary text-secondary-foreground">
            <PurchaseAside
              resource={resource}
              verifiedPayment={verifiedPayment}
              onVerifyPayment={openVerifyModal}
            />
          </div>
          {resource.license && (
            <div className="mt-4 hidden lg:block">
              <LicenseCard license={resource.license} />
            </div>
          )}
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">{children}</div>
      </div>
      {!isFree && (
        <MobileStickyAction>
          <button
            type="button"
            onClick={() => {
              if (verifiedPayment) {
                openVerifyModal();
              } else {
                document
                  .getElementById("resource-purchase-aside")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" });
              }
            }}
            onPointerEnter={verifiedPayment ? prefetchVerifyPaymentModal : undefined}
            onTouchStart={verifiedPayment ? prefetchVerifyPaymentModal : undefined}
            aria-label={verifiedPayment ? "Voir le téléchargement" : purchaseAriaLabel}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-bold text-accent-foreground transition hover:opacity-90"
          >
            {verifiedPayment ? <Download size={18} /> : <CreditCard size={18} />}
            {verifiedPayment ? "Voir le téléchargement" : purchaseLabel}
          </button>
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
      {!isFree && isVerifyOpen && (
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
    </div>
  );
}
