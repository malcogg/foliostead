import type { BrochureDocument } from "@/lib/brochure-document";
import type { FoldSide } from "@/lib/format-layouts";
import { AgentBlock, CoverCopy, LogoMark, Panel, SheetFacts, SheetList, SheetPhoto, sheetVars } from "./format-sheet";

export function GatefoldSheet({ doc, side }: { doc: BrochureDocument; side: FoldSide }) {
  if (side === "outside") {
    return (
      <div className="ps" data-format="gatefold" data-side="outside" style={sheetVars(doc)}>
        <div className="ps-grid" style={{ gridTemplateColumns: "25fr 50fr 25fr" }}>
          <Panel style={{ padding: "40px 28px", borderRight: "1px solid var(--brule)" }}>
            <LogoMark doc={doc} navy />
            {doc.story[0] ? <p className="ps-p" style={{ marginTop: 22 }}>{doc.story[0]}</p> : null}
          </Panel>
          <Panel cover dark style={{ padding: "48px 40px", justifyContent: "flex-end" }}>
            {doc.photos.cover ? <img src={doc.photos.cover.src} alt={doc.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.46 }} /> : null}
            <div style={{ position: "relative" }}>
              <CoverCopy doc={doc} large />
            </div>
          </Panel>
          <Panel style={{ padding: "40px 28px", borderLeft: "1px solid var(--brule)" }}>
            <AgentBlock doc={doc} />
            <SheetPhoto photo={doc.photos.duoA} style={{ height: 180, marginTop: "auto" }} />
          </Panel>
        </div>
      </div>
    );
  }
  return (
    <div className="ps" data-format="gatefold" data-side="inside" style={sheetVars(doc)}>
      <div className="ps-grid" style={{ gridTemplateColumns: "25fr 50fr 25fr" }}>
        <Panel style={{ padding: "40px 26px", borderRight: "1px solid var(--brule)" }}>
          <SheetFacts doc={doc} compact />
          <SheetList items={doc.highlights} />
        </Panel>
        <Panel style={{ padding: "40px 36px" }}>
          {doc.storyEyebrow ? <div className="ps-eb">{doc.storyEyebrow}</div> : null}
          {doc.storyTitle ? <div className="ps-d" style={{ fontSize: 32, marginTop: 10 }}>{doc.storyTitle}</div> : null}
          {doc.story.map((line) => <p key={line} className="ps-p" style={{ marginTop: 12 }}>{line}</p>)}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: "auto" }}>
            <SheetPhoto photo={doc.photos.bleed} style={{ height: 180 }} />
            <SheetPhoto photo={doc.photos.featC} style={{ height: 180 }} />
          </div>
        </Panel>
        <Panel style={{ padding: "40px 26px", borderLeft: "1px solid var(--brule)" }}>
          {doc.nearbyTitle ? <div className="ps-d" style={{ fontSize: 22 }}>{doc.nearbyTitle}</div> : null}
          {doc.nearbyBody ? <p className="ps-p" style={{ marginTop: 12 }}>{doc.nearbyBody}</p> : null}
          <SheetPhoto photo={doc.photos.nearA} style={{ height: 160, marginTop: "auto" }} />
        </Panel>
      </div>
    </div>
  );
}
