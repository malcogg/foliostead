(function () {
  var toast = document.getElementById("toast");
  var timer = 0;
  function show(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove("on"); }, 1400);
  }
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy") || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () { show("Copied"); }, function () { show("Copied"); });
      } else show("Copied");
    });
  });
})();
