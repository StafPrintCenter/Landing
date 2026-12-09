import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cookie } from "lucide-react";

const STORAGE_KEY = "spc_cookie_consent_v3";
const GA_ID = "G-45B9T7DTV7";

type Consent = "accepted" | "declined";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    __spcGaLoaded?: boolean;
  }
}

function loadGA() {
  if (typeof window === "undefined" || window.__spcGaLoaded) return;
  window.__spcGaLoaded = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("consent", "update", {
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
    analytics_storage: "granted",
  });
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

function grantAnalyticsConsent() {
  loadGA();
  window.dispatchEvent(new Event("spc:cookie-consent-accepted"));
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setupConsentDefaults();
    const saved = localStorage.getItem(STORAGE_KEY) as Consent | null;
    if (saved === "accepted") {
      grantAnalyticsConsent();
    } else if (!saved) {
      setVisible(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, "accepted");
    grantAnalyticsConsent();
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(STORAGE_KEY, "declined");
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("consent", "update", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied",
      });
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-60 md:inset-x-auto md:right-6 md:bottom-6 md:max-w-md">
      <div className="rounded-2xl border border-border bg-background/95 p-5 shadow-2xl backdrop-blur-xl">

        <div className="text-sm text-foreground/85">
          <p className="font-display font-semibold text-foreground">
            Nous utilisons des cookies
          </p>
          <p className="mt-1 text-foreground/70">
            <strong>Google Analytics</strong> mesure l'audience,
            <strong> Microsoft Clarity</strong> analyse les interactions avec les pages,
            <strong> Google AdSense</strong> affiche des annonces et
            <strong> Meta Pixel</strong> mesure les pages consultées ainsi que
            les achats de ressources afin d'évaluer l'efficacité de nos
            publicités sur Facebook et Instagram.
            <br />
            Ces services peuvent utiliser des cookies ou d'autres
            identifiants selon vos préférences. Certaines données peuvent
            être transmises à leurs fournisseurs, conformément à leurs
            politiques de confidentialité.
            <br /> <br />
            Vous pouvez accepter ou refuser l'utilisation de ces cookies.
            Consultez nos{" "}
            <Link
              to="/legal/mentions"
              hash="cookies"
              className="underline hover:text-primary"
            >
              mentions légales
            </Link>.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            onClick={decline}
            className="cursor-pointer rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground/80 transition hover:bg-muted"
          >
            Refuser
          </button>
          <button
            onClick={accept}
            className="cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md transition hover:opacity-90"
          >
            Accepter
          </button>
        </div>
      </div>
    </div>
  );
}