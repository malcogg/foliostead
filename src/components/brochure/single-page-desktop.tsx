import type { BrochureDocument } from "@/lib/brochure-document";
import { AgentBlock, LogoMark, SheetFacts, SheetList, SheetPhoto, sheetVars } from "./format-sheet";

export function SinglePageDesktop({ doc }: { doc: BrochureDocument }) {
  return (
    <div className="ps" data-format="single" data-device="desktop" style={{ ...sheetVars(doc), display: "flex", flexDirection: "column", width: 816, height: 1056 }}>
      <div style={{ height: 40, padding: "0 44px", display: "flex", alignItems: "center", justifyContent: "space-between", font: "600 9.5px/1 var(--bt)", letterSpacing: ".15em", textTransform: "uppercase", color: "var(--bmuted)", borderBottom: "1px solid var(--brule)" }}>
        <span>{doc.company}</span>
        <span>Property Feature Sheet</span>
        <span>{doc.mls}</span>
      </div>
      <div style={{ position: "relative", height: 372, overflow: "hidden", background: "#101B3A" }}>
        {doc.photos.cover ? <img src={doc.photos.cover.src} alt={doc.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(16,27,58,.04) 0%,rgba(16,27,58,.14) 48%,rgba(16,27,58,.86) 100%)" }} />
        <div style={{ position: "absolute", left: 44, right: 44, bottom: 26, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20, color: "#F5F3EE" }}>
          <div>
            {doc.city ? <div className="ps-eb">{doc.city}</div> : null}
            {doc.title ? <div className="ps-d" style={{ fontSize: 46, lineHeight: 1.02, marginTop: 8 }}>{doc.title}</div> : null}
          </div>
          {doc.price ? (
            <div style={{ textAlign: "right" }}>
              <div style={{ font: "600 9.5px/1 var(--bt)", letterSpacing: ".15em", textTransform: "uppercase", opacity: 0.72 }}>Offered at</div>
              <div className="ps-d" style={{ fontSize: 32, color: "#F3D99B", marginTop: 4 }}>{doc.price}</div>
            </div>
          ) : null}
        </div>
      </div>
      <div style={{ height: 2, background: "var(--baccent)" }} />
      {doc.specs.length ? (
        <div style={{ padding: "16px 44px", background: "#F3F0E8", borderBottom: "1px solid var(--brule)" }}>
          <SheetFacts doc={doc} />
        </div>
      ) : null}
      <div style={{ flex: 1, padding: "26px 44px 22px", display: "grid", gridTemplateColumns: "1.22fr 1fr", gap: 34, minHeight: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
          {doc.storyEyebrow ? <div className="ps-eb">{doc.storyEyebrow}</div> : null}
          {doc.storyTitle ? <div className="ps-d" style={{ fontSize: 30, lineHeight: 1.08, marginTop: 8 }}>{doc.storyTitle}</div> : null}
          {doc.story.map((line) => (
            <p key={line} className="ps-p" style={{ marginTop: 11 }}>{line}</p>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: "auto", paddingTop: 14 }}>
            <SheetPhoto photo={doc.photos.bleed} style={{ height: 140 }} />
            <SheetPhoto photo={doc.photos.duoA} style={{ height: 140 }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", borderLeft: "1px solid var(--brule)", paddingLeft: 28 }}>
          {doc.highlights.length ? <div className="ps-eb">Highlights</div> : null}
          <SheetList items={doc.highlights} />
          <div style={{ marginTop: "auto", paddingTop: 12, borderTop: "1px solid var(--bink)" }}>
            {doc.hoa ? <div className="ps-kv"><span>HOA</span><span>{doc.hoa}</span></div> : null}
            {doc.pricePerSqft ? <div className="ps-kv"><span>Price per sq ft</span><span>{doc.pricePerSqft}</span></div> : null}
          </div>
        </div>
      </div>
      <div style={{ height: 112, padding: "0 44px", background: "#101B3A", color: "#F5F3EE", display: "flex", alignItems: "center", gap: 18 }}>
        <AgentBlock doc={doc} dark />
        <span style={{ flex: 1 }} />
        <LogoMark doc={doc} />
      </div>
    </div>
  );
}
