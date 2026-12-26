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

(function () {
  var COPY =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  var QR =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 3h8v8H3zm2 2v4h4V5zM13 3h8v8h-8zm2 2v4h4V5zM3 13h8v8H3zm2 2v4h4v-4zM13 13h4v4h-4zm6 0h2v2h-2zm-6 6h2v2h-2zm4-2h4v4h-4z"/></svg>';
  var PLANE =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9L2 9 22 2z"/></svg>';

  function address() {
    var el = document.querySelector(".who-addr");
    if (!el) return "";
    return (el.textContent || "").replace(/\s*·\s*\$[\d,]+.*$/, "").trim();
  }
  function price() {
    var el = document.querySelector(".who-addr");
    if (!el) return "";
    var found = (el.textContent || "").match(/\$[\d,]+/);
    return found ? found[0] : "";
  }
  function agentName() {
    var el = document.querySelector(".who-copy b");
    return el ? (el.textContent || "").trim() : "";
  }
  function sendError(code) {
    if (code === "not_connected") return "This isn't connected yet. Nothing was sent.";
    if (code === "daily_limit") return "The daily email limit was reached. Nothing was sent.";
    if (code === "rate_limit") return "Too many sends from this network. Try again in an hour.";
    return "That didn't send.";
  }
  function pageCount() {
    var n = 0;
    document.querySelectorAll(".reader img").forEach(function (img) {
      if (!img.closest(".i360")) n++;
    });
    return n;
  }
  var shareUrl = location.origin + location.pathname;
  var fileName = address();
  if (fileName) {
    var safe = fileName.replace(/[\\/:*?"<>|]/g, "-") + ".pdf";
    document.querySelectorAll("a[download]").forEach(function (a) {
      a.setAttribute("download", safe);
      a.title = fileName;
    });
  }
  document.querySelectorAll("a[download]").forEach(function (a) {
    a.classList.add("vpdf");
    a.textContent = "Download PDF";
  });

  var pop = document.createElement("div");
  pop.className = "vqr-pop";
  pop.hidden = true;
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "QR code");
  var qrBox = document.createElement("div");
  qrBox.className = "vqr";
  if (window.folioQr) qrBox.innerHTML = window.folioQr.svg(shareUrl);
  pop.appendChild(qrBox);
  document.body.appendChild(pop);

  var tip = document.createElement("div");
  tip.className = "vcopied";
  tip.setAttribute("role", "status");
  tip.textContent = "Copied";
  tip.hidden = true;
  document.body.appendChild(tip);
  var tipTimer = 0;
  var tipBtn = null;

  function closeQr() {
    pop.hidden = true;
    document.querySelectorAll(".vqr-btn").forEach(function (b) {
      b.setAttribute("aria-expanded", "false");
    });
  }
  function placePop(btn) {
    pop.hidden = false;
    pop.style.left = "0px";
    pop.style.top = "0px";
    var r = btn.getBoundingClientRect();
    var w = pop.offsetWidth;
    var h = pop.offsetHeight;
    var left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    var top = r.top - h - 10;
    if (top < 8) top = Math.min(window.innerHeight - h - 8, r.bottom + 10);
    pop.style.left = left + "px";
    pop.style.top = top + "px";
  }

  function copyLink(button) {
    var done = function () {
      if (tipBtn) tipBtn.classList.remove("is-on");
      tipBtn = button;
      button.classList.add("is-on");
      button.setAttribute("aria-label", "Copied");
      tip.hidden = false;
      tip.style.left = "0px";
      tip.style.top = "0px";
      var r = button.getBoundingClientRect();
      var w = tip.offsetWidth;
      var h = tip.offsetHeight;
      var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
      var top = r.top - h - 8;
      if (top < 8) top = r.bottom + 8;
      tip.style.left = left + "px";
      tip.style.top = top + "px";
      clearTimeout(tipTimer);
      tipTimer = setTimeout(function () {
        tip.hidden = true;
        button.classList.remove("is-on");
        button.setAttribute("aria-label", "Copy link");
        if (tipBtn === button) tipBtn = null;
      }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(done, done);
    } else done();
  }

  function sendTo(input, note, sent, go, trap) {
    var email = (input.value || "").trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.indexOf(",") < 0 && email.indexOf(";") < 0;
    input.setAttribute("aria-invalid", ok ? "false" : "true");
    if (!ok) {
      note.hidden = false;
      note.textContent = "Check the email address.";
      input.focus();
      return;
    }
    if (go.dataset.busy === "1") return;
    go.dataset.busy = "1";
    note.hidden = true;
    fetch("/api/brochure-send", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        to: email,
        url: shareUrl,
        address: address(),
        price: price(),
        agent: agentName(),
        company: trap.value || "",
      }),
    })
      .then(function (res) {
        return res.json().then(
          function (data) {
            return data;
          },
          function () {
            return { ok: false };
          },
        );
      })
      .then(function (data) {
        go.dataset.busy = "";
        if (data && data.ok) {
          note.hidden = true;
          input.hidden = true;
          go.hidden = true;
          go.style.display = "none";
          sent.hidden = false;
          return;
        }
        input.setAttribute("aria-invalid", "true");
        note.hidden = false;
        note.textContent = sendError(data && data.error);
      })
      .catch(function () {
        go.dataset.busy = "";
        input.setAttribute("aria-invalid", "true");
        note.hidden = false;
        note.textContent = sendError("not_sent");
      });
  }

  function tools() {
    var wrap = document.createElement("div");
    wrap.className = "vtools";
    var copy = document.createElement("button");
    copy.type = "button";
    copy.className = "vcopy";
    copy.setAttribute("aria-label", "Copy link");
    copy.innerHTML = COPY;
    copy.addEventListener("click", function () {
      copyLink(copy);
    });
    var qr = document.createElement("button");
    qr.type = "button";
    qr.className = "vqr-btn";
    qr.setAttribute("aria-label", "QR code");
    qr.setAttribute("aria-expanded", "false");
    qr.setAttribute("aria-haspopup", "dialog");
    qr.innerHTML = QR;
    qr.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = pop.hidden || qr.getAttribute("aria-expanded") !== "true";
      closeQr();
      if (open) {
        qr.setAttribute("aria-expanded", "true");
        placePop(qr);
      }
    });
    var form = document.createElement("form");
    form.className = "vsend";
    form.noValidate = true;
    form.setAttribute("aria-label", "Send it to someone");
    var input = document.createElement("input");
    input.type = "email";
    input.inputMode = "email";
    input.autocomplete = "email";
    input.placeholder = "Send it to someone";
    input.setAttribute("aria-label", "Send it to someone");
    var trap = document.createElement("input");
    trap.type = "text";
    trap.name = "company";
    trap.tabIndex = -1;
    trap.autocomplete = "off";
    trap.setAttribute("aria-hidden", "true");
    trap.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0";
    var go = document.createElement("button");
    go.type = "submit";
    go.setAttribute("aria-label", "Send");
    go.innerHTML = PLANE;
    var sent = document.createElement("span");
    sent.className = "vsent";
    sent.hidden = true;
    sent.setAttribute("role", "button");
    sent.tabIndex = 0;
    sent.textContent = "Email sent";
    sent.style.cssText = "flex:1;font:600 13px/36px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap";
    var note = document.createElement("p");
    note.setAttribute("role", "alert");
    note.hidden = true;
    note.style.cssText =
      "position:fixed;left:16px;right:16px;bottom:72px;z-index:50;margin:0;text-align:center;font:600 13px/1.4 Inter,system-ui,sans-serif;color:#b42318";
    form.appendChild(note);
    function reopen() {
      sent.hidden = true;
      input.hidden = false;
      input.value = "";
      input.setAttribute("aria-invalid", "false");
      go.hidden = false;
      go.style.display = "";
      note.hidden = true;
      input.focus();
    }
    sent.addEventListener("click", reopen);
    sent.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        reopen();
      }
    });
    form.appendChild(trap);
    form.appendChild(input);
    form.appendChild(sent);
    form.appendChild(go);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      sendTo(input, note, sent, go, trap);
    });
    wrap.appendChild(copy);
    wrap.appendChild(qr);
    wrap.appendChild(form);
    return wrap;
  }

  var phone = window.matchMedia("(max-width:768px)");
  document.querySelectorAll(".ctrl").forEach(function (bar) {
    if (phone.matches && bar.classList.contains("mob")) return;
    if (!bar.querySelector(".vtools")) bar.appendChild(tools());
  });

  if (!document.querySelector(".made")) {
    var made = document.createElement("a");
    made.className = "made";
    made.href = "https://www.foliostead.app";
    made.target = "_blank";
    made.rel = "noopener";
    made.setAttribute("aria-label", "Made with foliostead.app");
    made.innerHTML =
      '<svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="3" width="18" height="24" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M23 3l4 4v20a2 2 0 01-2 2H9" fill="none" stroke="currentColor" stroke-width="2"/><rect x="9" y="8" width="10" height="7" rx="1" fill="#FF5A1F"/><path d="M9 19h10M9 22.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      "<span>Made with <b>foliostead.app</b></span>";
    document.body.appendChild(made);
  }

  var pages = pageCount();
  if (pages && fileName) {
    document.querySelectorAll("a[download]").forEach(function (a) {
      if (!a.getAttribute("aria-label")) a.setAttribute("aria-label", "Download PDF, " + fileName + ", " + pages + " pages");
    });
  }

  document.addEventListener("click", function (e) {
    if (pop.hidden) return;
    if (pop.contains(e.target)) return;
    if (e.target.closest && e.target.closest(".vqr-btn")) return;
    closeQr();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeQr();
  });
  window.addEventListener("resize", closeQr);
})();

(function () {
  var next = document.getElementById("next");
  var prev = document.getElementById("prev");
  var leaves = Array.prototype.slice.call(document.querySelectorAll("#book .leaf"));
  if (!next || !prev || !leaves.length) return;
  var last = document.querySelectorAll("#book .leaf.flipped").length;
  var timer = 0;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function restack() {
    var n = document.querySelectorAll("#book .leaf.flipped").length;
    leaves.forEach(function (leaf, i) {
      leaf.classList.remove("turning", "under");
      leaf.style.zIndex = i < n ? String(i + 1) : String(leaves.length - i);
    });
  }
  function play(index, underIndex) {
    if (reduce) return;
    leaves.forEach(function (leaf) {
      leaf.classList.remove("turning", "under");
    });
    var leaf = leaves[index];
    if (!leaf) return;
    leaf.classList.add("turning");
    leaf.style.zIndex = "80";
    if (leaves[underIndex]) leaves[underIndex].classList.add("under");
    clearTimeout(timer);
    timer = setTimeout(restack, 1080);
  }
  function after() {
    var n = document.querySelectorAll("#book .leaf.flipped").length;
    if (n === last) return;
    if (n > last) play(n - 1, n);
    else play(n, n + 1);
    last = n;
  }
  next.addEventListener("click", after);
  prev.addEventListener("click", after);
})();

(function () {
  var phone = window.matchMedia("(max-width:768px)");
  if (!phone.matches) return;
  var bar = document.querySelector(".ctrl.mob");
  if (!bar) return;

  var pdf = bar.querySelector("a[download]") || document.querySelector("a[download]");
  var pdfHref = pdf ? pdf.getAttribute("href") : "";
  var pdfName = pdf ? pdf.getAttribute("download") || "" : "";
  var shareUrl = location.origin + location.pathname;
  if (document.body.dataset.theater === "1") document.body.classList.add("vm-theater");

  function pageNodes() {
    var fits = Array.prototype.slice.call(document.querySelectorAll(".reader .fit"));
    if (fits.length) return fits;
    return Array.prototype.slice.call(document.querySelectorAll(".reader img")).filter(function (img) {
      return !img.closest(".i360");
    });
  }
  function pageLabel(node, index) {
    var heading = node.querySelector && node.querySelector(".pg-heading, h1, h2, .pg-head");
    var text = heading ? (heading.textContent || "").trim() : "";
    if (!text && node.getAttribute) text = (node.getAttribute("alt") || "").trim();
    return text || "Page " + (index + 1);
  }

  bar.className = "ctrl mob vm-pill";
  bar.setAttribute("role", "navigation");
  bar.setAttribute("aria-label", "Brochure controls");
  bar.innerHTML = "";

  var prev = document.createElement("button");
  prev.type = "button";
  prev.className = "vm-nav";
  prev.setAttribute("aria-label", "Previous page");
  prev.textContent = "‹";
  var count = document.createElement("span");
  count.className = "vm-count";
  count.setAttribute("aria-live", "polite");
  var chaptersBtn = document.createElement("button");
  chaptersBtn.type = "button";
  chaptersBtn.className = "vm-chapters";
  chaptersBtn.setAttribute("aria-haspopup", "dialog");
  chaptersBtn.textContent = "Chapters";
  var more = document.createElement("button");
  more.type = "button";
  more.className = "vm-more";
  more.setAttribute("aria-label", "Brochure tools");
  more.setAttribute("aria-haspopup", "dialog");
  more.textContent = "•••";
  var next = document.createElement("button");
  next.type = "button";
  next.className = "vm-nav";
  next.setAttribute("aria-label", "Next page");
  next.textContent = "›";
  bar.appendChild(prev);
  bar.appendChild(count);
  bar.appendChild(chaptersBtn);
  bar.appendChild(more);
  bar.appendChild(next);

  var scrim = document.createElement("div");
  scrim.className = "vm-scrim";
  var chapSheet = document.createElement("section");
  chapSheet.className = "vm-sheet";
  chapSheet.id = "vmChapters";
  chapSheet.setAttribute("role", "dialog");
  chapSheet.setAttribute("aria-label", "Chapters and pages");
  chapSheet.setAttribute("aria-hidden", "true");
  chapSheet.innerHTML = '<div class="vm-grab"></div><h3>Chapters</h3><div class="vm-chaplist"></div>';
  var toolsSheet = document.createElement("section");
  toolsSheet.className = "vm-sheet";
  toolsSheet.id = "vmTools";
  toolsSheet.setAttribute("role", "dialog");
  toolsSheet.setAttribute("aria-label", "Brochure tools");
  toolsSheet.setAttribute("aria-hidden", "true");
  toolsSheet.innerHTML = '<div class="vm-grab"></div><h3>Brochure tools</h3><div class="vm-tools"></div>';
  document.body.appendChild(scrim);
  document.body.appendChild(chapSheet);
  document.body.appendChild(toolsSheet);

  var current = 0;
  var hideTimer = 0;
  var lastY = window.scrollY || 0;

  function pages() {
    return pageNodes();
  }
  function setCurrent(index) {
    var list = pages();
    current = Math.max(0, Math.min(list.length - 1, index));
    count.textContent = "Page " + (list.length ? current + 1 : 0) + " / " + list.length;
    prev.disabled = current <= 0;
    next.disabled = current >= list.length - 1;
    chapSheet.querySelectorAll("[data-go]").forEach(function (btn) {
      btn.setAttribute("aria-current", btn.getAttribute("data-go") === String(current) ? "true" : "false");
    });
  }
  function goTo(index) {
    var list = pages();
    var node = list[index];
    if (!node) return;
    var top = node.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - 12;
    window.scrollTo(0, Math.max(0, top));
    setCurrent(index);
    showPill();
  }
  function detectCurrent() {
    var list = pages();
    var mid = (window.scrollY || 0) + window.innerHeight * 0.42;
    var best = 0;
    list.forEach(function (node, i) {
      var top = node.getBoundingClientRect().top + (window.scrollY || 0);
      if (top <= mid) best = i;
    });
    if (best !== current) setCurrent(best);
  }
  function showPill() {
    bar.classList.remove("is-hidden");
  }
  function hidePill() {
    if (chapSheet.classList.contains("is-on") || toolsSheet.classList.contains("is-on")) return;
    bar.classList.add("is-hidden");
  }
  function closeSheets() {
    chapSheet.classList.remove("is-on");
    toolsSheet.classList.remove("is-on");
    chapSheet.setAttribute("aria-hidden", "true");
    toolsSheet.setAttribute("aria-hidden", "true");
    scrim.classList.remove("is-on");
  }
  function openSheet(sheet) {
    closeSheets();
    showPill();
    sheet.classList.add("is-on");
    sheet.setAttribute("aria-hidden", "false");
    scrim.classList.add("is-on");
  }

  var chapList = chapSheet.querySelector(".vm-chaplist");
  pages().forEach(function (node, i) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-go", String(i));
    btn.innerHTML = '<span class="k">' + (i + 1) + "</span><span>" + pageLabel(node, i).replace(/</g, "") + "</span>";
    btn.addEventListener("click", function () {
      closeSheets();
      goTo(i);
    });
    chapList.appendChild(btn);
  });

  var toolsGrid = toolsSheet.querySelector(".vm-tools");
  if (pdfHref) {
    var pdfLink = document.createElement("a");
    pdfLink.href = pdfHref;
    pdfLink.setAttribute("download", pdfName || "");
    pdfLink.className = "vpdf";
    pdfLink.textContent = "Download PDF";
    pdfLink.setAttribute("aria-label", pdf && pdf.getAttribute("aria-label") ? pdf.getAttribute("aria-label") : "Download PDF");
    toolsGrid.appendChild(pdfLink);
  }
  var shareBtn = document.createElement("button");
  shareBtn.type = "button";
  shareBtn.textContent = "Share link";
  shareBtn.addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(shareUrl);
    shareBtn.textContent = "Copied";
    setTimeout(function () {
      shareBtn.textContent = "Share link";
    }, 1400);
  });
  toolsGrid.appendChild(shareBtn);
  var themeBtn = document.createElement("button");
  themeBtn.type = "button";
  function themeLabel() {
    themeBtn.textContent = document.body.classList.contains("vm-theater") ? "Light theater" : "Dark theater";
  }
  themeLabel();
  themeBtn.addEventListener("click", function () {
    var dark = !document.body.classList.contains("vm-theater");
    document.body.classList.toggle("vm-theater", dark);
    document.body.dataset.theater = dark ? "1" : "0";
    themeLabel();
  });
  toolsGrid.appendChild(themeBtn);
  var contactBtn = document.createElement("button");
  contactBtn.type = "button";
  contactBtn.textContent = "Contact / Request info";
  contactBtn.addEventListener("click", function () {
    closeSheets();
    var fab = document.getElementById("leadFab");
    if (fab) {
      fab.click();
      return;
    }
    var who = document.querySelector(".who-btn");
    if (who) who.click();
  });
  toolsGrid.appendChild(contactBtn);

  var deskTools = document.querySelector(".ctrl.desk .vtools");
  if (deskTools) toolsSheet.appendChild(deskTools);

  prev.addEventListener("click", function () {
    goTo(current - 1);
  });
  next.addEventListener("click", function () {
    goTo(current + 1);
  });
  chaptersBtn.addEventListener("click", function () {
    openSheet(chapSheet);
  });
  more.addEventListener("click", function () {
    openSheet(toolsSheet);
  });
  scrim.addEventListener("click", closeSheets);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSheets();
  });
  var reader = document.querySelector(".reader");
  if (reader) {
    reader.addEventListener("click", function () {
      if (bar.classList.contains("is-hidden")) showPill();
    });
  }
  window.addEventListener(
    "scroll",
    function () {
      var y = window.scrollY || 0;
      var dy = y - lastY;
      if (Math.abs(dy) > 8) {
        if (dy > 0 && y > 48) hidePill();
        else showPill();
        lastY = y;
      }
      detectCurrent();
      clearTimeout(hideTimer);
      hideTimer = setTimeout(showPill, 1400);
    },
    { passive: true },
  );

  setCurrent(0);
})();
