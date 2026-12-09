import { useEffect, useState } from "react";

export const AD_SESSION_STORAGE_KEY = "spc:ad-session";

function readAdSession() {
  if (typeof window === "undefined") return false;

  const search = new URLSearchParams(window.location.search);
  const isAdEntry =
    search.get("utm_source")?.toLowerCase() === "facebook" || search.has("fbclid");

  try {
    if (isAdEntry) window.sessionStorage.setItem(AD_SESSION_STORAGE_KEY, "1");
    return isAdEntry || window.sessionStorage.getItem(AD_SESSION_STORAGE_KEY) === "1";
  } catch {
    return isAdEntry;
  }
}

export function useIsAdSession(): boolean | null {
  const [isAdSession, setIsAdSession] = useState<boolean | null>(null);

  useEffect(() => {
    setIsAdSession(readAdSession());
  }, []);

  return isAdSession;
}
