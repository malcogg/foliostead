"use client";

import { useEffect } from "react";
import { CREATE_INTENT_KEY, intentKind, newBrochureHref, type CreateIntent } from "@/lib/create-intent";
import { quoteBrochurePack, stepBrochurePack } from "@/lib/brochure-price";

function loadScript(src: string) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement("script");
  script.src = src;
  script.async = false;
  document.body.appendChild(script);
}

export function HomeRuntime() {
  useEffect(() => {
    document.documentElement.classList.add("js");
    loadScript("/assets/flip-links.js");
    loadScript("/assets/guide.js");

    const $ = (selector: string) => document.querySelector(selector);
    const $$ = (selector: string) => [...document.querySelectorAll(selector)];
    const cleanups: Array<() => void> = [];
    const on = (target: EventTarget | null, type: string, handler: EventListener, options?: AddEventListenerOptions) => {
      if (!target) return;
      target.addEventListener(type, handler, options);
      cleanups.push(() => target.removeEventListener(type, handler, options));
    };

    const navBtn = $("#navBtn");
    const navPanel = $("#navPanel");
    on(navBtn, "click", () => {
      const open = !navPanel?.classList.contains("open");
      navPanel?.classList.toggle("open", open);
      navBtn?.setAttribute("aria-expanded", open ? "true" : "false");
    });
    on(navPanel, "click", (event) => {
      if ((event.target as HTMLElement).closest("a,button")) {
        navPanel?.classList.remove("open");
        navBtn?.setAttribute("aria-expanded", "false");
      }
    });

    const pop = document.querySelector(".nav-pop");
    const megaBtn = $("#navMegaBtn");
    let megaTimer = 0;
    const setMega = (open: boolean) => {
      window.clearTimeout(megaTimer);
      pop?.classList.toggle("is-open", open);
      megaBtn?.setAttribute("aria-expanded", open ? "true" : "false");
    };
    const closeMegaSoon = () => {
      window.clearTimeout(megaTimer);
      megaTimer = window.setTimeout(() => setMega(false), 160);
    };
    on(pop, "mouseenter", () => setMega(true));
    on(pop, "mouseleave", closeMegaSoon);
    on(megaBtn, "focus", () => setMega(true));
    on(pop, "focusout", (event) => {
      if (!pop?.contains((event as FocusEvent).relatedTarget as Node)) closeMegaSoon();
    });
    on(megaBtn, "click", (event) => {
      event.stopPropagation();
      if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
      setMega(!pop?.classList.contains("is-open"));
    });
    on(document, "click", (event) => {
      if (!(event.target as HTMLElement).closest(".nav-pop")) setMega(false);
    });
    on(document, "keydown", (event) => {
      if ((event as KeyboardEvent).key === "Escape") {
        setMega(false);
        (megaBtn as HTMLElement | null)?.blur();
      }
    });
    on(pop, "click", (event) => {
      const target = event.target as HTMLElement;
      if (target.closest("a,button") && target !== megaBtn) setMega(false);
    });

    const setDemo = (kind: string, push = false) => {
      $$("[data-demo]").forEach((button) => button.setAttribute("aria-pressed", (button as HTMLElement).dataset.demo === kind ? "true" : "false"));
      $("#demoBuilder")?.classList.toggle("hidden", kind !== "builders");
      $("#demoAgent")?.classList.toggle("hidden", kind !== "agents");
      if (push) history.replaceState(null, "", kind === "agents" ? "#demos-agent" : "#demos");
    };
    $$("[data-demo]").forEach((button) => on(button, "click", () => setDemo((button as HTMLElement).dataset.demo || "builders", true)));
    $$("[data-demo-go]").forEach((link) =>
      on(link, "click", () => setDemo((link as HTMLElement).dataset.demoGo || "builders", true)),
    );

    const drawPages = (kit: string) => {
      $$("[data-kit]").forEach((button) => button.setAttribute("aria-pressed", (button as HTMLElement).dataset.kit === kit ? "true" : "false"));
      const name = kit === "sf" ? "simplify-further" : "harbor-pine";
      const pages = $("#pages");
      if (pages) {
        pages.innerHTML = [1, 2, 3, 4, 5, 6]
          .map(
            (i) =>
              `<a href="/assets/pages/${kit}-p${i}.jpg" target="_blank" rel="noopener" class="block group"><img class="pg w-full transition group-hover:-translate-y-1" src="/assets/pages/${kit}-p${i}.jpg" alt="Page ${i}" loading="lazy"></a>`,
          )
          .join("");
      }
      const openFlip = $("#openFlip") as HTMLAnchorElement | null;
      if (openFlip) {
        openFlip.dataset.flip = kit === "sf" ? "16ft" : "hp";
        openFlip.href = "#";
        delete openFlip.dataset.armed;
      }
      const openPdf = $("#openPdf") as HTMLAnchorElement | null;
      const pdfShop = $("#pdfShop") as HTMLAnchorElement | null;
      if (openPdf) openPdf.href = `/brochure-demo/out/16ft-studio--${name}.pdf`;
      if (pdfShop) pdfShop.href = `/brochure-demo/out/16ft-studio--${name}--print-shop-bleed.pdf`;
      const idleL = $("#idleL") as HTMLImageElement | null;
      const idleR = $("#idleR") as HTMLImageElement | null;
      if (idleL) idleL.src = `/assets/pages/${kit}-p1.jpg`;
      if (idleR) idleR.src = `/assets/pages/${kit}-p2.jpg`;
    };
    $$("#demoBuilder [data-kit]").forEach((button) => on(button, "click", () => drawPages((button as HTMLElement).dataset.kit || "sf")));

    let timers: number[] = [];
    const T = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const CHIPS: [string, string, string][] = [
      ["Model", "16ft Studio", "ok"],
      ["Price", "$23,000", "ok"],
      ["Size", "16 × 8 ft", "ok"],
      ["Weight", "~7,000 lb", "ok"],
      ["Power", "50-amp", "ok"],
      ["Delivery", "$3/mile", "ok"],
      ["NOAH", "not stated → omitted", "warn"],
    ];
    const runDemo = () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
      $("#idle")?.classList.add("hidden");
      $("#demo")?.classList.remove("hidden");
      $("#result")?.classList.add("hidden");
      $$("#demo .step").forEach((step) => {
        step.classList.remove("on", "done");
        const dot = step.querySelector(".dot");
        if (dot) dot.textContent = String(Number((step as HTMLElement).dataset.s) + 1);
      });
      const chips = $("#chips");
      if (chips) chips.innerHTML = CHIPS.map((chip) => `<span class="chip"><span class="${chip[2]}">●</span>${chip[0]}: <b>${chip[1]}</b></span>`).join("");
      const tiles = $("#tiles");
      if (tiles) {
        tiles.innerHTML = "";
        for (let i = 1; i <= 6; i++) {
          const tile = document.createElement("div");
          tile.className = "tile";
          tile.innerHTML = `<img src="/assets/pages/sf-p${i}.jpg" alt="Page ${i}">`;
          tile.style.left = "34.5%";
          tile.style.top = "28%";
          tile.style.transform = `scale(.6) rotate(${i * 7 - 24}deg)`;
          tile.style.width = "31%";
          tiles.appendChild(tile);
        }
      }
      const scan = $("#scan");
      scan?.classList.remove("go");
      const stepOn = (i: number, ms: number) => T(() => $(`.step[data-s="${i}"]`)?.classList.add("on"), ms);
      const stepDone = (i: number, ms: number) =>
        T(() => {
          const step = $(`.step[data-s="${i}"]`);
          step?.classList.remove("on");
          step?.classList.add("done");
          const dot = step?.querySelector(".dot");
          if (dot) dot.textContent = "✓";
        }, ms);
      stepOn(0, 100);
      T(() => {
        void (scan as HTMLElement | null)?.offsetWidth;
        scan?.classList.add("go");
      }, 150);
      stepDone(0, 1500);
      stepOn(1, 1500);
      $$("#chips .chip").forEach((chip, i) => T(() => chip.classList.add("show"), 1650 + i * 170));
      stepDone(1, 1700 + CHIPS.length * 170);
      const t2 = 1900 + CHIPS.length * 170;
      stepOn(2, t2);
      [...(tiles?.children ?? [])].forEach((tile, i) =>
        T(() => {
          (tile as HTMLElement).style.opacity = "1";
          (tile as HTMLElement).style.transform = `scale(.82) rotate(${i * 4 - 10}deg)`;
        }, t2 + i * 120),
      );
      stepDone(2, t2 + 1100);
      stepOn(3, t2 + 1100);
      const pos = [
        [3, 4],
        [34.5, 4],
        [66, 4],
        [3, 52],
        [34.5, 52],
        [66, 52],
      ];
      [...(tiles?.children ?? [])].forEach((tile, i) =>
        T(() => {
          (tile as HTMLElement).style.left = `${pos[i][0]}%`;
          (tile as HTMLElement).style.top = `${pos[i][1]}%`;
          (tile as HTMLElement).style.transform = "none";
        }, t2 + 1250 + i * 110),
      );
      stepDone(3, t2 + 2200);
      stepOn(4, t2 + 2200);
      stepDone(4, t2 + 3300);
      T(() => $("#result")?.classList.remove("hidden"), t2 + 3300);
    };
    on($("#genBtn"), "click", runDemo);
    on($("#replay"), "click", runDemo);
    drawPages("sf");

    const BOOKS = {
      a1a: {
        title: "1660 S Highway A1A #122 · Matthew Pfohl",
        pages: 14,
        dir: "/brochure-demo/out/web/a1a-122/",
        pdf: "/brochure-demo/out/a1a-122.pdf",
        kind: "a1a3d",
        note: "Actual pages from the finished brochure (14 × 8.5″×11″). Listed by Matthew Pfohl, Active Life Properties, LLC. Photos supplied for this sample.",
      },
      lake: {
        title: "220 Lake Shore DR #1008 · Matthew Pfohl",
        pages: 15,
        dir: "/brochure-demo/out/web/lake-shore-1008/",
        pdf: "/brochure-demo/out/lake-shore-1008.pdf",
        kind: "ls3d",
        note: "Actual pages from the finished brochure (15 × 8.5″×11″). Listed by Matthew Pfohl, Active Life Properties, LLC. Photos supplied for this sample.",
      },
    } as const;
    const drawAgent = (id: string) => {
      const book = BOOKS[id as keyof typeof BOOKS] ?? BOOKS.a1a;
      $$("#demoAgent [data-book]").forEach((button) => button.setAttribute("aria-pressed", (button as HTMLElement).dataset.book === id ? "true" : "false"));
      const title = $("#agTitle");
      if (title) title.textContent = book.title;
      const pages = $("#agPages");
      if (pages) {
        pages.innerHTML = Array.from({ length: book.pages }, (_, i) => i + 1)
          .map(
            (n) =>
              `<a href="${book.dir}p${n}.jpg" target="_blank" rel="noopener" class="block group"><img class="pg w-full transition group-hover:-translate-y-1" src="${book.dir}p${n}.jpg" alt="Page ${n}" loading="lazy"></a>`,
          )
          .join("");
      }
      const idleL = $("#agIdleL") as HTMLImageElement | null;
      const idleR = $("#agIdleR") as HTMLImageElement | null;
      if (idleL) {
        idleL.src = `${book.dir}p1.jpg`;
        idleL.alt = `Brochure cover: ${book.title.split(" · ")[0]}`;
      }
      if (idleR) idleR.src = `${book.dir}p2.jpg`;
      const note = $("#agNote");
      if (note) note.textContent = book.note;
      const open = $("#agOpen") as HTMLAnchorElement | null;
      if (open) {
        open.dataset.flip = book.kind;
        open.href = "#";
        delete open.dataset.armed;
      }
      const pdf = $("#agPdf") as HTMLAnchorElement | null;
      if (pdf) pdf.href = book.pdf;
    };
    $$("#demoAgent [data-book]").forEach((button) => on(button, "click", () => drawAgent((button as HTMLElement).dataset.book || "a1a")));
    drawAgent("a1a");

    let pqN = 1;
    let pqEditing = false;
    const paintPrice = () => {
      const input = $("#pqQty") as HTMLInputElement | null;
      if (!input) return;
      const quote = quoteBrochurePack(pqN);
      const typed = parseInt(String(input.value).replace(/\D/g, ""), 10);
      const snapped = pqEditing && Number.isFinite(typed) && typed !== quote.n;
      if (!pqEditing) input.value = String(quote.n);
      const desc = $("#pqDesc");
      const pay = $("#pqPay");
      const total = $("#pqTotal");
      if (desc) desc.textContent = `${quote.qtyLabel} · ${quote.eachLabel} each`;
      if (pay) pay.textContent = quote.payLabel;
      if (total) total.textContent = quote.payLabel;
      const coverRow = $("#pqCoverRow") as HTMLElement | null;
      if (coverRow) coverRow.hidden = !snapped;
      const cover = $("#pqCover");
      if (snapped && cover) cover.textContent = quote.cover;
      const saveRow = $("#pqSaveRow") as HTMLElement | null;
      if (saveRow) saveRow.hidden = !(quote.save > 0);
      const save = $("#pqSave");
      if (quote.save > 0 && save) save.textContent = quote.saveLabel;
      const minus = $("#pqMinus") as HTMLButtonElement | null;
      const plus = $("#pqPlus") as HTMLButtonElement | null;
      if (minus) minus.disabled = quote.n <= 1;
      if (plus) plus.disabled = quote.atMax;
    };
    const readQty = () => {
      const input = $("#pqQty") as HTMLInputElement | null;
      const raw = String(input?.value ?? "").replace(/\D/g, "");
      return raw === "" ? pqN : parseInt(raw, 10);
    };
    on($("#pqMinus"), "click", () => {
      pqN = stepBrochurePack(readQty(), -1);
      paintPrice();
    });
    on($("#pqPlus"), "click", () => {
      pqN = stepBrochurePack(readQty(), 1);
      paintPrice();
    });
    on($("#pqQty"), "focus", () => {
      pqEditing = true;
    });
    on($("#pqQty"), "input", () => {
      const input = $("#pqQty") as HTMLInputElement | null;
      if (!input) return;
      const raw = String(input.value).replace(/\D/g, "");
      input.value = raw;
      if (raw === "") return;
      pqN = parseInt(raw, 10);
      paintPrice();
    });
    on($("#pqQty"), "blur", () => {
      pqEditing = false;
      pqN = quoteBrochurePack(readQty()).n;
      paintPrice();
    });
    on($("#pqQty"), "keydown", (event) => {
      if ((event as KeyboardEvent).key === "Enter") ($("#pqQty") as HTMLInputElement | null)?.blur();
    });
    paintPrice();

    const waitlist = $("#wl") as HTMLFormElement | null;
    on(waitlist, "submit", (event) => {
      event.preventDefault();
      void (async () => {
        const email = (($("#wlEmail") as HTMLInputElement | null)?.value ?? "").trim();
        const err = $("#wlErr");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          err?.classList.remove("hidden");
          ($("#wlEmail") as HTMLInputElement | null)?.focus();
          return;
        }
        err?.classList.add("hidden");
        const btn = waitlist?.querySelector("button[type=submit]") as HTMLButtonElement | null;
        if (btn) btn.disabled = true;
        let data: { ok?: boolean; error?: string } = { ok: false, error: "not_connected" };
        try {
          const response = await fetch("/api/site-leads", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              kind: "waitlist",
              email,
              role: ($("#wlRole") as HTMLSelectElement | null)?.value,
              sourcePath: location.pathname,
              company: (waitlist?.querySelector("input[name=company]") as HTMLInputElement | null)?.value ?? "",
            }),
          });
          data = (await response.json()) as { ok?: boolean; error?: string };
        } catch {
          data = { ok: false, error: "not_connected" };
        }
        if (btn) btn.disabled = false;
        if (!data.ok) {
          if (err) {
            err.textContent = data.error === "rate_limit" ? "Too many requests from this network. Try again in an hour." : "Nothing was stored. Try again in a bit.";
            err.classList.remove("hidden");
          }
          return;
        }
        waitlist?.classList.add("hidden");
        waitlist?.setAttribute("aria-hidden", "true");
        $("#wlThanks")?.classList.remove("hidden");
      })();
    });

    const heroForm = $("#heroCreate") as HTMLFormElement | null;
    const heroInput = $("#heroInput") as HTMLInputElement | null;
    const heroFiles = $("#heroFiles") as HTMLInputElement | null;
    let picked: File[] = [];
    const saveIntent = () => {
      const text = (heroInput?.value ?? "").trim();
      const names = picked.map((file) => file.name).slice(0, 24);
      if (!text && !names.length) {
        sessionStorage.removeItem(CREATE_INTENT_KEY);
        return null;
      }
      const intent: CreateIntent = {
        text,
        kind: intentKind(text, names.length),
        fileNames: names,
        sections: { nearby: true, specs: true, floorPlan: false, walk: true },
      };
      sessionStorage.setItem(CREATE_INTENT_KEY, JSON.stringify(intent));
      return intent;
    };
    on($("#heroPlus"), "click", () => heroFiles?.click());
    on(heroFiles, "change", () => {
      picked = [...(heroFiles?.files ?? [])];
      saveIntent();
    });
    on(heroForm, "dragover", (event) => event.preventDefault());
    on(heroForm, "drop", (event) => {
      event.preventDefault();
      picked = [...((event as DragEvent).dataTransfer?.files ?? [])];
      saveIntent();
    });
    on(heroForm, "submit", (event) => {
      event.preventDefault();
      const intent = saveIntent();
      const href = newBrochureHref(intent);
      void fetch("/api/session", { credentials: "same-origin" })
        .then((response) => response.json())
        .then((data: { signedIn?: boolean }) => {
          location.href = data?.signedIn ? href : `/sign-up?redirect_url=${encodeURIComponent(href)}`;
        })
        .catch(() => {
          location.href = `/sign-up?redirect_url=${encodeURIComponent(href)}`;
        });
    });

    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const shot = !!new URLSearchParams(location.search).get("shot");
    const staticMode = reduced || shot;
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
    const ease = (t: number) => 1 - (1 - t) ** 3;
    if (shot) $$("img[loading=lazy]").forEach((img) => ((img as HTMLImageElement).loading = "eager"));
    $$("[data-stagger]").forEach((group) => [...group.querySelectorAll(".rv")].forEach((el, i) => (el as HTMLElement).style.setProperty("--d", `${i * 80}ms`)));
    $$("#mGrid .m-tile").forEach((tile, i) => (tile as HTMLElement).style.setProperty("--d", `${(i % 3) * 90}ms`));
    $$(".m-stripe>div").forEach((el, i) => (el as HTMLElement).style.setProperty("--d", `${i * 90}ms`));
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            reveal.unobserve(entry.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    $$(".rv").forEach((el) => (shot ? el.classList.add("in") : reveal.observe(el)));
    $$(".hl").forEach((el) => {
      if (shot) el.classList.add("in");
    });

    const tick = (el: HTMLElement) => {
      const to = Number(el.dataset.count);
      const pre = el.dataset.prefix || "";
      const suf = el.dataset.suffix || "";
      if (staticMode) {
        el.textContent = `${pre}${to}${suf}`;
        return;
      }
      const t0 = performance.now();
      const dur = 1300;
      const frame = (now: number) => {
        const p = clamp((now - t0) / dur, 0, 1);
        el.textContent = `${pre}${Math.round(to * ease(p))}${suf}`;
        if (p < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    const counters = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            tick(entry.target as HTMLElement);
            counters.unobserve(entry.target);
          }
        }),
      { threshold: 0.6 },
    );
    $$("[data-count]:not([data-tickon])").forEach((el) => {
      if (!staticMode) counters.observe(el);
    });

    const twStart = (id: string, words: string[], delay: number) => {
      const el = $(id);
      if (!el) return;
      el.textContent = words[0];
      if (staticMode) return;
      const caret = el.nextElementSibling?.classList.contains("tw-caret") ? el.nextElementSibling : null;
      const hold = document.createElement("span");
      hold.className = "tw-hold";
      const sizer = document.createElement("span");
      sizer.className = "tw-sizer";
      sizer.setAttribute("aria-hidden", "true");
      const row = document.createElement("span");
      row.className = "tw-row";
      el.before(hold);
      hold.append(sizer, row);
      row.append(el);
      if (caret) row.append(caret);
      const fit = () => {
        const probe = document.createElement("span");
        probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;pointer-events:none";
        probe.style.font = getComputedStyle(el).font;
        hold.appendChild(probe);
        let best = words[0];
        let max = 0;
        words.forEach((word) => {
          probe.textContent = word;
          const width = probe.getBoundingClientRect().width;
          if (width > max) {
            max = width;
            best = word;
          }
        });
        probe.remove();
        sizer.textContent = best;
      };
      fit();
      void document.fonts?.ready.then(fit);
      const timing = { type: 70, del: 36, hold: 1700, gap: 380 };
      let timer = 0;
      let w = 0;
      let i = words[0].length;
      let dir = -1;
      let dead = false;
      let armed = false;
      const step = () => {
        if (dead) return;
        const word = words[w];
        if (dir > 0) {
          i += 1;
          el.textContent = word.slice(0, i);
          timer = window.setTimeout(step, i >= word.length ? ((dir = -1), timing.hold) : timing.type + Math.random() * 45);
          return;
        }
        i -= 1;
        if (i <= 0) {
          dir = 1;
          w = (w + 1) % words.length;
          el.textContent = "";
          timer = window.setTimeout(step, timing.gap);
          return;
        }
        el.textContent = word.slice(0, i);
        timer = window.setTimeout(step, timing.del);
      };
      const stop = () => {
        if (dead) return;
        dead = true;
        window.clearTimeout(timer);
        el.textContent = words[0];
        hold.classList.add("is-off");
      };
      const io = new IntersectionObserver(
        (entries) => {
          const box = entries[0].boundingClientRect;
          if (box.bottom <= 0) {
            stop();
            io.disconnect();
            return;
          }
          if (entries[0].isIntersecting && !armed) {
            armed = true;
            timer = window.setTimeout(step, delay);
          }
        },
        { threshold: 0 },
      );
      io.observe(hold);
      cleanups.push(() => {
        stop();
        io.disconnect();
      });
    };
    twStart("#twHero", ["brochure", "3D tour", "lead", "showing"], 4200);
    twStart("#twFeat", ["showing", "lead", "brochure", "follow-up"], 2600);
    twStart("#twCta", ["listing", "open house", "showing"], 2000);

    const navEl = $("#mNav");
    const parEls = $$("[data-par]");
    const pimgs = $$("[data-pimg]");
    const tourWrap = $("#tourWrap");
    const tourWin = $("#tourWin") as HTMLElement | null;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const y = scrollY;
      const vh = innerHeight;
      navEl?.classList.toggle("scrolled", y > 24);
      const max = document.documentElement.scrollHeight - vh;
      (navEl as HTMLElement | null)?.style.setProperty("--sp", max > 0 ? (y / max).toFixed(4) : "0");
      if (!staticMode) {
        parEls.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.bottom < -200 || rect.top > vh + 200) return;
          const d = rect.top + rect.height / 2 - vh / 2;
          (el as HTMLElement).style.setProperty("--py", `${(-d * parseFloat((el as HTMLElement).dataset.par || "0")).toFixed(1)}px`);
        });
        pimgs.forEach((el) => {
          const rect = el.parentElement?.getBoundingClientRect();
          if (!rect || rect.bottom < -100 || rect.top > vh + 100) return;
          const d = rect.top + rect.height / 2 - vh / 2;
          (el as HTMLElement).style.setProperty("--py", `${clamp(-d * parseFloat((el as HTMLElement).dataset.pimg || "0"), -24, 24).toFixed(1)}px`);
        });
        if (tourWrap && tourWin) {
          const rect = tourWrap.getBoundingClientRect();
          const p = ease(clamp((vh * 0.96 - rect.top) / (vh * 0.62), 0, 1));
          tourWin.style.setProperty("--rx", `${(16 * (1 - p)).toFixed(2)}deg`);
          tourWin.style.setProperty("--sc", (0.9 + 0.1 * p).toFixed(4));
          tourWin.style.setProperty("--ty", `${(46 * (1 - p)).toFixed(1)}px`);
        }
      }
    };
    const req = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    on(window, "scroll", req, { passive: true });
    on(window, "resize", req);
    frame();

    const TABS = ["create", "brochure", "tour3d", "leads", "showings", "follow"];
    const META: Record<string, { url: string; nav: string; a: string; b: string; chip: string; b1: string; b2: string; soon?: boolean }> = {
      create: { url: "foliostead.app/listings/a1a", nav: "listings", a: "Listings", b: "1660 S Highway A1A #122", chip: "Draft", b1: "Preview", b2: "Generate" },
      brochure: { url: "foliostead.app/brochures/a1a", nav: "brochures", a: "Brochures", b: "1660 S Highway A1A #122 · Active Life Properties", chip: "Published", b1: "Download PDF", b2: "Share" },
      tour3d: { url: "foliostead.app/brochures/a1a/360", nav: "brochures", a: "Brochures", b: "1660 S Highway A1A #122 · 360° view", chip: "360° live", b1: "Add Matterport", b2: "Publish" },
      leads: { url: "foliostead.app/leads?listing=a1a", nav: "leads", a: "Leads", b: "1660 S Highway A1A #122", chip: "3 new", b1: "Export CSV", b2: "Add lead" },
      showings: { url: "foliostead.app/showings/new", nav: "showings", a: "Showings", b: "New showing", chip: "Scheduling", b1: "Calendar", b2: "Confirm" },
      follow: { url: "foliostead.app/automations/a1a", nav: "auto", a: "Automations", b: "A1A follow-up series", chip: "Coming soon", b1: "Preview", b2: "Turn on", soon: true },
    };
    let cur = 0;
    let prog = 0;
    let paused = false;
    let inView = false;
    let spreadT = 0;
    const tabs = $$("#tourTabs .m-tab");
    const panes = $$("#tourPanes .m-pane");
    const swapText = (el: Element | null, txt: string) => {
      if (!el || el.textContent === txt) return;
      if (staticMode) {
        el.textContent = txt;
        return;
      }
      (el as HTMLElement).style.opacity = "0";
      window.setTimeout(() => {
        el.textContent = txt;
        (el as HTMLElement).style.opacity = "1";
      }, 160);
    };
    const setTourLinks = (open: boolean) => {
      const win = $("#tourWin");
      const btn = $("#tourLinks");
      const sheet = $("#tourSheet");
      win?.classList.toggle("links-open", open);
      btn?.setAttribute("aria-expanded", open ? "true" : "false");
      if (sheet) {
        (sheet as HTMLElement & { inert: boolean }).inert = !open;
        sheet.setAttribute("aria-hidden", open ? "false" : "true");
      }
    };
    const setTab = (index: number, user = false) => {
      cur = (index + TABS.length) % TABS.length;
      prog = 0;
      spreadT = 0;
      const id = TABS[cur];
      const meta = META[id];
      if (id !== "brochure") setTourLinks(false);
      tabs.forEach((tab, k) => {
        tab.setAttribute("aria-selected", k === cur ? "true" : "false");
        tab.querySelector(".bar i")?.setAttribute("style", `--p:0`);
        (tab as HTMLElement).tabIndex = k === cur ? 0 : -1;
      });
      panes.forEach((pane, k) => {
        pane.classList.toggle("on", k === cur);
        pane.classList.toggle("out", k < cur && k !== cur);
      });
      swapText($("#tourUrl"), meta.url);
      swapText($("#crumbA"), meta.a);
      swapText($("#crumbB"), meta.b);
      swapText($("#tourB1"), meta.b1);
      swapText($("#tourB2"), meta.b2);
      const chip = $("#tourChip");
      chip?.classList.toggle("soon", !!meta.soon);
      swapText(chip?.querySelector("span") ?? null, meta.chip);
      $$(".m-nav-i").forEach((item) => item.classList.toggle("on", (item as HTMLElement).dataset.n === meta.nav));
      if (id === "leads") {
        $$('[data-tickon="leads"]').forEach((el) => {
          el.textContent = "0";
          window.setTimeout(() => tick(el as HTMLElement), 350);
        });
      }
      if (user && innerWidth < 900) tabs[cur]?.scrollIntoView({ inline: "center", block: "nearest", behavior: staticMode ? "auto" : "smooth" });
    };
    tabs.forEach((tab, i) => on(tab, "click", () => setTab(i, true)));
    on($("#tourTabs"), "keydown", (event) => {
      const key = (event as KeyboardEvent).key;
      if (key === "ArrowRight") {
        setTab(cur + 1, true);
        (tabs[cur] as HTMLElement | undefined)?.focus();
        event.preventDefault();
      }
      if (key === "ArrowLeft") {
        setTab(cur - 1, true);
        (tabs[cur] as HTMLElement | undefined)?.focus();
        event.preventDefault();
      }
    });
    ["mouseenter", "focusin", "touchstart"].forEach((type) => {
      on($("#tourWin"), type, () => {
        paused = true;
      }, { passive: true });
      on($("#tourTabs"), type, () => {
        paused = true;
      }, { passive: true });
    });
    ["mouseleave", "focusout"].forEach((type) => {
      on($("#tourWin"), type, () => {
        paused = false;
      });
      on($("#tourTabs"), type, () => {
        paused = false;
      });
    });
    if (tourWrap) {
      const view = new IntersectionObserver((entries) => entries.forEach((entry) => {
        inView = entry.isIntersecting;
      }), { threshold: 0.35 });
      view.observe(tourWrap);
      cleanups.push(() => view.disconnect());
    }
    let last = performance.now();
    let tourRaf = 0;
    const loop = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      if (!staticMode && inView && !paused && !document.hidden) {
        prog += dt / 6500;
        tabs[cur]?.querySelector(".bar i")?.setAttribute("style", `--p:${Math.min(prog, 1).toFixed(3)}`);
        if (TABS[cur] === "brochure") {
          spreadT += dt;
          if (spreadT > 2300) {
            spreadT = 0;
            spread(1);
          }
        }
        if (prog >= 1) setTab(cur + 1);
      }
      tourRaf = requestAnimationFrame(loop);
    };
    tourRaf = requestAnimationFrame(loop);
    cleanups.push(() => cancelAnimationFrame(tourRaf));

    const thumbs = $("#thumbs");
    if (thumbs) thumbs.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<img src="/brochure-demo/out/web/a1a-122/p${n}.jpg" alt="Brochure page ${n}" loading="lazy">`).join("");
    on($("#goGen"), "click", () => {
      const button = $("#goGen");
      const label = button?.querySelector("span");
      button?.classList.add("busy");
      if (label) label.textContent = "Generating…";
      window.setTimeout(() => {
        if (label) label.textContent = "Generate brochure";
        button?.classList.remove("busy");
        setTab(1, true);
      }, staticMode ? 200 : 1100);
    });

    const SP = [
      [2, 3],
      [4, 5],
      [6, 7],
    ];
    let spI = 0;
    function spread(dir: number) {
      spI = (spI + dir + SP.length) % SP.length;
      const pane = $("#spread");
      const set = () => {
        const left = $("#spL") as HTMLImageElement | null;
        const right = $("#spR") as HTMLImageElement | null;
        if (left) {
          left.src = `/brochure-demo/out/web/a1a-122/p${SP[spI][0]}.jpg`;
          left.alt = `Brochure page ${SP[spI][0]}`;
        }
        if (right) {
          right.src = `/brochure-demo/out/web/a1a-122/p${SP[spI][1]}.jpg`;
          right.alt = `Brochure page ${SP[spI][1]}`;
        }
        const label = $("#spLbl");
        if (label) label.textContent = `${SP[spI][0]}–${SP[spI][1]} / 14`;
      };
      if (staticMode) {
        set();
        return;
      }
      pane?.classList.remove("flip");
      void (pane as HTMLElement | null)?.offsetWidth;
      pane?.classList.add("flip");
      window.setTimeout(set, 330);
    }
    (
      [
        ["spPrev", -1],
        ["spNext", 1],
      ] as const
    ).forEach(([id, dir]) => {
      const button = $(`#${id}`);
      on(button, "click", () => {
        spread(dir);
        spreadT = 0;
      });
      on(button, "keydown", (event) => {
        const key = (event as KeyboardEvent).key;
        if (key === "Enter" || key === " ") {
          event.preventDefault();
          spread(dir);
          spreadT = 0;
        }
      });
    });

    const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const SHOW_TIMES = ["8:00 AM", "10:00 AM", "12:00 PM", "2:00 PM", "5:00 PM"];
    let sd = "Sat";
    let st = "10:00 AM";
    const HEAT = [
      [0, 0, 1, 0, 1, 2, 1],
      [1, 1, 1, 1, 1, 3, 2],
      [0, 1, 0, 1, 1, 2, 1],
      [0, 0, 0, 0, 1, 1, 0],
      [0, 0, 0, 0, 0, 1, 0],
    ];
    const heat = $("#heat");
    if (heat) heat.innerHTML = HEAT.map((row) => row.map((value) => `<i class="${["", "m", "h", "x"][value]}"></i>`).join("")).join("") + "MTWTFSS".split("").map((letter) => `<em>${letter}</em>`).join("");
    const schDraw = () => {
      const days = $("#days");
      const times = $("#times");
      if (days) days.innerHTML = DAYS.map((day) => `<button type="button" class="${day === sd ? "on" : ""}" data-d="${day}">${day}</button>`).join("");
      if (times) times.innerHTML = SHOW_TIMES.map((time) => `<button type="button" class="${time === st ? "on" : ""}" data-t="${time}">${time}</button>`).join("");
      const sum = $("#sum");
      sum?.classList.remove("ok");
      if (sum) sum.textContent = `${sd}, ${st}`;
      const ok = $("#schOk");
      if (ok) ok.textContent = "Confirm";
    };
    schDraw();
    on($("#days"), "click", (event) => {
      const button = (event.target as HTMLElement).closest("button");
      if (!button) return;
      sd = button.dataset.d || sd;
      schDraw();
    });
    on($("#times"), "click", (event) => {
      const button = (event.target as HTMLElement).closest("button");
      if (!button) return;
      st = button.dataset.t || st;
      schDraw();
    });
    on($("#schCancel"), "click", () => {
      sd = "Sat";
      st = "10:00 AM";
      schDraw();
    });
    on($("#schOk"), "click", () => {
      const sum = $("#sum");
      sum?.classList.add("ok");
      if (sum) sum.textContent = `Confirmed · ${sd}, ${st} (demo)`;
      const ok = $("#schOk");
      if (ok) ok.textContent = "Confirmed ✓";
    });

    const swatches = ["#2F5D50", "#B08D4C", "#FF5A1F", "#1F4FD8", "#9C2F45"];
    const swatchRow = $("#swatchRow");
    if (swatchRow) {
      swatchRow.innerHTML = swatches
        .map((color, i) => `<button type="button" style="background:${color}" aria-label="Accent ${color}" aria-pressed="${i === 0}" data-c="${color}"></button>`)
        .join("");
    }
    on(swatchRow, "click", (event) => {
      const button = (event.target as HTMLElement).closest("button");
      if (!button) return;
      $$("#swatchRow button").forEach((item) => item.setAttribute("aria-pressed", item === button ? "true" : "false"));
      ($("#brandTile") as HTMLElement | null)?.style.setProperty("--bk", button.dataset.c || "");
    });

    on($("#tourLinks"), "click", () => setTourLinks(!$("#tourWin")?.classList.contains("links-open")));
    on($("#tourWin"), "click", (event) => {
      if ((event.target as HTMLElement).closest("[data-close-links]")) setTourLinks(false);
    });
    on($("#tourCopy"), "click", () => {
      const link = $("#tourFlip") as HTMLAnchorElement | null;
      const finish = () => {
        const path = link?.getAttribute("href") || "";
        if (path.indexOf("/b/") !== 0) return;
        const full = `https://www.foliostead.app${path}`;
        const slug = path.split("/").pop() || "";
        const share = $("#tourShare");
        if (share) share.textContent = `foliostead.app/b/${slug.slice(0, 10)}…`;
        void navigator.clipboard?.writeText(full);
      };
      if (link?.dataset.armed === "ready") {
        finish();
        return;
      }
      link?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    });
    const goDash = (hash?: string) => {
      location.href = `/dashboard${hash ? `#${hash}` : ""}`;
    };
    $$("#tourWin .m-nav-i").forEach((item) => on(item, "click", () => goDash((item as HTMLElement).dataset.n)));
    $$("#tourWin .m-li").forEach((item) => on(item, "click", () => goDash("listings")));
    on($("#thumbs"), "click", (event) => {
      if ((event.target as HTMLElement).tagName === "IMG") goDash("listings");
    });

    const hash = location.hash;
    const query = new URLSearchParams(location.search);
    if (hash === "#agent" || hash === "#demos-agent" || query.get("tab") === "agent" || query.get("demo") === "agents") setDemo("agents");
    setTab(0);

    return () => {
      cleanups.forEach((fn) => fn());
      reveal.disconnect();
      counters.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  return null;
}
