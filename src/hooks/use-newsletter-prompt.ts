import { useEffect, useState } from "react";
import {
  registerVisitOncePerSession,
  shouldShowNewsletterPrompt,
  markBlocked,
  snoozeFor,
} from "@/lib/newsletter-prompt";
import { useRouterState } from "@tanstack/react-router";
import { useIsAdSession } from "@/lib/ad-session";

export function useNewsletterPrompt() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isAdSession = useIsAdSession();

  useEffect(() => {
    if (isAdSession === true && /^\/tools\/ressources\/[^/]+\/?$/.test(pathname)) {
      return;
    }
    if (/^\/tools\/ressources\/[^/]+\/?$/.test(pathname)) {
      return;
    }
    registerVisitOncePerSession();
    const timer = setTimeout(() => {
      if (shouldShowNewsletterPrompt()) setIsOpen(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [isAdSession, pathname]);

  const close = () => setIsOpen(false);

  const handleRemindLater = (days = 7) => {
    snoozeFor(days);
    close();
  };

  const handleNeverAgain = () => {
    markBlocked();
    close();
  };

  return { isOpen, close, handleRemindLater, handleNeverAgain };
}