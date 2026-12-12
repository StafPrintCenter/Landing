import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { CircleX, HelpCircle } from "lucide-react";
import { useIsAdSession } from "@/lib/ad-session";

const HelpMenuContent = lazy(() =>
  import("./Menu").then((module) => ({ default: module.HelpMenuContent })),
);
const SiteReportModal = lazy(() =>
  import("@/components/modal/SiteReportModal/Modal").then((module) => ({
    default: module.SiteReportModal,
  })),
);

export function FloatingHelpMenu() {
  const isAdSession = useIsAdSession();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const isResourceDetail = /^\/tools\/ressources\/[^/]+\/?$/.test(pathname);
  if (isAdSession === null || (isAdSession && isResourceDetail)) return null;

  return (
    <div ref={containerRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <Suspense
          fallback={
            <div
              role="status"
              className="mb-3 w-80 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground shadow-2xl"
            >
              Chargement du centre d'aide…
            </div>
          }
        >
          <HelpMenuContent
            onClose={() => setOpen(false)}
            onOpenReport={() => {
              setOpen(false);
              setIsReportOpen(true);
            }}
          />
        </Suspense>
      )}

      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={open ? "Fermer le menu d'aide" : "Ouvrir le menu d'aide"}
        aria-expanded={open}
        className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl ring-4 ring-primary/10 transition duration-200 hover:scale-105 active:scale-95"
      >
        {open ? (
          <CircleX size={18} className="animate-in spin-in-90 duration-200" />
        ) : (
          <HelpCircle size={18} className="animate-in fade-in zoom-in-75 duration-200" />
        )}
      </button>

      {isReportOpen && (
        <Suspense fallback={null}>
          <SiteReportModal isOpen onClose={() => setIsReportOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
