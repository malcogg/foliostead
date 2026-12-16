import type { Metadata } from "next";
import Script from "next/script";
import { AgentsNav, ConnectTabs } from "./chrome";

export const metadata: Metadata = {
  title: "Foliostead — Build brochures from your AI agent",
  description:
    "Connect Claude, ChatGPT or Cursor to Foliostead with one MCP endpoint and let your agent import a listing, generate a brochure, host it, and collect leads. Prepaid credits, quote before you spend.",
};

/** Kept until the no-cap reword commit, so the first port matches the live page. */
const generateCopy =
  "Build the brochure from a property and a template: up to 20 pages, standard or premium, optional 3D and nearby places. Free is capped at 10. Always supports a price quote first.";

export default function AgentsPage() {
  return (
    <>
      <div className="v2-banner">
        <b>New</b>
        <span>Use Foliostead from your AI agent: Claude, ChatGPT, Cursor</span>
        <a href="#connect">Connect your agent →</a>
        <span className="sep">·</span>
        <a href="/pricing">Prepaid credits</a>
        <span className="sep">·</span>
        <a href="/whats-new.html">What’s new in v2</a>
      </div>
      <AgentsNav />
      <main>
        <section className="hero">
          <div className="wrap">
            <div className="eyebrow">For AI agents · MCP</div>
            <h1 className="h1">
              Build brochures from your <span className="hl" style={{ whiteSpace: "nowrap" }}>AI&nbsp;agent</span>
            </h1>
            <p className="lede">
              Everyone has an agent now. Point yours at Foliostead and it can turn a listing into a magazine-quality brochure, host it, embed it on your site, and bring back the leads.
            </p>
            <div className="cta-row">
              <a className="btn btn-accent" href="#skill">
                Get the free skill <span>→</span>
              </a>
              <a className="btn btn-ghost" href="#connect">
                See the connect snippet
              </a>
            </div>
            <div className="pills" aria-label="Works with">
              <span className="pill">Claude</span>
              <span className="pill">ChatGPT</span>
              <span className="pill">Cursor</span>
              <span className="pill">Grok</span>
              <span className="pill">Any MCP client</span>
            </div>
            <p className="note">
              One endpoint: <code>foliostead.app/mcp</code> · Prepaid credits, no subscription · Your agent sees the price before it spends
            </p>
          </div>
        </section>

        <section className="sec alt" id="how">
          <div className="wrap center">
            <div className="eyebrow">How it works</div>
            <h2 className="h2">
              Three steps. Then your agent <span className="hl">does the rest</span>.
            </h2>
            <div className="grid g3">
              <div className="card">
                <span className="num">1</span>
                <h3>Connect</h3>
                <p>
                  Create an API key (with spending caps) or sign in, and add <code>foliostead.app/mcp</code> to Claude, ChatGPT or Cursor. Takes about a minute.
                </p>
              </div>
              <div className="card">
                <span className="num">2</span>
                <h3>Ask</h3>
                <p>“Make a brochure for this listing.” Your agent imports the property, writes the copy with your own model, and asks Foliostead for a price quote.</p>
              </div>
              <div className="card">
                <span className="num">3</span>
                <h3>Publish</h3>
                <p>Approve the quote. You get a hosted link, an embed for your website, a QR code, and a lead form that alerts you instantly.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="connect">
          <div className="wrap center">
            <div className="eyebrow">Connect</div>
            <h2 className="h2">
              One endpoint. <span className="hl">Any</span> agent.
            </h2>
            <p className="lede">Copy the snippet for your client. Add your key and you’re connected.</p>
            <ConnectTabs />
          </div>
        </section>

        <section className="sec alt" id="tools">
          <div className="wrap center">
            <div className="eyebrow">The tools</div>
            <h2 className="h2">
              Five tools your agent <span className="hl">already understands</span>.
            </h2>
            <p className="lede">Reads are free. Paid tools always return a quote first, and every response includes your balance.</p>
            <div className="grid g3" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              <div className="card tool">
                <code>import_listing(url)</code>
                <p>Paste a listings page or a single listing URL. Foliostead finds the properties, you pick one, and its facts and photos come in. Only for pages you own or have rights to.</p>
                <div className="cr">9 credits to discover · 16 per property</div>
              </div>
              <div className="card tool">
                <code>list_templates</code>
                <p>See the available brochure templates and what each is best for. The templates themselves stay locked on our server, so every brochure comes out designed.</p>
                <div className="cr">Free</div>
              </div>
              <div className="card tool">
                <code>generate_brochure</code>
                <p>{generateCopy}</p>
                <div className="cr">15 credits per page + options</div>
              </div>
              <div className="card tool">
                <code>get_embed_code</code>
                <p>Get the one-line embed and the hosted link (foliostead.app/b/…) to drop on your own website, plus the QR code.</p>
                <div className="cr">Free</div>
              </div>
              <div className="card tool">
                <code>get_leads</code>
                <p>Read the leads that came in through the brochure’s form, with status and follow-up state, so your agent can summarise or route them.</p>
                <div className="cr">Free · each new lead is 10 credits</div>
              </div>
              <div className="card ink tool">
                <code style={{ background: "rgba(255,255,255,.1)", color: "#fff" }}>+ helpers</code>
                <p>
                  <code>get_balance</code>, <code>quote</code>, <code>update_brochure</code>, <code>publish_brochure</code>, <code>unpublish_brochure</code>. Balance and quotes are free; the first 3 re-renders in 30 days are free.
                </p>
                <div className="cr">
                  <a href="/pricing#quote" style={{ textDecoration: "underline" }}>
                    See every credit price →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="chat">
          <div className="wrap center">
            <div className="eyebrow">What it looks like</div>
            <h2 className="h2">
              Your agent <span className="hl">quotes</span> before it spends.
            </h2>
            <p className="lede">Illustration of a typical conversation. No surprises: nothing is charged until you approve the quote.</p>
            <div className="chatwrap" role="img" aria-label="Illustration of an agent conversation with a price quote">
              <div className="chathead">
                <span>Your AI agent · example conversation</span>
                <span className="tag">Product illustration</span>
              </div>
              <div className="chatbody">
                <div className="msg u">Make a 10-page brochure for 1660 S Highway A1A #122 and put it on our website.</div>
                <div className="toolcall">
                  <b>foliostead.import_listing</b>(url: &quot;…/1660-s-highway-a1a-122&quot;) → found 1 property, 24 photos <span style={{ color: "#6B6E73" }}>· 25 credits</span>
                </div>
                <div className="msg a">Imported. I’ve written the copy using my own model, so there’s no AI-copy charge. Let me get a price before building.</div>
                <div className="toolcall">
                  <b>foliostead.generate_brochure</b>(template: &quot;coastal&quot;, pages: 10, nearby: true, quote: true)
                </div>
                <div className="quote">
                  <div className="qh">
                    <span>Price quote</span>
                    <span>No charge yet</span>
                  </div>
                  <div className="row">
                    <span>10 pages × 15</span>
                    <b>150</b>
                  </div>
                  <div className="row">
                    <span>Nearby places</span>
                    <b>66</b>
                  </div>
                  <div className="row">
                    <span>Agent-written copy</span>
                    <b>0</b>
                  </div>
                  <div className="tot">
                    <span>Total</span>
                    <span>216 credits ($2.16)</span>
                  </div>
                  <div className="bal">Wallet balance: 2,275 credits · needs your confirmation (over 200)</div>
                </div>
                <div className="msg a">That’s 216 credits, about $2.16. Want me to go ahead?</div>
                <div className="msg u">Yes, go.</div>
                <div className="toolcall">
                  <b>foliostead.generate_brochure</b>(…, confirm_token: &quot;…&quot;) → <span style={{ color: "#1b8f4f" }}>credits_charged: 216 · balance: 2,059</span>
                </div>
                <div className="msg a">
                  Done. Your brochure is live at <b>foliostead.app/b/…</b>. I’ve also added the embed to your listing page. I’ll tell you when the first lead comes in.
                </div>
              </div>
              <div className="chatfoot">Illustration only. Names, numbers and wording are examples, not a screenshot of the product.</div>
            </div>
          </div>
        </section>

        <section className="sec alt" id="hosting">
          <div className="wrap center">
            <div className="eyebrow">What we host</div>
            <h2 className="h2">
              Your agent builds. <span className="hl">We keep it running</span>.
            </h2>
            <p className="lede">The templates and the design stay on our server, so the output is always on-brand. What you pay for after the build is the part that has to stay up.</p>
            <div className="grid g4">
              <div className="card">
                <h3>Hosted link</h3>
                <p>A fast, shareable page and flipbook for every brochure, with a QR code.</p>
              </div>
              <div className="card">
                <h3>Embed code</h3>
                <p>One line to put the brochure on your own website or listing page.</p>
              </div>
              <div className="card">
                <h3>Lead capture</h3>
                <p>Info requests and showing requests, with an instant alert and a first auto-reply.</p>
              </div>
              <div className="card">
                <h3>Analytics & follow-ups</h3>
                <p>Views, hot leads, and follow-up emails on day 1, 3, 7 and 14. Pay per use.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sec" id="skill">
          <div className="wrap">
            <div className="cta">
              <div className="tag dark" style={{ marginBottom: 18 }}>
                Free
              </div>
              <h2 className="h2">
                Start with the <span style={{ color: "#FF5A1F" }}>free skill</span>.
              </h2>
              <p>A skill file that teaches your agent how to use Foliostead: when to quote, how to read a listing, what makes a good brochure. Drop it into your agent, no account needed to read it.</p>
              <div className="cta-row">
                <a className="btn btn-accent" href="/downloads/foliostead-skill/SKILL.md" download>
                  Download the skill <span>↓</span>
                </a>
                <a className="btn btn-ghost" href="/pricing">
                  See credit pricing
                </a>
              </div>
              <p style={{ fontSize: 13, marginTop: 22, color: "rgba(255,255,255,.5)" }}>
                Works with Claude, Cursor and other agents that read SKILL.md files. A draft of the launch skill. API keys are not issued yet.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <span>Foliostead · property brochures, leads and follow-up</span>
          <span>
            <a href="/">Home</a> · <span style={{ textDecoration: "underline" }}>AI agents</span> · <a href="/pricing">Credits & pricing</a> · <a href="/dashboard">Dashboard</a> · <a href="/whats-new.html">What’s new</a>
          </span>
        </div>
      </footer>
      <Script src="/assets/auth-sheet.js" strategy="afterInteractive" />
    </>
  );
}
