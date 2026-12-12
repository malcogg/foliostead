/* Sign up or sign in, then the dashboard. The first brochure is free.
   Demo only: nothing is saved. Credits are offered inside the dashboard. */
(function () {
  var mode = "up";
  var back = document.createElement("div");
  back.className = "auth-back";
  back.setAttribute("aria-hidden", "true");
  back.inert = true;
  back.innerHTML =
    '<div class="auth-sheet" role="dialog" aria-modal="true" aria-labelledby="authTitle">' +
      '<div class="auth-grab" aria-hidden="true"><i></i></div>' +
      '<div class="auth-photo" style="background-image:url(\'/assets/mosaic/l02.jpg\')"><span>A brochure you can send.</span></div>' +
      '<div class="auth-main">' +
        '<div class="auth-top"><div><div class="auth-kicker">Demo</div><h2 id="authTitle">Create your account</h2></div>' +
        '<button type="button" class="auth-x" id="authClose" aria-label="Close">' +
          '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 2.5l9 9M11.5 2.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
        '</button></div>' +
        '<p class="auth-note" id="authNote">Your first brochure is free. Nothing is sent or stored.</p>' +
        '<form class="auth-form" id="authForm" autocomplete="off" novalidate>' +
          '<label id="authNameLab">Name<input type="text" name="name" autocomplete="name" placeholder="Michael"></label>' +
          '<label>Email<input type="email" name="email" autocomplete="off" placeholder="michael@example.com" required></label>' +
          '<label>Password<input type="password" name="password" autocomplete="off" placeholder="At least 8 characters" required minlength="8"></label>' +
          '<p class="auth-msg" id="authMsg" role="status"></p>' +
          '<button type="submit" class="auth-go" id="authGo">Create one for free</button>' +
        '</form>' +
        '<p class="auth-switch" id="authSwitch"></p>' +
      '</div>' +
    '</div>';
  document.body.appendChild(back);
  var form = document.getElementById("authForm");
  var msg = document.getElementById("authMsg");
  var nameLab = document.getElementById("authNameLab");

  function paint() {
    var up = mode === "up";
    document.getElementById("authTitle").textContent = up ? "Create your account" : "Sign in";
    document.getElementById("authGo").textContent = up ? "Create one for free" : "Sign in";
    document.getElementById("authNote").textContent = up
      ? "Your first brochure is free. Nothing is sent or stored."
      : "Demo only. Nothing is sent or stored.";
    nameLab.hidden = !up;
    form.elements.name.required = up;
    document.getElementById("authSwitch").innerHTML = up
      ? 'Already have an account? <button type="button" data-auth-go="in">Sign in</button>'
      : 'New here? <button type="button" data-auth-go="up">Create an account</button>';
    msg.textContent = "";
    msg.className = "auth-msg";
  }
  function open(next) {
    mode = next === "in" ? "in" : "up";
    paint();
    form.reset();
    back.classList.add("on");
    back.setAttribute("aria-hidden", "false");
    back.inert = false;
    document.body.classList.add("auth-open");
    document.documentElement.style.overflow = "hidden";
    setTimeout(function () {
      (mode === "up" ? form.elements.name : form.elements.email).focus();
    }, 40);
  }
  function close() {
    back.classList.remove("on");
    back.setAttribute("aria-hidden", "true");
    back.inert = true;
    document.body.classList.remove("auth-open");
    document.documentElement.style.overflow = "";
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-auth],[data-auth-go]");
    if (!t) return;
    e.preventDefault();
    open(t.getAttribute("data-auth") || t.getAttribute("data-auth-go"));
  });
  document.getElementById("authClose").addEventListener("click", close);
  back.addEventListener("mousedown", function (e) { if (e.target === back) close(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && back.classList.contains("on")) close();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = form.elements.email.value.trim();
    var pass = form.elements.password.value;
    var name = form.elements.name.value.trim();
    if (mode === "up" && !name) { msg.textContent = "Add your name."; msg.className = "auth-msg bad"; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = "Enter a valid email."; msg.className = "auth-msg bad"; return; }
    if (pass.length < 8) { msg.textContent = "Use at least 8 characters."; msg.className = "auth-msg bad"; return; }
    window.location.href = "/dashboard";
  });
  window.FoliosteadAuth = { open: open, close: close };
})();
