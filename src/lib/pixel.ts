import { reportError } from "@/lib/error/reporting";

type PixelFunction = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: (...args: unknown[]) => void;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: PixelFunction;
    _fbq?: PixelFunction;
  }
}

function reportPixelError(error: unknown) {
  try {
    reportError(error, { boundary: "meta-pixel" }, { handled: true });
  } catch {
    return;
  }
}

function isPixelAvailable() {
  return typeof window !== "undefined" && typeof window.fbq === "function";
}

export function initializePixel() {
  const pixelId = import.meta.env.VITE_META_PIXEL_ID?.trim();
  if (!pixelId || typeof window === "undefined" || typeof document === "undefined" || window.fbq) return;

  try {
    const queue: unknown[][] = [];
    const enqueue = (...args: unknown[]) => {
      if (window.fbq?.callMethod) {
        window.fbq.callMethod(...args);
      } else {
        queue.push(args);
      }
    };

    const pixel: PixelFunction = Object.assign(enqueue, {
      queue,
      push: enqueue,
      loaded: true,
      version: "2.0",
    });
    window.fbq = pixel;
    if (!window._fbq) window._fbq = pixel;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";

    const firstScript = document.getElementsByTagName("script")[0];
    if (firstScript?.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.head.appendChild(script);
    }

    pixel("init", pixelId);
  } catch (error) {
    window.fbq = undefined;
    window._fbq = undefined;
    reportPixelError(error);
  }
}

function track(event: string, parameters?: Record<string, unknown>, eventID?: string) {
  if (!isPixelAvailable()) return false;

  try {
    if (eventID) {
      window.fbq?.("track", event, parameters, { eventID });
    } else {
      window.fbq?.("track", event, parameters);
    }
    return true;
  } catch (error) {
    reportPixelError(error);
    return false;
  }
}

function resourceParameters(slug: string, value: number) {
  return {
    content_type: "product",
    content_ids: [slug],
    currency: "XOF",
    value,
  };
}

export function pageView() {
  track("PageView");
}

export function viewContent(slug: string, value: number) {
  track("ViewContent", resourceParameters(slug, value));
}

export function initiateCheckout(slug: string, value: number) {
  track("InitiateCheckout", resourceParameters(slug, value));
}

function readPurchaseStorage(storageName: "sessionStorage" | "localStorage", key: string) {
  try {
    return window[storageName].getItem(key);
  } catch (error) {
    reportPixelError(error);
    return null;
  }
}

function writePurchaseStorage(storageName: "sessionStorage" | "localStorage", key: string, value: string) {
  try {
    window[storageName].setItem(key, value);
  } catch (error) {
    reportPixelError(error);
  }
}

function hasPurchaseBeenTracked(eventID: string) {
  const key = `spc:meta-pixel:purchase:${eventID}`;
  if (readPurchaseStorage("sessionStorage", key) || readPurchaseStorage("localStorage", key)) return true;
  writePurchaseStorage("sessionStorage", key, "1");
  writePurchaseStorage("localStorage", key, "1");
  return false;
}

function clearPurchaseTracking(eventID: string) {
  const key = `spc:meta-pixel:purchase:${eventID}`;
  for (const storageName of ["sessionStorage", "localStorage"] as const) {
    try {
      window[storageName].removeItem(key);
    } catch (error) {
      reportPixelError(error);
    }
  }
}

export function purchase(slug: string, value: number, eventID: string) {
  if (!isPixelAvailable() || hasPurchaseBeenTracked(eventID)) return;

  if (!track("Purchase", resourceParameters(slug, value), eventID)) {
    clearPurchaseTracking(eventID);
  }
}
