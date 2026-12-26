"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { HomeLead } from "./home-lead";
import { HomeRuntime } from "./home-runtime";

export function HomePage() {
  return (
    <div className="fs-home">

<div className="v2-banner"><b>New</b><span>Use Foliostead from your AI agent: Claude, ChatGPT, Cursor</span><a href="/agents">Connect your agent →</a><span className="sep">·</span><a href="/pricing">Prepaid credits</a><span className="sep">·</span><a href="/whats-new.html">What’s new in v2</a></div>
<header className="m-nav" id="mNav">
  <div className="max-w-6xl mx-auto px-5 bar flex items-center justify-between gap-3">
    <a href="#top" className="flex items-center gap-2.5 font-semibold tracking-tight text-[17px]" id="top">
      <svg className="logo-mark" width="26" height="26" viewBox="0 0 32 32" aria-hidden={true}><rect x="5" y="3" width="18" height="24" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M23 3l4 4v20a2 2 0 01-2 2H9" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="9" y="8" width="10" height="7" rx="1" fill="var(--accent)" /><path d="M9 19h10M9 22.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      Foliostead
    </a>
    <nav className="hidden lg:flex items-center gap-5 text-[14px] muted">
      <a href="#tour" className="hover:opacity-70">Tour</a>
      <a href="#features" className="hover:opacity-70">What we cover</a>
      <a href="#demos" className="hover:opacity-70">Demos</a>
      <a href="#pricing" className="hover:opacity-70">Pricing</a>
      <a href="#faq" className="hover:opacity-70">FAQ</a>
      <div className="nav-pop">
        <button type="button" className="nav-menu-btn" id="navMegaBtn" aria-expanded={false} aria-controls="navMega" aria-haspopup={true}>More <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden={true}><path d="M6 9l6 6 6-6" /></svg></button>
        <div id="navMega" className="nav-mega">
          <a href="/any-brand">Any brand<small>Any product, property, or brand</small></a>
          <a href="/agents">AI agents<small>Claude, ChatGPT, and Cursor</small></a>
          <a href="/pricing">Credits<small>Packs from $25 a brochure</small></a>
          <a href="/whats-new.html">What’s new<small>What shipped in v2</small></a>
          <button type="button" data-lead-open>Book a demo<small>A walkthrough on your listing</small></button>
        </div>
      </div>
    </nav>
    <div className="nav-end flex items-center gap-3">
      <ThemeToggle />
      <a href="/dashboard" className="nav-dash" aria-label="Dashboard" title="Dashboard"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden={true}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg></a>
      <div className="nav-account">
        <Link href="/sign-in" className="btn btn-ghost" style={{height: "36px", fontSize: "14px", padding: "0 14px"}}>Sign in</Link>
      </div>
      <button type="button" id="navBtn" className="lg:hidden btn btn-ghost" style={{height: "38px", width: "38px", padding: "0"}} aria-expanded={false} aria-controls="navPanel" aria-label="Open menu">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
    </div>
  </div>
  <div id="navPanel" className="nav-panel lg:hidden text-[15px] max-w-6xl mx-auto">
    <a href="#tour" className="px-1 py-2">Tour</a>
    <a href="#features" className="px-1 py-2">What we cover</a>
    <a href="#demos" className="px-1 py-2">Demos</a>
    <a href="#pricing" className="px-1 py-2">Pricing</a>
    <a href="/any-brand" className="px-1 py-2">Any brand</a>
    <a href="/agents" className="px-1 py-2">AI agents</a>
    <a href="/pricing" className="px-1 py-2">Credits</a>
    <a href="#faq" className="px-1 py-2">FAQ</a>
    <a href="/dashboard" className="px-1 py-2" style={{fontWeight: "600"}}>Dashboard</a>
    <button type="button" className="px-1 py-2 text-left" data-lead-open>Book a demo</button>
    <Link href="/sign-in" className="px-1 py-2 text-left" style={{fontWeight: "600"}}>Sign in</Link>
    <div className="px-1 py-2"><ThemeToggle /></div>
  </div>
  <div className="m-prog" aria-hidden={true}></div>
</header>

<main>
{/* HERO */}
<section className="m-hero">
  <div className="m-wrap text-center">
    <div className="eyebrow rv">For real estate agents and home builders</div>
    <h1 className="m-h1 rv" style={{"--d": "80ms"}}>Turn any listing<br />into a <span className="tw-word" id="twHero" aria-live="off">brochure</span><span className="tw-caret" aria-hidden={true}></span></h1>
    <p className="mx-auto mt-6 text-[18px] md:text-[21px] leading-relaxed muted max-w-2xl rv" style={{"--d": "160ms"}}>A magazine-quality brochure, an interactive flipbook, and the buyer leads that follow. One listing in, one share link out.</p>
    <form className="h-comp rv" id="heroCreate" style={{"--d": "240ms"}}>
      <button type="button" className="h-plus" id="heroPlus" title="Drop photos or a PDF" aria-label="Add photos or PDF">+</button>
      <input id="heroInput" name="q" placeholder="Paste a listing URL, drop photos, or ask Folio" autoComplete="off" />
      <span className="h-spark" aria-hidden={true}>Ask Folio</span>
      <button className="btn btn-accent shine" type="submit">Create brochure <span className="arrow-r">→</span></button>
    </form>
    <input id="heroFiles" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple hidden />
    <p className="h-offer rv" style={{"--d": "300ms"}}><span className="tag">Launch offer</span><span>Sign up with email · <b>1 free live preview draft</b> · Packs from $25 per brochure, down to $10.</span></p>
  </div>
  <div className="m-visual rv" style={{"--d": "320ms"}} aria-label="The 1660 S Highway A1A #122 brochure: cover and photo spread">
    <div className="m-vp a" data-par="0.10" style={{"--r": "-7deg"}}><img src="/brochure-demo/out/web/a1a-122/p1.jpg" alt="Brochure cover: 1660 S Highway A1A #122, Jupiter" width="380" height="492" /></div>
    <div className="m-vp b" data-par="0.04"><img src="/brochure-demo/out/web/a1a-122/p2.jpg" alt="Brochure page 2" width="380" height="492" /></div>
    <div className="m-vp c" data-par="0.04"><img src="/brochure-demo/out/web/a1a-122/p3.jpg" alt="Brochure page 3" width="380" height="492" /></div>
    <div className="m-vp d" data-par="0.14" style={{"--r": "7deg"}}><img src="/brochure-demo/out/web/a1a-122/p14.jpg" alt="Brochure back page" width="380" height="492" /></div>
    <span className="m-float" style={{left: "2%", top: "18%", animationDelay: "-1s"}}><i></i>360° look-around</span>
    <span className="m-float" style={{right: "3%", top: "30%", animationDelay: "-3s"}}><i></i>Book a showing</span>
    <span className="m-float" style={{right: "15%", top: "6%", animationDelay: "-2s"}}><i></i>Any length</span>
  </div>
</section>

{/* PRODUCT TOUR */}
<section id="tour" className="m-sec" style={{paddingTop: "72px", background: "linear-gradient(180deg,var(--paper) 0,var(--paper2) 100%)"}}>
  <div className="m-wrap">
    <div className="text-center max-w-3xl mx-auto">
      <div className="eyebrow rv">Product tour</div>
      <h2 className="m-h2 mt-4 rv" style={{"--d": "60ms"}}>From a pasted link to a <mark className="hl">booked showing</mark>.</h2>
      <p className="m-lede rv" style={{"--d": "120ms"}}>One workspace for the brochure, the 360° view, the leads and the follow-up. Click through the six steps.</p>
    </div>
    <div className="flex justify-center mt-10 rv" style={{"--d": "160ms"}}><div className="m-tabs" role="tablist" aria-label="Product tour" id="tourTabs">
      <button className="m-tab" role="tab" aria-selected={true} data-t="create"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z" /><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z" /></svg>Create<span className="bar"><i></i></span></button>
      <button className="m-tab" role="tab" aria-selected={false} data-t="brochure"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 5.5c2.5-1.5 5.5-1.5 8 0v13c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z" /><path d="M12 5.5v13" /></svg>Brochure<span className="bar"><i></i></span></button>
      <button className="m-tab" role="tab" aria-selected={false} data-t="tour3d"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" /></svg>3D<span className="bar"><i></i></span></button>
      <button className="m-tab" role="tab" aria-selected={false} data-t="leads"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.5-3.6 3-5.5 6-5.5s5.5 1.9 6 5.5" /><path d="M16 5.2a3 3 0 010 5.6M18 14.8c1.8.7 2.8 2.4 3 4.7" /></svg>Leads<span className="bar"><i></i></span></button>
      <button className="m-tab" role="tab" aria-selected={false} data-t="showings"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17" /><path d="M9 15l2 2 4-4" /></svg>Showings<span className="bar"><i></i></span></button>
      <button className="m-tab" role="tab" aria-selected={false} data-t="follow"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="3" /><path d="M3.5 7.5L12 13l8.5-5.5" /></svg>Follow-ups<span className="bar"><i></i></span></button>
    </div></div>

    <div className="m-tourwrap" id="tourWrap">
     <div className="m-win" id="tourWin" data-pause>
      <div className="m-chrome">
        <div className="m-dots"><i></i><i></i><i></i></div>
        <a className="m-url" href="/dashboard" title="Open the app" aria-label="Open the Foliostead app (sample dashboard)"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg><span id="tourUrl">foliostead.app/listings/a1a</span></a>
        <a className="m-openapp" href="/dashboard">Open app ↗</a>
      </div>
      <div className="m-app">
        <aside className="m-side" aria-hidden={true}>
          <div className="m-brand"><svg width="18" height="18" viewBox="0 0 32 32"><rect x="5" y="3" width="18" height="24" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M23 3l4 4v20a2 2 0 01-2 2H9" fill="none" stroke="currentColor" strokeWidth="2.2" /><rect x="9" y="8" width="10" height="7" rx="1" fill="#FF5A1F" /></svg>Foliostead</div>
          <div className="m-nav-i" data-n="overview"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>Overview</div>
          <div className="m-nav-i on" data-n="listings"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 11l8-7 8 7v9H4z" /><path d="M10 20v-6h4v6" /></svg>Listings</div>
          <div className="m-nav-i" data-n="brochures"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 5.5c2.5-1.5 5.5-1.5 8 0v13c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z" /></svg>Brochures</div>
          <div className="m-nav-i" data-n="leads"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.5-3.6 3-5.5 6-5.5s5.5 1.9 6 5.5" /></svg>Leads</div>
          <div className="m-nav-i" data-n="showings"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>Showings</div>
          <div className="m-nav-i" data-n="auto"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="6.5" cy="7" r="2.5" /><circle cx="17.5" cy="17" r="2.5" /><path d="M9 7h5a3 3 0 013 3v4.5" /></svg>Automations</div>
          <div className="m-nav-i" data-n="brand"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8.5" /><circle cx="8.5" cy="10" r="1.2" /><circle cx="12" cy="7.8" r="1.2" /><circle cx="15.5" cy="10" r="1.2" /></svg>Brand kit</div>
          <div className="m-me"><i></i>Avery Lane</div>
        </aside>
        <div className="m-main">
          <div className="m-top">
            <div className="m-crumb"><span id="crumbA">Listings</span><span>›</span><b id="crumbB">1660 S Highway A1A #122</b></div>
            <span className="m-chip" id="tourChip"><i></i><span>Draft</span></span>
            <div className="sp"><span className="m-btn-s" id="tourB1">Preview</span><span className="m-btn-s pri" id="tourB2">Generate</span></div>
          </div>
          <div className="m-panes" id="tourPanes">

            {/* 1 CREATE */}
            <div className="m-pane on" data-pane="create" role="tabpanel">
              <div className="m-two">
                <div>
                  <div className="m-lab st" style={{"--k": "0"}}>Your listings page</div>
                  <div className="m-input st" style={{"--k": "1"}}><span>https://activelifeproperties.com</span><span className="m-btn-s" style={{flex: "0 0 auto"}}>Find listings</span></div>
                  <div className="m-lab st" style={{"--k": "2", marginTop: "18px"}}>2 listings <span className="m-sample">sample</span></div>
                  <div className="m-list">
                    <div className="m-li sel st" style={{"--k": "3"}}><img src="/assets/listings/a1a-122/living.webp" alt="" /><div><b>1660 S Highway A1A #122</b><small>Jupiter, FL · 2 bd + den · 2,200 sq ft</small></div><span className="px">$1.435M</span></div>
                    <div className="m-li st" style={{"--k": "4"}}><img src="/assets/listings/lake-shore-1008/living.webp" alt="" /><div><b>220 Lake Shore DR #1008</b><small>Lake Park, FL · 3 bd + den · 2,232 sq ft</small></div><span className="px">$1.895M</span></div>
                  </div>
                </div>
                <div className="flex flex-col">
                  <div className="m-lab st" style={{"--k": "2"}}>Brochure pages <span>14 of 20 max</span></div>
                  <div className="m-thumbs st" style={{"--k": "3"}} id="thumbs"></div>
                  <div className="flex flex-wrap gap-2 justify-between items-center mt-auto pt-5 st" style={{"--k": "6"}}>
                    <span className="m-btn-s">Brand kit: Active Life Properties</span>
                    <button type="button" className="m-go" id="goGen"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z" /></svg><span>Generate brochure</span></button>
                  </div>
                </div>
              </div>
            </div>

            {/* 2 BROCHURE */}
            <div className="m-pane" data-pane="brochure" role="tabpanel">
              <div className="m-book">
                <div className="st" style={{"--k": "0"}}>
                  <div className="m-spread" id="spread"><img className="pgL" id="spL" src="/brochure-demo/out/web/a1a-122/p2.jpg" alt="Brochure page 2" /><img className="pgR" id="spR" src="/brochure-demo/out/web/a1a-122/p3.jpg" alt="Brochure page 3" /></div>
                  <div className="m-ctl"><span className="m-btn-s" id="spPrev" role="button" tabIndex={0} aria-label="Previous spread">←</span><span id="spLbl" style={{minWidth: "64px", textAlign: "center"}}>2–3 / 14</span><span className="m-btn-s" id="spNext" role="button" tabIndex={0} aria-label="Next spread">→</span><button type="button" className="m-btn-s m-links" id="tourLinks" aria-expanded={false} aria-controls="tourSheet">Links</button></div>
                </div>
              </div>
              <div className="m-sheet-scrim" data-close-links></div>
              <aside className="m-sheet" id="tourSheet" aria-label="Brochure links" aria-hidden={true} inert>
                <div className="m-sheet-h"><div><b>Links</b><span>Share, download, and open</span></div><button type="button" className="m-sheet-x" data-close-links aria-label="Close links">×</button></div>
                <div className="m-mini">
                  <div className="m-card m-row"><div><small>Share link <span className="m-sample">sample</span></small><b id="tourShare">foliostead.app/b/…</b></div><button type="button" className="m-copy" id="tourCopy" aria-label="Copy share link" title="Copy link"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden={true}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 012-2h10" /></svg></button></div>
                  <div className="m-card m-row"><img src="/brochure-demo/out/qr.png" alt="QR code" width="44" height="44" style={{borderRadius: "6px", background: "#fff", padding: "3px"}} /><div><small>QR code</small><b>On the back page</b></div></div>
                  <a className="m-card m-row" href="/brochure-demo/out/a1a-122.pdf" target="_blank" rel="noopener"><div><small>PDF · 14 pages</small><b>Download sample PDF ↗</b></div></a>
                  <a className="m-card m-row" id="tourFlip" data-flip="a1a3d" href="#" target="_blank" rel="noopener"><div><small>Brochure</small><b>Open brochure ↗</b></div></a>
                </div>
              </aside>
            </div>

            {/* 3 3D */}
            <div className="m-pane" data-pane="tour3d" role="tabpanel">
              <div className="m-3d st" style={{"--k": "0"}}><img src="/assets/listings/a1a-122/pool.webp" alt="Pool at 1660 S Highway A1A #122" loading="lazy" />
                <span className="hud" style={{left: "14px", top: "14px"}}>⟲ 360°</span>
                <span className="hud" style={{left: "50%", bottom: "14px", transform: "translateX(-50%)"}}>↔ Drag to look around</span>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-3 mt-4 st" style={{"--k": "2"}}>
                <div className="text-[#9a9da2] text-[12.5px]">Glass pills mark nearby places and views. Paste a Matterport link and the same button opens the real tour.</div>
                <a className="m-btn-s pri" data-flip="a1a3d" href="#" target="_blank" rel="noopener">Open the brochure ↗</a>
              </div>
            </div>

            {/* 4 LEADS */}
            <div className="m-pane" data-pane="leads" role="tabpanel">
              <div className="m-stats">
                <div className="m-card m-stat st" style={{"--k": "0"}}><b data-count="24" data-tickon="leads">24</b><small>Brochure opens</small></div>
                <div className="m-card m-stat st" style={{"--k": "1"}}><b data-count="6" data-tickon="leads">6</b><small>Info requests</small></div>
                <div className="m-card m-stat st" style={{"--k": "2"}}><b data-count="3" data-tickon="leads">3</b><small>Showings asked</small></div>
              </div>
              <div className="m-card st" style={{"--k": "3", padding: "14px 4px 6px", overflowX: "auto"}}><table className="m-tbl">
                <thead><tr><th>Buyer <span className="m-sample">sample</span></th><th>Opened</th><th>Pages viewed</th><th className="hide-s">Showing</th><th>Status</th></tr></thead>
                <tbody>
                  <tr><td><b>Jordan M.</b></td><td>2 min ago</td><td><span className="m-pv"><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i></i></span>10 / 14</td><td className="hide-s">Sat 10:00 AM</td><td><span className="m-pill-s hot">Hot</span></td></tr>
                  <tr><td><b>Priya S.</b></td><td>41 min ago</td><td><span className="m-pv"><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i></i><i></i><i></i></span>8 / 14</td><td className="hide-s">—</td><td><span className="m-pill-s">Requested info</span></td></tr>
                  <tr><td><b>Marcus T.</b></td><td>Yesterday</td><td><span className="m-pv"><i className="f"></i><i className="f"></i><i className="f"></i><i></i><i></i><i></i><i></i><i></i></span>4 / 14</td><td className="hide-s">—</td><td><span className="m-pill-s">Opened</span></td></tr>
                  <tr><td><b>Elena R.</b></td><td>Yesterday</td><td><span className="m-pv"><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i className="f"></i><i></i><i></i></span>9 / 14</td><td className="hide-s">Sun 1:00 PM</td><td><span className="m-pill-s ok">Showing set</span></td></tr>
                </tbody></table></div>
            </div>

            {/* 5 SHOWINGS */}
            <div className="m-pane" data-pane="showings" role="tabpanel">
              <div className="m-stats">
                <div className="m-card m-stat st" style={{"--k": "0"}}><b>3</b><small>Showing requests</small></div>
                <div className="m-card m-stat st" style={{"--k": "1"}}><b>1</b><small>Confirmed</small></div>
                <div className="m-card m-stat st" style={{"--k": "2"}}><b>1</b><small>This weekend</small></div>
              </div>
              <div className="m-two m-show">
                <div className="m-card show-list st" style={{"--k": "3"}}>
                  <div className="m-lab">Requests <span className="m-sample">sample</span></div>
                  <table className="m-tbl">
                    <thead><tr><th>Buyer</th><th className="hide-s">Listing</th><th>Asked for</th><th>Status</th></tr></thead>
                    <tbody>
                      <tr><td><b>Jordan M.</b></td><td className="hide-s addr">1660 S Highway A1A #122</td><td>Sat 10:00 AM</td><td><span className="m-pill-s hot">To confirm</span></td></tr>
                      <tr><td><b>Elena R.</b></td><td className="hide-s addr">1660 S Highway A1A #122</td><td>Sun 1:00 PM</td><td><span className="m-pill-s ok">Showing set</span></td></tr>
                      <tr><td><b>Chris L.</b></td><td className="hide-s addr">1660 S Highway A1A #122</td><td>Mon 5:00 PM</td><td><span className="m-pill-s">Requested</span></td></tr>
                    </tbody>
                  </table>
                  <p className="pnote">Sample names. Nothing is saved or sent.</p>
                </div>
                <div className="m-card m-sched st" style={{"--k": "4"}}>
                  <h4>Book a showing</h4>
                  <p>Request from Jordan M. <span className="m-sample" style={{marginLeft: "2px"}}>sample</span> · 1660 S Highway A1A #122</p>
                  <div className="m-best">
                    <div><small><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z" /></svg>Best time <span className="m-sample" style={{marginLeft: "2px"}}>sample insight</span></small><b>This buyer opens the brochure most on Saturday around 10 AM</b></div>
                    <div className="m-heat" id="heat" aria-hidden={true}></div>
                  </div>
                  <div className="m-lab" style={{marginBottom: "8px"}}>Day</div>
                  <div className="m-days" id="days"></div>
                  <div className="m-lab" style={{marginBottom: "8px"}}>Time</div>
                  <div className="m-times" id="times"></div>
                  <div className="m-sum" id="sum">Sat, 10:00 AM</div>
                  <div className="m-acts"><button type="button" className="m-btn-s" id="schCancel" style={{height: "34px", padding: "0 16px"}}>Cancel</button><button type="button" className="m-btn-s pri" id="schOk" style={{height: "34px", padding: "0 16px"}}>Confirm</button></div>
                </div>
              </div>
            </div>

            {/* 6 FOLLOW-UPS */}
            <div className="m-pane" data-pane="follow" role="tabpanel">
              <div className="m-two m-follow" style={{alignItems: "start"}}>
                <div className="m-tl">
                  <div className="m-card m-tn st" style={{"--k": "0"}}><small>Instant · day 0</small><b>“Your brochure for 1660 S Highway A1A #122 is here”</b></div>
                  <div className="m-card m-tn st" style={{"--k": "1"}}><small>Day 1</small><b>“Want to see it in person? Pick a time.”</b></div>
                  <div className="m-card m-tn st" style={{"--k": "2"}}><small>Day 3</small><b>“A note about 1660 S Highway A1A #122”</b></div>
                  <div className="m-card m-tn st" style={{"--k": "3"}}><small>Day 7</small><b>“Still thinking it over? Here’s the 360° tour.”</b></div>
                  <div className="m-card m-tn st" style={{"--k": "4"}}><small>Day 14</small><b>“Last note from Avery about 1660 S Highway A1A #122”</b></div>
                </div>
                <div className="grid gap-3">
                  <div className="m-banner st" style={{"--k": "2"}}><span className="m-tag soon" style={{borderColor: "rgba(255,255,255,.3)", color: "#e0e1e3"}}>Coming soon</span>Automated emails ship with the full platform.</div>
                  <div className="m-card st" style={{"--k": "3", padding: "16px"}}><div className="m-lab" style={{marginBottom: "6px"}}>Rules</div><div className="text-[#d5d6d9] text-[12.5px] leading-relaxed">✓ Stops the moment a buyer replies<br />✓ Always in your voice and brand kit<br />✓ Agent alert when a buyer opens or asks</div></div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
     </div>
    </div>
    <p className="text-center mt-6"><a className="m-link" href="/dashboard">Open the app <span className="arrow-r">→</span></a></p>
    <p className="text-center text-[12px] muted mt-3">Illustrative workspace with sample names and numbers. Brochure, flipbook, 360° view and the lead form are live in the demos; automations and analytics are coming soon.</p>
  </div>
</section>

{/* WHAT WE COVER (MOSAIC) */}
<section id="features" className="m-sec">
  <div className="m-wrap">
    <div className="text-center max-w-3xl mx-auto">
      <div className="eyebrow rv">What we cover</div>
      <h2 className="m-h2 mt-4 rv" style={{"--d": "60ms"}}>Everything from listing to <span className="tw-word" id="twFeat">showing</span><span className="tw-caret" aria-hidden={true}></span>.</h2>
      <p className="m-lede rv" style={{"--d": "120ms"}}>Four steps, one lane: <mark className="hl">make the brochure</mark>, capture the lead, reply instantly, follow up. Tags are honest about what is live today and what is coming.</p>
    </div>
    <div className="m-lane rv" style={{"--d": "160ms"}}><span className="s"><em>1</em>Brochure</span><span className="ar">→</span><span className="s"><em>2</em>Lead</span><span className="ar">→</span><span className="s"><em>3</em>Auto-reply</span><span className="ar">→</span><span className="s"><em>4</em>Follow-up</span></div>
    <div className="m-stripe rv" style={{"--d": "200ms"}}>
      <div><b data-count="10">10</b><small>pages per brochure</small></div>
      <div><b data-count="6">6</b><small>fold types offered</small></div>
      <div><b data-count="10" data-prefix="$">$10</b><small>lowest price per brochure</small></div>
      <div><b data-count="360" data-suffix="°">360°</b><small>look-around, no app</small></div>
    </div>

    <div className="m-grid" id="mGrid">
      {/* 1 PDF */}
      <article className="m-tile big m-w7 m-h3r rv" style={{"--mh": "420px"}}>
        <div className="head" style={{maxWidth: "50%"}}><span className="m-tag live pd">Live</span><h3>Magazine-quality.<br />Ten pages, locked layout.</h3><p>A print-ready PDF with full-bleed photo spreads. Your brand kit, your agent card, every key detail.</p>
          <div className="flex flex-wrap gap-2 mt-5"><a className="m-link" href="/brochure-demo/out/a1a-122.pdf" target="_blank" rel="noopener">See the A1A PDF <span className="arrow-r">→</span></a></div></div>
        <div className="m-media m-fan" data-par="0.05"><img src="/brochure-demo/out/web/a1a-122/p1.jpg" alt="Brochure cover" loading="lazy" /><img src="/brochure-demo/out/web/a1a-122/p2.jpg" alt="Brochure photo spread" loading="lazy" /><img src="/brochure-demo/out/web/a1a-122/p4.jpg" alt="Brochure details page" loading="lazy" /></div>
      </article>
      {/* 2 FLIPBOOK */}
      <article className="m-tile m-dark m-w5 m-h3r rv" style={{"--mh": "420px"}}>
        <div className="head"><span className="m-tag live pd">Live</span><h3>An online flipbook.</h3><p>Page-turn on desktop, a stacked reader on phones. One share link for any channel.</p><a className="m-link mt-4" data-flip="a1a3d" href="#" target="_blank" rel="noopener" style={{color: "#fff"}}>Open the brochure <span className="arrow-r">→</span></a></div>
        <div className="m-media m-sp" data-par="0.06"><img src="/brochure-demo/out/web/a1a-122/p6.jpg" alt="" loading="lazy" /><img src="/brochure-demo/out/web/a1a-122/p7.jpg" alt="" loading="lazy" /></div>
      </article>
      {/* 3 3D */}
      <article className="m-tile big m-dark m-w8 m-h3r rv" style={{"--mh": "400px", padding: "0"}}>
        <div className="m-media" style={{inset: "0"}}><img className="m-pimg m-zoom" data-pimg="0.07" src="/assets/listings/a1a-122/living.webp" alt="Living room at 1660 S Highway A1A #122" loading="lazy" style={{"--ps": "1.14"}} /></div>
        <div className="m-shade"></div>
        <div className="m-pills" aria-hidden={true}><span style={{left: "8%", top: "30%"}}>Beach across A1A</span><span style={{left: "46%", top: "22%", animationDelay: "-2s"}}>Atlantic balcony</span><span style={{right: "8%", top: "42%", animationDelay: "-4s"}}>Pool and courts</span></div>
        <div className="head" style={{position: "relative", zIndex: "3", marginTop: "auto", padding: "30px"}}><span className="m-tag demo pd">Live demo</span><h3>Interactive 3D, 360° and nearby-place pills.</h3><p style={{color: "rgba(255,255,255,.78)"}}>Touch and drag to look around inside the brochure. Glass pills slide in with what’s close by.</p><a className="m-link mt-4" data-flip="a1a3d" href="#" target="_blank" rel="noopener" style={{color: "#fff"}}>Open the brochure <span className="arrow-r">→</span></a></div>
      </article>
      {/* 4 LEADS + SHOWINGS */}
      <article className="m-tile m-soft m-w4 m-h3r rv" style={{"--mh": "420px"}}>
        <div className="head"><span className="m-tag demo pd">Demo form</span><h3>Lead capture and showing requests.</h3><p>Floating widget with day and time pickers.</p></div>
        <div className="m-mock" style={{marginTop: "auto"}}><b style={{fontSize: "12.5px"}}>Interested in this property?</b>
          <div className="pillrow"><i>Sun</i><i className="on">Mon</i><i>Tue</i><i>Wed</i><i>Thu</i></div>
          <div className="tp"><i>9:00 AM</i><i className="on">11:00 AM</i><i>1:00 PM</i></div>
          <div className="go">I’m interested in this property</div></div>
        <button type="button" className="btn btn-ink mt-4 self-start" data-lead-open="date" style={{height: "40px", fontSize: "14px", flex: "0 0 auto"}}>Try the form <span className="arrow-r">→</span></button>
      </article>
      {/* 5 AUTO REPLY */}
      <article className="m-tile m-w4 m-h2r rv" style={{"--mh": "300px"}}>
        <div className="head"><span className="m-tag soon">Coming soon</span><h3>Instant auto-reply.</h3><p>The buyer gets the brochure by email in seconds.</p></div>
        <div className="m-email"><small>To: jordan@example.com</small><b>Your brochure for 1660 S Highway A1A #122</b><span className="cta">Book a showing</span></div>
      </article>
      {/* 6 FOLLOW UP */}
      <article className="m-tile m-w4 m-h2r rv" style={{"--mh": "300px"}}>
        <div className="head"><span className="m-tag soon">Coming soon</span><h3>A two-week follow-up series.</h3><p>Stops the moment they reply.</p></div>
        <div className="m-seq"><div><i></i>Now</div><div><i></i>D1</div><div><i></i>D3</div><div><i></i>D7</div><div><i></i>D14</div></div>
      </article>
      {/* 7 ALERTS */}
      <article className="m-tile m-dark m-w4 m-h2r rv" style={{"--mh": "300px"}}>
        <div className="head"><span className="m-tag soon">Coming soon</span><h3>Agent alerts.</h3><p>Know the moment a buyer opens or asks.</p></div>
        <div className="m-notes" aria-hidden={true}><div className="m-note"><i>👀</i>Jordan M. opened the brochure</div><div className="m-note"><i>📅</i>Showing requested · Sat 10 AM</div></div>
      </article>
      {/* 8 QR + SHARE */}
      <article className="m-tile m-pap m-w4 m-h2r rv" style={{"--mh": "280px"}}>
        <div className="head"><span className="m-tag live pd">In the demos</span><h3>QR code and share link.</h3><p>For signs, flyers and open houses.</p></div>
        <span className="m-url2">foliostead.app/b/… <span className="m-sample" style={{borderColor: "rgba(12,13,15,.3)", color: "var(--muted)"}}>sample</span></span>
        <div className="m-qr"><img src="/brochure-demo/out/qr.png" alt="Sample QR code" loading="lazy" /></div>
      </article>
      {/* 9 PASTE LINK */}
      <article className="m-tile m-w4 m-h2r rv" style={{"--mh": "280px"}}>
        <div className="head"><span className="m-tag soon">Coming soon</span><h3>Paste a listing link.</h3><p>Through a licensed MLS feed. No scraping portals.</p></div>
        <div className="m-find"><span>https://your-listing-page.com</span><b>Find</b></div>
      </article>
      {/* 10 PRINT */}
      <article className="m-tile m-w4 m-h2r rv" style={{"--mh": "280px"}}>
        <div className="head"><span className="m-tag rollout">Add-on · by order</span><h3>Print add-ons.</h3><p>Premium paper, soft-touch, spot UV. From $75 for 25 copies. Launch pricing.</p></div>
        <div className="m-marq" aria-hidden={true}><div><span>100lb gloss</span><span>130lb silk</span><span>Soft-touch cover</span><span>Spot UV</span><span>QR sign-in cards</span><span>Flyers</span><span>Social pack</span><span>100lb gloss</span><span>130lb silk</span><span>Soft-touch cover</span><span>Spot UV</span><span>QR sign-in cards</span><span>Flyers</span><span>Social pack</span></div></div>
      </article>
      {/* 11 FOLDS */}
      <article className="m-tile m-w8 m-h2r rv" style={{"--mh": "300px"}}>
        <div className="head flex flex-wrap items-start justify-between gap-3"><div><span className="m-tag rollout">Layouts rolling out</span><h3>Six fold types we offer.</h3></div><p style={{maxWidth: "30ch", marginTop: "30px"}}>Premium templates for every fold, designed in-house.</p></div>
        <div className="m-folds">
          <div className="m-fold" style={{"--i": "0"}}><svg viewBox="0 0 72 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="4" width="66" height="40" rx="3" /><path d="M25 4v40M47 4v40" /></svg>Letter tri-fold</div>
          <div className="m-fold" style={{"--i": "1"}}><svg viewBox="0 0 72 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><rect x="3" y="4" width="66" height="40" rx="3" /><path d="M20 4v40M52 4v40M12 20l4 4-4 4M60 20l-4 4 4 4" /></svg>Gatefold</div>
          <div className="m-fold" style={{"--i": "2"}}><svg viewBox="0 0 72 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="4" width="66" height="40" rx="3" /><path d="M11 4v40M20 4v40M52 4v40M61 4v40" /></svg>Double gatefold</div>
          <div className="m-fold" style={{"--i": "3"}}><svg viewBox="0 0 72 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><rect x="3" y="4" width="66" height="40" rx="3" /><path d="M19.5 4v40M36 4v40M52.5 4v40" /><path d="M9 14l10 6-0 0 16.5-6 16.5 6 11-6" strokeWidth="1.4" /></svg>Accordion (Z)</div>
          <div className="m-fold" style={{"--i": "4"}}><svg viewBox="0 0 72 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="4" width="66" height="40" rx="3" /><path d="M19.5 4v40M36 4v40M52.5 4v40" /></svg>Double parallel</div>
          <div className="m-fold" style={{"--i": "5"}}><svg viewBox="0 0 72 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="3" y="4" width="66" height="40" rx="3" /><path d="M36 4v40M3 24h66" /></svg>French fold</div>
        </div>
      </article>
      {/* 12 BRAND KITS */}
      <article className="m-tile m-w4 m-h2r rv" style={{"--mh": "280px"}} id="brandTile">
        <div className="head" style={{maxWidth: "62%"}}><span className="m-tag live pd">Live</span><h3>Your brand kit.</h3><p>Logo, colors, fonts. Click a swatch.</p></div>
        <div className="m-brandpg" aria-hidden={true}><i></i><i className="g"></i><b></b><i className="g"></i><i className="g" style={{width: "60%"}}></i></div>
        <div className="m-sw" id="swatchRow"></div>
      </article>
      {/* 13 BUILDERS */}
      <article className="m-tile m-w7 m-h2r rv" style={{"--mh": "300px", padding: "0", flexDirection: "row"}}>
        <div className="head" style={{padding: "26px", flex: "1", display: "flex", flexDirection: "column", alignItems: "flex-start", minWidth: "0"}}><span className="m-tag live pd">Live demo</span><h3>Builders too.</h3><p>Tiny homes, park models and prefab. Every model in one catalog, your logo on every page.</p><a className="m-link mt-auto" href="#demos" data-demo-go="builders">See the 16ft Studio demo <span className="arrow-r">→</span></a></div>
        <div style={{position: "relative", flex: "0 0 42%", overflow: "hidden", display: "flex", gap: "10px", padding: "18px 18px 0 0", alignItems: "flex-end"}}><img className="m-zoom" src="/assets/mosaic/sf-p1.jpg" alt="16ft Studio brochure cover" loading="lazy" style={{width: "52%", borderRadius: "8px 8px 0 0", boxShadow: "0 20px 40px -20px rgba(0,0,0,.5)", transform: "translateY(14px) rotate(-3deg)"}} /><img className="m-zoom" src="/assets/mosaic/sf-p2.jpg" alt="16ft Studio brochure page 2" loading="lazy" style={{width: "52%", borderRadius: "8px 8px 0 0", boxShadow: "0 20px 40px -20px rgba(0,0,0,.5)", transform: "translateY(34px) rotate(3deg)"}} /></div>
      </article>
      {/* 14 ANALYTICS */}
      <article className="m-tile m-w5 m-h2r rv" style={{"--mh": "280px"}}>
        <div className="head"><span className="m-tag soon">Coming soon</span><h3>Analytics.</h3><p>Opens, pages read and time on each spread.</p></div>
        <div className="m-spark" aria-hidden={true}><i style={{"--h": "30%", "--i": "0"}}></i><i style={{"--h": "48%", "--i": "1"}}></i><i style={{"--h": "38%", "--i": "2"}}></i><i style={{"--h": "70%", "--i": "3"}}></i><i style={{"--h": "55%", "--i": "4"}}></i><i style={{"--h": "90%", "--i": "5"}}></i><i style={{"--h": "64%", "--i": "6"}}></i><i style={{"--h": "78%", "--i": "7"}}></i></div>
      </article>
    </div>
  </div>
</section>

{/* DEMOS */}
<section id="demos" className="py-20 md:py-28" style={{background: "var(--paper2)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)"}}>
  <div className="max-w-6xl mx-auto px-5">
    <div className="text-center max-w-3xl mx-auto">
      <div className="eyebrow">Demos</div>
      <h2 className="m-h2 mt-4 rv">See it on a <mark className="hl">real listing</mark>.</h2>
      <p className="muted text-[18px] mt-5">Two working demos, in the browser. Nothing on this page fetches, scrapes, or stores data.</p>
    </div>
    <div className="flex justify-center mt-8"><div className="seg" role="group" aria-label="Choose a demo">
      <button type="button" data-demo="builders" aria-pressed={true}>Tiny home builder</button>
      <button type="button" data-demo="agents" aria-pressed={false}>Real estate agent</button>
    </div></div>

    {/* BUILDER DEMO */}
    <div id="demoBuilder" className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <div className="font-semibold text-[18px]">16ft Studio · Simplify Further</div>
          <p className="muted text-[14px] mt-1">A real tiny home listing, rendered in two brand kits. Click Generate to watch the assembly, or browse the pages below.</p>
          <a className="m-link mt-2" href="/sf">Simplify Further page <span className="arrow-r">→</span></a>
        </div>
        <button type="button" id="genBtn" className="btn btn-accent">Generate brochure</button>
      </div>
      <div id="idle" className="spread max-w-4xl mx-auto mb-8">
        <div className="spread-inner relative grid grid-cols-2 gap-[2px] mx-auto" style={{maxWidth: "820px"}}>
          <img className="pg w-full" id="idleL" src="/assets/pages/sf-p1.jpg" alt="Brochure cover: 16ft Studio" style={{borderRadius: "8px 2px 2px 8px"}} />
          <img className="pg w-full" id="idleR" src="/assets/pages/sf-p2.jpg" alt="Brochure page 2" style={{borderRadius: "2px 8px 8px 2px"}} />
        </div>
      </div>
      <div id="demo" className="hidden max-w-5xl mx-auto card p-5 md:p-7 mb-8" style={{borderRadius: "28px"}}>
        <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
          <div className="flex items-center gap-2"><span className="tag t-mls">Demo</span><span className="text-[13px] muted" id="demoLabel">Pre-rendered from the real 16ft Studio listing · builder brand kit</span></div>
          <button type="button" id="replay" className="text-[13px] font-semibold underline underline-offset-4">Replay</button>
        </div>
        <div className="grid md:grid-cols-[1fr_1.25fr] gap-7">
          <ol className="space-y-5">
            <li className="step" data-s="0"><span className="dot">1</span><div><div className="font-semibold">Read the page you own</div><div className="text-[13px] muted" id="s0">prefabricated.co › Simplify Further › 16ft Studio</div></div></li>
            <li className="step" data-s="1"><span className="dot">2</span><div><div className="font-semibold">Structure the facts</div><div className="text-[13px] muted">Every field carries its source. Missing = ask, never guess.</div><div className="flex flex-wrap gap-1.5 mt-2.5" id="chips"></div></div></li>
            <li className="step" data-s="2"><span className="dot">3</span><div><div className="font-semibold">Rank &amp; crop photos</div><div className="text-[13px] muted" id="s2">9 photos found → cover: exterior side. 7 are under 150 ppi at print size, so we’ll ask for originals.</div></div></li>
            <li className="step" data-s="3"><span className="dot">4</span><div><div className="font-semibold">Lock the layout</div><div className="text-[13px] muted">Template + brand kit. No one can drag a box off the page.</div></div></li>
            <li className="step" data-s="4"><span className="dot">5</span><div><div className="font-semibold">Proof and publish</div><div className="text-[13px] muted">Overflow, fonts, safe area, and photo ppi, then PDF + flipbook.</div></div></li>
          </ol>
          <div className="relative min-h-[280px] rounded-2xl overflow-hidden" style={{background: "var(--paper2)"}}>
            <div className="scan" id="scan"></div>
            <div id="tiles" className="absolute inset-0"></div>
            <div id="result" className="hidden absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-2 justify-between">
              <div className="flex flex-wrap gap-1.5">
                <span className="chip show"><b>6 pages</b> · 8.5×11</span><span className="chip show"><span className="ok">●</span> 0 overflow</span><span className="chip show"><span className="warn">●</span> 7 photos under 150 ppi</span>
              </div>
              <div className="flex gap-2">
                <a className="btn btn-ghost" style={{height: "36px", fontSize: "13px"}} data-flip="16ft" href="#" target="_blank" rel="noopener">Open flipbook</a>
                <a className="btn btn-ink" style={{height: "36px", fontSize: "13px"}} href="/brochure-demo/out/16ft-studio--simplify-further.pdf" target="_blank" rel="noopener">View PDF</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center mb-6"><div className="seg" role="group">
        <button type="button" data-kit="sf" aria-pressed={true}>Simplify Further kit</button>
        <button type="button" data-kit="hp" aria-pressed={false}>Harbor &amp; Pine sample kit</button>
      </div></div>
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4" id="pages"></div>
      <p className="text-center text-[12px] muted mt-4">Actual pages from the demo render (6 × 8.5″×11″). Photos come from the builder’s public listing.</p>
      <div className="flex flex-wrap justify-center gap-2 mt-5">
        <a className="btn btn-ghost" style={{height: "40px", fontSize: "14px"}} id="openFlip" data-flip="16ft" href="#" target="_blank" rel="noopener">Open flipbook</a>
        <a className="btn btn-ink" style={{height: "40px", fontSize: "14px"}} id="openPdf" href="/brochure-demo/out/16ft-studio--simplify-further.pdf" target="_blank" rel="noopener">View PDF</a>
        <a className="btn btn-ghost" style={{height: "40px", fontSize: "14px"}} id="pdfShop" href="/brochure-demo/out/16ft-studio--simplify-further--print-shop-bleed.pdf" target="_blank" rel="noopener">Bleed PDF</a>
      </div>
    </div>

    {/* AGENT DEMO */}
    <div id="demoAgent" className="mt-10 hidden">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <div className="font-semibold text-[18px]" id="agTitle">1660 S Highway A1A #122 · Matthew Pfohl</div>
          <p className="muted text-[14px] mt-1">The finished brochure. Browse the pages below, or open the book.</p>
        </div>
      </div>
      <div className="spread max-w-4xl mx-auto mb-8">
        <div className="spread-inner relative grid grid-cols-2 gap-[2px] mx-auto" style={{maxWidth: "820px"}}>
          <img className="pg w-full" id="agIdleL" src="/brochure-demo/out/web/a1a-122/p1.jpg" alt="Brochure cover: 1660 S Highway A1A #122" style={{borderRadius: "8px 2px 2px 8px"}} />
          <img className="pg w-full" id="agIdleR" src="/brochure-demo/out/web/a1a-122/p2.jpg" alt="Brochure page 2" style={{borderRadius: "2px 8px 8px 2px"}} />
        </div>
      </div>
      <div className="flex justify-center mb-6"><div className="seg" role="group" aria-label="Choose a brochure">
        <button type="button" data-book="a1a" aria-pressed={true}>1660 S Highway A1A #122</button>
        <button type="button" data-book="lake" aria-pressed={false}>220 Lake Shore DR #1008</button>
      </div></div>
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-4" id="agPages"></div>
      <p className="text-center text-[12px] muted mt-4" id="agNote">Actual pages from the finished brochure (14 × 8.5″×11″). Listed by Matthew Pfohl, Active Life Properties, LLC. Photos supplied for this sample.</p>
      <div className="flex flex-wrap justify-center gap-2 mt-5">
        <a className="btn btn-ghost" style={{height: "40px", fontSize: "14px"}} id="agOpen" data-flip="a1a3d" href="#" target="_blank" rel="noopener">Open brochure</a>
        <a className="btn btn-ink" style={{height: "40px", fontSize: "14px"}} id="agPdf" href="/brochure-demo/out/a1a-122.pdf" target="_blank" rel="noopener">View PDF</a>
      </div>
    </div>
  </div>
</section>



{/* PRICING */}
<section id="pricing" className="m-sec">
  <div className="m-wrap">
    <div className="text-center max-w-3xl mx-auto">
      <div className="eyebrow rv">Launch pricing</div>
      <h2 className="m-h2 mt-4 rv" style={{"--d": "60ms"}}>Pay per brochure. <mark className="hl">No subscription</mark>.</h2>
      <p className="muted mt-3 rv" style={{"--d": "90ms"}}>The more you buy, the cheaper it gets.</p>
    </div>
    <div className="m-buy rv">
      <div className="m-buy-main">
        <div className="m-inv-top">
          <small>Brochure order</small>
          <div className="m-qty" role="group" aria-label="Number of brochures">
            <button type="button" id="pqMinus" aria-label="Fewer brochures">−</button>
            <input id="pqQty" inputMode="numeric" maxLength={3} autoComplete="off" aria-label="Brochures" defaultValue="1" />
            <button type="button" id="pqPlus" aria-label="More brochures">+</button>
          </div>
        </div>
        <table className="m-lines" aria-live="polite">
          <tbody>
            <tr><td id="pqDesc">1 brochure · $25 each</td><td id="pqPay">$25</td></tr>
            <tr className="note" id="pqCoverRow" hidden><td colSpan={2} id="pqCover"></td></tr>
            <tr className="save" id="pqSaveRow" hidden><td>You save</td><td id="pqSave"></td></tr>
            <tr className="total"><td>Total</td><td id="pqTotal">$25</td></tr>
          </tbody>
        </table>
        <p className="m-inv-foot">A pack is a one-time purchase.</p>
        <div className="m-inv-act"><button type="button" className="btn btn-accent" data-lead-open>Book a demo</button></div>
      </div>
      <aside className="m-life">
        <div className="m-inv-top">
          <span className="m-life-brand">
            <img src="/assets/favicon.svg" alt="" />
            <span><small>Foliostead</small><b>Founding 100 lifetime access</b></span>
          </span>
        </div>
        <table className="m-lines">
          <tbody>
            <tr><td>Seats 1–25</td><td>$599</td></tr>
            <tr><td>Seats 26–100</td><td>$999</td></tr>
            <tr className="total"><td>Today</td><td id="foundingToday">$599</td></tr>
          </tbody>
        </table>
        <p className="m-inv-foot">One-time. One account, unlimited brochures. 3D rooms are extra.</p>
        <div className="m-inv-act"><a className="btn btn-ghost" id="foundingBuy" href="https://buy.stripe.com/cNidR8dp85P3e3A3CvgjC01">Buy a seat</a></div>
      </aside>
    </div>
    <div className="m-incl rv"><span>Print-ready PDF, any length</span><span>Flipbook link</span><span>QR code</span><span>Your brand kit</span></div>
    <p className="text-center text-[13.5px] muted mt-5 max-w-2xl mx-auto rv">3D add-on $15 per room. Print add-ons are priced per property: premium paper from $120 for 25 copies, rush 48-hour +$15, custom template $199 one-time. Launch pricing, print costs may vary. <a className="underline" href="/pricing#quote">Open the quote tool</a>.</p>
    {/* v2.2: the three "planned" monthly plan tiles are replaced by one pay-as-you-go credits card (same dashed style) */}
    <div className="text-center mt-12 rv"><span className="m-tag soon" style={{display: "inline-flex"}}>Do it yourself</span><div className="font-semibold text-[17px] mt-3">Or do it yourself, pay as you go</div></div>
    <div className="m-plans m-credits">
      <div className="m-plan m-credit rv">
        <div className="mc-col mc-main">
          <small className="mc-k">Pay as you go · credits</small>
          <div className="mc-price"><b>$10</b><span>minimum top-up · 1 credit = $0.01</span></div>
          <p>Pay only for what you make. Purchased credits never expire.</p>
        </div>
        <div className="mc-col">
          <small className="mc-k">What a brochure costs</small>
          <ul className="mc-list">
            <li><span>Standard brochure</span><b>about $2.81</b></li>
            <li><span>3D add-on</span><b>$15 per room</b></li>
            <li><span>Free tier</span><b>200 credits a month</b></li>
          </ul>
          <p className="mc-sub">Free: any length, 2 live brochures with a badge. Pay as you go is any length too.</p>
        </div>
        <div className="mc-col">
          <small className="mc-k">Top-up packs</small>
          <div className="mc-packs"><span>$20 = 2,100 (+5%)</span><span>$50 = 5,500 (+10%)</span><span>$100 = 11,500 (+15%)</span><span>$250 = 30,000 (+20%)</span></div>
          <a className="mc-link" href="/pricing">See credits &amp; pricing →</a>
        </div>
      </div>
    </div>
    <p className="text-center text-[13.5px] mt-6 rv"><span className="m-tag soon" style={{display: "inline-flex", marginRight: "8px"}}>New in v2</span>Using an AI agent? Pay as you go with prepaid credits, from $10. <a className="underline font-semibold" href="/pricing">See credits &amp; pricing</a> · <a className="underline font-semibold" href="/agents">Build from your agent</a></p>
  </div>
</section>

{/* FAQ */}
<section id="faq" className="m-sec" style={{background: "var(--paper2)", borderTop: "1px solid var(--line)"}}>
  <div className="max-w-3xl mx-auto px-5">
    <div className="text-center"><div className="eyebrow rv">FAQ</div><h2 className="m-h2 mt-4 rv" style={{"--d": "60ms"}}>Questions, <mark className="hl">answered</mark>.</h2></div>
        <div className="mt-10 space-y-3" id="faqList">
      <details className="card px-6 py-5 rv"><summary className="flex justify-between items-center gap-4 font-semibold text-[16px]">Is this live?<span className="plus text-[22px] leading-none muted">+</span></summary><p className="muted text-[15px] mt-3 leading-relaxed">The waitlist and demo forms save your request. The sample books on this page still run in your browser.</p></details>
      <details className="card px-6 py-5 rv"><summary className="flex justify-between items-center gap-4 font-semibold text-[16px]">What’s live today, and what’s coming?<span className="plus text-[22px] leading-none muted">+</span></summary><p className="muted text-[15px] mt-3 leading-relaxed">Live now: the brochure PDF at any length, the online flipbook, the interactive 360° view with nearby-place pills, QR codes and share links, brand kits, and a demo lead form with showing requests. Coming soon: auto-reply emails, follow-up series, agent alerts, analytics, and pasting a listing link.</p></details>
      <details className="card px-6 py-5 rv"><summary className="flex justify-between items-center gap-4 font-semibold text-[16px]">How does pay-per-brochure work?<span className="plus text-[22px] leading-none muted">+</span></summary><p className="muted text-[15px] mt-3 leading-relaxed">Buy a pack and use it when a listing comes in. 1 to 3 brochures are $25 each. A 7-pack is $100, a 20-pack is $250, and a 50-pack is $500. Past 50, each extra brochure is $10. Founding 100 is one-time lifetime access: seats 1–25 are $599, seats 26–100 are $999. One account, unlimited brochures. 3D rooms are extra, $15 per room. A brochure is one listing, any length. Anything you have not used stays available. Doing it yourself is separate: prepaid credits from $10 (1 credit = $0.01).</p></details>
      <details className="card px-6 py-5 rv"><summary className="flex justify-between items-center gap-4 font-semibold text-[16px]">Can you print it?<span className="plus text-[22px] leading-none muted">+</span></summary><p className="muted text-[15px] mt-3 leading-relaxed">Yes. Print add-ons are priced per property, from $75 for 25 copies on standard stock, with premium and luxury paper options. Launch pricing, print costs may vary.</p></details>
      <details className="card px-6 py-5 rv"><summary className="flex justify-between items-center gap-4 font-semibold text-[16px]">Do you scrape Zillow or Realtor.com?<span className="plus text-[22px] leading-none muted">+</span></summary><p className="muted text-[15px] mt-3 leading-relaxed">No. Their terms prohibit automated collection. You paste a page you own or have rights to, or we use your broker’s licensed MLS feed once it’s available.</p></details>
      <details className="card px-6 py-5 rv"><summary className="flex justify-between items-center gap-4 font-semibold text-[16px]">Is the layout really locked?<span className="plus text-[22px] leading-none muted">+</span></summary><p className="muted text-[15px] mt-3 leading-relaxed">Yes. AI fills a facts file and writes copy inside hard character limits. A code-locked template does the design, and a proof checks overflow, fonts and photo resolution.</p></details>
      <details className="card px-6 py-5 rv"><summary className="flex justify-between items-center gap-4 font-semibold text-[16px]">Which fold types do you offer?<span className="plus text-[22px] leading-none muted">+</span></summary><p className="muted text-[15px] mt-3 leading-relaxed">Letter tri-fold, gatefold, double gatefold, accordion (Z), double parallel and French fold. Premium templates for each are rolling out.</p></details>
      <details className="card px-6 py-5 rv"><summary className="flex justify-between items-center gap-4 font-semibold text-[16px]">Who is the listing agent on the Jupiter brochure?<span className="plus text-[22px] leading-none muted">+</span></summary><p className="muted text-[15px] mt-3 leading-relaxed">Matthew Pfohl of Active Life Properties, LLC. The home is 1660 S Highway A1A #122, MLS R11132447. 220 Lake Shore DR #1008 in Lake Park is his other finished brochure. The brochure is a Foliostead sample, not an official brokerage document.</p></details>
    </div>
  </div>
</section>

{/* FINAL CTA */}
<section id="waitlist" className="m-sec" style={{paddingBottom: "72px"}}>
  <div className="m-wrap">
    <div className="m-cta rv">
      <h2 className="m-h2" style={{color: "#fff"}}>Your next <span className="tw-word" id="twCta">listing</span><span className="tw-caret" aria-hidden={true}></span><br />deserves a better brochure.</h2>
      <p className="mt-5 mx-auto max-w-xl" style={{color: "rgba(255,255,255,.7)", fontSize: "17px"}}>Start free. Your first brochure is on us. We’re onboarding a small group of agents and builders.</p>
      <form id="wl" className="mt-8 max-w-xl mx-auto grid sm:grid-cols-[1fr_auto] gap-2 text-left" noValidate>
        <input className="field" type="email" id="wlEmail" placeholder="you@company.com" required aria-label="Email" autoComplete="email" />
        <select className="field sm:w-[200px]" id="wlRole" aria-label="I am a"><option>Real estate agent</option><option>Tiny home builder</option><option>Dealer</option><option>Brokerage</option></select>
        <input name="company" tabIndex={-1} autoComplete="off" aria-hidden={true} style={{position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: "0"}} />
        <button className="btn btn-accent shine sm:col-span-2" type="submit">Join the waitlist <span className="arrow-r">→</span></button>
        <p className="text-[12px] sm:col-span-2" style={{color: "rgba(255,255,255,.55)"}}>We’ll save your email and follow up when a seat opens.</p>
        <p id="wlErr" className="hidden text-[13px] sm:col-span-2" style={{color: "#ffb089"}}>Enter a valid email.</p>
      </form>
      <div id="wlThanks" className="hidden mt-8" role="status" aria-live="polite"><div className="mx-auto w-12 h-12 rounded-full grid place-items-center text-[22px]" style={{background: "var(--accent)", color: "#fff"}}>✓</div><div className="font-semibold text-[18px] mt-4">You’re on the list.</div><p className="text-[14px] mt-1" style={{color: "rgba(255,255,255,.65)"}}>We’ll follow up when your account is ready.</p></div>
      <div className="mt-6"><button type="button" className="btn btn-ghost" data-lead-open style={{background: "transparent", color: "#fff", borderColor: "rgba(255,255,255,.3)"}}>Or book a demo</button></div>
    </div>
  </div>
</section>
</main>

<footer className="py-10 text-[13px] muted m-foot" style={{borderTop: "1px solid var(--line)"}}>
  <div className="max-w-6xl mx-auto px-5 flex flex-col md:flex-row gap-3 justify-between">
    <span>Foliostead · property brochures, leads and follow-up · launch pricing, November 2026</span>
    <span><a href="#demos">Demos</a> · <a href="#pricing">Pricing</a> · <a href="/any-brand">Any brand</a> · <a href="/agents">AI agents</a> · <a href="/pricing">Credits</a> · <a href="/whats-new.html">What’s new</a> · <a href="/dashboard">Dashboard</a></span>
  </div>
</footer>
<div id="printStack" aria-hidden={true}></div>


      <HomeLead />
      <HomeRuntime />
    </div>
  );
}
