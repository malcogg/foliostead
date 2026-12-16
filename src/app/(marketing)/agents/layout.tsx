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
        .v2p { font-family: Inter, system-ui, sans-serif; background: #F6F5F1; color: #0C0D0F; line-height: 1.5; -webkit-font-smoothing: antialiased; }
        .v2p a { color: inherit; }
        .v2p h1, .v2p h2, .v2p h3, .v2p p { margin: 0; }
        .v2p .nav nav span.on, .v2p .navpanel span.on { color: var(--ink); font-weight: 600; } }
      `}</style>
      {children}
    </div>
  );
}
