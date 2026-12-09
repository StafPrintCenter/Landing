import { useEffect, useState, type ReactNode } from "react";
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

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.12)] backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-lg justify-center pr-14">
        {children(isCollapsed)}
      </div>
    </div>
  );
}
