import Image from "next/image";
import Link from "next/link";
import { Pill } from "@/components/ui/pill";
import { formatCredits } from "@/lib/credits";
import { PACKS, P, sampleBookCredits } from "@/lib/pricing";
import { Check, InfoButton, MarketingScreen } from "./chrome";

const rows = [
  ["Import", "Import one property", "16"],
  ["Build", "Brochure page, standard", "15 / page"],
  ["Build", "Premium template", "+5 / page"],
  ["Build", "360° view (up to 4 panoramas)", "40"],
  ["Build", "Print-ready PDF with bleed", "25"],
  ["Host", "Live brochure (300 views/mo)", "1 / day"],
  ["Leads", "Lead captured + first auto-reply", "10"],
  ["Leads", "Follow-up email", "1"],
];

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-[13px]">
      <Check />
      {children}
    </div>
  );
}

export function PricingView() {
  const sample = sampleBookCredits();
  return (
    <MarketingScreen current="/pricing">
      <section className="mx-auto h-[1089px] w-full max-w-[1180px] overflow-hidden px-8 pt-10 pb-[70px] max-[760px]:h-[2207px]">
        <div className="flex items-center gap-2.5">
          <div className="text-[11.5px] leading-none font-semibold tracking-[0.16em] text-accent uppercase">Pricing</div>
          <InfoButton label="1 credit = 1 cent. Credit prices are today’s pricing.html / v2.js, unchanged. Free plan updated 15 Dec 2026." />
        </div>
        <h1 className="mt-3 font-serif text-[44px] leading-[1.05] font-[350] tracking-[-0.015em] max-[760px]:text-[32px]">
          Add money. Pay for what you make.
        </h1>
        <div className="mt-3 flex gap-2">
          <Pill className="text-[#33363b] max-[760px]:h-auto max-[760px]:min-h-6 max-[760px]:py-1 max-[760px]:leading-none max-[760px]:whitespace-normal">1 credit = 1¢</Pill>
          <Pill className="text-[#33363b] max-[760px]:h-auto max-[760px]:min-h-6 max-[760px]:py-1 max-[760px]:leading-none max-[760px]:whitespace-normal">No subscription</Pill>
          <Pill className="text-[#33363b] max-[760px]:h-auto max-[760px]:min-h-6 max-[760px]:py-1 max-[760px]:leading-none max-[760px]:whitespace-normal">Credits never expire</Pill>
        </div>

        <div className="mt-8 grid items-stretch gap-4 min-[761px]:grid-cols-3">
          <div className="rounded-card border-2 border-ink bg-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-[19px] leading-[1.25] font-[450] tracking-[-0.015em]">Free</h3>
              <Pill tone="accent">Updated</Pill>
            </div>
            <div className="mt-2 font-serif text-[40px] leading-[1.5] font-[350]">$0</div>
            <div className="text-[13px]">
              <b>200 credits / month</b>
            </div>
            <div className="mt-4 flex flex-col gap-[7px]">
              <Feature>Every feature and flipbook style</Feature>
              <Feature>Any length</Feature>
              <Feature>Link, embed, QR</Feature>
              <Feature>Matching PDF</Feature>
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              <span className="text-[12px] text-muted">Other Free limits</span>
              <InfoButton label="Live books, views, leads, badge: open question for Michael." />
            </div>
            <Link
              href="/sign-up"
              className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-ink bg-ink px-[18px] text-[14px] font-semibold whitespace-nowrap text-white no-underline"
            >
              Start free
            </Link>
          </div>

          <div className="rounded-card border border-line bg-card p-5">
            <h3 className="font-serif text-[19px] leading-[1.25] font-[450] tracking-[-0.015em]">Pay as you go</h3>
            <div className="mt-2 font-serif text-[40px] leading-[1.5] font-[350]">from $10</div>
            <div className="text-[13px]">
              <b>Same features as Free</b>
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              <span className="text-[12px] text-muted">Paid-only extras</span>
              <InfoButton label="Volume, branding removal, team, analytics: Michael’s call. Existing extras (follow-ups, custom domain, badge removal, Insights) stay per-action." />
            </div>
            <Link
              href="/app/billing"
              className="mt-6 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-line-strong bg-white px-[18px] text-[14px] font-semibold whitespace-nowrap text-ink no-underline"
            >
              Top up
            </Link>
          </div>

          <div className="rounded-card border border-line bg-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-[19px] leading-[1.25] font-[450] tracking-[-0.015em]">3D Walk add-on</h3>
              <Pill tone="accent">Proposal</Pill>
            </div>
            <div className="mt-2 font-serif text-[40px] leading-[1.5] font-[350]">$49–99</div>
            <div className="text-[13px]">
              <b>per listing · not set</b>
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              <span className="text-[12px] text-muted">From your on-site capture</span>
              <InfoButton label="Our cost ≈ $5–5.50 per space on World Labs Atlas, or GPU time open-source. Whether it stays paid is open." />
            </div>
            <a
              href="/capture-guide"
              className="mt-6 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-white px-[18px] text-[14px] font-semibold whitespace-nowrap text-ink no-underline"
            >
              Capture guide
            </a>
          </div>
        </div>

        <div className="mt-8 grid items-start gap-4 min-[761px]:grid-cols-[1.6fr_1fr]">
          <div className="rounded-card border border-line bg-card px-2.5 py-1.5">
            <table className="w-full border-collapse text-[14px]">
              <thead>
                <tr>
                  <th className="border-b border-line px-3 py-2.5 text-left text-[11.5px] leading-none font-semibold tracking-[0.08em] text-muted uppercase">Group</th>
                  <th className="border-b border-line px-3 py-2.5 text-left text-[11.5px] leading-none font-semibold tracking-[0.08em] text-muted uppercase">Action</th>
                  <th className="border-b border-line px-3 py-2.5 text-right text-[11.5px] leading-none font-semibold tracking-[0.08em] text-muted uppercase">Credits</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row[1]}>
                    <td className="border-b border-line px-3 py-3 align-middle">
                      <Pill className="text-[#33363b]">{row[0]}</Pill>
                    </td>
                    <td className="border-b border-line px-3 py-3 align-middle text-[13px]">{row[1]}</td>
                    <td className="border-b border-line px-3 py-3 text-right align-middle text-[13px]">
                      <b>{row[2]}</b>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3">
            <div className="rounded-card border border-line bg-card p-5">
              <div className="flex items-center gap-1.5">
                <h3 className="font-serif text-[19px] leading-[1.25] font-[450]">This sample book</h3>
                <InfoButton label={`Import ${P.import} + 25 pages × ${P.page} + PDF ${P.pdf} = ${sample} credits. Then 1 credit a day while live.`} />
              </div>
              <div className="mt-2 font-serif text-[34px] leading-[1.5] font-[350]">
                {formatCredits(sample).label}{" "}
                <span className="text-[20px] text-muted">${(sample / 100).toFixed(2)}</span>
              </div>
            </div>
            <div className="rounded-card border border-line bg-card p-5">
              <h3 className="font-serif text-[19px] leading-[1.25] font-[450]">Packs</h3>
              <div className="mt-3 flex flex-col gap-1.5">
                {PACKS.map((pack) => (
                  <div key={pack.usd} className="flex items-center justify-between gap-2.5 border-b border-line py-[7px] text-[14px] last:border-b-0">
                    <b>${pack.usd}</b>
                    <span>
                      {formatCredits(pack.cr).label}{" "}
                      {pack.bonus > 0 ? <Pill tone="ok">+{pack.bonus}%</Pill> : null}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingScreen>
  );
}

export function HeroPhoto() {
  return (
    <div className="relative aspect-[3/2] overflow-hidden rounded-[10px] bg-[#d9d6ce]">
      <Image src="/marketing/living-2.webp" alt="Living room" fill className="object-cover" sizes="(max-width: 760px) 100vw, 560px" unoptimized />
    </div>
  );
}
