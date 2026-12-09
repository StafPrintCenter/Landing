(function (c, l, a, r, i, t, y) {
  function isInternalVisit() {
    var internalParam = new URLSearchParams(c.location.search).get("interne");
    if (internalParam === "1") {
      try {
        c.localStorage.setItem("spc:internal", "1");
      } catch {}
      try {
        c.sessionStorage.setItem("spc:internal", "1");
      } catch {}
      return true;
    }
    if (internalParam === "0") {
      try {
        c.localStorage.removeItem("spc:internal");
      } catch {}
      try {
        c.sessionStorage.removeItem("spc:internal");
      } catch {}
      return false;
    }
    try {
      return c.localStorage.getItem("spc:internal") === "1" ||
        c.sessionStorage.getItem("spc:internal") === "1";
    } catch {
      return true;
    }
  }

  if (isInternalVisit()) return;

  function loadClarity() {
    if (c[a]) return;
    c[a] = function () {
      (c[a].q = c[a].q || []).push(arguments);
    };
    t = l.createElement(r);
    t.async = true;
    t.src = "https://www.clarity.ms/tag/" + i;
    y = l.getElementsByTagName(r)[0];
    y.parentNode.insertBefore(t, y);
  }

  var hasAnalyticsConsent = false;
  try {
    hasAnalyticsConsent = c.localStorage.getItem("spc_cookie_consent_v3") === "accepted";
  } catch {}

  if (hasAnalyticsConsent) {
    loadClarity();
  } else {
    c.addEventListener("spc:cookie-consent-accepted", loadClarity, { once: true });
  }
})(window, document, "clarity", "script", "zqes5ja1fj");
