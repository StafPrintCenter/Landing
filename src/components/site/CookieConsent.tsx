import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cookie } from "lucide-react";
import { BaseModal } from "@/components/modal/BaseModal";

const STORAGE_KEY = "spc_cookie_consent_v4";
const LEGACY_STORAGE_KEY = "spc_cookie_consent_v3";
const GA_ID = "G-45B9T7DTV7";

type CookiePreferences = {
  googleAnalytics: boolean;
  microsoftClarity: boolean;
  googleAdsense: boolean;
  metaPixel: boolean;
};

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    __spcGaLoaded?: boolean;
  }
}

const DEFAULT_PREFERENCES: CookiePreferences = {
  googleAnalytics: false,
  microsoftClarity: false,
  googleAdsense: false,
  metaPixel: false,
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

function getStoredPreferences(): CookiePreferences | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      return isPreferences(parsed) ? parsed : null;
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
  updateGoogleConsent(preferences);
  if (preferences.googleAnalytics) loadGA();
  window.dispatchEvent(new Event("spc:cookie-preferences-updated"));
}

function PreferenceToggle({
  id,
  label,
  description,
  checked,
  disabled = false,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-4 last:border-b-0">
      <div className="min-w-0">
        <p id={`${id}-label`} className="font-medium text-foreground">
          {label}
        </p>
        <p id={`${id}-description`} className="mt-1 text-sm text-foreground/65">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed ${disabled
          ? "bg-muted opacity-70"
          : checked
            ? "bg-primary"
            : "bg-muted-foreground/40"
          }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"
            }`}
        />
      </button>
    </div>
  );
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [draft, setDraft] = useState(DEFAULT_PREFERENCES);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    setupConsentDefaults();
    const saved = getStoredPreferences();
    if (saved) {
      setPreferences(saved);
      applyPreferences(saved);
      try {
        if (!localStorage.getItem(STORAGE_KEY)) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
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
      setDraft(getStoredPreferences() ?? preferences);
      setCustomizeOpen(true);
    };
    window.addEventListener("spc:open-cookie-preferences", openPreferences);
    return () => window.removeEventListener("spc:open-cookie-preferences", openPreferences);
  }, [preferences]);

  const save = (next: CookiePreferences) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setStorageError(true);
      return;
    }

    setPreferences(next);
    setStorageError(false);
    applyPreferences(next);
    setVisible(false);
    setCustomizeOpen(false);
  };

  const acceptAll = () =>
    save({
      googleAnalytics: true,
      microsoftClarity: true,
      googleAdsense: true,
      metaPixel: true,
    });

  const refuseAll = () => save(DEFAULT_PREFERENCES);

  const openCustomizer = () => {
    setDraft(getStoredPreferences() ?? preferences);
    setCustomizeOpen(true);
  };

  return (
    <>
      {visible && (
        <div className="fixed inset-x-3 bottom-3 z-60 md:inset-x-auto md:right-6 md:bottom-6 md:max-w-md">
          <div className="rounded-2xl border border-border bg-background/95 p-5 shadow-2xl backdrop-blur-xl">
            <div className="text-sm text-foreground/85">
              <p className="font-display font-semibold text-foreground">
                Nous utilisons des cookies
              </p>
              <p className="mt-1 text-foreground/70">
                Les cookies strictement nécessaires sont toujours actifs. Vous pouvez choisir
                séparément d'autoriser Google Analytics, Microsoft Clarity, Google AdSense et
                Meta Pixel. Consultez nos{" "}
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
                Refuser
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
      )}

      <BaseModal
        isOpen={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        panelClassName="max-h-[90dvh] overflow-y-auto p-5 sm:p-6"
      >
        <div>
          <div className="flex items-start gap-3">
            <Cookie aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                Personnaliser les cookies
              </h2>
              <p className="mt-1 text-sm text-foreground/70">
                Choisissez les services que vous autorisez. Vous pourrez modifier ces choix à tout
                moment depuis le pied de page.
              </p>
            </div>
          </div>

          <div className="mt-4">
            <PreferenceToggle
              id="essential-cookies"
              label="Cookies strictement nécessaires"
              description="Indispensables au fonctionnement du site."
              checked
              disabled
            />
            <PreferenceToggle
              id="google-analytics"
              label="Google Analytics"
              description="Mesure d'audience du site."
              checked={draft.googleAnalytics}
              onChange={(checked) => setDraft({ ...draft, googleAnalytics: checked })}
            />
            <PreferenceToggle
              id="microsoft-clarity"
              label="Microsoft Clarity"
              description="Analyse des interactions et de l'expérience sur les pages."
              checked={draft.microsoftClarity}
              onChange={(checked) => setDraft({ ...draft, microsoftClarity: checked })}
            />
            <PreferenceToggle
              id="google-adsense"
              label="Google AdSense"
              description="Diffusion et mesure des annonces."
              checked={draft.googleAdsense}
              onChange={(checked) => setDraft({ ...draft, googleAdsense: checked })}
            />
            <PreferenceToggle
              id="meta-pixel"
              label="Meta Pixel"
              description="Mesure des publicités Facebook et Instagram."
              checked={draft.metaPixel}
              onChange={(checked) => setDraft({ ...draft, metaPixel: checked })}
            />
          </div>

          {storageError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              Impossible d'enregistrer votre choix. Vérifiez les paramètres de stockage de votre
              navigateur puis réessayez.
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setCustomizeOpen(false)}
              className="cursor-pointer rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground/80 transition hover:bg-muted"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => save(draft)}
              className="cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md transition hover:opacity-90"
            >
              Enregistrer mes choix
            </button>
          </div>
        </div>
      </BaseModal>
    </>
  );
}
