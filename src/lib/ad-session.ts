import { useEffect, useState } from "react";

export const AD_SESSION_STORAGE_KEY = "spc:ad-session";
export const AD_SESSION_IDLE_TIMEOUT_MS = 5 * 60 * 1000;

function readLastActivity(isInitialRead: boolean) {
  if (typeof window === "undefined") return null;

  if (isInitialRead) {
    const search = new URLSearchParams(window.location.search);
    const isAdEntry =
      search.get("utm_source")?.toLowerCase() === "facebook" || search.has("fbclid");
    if (isAdEntry) {
      const now = Date.now();
      try {
        window.sessionStorage.setItem(AD_SESSION_STORAGE_KEY, String(now));
      } catch {
        return now;
      }
      return now;
    }
  }

  try {
    const value = window.sessionStorage.getItem(AD_SESSION_STORAGE_KEY);
    if (value === "1") {
      const now = Date.now();
      window.sessionStorage.setItem(AD_SESSION_STORAGE_KEY, String(now));
      return now;
    }
    const timestamp = Number(value);
    if (!Number.isFinite(timestamp) || timestamp <= 0) return null;
    if (Date.now() - timestamp >= AD_SESSION_IDLE_TIMEOUT_MS) {
      window.sessionStorage.removeItem(AD_SESSION_STORAGE_KEY);
      return null;
    }
    return timestamp;
  } catch {
    return null;
  }
}

export function useIsAdSession(): boolean | null {
  const [isAdSession, setIsAdSession] = useState<boolean | null>(null);

  useEffect(() => {
    let expiryTimer: number | undefined;

    const refresh = (lastActivity = readLastActivity(false)) => {
      if (expiryTimer !== undefined) window.clearTimeout(expiryTimer);

      const isActive =
        lastActivity !== null &&
        Date.now() - lastActivity < AD_SESSION_IDLE_TIMEOUT_MS;
      setIsAdSession(isActive);

      if (isActive && lastActivity !== null) {
        const remaining = lastActivity + AD_SESSION_IDLE_TIMEOUT_MS - Date.now();
        expiryTimer = window.setTimeout(() => refresh(readLastActivity(false)), remaining + 1);
      }
    };

    const handleSessionActivity = (event: Event) => {
      const lastActivity = (event as CustomEvent<number | null>).detail;
      refresh(typeof lastActivity === "number" ? lastActivity : readLastActivity(false));
    };

    refresh(readLastActivity(true));
    window.addEventListener("spc:ad-session-activity", handleSessionActivity);

    return () => {
      if (expiryTimer !== undefined) window.clearTimeout(expiryTimer);
      window.removeEventListener("spc:ad-session-activity", handleSessionActivity);
    };
  }, []);

  return isAdSession;
}
