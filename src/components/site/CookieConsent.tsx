import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CookiePreferencesModal, type CookiePreferences } from "@/components/modal";

const STORAGE_KEY = "spc_cookie_consent_v4";
const LEGACY_STORAGE_KEY = "spc_cookie_consent_v3";
const GA_ID = "G-45B9T7DTV7";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    __spcGaLoaded?: boolean;
  }
}

const DEFAULT_PREFERENCES: CookiePreferences = {
  googleAnalytics: false,
  microsoftClarity: true,
  googleAdsense: false,
  metaPixel: true,
};

const ALL_PREFERENCES: CookiePreferences = {
  googleAnalytics: true,
  microsoftClarity: true,
  googleAdsense: true,
  metaPixel: true,
};

function isPreferences(value: unknown): value is CookiePreferences {
  if (!value || typeof value !== "object") return false;
  const preferences = value as Record<string, unknown>;
  return (
    typeof preferences.googleAnalytics === "boolean" &&
    typeof preferences.microsoftClarity === "boolean" &&
    typeof preferences.googleAdsense === "boolean" &&
    typeof preferences.metaPixel === "boolean"
  );
}

function enforceAlwaysActivePreferences(preferences: CookiePreferences): CookiePreferences {
  return {
    ...preferences,
    microsoftClarity: true,
    metaPixel: true,
  };
}

function getStoredPreferences(): CookiePreferences | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      return isPreferences(parsed) ? enforceAlwaysActivePreferences(parsed) : null;
    }

    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy === "accepted") {
      return {
        googleAnalytics: true,
        microsoftClarity: true,
        googleAdsense: true,
        metaPixel: true,
      };
    }
    if (legacy === "declined") return DEFAULT_PREFERENCES;
  } catch {
    return null;
  }
  return null;
}

function isInternalVisit() {
  if (typeof window === "undefined") return true;
  if (new URLSearchParams(window.location.search).get("interne") === "1") return true;
  try {
    return window.localStorage.getItem("spc:internal") === "1";
  } catch {
    return true;
  }
}

function updateGoogleConsent(preferences: CookiePreferences) {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("consent", "update", {
    ad_storage: preferences.googleAdsense ? "granted" : "denied",
    ad_user_data: preferences.googleAdsense ? "granted" : "denied",
    ad_personalization: preferences.googleAdsense ? "granted" : "denied",
    analytics_storage: preferences.googleAnalytics ? "granted" : "denied",
  });
}

function loadGA() {
  if (typeof window === "undefined" || window.__spcGaLoaded || isInternalVisit()) return;

  window.__spcGaLoaded = true;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true });
}

function setupConsentDefaults() {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
  }
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500,
  });
}

function applyPreferences(preferences: CookiePreferences) {
  const enforcedPreferences = enforceAlwaysActivePreferences(preferences);
  updateGoogleConsent(enforcedPreferences);
  if (enforcedPreferences.googleAnalytics) loadGA();
  window.dispatchEvent(new Event("spc:cookie-preferences-updated"));
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    setupConsentDefaults();
    const saved = getStoredPreferences();
    if (saved) {
      setPreferences(saved);
      applyPreferences(saved);
      try {
        const serializedPreferences = JSON.stringify(saved);
        if (localStorage.getItem(STORAGE_KEY) !== serializedPreferences) {
          localStorage.setItem(STORAGE_KEY, serializedPreferences);
        }
      } catch {
        setStorageError(true);
      }
    } else {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    const openPreferences = () => {
      setPreferences(getStoredPreferences() ?? DEFAULT_PREFERENCES);
      setCustomizeOpen(true);
    };
    window.addEventListener("spc:open-cookie-preferences", openPreferences);
    return () => window.removeEventListener("spc:open-cookie-preferences", openPreferences);
  }, [preferences]);

  const save = (next: CookiePreferences) => {
    const enforcedPreferences = enforceAlwaysActivePreferences(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(enforcedPreferences));
    } catch {
      setStorageError(true);
      return;
    }

    setPreferences(enforcedPreferences);
    setStorageError(false);
    applyPreferences(enforcedPreferences);
    setVisible(false);
    setCustomizeOpen(false);
  };

  const acceptAll = () => save(ALL_PREFERENCES);

  const refuseAll = () => save(DEFAULT_PREFERENCES);

  const openCustomizer = () => {
    setPreferences(getStoredPreferences() ?? DEFAULT_PREFERENCES);
    setCustomizeOpen(true);
  };

  return (
    <>
      {visible && (
        <div className="fixed inset-x-3 bottom-[calc(10rem+env(safe-area-inset-bottom))] z-40 md:inset-x-auto md:right-6 md:bottom-6 md:z-60 md:max-w-md">
          <div className="max-h-[20dvh] overflow-y-auto rounded-2xl border border-border bg-background/95 p-2 shadow-2xl backdrop-blur-xl md:max-h-none md:overflow-visible md:p-5">
            <div className="flex min-h-8 items-center justify-between gap-2 md:hidden">
              <p className="flex min-w-0 items-center gap-1 whitespace-nowrap text-xs text-foreground/80">
                <span className="truncate">
                  {storageError ? "Choix non enregistré" : "Clarity + Meta toujours actifs"}
                </span>
                <button
                  type="button"
                  onClick={openCustomizer}
                  className="shrink-0 cursor-pointer text-primary underline underline-offset-2"
                >
                  Personnaliser
                </button>
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  onClick={refuseAll}
                  aria-label="Refuser les cookies facultatifs"
                  className="cursor-pointer rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground/80 transition hover:bg-muted"
                >
                  Refuser
                </button>
                <button
                  onClick={acceptAll}
                  className="cursor-pointer rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
                >
                  Accepter
                </button>
              </div>
            </div>

            <div className="hidden md:block">
              <div className="text-sm text-foreground/85">
                <p className="font-display font-semibold text-foreground">
                  Nous utilisons des cookies
                </p>
                <p className="mt-1 text-foreground/70">
                  Microsoft Clarity et Meta Pixel restent toujours actifs. Vous pouvez choisir
                  d'autoriser Google Analytics et Google AdSense. Consultez nos{" "}
                  <Link
                    to="/legal/mentions"
                    hash="cookies"
                    className="underline hover:text-primary"
                  >
                    mentions légales
                  </Link>.
                </p>
              </div>
              {storageError && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  Impossible d'enregistrer votre choix. Vérifiez les paramètres de stockage de votre
                  navigateur puis réessayez.
                </p>
              )}
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button
                  onClick={refuseAll}
                  className="cursor-pointer rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground/80 transition hover:bg-muted"
                >
                  Refuser les facultatifs
                </button>
                <button
                  onClick={openCustomizer}
                  className="cursor-pointer rounded-full border border-border bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition hover:bg-secondary/90"
                >
                  Personnaliser
                </button>
                <button
                  onClick={acceptAll}
                  className="cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md transition hover:opacity-90"
                >
                  Accepter tout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CookiePreferencesModal
        isOpen={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        preferences={preferences}
        onSave={save}
        storageError={storageError}
      />
    </>
  );
}
