(function (w) {
  var adSessionKey = "spc:ad-session";
  var idleTimeout = 5 * 60 * 1000;
  var params = new URLSearchParams(w.location.search);
  var internalParam = params.get("interne");
  var isAdEntry = params.get("utm_source")?.toLowerCase() === "facebook" || params.has("fbclid");

  if (internalParam === "1") {
    try {
      w.localStorage.setItem("spc:internal", "1");
    } catch {}
    try {
      w.sessionStorage.setItem("spc:internal", "1");
    } catch {}
  } else if (internalParam === "0") {
    try {
      w.localStorage.removeItem("spc:internal");
    } catch {}
    try {
      w.sessionStorage.removeItem("spc:internal");
    } catch {}
  }

  function readLastActivity() {
    try {
      var value = w.sessionStorage.getItem(adSessionKey);
      if (value === "1") return Date.now();
      var timestamp = Number(value);
      return Number.isFinite(timestamp) && timestamp > 0 ? timestamp : null;
    } catch {
      return null;
    }
  }

  function storeLastActivity(timestamp) {
    try {
      w.sessionStorage.setItem(adSessionKey, String(timestamp));
    } catch {}
  }

  function clearAdSession() {
    try {
      w.sessionStorage.removeItem(adSessionKey);
    } catch {}
  }

  function notifySessionChange(timestamp) {
    w.dispatchEvent(new CustomEvent("spc:ad-session-activity", { detail: timestamp }));
  }

  var now = Date.now();
  var previousActivity = readLastActivity();
  var isActive = isAdEntry || (previousActivity !== null && now - previousActivity < idleTimeout);
  var lastActivity = isAdEntry ? now : previousActivity;

  if (isActive) {
    lastActivity = now;
    storeLastActivity(lastActivity);
  } else {
    clearAdSession();
  }

  function trackActivity() {
    if (!isActive) return;

    var activityTime = Date.now();
    if (activityTime - lastActivity >= idleTimeout) {
      isActive = false;
      clearAdSession();
      notifySessionChange(null);
      return;
    }

    lastActivity = activityTime;
    storeLastActivity(lastActivity);
    notifySessionChange(lastActivity);
  }

  var lastScrollActivity = 0;
  function trackScrollActivity() {
    var now = Date.now();
    if (now - lastScrollActivity < 1000) return;
    lastScrollActivity = now;
    trackActivity();
  }

  if (isActive) {
    ["pointerdown", "keydown", "touchstart", "popstate"].forEach(function (eventName) {
      w.addEventListener(eventName, trackActivity, { passive: true });
    });
    ["scroll", "wheel"].forEach(function (eventName) {
      w.addEventListener(eventName, trackScrollActivity, { passive: true });
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") trackActivity();
    });
  }
})(window);
