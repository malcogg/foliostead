"use client";

import { useEffect, useState } from "react";

const TIMES = ["9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM", "5:00 PM", "Flexible"] as const;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function iso(date: Date) {
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fmt(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

type LeadDay = { iso: string; weekday: string; day: number };

function upcomingDays(): LeadDay[] {
  const start = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index + 1);
    return { iso: iso(date), weekday: WEEKDAYS[date.getDay()], day: date.getDate() };
  });
}

export function HomeLead() {
  const [days, setDays] = useState<LeadDay[]>([]);
  const [dateMin, setDateMin] = useState("");
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [moreDates, setMoreDates] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [thanks, setThanks] = useState(false);
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);

  function fillCalendar() {
    setDays(upcomingDays());
    setDateMin(iso(new Date()));
  }

  useEffect(() => {
    const boot = window.setTimeout(() => {
      fillCalendar();
    }, 0);
    const timer = window.setTimeout(() => setReady(true), 500);
    const query = new URLSearchParams(window.location.search).get("lead");
    if (query === "1" || query === "date") {
      window.setTimeout(() => {
        fillCalendar();
        setOpen(true);
      }, 60);
    }
    function onOpen(event: Event) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("[data-lead-open], a[href='#lead']")) {
        event.preventDefault();
        fillCalendar();
        setOpen(true);
      }
    }
    document.addEventListener("click", onOpen);
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(boot);
      window.clearTimeout(timer);
      document.removeEventListener("click", onOpen);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.querySelector(".fs-home")?.classList.toggle("lead-open", open);
  }, [open]);

  const pick = date || time ? `${date ? fmt(date) : "Any day"} · ${time || "Any time"}` : "Optional — pick a day and time";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (!name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please fill in your name, phone, and a valid email.");
      return;
    }
    setError("");
    setBusy(true);
    let payload: { ok?: boolean; error?: string } = { ok: false };
    try {
      const response = await fetch("/api/site-leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "demo",
          name,
          phone,
          email,
          preferredDate: date,
          preferredTime: time,
          sourcePath: window.location.pathname,
          company: String(data.get("company") ?? ""),
        }),
      });
      payload = (await response.json().catch(() => ({ ok: false }))) as { ok?: boolean; error?: string };
    } catch {
      payload = { ok: false };
    }
    setBusy(false);
    if (!payload.ok) {
      setError(payload.error === "rate_limit" ? "Too many requests from this network. Try again in an hour." : "Nothing was stored. Try again in a bit.");
      return;
    }
    if (date || time) setSummary(`Demo request: ${date ? fmt(date) : ""}${date ? " · " : ""}${time || "Any time"}`);
    setThanks(true);
  }

  return (
    <>
      <button type="button" className={`lw-fab${ready ? " ready" : ""}`} id="leadFab" aria-haspopup="dialog" aria-expanded={open} aria-controls="leadPanel" onClick={() => { fillCalendar(); setOpen(true); }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
        <span>Book a demo</span>
        <i className="lw-dot" />
      </button>
      <div className="lw-scrim" id="leadScrim" onClick={() => setOpen(false)} />
      <aside id="leadPanel" className={`lead-panel${open ? " open" : ""}`} role="dialog" aria-modal="false" aria-hidden={!open} aria-label="Book a demo" tabIndex={-1}>
        <button type="button" className="lead-close" id="leadClose" aria-label="Close" onClick={() => setOpen(false)}>
          ×
        </button>
        <div className="kicker">Book a demo</div>
        <h2>See Foliostead on your listings.</h2>
        <p>Pick a day and time and we’ll walk you through it. </p>
        <form id="leadForm" className={thanks ? "sent" : undefined} noValidate onSubmit={(event) => void onSubmit(event)}>
          <label>
            Name
            <input type="text" name="name" autoComplete="name" required />
          </label>
          <label>
            Phone
            <input type="tel" name="phone" autoComplete="tel" required />
          </label>
          <label>
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }} />
          <fieldset className="lw-times">
            <legend>Preferred demo date</legend>
            <div className="lw-days" id="leadDays" role="radiogroup" aria-label="Preferred demo date">
              {days.map((item) => (
                <label className="lw-day" key={item.iso}>
                  <input
                    type="radio"
                    name="date"
                    value={item.iso}
                    checked={date === item.iso}
                    onChange={() => {
                      setDate(item.iso);
                    }}
                  />
                  <span>
                    <small>{item.weekday}</small>
                    <b>{item.day}</b>
                  </span>
                </label>
              ))}
            </div>
            {moreDates ? null : (
              <button type="button" className="lw-more" id="leadMore" onClick={() => setMoreDates(true)}>
                More dates
              </button>
            )}
            <input
              type="date"
              name="datepick"
              id="leadDate"
              className="lw-datepick"
              aria-label="Pick another date"
              hidden={!moreDates}
              min={dateMin || undefined}
              onChange={(event) => setDate(event.target.value)}
            />
          </fieldset>
          <fieldset className="lw-times">
            <legend>Preferred time</legend>
            <div className="lw-chips" role="radiogroup" aria-label="Preferred time">
              {TIMES.map((item) => (
                <label className="lw-chip" key={item}>
                  <input type="radio" name="time" value={item} checked={time === item} onChange={() => setTime(item)} />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={`lw-summary${date || time ? " on" : ""}`} id="leadPick" aria-live="polite">
            {pick}
          </div>
          <button type="submit" disabled={busy}>
            Book my demo
          </button>
          <p className="lead-note">We’ll save this request and follow up.</p>
          <p id="leadErr" className="lead-note" style={{ color: "#b42318", display: error ? "block" : "none" }} role="alert">
            {error || "Please fill in your name, phone, and a valid email."}
          </p>
        </form>
        <div id="leadThanks" className={`lead-thanks${thanks ? " on" : ""}`} role="status">
          <div className="lw-check">✓</div>
          <h2 style={{ paddingRight: 0 }}>Demo requested.</h2>
          {summary ? (
            <div className="lw-sum" id="leadSum">
              {summary}
            </div>
          ) : (
            <div className="lw-sum" id="leadSum" style={{ display: "none" }} />
          )}
          <p>We saved your request and will be in touch.</p>
        </div>
      </aside>
    </>
  );
}
