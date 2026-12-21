import Image from "next/image";
import Link from "next/link";
import { BrochureOrderCard } from "@/components/marketing/brochure-order-card";
import { PACKS, foundingOffer } from "@/lib/pricing";
import { MarketingScreen } from "./chrome";

export function PricingView() {
  const founding = foundingOffer();
  return (
    <MarketingScreen current="/pricing">
      <section className="mx-auto w-full max-w-[1120px] px-5 pt-12 pb-16 max-[760px]:px-[18px]">
        <div className="mx-auto max-w-3xl text-center">
          <div className="text-[11.5px] leading-none font-semibold tracking-[0.16em] text-accent uppercase">Launch pricing</div>
          <h1 className="mt-4 font-serif text-[42px] leading-[1.03] font-[350] tracking-[-0.015em] min-[768px]:text-[64px]">
            Pay per brochure. <span className="bg-[linear-gradient(transparent_62%,#ffe6dc_62%)]">No subscription</span>.
          </h1>
          <p className="mt-3 text-[15px] text-muted">The more you buy, the cheaper it gets.</p>
        </div>

        <div className="mt-11 grid items-stretch gap-3 min-[861px]:grid-cols-[minmax(0,1.7fr)_minmax(240px,0.75fr)]">
          <BrochureOrderCard />
          <div className="flex flex-col overflow-hidden rounded-[18px] bg-accent text-white">
            <div className="flex items-center gap-2.5 border-b border-white/30 px-[18px] py-4">
              <Image src="/assets/favicon.svg" alt="" width={28} height={28} className="rounded-[7px] bg-paper" unoptimized />
              <span>
                <small className="block text-[11px] font-bold tracking-[0.12em] text-white uppercase">Foliostead</small>
                <b className="mt-0.5 block text-[14px] leading-[1.1] font-semibold">Founding 100 lifetime access</b>
              </span>
            </div>
            <table className="w-full border-collapse">
              <tbody>
                <tr>
                  <td className="border-b border-white/30 px-[18px] py-[11px] text-[14.5px]">Seats 1–25</td>
                  <td className="border-b border-white/30 px-[18px] py-[11px] text-right text-[14.5px] tabular-nums">$599</td>
                </tr>
                <tr>
                  <td className="border-b border-white/30 px-[18px] py-[11px] text-[14.5px]">Seats 26–100</td>
                  <td className="border-b border-white/30 px-[18px] py-[11px] text-right text-[14.5px] tabular-nums">$999</td>
                </tr>
                <tr>
                  <td className="px-[18px] pt-3.5 pb-4 text-[14.5px] font-semibold">Today</td>
                  <td className="px-[18px] pt-3.5 pb-4 text-right font-serif text-[36px] leading-none font-normal">${founding.usd}</td>
                </tr>
              </tbody>
            </table>
            <p className="px-[18px] pb-3.5 text-[12.5px] leading-[1.45] text-white/90">
              One-time. One account, unlimited brochures. 3D rooms are extra.
            </p>
            <div className="mt-auto px-[18px] pb-[18px]">
              <a
                href={founding.href}
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-white text-[14px] font-semibold text-accent no-underline"
              >
                Buy a seat
              </a>
            </div>
          </div>
        </div>

        <div className="mt-[26px] flex flex-wrap justify-center gap-x-[18px] gap-y-2 text-[14px]">
          {["Print-ready PDF, any length", "Flipbook link", "QR code", "Your brand kit"].map((item) => (
            <span key={item}>
              <span className="mr-[7px] font-bold text-accent">✓</span>
              {item}
            </span>
          ))}
        </div>
        <p className="mx-auto mt-5 max-w-2xl text-center text-[13.5px] text-muted">
          3D add-on $15 per room. Print add-ons are priced per property: premium paper from $120 for 25 copies, rush 48-hour +$15, custom
          template $199 one-time. Launch pricing, print costs may vary.{" "}
          <a className="underline" href="#quote">
            Open the quote tool
          </a>
          .
        </p>

        <div className="mt-12 text-center">
          <span className="inline-flex rounded-full border border-line bg-card px-3 py-1 text-[12px] font-semibold text-muted">Do it yourself</span>
          <div className="mt-3 text-[17px] font-semibold">Or do it yourself, pay as you go</div>
        </div>

        <div className="mt-3.5 grid gap-7 rounded-[20px] border border-dashed border-ink/25 px-[26px] py-5 min-[861px]:grid-cols-[1.05fr_1fr_1.15fr]">
          <div>
            <small className="block text-[11px] font-semibold tracking-[0.07em] text-muted uppercase">Pay as you go · credits</small>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
              <b className="font-serif text-[40px] leading-none font-normal tracking-[-0.01em] text-ink">$10</b>
              <span className="text-[12.5px] text-muted">minimum top-up · 1 credit = $0.01</span>
            </div>
            <p className="mt-2 text-[13px] text-muted">Pay only for what you make. Purchased credits never expire.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/sign-up"
                className="inline-flex h-10 items-center justify-center rounded-full border border-ink bg-ink px-[18px] text-[14px] font-semibold text-white no-underline"
              >
                Start free
              </Link>
              <Link
                href="/app/billing"
                className="inline-flex h-10 items-center justify-center rounded-full border border-line-strong bg-white px-[18px] text-[14px] font-semibold text-ink no-underline"
              >
                Top up
              </Link>
            </div>
          </div>
          <div className="border-ink/15 min-[861px]:border-l min-[861px]:border-dashed min-[861px]:pl-7">
            <small className="block text-[11px] font-semibold tracking-[0.07em] text-muted uppercase">What a brochure costs</small>
            <ul className="mt-1.5 list-none p-0">
              <li className="flex justify-between gap-3 py-[3px] text-[13.5px]">
                <span>Standard brochure</span>
                <b className="whitespace-nowrap text-ink">about $2.81</b>
              </li>
              <li className="flex justify-between gap-3 py-[3px] text-[13.5px]">
                <span>3D add-on</span>
                <b className="whitespace-nowrap text-ink">$15 per room</b>
              </li>
              <li className="flex justify-between gap-3 py-[3px] text-[13.5px]">
                <span>Free tier</span>
                <b className="whitespace-nowrap text-ink">200 credits a month</b>
              </li>
            </ul>
            <p className="mt-1 text-[12px] text-muted">Free: any length, 2 live brochures with a badge. Pay as you go is any length too.</p>
          </div>
          <div className="border-ink/15 min-[861px]:border-l min-[861px]:border-dashed min-[861px]:pl-7">
            <small className="block text-[11px] font-semibold tracking-[0.07em] text-muted uppercase">Top-up packs</small>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PACKS.filter((pack) => pack.usd >= 20).map((pack) => (
                <span key={pack.usd} className="rounded-full border border-dashed border-ink/20 px-2.5 py-1 text-[12.5px] whitespace-nowrap text-ink">
                  ${pack.usd} = {pack.cr.toLocaleString("en-US")}
                  {pack.bonus > 0 ? ` (+${pack.bonus}%)` : ""}
                </span>
              ))}
            </div>
            <a className="mt-2.5 inline-block text-[13.5px] font-semibold text-ink underline underline-offset-[3px]" href="/agents">
              Build from your agent →
            </a>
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
