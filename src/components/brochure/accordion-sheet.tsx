import type { BrochureDocument } from "@/lib/brochure-document";
import type { FoldSide } from "@/lib/format-layouts";
import { AgentBlock, CoverCopy, LogoMark, Panel, SheetFacts, SheetList, SheetPhoto, sheetVars } from "./format-sheet";

export function AccordionSheet({ doc, side }: { doc: BrochureDocument; side: FoldSide }) {
  const cols = "repeat(4,1fr)";
  if (side === "outside") {
    return (
      <div className="ps" data-format="accordion" data-side="outside" style={sheetVars(doc)}>
        <div className="ps-grid" style={{ gridTemplateColumns: cols }}>
          <Panel cover dark style={{ padding: "32px 24px", justifyContent: "flex-end" }}>
            {doc.photos.cover ? <img src={doc.photos.cover.src} alt={doc.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.42 }} /> : null}
            <div style={{ position: "relative" }}>
              <CoverCopy doc={doc} />
            </div>
          </Panel>
          <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
            <LogoMark doc={doc} navy />
            {doc.story[0] ? <p className="ps-p" style={{ marginTop: 16 }}>{doc.story[0]}</p> : null}
          </Panel>
          <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
            <SheetPhoto photo={doc.photos.bleed} style={{ height: "100%" }} />
          </Panel>
          <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
            <AgentBlock doc={doc} />
            <SheetPhoto photo={doc.photos.duoA} style={{ height: 180, marginTop: "auto" }} />
          </Panel>
        </div>
      </div>
    );
  }
  return (
    <div className="ps" data-format="accordion" data-side="inside" style={sheetVars(doc)}>
      <div className="ps-grid" style={{ gridTemplateColumns: cols }}>
        <Panel style={{ padding: "32px 22px" }}>
          {doc.storyEyebrow ? <div className="ps-eb">{doc.storyEyebrow}</div> : null}
          {doc.storyTitle ? <div className="ps-d" style={{ fontSize: 24, marginTop: 10 }}>{doc.storyTitle}</div> : null}
          {doc.story[0] ? <p className="ps-p" style={{ marginTop: 12 }}>{doc.story[0]}</p> : null}
        </Panel>
        <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
          <SheetFacts doc={doc} compact />
          <SheetPhoto photo={doc.photos.featC} style={{ height: 200, marginTop: "auto" }} />
        </Panel>
        <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
          <SheetList items={doc.highlights} />
        </Panel>
        <Panel style={{ padding: "32px 22px", borderLeft: "1px solid var(--brule)" }}>
          {doc.nearbyTitle ? <div className="ps-d" style={{ fontSize: 22 }}>{doc.nearbyTitle}</div> : <SheetPhoto photo={doc.photos.nearA} style={{ height: "100%" }} />}
          {doc.nearbyBody ? <p className="ps-p" style={{ marginTop: 12 }}>{doc.nearbyBody}</p> : null}
        </Panel>
      </div>
    </div>
  );
}
