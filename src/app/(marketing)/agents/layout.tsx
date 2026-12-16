export default function AgentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="v2p">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
      />
      <link rel="stylesheet" href="/v2/v2.css" />
      <link rel="stylesheet" href="/assets/auth-sheet.css" />
      <style>{`
        .v2p {
          --paper: #F6F5F1; --paper2: #EFEDE7; --ink: #0C0D0F; --muted: #6B6E73;
          --line: rgba(12,13,15,.10); --card: #fff; --accent: #FF5A1F; --accent-soft: #FFE6DC;
          font-family: Inter, system-ui, sans-serif; background: var(--paper); color: var(--ink);
          line-height: 1.5; -webkit-font-smoothing: antialiased;
        }
        .v2p, .v2p * { box-sizing: border-box; }
        .v2p a { color: inherit; }
        .v2p h1, .v2p h2, .v2p h3, .v2p p { margin: 0; }
        .v2p .nav nav span.on, .v2p .navpanel span.on { color: var(--ink); font-weight: 600; }
      `}</style>
      {children}
    </div>
  );
}
