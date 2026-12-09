import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileStickyActionProps {
  children: (isCollapsed: boolean) => ReactNode;
}

export function MobileStickyAction({ children }: MobileStickyActionProps) {
  const isMobile = useIsMobile();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (!isMobile) return;

    let previousScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - previousScrollY;

      if (currentScrollY < 40) {
        setIsCollapsed(false);
      } else if (scrollDifference > 4) {
        setIsCollapsed(true);
      } else if (scrollDifference < -4) {
        setIsCollapsed(false);
      }

      previousScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobile]);

  if (!isMobile) return null;

  return createPortal(
    <div className="fixed bottom-24 right-5 z-50 flex w-fit max-w-[calc(100vw-6rem)] justify-end md:hidden">
      {children(isCollapsed)}
    </div>,
    document.body,
  );
}
