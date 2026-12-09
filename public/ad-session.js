(function (w) {
  var params = new URLSearchParams(w.location.search);
  var internalParam = params.get("interne");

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

  if (params.get("utm_source")?.toLowerCase() === "facebook" || params.has("fbclid")) {
    try {
      w.sessionStorage.setItem("spc:ad-session", "1");
    } catch {}
  }
})(window);
