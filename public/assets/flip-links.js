/* Each flipbook control gets its own random /b/ link the first time it is used. */
(function () {
  function arm(a) {
    if (a.dataset.armed) return a._flip;
    var kind = a.getAttribute("data-flip");
    if (!kind) return Promise.resolve();
    a.dataset.armed = "1";
    a._flip = fetch("/api/flipbook", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: kind }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        if (!j || typeof j.path !== "string" || j.path.indexOf("/b/") !== 0) {
          delete a.dataset.armed;
          return;
        }
        a.href = j.path;
        a.dataset.armed = "ready";
      })
      .catch(function () {
        delete a.dataset.armed;
      });
    return a._flip;
  }
  document.addEventListener(
    "pointerdown",
    function (e) {
      var a = e.target.closest && e.target.closest("a[data-flip]");
      if (a) arm(a);
    },
    true,
  );
  document.addEventListener("focusin", function (e) {
    var a = e.target.closest && e.target.closest("a[data-flip]");
    if (a) arm(a);
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-flip]");
    if (!a || a.dataset.armed === "ready") return;
    e.preventDefault();
    Promise.resolve(arm(a)).then(function () {
      if (a.dataset.armed === "ready") {
        window.open(a.href, a.getAttribute("target") || "_self", "noopener");
      }
    });
  });
})();
