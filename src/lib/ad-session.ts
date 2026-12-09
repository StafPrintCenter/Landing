import { useEffect, useState } from "react";

export const AD_SESSION_STORAGE_KEY = "spc:ad-session";

function readAdSession() {
  if (typeof window === "undefined") return false;

  try {
    return window.sessionStorage.getItem(AD_SESSION_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function useIsAdSession(): boolean | null {
  const [isAdSession, setIsAdSession] = useState<boolean | null>(null);

  useEffect(() => {
    setIsAdSession(readAdSession());
  }, []);

  return isAdSession;
}
