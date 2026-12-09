(function () {
  function isInternalVisit() {
    var internalParam = new URLSearchParams(location.search).get("interne");
    if (internalParam === "1") {
      try {
        localStorage.setItem("spc:internal", "1");
      } catch {}
      try {
        sessionStorage.setItem("spc:internal", "1");
      } catch {}
      return true;
    }
    if (internalParam === "0") {
      try {
        localStorage.removeItem("spc:internal");
      } catch {}
      try {
        sessionStorage.removeItem("spc:internal");
      } catch {}
      return false;
    }
    try {
      return localStorage.getItem("spc:internal") === "1" ||
        sessionStorage.getItem("spc:internal") === "1";
    } catch {
      return true;
    }
  }

  function getPreferences() {
    try {
      var saved = localStorage.getItem("spc_cookie_consent_v4");
      if (saved) return JSON.parse(saved);
      var legacy = localStorage.getItem("spc_cookie_consent_v3");
      if (legacy === "accepted") return { googleAdsense: true };
    } catch {}
    return null;
  }

  function loadAdSenseIfAllowed() {
    if (isInternalVisit()) return;
    var preferences = getPreferences();
    if (!preferences || preferences.googleAdsense !== true || window.__spcAdsenseLoaded) return;

    window.__spcAdsenseLoaded = true;
    var script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9682293308540812";
    document.head.appendChild(script);
  }

  loadAdSenseIfAllowed();
  window.addEventListener("spc:cookie-preferences-updated", loadAdSenseIfAllowed);
})();
