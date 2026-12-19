import { Providers } from "@/components/ui/providers";

export default function IntakeLayout({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>;
}
