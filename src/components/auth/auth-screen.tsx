import Link from "next/link";

/** Clerk appearance for the paper page. The card has no shadow so it sits on #F6F5F1. */
export const authAppearance = {
  variables: {
    colorPrimary: "#FF5A1F",
    colorBackground: "#F6F5F1",
    colorText: "#0C0D0F",
    colorInputBackground: "#FFFFFF",
    colorInputText: "#0C0D0F",
    fontFamily: "var(--font-dm-sans), system-ui, sans-serif",
    borderRadius: "12px",
  },
  elements: {
    rootBox: "w-full max-w-[400px]",
    cardBox: { boxShadow: "none", width: "100%" },
    card: { boxShadow: "none", backgroundColor: "#F6F5F1" },
    headerTitle: { fontFamily: "var(--font-fraunces), Georgia, serif", fontWeight: 350 },
  },
};

const wordmark =
  "font-serif text-[28px] font-[350] leading-none tracking-[-0.03em] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

export function AuthScreen({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-w-0 overflow-x-clip bg-paper font-dm text-ink min-[900px]:grid min-[900px]:h-dvh min-[900px]:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] min-[900px]:overflow-hidden">
      <section className="hidden h-dvh min-w-0 flex-col bg-ink px-10 py-10 text-paper min-[900px]:flex min-[1200px]:px-14">
        <Link href="/" className={`${wordmark} text-paper`}>
          Foliostead
        </Link>
        <span className="mt-5 block h-px w-10 bg-accent" aria-hidden />
        <figure className="mt-8 flex min-h-0 flex-1 flex-col">
          <img
            src="/assets/listings/lake-shore-1008/living.webp"
            alt="Living room at 220 Lake Shore DR #1008"
            className="min-h-0 w-full flex-1 object-cover"
          />
          <figcaption className="mt-4 shrink-0 text-[13px] tracking-[0.08em] text-white/70">
            220 Lake Shore DR #1008
          </figcaption>
        </figure>
      </section>
      <section className="flex min-h-dvh min-w-0 flex-col">
        <header className="px-6 pt-7 min-[900px]:hidden">
          <Link href="/" className={`${wordmark} text-[22px] text-ink`}>
            Foliostead
          </Link>
        </header>
        <div className="grid min-w-0 flex-1 place-items-center px-6 py-10">{children}</div>
      </section>
    </main>
  );
}
