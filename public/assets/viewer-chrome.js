(function () {
  var root = document.getElementById("who");
  if (!root) return;
  var btn = root.querySelector(".who-btn");
  var card = document.getElementById("whoCard");
  if (!btn || !card) return;
  function setOpen(open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    card.hidden = !open;
  }
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    setOpen(card.hidden);
  });
  document.addEventListener("click", function (e) {
    if (!root.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setOpen(false);
  });
})();
