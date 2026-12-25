import type { BrochureDocument } from "@/lib/brochure-document";
import type { FoldSide } from "@/lib/format-layouts";
import { AgentBlock, CoverCopy, LogoMark, Panel, SheetFacts, SheetList, SheetPhoto, sheetVars } from "./format-sheet";

export function DoubleGatefoldSheet({ doc, side }: { doc: BrochureDocument; side: FoldSide }) {
  if (side === "outside") {
    return (
      <div className="ps" data-format="double-gatefold" data-side="outside" style={sheetVars(doc)}>
        <div className="ps-grid" style={{ gridTemplateColumns: "24fr 26fr 26fr 24fr" }}>
          <Panel style={{ padding: "28px 22px", borderRight: "1px solid var(--brule)" }}>
            <LogoMark doc={doc} navy />
            {doc.story[0] ? <p className="ps-p" style={{ marginTop: 18 }}>{doc.story[0]}</p> : null}
          </Panel>
          <Panel style={{ padding: "28px 22px", borderRight: "1px solid var(--brule)" }}>
            <SheetPhoto photo={doc.photos.duoA} style={{ height: "100%" }} />
          </Panel>
          <Panel style={{ padding: "28px 22px", borderRight: "1px solid var(--brule)" }}>
            <SheetPhoto photo={doc.photos.duoB} style={{ height: "100%" }} />
          </Panel>
          <Panel cover dark style={{ padding: "28px 22px", justifyContent: "flex-end" }}>
            {doc.photos.cover ? <img src={doc.photos.cover.src} alt={doc.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.42 }} /> : null}
            <div style={{ position: "relative" }}>
              <CoverCopy doc={doc} />
            </div>
          </Panel>
        </div>
      </div>
    );
  }
  return (
    <div className="ps" data-format="double-gatefold" data-side="inside" style={sheetVars(doc)}>
      <div className="ps-grid" style={{ gridTemplateColumns: "24fr 52fr 24fr" }}>
        <Panel style={{ padding: "28px 22px", borderRight: "1px solid var(--brule)" }}>
          <SheetFacts doc={doc} compact />
          <AgentBlock doc={doc} />
        </Panel>
        <Panel style={{ padding: "28px 28px" }}>
          {doc.storyTitle ? <div className="ps-d" style={{ fontSize: 28 }}>{doc.storyTitle}</div> : null}
          {doc.story[0] ? <p className="ps-p" style={{ marginTop: 12 }}>{doc.story[0]}</p> : null}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: "auto" }}>
            <SheetPhoto photo={doc.photos.bleed} style={{ height: 180 }} />
            <SheetPhoto photo={doc.photos.featC} style={{ height: 180 }} />
          </div>
        </Panel>
        <Panel style={{ padding: "28px 22px", borderLeft: "1px solid var(--brule)" }}>
          <SheetList items={doc.highlights} />
        </Panel>
      </div>
    </div>
  );
}
