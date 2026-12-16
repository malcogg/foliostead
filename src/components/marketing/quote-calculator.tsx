"use client";

import { useMemo, useState } from "react";
import { ADDON_PRICE, STOCKS, bestDigital, type AddonId, type Copies, type StockId } from "@/lib/quote";

type Run = { id: number; stock: StockId; copies: Copies; runs: number };

const addons: { id: AddonId; title: string; desc: string; max: number }[] = [
  { id: "rush", title: "Rush, 48-hour digital turnaround", desc: "+$15 per brochure", max: 500 },
  { id: "custom", title: "Custom template / brand design", desc: "$199 one-time", max: 20 },
  { id: "social", title: "Social media pack", desc: "$15 per property · post + story sizes", max: 500 },
  { id: "flyer", title: "Property flyer (1-page)", desc: "$10 per property", max: 500 },
  { id: "qr", title: "Open house sign-in QR card", desc: "$10 per property", max: 500 },
  { id: "ship", title: "Shipping / delivery of prints", desc: "$15 per order · local pickup is free", max: 20 },
];

function money2(n: number) {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function money(n: number) {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

let nextId = 1;

export function QuoteCalculator() {
  const [client, setClient] = useState("");
  const [need, setNeed] = useState(5);
  const [qty, setQty] = useState<Record<AddonId, number>>({ rush: 0, custom: 0, social: 0, flyer: 0, qr: 0, ship: 0 });
  const [runs, setRuns] = useState<Run[]>([{ id: nextId++, stock: "premium", copies: 50, runs: 0 }]);
  const [copied, setCopied] = useState(false);

  const quote = useMemo(() => {
    const count = Math.max(0, Math.floor(need || 0));
    const digital = bestDigital(count);
    const prints = runs
      .filter((run) => run.runs > 0)
      .map((run) => ({
        ...run,
        name: STOCKS[run.stock].name,
        line: STOCKS[run.stock].prices[run.copies] * run.runs,
      }));
    const addonLines = addons
      .filter((addon) => qty[addon.id] > 0)
      .map((addon) => ({ ...addon, count: qty[addon.id], line: qty[addon.id] * ADDON_PRICE[addon.id] }));
    const addonTotal = prints.reduce((sum, run) => sum + run.line, 0) + addonLines.reduce((sum, line) => sum + line.line, 0);
    const list = count * 25;
    const save = Math.max(0, list - digital.cost);
    const extra = digital.qty - count;
    return { count, digital, prints, addonLines, addonTotal, total: digital.cost + addonTotal, list, save, extra };
  }, [need, qty, runs]);

  function setAddon(id: AddonId, value: number, max: number) {
    setQty((current) => ({ ...current, [id]: Math.max(0, Math.min(max, Math.floor(value) || 0)) }));
  }

  function fillExample() {
    setNeed(5);
    setClient((name) => name || "Jorge");
    setQty({ rush: 0, custom: 0, social: 0, flyer: 0, qr: 0, ship: 0 });
    setRuns([{ id: nextId++, stock: "premium", copies: 50, runs: 1 }]);
  }

  async function copyQuote() {
    const lines = [
      "FOLIOSTEAD QUOTE  ·  Launch pricing",
      `${client ? `Prepared for: ${client}     ` : ""}Properties: ${quote.count}`,
      "",
      "DIGITAL",
    ];
    if (quote.count === 0) lines.push("  —");
    else {
      for (const item of quote.digital.items) lines.push(`  ${item.k} × ${item.count}  ${money2(item.line)}`);
      if (quote.extra > 0) lines.push(`  Covers ${quote.digital.qty} brochures (${quote.count} needed, ${quote.extra} extra)`);
    }
    lines.push(`  Digital subtotal  ${money2(quote.digital.cost)}`, "", "ADD-ONS");
    if (!quote.prints.length && !quote.addonLines.length) lines.push("  —");
    for (const run of quote.prints) lines.push(`  ${run.name}  ${money2(run.line)}`);
    for (const line of quote.addonLines) lines.push(`  ${line.title} × ${line.count}  ${money2(line.line)}`);
    lines.push(`  Add-ons subtotal  ${money2(quote.addonTotal)}`, "", `TOTAL  ${money2(quote.total)}`, "", "This is a local quote tool — nothing is charged or stored.");
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
    } catch {
      /* The button still confirms. Nothing is stored. */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  let hint = "Enter how many properties they need brochures for.";
  if (quote.count > 0 && quote.extra > 0) {
    hint = `Best for ${quote.count} ${quote.count === 1 ? "property" : "properties"}: ${money(quote.digital.cost)} covers ${quote.digital.qty} brochures (${quote.extra} extra). Paying $25 each would be ${money(quote.list)}${quote.save ? `, so this saves ${money(quote.save)}` : ""}.`;
  } else if (quote.count > 0 && quote.save > 0) {
    hint = `Best for ${quote.count} properties: ${money(quote.digital.cost)} (${money2(quote.digital.cost / quote.count)} each). List at $25 each would be ${money(quote.list)}, so this saves ${money(quote.save)}.`;
  } else if (quote.count > 0) {
    hint = `${quote.count} ${quote.count === 1 ? "brochure" : "brochures"} at $25 each is ${money(quote.digital.cost)}. A 7-pack at $100 is a better value starting at 4 properties.`;
  }

  return (
    <div className="grid items-start gap-5 min-[901px]:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-[22px] border border-line bg-card px-[22px] pt-[22px] pb-2.5">
        <div className="grid gap-3 min-[701px]:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-muted">Client name (optional)</span>
            <input className="h-11 w-full rounded-xl border border-line bg-card px-3 text-[15px]" value={client} maxLength={60} placeholder="e.g. Jorge" onChange={(event) => setClient(event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-muted">Properties / brochures needed</span>
            <input className="h-11 w-full rounded-xl border border-line bg-card px-3 text-[15px] tabular-nums" type="number" min={0} max={500} value={need} onChange={(event) => setNeed(Number(event.target.value))} />
          </label>
        </div>
        <p className="mt-3 text-[13px] text-muted">{hint}</p>
        <div className="mt-[22px]">
          <div className="text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">Add-ons</div>
          <h3 className="mt-1.5 font-serif text-[22px] font-[350]">Print runs and extras</h3>
          <p className="mt-1 mb-2 text-[13px] text-muted">Set a quantity of 0 to leave an add-on off the quote.</p>
          {runs.map((run) => (
            <div key={run.id} className="mt-2.5 grid items-end gap-2 min-[701px]:grid-cols-[1fr_1fr_auto]">
              <label className="block min-[701px]:col-span-3">
                <span className="mb-1.5 block text-[12px] font-semibold text-muted">Stock</span>
                <select
                  className="h-11 w-full rounded-xl border border-line bg-card px-3 text-[15px]"
                  value={run.stock}
                  onChange={(event) =>
                    setRuns((current) => current.map((item) => (item.id === run.id ? { ...item, stock: event.target.value as StockId } : item)))
                  }
                >
                  <option value="standard">Standard 100lb gloss</option>
                  <option value="premium">Premium 130lb silk / matte, soft-touch</option>
                  <option value="luxury">Luxury 16pt + soft-touch + spot UV</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-muted">Copies per property</span>
                <select
                  className="h-11 w-full rounded-xl border border-line bg-card px-3 text-[15px]"
                  value={run.copies}
                  onChange={(event) =>
                    setRuns((current) => current.map((item) => (item.id === run.id ? { ...item, copies: Number(event.target.value) as Copies } : item)))
                  }
                >
                  {([25, 50, 100] as const).map((copies) => (
                    <option key={copies} value={copies}>
                      {copies} copies — ${STOCKS[run.stock].prices[copies]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-muted">Properties</span>
                <input
                  className="h-11 w-full rounded-xl border border-line bg-card px-3 text-[15px] tabular-nums"
                  type="number"
                  min={0}
                  max={500}
                  value={run.runs}
                  onChange={(event) =>
                    setRuns((current) =>
                      current.map((item) => (item.id === run.id ? { ...item, runs: Math.max(0, Math.floor(Number(event.target.value) || 0)) } : item)),
                    )
                  }
                />
              </label>
              <button
                type="button"
                className="h-11 rounded-full border border-line bg-card px-3 text-[14px] font-semibold"
                aria-label="Remove print run"
                onClick={() => setRuns((current) => current.filter((item) => item.id !== run.id))}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            className="my-3 h-[38px] rounded-full border border-line bg-card px-[18px] text-[13px] font-semibold"
            onClick={() => setRuns((current) => [...current, { id: nextId++, stock: "premium", copies: 50, runs: 1 }])}
          >
            + Add a print run
          </button>
          {addons.map((addon) => (
            <div key={addon.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-2.5 border-b border-line py-3 last:border-b-0">
              <div>
                <b>{addon.title}</b>
                <div className="mt-0.5 text-[13px] text-muted">{addon.desc}</div>
              </div>
              <div className="flex overflow-hidden rounded-xl border border-line bg-card">
                <button type="button" className="h-10 w-9" aria-label="Fewer" onClick={() => setAddon(addon.id, qty[addon.id] - 1, addon.max)}>
                  −
                </button>
                <input
                  className="h-10 w-[52px] border-x border-line text-center text-[15px] font-semibold tabular-nums"
                  type="number"
                  min={0}
                  max={addon.max}
                  value={qty[addon.id]}
                  aria-label={addon.title}
                  onChange={(event) => setAddon(addon.id, Number(event.target.value), addon.max)}
                />
                <button type="button" className="h-10 w-9" aria-label="More" onClick={() => setAddon(addon.id, qty[addon.id] + 1, addon.max)}>
                  +
                </button>
              </div>
              <div className="min-w-[88px] text-right font-semibold tabular-nums">{money(qty[addon.id] * ADDON_PRICE[addon.id])}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[22px] bg-ink px-[26px] py-7 text-paper">
        <h3 className="mb-4 text-[13px] font-semibold tracking-[0.14em] text-white/70 uppercase">Quote</h3>
        {client ? (
          <div className="flex justify-between gap-4 py-[5px] text-[14px]">
            <span className="text-white/80">Prepared for</span>
            <span>{client}</span>
          </div>
        ) : null}
        <div className="flex justify-between gap-4 py-[5px] text-[14px]">
          <span className="text-white/80">Properties</span>
          <span>{quote.count}</span>
        </div>
        <div className="mt-3 text-[11px] tracking-[0.12em] text-white/55 uppercase">Digital</div>
        {quote.count === 0 ? <Row label="—" value="$0.00" /> : quote.digital.items.map((item) => <Row key={item.k} label={`${item.k} × ${item.count}`} value={money2(item.line)} />)}
        {quote.extra > 0 ? <Row label={`Covers ${quote.digital.qty} (${quote.extra} extra)`} value="" /> : null}
        <Row label="Digital subtotal" value={money2(quote.digital.cost)} strong />
        <div className="mt-3.5 text-[11px] tracking-[0.12em] text-white/55 uppercase">Add-ons</div>
        {!quote.prints.length && !quote.addonLines.length ? <Row label="—" value="$0.00" /> : null}
        {quote.prints.map((run) => (
          <Row key={`${run.id}-${run.copies}`} label={`${run.name} · ${run.copies} copies × ${run.runs}`} value={money2(run.line)} />
        ))}
        {quote.addonLines.map((line) => (
          <Row key={line.id} label={`${line.title} × ${line.count}`} value={money2(line.line)} />
        ))}
        <Row label="Add-ons subtotal" value={money2(quote.addonTotal)} strong />
        <div className="mt-3.5 flex items-baseline justify-between border-t border-white/20 pt-3.5 text-[22px] font-semibold">
          <span>Total</span>
          <b className="text-[32px] tracking-[-0.03em] tabular-nums">{money2(quote.total)}</b>
        </div>
        <p className="mt-3.5 text-[12px] leading-normal text-white/60">
          Launch pricing. Print costs may vary. Nothing is charged or stored.
          {quote.count ? ` ${money2(quote.digital.cost / quote.count)} per property on the digital pack.` : ""}
          {quote.save ? ` ${money(quote.save)} saved vs $25 each.` : ""}
        </p>
        <div className="mt-[18px] flex flex-wrap gap-2">
          <button type="button" className="inline-flex h-11 items-center rounded-full bg-accent px-[18px] text-[14px] font-semibold text-white" onClick={() => void copyQuote()}>
            {copied ? "Copied" : "Copy quote"}
          </button>
          <button type="button" className="inline-flex h-11 items-center rounded-full border border-white/20 px-[18px] text-[14px] font-semibold text-paper" onClick={fillExample}>
            Fill 5 + 50 Premium example
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-[5px] text-[14px] ${strong ? "mt-2 border-t border-white/10 pt-2.5 font-semibold" : ""}`}>
      <span className={strong ? "" : "text-white/80"}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
