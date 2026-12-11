const steps = [
  {
    n: "01",
    title: "Paste a listing",
    body: "Start from a page you own, a CSV, or photos you have the rights to use.",
  },
  {
    n: "02",
    title: "Confirm the facts",
    body: "Price, beds, and photos stay as you approved them. Nothing is invented.",
  },
  {
    n: "03",
    title: "Share one link",
    body: "A print-ready PDF, a flipbook, and a short link for the interactive brochure.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <a href="#top" className="text-sm font-semibold tracking-tight">
            Foliostead
          </a>
          <nav className="flex items-center gap-6 text-sm text-muted">
            <a href="#how" className="hover:text-foreground">
              How it works
            </a>
            <a href="#pricing" className="hidden hover:text-foreground sm:inline">
              Pricing
            </a>
            <a
              href="#pricing"
              className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
            >
              Start free
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid w-full max-w-5xl items-center gap-12 px-6 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
          <div>
            <p className="text-sm font-medium tracking-wide text-accent uppercase">
              For agents and home builders
            </p>
            <h1 className="mt-4 max-w-xl text-5xl font-semibold tracking-tight text-balance">
              Turn any listing into a brochure.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-8 text-muted">
              A magazine-quality brochure, an interactive flipbook, and a short
              link you can send. One listing in, one share link out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#pricing"
                className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white"
              >
                Start free
              </a>
              <a
                href="#how"
                className="rounded-full border border-line bg-white px-5 py-3 text-sm font-semibold"
              >
                See how it works
              </a>
            </div>
            <p className="mt-4 text-sm text-muted">
              Pay as you go from $10. About $2.81 a brochure.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <article className="rounded-2xl border border-line bg-white p-5">
              <p className="text-xs font-medium tracking-wide text-muted uppercase">
                Sample brochure
              </p>
              <div className="mt-4 aspect-[3/4] rounded-xl bg-[#0c0d0f] p-6 text-white">
                <p className="text-xs tracking-[0.2em] text-white/60 uppercase">
                  Folio
                </p>
                <p className="mt-8 text-3xl font-semibold tracking-tight">
                  Harbor residence
                </p>
                <p className="mt-2 text-sm text-white/70">
                  8 pages · print PDF · flipbook
                </p>
                <div className="mt-10 h-px bg-white/20" />
                <p className="mt-4 font-mono text-xs text-white/70">
                  foliostead.app/b/sample
                </p>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-lg bg-background px-2 py-3">
                  <dt className="text-muted">PDF</dt>
                  <dd className="mt-1 font-semibold">8 pages</dd>
                </div>
                <div className="rounded-lg bg-background px-2 py-3">
                  <dt className="text-muted">Flipbook</dt>
                  <dd className="mt-1 font-semibold">Share link</dd>
                </div>
                <div className="rounded-lg bg-background px-2 py-3">
                  <dt className="text-muted">3D</dt>
                  <dd className="mt-1 font-semibold">Hosted</dd>
                </div>
              </dl>
            </article>
          </div>
        </section>

        <section id="how" className="border-t border-line">
          <div className="mx-auto w-full max-w-5xl px-6 py-20">
            <h2 className="text-3xl font-semibold tracking-tight">
              How it works
            </h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <li
                  key={step.n}
                  className="rounded-2xl border border-line bg-white p-6"
                >
                  <p className="font-mono text-sm text-accent">{step.n}</p>
                  <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="pricing" className="border-t border-line">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-20 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">
                Pay as you go
              </h2>
              <p className="mt-3 max-w-xl text-muted">
                Top up from $10. A standard brochure is about $2.81. Free
                accounts start with 200 credits a month.
              </p>
            </div>
            <p className="text-sm text-muted">Starter homepage · dashboard next</p>
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-line">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6 text-sm text-muted">
          <p>Foliostead</p>
          <p>foliostead.app</p>
        </div>
      </footer>
    </div>
  );
}
