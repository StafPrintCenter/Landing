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

  if (isInternalVisit()) return;
  if (location.hostname !== "stafprint.com" && location.hostname !== "www.stafprint.com") return;

  function getPreferences() {
    try {
      var saved = localStorage.getItem("spc_cookie_consent_v4");
      if (saved) return JSON.parse(saved);
      var legacy = localStorage.getItem("spc_cookie_consent_v3");
      if (legacy === "accepted") return { metaPixel: true };
    } catch {}
    return null;
  }

  function loadPixel() {
    if (window.fbq) {
      window.fbq("consent", "grant");
      return;
    }

    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    fbq.disablePushState = true;
    fbq("consent", "grant");
    fbq("set", "autoConfig", false, "1138576258815785");
    fbq("init", "1138576258815785");
    fbq("track", "PageView");
  }

  function updatePixelConsent() {
    var preferences = getPreferences();
    if (preferences && preferences.metaPixel === true) {
      loadPixel();
    } else if (window.fbq) {
      window.fbq("consent", "revoke");
    }
  }

  updatePixelConsent();
  window.addEventListener("spc:cookie-preferences-updated", updatePixelConsent);
})();
