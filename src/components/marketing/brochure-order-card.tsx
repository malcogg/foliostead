"use client";

import Link from "next/link";
import { useState } from "react";
import { brochureQuote, brochureStep } from "@/lib/brochure-packs";

export function BrochureOrderCard() {
  const [qty, setQty] = useState(1);
  const [typed, setTyped] = useState("1");
  const [editing, setEditing] = useState(false);
  const quote = brochureQuote(qty);
  const typedCount = Number.parseInt(typed.replace(/\D/g, ""), 10);
  const snapped = editing && Number.isFinite(typedCount) && typedCount !== quote.n;

  function paint(next: number) {
    const nextQuote = brochureQuote(next);
    setQty(nextQuote.n);
    setTyped(String(nextQuote.n));
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-line px-[18px] py-4">
        <small className="text-[11px] font-bold tracking-[0.12em] text-muted uppercase">Brochure order</small>
        <div className="inline-flex h-9 items-center rounded-full border border-line bg-paper" role="group" aria-label="Number of brochures">
          <button
            type="button"
            className="h-[34px] w-8 cursor-pointer border-0 bg-transparent text-[18px] font-semibold text-ink disabled:cursor-default disabled:opacity-35"
            aria-label="Fewer brochures"
            disabled={quote.n <= 1}
            onClick={() => paint(brochureStep(qty, -1))}
          >
            −
          </button>
          <input
            className="w-[2.6rem] border-0 bg-transparent p-0 text-center text-[15px] font-semibold text-ink outline-none"
            inputMode="numeric"
            maxLength={3}
            autoComplete="off"
            aria-label="Brochures"
            value={editing ? typed : String(quote.n)}
            onFocus={() => {
              setEditing(true);
              setTyped(String(quote.n));
            }}
            onChange={(event) => {
              const raw = event.target.value.replace(/\D/g, "");
              setTyped(raw);
              if (raw === "") return;
              setQty(Number.parseInt(raw, 10));
            }}
            onBlur={() => {
              setEditing(false);
              paint(typed === "" ? qty : Number.parseInt(typed, 10));
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          <button
            type="button"
            className="h-[34px] w-8 cursor-pointer border-0 bg-transparent text-[18px] font-semibold text-ink disabled:cursor-default disabled:opacity-35"
            aria-label="More brochures"
            disabled={quote.atMax}
            onClick={() => paint(brochureStep(qty, 1))}
          >
            +
          </button>
        </div>
      </div>
      <table className="w-full border-collapse" aria-live="polite">
        <tbody>
          <tr>
            <td className="border-b border-line px-[18px] py-[11px] text-[14.5px]">
              {quote.qtyLabel} · {quote.eachLabel} each
            </td>
            <td className="border-b border-line px-[18px] py-[11px] text-right text-[14.5px] tabular-nums whitespace-nowrap">{quote.payLabel}</td>
          </tr>
          {snapped ? (
            <tr>
              <td className="border-b border-line px-[18px] py-[11px] text-[13px] leading-[1.4] text-muted" colSpan={2}>
                {quote.cover}
              </td>
            </tr>
          ) : null}
          {quote.save > 0 ? (
            <tr>
              <td className="border-b border-line px-[18px] py-[11px] text-[14.5px] text-accent">You save</td>
              <td className="border-b border-line px-[18px] py-[11px] text-right text-[14.5px] text-accent tabular-nums">{quote.saveLabel}</td>
            </tr>
          ) : null}
          <tr>
            <td className="px-[18px] pt-3.5 pb-4 text-[14.5px] font-semibold">Total</td>
            <td className="px-[18px] pt-3.5 pb-4 text-right font-serif text-[36px] leading-none font-normal">{quote.payLabel}</td>
          </tr>
        </tbody>
      </table>
      <p className="px-[18px] pb-2 text-[12.5px] leading-[1.45] text-muted">
        1–3 brochures are $25 each. From 4 brochures, the 7-pack is $100. A pack is a one-time purchase. No subscription.
      </p>
      <p className="px-[18px] pb-3.5 text-[12.5px] leading-[1.45] text-muted">Michael makes each brochure personally right now. There is no public checkout for a starter pack.</p>
      <div className="mt-auto px-[18px] pb-[18px]">
        <Link
          href="/?lead=1"
          className="inline-flex h-11 w-full items-center justify-center rounded-full bg-accent text-[14px] font-semibold text-white no-underline"
        >
          Request a brochure
        </Link>
      </div>
    </div>
  );
}
