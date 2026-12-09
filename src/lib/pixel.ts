import { reportError } from "@/lib/error/reporting";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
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

function track(event: string, parameters?: Record<string, unknown>, eventID?: string) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return false;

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

export function checkoutModalOpen(slug: string) {
  if (typeof window === "undefined" || typeof window.fbq !== "function") return;

  try {
    window.fbq("trackCustom", "CheckoutModalOpen", { content_ids: [slug] });
  } catch (error) {
    reportPixelError(error);
  }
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
