"use client";

import Link from "next/link";

import { useState } from "react";

const links = [
  ["/#tour", "Tour"],
  ["/#demos", "Demos"],
  ["/agents", "AI agents"],
  ["/pricing", "Credits & pricing"],
  ["/#faq", "FAQ"],
  ["/dashboard", "Dashboard"],
  ["/whats-new.html", "What’s new in v2"],
] as const;

export function AgentsNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav" id="nav">
      <div className="wrap bar">
        <Link className="logo" href="/">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
            <rect x="5" y="3" width="18" height="24" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M23 3l4 4v20a2 2 0 01-2 2H9" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="9" y="8" width="10" height="7" rx="1" fill="#FF5A1F" />
            <path d="M9 19h10M9 22.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Foliostead
        </Link>
        <nav aria-label="Main">
          {links.map(([href, label]) =>
            href === "/agents" ? (
              <span key={href} className="on">
                {label}
              </span>
            ) : (
              <a key={href} href={href}>
                {label}
              </a>
            ),
          )}
        </nav>
        <div className="right">
          <Link className="btn btn-ink btn-sm" href="/sign-up">
            Start free
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-sm burger"
            aria-expanded={open}
            aria-controls="navpanel"
            aria-label="Open menu"
            style={{ width: 38, padding: 0 }}
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>
      <div className={`navpanel wrap${open ? " open" : ""}`} id="navpanel">
        {links.map(([href, label]) =>
          href === "/agents" ? (
            <span key={href} className="on">
              {label}
            </span>
          ) : (
            <a key={href} href={href}>
              {label}
            </a>
          ),
        )}
      </div>
    </header>
  );
}

const snippets = {
  claude: (
    <pre className="code">
      <span className="c"># Claude Code: one command</span>
      {"\n"}
      claude mcp add --transport http foliostead https://foliostead.app/mcp \{"\n"}
      {"  "}--header &quot;Authorization: Bearer $FOLIOSTEAD_API_KEY&quot;{"\n\n"}
      <span className="c"># Claude app: Settings → Connectors → Add custom connector</span>
      {"\n"}
      <span className="k">Name</span>
      {"  Foliostead\n"}
      <span className="k">URL</span>
      {"   "}
      <span className="s">https://foliostead.app/mcp</span>
      {"\n"}
      <span className="c"># then sign in with your Foliostead account (wallet is linked)</span>
    </pre>
  ),
  chatgpt: (
    <pre className="code">
      <span className="c"># ChatGPT: Settings → Connectors → Add custom connector (developer mode)</span>
      {"\n"}
      <span className="k">Name</span>
      {"            Foliostead\n"}
      <span className="k">MCP server URL</span>
      {"  "}
      <span className="s">https://foliostead.app/mcp</span>
      {"\n"}
      <span className="k">Auth</span>
      {"            Sign in with Foliostead (OAuth)\n\n"}
      <span className="c"># then in a chat: &quot;Use Foliostead to make a brochure from this listing: …&quot;</span>
    </pre>
  ),
  cursor: (
    <pre className="code">
      {"{\n  "}
      <span className="k">&quot;mcpServers&quot;</span>: {"{\n    "}
      <span className="k">&quot;foliostead&quot;</span>: {"{\n      "}
      <span className="k">&quot;url&quot;</span>: <span className="s">&quot;https://foliostead.app/mcp&quot;</span>,{"\n      "}
      <span className="k">&quot;headers&quot;</span>: {"{\n        "}
      <span className="k">&quot;Authorization&quot;</span>: <span className="s">&quot;Bearer ${"{"}env:FOLIOSTEAD_API_KEY{"}"}&quot;</span>
      {"\n      }\n    }\n  }\n}"}
    </pre>
  ),
  any: (
    <pre className="code">
      {"{\n  "}
      <span className="k">&quot;mcpServers&quot;</span>: {"{\n    "}
      <span className="k">&quot;foliostead&quot;</span>: {"{\n      "}
      <span className="k">&quot;type&quot;</span>: <span className="s">&quot;http&quot;</span>,{"\n      "}
      <span className="k">&quot;url&quot;</span>: <span className="s">&quot;https://foliostead.app/mcp&quot;</span>,{"\n      "}
      <span className="k">&quot;headers&quot;</span>: {"{ "}
      <span className="k">&quot;Authorization&quot;</span>: <span className="s">&quot;Bearer fs_live_YOUR_KEY&quot;</span>
      {" }\n    }\n  }\n}"}
    </pre>
  ),
} as const;

const tabs = [
  ["claude", "Claude", "Claude Code (terminal) or Claude app"],
  ["chatgpt", "ChatGPT", "ChatGPT custom connector"],
  ["cursor", "Cursor", "~/.cursor/mcp.json"],
  ["any", "Any MCP client", "Generic remote MCP config"],
] as const;

export function ConnectTabs() {
  const [tab, setTab] = useState<(typeof tabs)[number][0]>("claude");
  return (
    <>
      <div style={{ marginTop: 30 }}>
        <div className="tabs" role="tablist" aria-label="Client" id="tabs">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              onClick={(event) => {
                setTab(id);
                event.currentTarget.dataset.picked = id;
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="narrow" style={{ maxWidth: 760 }}>
        {tabs.map(([id, , file]) => (
          <div key={id} className="snip" role="tabpanel" hidden={tab !== id}>
            <div className="snip-file">
              <span>{file}</span>
              <span>MCP endpoint: foliostead.app/mcp</span>
            </div>
            {snippets[id]}
          </div>
        ))}
        <p className="snip-note">
          Example config for the product concept. Exact setup steps and sign-in method (API key or OAuth) vary by client and will be confirmed at launch. Keys are created in your dashboard under{" "}
          <a href="/app/settings?tab=api" style={{ textDecoration: "underline" }}>
            API keys / MCP
          </a>
          .
        </p>
      </div>
    </>
  );
}
