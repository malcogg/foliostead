import type { BrochureDocument } from "@/lib/brochure-document";
import type { FoldSide } from "@/lib/format-layouts";
import { AgentBlock, CoverCopy, LogoMark, Panel, SheetFacts, SheetList, SheetPhoto, sheetVars } from "./format-sheet";

export function DoubleParallelSheet({ doc, side }: { doc: BrochureDocument; side: FoldSide }) {
  const cols = "repeat(4,1fr)";
  if (side === "outside") {
    return (
      <div className="ps" data-format="double-parallel" data-side="outside" style={sheetVars(doc)}>
        <div className="ps-grid" style={{ gridTemplateColumns: cols }}>
          <Panel style={{ padding: "32px 22px" }}>
            <LogoMark doc={doc} navy />
            {doc.story[0] ? <p className="ps-p" style={{ marginTop: 16 }}>{doc.story[0]}</p> : null}
          </Panel>
          <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
            <SheetPhoto photo={doc.photos.duoA} style={{ height: "100%" }} />
          </Panel>
          <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
            <SheetPhoto photo={doc.photos.duoB} style={{ height: "100%" }} />
          </Panel>
          <Panel cover dark style={{ padding: "32px 24px", justifyContent: "flex-end", borderLeft: "1px solid var(--brule)" }}>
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
    <div className="ps" data-format="double-parallel" data-side="inside" style={sheetVars(doc)}>
      <div className="ps-grid" style={{ gridTemplateColumns: cols }}>
        <Panel style={{ padding: "32px 22px" }}>
          {doc.storyTitle ? <div className="ps-d" style={{ fontSize: 24 }}>{doc.storyTitle}</div> : null}
          {doc.story[0] ? <p className="ps-p" style={{ marginTop: 12 }}>{doc.story[0]}</p> : null}
        </Panel>
        <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
          <SheetFacts doc={doc} compact />
        </Panel>
        <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
          <SheetList items={doc.highlights} />
        </Panel>
        <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
          <AgentBlock doc={doc} />
          <SheetPhoto photo={doc.photos.bleed} style={{ height: 180, marginTop: "auto" }} />
        </Panel>
      </div>
    </div>
  );
}
