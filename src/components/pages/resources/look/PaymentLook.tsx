import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { getResourceIcon, type APIResource, type ResourcePayment } from "@/data/resources";
import {
  fetchResourcePayment,
  getResourceCheckoutId,
  storeResourceCheckoutId,
} from "@/stores/useResourcesStore";
import { purchase } from "@/lib/pixel";
import { SITE } from "@/data/site";
import { formatResourcePrice } from "@/data/resources";
import { withWhatsAppMessage } from "@/lib/message/whatsapp";
import { PaymentDetails } from "./PaymentDetails";
import { TransactionLookupForm } from "./TransactionLookupForm";

interface PaymentLookProps {
  resource: APIResource;
  callbackId?: string;
  callbackStatus?: string;
  transactionParam?: string;
}

function isInternalTransactionId(value: string | undefined): value is string {
  return Boolean(
    value &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value),
  );
}

const PAYMENT_POLL_INTERVAL_MS = 4_000;
const PAYMENT_POLL_MAX_ACTIVE_MS = 90_000;

function isTerminalPaymentStatus(status: string) {
  return ["approved", "canceled", "declined", "expired", "failed", "refunded"].includes(
    status.toLowerCase(),
  );
}

function isDocumentVisible() {
  return document.visibilityState === "visible";
}

export function PaymentLook({
  resource,
  callbackId,
  callbackStatus,
  transactionParam,
}: PaymentLookProps) {
  const [payment, setPayment] = useState<ResourcePayment | null>(null);
  const [transactionId, setTransactionId] = useState("");
  const [pollingTransactionId, setPollingTransactionId] = useState<string | null>(null);
  const [autoPollingStopped, setAutoPollingStopped] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [manualError, setManualError] = useState<string | null>(null);
  const purchaseSentIdsRef = useRef(new Set<string>());

  useEffect(() => {
    let cancelled = false;
    const candidate =
      getResourceCheckoutId(resource.slug) ||
      transactionParam ||
      (isInternalTransactionId(callbackId) ? callbackId : "");

    setPayment(null);
    setPollingTransactionId(null);
    setAutoPollingStopped(false);
    setVerificationError(null);
    setTransactionId(candidate);
    if (!candidate) {
      setIsVerifying(false);
      return () => {
        cancelled = true;
      };
    }

    setIsVerifying(true);
    fetchResourcePayment(candidate)
      .then((result) => {
        if (cancelled) return;
        if (result.payableType !== "resource") {
          setVerificationError("Cette transaction ne concerne pas l'achat d'une ressource.");
          return;
        }
        setPayment(result);
        setAutoPollingStopped(false);
        setPollingTransactionId(result.status.toLowerCase() === "pending" ? result.id : null);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setVerificationError(
            error instanceof Error ? error.message : "La vérification du paiement a échoué.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsVerifying(false);
      });

    return () => {
      cancelled = true;
    };
  }, [callbackId, resource.slug, transactionParam]);

  useEffect(() => {
    if (!pollingTransactionId) return;

    let activeElapsedMs = 0;
    let visibleSince = document.visibilityState === "visible" ? performance.now() : null;
    let timeoutId: number | undefined;
    let deadlineTimeoutId: number | undefined;
    let controller: AbortController | null = null;
    let requestPending = false;
    let stopped = false;

    const accountVisibleTime = () => {
      if (visibleSince !== null) {
        activeElapsedMs += performance.now() - visibleSince;
        visibleSince = performance.now();
      }
    };

    const stopPolling = (timedOut = false) => {
      stopped = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (deadlineTimeoutId !== undefined) window.clearTimeout(deadlineTimeoutId);
      controller?.abort();
      if (timedOut) setAutoPollingStopped(true);
      setPollingTransactionId((current) => (current === pollingTransactionId ? null : current));
    };

    const scheduleDeadline = () => {
      if (deadlineTimeoutId !== undefined) window.clearTimeout(deadlineTimeoutId);
      if (stopped || visibleSince === null) return;

      const visibleElapsedMs = performance.now() - visibleSince;
      const remainingMs = PAYMENT_POLL_MAX_ACTIVE_MS - activeElapsedMs - visibleElapsedMs;
      if (remainingMs <= 0) {
        accountVisibleTime();
        stopPolling(true);
        return;
      }

      deadlineTimeoutId = window.setTimeout(() => {
        accountVisibleTime();
        if (activeElapsedMs >= PAYMENT_POLL_MAX_ACTIVE_MS) {
          stopPolling(true);
        } else {
          scheduleDeadline();
        }
      }, remainingMs);
    };

    const poll = async () => {
      timeoutId = undefined;
      if (stopped || !isDocumentVisible()) return;

      const pollStartedAt = performance.now();
      accountVisibleTime();
      if (activeElapsedMs >= PAYMENT_POLL_MAX_ACTIVE_MS) {
        stopPolling(true);
        return;
      }

      const requestController = new AbortController();
      controller = requestController;
      requestPending = true;
      try {
        const result = await fetchResourcePayment(pollingTransactionId, {
          signal: requestController.signal,
        });
        if (stopped) return;
        if (result.payableType !== "resource") {
          setVerificationError("Cette transaction ne concerne pas l'achat d'une ressource.");
          stopPolling();
          return;
        }

        setPayment(result);
        if (isTerminalPaymentStatus(result.status)) {
          stopPolling();
          return;
        }
      } catch (error) {
        if (!requestController.signal.aborted && !stopped) {
          setVerificationError(
            error instanceof Error ? error.message : "La vérification du paiement a échoué.",
          );
        }
      } finally {
        requestPending = false;
        if (controller === requestController) controller = null;
      }

      if (stopped) return;
      accountVisibleTime();
      if (!isDocumentVisible()) return;
      if (activeElapsedMs >= PAYMENT_POLL_MAX_ACTIVE_MS) {
        stopPolling(true);
        return;
      }

      timeoutId = window.setTimeout(
        poll,
        Math.min(
          Math.max(0, PAYMENT_POLL_INTERVAL_MS - (performance.now() - pollStartedAt)),
          PAYMENT_POLL_MAX_ACTIVE_MS - activeElapsedMs,
        ),
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        accountVisibleTime();
        visibleSince = null;
        if (timeoutId !== undefined) {
          window.clearTimeout(timeoutId);
          timeoutId = undefined;
        }
        if (deadlineTimeoutId !== undefined) {
          window.clearTimeout(deadlineTimeoutId);
          deadlineTimeoutId = undefined;
        }
        controller?.abort();
        return;
      }

      visibleSince = performance.now();
      scheduleDeadline();
      if (timeoutId === undefined && !requestPending && !stopped) {
        timeoutId = window.setTimeout(poll, PAYMENT_POLL_INTERVAL_MS);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (visibleSince !== null) {
      scheduleDeadline();
      timeoutId = window.setTimeout(poll, PAYMENT_POLL_INTERVAL_MS);
    }

    return () => {
      stopped = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (deadlineTimeoutId !== undefined) window.clearTimeout(deadlineTimeoutId);
      controller?.abort();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [pollingTransactionId]);

  const handleManualVerification = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = transactionId.trim();
    if (!id) return;

    setManualError(null);
    setVerificationError(null);
    setPollingTransactionId(null);
    setAutoPollingStopped(false);
    setIsVerifying(true);
    try {
      const result = await fetchResourcePayment(id);
      if (result.payableType !== "resource") {
        setPayment(null);
        setManualError("Cette transaction ne concerne pas l'achat d'une ressource.");
        return;
      }
      setPayment(result);
      setTransactionId(result.id);
      storeResourceCheckoutId(resource.slug, result.id);
      setAutoPollingStopped(false);
      setPollingTransactionId(result.status.toLowerCase() === "pending" ? result.id : null);
    } catch (error) {
      setPayment(null);
      setManualError(
        error instanceof Error ? error.message : "La vérification du paiement a échoué.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const Icon = getResourceIcon(resource);
  const isApproved =
    payment?.status.toLowerCase() === "approved" && payment.payableType === "resource";
  const [currentSupportTime, setCurrentSupportTime] = useState<string | null>(null);
  useEffect(() => {
    setCurrentSupportTime(new Date().toISOString());
  }, []);
  const paidAt = payment?.paidAt ? Date.parse(payment.paidAt) : Number.NaN;
  const supportTime = Number.isNaN(paidAt) ? currentSupportTime : new Date(paidAt).toISOString();
  const supportMessage = [
    `Bonjour ${SITE.name},`,
    `J'ai besoin d'aide concernant le paiement de la ressource « *${resource.title}* ».`,
    `Statut affiché : ${payment?.status ?? "à vérifier"}.`,
    `Montant : ${formatResourcePrice(payment?.amount ?? resource.effectivePrice)}.`,
    `Heure du paiement : ${supportTime ?? "à préciser"}.`,
    payment ? `Référence de transaction SPC : ${payment.id}.` : "",
    "Pouvez-vous m'aider à retrouver mon achat ? Merci.",
  ]
    .filter(Boolean)
    .join("\n");
  const supportWhatsAppLink = withWhatsAppMessage(SITE.whatsappLink, supportMessage);

  useEffect(() => {
    if (!isApproved || !payment || !resource.id || payment.payableId !== resource.id) return;
    if (purchaseSentIdsRef.current.has(payment.id)) return;
    purchaseSentIdsRef.current.add(payment.id);
    purchase(resource.slug, payment.amount, payment.id);
  }, [isApproved, payment, resource.id, resource.slug]);

  return (
    <SiteShell>
      <section className="container-x py-12 md:py-16">
        <Link
          to="/ressources/$slug"
          params={{ slug: resource.slug }}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft size={15} /> Retour à la ressource
        </Link>

        <div className="mx-auto mt-8 max-w-6xl overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="grid md:grid-cols-2">
            <div className="bg-secondary text-secondary-foreground">
              {resource.cover ? (
                <div className="aspect-video overflow-hidden">
                  <img
                    src={resource.cover}
                    alt={resource.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center bg-background/5 md:aspect-4/3">
                  <Icon size={64} strokeWidth={1.1} className="text-accent" />
                </div>
              )}
              <div className="px-6 py-8 md:px-8">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon size={24} />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
                      Votre ressource
                    </p>
                    <h1 className="mt-2 font-display text-2xl font-bold leading-tight md:text-3xl">
                      {resource.title}
                    </h1>
                    <p className="mt-2 text-sm text-secondary-foreground/70">
                      {resource.category} <span aria-hidden="true">·</span> {resource.format}{" "}
                      <span aria-hidden="true">·</span> {resource.meta}
                    </p>
                  </div>
                </div>
                <p className="mt-5 max-w-prose text-sm leading-relaxed text-secondary-foreground/75">
                  {resource.description ?? resource.short}
                </p>
              </div>
            </div>

            <div className="p-6 md:p-8">
              <h2 className="font-display text-xl font-bold">Vérification du paiement</h2>
              {isVerifying && !payment ? (
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <LoaderCircle size={16} className="animate-spin" /> Ceci ne devrait que durer
                  qu'un petit moment
                </p>
              ) : (
                <PaymentDetails
                  resource={resource}
                  payment={payment}
                  isApproved={isApproved}
                  autoPollingStopped={autoPollingStopped}
                  message={
                    verificationError ??
                    (callbackStatus ? `Retour du prestataire : ${callbackStatus}.` : undefined)
                  }
                />
              )}

              <TransactionLookupForm
                transactionId={transactionId}
                onTransactionIdChange={setTransactionId}
                onSubmit={handleManualVerification}
                isLoading={isVerifying}
                error={manualError}
                hidden={isApproved}
              />

              <a
                href={supportWhatsAppLink}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-leaf/40 px-4 py-2 text-center text-sm font-semibold text-foreground transition hover:bg-leaf/10"
              >
                {["canceled", "declined", "expired", "failed", "refunded"].includes(
                  payment?.status.toLowerCase() ?? "",
                )
                  ? "Contacter l'assistance sur WhatsApp"
                  : "J'ai payé mais je ne vois pas mon téléchargement"}
              </a>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
