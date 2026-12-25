import type { BrochureDocument } from "@/lib/brochure-document";
import type { FoldSide } from "@/lib/format-layouts";
import { AgentBlock, CoverCopy, LogoMark, Panel, SheetFacts, SheetList, SheetPhoto, sheetVars } from "./format-sheet";

export function FrenchFoldSheet({ doc, side }: { doc: BrochureDocument; side: FoldSide }) {
  if (side === "inside") {
    return (
      <div className="ps" data-format="french" data-side="inside" data-cover="true" style={{ ...sheetVars(doc), padding: 36, display: "flex", flexDirection: "column" }}>
        <span className="qtag">Unfolded poster</span>
        {doc.city ? <div className="ps-eb">{doc.city}</div> : null}
        {doc.title ? <div className="ps-d" style={{ fontSize: 42, marginTop: 10 }}>{doc.title}</div> : null}
        {doc.story[0] ? <p className="ps-p" style={{ marginTop: 14, maxWidth: 640 }}>{doc.story[0]}</p> : null}
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginTop: "auto", minHeight: 280 }}>
          <SheetPhoto photo={doc.photos.cover} style={{ height: 280 }} />
          <SheetPhoto photo={doc.photos.bleed} style={{ height: 280 }} />
        </div>
      </div>
    );
  }
  return (
    <div className="ps" data-format="french" data-side="outside" style={sheetVars(doc)}>
      <div className="ps-grid" style={{ gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" }}>
        <Panel style={{ padding: 28, borderRight: "1px solid var(--brule)", borderBottom: "1px solid var(--brule)" }}>
          <span className="qtag">Q1</span>
          <LogoMark doc={doc} navy />
          {doc.story[0] ? <p className="ps-p" style={{ marginTop: 18 }}>{doc.story[0]}</p> : null}
        </Panel>
        <Panel cover dark style={{ padding: 28, justifyContent: "flex-end", borderBottom: "1px solid rgba(245,243,238,.18)" }}>
          <span className="qtag">Q2 · Cover</span>
          {doc.photos.cover ? <img src={doc.photos.cover.src} alt={doc.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.42 }} /> : null}
          <div style={{ position: "relative" }}>
            <CoverCopy doc={doc} />
          </div>
        </Panel>
        <Panel style={{ padding: 28, borderRight: "1px solid var(--brule)" }}>
          <span className="qtag">Q3</span>
          <SheetFacts doc={doc} compact />
          <SheetList items={doc.highlights} />
        </Panel>
        <Panel style={{ padding: 28 }}>
          <span className="qtag">Q4</span>
          <AgentBlock doc={doc} />
          <SheetPhoto photo={doc.photos.duoA} style={{ height: 140, marginTop: "auto" }} />
        </Panel>
      </div>
    </div>
  );
}
