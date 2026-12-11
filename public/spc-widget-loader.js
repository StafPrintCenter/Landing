(function () {
  function isResourceDetailPath() {
    var path = location.pathname.replace(/\/+$/, "");
    return /^\/tools\/ressources\/[^/]+$/.test(path);
  }

  function isAdSession() {
    var params = new URLSearchParams(location.search);
    if (params.get("utm_source")?.toLowerCase() === "facebook" || params.has("fbclid")) {
      return true;
    }
    try {
      return sessionStorage.getItem("spc:ad-session") !== null;
    } catch {
      return false;
    }
  }

  if (isResourceDetailPath() || isAdSession()) return;
  if (document.querySelector('script[data-app="spc-landing"]')) return;

  var loaded = false;
  function loadWidget() {
    if (loaded) return;
    loaded = true;
    var script = document.createElement("script");
    script.src = "https://ai.stafprint.com/widget.js";
    script.async = true;
    script.dataset.app = "spc-landing";
    script.dataset.position = "left";
    document.head.appendChild(script);
  }

  ["pointerdown", "keydown", "touchstart"].forEach(function (eventName) {
    window.addEventListener(eventName, loadWidget, { once: true, passive: true });
  });

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(loadWidget, { timeout: 8000 });
  } else {
    window.setTimeout(loadWidget, 8000);
  }
})();
