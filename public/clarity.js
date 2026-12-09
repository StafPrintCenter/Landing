(function (c, l, a, r, i, t, y) {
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

  if (c.localStorage.getItem("spc_cookie_consent_v3") === "accepted") {
    loadClarity();
  } else {
    c.addEventListener("spc:cookie-consent-accepted", loadClarity, { once: true });
  }
})(window, document, "clarity", "script", "zqes5ja1fj");
