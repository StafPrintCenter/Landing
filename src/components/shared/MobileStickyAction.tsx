import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileStickyActionProps {
  children: ReactNode;
}

export function MobileStickyAction({ children }: MobileStickyActionProps) {
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!isMobile) return;

    const previousPaddingBottom = document.body.style.paddingBottom;
    document.body.style.paddingBottom = "calc(5rem + env(safe-area-inset-bottom))";
    return () => {
      document.body.style.paddingBottom = previousPaddingBottom;
    };
  }, [isMobile]);

  if (!isMobile) return null;

  return createPortal(
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur md:hidden">
      <div className="mx-auto w-full max-w-xl [&>a]:w-full [&>button]:w-full">{children}</div>
    </div>,
    document.body,
  );
}
