import type { Listing } from "./listing";

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = ""): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  return el;
};

const svg = (paths: string, extra = "") => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  node.setAttribute("width", "18");
  node.setAttribute("height", "18");
  node.setAttribute("viewBox", "0 0 24 24");
  node.setAttribute("fill", "none");
  node.setAttribute("stroke", "currentColor");
  node.setAttribute("stroke-width", "2");
  if (extra) node.setAttribute("stroke-linejoin", extra);
  node.innerHTML = paths;
  return node;
};

export interface UI {
  root: HTMLElement;
  canvasHost: HTMLElement;
  fade: HTMLElement;
  setProgress(p: number, label: string): void;
  hideLoader(): void;
  setStop(i: number, label: string, caption: string, total: number, show: boolean): void;
  setTextVisible(v: boolean): void;
  setMode(mode: "walk" | "dollhouse"): void;
  setGyro(state: "off" | "on" | "hidden"): void;
  setLowPower(v: boolean): void;
  showHint(text: string, ms?: number): void;
  openSheet(open: boolean): void;
  pins: HTMLButtonElement[];
  you: HTMLElement;
  joystick: { base: HTMLElement; knob: HTMLElement };
  on: {
    prev?: () => void;
    next?: () => void;
    dot?: (i: number) => void;
    toggleMode?: () => void;
    gyro?: () => void;
    lowPower?: (v: boolean) => void;
    pin?: (i: number) => void;
  };
}

function brandPill(name: string) {
  const pill = h("div", "pill brand");
  const logo = h("span", "logo");
  logo.append(h("i"));
  pill.append(logo, document.createTextNode(name));
  return pill;
}

function cubeIcon() {
  return svg('<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>', "round");
}

function walkIcon() {
  const node = svg(
    '<circle cx="13" cy="4" r="2"/><path d="M9 21l2-6 3 3v3M7 12l3-4 4 1 2 4M10 8l1 7"/>',
    "round",
  );
  node.setAttribute("stroke-linecap", "round");
  return node;
}

export function buildUI(root: HTMLElement, listing: Listing, touch: boolean): UI {
  root.replaceChildren();
  const canvasHost = h("div", "stage");
  const shade = h("div", "shade");
  const fade = h("div", "fade");
  root.append(canvasHost, shade, fade);

  const layer = h("div", "layer");
  root.append(layer);

  const top = h("div", "top");
  const brand = h("div", "brand-wrap");
  brand.append(brandPill(listing.brand));
  if (listing.sampleNotice) {
    const notice = h("div", "notice");
    notice.textContent = listing.sampleNotice;
    brand.append(notice);
  }
  if (listing.rooms && listing.rooms.length > 1) {
    const nav = h("nav", "rooms");
    nav.setAttribute("aria-label", "Rooms");
    listing.rooms.forEach((room) => {
      const link = h("a", "room-pill" + (room.id === listing.roomId ? " on" : ""));
      link.textContent = room.label;
      const url = new URL(location.href);
      url.searchParams.set("room", room.id);
      link.href = url.pathname + url.search;
      if (room.id === listing.roomId) link.setAttribute("aria-current", "page");
      nav.append(link);
    });
    brand.append(nav);
    root.classList.add("has-rooms");
  }
  const right = h("div", "top-right");
  const gyroBtn = h("button", "pill small gyro");
  gyroBtn.textContent = "Tilt";
  gyroBtn.setAttribute("aria-pressed", "false");
  const modeBtn = h("button", "pill mode");
  const modeIco = h("span", "ico");
  modeIco.append(cubeIcon());
  const modeLbl = h("span", "lbl");
  modeLbl.textContent = "Dollhouse";
  modeBtn.append(modeIco, modeLbl);
  right.append(gyroBtn, modeBtn);
  top.append(brand, right);
  layer.append(top);

  const text = h("div", "stoptext");
  const counter = h("div", "counter");
  const heading = h("h1");
  const sub = h("p", "sub");
  text.append(counter, heading, sub);
  layer.append(text);

  const hint = h("div", "pill hint");
  layer.append(hint);

  const joy = h("div", "joy");
  const knob = h("div", "knob");
  joy.append(knob);
  joy.setAttribute("aria-hidden", "true");
  if (touch) layer.append(joy);

  const bar = h("div", "pill bar");
  const prev = h("button", "arrow");
  prev.textContent = "‹";
  prev.setAttribute("aria-label", "Previous stop");
  const next = h("button", "arrow");
  next.textContent = "›";
  next.setAttribute("aria-label", "Next stop");
  const dots = h("div", "dots");
  listing.stops.forEach((stop, i) => {
    const dot = h("button", "dot");
    dot.setAttribute("aria-label", stop.label);
    dot.title = stop.label;
    dot.onclick = () => ui.on.dot?.(i);
    dots.append(dot);
  });
  const stopName = h("span", "stopname");
  const detailsBtn = h("button", "details-btn");
  detailsBtn.textContent = "Details";
  const mid = h("div", "mid");
  mid.append(dots, stopName);
  bar.append(prev, mid, detailsBtn, next);
  layer.append(bar);

  const pinLayer = h("div", "pins");
  const pins = listing.stops.map((stop, i) => {
    const button = h("button", "pin");
    const pinDot = h("span", "pin-dot");
    const pinLabel = h("span", "pin-label");
    pinLabel.textContent = stop.label;
    button.append(pinDot, pinLabel);
    button.onclick = (event) => {
      event.stopPropagation();
      ui.on.pin?.(i);
    };
    pinLayer.append(button);
    return button;
  });
  const you = h("div", "you");
  you.append(h("span"));
  pinLayer.append(you);
  layer.append(pinLayer);

  const sheet = h("div", "sheet");
  const details = listing.details;
  const credit = listing.scene.credit;
  const grab = h("div", "grab");
  const close = h("button", "close");
  close.setAttribute("aria-label", "Close details");
  close.textContent = "×";
  const title = h("h2");
  title.textContent = details.title;
  const addr = h("div", "addr");
  addr.textContent = details.address;
  const desc = h("p", "desc");
  desc.textContent = details.description;
  const chips = h("div", "chips");
  details.chips.forEach(([key, value]) => {
    const chip = h("div", "chip");
    const chipKey = h("span");
    chipKey.textContent = key;
    const chipVal = h("b");
    chipVal.textContent = value;
    chip.append(chipKey, chipVal);
    chips.append(chip);
  });
  sheet.append(grab, close, title, addr, desc, chips);
  if (details.footnote) {
    const foot = h("p", "foot");
    foot.textContent = details.footnote;
    sheet.append(foot);
  }
  const lp = h("label", "lp");
  const lpBox = h("input", "lp-box");
  lpBox.type = "checkbox";
  const lpText = h("span");
  lpText.append(document.createTextNode("Low-power mode "));
  const lpEm = h("em");
  lpEm.textContent = "fewer splats, lower resolution";
  lpText.append(lpEm);
  lp.append(lpBox, lpText);
  sheet.append(lp);
  if (credit?.ai) {
    const creditEl = h("p", "credit");
    if (listing.sampleNotice) {
      const strong = h("b");
      strong.textContent = `${listing.sampleNotice}. `;
      creditEl.append(strong);
    }
    creditEl.append(document.createTextNode("3D generated with "));
    const provider = h("a");
    provider.href = credit.ai.providerUrl;
    provider.target = "_blank";
    provider.rel = "noopener";
    provider.textContent = credit.ai.provider;
    creditEl.append(provider, document.createTextNode(` from the listing photos. ${credit.ai.photoCredit} Anything the photos do not show, such as the area behind the camera, is imagined by the model and may differ from the real home.`));
    sheet.append(creditEl);
  }
  layer.append(sheet);
  lpBox.onchange = () => ui.on.lowPower?.(lpBox.checked);

  const loader = h("div", "loader");
  const loaderCard = h("div", "loader-card");
  const loaderTitle = h("h1");
  loaderTitle.textContent = details.title;
  const lsub = h("div", "lsub");
  lsub.textContent = "Loading 3D walkthrough";
  const track = h("div", "bar-track");
  const fill = h("div", "bar-fill");
  track.append(fill);
  const pct = h("div", "lpct");
  pct.textContent = "0%";
  loaderCard.append(brandPill(listing.brand), loaderTitle, lsub, track, pct);
  loader.append(loaderCard);
  root.append(loader);

  let hintTimer = 0;
  const ui: UI = {
    root,
    canvasHost,
    fade,
    pins,
    you,
    joystick: { base: joy, knob },
    on: {},
    setProgress(p, label) {
      fill.style.width = `${Math.round(p * 100)}%`;
      pct.textContent = `${Math.round(p * 100)}%`;
      lsub.textContent = label;
    },
    hideLoader() {
      loader.classList.add("gone");
      window.setTimeout(() => loader.remove(), 700);
    },
    setStop(i, label, caption, total, show) {
      [...dots.children].forEach((child, k) => child.classList.toggle("on", k === i));
      counter.textContent = i >= 0 ? `${String(i + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}` : "";
      heading.textContent = label;
      sub.textContent = caption;
      stopName.textContent = i >= 0 ? listing.stops[i].label : "Free walk";
      prev.classList.toggle("dim", i <= 0);
      next.classList.toggle("dim", i >= total - 1);
      ui.setTextVisible(show);
    },
    setTextVisible(v) {
      text.classList.toggle("hidden", !v);
    },
    setMode(mode) {
      root.classList.toggle("dollhouse", mode === "dollhouse");
      modeLbl.textContent = mode === "dollhouse" ? "Walk" : "Dollhouse";
      modeIco.replaceChildren(mode === "dollhouse" ? walkIcon() : cubeIcon());
      modeBtn.classList.toggle("active", mode === "dollhouse");
    },
    setGyro(state) {
      gyroBtn.style.display = state === "hidden" ? "none" : "";
      gyroBtn.classList.toggle("active", state === "on");
      gyroBtn.setAttribute("aria-pressed", String(state === "on"));
    },
    setLowPower(v) {
      lpBox.checked = v;
    },
    showHint(t, ms = 5000) {
      hint.textContent = t;
      hint.classList.add("show");
      window.clearTimeout(hintTimer);
      if (ms > 0) hintTimer = window.setTimeout(() => hint.classList.remove("show"), ms);
    },
    openSheet(open) {
      sheet.classList.toggle("open", open);
      root.classList.toggle("sheet-open", open);
    },
  };
  prev.onclick = () => ui.on.prev?.();
  next.onclick = () => ui.on.next?.();
  modeBtn.onclick = () => ui.on.toggleMode?.();
  gyroBtn.onclick = () => ui.on.gyro?.();
  detailsBtn.onclick = () => ui.openSheet(!sheet.classList.contains("open"));
  close.onclick = () => ui.openSheet(false);
  return ui;
}

export function showFallback(root: HTMLElement, message: string, listing?: Listing) {
  root.replaceChildren();
  const wrap = h("div", "fallback");
  const card = h("div", "fallback-card");
  card.append(brandPill("Foliostead"));
  const title = h("h1");
  title.textContent = listing?.details.title ?? "3D walkthrough";
  const copy = h("p");
  copy.textContent = message;
  card.append(title, copy);
  if (listing?.sampleNotice) {
    const notice = h("p");
    notice.textContent = listing.sampleNotice;
    card.append(notice);
  }
  if (listing?.rooms && listing.rooms.length > 1) {
    const nav = h("nav", "rooms");
    nav.setAttribute("aria-label", "Rooms");
    listing.rooms.forEach((room) => {
      const link = h("a", "room-pill" + (room.id === listing.roomId ? " on" : ""));
      link.textContent = room.label;
      const url = new URL(location.href);
      url.searchParams.set("room", room.id);
      link.href = url.pathname + url.search;
      if (room.id === listing.roomId) link.setAttribute("aria-current", "page");
      nav.append(link);
    });
    card.append(nav);
  }
  if (listing) {
    const chips = h("div", "chips");
    listing.details.chips.forEach(([key, value]) => {
      const chip = h("div", "chip");
      const chipKey = h("span");
      chipKey.textContent = key;
      const chipVal = h("b");
      chipVal.textContent = value;
      chip.append(chipKey, chipVal);
      chips.append(chip);
    });
    card.append(chips);
  }
  wrap.append(card);
  root.append(wrap);
}
