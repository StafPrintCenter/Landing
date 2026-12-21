import { useEffect, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { MobileStickyAction } from "@/components/shared/MobileStickyAction";
import { fetchResourceDownload } from "@/stores/useResourcesStore";

interface PreparedDownload {
  url: string;
  fileName: string;
  expiresAt: number;
  reviewUrl?: string;
}

interface ResourceDownloadActionProps {
  slug: string;
  transactionId?: string;
}

export function ResourceDownloadAction({ slug, transactionId }: ResourceDownloadActionProps) {
  const isPaid = Boolean(transactionId);
  const [remainingDownloads, setRemainingDownloads] = useState<number | null>(null);
  const [preparedDownload, setPreparedDownload] = useState<PreparedDownload | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isPreparing, setIsPreparing] = useState(false);
  const [hasClickedDownload, setHasClickedDownload] = useState(false);

  useEffect(() => {
    if (!preparedDownload) return;

    const updateExpiry = () => {
      const remaining = Math.max(0, Math.ceil((preparedDownload.expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setPreparedDownload(null);
        setHasClickedDownload(false);
      }
    };

    updateExpiry();
    const timer = window.setInterval(updateExpiry, 1000);
    return () => window.clearInterval(timer);
  }, [preparedDownload]);

  const handlePrepareDownload = async () => {
    if (isPaid && remainingDownloads === 0) return;

    setIsPreparing(true);
    try {
      const download = await fetchResourceDownload(slug, transactionId);
      if (transactionId) {
        if (typeof download.remaining_downloads !== "number") {
          throw new Error(
            "Le serveur n'a pas indiqué le nombre de téléchargements restants. Réessayez plus tard.",
          );
        }
        setRemainingDownloads(download.remaining_downloads);
      }
      setHasClickedDownload(false);
      setPreparedDownload({
        url: download.url,
        fileName: download.file_name,
        expiresAt: Date.now() + Math.max(0, download.expires_in) * 1000,
        reviewUrl: download.review_url,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Impossible de générer le lien de téléchargement.",
      );
    } finally {
      setIsPreparing(false);
    }
  };

  const isDownloadLimitReached = isPaid && remainingDownloads === 0;
  const actionLabel = isPreparing
    ? "Préparation du téléchargement…"
    : isDownloadLimitReached
      ? "Limite de téléchargements atteinte"
      : "Préparer le téléchargement";

  return (
    <>
      <div className="mt-6">
        {!preparedDownload && (
          <button
            type="button"
            onClick={() => void handlePrepareDownload()}
            disabled={isPreparing || isDownloadLimitReached}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-dashed border-accent/60 bg-accent/5 px-5 py-3.5 text-sm font-bold text-accent transition hover:-translate-y-0.5 hover:border-accent hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPreparing ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Download size={18} />
            )}
            {actionLabel}
          </button>
        )}
        {isPaid && remainingDownloads !== null && (
          <p className="mt-2 text-center text-xs text-secondary-foreground/65">
            {remainingDownloads} téléchargement{remainingDownloads > 1 ? "s" : ""} restant
            {remainingDownloads > 1 ? "s" : ""}
          </p>
        )}
        {preparedDownload && secondsLeft > 0 && (
          <div className="mt-3 flex flex-col items-center text-center">
            {!hasClickedDownload ? (
              <a
                href={preparedDownload.url}
                download={preparedDownload.fileName}
                onClick={() => setHasClickedDownload(true)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 py-3.5 text-sm font-bold text-accent-foreground transition hover:-translate-y-0.5 hover:opacity-90"
              >
                <Download size={16} /> Télécharger maintenant
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex cursor-not-allowed items-center gap-2 text-sm font-semibold text-muted-foreground"
              >
                <Download size={16} /> Téléchargement lancé
              </button>
            )}
            <span className="mt-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              Lien valable encore {Math.floor(secondsLeft / 60)}:
              {String(secondsLeft % 60).padStart(2, "0")}
            </span>
            {preparedDownload.reviewUrl && (
              <a
                href={preparedDownload.reviewUrl}
                className="mt-3 text-xs font-semibold text-accent underline underline-offset-4"
              >
                Noter cette ressource
              </a>
            )}
          </div>
        )}
      </div>
      <MobileStickyAction>
        {(isCollapsed) =>
          preparedDownload && secondsLeft > 0 ? (
            hasClickedDownload ? (
              <button
                type="button"
                disabled
                aria-label="Téléchargement lancé"
                className={`inline-flex max-w-[calc(100vw-5rem)] cursor-not-allowed items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground opacity-60 transition-all duration-300 ${
                  isCollapsed ? "h-14 w-14 shrink-0 p-0" : "gap-2 px-5 py-3.5"
                }`}
              >
                <Download size={18} className="shrink-0" />
                <span
                  className={`min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-in-out ${isCollapsed ? "max-w-0 -translate-x-1 opacity-0" : "max-w-56 opacity-100"}`}
                >
                  Téléchargement lancé
                </span>
              </button>
            ) : (
              <a
                href={preparedDownload.url}
                download={preparedDownload.fileName}
                onClick={() => setHasClickedDownload(true)}
                aria-label="Télécharger maintenant"
                className={`inline-flex max-w-[calc(100vw-5rem)] items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground transition-all duration-300 hover:opacity-90 ${
                  isCollapsed ? "h-14 w-14 shrink-0 p-0" : "gap-2 px-5 py-3.5"
                }`}
              >
                <Download size={18} className="shrink-0" />
                <span
                  className={`min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-in-out ${isCollapsed ? "max-w-0 -translate-x-1 opacity-0" : "max-w-56 opacity-100"}`}
                >
                  Télécharger maintenant
                </span>
              </a>
            )
          ) : (
            <button
              type="button"
              onClick={() => void handlePrepareDownload()}
              disabled={isPreparing || isDownloadLimitReached}
              aria-label={actionLabel}
              className={`inline-flex max-w-[calc(100vw-5rem)] cursor-pointer items-center justify-center rounded-full border-2 border-dashed border-accent/60 bg-accent/5 text-sm font-bold text-accent transition-all duration-300 hover:border-accent hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-60 ${
                isCollapsed ? "h-14 w-14 shrink-0 p-0" : "gap-2 px-5 py-3.5"
              }`}
            >
              {isPreparing ? (
                <LoaderCircle size={18} className="shrink-0 animate-spin" />
              ) : (
                <Download size={18} className="shrink-0" />
              )}
              <span
                className={`min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-in-out ${isCollapsed ? "max-w-0 -translate-x-1 opacity-0" : "max-w-64 opacity-100"}`}
              >
                {actionLabel}
              </span>
            </button>
          )
        }
      </MobileStickyAction>
    </>
  );
}
