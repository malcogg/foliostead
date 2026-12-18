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

const does = ["Build a brochure", "Share a flipbook", "Collect leads", "Set your brand", "Buy credits"];

function FaviconMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-24 w-24" aria-hidden>
      <rect width="32" height="32" rx="7" fill="#F6F5F1" />
      <rect x="6" y="4" width="16" height="22" rx="2.2" fill="none" stroke="#0C0D0F" strokeWidth="2" pathLength="1" className="fs-mark-stroke" />
      <path d="M22 4l4 4v18a2 2 0 01-2 2H9" fill="none" stroke="#0C0D0F" strokeWidth="2" pathLength="1" className="fs-mark-stroke" />
      <rect x="9.5" y="8.5" width="9" height="6.5" rx="1" fill="#FF5A1F" className="fs-mark-photo" />
      <path d="M9.5 18.5h9M9.5 22h5.5" stroke="#0C0D0F" strokeWidth="2" strokeLinecap="round" pathLength="1" className="fs-mark-lines" />
    </svg>
  );
}

export function AuthScreen({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-w-0 overflow-x-clip bg-paper font-dm text-ink min-[900px]:grid min-[900px]:h-dvh min-[900px]:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] min-[900px]:overflow-hidden">
      <section className="hidden h-dvh min-w-0 flex-col border-r border-line bg-paper px-10 py-10 text-ink min-[900px]:flex min-[1200px]:px-14">
        <Link href="/" className={`${wordmark} text-ink`}>
          Foliostead
        </Link>
        <div className="flex flex-1 flex-col justify-center">
          <FaviconMark />
          <ul className="mt-8 space-y-3 text-[17px] leading-none">
            {does.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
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
