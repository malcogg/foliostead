import { AuthStage } from "@/components/auth/auth-stage";

/** Clerk appearance for the paper sheet. The card, box, and footer sit flush on #F6F5F1. */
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
    cardBox: { boxShadow: "none", border: "none", backgroundColor: "transparent", width: "100%" },
    card: { boxShadow: "none", border: "none", backgroundColor: "transparent" },
    footer: { boxShadow: "none", border: "none", backgroundColor: "transparent" },
    headerTitle: { fontFamily: "var(--font-fraunces), Georgia, serif", fontWeight: 350 },
  },
};

export function AuthScreen({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh min-w-0 flex-col overflow-x-clip bg-ink font-dm text-ink min-[900px]:grid min-[900px]:h-dvh min-[900px]:grid-cols-2 min-[900px]:overflow-hidden min-[900px]:bg-paper">
      <AuthStage />
      <section className="flex min-w-0 flex-1 flex-col min-[900px]:h-dvh min-[900px]:overflow-y-auto">
        <div className="-mt-6 flex min-w-0 flex-1 flex-col rounded-t-[24px] bg-paper px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-10 min-[900px]:mt-0 min-[900px]:justify-center min-[900px]:rounded-none min-[900px]:px-10">
          <div className="grid min-w-0 flex-1 place-items-center">{children}</div>
        </div>
      </section>
    </main>
  );
}
