import type { ReactNode } from "react";
import { tenPageQuotes } from "@/lib/pricing";
import { cn } from "@/lib/cn";
import { STOCKS } from "@/lib/quote";
import { marketingType } from "./fonts";
import { QuoteCalculator } from "./quote-calculator";

const digital = [
  ["1–3 brochures", "Each", "$25", "$25.00", false],
  ["4–7 brochures", "7-pack", "$100", "about $14.29", false],
  ["8–20 brochures", "20-pack", "$250", "$12.50", false],
  ["21–50 brochures", "50-pack", "$500", "$10.00", true],
  ["50+", "Each additional", "$10", "$10.00", false],
] as const;

const printRows = [
  ["Standard", "100lb gloss", STOCKS.standard.prices],
  ["Premium", "130lb silk / matte, soft-touch cover", STOCKS.premium.prices],
  ["Luxury", "16pt cover + soft-touch + spot UV, thick stock", STOCKS.luxury.prices],
] as const;

const extras = [
  ["Rush, 48-hour digital turnaround", "Per brochure", "+$15"],
  ["Custom template / brand design", "One-time", "$199"],
  ["Social media pack", "Per property", "$15"],
  ["Property flyer (1-page)", "Per property", "$10"],
  ["Open house sign-in QR card", "Per property", "$10"],
  ["Shipping / delivery of prints", "Per order", "$15"],
] as const;

function dollars(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function QuoteSection() {
  const cards = tenPageQuotes();
  const examples = [
    ["Agent writes the copy", cards.agentWrites, "Discover 9 credits + import 16 credits · 10 pages 150 credits · hosting 30 credits"],
    ["Standard", cards.standard, "The $2.05 book, plus basic copy 10 credits and nearby places 66 credits"],
    ["Premium", cards.premium, "Standard, plus premium template 50 credits, 3D 40 credits, and premium copy 30 credits"],
  ] as const;
  return (
    <section id="quote" className={cn(marketingType, "border-t border-line bg-paper px-5 pt-12 pb-16 text-ink")}>
      <div className="mx-auto max-w-[1120px]">
        <div className="text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">Local quoting tool · not live checkout</div>
        <h2 className="mt-2.5 font-serif text-[40px] leading-none font-[350] tracking-[-0.02em]">Price sheet</h2>
        <p className="mt-3.5 max-w-[640px] text-[17px] text-muted">
          For real estate agents. Enter how many properties they have and add any print run or extras. The calculator picks the best digital pack so the price per brochure drops as the order grows.
        </p>

        <h3 className="mt-8 font-serif text-[28px] font-[350]">A 10-page credit quote</h3>
        <p className="mt-2 max-w-[680px] text-[14px] text-muted">Upcoming do-it-yourself path. 1 credit = 1 cent. Nothing here is charged.</p>
        <div className="mt-4 grid gap-4 min-[761px]:grid-cols-3">
          {examples.map(([title, credits, detail]) => (
            <div key={title} className="rounded-card border border-line bg-card p-5">
              <div className="text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">{title}</div>
              <div className="mt-2 font-serif text-[40px] leading-none font-[350]">
                {credits} <span className="font-dm text-[20px]">credits</span>
              </div>
              <p className="mt-1 text-[14px] text-muted">{dollars(credits)}</p>
              <p className="mt-3 text-[13px] text-muted">{detail}</p>
            </div>
          ))}
        </div>

        <h3 className="mt-10 font-serif text-[28px] font-[350]">Digital brochure packs</h3>
        <p className="mt-2 mb-4 max-w-[680px] text-muted">
          One brochure per property: print-ready PDF and a shareable flipbook, branded, any length. 1–3 brochures are $25 each. From 4 brochures, the 7-pack at $100 is the better price. Packs can be mixed.
        </p>
        <Sheet>
          <tr>
            <Th>Quantity</Th>
            <Th>Pack</Th>
            <Th right>Price</Th>
            <Th right>Each</Th>
          </tr>
          {digital.map((row) => (
            <tr key={row[0]} className={row[4] ? "bg-accent/7" : undefined}>
              <Td>
                {row[0]}
                {row[4] ? <span className="ml-1.5 rounded-full bg-accent-soft px-[7px] py-0.5 text-[10px] font-semibold tracking-[0.1em] text-[#a33a10] uppercase">Best value</span> : null}
              </Td>
              <Td>{row[1]}</Td>
              <Td right>
                <b className="text-[16px]">{row[2]}</b>
              </Td>
              <Td right>{row[3]}</Td>
            </tr>
          ))}
        </Sheet>

        <h3 className="mt-9 font-serif text-[28px] font-[350]">Physical printed brochures</h3>
        <p className="mt-2 max-w-[720px] text-muted">Per property, per print run. Letter size, folded / saddle-stitched, any length.</p>
        <p className="mt-1.5 mb-3.5 text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">Launch pricing, print costs may vary</p>
        <Sheet>
          <tr>
            <Th>Stock</Th>
            <Th right>25 copies</Th>
            <Th right>50 copies</Th>
            <Th right>100 copies</Th>
          </tr>
          {printRows.map((row, index) => (
            <tr key={row[0]} className={index === 2 ? "bg-accent/7" : undefined}>
              <Td>
                <b>{row[0]}</b>
                <span className="mt-0.5 block text-[12px] font-medium text-muted">{row[1]}</span>
              </Td>
              {([25, 50, 100] as const).map((copies) => (
                <Td key={copies} right>
                  <b className="text-[16px]">${row[2][copies]}</b>
                  <span className="mt-0.5 block text-[12px] text-muted">${(row[2][copies] / copies).toFixed(2)} each</span>
                </Td>
              ))}
            </tr>
          ))}
        </Sheet>
        <p className="mt-3 text-[13px] text-muted">
          Prices are Michael’s starting prices for a first quote. Confirm with a local printer before you commit — they assume about a 2× markup on print cost.
        </p>

        <h3 className="mt-8 font-serif text-[28px] font-[350]">Other add-ons</h3>
        <div className="mt-3.5">
          <Sheet>
            <tr>
              <Th>Add-on</Th>
              <Th>Unit</Th>
              <Th right>Price</Th>
            </tr>
            {extras.map((row) => (
              <tr key={row[0]}>
                <Td>{row[0]}</Td>
                <Td>{row[1]}</Td>
                <Td right>
                  <b className="text-[16px]">{row[2]}</b>
                </Td>
              </tr>
            ))}
          </Sheet>
        </div>

        <div className="mt-10">
          <h3 className="font-serif text-[28px] font-[350]">Quote calculator</h3>
          <p className="mt-2 mb-5 text-muted">Everything below is a front-end quote. Nothing is charged or stored.</p>
          <QuoteCalculator />
        </div>
        <p className="mt-10 text-[13px] text-muted">
          Launch pricing for a local quote only. Digital pack prices are fixed on this sheet. Print prices may vary. The quote tool does not charge, send, or store anything.
        </p>
      </div>
    </section>
  );
}

function Sheet({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-auto rounded-[22px] border border-line bg-card">
      <table className="w-full border-collapse text-[14px]">
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Th({ children, right }: { children: ReactNode; right?: boolean }) {
  return (
    <th className={`bg-paper-2 px-3.5 py-3 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase ${right ? "text-right" : "text-left"}`}>
      {children}
    </th>
  );
}

function Td({ children, right }: { children: ReactNode; right?: boolean }) {
  return <td className={`border-t border-line px-3.5 py-3 align-top ${right ? "text-right" : "text-left"}`}>{children}</td>;
}
